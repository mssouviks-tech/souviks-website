#!/usr/bin/env python3
"""Deterministic Souviks static catalogue build.

This script updates generated catalogue projections and static product markup.
It never commits or pushes. CI owns version-control operations.
"""

from __future__ import annotations

import hashlib

import pathlib
import runpy
import sys
import xml.etree.ElementTree as ET
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parents[2]
CATALOGUE_SCRIPTS = str(ROOT / "scripts" / "catalogue")
if CATALOGUE_SCRIPTS not in sys.path:
    sys.path.insert(0, CATALOGUE_SCRIPTS)

from product_page_data import find_product_page_data, replace_product_page_data
from product_identity_suppressions import apply_product_schema_identity_suppressions
from texspin_grease_pricing_overrides import apply_texspin_grease_pricing_overrides
from jai_toyo_pricing_overrides import apply_jai_toyo_pricing_overrides

from application_display import empty_application_fallback, public_applications

from product_seo import (
    build_factual_product_description,
    build_product_meta_description,
    build_product_schema_description,
    is_weak_product_description,
    schema_availability_url,
    schema_item_condition_url,
    sync_product_offer_facts_markup,
    sync_product_page_identity_markup,
    sync_product_page_vehicle_summary_markup,
)
from product_title import (
    build_product_page_title,
    seo_product_name_for_title,
    unique_vehicle_title_variants,
)
from price_history_markup import replace_pdp_pricing_block
from internal_redirects import compile_exact_redirect_rewriter

BASE = "https://www.souviks.co.in"


def strip_pdp_inquiry_field_names(source: str) -> str:
    """Prevent PDP enquiry fields from being serialized into native GET URLs.

    The enquiry handler reads these controls by their stable IDs. Removing
    their HTML name attributes makes a fallback browser form submission unable
    to put customer-entered values into the address bar or GA4 page location.
    """
    import re

    aside_pattern = re.compile(
        r'(<aside\b[^>]*>)([\s\S]*?)(</aside\s*>)',
        flags=re.I,
    )

    def clean_aside(match: re.Match[str]) -> str:
        opening, body, closing = match.groups()
        if not re.search(
            r'\bclass\s*=\s*(?:"[^"]*\bpdp-inquiry\b[^"]*"|\'[^\']*\bpdp-inquiry\b[^\']*\')',
            opening,
            flags=re.I,
        ):
            return match.group(0)

        def clean_control(control_match: re.Match[str]) -> str:
            return re.sub(
                r'\s+name\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)',
                "",
                control_match.group(0),
                flags=re.I,
            )

        def force_post(form_match: re.Match[str]) -> str:
            form_opening = form_match.group(0)
            method_pattern = r"""\bmethod\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)"""
            if re.search(method_pattern, form_opening, flags=re.I):
                return re.sub(method_pattern, 'method="post"', form_opening, count=1, flags=re.I)
            return re.sub(
                r"\s*/?>$",
                lambda match: ' method="post"' + match.group(0),
                form_opening,
                count=1,
            )

        # Fail closed if the JavaScript handoff is unavailable: the PDP form
        # must never serialize customer-entered fields into a native GET URL.
        body = re.sub(r"<form\b[^>]*>", force_post, body, count=1, flags=re.I)

        body = re.sub(
            r'<(?:input|textarea|select)\b[^>]*>',
            clean_control,
            body,
            flags=re.I,
        )
        return opening + body + closing

    return aside_pattern.sub(clean_aside, source)


def suppress_public_part_number_markup(source_html: str) -> str:
    """Remove an unverified part reference from PDP purchase and inquiry controls."""
    import re

    def blank_attribute(match: re.Match[str]) -> str:
        return match.group(1) + '""'

    source_html = re.sub(
        r'(<button\b(?=[^>]*\bpdp-add-to-purchase-cart\b)[^>]*\bdata-part=)(["\']).*?\2',
        blank_attribute, source_html, flags=re.I | re.S,
    )
    return re.sub(
        r'(<input\b(?=[^>]*\bid=["\']pdpInquiryPartNumber["\'])[^>]*\bvalue=)(["\']).*?\2',
        blank_attribute, source_html, flags=re.I | re.S,
    )

def valid_product_image(path: pathlib.Path) -> bool:
    """Validate a local product image, including safe, well-formed SVG assets."""
    try:
        if not path.is_file() or path.stat().st_size < 16:
            return False
        with path.open("rb") as stream:
            header = stream.read(12)
    except OSError:
        return False

    suffix = path.suffix.casefold()
    if suffix == ".webp":
        return len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP"
    if suffix == ".png":
        return header[:8] == bytes((137, 80, 78, 71, 13, 10, 26, 10))
    if suffix in {".jpg", ".jpeg"}:
        return header[:3] == bytes((255, 216, 255))
    if suffix == ".gif":
        return header[:6] in {b"GIF87a", b"GIF89a"}
    if suffix == ".svg":
        try:
            root = ET.fromstring(path.read_bytes())
        except (OSError, ET.ParseError):
            return False
        if root.tag.rsplit("}", 1)[-1].casefold() != "svg":
            return False
        for element in root.iter():
            if element.tag.rsplit("}", 1)[-1].casefold() in {"script", "foreignobject"}:
                return False
            for attribute, value in element.attrib.items():
                attribute_name = attribute.rsplit("}", 1)[-1].casefold()
                if attribute_name in {"href", "src"} and value and not value.startswith("#"):
                    return False
                if "javascript:" in value.casefold():
                    return False
        return True
    return False

def select_product_gallery_filenames(
    current_gallery,
    image,
    primary_image,
    files_by_name: dict[str, pathlib.Path],
    ordered_files: list[pathlib.Path],
) -> list[str]:
    """Select a product's gallery without mixing curated views with stale legacy images.

    A valid, explicit gallery is authoritative. Hash-identical entries are
    removed, but unrelated legacy primary images are not appended to fill the
    four-view limit. Legacy image metadata is used only when no valid curated
    gallery remains.
    """
    preferred_names: list[str] = []
    if isinstance(current_gallery, list):
        for entry in current_gallery:
            if isinstance(entry, dict):
                raw_name = str(entry.get("filename") or entry.get("file") or entry.get("name") or "").strip()
            else:
                raw_name = str(entry or "").strip()
            if raw_name:
                filename = pathlib.Path(raw_name).name
                if filename not in preferred_names:
                    preferred_names.append(filename)

    # A stale or incomplete gallery cannot be treated as a complete curated set.
    if preferred_names and any(name not in files_by_name for name in preferred_names):
        preferred_names = []

    if preferred_names:
        candidate_names = preferred_names
    else:
        # Use old primary-image fields only as a fallback for records without a
        # valid, explicit gallery. Never mix these with a curated gallery.
        legacy_names: list[str] = []
        for raw_value in (image, primary_image):
            value = str(raw_value or "").strip()
            if value:
                filename = pathlib.Path(value).name
                if filename not in legacy_names:
                    legacy_names.append(filename)
        candidate_names = legacy_names + [path.name for path in ordered_files]

    selected_names: list[str] = []
    fingerprints: set[str] = set()
    for name in candidate_names:
        path = files_by_name.get(name)
        if path is None:
            continue
        try:
            digest = hashlib.sha256(path.read_bytes()).hexdigest()
        except OSError:
            continue
        if digest in fingerprints:
            continue
        fingerprints.add(digest)
        selected_names.append(name)
        if len(selected_names) == 4:
            break
    return selected_names

# URL normalization keeps generated catalogue routes canonical.
# Product title lengths are capped in visible characters; HTML entities are
# decoded by the SEO validation check before it measures the title length.
# Generated-output commits rebase before push to avoid concurrent catalogue races.
# CI retries catalogue publication against the latest main revision.
# Final pointer 22-25 parity normalization.
# Retrigger validation with the corrected audit command.

def dimension_spec_properties(p):
    """Convert typed partial measurements to Schema.org PropertyValue records."""
    properties = []
    specs = p.get("dimension_specs_mm")
    if not isinstance(specs, list):
        return properties
    for spec in specs:
        if not isinstance(spec, dict):
            continue
        name = str(spec.get("name") or "").strip()
        value = spec.get("value_mm")
        if (
            not name
            or not isinstance(value, (int, float))
            or isinstance(value, bool)
            or value <= 0
        ):
            continue
        properties.append({
            "@type": "PropertyValue",
            "name": name,
            "value": value,
            "unitText": "mm",
        })
    return properties


def replace_product_name_markup(source: str, old_name: str, new_name: str) -> str:
    """Replace a product name safely in HTML and JSON-LD contexts.

    Text/attribute markup must HTML-escape quotes, while JSON-LD strings must
    be updated as data and serialized back to valid JSON. A raw global replace
    breaks JSON-LD whenever product names contain inch marks or quotation marks.
    """
    import html
    import json
    import re

    if not old_name or old_name == new_name:
        return source

    jsonld_pattern = re.compile(
        r'(<script\b(?=[^>]*\btype=["\']application/ld\+json["\'])[^>]*>)(.*?)(</script\s*>)',
        flags=re.I | re.S,
    )
    chunks = []
    cursor = 0
    for match in jsonld_pattern.finditer(source):
        chunks.append(source[cursor:match.start()].replace(
            old_name, html.escape(new_name, quote=True)
        ))
        raw_json = match.group(2)
        try:
            parsed = json.loads(raw_json.strip())
        except json.JSONDecodeError:
            # Leave an already-invalid script untouched so the blocking audit
            # reports the actual source rather than masking it with string edits.
            replacement_json = raw_json
        else:
            def update_value(value):
                if isinstance(value, str):
                    return value.replace(old_name, new_name)
                if isinstance(value, list):
                    return [update_value(item) for item in value]
                if isinstance(value, dict):
                    return {key: update_value(item) for key, item in value.items()}
                return value

            replacement_json = json.dumps(
                update_value(parsed), ensure_ascii=False, separators=(",", ":")
            )
        chunks.append(match.group(1) + replacement_json + match.group(3))
        cursor = match.end()
    chunks.append(source[cursor:].replace(
        old_name, html.escape(new_name, quote=True)
    ))
    return "".join(chunks)


def reconcile_catalogue_projections():
    
    import html as html_module
    import json
    import pathlib
    import re
    
    ROOT = pathlib.Path(__file__).resolve().parents[2]
    CATALOGUE_PATH = ROOT / "assets/data/catalogue-index.json"
    PRODUCTS_PATH = ROOT / "assets/data/products.json"
    SEARCH_PATH = ROOT / "assets/data/search.json"
    
    catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))

    # Import the versioned Fleetguard additions manifest before projections are built.
    runpy.run_path(str(ROOT / "scripts/catalogue/apply_fleetguard_additions.py"), run_name="__main__")

    # Apply the dated owner-approved availability declaration to the exact active SKU snapshot.
    # This runs after Fleetguard additions so the 2,280-ID approval must match the full catalogue.
    # Keep this before product projection and page rendering to align GMC feed facts, Product JSON-LD and visible PDP status.
    # This is a dated owner declaration, not a stock-quantity sync; Merchant Center still needs its source feed refreshed.
    runpy.run_path(
        str(ROOT / "scripts/catalogue/apply_owner_approved_product_availability.py"),
        run_name="__main__",
    )

    # Keep corrected factual descriptions synchronized across the canonical,
    # public product and search projections before any pages are regenerated.
    runpy.run_path(
        str(ROOT / "scripts/catalogue/apply_product_description_overrides.py"),
        run_name="__main__",
    )

    # Apply the explicit owner-approved Tata LPT family-level mappings before
    # regenerating product pages/search projections. The overlay validates the
    # source-bound descriptions and preserves all existing model applications.
    runpy.run_path(
        str(ROOT / "scripts/catalogue/apply_vehicle_compatibility_overrides.py"),
        run_name="__main__",
    )
    catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))

    def text(v):
        return str(v or "").strip()

    # Apply Souviks' dated verification of the 90 ASK brake-lining SKUs.
    # The image reconciliation below still validates the actual binary assets.
    ask_batch_approval_path = ROOT / "assets/data/ask-product-verification-approval-2026-12-04.json"
    try:
        ask_batch_approval = json.loads(ask_batch_approval_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid ASK product verification approval: {exc}")
    ask_batch_ids = ask_batch_approval.get("product_ids") if isinstance(ask_batch_approval, dict) else None
    if (
        ask_batch_approval.get("schema_version") != 1
        or ask_batch_approval.get("approval_status") != "approved"
        or ask_batch_approval.get("approved_on") != "2026-12-04"
        or not isinstance(ask_batch_ids, list)
        or len(ask_batch_ids) != 90
        or len(set(ask_batch_ids)) != len(ask_batch_ids)
        or ask_batch_approval.get("hsn_code") != "68138100"
        or ask_batch_approval.get("hsn_classification_status") != "classified"
        or ask_batch_approval.get("hsn_confidence") != "high"
        or ask_batch_approval.get("gst_rate_percent") != 18
    ):
        raise SystemExit("ASK verification approval has an unsupported schema, scope or value")
    ask_catalogue_by_id = {
        text(product.get("id")): product
        for product in catalogue
        if isinstance(product, dict) and text(product.get("id"))
    }
    for product_id in ask_batch_ids:
        product = ask_catalogue_by_id.get(product_id)
        if not product or text(product.get("brand_id")) != "ask":
            raise SystemExit(f"ASK verification approval references a missing/non-ASK SKU: {product_id}")
        product["hsn_code"] = text(ask_batch_approval.get("hsn_code"))
        product["hsn_description"] = ""
        product["hsn_classification_status"] = text(ask_batch_approval.get("hsn_classification_status"))
        product["hsn_confidence"] = text(ask_batch_approval.get("hsn_confidence"))
        product["hsn_basis"] = text(ask_batch_approval.get("hsn_basis"))
        product["hsn_review_note"] = ""
        product["hsn_reference_date"] = text(ask_batch_approval.get("approved_on"))
        product["hsn_research_source"] = text(ask_batch_approval.get("hsn_research_source"))
        product["hsn_research_date"] = text(ask_batch_approval.get("approved_on"))
        product["catalogue_updated_at"] = text(ask_batch_approval.get("approved_on"))
        product["featured"] = False
        primary_image = ROOT / "assets/images/products" / product_id / "1.webp"
        if primary_image.is_file():
            product["active"] = True
            product.pop("inactive_reason", None)
            product.pop("image_review_status", None)
        else:
            product["active"] = False
            product["inactive_reason"] = text(ask_batch_approval.get("inactive_reason"))
            product["image_review_status"] = "inactive-no-usable-image"
            product["gallery"] = []
            product["gallery_dimensions"] = {}
            product["image"] = ""
            product["primary_image"] = ""
            product["image_url"] = ""


    # Apply the source-backed SKU-level HSN corrections as a versioned,
    # auditable overlay. Only the corrected products' HSN metadata is changed;
    # supplier-invoice evidence and DPIIT mappings are applied independently.
    hsn_candidate_overrides_path = ROOT / "assets/data/hsn-candidate-overrides-2026-11-06.json"
    try:
        hsn_candidate_overrides = json.loads(hsn_candidate_overrides_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid HSN candidate override file: {exc}")
    if not isinstance(hsn_candidate_overrides, dict) or hsn_candidate_overrides.get("schema_version") != 1:
        raise SystemExit("HSN candidate override file has an unsupported schema")
    hsn_override_records = hsn_candidate_overrides.get("records")
    if not isinstance(hsn_override_records, list) or len(hsn_override_records) != hsn_candidate_overrides.get("record_count"):
        raise SystemExit("HSN candidate override record count is inconsistent")

    hsn_override_fields = (
        "hsn_code", "hsn_description", "hsn_confidence",
        "hsn_classification_status", "hsn_basis", "hsn_review_note",
        "hsn_reference_date",
    )
    hsn_overrides_by_id = {}
    for record in hsn_override_records:
        if not isinstance(record, dict):
            raise SystemExit("Every HSN candidate override must be an object")
        product_id = text(record.get("id"))
        if not product_id or product_id in hsn_overrides_by_id:
            raise SystemExit(f"Missing or duplicate HSN candidate override id: {product_id!r}")
        code = text(record.get("hsn_code"))
        status = text(record.get("hsn_classification_status"))
        confidence = text(record.get("hsn_confidence"))
        if (
            len(code) != 8 or not code.isdigit()
            or not text(record.get("hsn_description"))
            or confidence not in {"high", "medium", "low"}
            or status not in {"classified", "provisional", "review_required"}
            or not text(record.get("hsn_basis"))
            or (status == "review_required" and not text(record.get("hsn_review_note")))
        ):
            raise SystemExit(f"Invalid product-level HSN candidate metadata for {product_id}")
        hsn_overrides_by_id[product_id] = record

    catalogue_by_id = {
        text(product.get("id")): product
        for product in catalogue
        if isinstance(product, dict) and text(product.get("id"))
    }
    unknown_hsn_ids = sorted(set(hsn_overrides_by_id) - set(catalogue_by_id))
    if unknown_hsn_ids:
        raise SystemExit(f"HSN candidate overrides reference unknown SKUs: {unknown_hsn_ids[:10]}")

    for product_id, override in hsn_overrides_by_id.items():
        product = catalogue_by_id[product_id]
        for field in hsn_override_fields:
            product[field] = text(override.get(field))
        product["hsn_research_source"] = text(hsn_candidate_overrides.get("source_research_pr"))
        product["hsn_research_date"] = text(hsn_candidate_overrides.get("research_date"))

    # Apply reviewed export pilot product identity, title and description corrections.
    export_product_override_path = ROOT / "assets/data/export-pilot-product-overrides-2026-12-27.json"
    try:
        export_product_data = json.loads(export_product_override_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid export-pilot product override file: {exc}")
    export_product_records = export_product_data.get("records") if isinstance(export_product_data, dict) else None
    if (export_product_data.get("schema_version") != 1 or export_product_data.get("updated_on") != "2026-12-27"
        or not isinstance(export_product_records, list) or len(export_product_records) != export_product_data.get("record_count")):
        raise SystemExit("Export-pilot product override manifest schema/count is invalid")
    permitted_export_fields = {"name","product_name","description","applications","subcategory_id","subcategory_name","subcategory",
        "manufacturer_part_number","manufacturer_part_numbers","catalogue_updated_at","updated_at"}
    seen_export_products = set()
    catalogue_by_id = {text(p.get("id")): p for p in catalogue if isinstance(p, dict) and text(p.get("id"))}
    for record in export_product_records:
        if not isinstance(record, dict) or not isinstance(record.get("fields"), dict):
            raise SystemExit("Every export-pilot product override must have a fields object")
        product_id, fields = text(record.get("id")), record.get("fields")
        if not product_id or product_id in seen_export_products or not fields or set(fields) - permitted_export_fields:
            raise SystemExit(f"Invalid export-pilot product override: {product_id!r}")
        seen_export_products.add(product_id)
        product = catalogue_by_id.get(product_id)
        if product is None:
            raise SystemExit(f"Export-pilot product override references unknown SKU: {product_id}")
        for key, value in fields.items():
            if key == "applications" and (not isinstance(value, list) or any(not text(v) for v in value)):
                raise SystemExit(f"Invalid applications override for {product_id}")
            if key == "manufacturer_part_numbers" and (not isinstance(value, list) or any(not text(v) for v in value)):
                raise SystemExit(f"Invalid manufacturer part-number override for {product_id}")
            product[key] = value

    # Apply the approved Indian HSN values for the export pilot after the legacy
    # research-candidate overlay; this is not a Customs or destination tariff ruling.
    export_hsn_approval_path = ROOT / "assets/data/export-pilot-hsn-approvals-2026-12-27.json"
    try:
        export_hsn_approval = json.loads(export_hsn_approval_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid export-pilot HSN approval file: {exc}")
    export_hsn_records = export_hsn_approval.get("records") if isinstance(export_hsn_approval, dict) else None
    if (export_hsn_approval.get("schema_version") != 1 or export_hsn_approval.get("approval_status") != "approved"
        or export_hsn_approval.get("approved_on") != "2026-12-27" or not isinstance(export_hsn_records, list)
        or len(export_hsn_records) != 30 or export_hsn_approval.get("record_count") != 30):
        raise SystemExit("Export-pilot HSN approval has unsupported schema/date/scope")
    seen_export_hsn = set()
    catalogue_by_id = {text(p.get("id")): p for p in catalogue if isinstance(p, dict) and text(p.get("id"))}
    for approval in export_hsn_records:
        if not isinstance(approval, dict):
            raise SystemExit("Every export-pilot HSN approval must be an object")
        product_id, code = text(approval.get("id")), text(approval.get("hsn_code"))
        confidence = text(approval.get("hsn_confidence"))
        if (not product_id or product_id in seen_export_hsn or len(code) != 8 or not code.isdigit()
            or not text(approval.get("hsn_description")) or confidence not in {"high","medium","low"}
            or approval.get("hsn_classification_status") != "classified" or not text(approval.get("hsn_basis"))
            or text(approval.get("hsn_reference_date")) != "2026-12-27"):
            raise SystemExit(f"Invalid export-pilot HSN approval: {product_id!r}")
        seen_export_hsn.add(product_id)
        product = catalogue_by_id.get(product_id)
        if product is None:
            raise SystemExit(f"Export-pilot HSN approval references unknown SKU: {product_id}")
        for key in ("hsn_code","hsn_description","hsn_confidence","hsn_classification_status","hsn_basis","hsn_review_note","hsn_reference_date"):
            product[key] = text(approval.get(key))
        product["hsn_research_source"] = text(export_hsn_approval.get("source"))
        product["hsn_research_date"] = text(export_hsn_approval.get("approved_on"))
    if len(seen_export_hsn) != 30 or catalogue_by_id.get("SVKS000290", {}).get("hsn_code") != "84212300":
        raise SystemExit("Export-pilot HSN coverage or FF5544 code is incorrect")

    # Apply auditable manual supplier-invoice matches
    # Apply auditable manual supplier-invoice matches before generating the
    # canonical catalogue projections. This overlay is idempotent: the source
    # file remains the evidence ledger, while repeated builds merge unique
    # values without duplicating supplier names, Odoo IDs or match methods.
    supplier_resolution_path = ROOT / "assets/data/hsn-supplier-invoice-manual-resolutions.json"
    if supplier_resolution_path.exists():
        try:
            supplier_resolution_data = json.loads(supplier_resolution_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise SystemExit(f"Invalid manual supplier HSN resolution file: {exc}")
        supplier_resolution_records = supplier_resolution_data.get("records") if isinstance(supplier_resolution_data, dict) else None
        if not isinstance(supplier_resolution_records, list):
            raise SystemExit("Manual supplier HSN resolutions must contain a records array")
        catalogue_by_id = {text(p.get("id")): p for p in catalogue if isinstance(p, dict) and text(p.get("id"))}

        def merge_unique_strings(existing, addition):
            values = existing if isinstance(existing, list) else []
            result = []
            for value in [*values, addition]:
                value = text(value)
                if value and value not in result:
                    result.append(value)
            return result

        seen_manual_resolution_keys = set()
        for resolution in supplier_resolution_records:
            if not isinstance(resolution, dict):
                raise SystemExit("Every manual supplier HSN resolution must be an object")
            product_id = text(resolution.get("id"))
            supplier_code = text(resolution.get("supplier_invoice_hsn_code"))
            supplier_name = text(resolution.get("supplier_product_name"))
            supplier_external_id = text(resolution.get("supplier_odoo_external_id"))
            match_method = text(resolution.get("match_method"))
            if not all([product_id, supplier_name, supplier_external_id, match_method]):
                raise SystemExit("Manual supplier HSN resolution is missing required identity/provenance fields")
            if not supplier_code.isdigit() or len(supplier_code) not in (6, 7, 8):
                raise SystemExit(f"Invalid supplier invoice HSN code for {product_id}: {supplier_code!r}")
            unique_key = (product_id, supplier_external_id)
            if unique_key in seen_manual_resolution_keys:
                raise SystemExit(f"Duplicate manual supplier HSN resolution: {product_id} / {supplier_external_id}")
            seen_manual_resolution_keys.add(unique_key)
            product = catalogue_by_id.get(product_id)
            if product is None:
                raise SystemExit(f"Manual supplier HSN resolution references unknown catalogue SKU: {product_id}")

            codes = product.get("hsn_supplier_invoice_codes")
            if not isinstance(codes, list):
                codes = []
            existing_code = text(product.get("hsn_supplier_invoice_code"))
            if existing_code and existing_code not in codes:
                codes.append(existing_code)
            if supplier_code not in codes:
                codes.append(supplier_code)
            product["hsn_supplier_invoice_codes"] = codes
            if len(codes) == 1:
                product["hsn_supplier_invoice_code"] = codes[0]
                product["hsn_supplier_invoice_match_status"] = "matched"
                catalogue_candidate = text(product.get("hsn_code"))
                product["hsn_supplier_invoice_candidate_alignment"] = (
                    "not_compared" if not catalogue_candidate
                    else ("agrees" if catalogue_candidate == codes[0] else "differs")
                )
            else:
                product["hsn_supplier_invoice_code"] = ""
                product["hsn_supplier_invoice_match_status"] = "conflict"
                product["hsn_supplier_invoice_candidate_alignment"] = "conflicting_supplier_codes"
            product["hsn_supplier_invoice_source_names"] = merge_unique_strings(
                product.get("hsn_supplier_invoice_source_names"), supplier_name
            )
            product["hsn_supplier_invoice_external_ids"] = merge_unique_strings(
                product.get("hsn_supplier_invoice_external_ids"), supplier_external_id
            )
            product["hsn_supplier_invoice_match_methods"] = merge_unique_strings(
                product.get("hsn_supplier_invoice_match_methods"), match_method
            )
            product["hsn_supplier_invoice_source_file"] = text(product.get("hsn_supplier_invoice_source_file")) or "hsn.xlsx"
            product["hsn_supplier_invoice_match_date"] = text(product.get("hsn_supplier_invoice_match_date")) or "2026-11-06"

    # Attach the Odoo stock-export HSN crosswalk as separate source evidence.
    # It never overwrites the catalogue HSN candidate or its classification status.
    import gzip
    stock_hsn_path = ROOT / "assets/data/hsn-stock-reference-crosswalk-2026-11-10.json.gz"
    try:
        stock_hsn_data = json.loads(gzip.decompress(stock_hsn_path.read_bytes()).decode("utf-8"))
    except (OSError, EOFError, UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid stock HSN reference crosswalk: {exc}")
    stock_records = stock_hsn_data.get("records") if isinstance(stock_hsn_data, dict) else None
    stock_conflicts = stock_hsn_data.get("conflicts") if isinstance(stock_hsn_data, dict) else None
    source_files = stock_hsn_data.get("source_files") if isinstance(stock_hsn_data, dict) else None
    if (
        stock_hsn_data.get("schema_version") != 1
        or not isinstance(stock_records, list)
        or not isinstance(stock_conflicts, list)
        or not isinstance(source_files, list)
        or len(stock_records) != stock_hsn_data.get("unique_website_product_count")
        or len(stock_conflicts) != stock_hsn_data.get("conflict_website_product_count")
    ):
        raise SystemExit("Stock HSN reference crosswalk has an unsupported schema or count")

    catalogue_by_id = {text(p.get("id")): p for p in catalogue if isinstance(p, dict) and text(p.get("id"))}
    stock_reference_ids = set()
    for product in catalogue:
        product["hsn_stock_reference_code"] = ""
        product["hsn_stock_reference_codes"] = []
        product["hsn_stock_reference_status"] = "not_in_source"
        product["hsn_stock_reference_alignment"] = "not_in_source"
        product["hsn_stock_reference_record_count"] = 0
        product["hsn_stock_reference_source_files"] = []
        product["hsn_stock_reference_date"] = ""

    unique_source_rows = 0
    for record in stock_records:
        if not isinstance(record, list) or len(record) != 3:
            raise SystemExit("Every stock HSN reference record must be [website SKU, HSN code, source row count]")
        product_id, source_code, source_count = record
        product_id = text(product_id)
        source_code = text(source_code)
        product = catalogue_by_id.get(product_id)
        if (
            not product_id or product_id in stock_reference_ids or product is None
            or not source_code.isdigit() or len(source_code) not in (6, 7, 8)
            or not isinstance(source_count, int) or source_count < 1
        ):
            raise SystemExit(f"Invalid or duplicate unique stock HSN reference for {product_id!r}")
        stock_reference_ids.add(product_id)
        unique_source_rows += source_count
        current_candidate = text(product.get("hsn_code"))
        product["hsn_stock_reference_code"] = source_code
        product["hsn_stock_reference_status"] = "unique_consistent"
        product["hsn_stock_reference_alignment"] = (
            "not_compared" if not current_candidate
            else ("agrees" if current_candidate == source_code else "differs")
        )
        product["hsn_stock_reference_record_count"] = source_count
        product["hsn_stock_reference_source_files"] = list(source_files)
        product["hsn_stock_reference_date"] = text(stock_hsn_data.get("source_reconciliation_date"))

    conflict_source_rows = 0
    for record in stock_conflicts:
        if not isinstance(record, list) or len(record) != 3:
            raise SystemExit("Every stock HSN conflict must be [website SKU, HSN codes, source row count]")
        product_id, conflict_codes, source_count = record
        product_id = text(product_id)
        codes = sorted({text(code) for code in conflict_codes if text(code)}) if isinstance(conflict_codes, list) else []
        product = catalogue_by_id.get(product_id)
        if (
            not product_id or product_id in stock_reference_ids or product is None
            or len(codes) < 2
            or any(not code.isdigit() or len(code) not in (6, 7, 8) for code in codes)
            or not isinstance(source_count, int) or source_count < 2
        ):
            raise SystemExit(f"Invalid or overlapping stock HSN conflict for {product_id!r}")
        stock_reference_ids.add(product_id)
        conflict_source_rows += source_count
        product["hsn_stock_reference_codes"] = codes
        product["hsn_stock_reference_status"] = "conflict"
        product["hsn_stock_reference_alignment"] = "conflicting_source_codes"
        product["hsn_stock_reference_record_count"] = source_count
        product["hsn_stock_reference_source_files"] = list(source_files)
        product["hsn_stock_reference_date"] = text(stock_hsn_data.get("source_reconciliation_date"))

    if (
        len(stock_records) != 796 or len(stock_conflicts) != 22
        or unique_source_rows != 828 or conflict_source_rows != 44
        or stock_hsn_data.get("unmapped_source_record_count") != 162
        or unique_source_rows + conflict_source_rows + stock_hsn_data.get("unmapped_source_record_count", 0) != stock_hsn_data.get("source_record_count")
    ):
        raise SystemExit("Stock HSN reference coverage or source-row reconciliation failed")

    # Attach the DPIIT guidebook ministry/department mapping to each product.
    # The crosswalk is versioned separately so the catalogue build can apply it
    # deterministically to both catalogue HSN candidates and supplier invoice codes.
    dpiit_hsn_mapping_path = ROOT / "assets/data/hsn-dpiit-ministry-mappings.json"
    try:
        dpiit_hsn_mapping_data = json.loads(dpiit_hsn_mapping_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid DPIIT HSN ministry mapping file: {exc}")
    if not isinstance(dpiit_hsn_mapping_data, dict) or dpiit_hsn_mapping_data.get("schema_version") != 1:
        raise SystemExit("DPIIT HSN ministry mapping file has an unsupported schema")
    dpiit_codes = dpiit_hsn_mapping_data.get("codes")
    if not isinstance(dpiit_codes, dict):
        raise SystemExit("DPIIT HSN ministry mapping file must contain a codes object")

    def map_dpiit_hsn_code(raw_code):
        code = text(raw_code)
        if not code:
            return {"code": "", "mapping_status": "missing_code", "ministry_departments": [], "residual_probable_ministries": []}
        entry = dpiit_codes.get(code)
        if not isinstance(entry, dict):
            return {"code": code, "mapping_status": "not_found_in_guidebook", "ministry_departments": [], "residual_probable_ministries": []}
        status = text(entry.get("mapping_status"))
        if status not in {"accepted_by_ministry", "residual_probable_ministry", "not_found_in_guidebook"}:
            raise SystemExit(f"Invalid DPIIT mapping status for HSN {code}: {status!r}")
        return {
            "code": code,
            "mapping_status": status,
            "ministry_departments": list(entry.get("ministry_departments") or []),
            "residual_probable_ministries": list(entry.get("residual_probable_ministries") or []),
        }

    for product in catalogue:
        supplier_codes = product.get("hsn_supplier_invoice_codes")
        if not isinstance(supplier_codes, list):
            supplier_codes = []
        existing_supplier_code = text(product.get("hsn_supplier_invoice_code"))
        if existing_supplier_code and existing_supplier_code not in supplier_codes:
            supplier_codes.append(existing_supplier_code)
        supplier_codes = sorted({text(code) for code in supplier_codes if text(code)})
        product["hsn_dpiit_mapping"] = {
            "guidebook_title": text(dpiit_hsn_mapping_data.get("guidebook_title")),
            "guidebook_version": text(dpiit_hsn_mapping_data.get("guidebook_version")),
            "guidebook_url": text(dpiit_hsn_mapping_data.get("guidebook_url")),
            "mapping_scope": text(dpiit_hsn_mapping_data.get("mapping_scope")),
            "catalogue_hsn": map_dpiit_hsn_code(product.get("hsn_code")),
            "supplier_invoice_hsn": [map_dpiit_hsn_code(code) for code in supplier_codes],
        }

    # Apply catalogue-wide GST-rate candidates to every catalogue record.
    # Product rates are persisted separately with effective date/source traceability.
    gst_rate_overrides_path = ROOT / "assets/data/gst-rate-candidate-overrides-2026-11-08.json"
    try:
        gst_rate_overrides_data = json.loads(gst_rate_overrides_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid GST rate candidate manifest: {exc}")
    source_gst_records = gst_rate_overrides_data.get("records") if isinstance(gst_rate_overrides_data, dict) else None
    source_pending_gst_records = gst_rate_overrides_data.get("pending_records", []) if isinstance(gst_rate_overrides_data, dict) else []
    # Fleetguard GST rates have a separate, dated accountant-approval addendum.
    # HSN classification is independent; the approval file records the exact HSN
    # candidate in force for each SKU without turning a review_required HSN final.
    fleetguard_approval_path = ROOT / "assets/data/fleetguard-accountant-approved-gst-2026-12-21.json"
    try:
        fleetguard_approval_data = json.loads(fleetguard_approval_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid Fleetguard accountant GST approval manifest: {exc}")
    fleetguard_approved_records = fleetguard_approval_data.get("records") if isinstance(fleetguard_approval_data, dict) else None
    fleetguard_approved_expected_count = fleetguard_approval_data.get("record_count")
    if (
        fleetguard_approval_data.get("schema_version") != 1
        or fleetguard_approval_data.get("approved_on") != "2026-12-21"
        or not text(fleetguard_approval_data.get("approval_source"))
        or not text(fleetguard_approval_data.get("scope"))
        or not text(fleetguard_approval_data.get("limitation"))
        or not isinstance(fleetguard_approved_expected_count, int)
        or isinstance(fleetguard_approved_expected_count, bool)
        or fleetguard_approved_expected_count <= 0
        or not isinstance(fleetguard_approved_records, list)
        or len(fleetguard_approved_records) != fleetguard_approved_expected_count
    ):
        raise SystemExit("Fleetguard accountant GST approval manifest has an unsupported schema or count")
    existing_pending_ids = {
        text(record.get("id")) for record in source_pending_gst_records
        if isinstance(record, dict) and text(record.get("id"))
    }
    fleetguard_approved_id_list = [
        text(record.get("id")) for record in fleetguard_approved_records
        if isinstance(record, dict) and text(record.get("id"))
    ]
    if (
        len(fleetguard_approved_id_list) != fleetguard_approved_expected_count
        or len(set(fleetguard_approved_id_list)) != fleetguard_approved_expected_count
        or existing_pending_ids.intersection(fleetguard_approved_id_list)
    ):
        raise SystemExit("Fleetguard accountant GST approval IDs are blank, duplicated or overlap the existing pending batch")
    if (
        gst_rate_overrides_data.get("schema_version") != 2
        or not isinstance(source_gst_records, list)
        or len(source_gst_records) != gst_rate_overrides_data.get("record_count")
        or not isinstance(source_pending_gst_records, list)
    ):
        raise SystemExit("GST rate candidate manifest has an unsupported schema or count")

    # Preserve the 27 November 1,993-product approval snapshot. The 4 December
    # ASK overlay promotes only its exact 90-SKU pending batch in memory.
    ask_approved_ids = set(ask_batch_ids)
    source_pending_by_id = {
        text(record.get("id")): record
        for record in source_pending_gst_records
        if isinstance(record, dict) and text(record.get("id"))
    }
    missing_ask_gst_ids = sorted(ask_approved_ids - set(source_pending_by_id))
    if missing_ask_gst_ids:
        raise SystemExit(f"ASK approval references SKUs without pending GST records: {missing_ask_gst_ids[:10]}")
    gst_records = list(source_gst_records)
    pending_gst_records = []
    approved_ask_gst_ids = set()
    for record in source_pending_gst_records:
        product_id = text(record.get("id")) if isinstance(record, dict) else ""
        if product_id not in ask_approved_ids:
            pending_gst_records.append(record)
            continue
        candidate = dict(record.get("gst_rate_candidate") or {})
        candidate.update({
            "total_rate_percent": ask_batch_approval.get("gst_rate_percent"),
            "cgst_rate_percent": ask_batch_approval.get("gst_cgst_rate_percent"),
            "sgst_rate_percent": ask_batch_approval.get("gst_sgst_rate_percent"),
            "igst_rate_percent": ask_batch_approval.get("gst_igst_rate_percent"),
            "effective_from": ask_batch_approval.get("gst_effective_from"),
            "accountant_approval_required": False,
            "invoice_ready": True,
            "accountant_approval_status": "approved",
            "last_checked_on": ask_batch_approval.get("approved_on"),
            "review_note": ask_batch_approval.get("gst_review_note"),
        })
        gst_records.append({
            "id": product_id,
            "hsn_code": ask_batch_approval.get("hsn_code"),
            "gst_rate_candidate": candidate,
        })
        approved_ask_gst_ids.add(product_id)
    if approved_ask_gst_ids != ask_approved_ids:
        raise SystemExit("The ASK GST approval overlay did not promote the exact verified 90-SKU set")

    fleetguard_approved_gst_ids = set()
    for record in fleetguard_approved_records:
        if not isinstance(record, dict):
            raise SystemExit("Every Fleetguard accountant-approved GST record must be an object")
        product_id = text(record.get("id"))
        candidate = record.get("gst_rate_candidate")
        product = next((p for p in catalogue if isinstance(p, dict) and text(p.get("id")) == product_id), None)
        if (
            not product_id or product_id in fleetguard_approved_gst_ids
            or product is None or text(product.get("brand_id")).casefold() != "fleetguard"
            or not isinstance(candidate, dict)
            or candidate.get("total_rate_percent") != 18
            or (candidate.get("cgst_rate_percent"), candidate.get("sgst_rate_percent"), candidate.get("igst_rate_percent")) != (9, 9, 18)
            or candidate.get("effective_from") != "2025-09-22"
            or candidate.get("invoice_ready") is not True
            or candidate.get("accountant_approval_required") is not False
            or candidate.get("accountant_approval_status") != "approved"
            or candidate.get("status") != "candidate_for_accountant_review"
            or not text(candidate.get("review_note"))
            or not isinstance(candidate.get("source_references"), list)
            or len(candidate.get("source_references")) < 2
            or (text(record.get("hsn_code")) and text(product.get("hsn_code")) != text(record.get("hsn_code")))
        ):
            raise SystemExit(f"Invalid Fleetguard accountant GST approval evidence for {product_id!r}")
        fleetguard_approved_gst_ids.add(product_id)
        gst_records.append(record)
    if fleetguard_approved_gst_ids != set(fleetguard_approved_id_list):
        raise SystemExit("Fleetguard accountant GST approval overlay did not cover the exact declared SKU set")

    catalogue_by_id = {text(p.get("id")): p for p in catalogue if isinstance(p, dict) and text(p.get("id"))}
    gst_rate_override_ids = set()
    for record in gst_records:
        if not isinstance(record, dict):
            raise SystemExit("Every GST rate candidate record must be an object")
        product_id = text(record.get("id"))
        if not product_id or product_id in gst_rate_override_ids:
            raise SystemExit(f"Missing or duplicate GST rate candidate SKU: {product_id!r}")
        gst_rate_override_ids.add(product_id)
        product = catalogue_by_id.get(product_id)
        candidate = record.get("gst_rate_candidate")
        if product is None or not isinstance(candidate, dict):
            raise SystemExit(f"Missing GST product or candidate object for {product_id}")
        if text(record.get("hsn_code")) and text(product.get("hsn_code")) != text(record.get("hsn_code")):
            raise SystemExit(f"GST overlay HSN mismatch for {product_id}")
        if candidate.get("total_rate_percent") not in (5, 18):
            raise SystemExit(f"Unsupported GST candidate rate for {product_id}")
        expected_split = (9, 18) if candidate.get("total_rate_percent") == 18 else (2.5, 5)
        if (candidate.get("cgst_rate_percent"), candidate.get("igst_rate_percent")) != expected_split or candidate.get("sgst_rate_percent") != expected_split[0]:
            raise SystemExit(f"Invalid GST candidate split for {product_id}")
        if (
            candidate.get("effective_from") != "2025-09-22"
            or candidate.get("invoice_ready") is not True
            or candidate.get("accountant_approval_required") is not False
            or candidate.get("accountant_approval_status") != "approved"
        ):
            raise SystemExit(f"GST candidate accountant approval/readiness mismatch for {product_id}")
        if not text(candidate.get("review_note")) or not candidate.get("source_references"):
            raise SystemExit(f"Missing GST evidence for {product_id}")
        product["gst_rate_candidate"] = candidate

    # New SKUs added after the dated accountant approval must have an explicit,
    # separate pending candidate. Never widen the approval scope implicitly.
    pending_gst_ids = set()
    for record in pending_gst_records:
        if not isinstance(record, dict):
            raise SystemExit("Every pending GST candidate record must be an object")
        product_id = text(record.get("id"))
        if not product_id or product_id in pending_gst_ids or product_id in gst_rate_override_ids:
            raise SystemExit(f"Missing, duplicate or already-approved pending GST SKU: {product_id!r}")
        pending_gst_ids.add(product_id)
        product = catalogue_by_id.get(product_id)
        candidate = record.get("gst_rate_candidate")
        if product is None or not isinstance(candidate, dict):
            raise SystemExit(f"Missing product or pending GST candidate for {product_id}")
        if text(record.get("hsn_code")) and text(product.get("hsn_code")) != text(record.get("hsn_code")):
            raise SystemExit(f"Pending GST overlay HSN mismatch for {product_id}")
        if (
            candidate.get("total_rate_percent") != 18
            or (candidate.get("cgst_rate_percent"), candidate.get("sgst_rate_percent"), candidate.get("igst_rate_percent")) != (9, 9, 18)
            or candidate.get("effective_from") != "2025-09-22"
            or candidate.get("invoice_ready") is not False
            or candidate.get("accountant_approval_required") is not True
            or candidate.get("accountant_approval_status") != "pending"
            or candidate.get("status") != "candidate_for_accountant_review"
            or not text(candidate.get("review_note"))
            or not isinstance(candidate.get("source_references"), list)
            or len(candidate.get("source_references")) < 2
        ):
            raise SystemExit(f"Invalid pending GST candidate or approval guard for {product_id}")
        product["gst_rate_candidate"] = candidate

    accountant_approval = gst_rate_overrides_data.get("accountant_approval")
    if (
        not isinstance(accountant_approval, dict)
        or accountant_approval.get("status") != "approved"
        or accountant_approval.get("approved_on") != "2026-11-27"
        or accountant_approval.get("catalogue_product_count") != len(gst_rate_override_ids) - len(approved_ask_gst_ids) - len(fleetguard_approved_gst_ids)
        or not text(accountant_approval.get("approval_source"))
        or not text(accountant_approval.get("scope"))
        or not text(accountant_approval.get("limitation"))
    ):
        raise SystemExit("GST candidate accountant approval record is missing or invalid")

    covered_gst_ids = gst_rate_override_ids | pending_gst_ids
    missing_gst_ids = sorted(set(catalogue_by_id) - covered_gst_ids)
    orphan_gst_ids = sorted(covered_gst_ids - set(catalogue_by_id))
    if missing_gst_ids or orphan_gst_ids:
        raise SystemExit(
            "GST candidate coverage mismatch: "
            f"{len(gst_rate_override_ids)} approved + {len(pending_gst_ids)} pending "
            f"for {len(catalogue_by_id)} catalogue records; "
            f"missing={missing_gst_ids[:10]}, orphan={orphan_gst_ids[:10]}"
        )

    gst_rate_policy_path = ROOT / "assets/data/gst-rate-final-policy-2026-11-08.json"
    try:
        gst_rate_policy = json.loads(gst_rate_policy_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid final GST rate policy: {exc}")
    if (
        not isinstance(gst_rate_policy, dict)
        or gst_rate_policy.get("schema_version") != 1
        or gst_rate_policy.get("effective_from") != "2025-09-22"
        or gst_rate_policy.get("default_rate_percent") != 18
        or gst_rate_policy.get("default_cgst_rate_percent") != 9
        or gst_rate_policy.get("default_sgst_rate_percent") != 9
        or gst_rate_policy.get("default_igst_rate_percent") != 18
        or not isinstance(gst_rate_policy.get("accountant_approval"), dict)
        or gst_rate_policy["accountant_approval"].get("status") != "approved"
        or gst_rate_policy["accountant_approval"].get("approved_on") != "2026-11-27"
        or gst_rate_policy["accountant_approval"].get("catalogue_product_count") != len(gst_rate_override_ids) - len(approved_ask_gst_ids) - len(fleetguard_approved_gst_ids)
    ):
        raise SystemExit("Final GST rate policy has an unsupported schema/default rate")

    default_sources = gst_rate_policy.get("default_source_references")
    if not isinstance(default_sources, list) or len(default_sources) < 2:
        raise SystemExit("Final GST default-rate source references are missing")
    exceptions = gst_rate_policy.get("tractor_exceptions")
    if not isinstance(exceptions, list) or len(exceptions) != 1:
        raise SystemExit("Expected exactly one evidence-backed 5% tractor exception")
    exception_by_id = {}
    for exception in exceptions:
        product_id = text(exception.get("id"))
        product = catalogue_by_id.get(product_id)
        if (
            not product_id or product_id in exception_by_id or product is None
            or text(product.get("hsn_code")) != text(exception.get("hsn_code"))
            or text(product.get("name") or product.get("product_name")) != text(exception.get("product_name"))
            or exception.get("gst_rate_percent") != 5
            or exception.get("cgst_rate_percent") != 2.5
            or exception.get("sgst_rate_percent") != 2.5
            or exception.get("igst_rate_percent") != 5
            or not any("tractor" in text(v).casefold() for v in (product.get("vehicles") or []))
            or not text(exception.get("basis")) or not exception.get("source_references")
            or exception.get("invoice_ready") is not True
            or exception.get("accountant_approval_required") is not False
            or exception.get("accountant_approval_status") != "approved"
        ):
            raise SystemExit(f"GST tractor exception evidence/policy mismatch: {product_id}")
        exception_by_id[product_id] = exception

    general_rate_resolutions = gst_rate_policy.get("resolved_general_rate_products")
    if not isinstance(general_rate_resolutions, list):
        raise SystemExit("GST general-rate resolutions must be a list")
    general_rate_by_id = {}
    for resolution in general_rate_resolutions:
        product_id = text(resolution.get("id"))
        product = catalogue_by_id.get(product_id)
        expected_vehicles = resolution.get("vehicle_applications") or []
        if (
            not product_id or product_id in general_rate_by_id or product is None
            or text(product.get("hsn_code")) != text(resolution.get("hsn_code"))
            or text(product.get("name") or product.get("product_name")) != text(resolution.get("product_name"))
            or not expected_vehicles or not set(expected_vehicles).issubset(set(product.get("vehicles") or []))
            or any("tractor" in text(v).casefold() for v in (product.get("vehicles") or []))
            or not text(resolution.get("basis"))
        ):
            raise SystemExit(f"GST 18% vehicle-use resolution does not match product: {product_id}")
        general_rate_by_id[product_id] = resolution

    tractor_review = gst_rate_policy.get("tractor_general_rate_review")
    if not isinstance(tractor_review, list):
        raise SystemExit("GST tractor general-rate review list is missing")
    tractor_review_by_id = {}
    for review in tractor_review:
        product_id = text(review.get("id"))
        product = catalogue_by_id.get(product_id)
        if (
            not product_id or product_id in tractor_review_by_id or product is None
            or text(product.get("hsn_code")) != text(review.get("hsn_code"))
            or text(product.get("name") or product.get("product_name")) != text(review.get("product_name"))
            or review.get("rate_percent") != 18
            or not any("tractor" in text(v).casefold() for v in (product.get("vehicles") or []))
            or not text(review.get("basis")) or not review.get("source_references")
        ):
            raise SystemExit(f"GST tractor 18% review does not match product: {product_id}")
        tractor_review_by_id[product_id] = review

    for product_id, product in catalogue_by_id.items():
        exception = exception_by_id.get(product_id)
        if exception:
            rate = 5
            cgst_rate = sgst_rate = 2.5
            basis = text(exception.get("basis"))
            sources = exception.get("source_references")
        else:
            rate = 18
            cgst_rate = sgst_rate = 9
            basis = text(gst_rate_policy.get("default_basis"))
            sources = default_sources
        if not basis:
            raise SystemExit(f"GST rate basis missing for {product_id}")
        product["gst_rate_percent"] = rate
        product["gst_cgst_rate_percent"] = cgst_rate
        product["gst_sgst_rate_percent"] = sgst_rate
        product["gst_igst_rate_percent"] = rate
        product["gst_rate_effective_from"] = text(gst_rate_policy.get("effective_from"))
        product["gst_rate_source_reference"] = "; ".join(text(source) for source in sources if text(source))
        product["gst_rate_basis"] = basis

        candidate = product.get("gst_rate_candidate")
        if isinstance(candidate, dict):
            candidate["total_rate_percent"] = rate
            candidate["cgst_rate_percent"] = cgst_rate
            candidate["sgst_rate_percent"] = sgst_rate
            candidate["igst_rate_percent"] = rate
            candidate["effective_from"] = text(gst_rate_policy.get("effective_from"))
            candidate["source_references"] = list(dict.fromkeys(list(candidate.get("source_references") or []) + list(sources or [])))
            if product_id in pending_gst_ids:
                candidate["accountant_approval_status"] = "pending"
                candidate["accountant_approval_required"] = True
                candidate["invoice_ready"] = False
                candidate["status"] = "candidate_for_accountant_review"
            else:
                candidate["accountant_approval_status"] = "approved"
                candidate["accountant_approval_required"] = False
                candidate["invoice_ready"] = True
            if product_id in general_rate_by_id:
                candidate["status"] = "candidate_for_accountant_review"
                candidate["review_note"] = text(general_rate_by_id[product_id].get("basis")) + " The notified tractor-only 5% entry does not apply to this Tata Ace/Intra product."
            elif product_id in tractor_review_by_id:
                candidate["status"] = "candidate_for_accountant_review"
                candidate["review_note"] = text(tractor_review_by_id[product_id].get("basis"))
            elif exception:
                candidate["status"] = "candidate_for_accountant_review"
                candidate["review_note"] = basis + " Accountant approval was recorded on 2026-11-10; the GST rate candidate is marked invoice-ready. HSN classification remains a separate control."

    def normalize_slug(value):
        value = text(value).casefold()
        value = re.sub(r"[^a-z0-9]+", "-", value)
        return re.sub(r"-{2,}", "-", value).strip("-")
    
    # Public product URLs are lowercase ASCII slugs. Normalize the master before
    # rebuilding projections/pages so one malformed source slug cannot produce
    # duplicate URL variants or leave an orphaned generated page behind.
    slug_overrides = {
        "SVKS000686": "fleetguard-fa0016700-154-90x49-20mm-spicer-transmission-tml-3118-4018-al-4018-amw-2518-eicher-mega-40-40-patti-type",
        "SVKS000947": "texspin-tx-6638sc-clutch-release-bearing-ashok-leyland-31ton",
        "SVKS000998": "texspin-tx-6647sc-clutch-release-bearing-ashok-leyland-1616",
        "SVKS000047": "sbam495-10-inch-center-bolt-5-8-leyland-u-truck",
        "SVKS000142": "50-mm-bell-crank-washer-6mm-thickness",
    }

    slug_seen = set()
    for product in catalogue:
        if not product.get("id"):
            continue
        original_slug = text(product.get("slug"))
        override_slug = slug_overrides.get(text(product.get("id")))
        normalized_slug = normalize_slug(override_slug or original_slug)
        if not normalized_slug:
            raise SystemExit(f"{text(product.get('id'))}: product slug normalizes to an empty route")
        if normalized_slug in slug_seen:
            raise SystemExit(
                f"Duplicate normalized product slug for {text(product.get('id'))}: {normalized_slug}"
            )
        slug_seen.add(normalized_slug)
        # Compare against the persisted slug, not the override candidate. The
        # old code selected override_slug as current_slug and consequently
        # failed to write overrides when the candidate itself was normalized.
        if normalized_slug != original_slug:
            product["slug"] = normalized_slug
            product["catalogue_updated_at"] = text(product.get("catalogue_updated_at")) or ""
    
    def arr(v):
        if isinstance(v, list):
            return [text(x) for x in v if text(x)]
        return [x.strip() for x in re.split(r"[,;]", text(v)) if x.strip()]
    
    def approximate_weight_grams(p):
        """Read the catalogue's per-unit approximate packed weight in grams."""
        for field in ("approx_weight_g", "weight_g", "shipping_weight_g", "approx_weight_grams"):
            value = p.get(field)
            if value is None or value == "":
                continue
            try:
                grams = float(value)
            except (TypeError, ValueError):
                continue
            if 0 < grams <= 200000:
                return int(round(grams))
        return None

    # Durable, explicitly sourced weight estimates are kept separately from the
    # master catalogue so every generated projection can be rebuilt consistently.
    weight_estimates_path = ROOT / "assets" / "data" / "approximate-product-weights.json"
    if weight_estimates_path.exists():
        try:
            weight_data = json.loads(weight_estimates_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise SystemExit(f"Invalid product weight estimates file: {exc}")
        records = weight_data.get("products") if isinstance(weight_data, dict) else None
        if not isinstance(records, list):
            raise SystemExit("Product weight estimates must contain a products array")

        weight_products_by_id = {
            text(product.get("id")): product
            for product in catalogue
            if isinstance(product, dict) and text(product.get("id"))
        }
        seen_weight_ids = set()
        weights_changed = False
        for estimate in records:
            if not isinstance(estimate, dict):
                raise SystemExit("Every product weight estimate must be an object")
            pid = text(estimate.get("id"))
            expected_part_number = text(estimate.get("part_number"))
            if not pid or not expected_part_number:
                raise SystemExit("Every product weight estimate needs id and part_number")
            if pid in seen_weight_ids:
                raise SystemExit(f"Duplicate product weight estimate for {pid}")
            seen_weight_ids.add(pid)

            product = weight_products_by_id.get(pid)
            if product is None:
                raise SystemExit(f"Weight estimate references unknown catalogue product: {pid}")
            actual_part_number = text(product.get("part_number") or product.get("partNumber"))
            if actual_part_number != expected_part_number:
                raise SystemExit(
                    f"Weight estimate part-number mismatch for {pid}: "
                    f"{expected_part_number!r} != {actual_part_number!r}"
                )

            estimate_grams = approximate_weight_grams(estimate)
            if estimate_grams is None:
                raise SystemExit(f"Invalid approximate weight for catalogue product {pid}")
            if product.get("approx_weight_g") != estimate_grams:
                product["approx_weight_g"] = estimate_grams
                weights_changed = True
            # Keep calculation and provenance alongside the packed checkout weight.
            for field in (
                "calculated_weight_g",
                "weight_estimation_status",
                "weight_estimation_method",
                "weight_estimation_notes",
            ):
                value = estimate.get(field)
                if value is not None and product.get(field) != value:
                    product[field] = value
                    weights_changed = True

        if weights_changed:
            CATALOGUE_PATH.write_text(
                json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )

    # Explicit component and fitment dimensions are not parcel/carton dimensions.
    dimension_specs_path = ROOT / "assets" / "data" / "product-dimension-specifications.json"
    if dimension_specs_path.exists():
        try:
            dimension_data = json.loads(dimension_specs_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise SystemExit(f"Invalid product dimension specifications file: {exc}")
        dimension_records = dimension_data.get("products") if isinstance(dimension_data, dict) else None
        if not isinstance(dimension_records, list):
            raise SystemExit("Product dimension specifications must contain a products array")

        # Catalogue name overrides are applied later in this build. Use any pending,
        # source-backed product-name override for dimension identity validation so
        # a legitimate catalogue rename does not fail against the pre-override name.
        pending_name_updates = {}
        pending_catalogue_override_path = ROOT / "assets/data/catalogue_overrides.json"
        if pending_catalogue_override_path.exists():
            try:
                pending_catalogue_override = json.loads(
                    pending_catalogue_override_path.read_text(encoding="utf-8")
                )
            except (OSError, json.JSONDecodeError) as exc:
                raise SystemExit(f"Invalid catalogue override file: {exc}")
            for pending_update in pending_catalogue_override.get("field_updates", []):
                if not isinstance(pending_update, dict):
                    continue
                pending_id = text(pending_update.get("id"))
                pending_name_value = (
                    pending_update.get("product_name")
                    if "product_name" in pending_update
                    else pending_update.get("name")
                )
                if pending_id and pending_name_value is not None:
                    pending_name_updates[pending_id] = text(pending_name_value)

        dimension_products_by_id = {
            text(product.get("id")): product
            for product in catalogue
            if isinstance(product, dict) and text(product.get("id"))
        }
        seen_dimension_ids = set()
        dimensions_changed = False
        for record in dimension_records:
            if not isinstance(record, dict):
                raise SystemExit("Every product dimension record must be an object")
            pid = text(record.get("id"))
            expected_part_number = text(record.get("part_number"))
            expected_product_name = text(record.get("product_name"))
            if not pid or not expected_product_name:
                raise SystemExit("Every product dimension record needs id and product_name")
            if pid in seen_dimension_ids:
                raise SystemExit(f"Duplicate product dimension record for {pid}")
            seen_dimension_ids.add(pid)

            product = dimension_products_by_id.get(pid)
            if product is None or product.get("active") is False:
                raise SystemExit(f"Dimension record references an unknown/inactive product: {pid}")
            actual_part_number = text(product.get("part_number") or product.get("partNumber"))
            actual_product_name = pending_name_updates.get(
                pid, text(product.get("product_name") or product.get("name"))
            )
            if actual_part_number != expected_part_number:
                raise SystemExit(
                    f"Dimension part-number mismatch for {pid}: "
                    f"{expected_part_number!r} != {actual_part_number!r}"
                )
            if actual_product_name != expected_product_name:
                raise SystemExit(
                    f"Dimension product-name mismatch for {pid}: "
                    f"{expected_product_name!r} != {actual_product_name!r}"
                )

            specifications = record.get("specs", [])
            has_optional_weight_metadata = (
                "declared_net_content_g" in record
                or "manufacturer_weight_kg" in record
            )
            if not isinstance(specifications, list) or (
                not specifications and not has_optional_weight_metadata
            ):
                raise SystemExit(f"Product measurement record has no dimensions or weight metadata: {pid}")
            current_specs = product.get("dimension_specs_mm")
            if current_specs is None:
                current_specs = []
            if not isinstance(current_specs, list):
                raise SystemExit(f"Invalid existing dimension_specs_mm for {pid}")
            merged_specs = list(current_specs)
            current_by_name = {
                text(spec.get("name")): spec
                for spec in merged_specs
                if isinstance(spec, dict) and text(spec.get("name"))
            }
            seen_names = set()
            for specification in specifications:
                if not isinstance(specification, dict):
                    raise SystemExit(f"Invalid dimension specification for {pid}")
                name = text(specification.get("name"))
                value = specification.get("value_mm")
                source = text(specification.get("source"))
                if (
                    not name
                    or not isinstance(value, (int, float))
                    or isinstance(value, bool)
                    or not (0 < value < float("inf"))
                    or not source
                ):
                    raise SystemExit(f"Invalid named dimension value for {pid}: {specification!r}")
                if name in seen_names:
                    raise SystemExit(f"Duplicate dimension name for {pid}: {name}")
                seen_names.add(name)
                normalized = {"name": name, "value_mm": value, "source": source}
                previous = current_by_name.get(name)
                if previous is not None:
                    if previous.get("value_mm") != value or previous.get("source") != source:
                        if record.get("reconcile_existing_specs") is not True:
                            if previous.get("value_mm") != value:
                                raise SystemExit(
                                    f"Conflicting dimension value for {pid} / {name}: "
                                    f"{previous.get('value_mm')!r} != {value!r}"
                                )
                            continue
                        # A source-backed manifest record may explicitly supersede
                        # an older projected measurement after supplier reconciliation.
                        merged_specs = [
                            normalized if isinstance(candidate, dict) and text(candidate.get("name")) == name else candidate
                            for candidate in merged_specs
                        ]
                        current_by_name[name] = normalized
                        dimensions_changed = True
                    continue
                merged_specs.append(normalized)
                current_by_name[name] = normalized
                dimensions_changed = True

            if product.get("dimension_specs_mm") != merged_specs:
                product["dimension_specs_mm"] = merged_specs
                dimensions_changed = True
            dimension_label = text(record.get("dimensions_label")) or (
                "Named component or fitment specifications (mm); not shipping-carton dimensions"
            )
            if product.get("dimensions_label") != dimension_label:
                product["dimensions_label"] = dimension_label
                dimensions_changed = True
            dimension_source = "product_dimension_specifications_manifest"
            if product.get("dimensions_source") != dimension_source:
                product["dimensions_source"] = dimension_source
                dimensions_changed = True

            # Preserve declared contents mass separately from packed shipping mass.
            if "declared_net_content_g" in record:
                declared_net_content_g = record.get("declared_net_content_g")
                if (
                    not isinstance(declared_net_content_g, (int, float))
                    or isinstance(declared_net_content_g, bool)
                    or not (0 < declared_net_content_g <= 50000)
                ):
                    raise SystemExit(f"Invalid declared net-content mass for {pid}")
                content_status = text(record.get("declared_net_content_status"))
                content_source = text(record.get("declared_net_content_source"))
                content_notes = text(record.get("declared_net_content_notes"))
                if content_status != "catalogue_declared_content" or not content_source or not content_notes:
                    raise SystemExit(f"Missing declared-content provenance for {pid}")
                for field, value in (
                    ("declared_net_content_g", int(declared_net_content_g)),
                    ("declared_net_content_status", content_status),
                    ("declared_net_content_source", content_source),
                    ("declared_net_content_notes", content_notes),
                ):
                    if product.get(field) != value:
                        product[field] = value
                        dimensions_changed = True
                # Never treat content-only mass as packed shipping weight.
                if product.get("approx_weight_g") is None:
                    product.pop("approx_weight_g", None)


            # Exact manufacturer net weights can coexist with component dimensions.
            # Only publish a packed checkout value after validating source, model,
            # the stated packaging allowance and the round-up calculation.
            if "manufacturer_weight_kg" in record:
                try:
                    manufacturer_weight_kg = float(record.get("manufacturer_weight_kg"))
                except (TypeError, ValueError):
                    raise SystemExit(f"Invalid manufacturer weight for {pid}")
                if (
                    not (0 < manufacturer_weight_kg < float("inf"))
                    or manufacturer_weight_kg != manufacturer_weight_kg
                ):
                    raise SystemExit(f"Invalid manufacturer weight for {pid}")
                if text(record.get("manufacturer_weight_status")) != "verified":
                    raise SystemExit(f"Manufacturer weight is not verified for {pid}")
                source_url = text(record.get("manufacturer_weight_source_url"))
                if not source_url.startswith("https://cad.timken.com/"):
                    raise SystemExit(f"Unapproved manufacturer weight source for {pid}")
                if text(product.get("brand")).casefold() != "timken":
                    raise SystemExit(f"Manufacturer weight source does not match Timken brand for {pid}")
                if not text(record.get("manufacturer_weight_notes")):
                    raise SystemExit(f"Missing manufacturer weight notes for {pid}")
                allowance = record.get("manufacturer_weight_packaging_allowance_percent")
                rounding_step = record.get("manufacturer_weight_round_up_to_g")
                if allowance != 5 or rounding_step != 50:
                    raise SystemExit(f"Unsupported manufacturer packed-weight method for {pid}")
                import math
                packed_weight_g = math.ceil(
                    (manufacturer_weight_kg * 1000 * (1 + allowance / 100)) / rounding_step
                ) * rounding_step
                if record.get("manufacturer_weight_approx_packed_g") != packed_weight_g:
                    raise SystemExit(f"Manufacturer packed-weight calculation mismatch for {pid}")
                notes = text(record.get("manufacturer_weight_notes"))
                method = (
                    "Manufacturer-reported net product weight; packed checkout estimate "
                    "adds a 5% packaging allowance and rounds up to the next 50 g."
                )
                manufacturer_metadata = {
                    "manufacturer_weight_kg": manufacturer_weight_kg,
                    "manufacturer_weight_status": "verified",
                    "manufacturer_spec_source": source_url,
                    "manufacturer_spec_notes": notes,
                    "calculated_weight_g": int(round(manufacturer_weight_kg * 1000)),
                    "approx_weight_g": packed_weight_g,
                    "weight_estimation_status": "manufacturer_verified",
                    "weight_estimation_method": method,
                    "weight_estimation_notes": notes,
                }
                for field, value in manufacturer_metadata.items():
                    if product.get(field) != value:
                        product[field] = value
                        dimensions_changed = True

        if dimensions_changed:
            CATALOGUE_PATH.write_text(
                json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
    # Manufacturer-sourced WABCO metadata and safe packed-weight estimates.
    wabco_specs_path = ROOT / "assets" / "data" / "wabco-product-specifications.json"
    if wabco_specs_path.exists():
        try:
            wabco_data = json.loads(wabco_specs_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise SystemExit(f"Invalid WABCO product specifications file: {exc}")
        wabco_records = wabco_data.get("products") if isinstance(wabco_data, dict) else None
        if not isinstance(wabco_records, list):
            raise SystemExit("WABCO specifications must contain a products array")

        wabco_products_by_id = {
            text(product.get("id")): product
            for product in catalogue
            if isinstance(product, dict) and text(product.get("id"))
        }
        seen_wabco_ids = set()
        wabco_changed = False
        import math

        for spec in wabco_records:
            if not isinstance(spec, dict):
                raise SystemExit("Every WABCO product specification must be an object")
            pid = text(spec.get("id"))
            expected_part_number = text(spec.get("part_number"))
            if not pid or not expected_part_number:
                raise SystemExit("Every WABCO specification needs id and part_number")
            if pid in seen_wabco_ids:
                raise SystemExit(f"Duplicate WABCO specification for {pid}")
            seen_wabco_ids.add(pid)

            product = wabco_products_by_id.get(pid)
            if product is None:
                raise SystemExit(f"WABCO specification references unknown product: {pid}")
            actual_part_number = text(product.get("part_number") or product.get("partNumber"))
            if actual_part_number != expected_part_number:
                raise SystemExit(
                    f"WABCO part-number mismatch for {pid}: "
                    f"{expected_part_number!r} != {actual_part_number!r}"
                )
            if text(product.get("brand_name") or product.get("brand")).casefold() != "wabco":
                raise SystemExit(f"WABCO specification references a non-WABCO product: {pid}")

            weight_status = text(spec.get("weight_status"))
            if weight_status not in {"verified", "unusable_zero", "unusable_0.001kg", "not_located"}:
                raise SystemExit(f"Invalid WABCO weight status for {pid}: {weight_status!r}")
            manufacturer_weight = spec.get("manufacturer_weight_kg")
            if manufacturer_weight is not None:
                try:
                    manufacturer_weight = float(manufacturer_weight)
                except (TypeError, ValueError):
                    raise SystemExit(f"Invalid WABCO manufacturer weight for {pid}")
                if manufacturer_weight < 0 or manufacturer_weight == float("inf") or manufacturer_weight != manufacturer_weight:
                    raise SystemExit(f"Invalid WABCO manufacturer weight for {pid}")
            elif weight_status != "not_located":
                raise SystemExit(f"Missing official WABCO weight for {pid}")

            dims = spec.get("manufacturer_dimensions_mm")
            if dims is not None:
                if (
                    not isinstance(dims, list)
                    or len(dims) != 3
                    or any(not isinstance(v, (int, float)) or isinstance(v, bool) or v <= 0 for v in dims)
                ):
                    raise SystemExit(f"Invalid official overall dimensions for WABCO product {pid}")
            dimension_specs = spec.get("manufacturer_dimension_specs")
            if not isinstance(dimension_specs, list) or any(not isinstance(v, str) for v in dimension_specs):
                raise SystemExit(f"Invalid WABCO dimension specifications for {pid}")
            if not text(spec.get("source_url")):
                raise SystemExit(f"Missing official WABCO source URL for {pid}")

            estimate_grams = spec.get("approx_weight_g")
            if weight_status == "verified":
                if manufacturer_weight is None or manufacturer_weight <= 0.001:
                    raise SystemExit(f"Verified WABCO weight is not plausible for {pid}")
                if not isinstance(estimate_grams, (int, float)) or isinstance(estimate_grams, bool) or estimate_grams <= 0:
                    raise SystemExit(f"Verified WABCO product has no packed estimate: {pid}")
                allowance = spec.get("packaging_allowance_percent")
                rounding_step = spec.get("round_up_to_g")
                if allowance != 5 or rounding_step != 50:
                    raise SystemExit(f"Unsupported WABCO packed-weight method for {pid}")
                expected_grams = math.ceil((manufacturer_weight * 1000 * (1 + allowance / 100)) / rounding_step) * rounding_step
                if int(estimate_grams) != expected_grams:
                    raise SystemExit(
                        f"WABCO packed-weight mismatch for {pid}: "
                        f"{estimate_grams!r} != {expected_grams!r}"
                    )
            elif estimate_grams is not None:
                raise SystemExit(f"Unverified WABCO weight must not be used for checkout: {pid}")

            metadata = {
                "manufacturer_weight_kg": manufacturer_weight,
                "manufacturer_weight_status": weight_status,
                "manufacturer_dimensions_mm": dims,
                "manufacturer_dimension_specs": dimension_specs,
                "manufacturer_spec_source": text(spec.get("source_url")),
                "manufacturer_spec_notes": text(spec.get("notes")),
            }
            for field, value in metadata.items():
                if product.get(field) != value:
                    product[field] = value
                    wabco_changed = True

            # Only use defensible manufacturer weights for checkout. For official
            # 0 kg / 1 g values, keep the source value as metadata but do not
            # overwrite a pre-existing manually verified shipping weight.
            if estimate_grams is not None:
                if product.get("approx_weight_g") != int(estimate_grams):
                    product["approx_weight_g"] = int(estimate_grams)
                    wabco_changed = True

        if wabco_changed:
            CATALOGUE_PATH.write_text(
                json.dumps(catalogue, ensure_ascii=False, indent=2) + chr(10),
                encoding="utf-8",
            )

    # A temporary sheet override file is used for an exact workbook-to-catalogue
    # reconciliation. It is deleted after the projection commit.
    override_path = ROOT / "assets/data/catalogue_overrides.json"
    if override_path.exists():
        override = json.loads(override_path.read_text(encoding="utf-8"))
        overrides = {text(p.get("id")): p for p in override.get("products", []) if p.get("id")}
        category_updates = {text(p.get("id")): p for p in override.get("category_updates", []) if p.get("id")}
        application_updates = override.get("application_updates", [])
    
        by_id = {text(p.get("id")): p for p in catalogue if p.get("id")}

        # Narrow field updates preserve all other canonical product data. This is
        # used for corrections that must not replace prices, taxonomy, imagery,
        # applications, vehicle mappings, or editorial content.
        for field_update in override.get("field_updates", []):
            if not isinstance(field_update, dict):
                raise SystemExit("Catalogue field update must be an object")
            pid = text(field_update.get("id"))
            current = by_id.get(pid)
            if not current:
                raise SystemExit(f"Field update references unknown catalogue product: {pid}")
            unknown_fields = set(field_update) - {
                "id", "part_number", "partNumber", "mrp", "selling_price",
                "discount_percent", "discountPercent", "product_name", "name",
                "description", "manufacturer_part_number", "manufacturer_part_numbers",
                "oem_numbers", "alternate_part_numbers", "cross_references",
                "vehicles", "applications",
            }
            if unknown_fields:
                raise SystemExit(
                    f"Unsupported catalogue field update for {pid}: {', '.join(sorted(unknown_fields))}"
                )
            if "part_number" in field_update or "partNumber" in field_update:
                part_number = text(
                    field_update.get("part_number")
                    if "part_number" in field_update
                    else field_update.get("partNumber")
                )
                if not part_number:
                    raise SystemExit(f"Part number update is empty for catalogue product: {pid}")
                current["part_number"] = part_number
                current["partNumber"] = part_number

            # Source-backed SKU metadata corrections are applied narrowly so
            # existing catalogue identity, images, taxonomy, GST and HSN data
            # remain untouched.
            for string_field in (
                "product_name", "name", "description", "manufacturer_part_number",
            ):
                if string_field in field_update:
                    value = text(field_update[string_field])
                    if string_field in {"product_name", "name", "description"} and not value:
                        raise SystemExit(
                            f"{string_field} update is empty for catalogue product {pid}"
                        )
                    current[string_field] = value

            if "product_name" in field_update and "name" not in field_update:
                current["name"] = current["product_name"]
            if "name" in field_update and "product_name" not in field_update:
                current["product_name"] = current["name"]

            for list_field in (
                "manufacturer_part_numbers", "oem_numbers", "alternate_part_numbers",
                "cross_references", "vehicles", "applications",
            ):
                if list_field not in field_update:
                    continue
                values = field_update[list_field]
                if not isinstance(values, list):
                    raise SystemExit(
                        f"{list_field} update must be a list for catalogue product {pid}"
                    )
                normalized = [text(value) for value in values]
                if any(not value for value in normalized):
                    raise SystemExit(
                        f"{list_field} update contains an empty value for catalogue product {pid}"
                    )
                current[list_field] = normalized

            if text(override.get("updated_at")):
                current["catalogue_updated_at"] = text(override.get("updated_at"))

            price_updated = False
            for price_field in ("mrp", "selling_price"):
                if price_field not in field_update:
                    continue
                try:
                    amount = float(field_update[price_field])
                except (TypeError, ValueError):
                    raise SystemExit(
                        f"Invalid {price_field} for catalogue product {pid}: {field_update[price_field]!r}"
                    )
                if not (amount > 0 and amount < float("inf")):
                    raise SystemExit(
                        f"{price_field} must be a finite positive amount for catalogue product {pid}"
                    )
                current[price_field] = field_update[price_field]
                price_updated = True

            discount_field = (
                "discount_percent" if "discount_percent" in field_update
                else "discountPercent" if "discountPercent" in field_update
                else None
            )
            if discount_field:
                try:
                    discount = float(field_update[discount_field])
                except (TypeError, ValueError):
                    raise SystemExit(
                        f"Invalid discount percentage for catalogue product {pid}: {field_update[discount_field]!r}"
                    )
                if not (0 <= discount <= 100 and discount < float("inf")):
                    raise SystemExit(
                        f"Discount percentage must be between 0 and 100 for catalogue product {pid}"
                    )
                current["discount_percent"] = int(round(discount))
                current["discountPercent"] = int(round(discount))
            elif price_updated:
                try:
                    mrp = float(current.get("mrp"))
                    selling_price = float(current.get("selling_price"))
                except (TypeError, ValueError):
                    raise SystemExit(
                        f"Both MRP and selling price are required to calculate discount for {pid}"
                    )
                if not (mrp > 0 and mrp < float("inf")):
                    raise SystemExit(f"MRP must be positive before calculating discount for {pid}")
                if not (0 <= selling_price <= mrp and selling_price < float("inf")):
                    raise SystemExit(
                        f"Selling price must be positive and no greater than MRP for {pid}"
                    )
                discount = int(round((mrp - selling_price) / mrp * 100))
                current["discount_percent"] = discount
                current["discountPercent"] = discount

            if price_updated and not discount_field:
                try:
                    mrp = float(current.get("mrp"))
                    selling_price = float(current.get("selling_price"))
                except (TypeError, ValueError):
                    raise SystemExit(
                        f"Both MRP and selling price are required for pricing update {pid}"
                    )
                if not (0 < selling_price <= mrp):
                    raise SystemExit(f"Invalid MRP/selling price relationship for {pid}")

        # Application-only source reconciliations are intentionally separate from
        # the sheet product overrides above. Each entry may append notes to exactly
        # one existing product's applications array and cannot alter other fields.
        if not isinstance(application_updates, list):
            raise SystemExit("Catalogue application_updates must be a list")
        application_update_ids = []
        for application_update in application_updates:
            if not isinstance(application_update, dict):
                raise SystemExit("Catalogue application update must be an object")
            if set(application_update) != {"id", "append"}:
                raise SystemExit("Catalogue application update may contain only id and append")
            pid = text(application_update.get("id"))
            current = by_id.get(pid)
            if not pid or current is None:
                raise SystemExit(f"Application update references unknown catalogue product: {pid}")
            if pid in application_update_ids:
                raise SystemExit(f"Duplicate catalogue application update: {pid}")
            application_update_ids.append(pid)
            appended_notes = application_update.get("append")
            if not isinstance(appended_notes, list) or not appended_notes:
                raise SystemExit(f"Application update must append at least one note: {pid}")
            existing_applications = arr(current.get("applications"))
            for note in appended_notes:
                note_text = text(note)
                if not note_text:
                    raise SystemExit(f"Application update contains an empty note: {pid}")
                if note_text not in existing_applications:
                    existing_applications.append(note_text)
            current["applications"] = existing_applications

        for pid, sheet_row in overrides.items():
            current = by_id.get(pid)

            # Description-only overrides are deliberately supported so approved
            # SEO copy can be applied without overwriting prices, taxonomy,
            # applications, vehicle mappings, image references, or product state.
            override_fields = set(sheet_row) - {"id"}
            if override_fields == {"description"}:
                if current is None:
                    raise SystemExit(
                        f"Description override references unknown catalogue product: {pid}"
                    )
                description = text(sheet_row.get("description"))
                if not description:
                    raise SystemExit(
                        f"Description override is empty for catalogue product: {pid}"
                    )
                current["description"] = description
                continue

            if current is None:
                current = {}
                catalogue.append(current)
                by_id[pid] = current
    
            part = text(sheet_row.get("part_number"))
            slug = text(sheet_row.get("slug"))
            current.update({
                "id": pid,
                "slug": slug,
                "part_number": part,
                "manufacturer_part_number": text(sheet_row.get("manufacturer_part_number")),
                "mrp": sheet_row.get("mrp"),
                "selling_price": sheet_row.get("selling_price"),
                "discount_percent": sheet_row.get("discount_percent"),
                "discountPercent": sheet_row.get("discount_percent"),
                "product_name": text(sheet_row.get("product_name")),
                "name": text(sheet_row.get("product_name")),
                "partNumber": part,
                "brand_id": text(sheet_row.get("brand_id")),
                "brand_name": text(sheet_row.get("brand_name")),
                "brand": text(sheet_row.get("brand_name")),
                "category_id": text(sheet_row.get("category_id")),
                "category_name": text(sheet_row.get("category_name")),
                "category": text(sheet_row.get("category_name")),
                "subcategory_id": text(sheet_row.get("subcategory_id")),
                "subcategory_name": text(sheet_row.get("subcategory_name")),
                "subcategory": text(sheet_row.get("subcategory_name")),
                "description": text(sheet_row.get("description")),
                "image_folder": text(sheet_row.get("image_folder") or pid),
                "vehicles": arr(sheet_row.get("vehicles")),
                "applications": arr(sheet_row.get("applications")),
                "featured": bool(sheet_row.get("featured")),
                "active": sheet_row.get("active") is not False,
                "catalogue_updated_at": text(override.get("updated_at")) or text(current.get("catalogue_updated_at")),
            })
            # Weight values may be added to the stock-sheet override later.
            # Only apply a valid non-empty weight, preserving existing master data
            # when a stock-sheet row has no weight yet.
            sheet_weight_grams = approximate_weight_grams(sheet_row)
            if sheet_weight_grams is not None:
                current["approx_weight_g"] = sheet_weight_grams

            current.setdefault("manufacturer_part_numbers", [])
            current.setdefault("alternate_part_numbers", [])
            current.setdefault("oem_numbers", [])
            current.setdefault("cross_references", [])
            current.setdefault("gallery", [])
            current.setdefault("gallery_dimensions", {})
            current.setdefault("image", "")
            current.setdefault("primary_image", "")
            current.setdefault("image_url", "/assets/images/placeholder.webp")
    
        for pid, fix in category_updates.items():
            current = by_id.get(pid)
            if current is None:
                continue
            current["category_id"] = text(fix.get("category_id"))
            current["category_name"] = text(fix.get("category_name"))
            current["category"] = current["category_name"]
            current["subcategory_id"] = text(fix.get("subcategory_id"))
            current["subcategory_name"] = text(fix.get("subcategory_name"))
            current["subcategory"] = current["subcategory_name"]
            current["catalogue_updated_at"] = text(override.get("updated_at")) or text(current.get("catalogue_updated_at"))
    
        CATALOGUE_PATH.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Re-apply the approved SEO slug, description and fitment overlays after
    # legacy stock-sheet overrides; those rows can contain stale public metadata.
    # The dated owner-approved manifests remain authoritative for these fields.
    runpy.run_path(
        str(ROOT / "scripts/catalogue/apply_seo_catalogue_slug_corrections.py"),
        run_name="__main__",
    )
    runpy.run_path(
        str(ROOT / "scripts/catalogue/apply_def_product_accuracy_correction.py"),
        run_name="__main__",
    )
    runpy.run_path(
        str(ROOT / "scripts/catalogue/apply_product_description_overrides.py"),
        run_name="__main__",
    )
    runpy.run_path(
        str(ROOT / "scripts/catalogue/apply_vehicle_compatibility_overrides.py"),
        run_name="__main__",
    )
    catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))

    # Apply source-backed manufacturer MPN evidence after the legacy stock-sheet
    # overrides. The earlier position allowed blank imported values to erase
    # source-verified MPNs just before the canonical product projections were built.
    # Apply source-backed MPN evidence through a dated, idempotent overlay.
    # Codes remain available to Product.mpn while the visible part-number row,
    # title and meta description remain suppressed when disclosure is not approved.
    print("[catalogue build] entering source-backed MPN evidence overlay", flush=True)
    mpn_evidence_path = ROOT / "assets/data/product-mpn-evidence-2026-12-19.json"
    try:
        mpn_evidence = json.loads(mpn_evidence_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid product MPN evidence manifest: {exc}")
    mpn_records = mpn_evidence.get("records") if isinstance(mpn_evidence, dict) else None
    mpn_record_count = len(mpn_records) if isinstance(mpn_records, list) else -1
    print(f"[catalogue build] MPN evidence manifest records={mpn_record_count}", flush=True)
    if (
        not isinstance(mpn_evidence, dict)
        or mpn_evidence.get("schema_version") != 1
        or mpn_evidence.get("reviewed_on") not in {"2026-12-19", "2026-12-20"}
        or mpn_evidence.get("scope") != "explicit_manufacturer_part_number_evidence"
        or not isinstance(mpn_records, list)
        or len(mpn_records) != mpn_evidence.get("record_count")
    ):
        raise SystemExit("Product MPN evidence manifest has an unsupported schema or record count")

    mpn_catalogue_by_id = {
        text(product.get("id")): product
        for product in catalogue
        if isinstance(product, dict) and text(product.get("id"))
    }
    tvs_sfl_approvals = {
        "SVKS000067": {
            "part_number": "M19560-0200",
            "product_name": "16 x 1.5 x 143 bolt",
            "catalogue_product_name": "Third Arm Bolt (Small) (1312 ONLY)",
            "catalogue_dimensions": "M16X1.5X143",
            "dimensions": {
                "Nominal thread diameter": 16,
                "Thread pitch": 1.5,
                "Nominal bolt length": 143,
            },
        },
        "SVKS000069": {
            "part_number": "M19570-0200",
            "product_name": "16 x 1.5 x 174 bolt",
            "catalogue_product_name": "Third Arm Bolt (Big) (1312 ONLY)",
            "catalogue_dimensions": "M16X1.5X174",
            "dimensions": {
                "Nominal thread diameter": 16,
                "Thread pitch": 1.5,
                "Nominal bolt length": 174,
            },
        },
    }
    seen_mpn_ids = set()
    applied_mpn_count = 0
    for approval in mpn_records:
        if not isinstance(approval, dict):
            raise SystemExit("Every product MPN evidence record must be an object")
        product_id = text(approval.get("product_id"))
        part_number = text(approval.get("part_number"))
        source_type = text(approval.get("source_type"))
        if (
            not product_id
            or product_id in seen_mpn_ids
            or not part_number
            or source_type not in {
                "manufacturer_catalogue_visual_match",
                "uploaded_tvs_catalogue_exact_dimension_match",
                "sfl_standard_hex_bolt_grade_match",
                "uploaded_sfl_catalogue_bolt_nut_pair",
            }
            or text(approval.get("confidence")) != "high"
            or text(approval.get("field_to_update")) != "manufacturer_part_number"
            or (
                source_type != "uploaded_sfl_catalogue_bolt_nut_pair"
                and text(approval.get("public_part_number_disclosure")) != "suppress_visible_and_meta"
            )
            or (
                source_type == "uploaded_sfl_catalogue_bolt_nut_pair"
                and text(approval.get("public_part_number_disclosure")) != "retain_existing_assembly_part_number"
            )
        ):
            raise SystemExit(f"Invalid or duplicate manufacturer MPN evidence for {product_id!r}")
        seen_mpn_ids.add(product_id)

        product = mpn_catalogue_by_id.get(product_id)
        if product is None:
            raise SystemExit(f"MPN evidence references unknown catalogue SKU: {product_id}")

        if source_type == "manufacturer_catalogue_visual_match":
            source_urls = approval.get("source_urls")
            if (
                not isinstance(source_urls, list)
                or not source_urls
                or text(approval.get("brand_id")) != "unominda"
                or text(approval.get("product_name")) != "Tail Lamp Signa 24V"
                or text(approval.get("matched_side")) != "RH"
                or text(approval.get("rated_voltage")) != "24V"
            ):
                raise SystemExit(f"Invalid Uno Minda MPN evidence for {product_id!r}")
            for source_url in source_urls:
                parsed_source = urlparse(text(source_url))
                if parsed_source.scheme != "https" or parsed_source.hostname != "unomindakart.com":
                    raise SystemExit(f"MPN source URL is not on the approved Uno Minda domain: {source_url!r}")
            if (
                product.get("active") is False
                or text(product.get("brand_id")).casefold() != "unominda"
                or text(product.get("product_name") or product.get("name")) != "Tail Lamp Signa 24V"
                or text(product.get("vehicles") and ", ".join(product.get("vehicles") or [])) != "Tata Signa"
            ):
                raise SystemExit(f"MPN evidence identity does not match catalogue SKU: {product_id}")
        elif source_type == "uploaded_tvs_catalogue_exact_dimension_match":
            expected = tvs_sfl_approvals.get(product_id)
            source_pages = approval.get("source_pages")
            if (
                expected is None
                or text(approval.get("brand_id")) != "tvs-girling"
                or text(approval.get("product_name")) != expected["product_name"]
                or part_number != expected["part_number"]
                or text(approval.get("source_file")) != "SFL.pdf"
                or text(approval.get("source_file_sha256")) != "f6af4ba895402db31f748770b9a83f40a4742aa3eb6a9b6a44a4370a9bbfd55d"
                or source_pages != [15]
                or text(approval.get("catalogue_product_name")) != expected["catalogue_product_name"]
                or text(approval.get("catalogue_dimensions")) != expected["catalogue_dimensions"]
                or text(approval.get("vehicle_application")) != "Tata 1312 only"
            ):
                raise SystemExit(f"Invalid TVS SFL catalogue evidence for {product_id!r}")
            actual_dimensions = {}
            for dimension in product.get("dimension_specs_mm") or []:
                if not isinstance(dimension, dict):
                    continue
                try:
                    actual_dimensions[text(dimension.get("name"))] = float(dimension.get("value_mm"))
                except (TypeError, ValueError):
                    continue
            if any(actual_dimensions.get(name) != value for name, value in expected["dimensions"].items()):
                raise SystemExit(f"TVS SFL dimensional evidence does not match catalogue SKU: {product_id}")
            if (
                product.get("active") is False
                or text(product.get("brand_id")).casefold() != "tvs-girling"
                or text(product.get("product_name") or product.get("name")) != expected["product_name"]
            ):
                raise SystemExit(f"TVS SFL evidence identity does not match catalogue SKU: {product_id}")
        elif source_type == "sfl_standard_hex_bolt_grade_match":
            expected = {
                "SVKS000008": {
                    "product_name": "10 x 1.5 x 35 bolt",
                    "part_number": "212103035-0201",
                    "dimensions": {"Nominal thread diameter": 10, "Thread pitch": 1.5, "Nominal bolt length": 35},
                    "across_flats_mm": 17,
                    "af_variant": "old",
                },
                "SVKS000044": {
                    "product_name": "14 x 1.5 x 50 bolt",
                    "part_number": "212143050-0201",
                    "dimensions": {"Nominal thread diameter": 14, "Thread pitch": 1.5, "Nominal bolt length": 50},
                    "across_flats_mm": 22,
                    "af_variant": "old",
                },
                "SVKS000045": {
                    "product_name": "14 x 1.5 x 60 bolt",
                    "part_number": "212143060-0201",
                    "dimensions": {"Nominal thread diameter": 14, "Thread pitch": 1.5, "Nominal bolt length": 60},
                    "across_flats_mm": 22,
                    "af_variant": "old",
                },
                "SVKS000046": {
                    "product_name": "14 x 1.5 x 75 bolt",
                    "part_number": "212143075-0200",
                    "dimensions": {"Nominal thread diameter": 14, "Thread pitch": 1.5, "Nominal bolt length": 75},
                    "across_flats_mm": 22,
                    "af_variant": "old",
                },
                "SVKS000059": {
                    "product_name": "16 x 1.5 x 100 bolt",
                    "part_number": "212163100-0200",
                    "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 100},
                    "across_flats_mm": 24,
                    "af_variant": "standard_24mm",
                },
                "SVKS000070": {
                    "product_name": "16 x 1.5 x 50 bolt",
                    "part_number": "212163050-0201",
                    "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 50},
                    "across_flats_mm": 24,
                    "af_variant": "standard_24mm",
                },
                "SVKS000009": {
                    "product_name": "10 x 1.5 x 45 bolt",
                    "part_number": "212103045-0201",
                    "dimensions": {"Nominal thread diameter": 10, "Thread pitch": 1.5, "Nominal bolt length": 45},
                    "across_flats_mm": 17,
                    "af_variant": "old",
                },
                "SVKS000010": {
                    "product_name": "10 x 1.5 x 50 bolt",
                    "part_number": "212103050-0200",
                    "dimensions": {"Nominal thread diameter": 10, "Thread pitch": 1.5, "Nominal bolt length": 50},
                    "across_flats_mm": 17,
                    "af_variant": "old",
                },
                "SVKS000011": {
                    "product_name": "10 x 1.5 x 60 bolt",
                    "part_number": "212103060-0201",
                    "dimensions": {"Nominal thread diameter": 10, "Thread pitch": 1.5, "Nominal bolt length": 60},
                    "across_flats_mm": 17,
                    "af_variant": "old",
                },
                "SVKS000027": {
                    "product_name": "12 x 1.5 x 45 bolt",
                    "part_number": "212123045-0201",
                    "dimensions": {"Nominal thread diameter": 12, "Thread pitch": 1.5, "Nominal bolt length": 45},
                    "across_flats_mm": 19,
                    "af_variant": "old",
                },
                "SVKS000029": {
                    "product_name": "12 x 1.5 x 50 bolt",
                    "part_number": "212123050-0200",
                    "dimensions": {"Nominal thread diameter": 12, "Thread pitch": 1.5, "Nominal bolt length": 50},
                    "across_flats_mm": 19,
                    "af_variant": "old",
                },
                "SVKS000032": {
                    "product_name": "12 x 1.5 x 60 bolt",
                    "part_number": "212123060-0201",
                    "dimensions": {"Nominal thread diameter": 12, "Thread pitch": 1.5, "Nominal bolt length": 60},
                    "across_flats_mm": 19,
                    "af_variant": "old",
                },
                "SVKS000066": {
                    "product_name": "16 x 1.5 x 125 bolt",
                    "part_number": "212163125-0200",
                    "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 125},
                    "across_flats_mm": 24,
                    "af_variant": "standard_24mm",
                },
                "SVKS000071": {
                    "product_name": "16 x 1.5 x 60 bolt",
                    "part_number": "212163060-0201",
                    "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 60},
                    "across_flats_mm": 24,
                    "af_variant": "standard_24mm",
                },
                "SVKS000072": {
                    "product_name": "16 x 1.5 x 75 bolt",
                    "part_number": "212163075-0200",
                    "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 75},
                    "across_flats_mm": 24,
                    "af_variant": "standard_24mm",
                },
            }.get(product_id)
            source_urls = approval.get("source_urls")
            if (
                expected is None
                or text(approval.get("brand_id")) != "tvs-girling"
                or text(approval.get("product_name")) != expected["product_name"]
                or part_number != expected["part_number"]
                or text(approval.get("property_class")) != "8.8"
                or text(approval.get("head_style")) != "hexagonal A/F"
                or text(approval.get("af_variant")) != expected["af_variant"]
                or approval.get("across_flats_mm") != expected["across_flats_mm"]
                or text(approval.get("standard")) != "SFL standard hexagonal head bolt - 21"
                or text(approval.get("source_catalogue_page")) != "10"
                or not isinstance(source_urls, list)
                or len(source_urls) < 2
            ):
                raise SystemExit(f"Invalid SFL standard hex-bolt grade evidence for {product_id!r}")
            allowed_hosts = {"dsons.net", "www.dsons.net", "scribd.com", "www.scribd.com", "pssao.com"}
            for source_url in source_urls:
                parsed = urlparse(text(source_url))
                if parsed.scheme != "https" or parsed.hostname not in allowed_hosts:
                    raise SystemExit(f"Unapproved SFL standard hex-bolt evidence URL: {source_url!r}")
            if (
                product.get("active") is False
                or text(product.get("brand_id")).casefold() != "tvs-girling"
                or text(product.get("product_name") or product.get("name")) != expected["product_name"]
                or text(product.get("part_number") or product.get("partNumber"))
            ):
                raise SystemExit(f"SFL standard hex-bolt evidence identity does not match catalogue SKU: {product_id}")
            actual_dimensions = {}
            for dimension in product.get("dimension_specs_mm") or []:
                if not isinstance(dimension, dict):
                    continue
                try:
                    actual_dimensions[text(dimension.get("name"))] = float(dimension.get("value_mm"))
                except (TypeError, ValueError):
                    continue
            if any(actual_dimensions.get(name) != value for name, value in expected["dimensions"].items()):
                raise SystemExit(f"SFL standard hex-bolt dimensions do not match catalogue SKU: {product_id}")
        else:
            expected = {
                "SVKS000811": {
                    "product_name": "Tata M20 x   2.5 x 78 Knurled Bolt & Nut",
                    "assembly_reference": "A02309020-0200",
                    "bolt_part_number": "M23090-0200",
                    "nut_part_number": "M01510-0200",
                    "dimensions": {"Nominal thread diameter": 20, "Thread pitch": 2.5, "Nominal bolt length": 78},
                    "catalogue_dimensions": "M20X2.5X78",
                    "catalogue_description": "Front wheel bolt - knurling; with M01510 nut",
                    "uploaded_source_page": 11,
                },
                "SVKS000812": {
                    "product_name": "M22 x 2.5   x 115 Bolt W/M85900 Nut",
                    "assembly_reference": "A15979020-0200",
                    "bolt_part_number": "M15970-0200",
                    "nut_part_number": "M85900-0200",
                    "dimensions": {"Nominal thread diameter": 22, "Thread pitch": 2.5, "Nominal bolt length": 115},
                    "catalogue_dimensions": "M22X2.5X115",
                    "catalogue_description": "Rear wheel bolt - knurling (oversize); bolt-and-nut assembly with M85900 nut",
                    "uploaded_source_page": 13,
                },
                "SVKS000813": {
                    "product_name": "M22 x 2.5   x 125 Hub Bolt W/Nut Knurlbolt",
                    "assembly_reference": "A22479020-0200",
                    "bolt_part_number": "M22470-0200",
                    "nut_part_number": "M85900-0200",
                    "dimensions": {"Nominal thread diameter": 22, "Thread pitch": 2.5, "Nominal bolt length": 125},
                    "catalogue_dimensions": "M22X2.5X125",
                    "catalogue_description": "Rear wheel bolt - knurling; bolt-and-nut assembly with M85900 nut",
                    "uploaded_source_page": 14,
                },
            }.get(product_id)
            source_url = text(approval.get("companion_source_url"))
            parsed_source = urlparse(source_url)
            companion_page = approval.get("companion_source_page")
            if (
                expected is None
                or text(approval.get("brand_id")) != "tvs-girling"
                or text(approval.get("product_name")) != expected["product_name"]
                or part_number != f'{expected["bolt_part_number"]} + {expected["nut_part_number"]}'
                or text(approval.get("bolt_part_number")) != expected["bolt_part_number"]
                or text(approval.get("nut_part_number")) != expected["nut_part_number"]
                or text(approval.get("assembly_reference_part_number")) != expected["assembly_reference"]
                or text(approval.get("source_file")) != "SFL.pdf"
                or text(approval.get("source_file_sha256")) != "f6af4ba895402db31f748770b9a83f40a4742aa3eb6a9b6a44a4370a9bbfd55d"
                or approval.get("source_pages") != [expected["uploaded_source_page"]]
                or parsed_source.scheme != "https"
                or parsed_source.hostname != "pssao.com"
                or "SFL%20AUTO%202022%2019Oct22.pdf" not in parsed_source.path
                or companion_page != 31
                or text(approval.get("catalogue_dimensions")) != expected["catalogue_dimensions"]
                or text(approval.get("catalogue_description")) != expected["catalogue_description"]
            ):
                raise SystemExit(f"Invalid TVS SFL bolt-and-nut component evidence for {product_id!r}")
            actual_dimensions = {}
            for dimension in product.get("dimension_specs_mm") or []:
                if not isinstance(dimension, dict):
                    continue
                try:
                    actual_dimensions[text(dimension.get("name"))] = float(dimension.get("value_mm"))
                except (TypeError, ValueError):
                    continue
            if any(actual_dimensions.get(name) != value for name, value in expected["dimensions"].items()):
                raise SystemExit(f"TVS SFL bolt-and-nut dimensions do not match catalogue SKU: {product_id}")
            if (
                product.get("active") is False
                or text(product.get("brand_id")).casefold() != "tvs-girling"
                or text(product.get("product_name") or product.get("name")) != expected["product_name"]
                or text(product.get("part_number") or product.get("partNumber")) != expected["assembly_reference"]
                or text(approval.get("catalogue_description")) == ""
            ):
                raise SystemExit(f"TVS SFL bolt-and-nut identity does not match catalogue SKU: {product_id}")
            if part_number != f'{text(approval.get("bolt_part_number"))} + {text(approval.get("nut_part_number"))}':
                raise SystemExit(f"Composite MPN components do not compose exactly for {product_id}")

        existing_mpn = text(product.get("manufacturer_part_number"))
        if existing_mpn and existing_mpn != part_number:
            raise SystemExit(f"Conflicting manufacturer MPN already exists for {product_id}: {existing_mpn!r}")
        if source_type == "uploaded_sfl_catalogue_bolt_nut_pair":
            if text(product.get("part_number") or product.get("partNumber")) != text(approval.get("assembly_reference_part_number")):
                raise SystemExit(f"Refusing to replace a changed assembly reference for composite MPN {product_id}")
            product["manufacturer_part_number_is_composite"] = True
        else:
            if text(product.get("part_number") or product.get("partNumber")):
                raise SystemExit(f"Refusing to overwrite an existing visible part number for {product_id}")
            product["suppress_public_part_number"] = True

        product["manufacturer_part_number"] = part_number
        applied_mpn_count += 1

    print(f"[catalogue build] source-backed MPN evidence applied={applied_mpn_count}", flush=True)
    if applied_mpn_count != len(mpn_records):
        raise SystemExit(f"MPN evidence application incomplete: {applied_mpn_count}/{len(mpn_records)}")
    if applied_mpn_count:
        print(f"Applied {applied_mpn_count} source-backed manufacturer MPN evidence record(s).")


    # Store the arithmetic difference between MRP and the current selling price
    # on every canonical record. This field is descriptive catalogue data only;
    # it is not a historical prior price and must never drive a public discount claim.
    for product in catalogue:
        try:
            mrp_for_comparison = float(product.get("mrp"))
            selling_for_comparison = float(product.get("selling_price"))
        except (TypeError, ValueError):
            mrp_for_comparison = None
            selling_for_comparison = None

        if (
            mrp_for_comparison is not None
            and selling_for_comparison is not None
            and 0 < selling_for_comparison <= mrp_for_comparison
            and mrp_for_comparison < float("inf")
            and selling_for_comparison < float("inf")
        ):
            mrp_difference_percent = int(round(
                (mrp_for_comparison - selling_for_comparison) / mrp_for_comparison * 100
            ))
            product["discount_percent"] = mrp_difference_percent
            product["discountPercent"] = mrp_difference_percent
        else:
            product["discount_percent"] = None
            product["discountPercent"] = None

    # Migrate useful metadata that already exists in the legacy product
    # projection into the catalogue master when the master field is blank.
    # This is a one-way normalization step; once populated, the master remains
    # authoritative for future projections.
    legacy_projection = {}
    if PRODUCTS_PATH.exists():
        try:
            legacy_records = json.loads(PRODUCTS_PATH.read_text(encoding="utf-8"))
            legacy_projection = {
                text(record.get("id")): record
                for record in legacy_records
                if isinstance(record, dict) and text(record.get("id"))
            }
        except (OSError, json.JSONDecodeError):
            legacy_projection = {}

    for product in catalogue:
        legacy = legacy_projection.get(text(product.get("id")), {})
        for field in ("applications", "image_folder", "gallery", "gallery_dimensions"):
            master_value = product.get(field)
            legacy_value = legacy.get(field)
            master_empty = (
                master_value is None or
                master_value == "" or
                master_value == [] or
                master_value == {}
            )
            if master_empty and legacy_value not in (None, "", [], {}):
                product[field] = legacy_value

    def ensure_product_description(product):
        current = text(product.get("description"))
        if current and not is_weak_product_description(current):
            return current
        return build_factual_product_description(product)


    for product in catalogue:
        description = ensure_product_description(product)
        if description and description != text(product.get("description")):
            product["description"] = description

    # The public PDP gallery is limited to four native-resolution views per
    # product. Do not resize or rewrite image files; trim catalogue references
    # and keep primary-image metadata aligned with the first retained view.
    for product in catalogue:
        gallery = product.get("gallery")
        if not isinstance(gallery, list) or len(gallery) <= 4:
            continue

        names = []
        for entry in gallery:
            if isinstance(entry, dict):
                filename = text(entry.get("filename") or entry.get("file") or entry.get("name"))
            else:
                filename = text(entry)
            if filename and filename not in names:
                names.append(filename)
            if len(names) == 4:
                break

        if not names:
            product["gallery"] = []
            product["gallery_dimensions"] = {}
            continue

        product["gallery"] = names
        dimensions = product.get("gallery_dimensions")
        if isinstance(dimensions, dict):
            product["gallery_dimensions"] = {
                key: value for key, value in dimensions.items()
                if text(key) in set(names)
            }
        else:
            product["gallery_dimensions"] = {}

        folder = text(product.get("image_folder") or product.get("id"))
        product["image"] = names[0]
        product["primary_image"] = names[0]
        if folder:
            product["image_url"] = f"/assets/images/products/{folder}/{names[0]}"

    # Reconcile image references against the actual product folders before deriving
    # any projections or HTML. This restores metadata-only gaps without resizing or
    # rewriting source files, and quarantines products whose folders contain no
    # usable photo instead of publishing a placeholder as if it were a product image.
    import hashlib

    image_root = ROOT / "assets" / "images" / "products"
    supported_image_extensions = {".webp", ".jpg", ".jpeg", ".png", ".gif", ".svg"}

    def image_sort_key(path):
        match = re.match(r"^(\d+)", path.stem)
        extension_rank = {".webp": 0, ".jpg": 1, ".jpeg": 2, ".png": 3, ".gif": 4, ".svg": 5}
        if match:
            return (0, int(match.group(1)), extension_rank.get(path.suffix.casefold(), 9), path.name.casefold())
        return (1, path.name.casefold(), 0, path.name.casefold())

    images_reconciled = 0
    images_quarantined = []
    images_reactivated = []

    for product in catalogue:
        pid = text(product.get("id"))
        if not pid:
            continue
        folder = text(product.get("image_folder") or pid)
        if not folder or pathlib.Path(folder).name != folder:
            folder = pid
        folder_path = image_root / folder

        files_by_name = {}
        if folder_path.is_dir():
            for candidate in folder_path.iterdir():
                if (
                    candidate.is_file()
                    and candidate.suffix.casefold() in supported_image_extensions
                    and candidate.name.casefold() not in {"placeholder.webp", "placeholder.jpg", "placeholder.png"}
                    and valid_product_image(candidate)
                ):
                    files_by_name[candidate.name] = candidate

        if len(files_by_name) > 1:
            ordered_files = sorted(files_by_name.values(), key=image_sort_key)
        else:
            ordered_files = list(files_by_name.values())

        selected_names = select_product_gallery_filenames(
            current_gallery=product.get("gallery"),
            image=product.get("image"),
            primary_image=product.get("primary_image"),
            files_by_name=files_by_name,
            ordered_files=ordered_files,
        )

        was_active = product.get("active") is not False
        old_values = (
            product.get("image_folder"),
            product.get("gallery"),
            product.get("image"),
            product.get("primary_image"),
            product.get("image_url"),
            product.get("active"),
        )

        if selected_names:
            product["image_folder"] = folder
            product["gallery"] = selected_names
            dimensions = product.get("gallery_dimensions")
            if isinstance(dimensions, dict):
                keep_keys = set(selected_names) | {pathlib.Path(name).stem for name in selected_names}
                product["gallery_dimensions"] = {
                    key: value for key, value in dimensions.items() if key in keep_keys
                }
            else:
                product["gallery_dimensions"] = {}
            product["image"] = selected_names[0]
            product["primary_image"] = selected_names[0]
            product["image_url"] = f"/assets/images/products/{folder}/{selected_names[0]}"

            if product.get("image_review_status") == "inactive-no-usable-image":
                product["active"] = True
                product.pop("image_review_status", None)
                product.pop("inactive_reason", None)
                images_reactivated.append(pid)

            new_values = (
                product.get("image_folder"),
                product.get("gallery"),
                product.get("image"),
                product.get("primary_image"),
                product.get("image_url"),
                product.get("active"),
            )
            if new_values != old_values:
                images_reconciled += 1
        else:
            # Only auto-reactivate products previously quarantined by this rule.
            # Products manually marked inactive for unrelated reasons stay inactive.
            if was_active or product.get("image_review_status") == "inactive-no-usable-image":
                if was_active:
                    images_quarantined.append(pid)
                product["active"] = False
                product["featured"] = False
                product["image_review_status"] = "inactive-no-usable-image"
                product["inactive_reason"] = "No valid local product photo is available; awaiting source imagery."
                product["gallery"] = []
                product["gallery_dimensions"] = {}
                product["image"] = ""
                product["primary_image"] = ""
                product["image_url"] = ""

    if images_reconciled:
        print(f"[catalogue images] restored or normalized image metadata for {images_reconciled} products.")
    if images_reactivated:
        print("[catalogue images] reactivated products with newly available photos: " + ", ".join(sorted(images_reactivated)))
    if images_quarantined:
        print(f"[catalogue images] deactivated {len(images_quarantined)} products without a valid local photo.")
        print("[catalogue images] quarantined product IDs: " + ", ".join(sorted(images_quarantined)))

    # The owner-supplied TXL1 Premium / TXL3 Superior price table is
    # authoritative for these seven active SKUs. Apply it after legacy
    # workbook/catalogue overrides and before public products/search projections.
    apply_texspin_grease_pricing_overrides(catalogue, sync_dimensions=True)
    # Use matched supplier rates as selling prices; reverse-calculate MRP while preserving site discounts.
    apply_jai_toyo_pricing_overrides(catalogue)

    apply_product_schema_identity_suppressions({
        text(product.get("id")): product for product in catalogue
        if isinstance(product, dict) and text(product.get("id"))
    })
    active = [p for p in catalogue if p.get("active") is not False and p.get("id")]
    count = len(active)
    
    def part_number(p):
        slug = text(p.get("slug"))
        match = re.match(r"^tata-genuine-(\d{12})-", slug, re.I)
        if match:
            return match.group(1)
        return text(p.get("part_number") or p.get("partNumber"))
    
    def product_from_catalogue(p):
        part = "" if p.get("suppress_public_part_number") else part_number(p)
        return {
            "id": text(p.get("id")),
            "slug": text(p.get("slug")),
            "part_number": part,
            "manufacturer_part_number": "" if (p.get("suppress_product_schema_identifiers") or p.get("suppress_public_part_number")) else text(p.get("manufacturer_part_number")),
            "manufacturer_part_numbers": [] if (p.get("suppress_product_schema_identifiers") or p.get("suppress_public_part_number")) else ([text(p.get("manufacturer_part_number"))] if text(p.get("manufacturer_part_number")) else []),
            "manufacturer_part_number_is_composite": bool(p.get("manufacturer_part_number_is_composite")),
            "suppress_product_schema_identifiers": bool(p.get("suppress_product_schema_identifiers")),
            "suppress_public_part_number": bool(p.get("suppress_public_part_number")),
            "alternate_part_numbers": list(p.get("alternate_part_numbers") or []),
            "oem_numbers": list(p.get("oem_numbers") or []),
            "cross_references": list(p.get("cross_references") or []),
            "mrp": p.get("mrp"),
            "selling_price": p.get("selling_price"),
            "prior_price_30d": p.get("prior_price_30d"),
            "price_history_1m": p.get("price_history_1m"),
            "price_history_3m": p.get("price_history_3m"),
            "price_history_6m": p.get("price_history_6m"),
            "price_history_all_time": p.get("price_history_all_time"),
            "price_history_since": p.get("price_history_since"),
            "discount_percent": p.get("discount_percent"),
            "discountPercent": p.get("discount_percent"),
            "approx_weight_g": approximate_weight_grams(p),
            "hsn_code": text(p.get("hsn_code")),
            "hsn_description": text(p.get("hsn_description")),
            "hsn_confidence": text(p.get("hsn_confidence")),
            "hsn_classification_status": text(p.get("hsn_classification_status")),
            "hsn_basis": text(p.get("hsn_basis")),
            "hsn_review_note": text(p.get("hsn_review_note")),
            "hsn_reference_date": text(p.get("hsn_reference_date")),
            "hsn_stock_reference_code": text(p.get("hsn_stock_reference_code")),
            "hsn_stock_reference_codes": list(p.get("hsn_stock_reference_codes") or []),
            "hsn_stock_reference_status": text(p.get("hsn_stock_reference_status")),
            "hsn_stock_reference_alignment": text(p.get("hsn_stock_reference_alignment")),
            "hsn_stock_reference_record_count": p.get("hsn_stock_reference_record_count", 0),
            "hsn_stock_reference_source_files": list(p.get("hsn_stock_reference_source_files") or []),
            "hsn_stock_reference_date": text(p.get("hsn_stock_reference_date")),
            **({
                "hsn_research_source": text(p.get("hsn_research_source")),
                "hsn_research_date": text(p.get("hsn_research_date")),
            } if text(p.get("hsn_research_source")) or text(p.get("hsn_research_date")) else {}),
            "hsn_supplier_invoice_code": text(p.get("hsn_supplier_invoice_code")),
            "hsn_supplier_invoice_codes": list(p.get("hsn_supplier_invoice_codes") or []),
            "hsn_supplier_invoice_match_status": text(p.get("hsn_supplier_invoice_match_status")),
            "hsn_supplier_invoice_match_methods": list(p.get("hsn_supplier_invoice_match_methods") or []),
            "hsn_supplier_invoice_source_names": list(p.get("hsn_supplier_invoice_source_names") or []),
            "hsn_supplier_invoice_external_ids": list(p.get("hsn_supplier_invoice_external_ids") or []),
            "hsn_supplier_invoice_source_file": text(p.get("hsn_supplier_invoice_source_file")),
            "hsn_supplier_invoice_match_date": text(p.get("hsn_supplier_invoice_match_date")),
            "hsn_supplier_invoice_candidate_alignment": text(p.get("hsn_supplier_invoice_candidate_alignment")),
            "hsn_dpiit_mapping": p.get("hsn_dpiit_mapping") if isinstance(p.get("hsn_dpiit_mapping"), dict) else {},
            **({"gst_rate_candidate": p.get("gst_rate_candidate")} if isinstance(p.get("gst_rate_candidate"), dict) else {}),
            "gst_rate_percent": p.get("gst_rate_percent"),
            "gst_cgst_rate_percent": p.get("gst_cgst_rate_percent"),
            "gst_sgst_rate_percent": p.get("gst_sgst_rate_percent"),
            "gst_igst_rate_percent": p.get("gst_igst_rate_percent"),
            "gst_rate_effective_from": text(p.get("gst_rate_effective_from")),
            "gst_rate_source_reference": text(p.get("gst_rate_source_reference")),
            "gst_rate_basis": text(p.get("gst_rate_basis")),
            "declared_net_content_g": p.get("declared_net_content_g"),
            "declared_net_content_status": text(p.get("declared_net_content_status")),
            "declared_net_content_source": text(p.get("declared_net_content_source")),
            "declared_net_content_notes": text(p.get("declared_net_content_notes")),
            "dimensions_mm": p.get("dimensions_mm"),
            "dimension_specs_mm": list(p.get("dimension_specs_mm") or []),
            "weight_calculation_quantity": p.get("weight_calculation_quantity"),
            "dimensions_label": text(p.get("dimensions_label")),
            "dimensions_source": text(p.get("dimensions_source")),
            "calculated_weight_g": p.get("calculated_weight_g"),
            "weight_estimation_status": text(p.get("weight_estimation_status")),
            "weight_estimation_method": text(p.get("weight_estimation_method")),
            "weight_estimation_notes": text(p.get("weight_estimation_notes")),
            **({
                "manufacturer_weight_kg": p.get("manufacturer_weight_kg"),
                "manufacturer_weight_status": text(p.get("manufacturer_weight_status")),
                "manufacturer_dimensions_mm": p.get("manufacturer_dimensions_mm"),
                "manufacturer_dimension_specs": list(p.get("manufacturer_dimension_specs") or []),
                "manufacturer_spec_source": text(p.get("manufacturer_spec_source")),
                "manufacturer_spec_notes": text(p.get("manufacturer_spec_notes")),
            } if text(p.get("manufacturer_spec_source")) else {}),
            "product_name": text(p.get("product_name") or p.get("name")),
            "name": text(p.get("name") or p.get("product_name")),
            "partNumber": part,
            "brand_id": text(p.get("brand_id")),
            "brand_name": text(p.get("brand_name") or p.get("brand")),
            "brand": text(p.get("brand") or p.get("brand_name")),
            "category_id": text(p.get("category_id")),
            "category_name": text(p.get("category_name") or p.get("category")),
            "category": text(p.get("category") or p.get("category_name")),
            "subcategory_id": text(p.get("subcategory_id")),
            "subcategory_name": text(p.get("subcategory_name") or p.get("subcategory")),
            "subcategory": text(p.get("subcategory") or p.get("subcategory_name")),
            "image": text(p.get("image")),
            "primary_image": text(p.get("primary_image")),
            "image_url": text(p.get("image_url")) or "/assets/images/placeholder.webp",
            **({"card_image_url": text(p.get("card_image_url"))} if text(p.get("card_image_url")) else {}),
            "vehicles": arr(p.get("vehicles")),
            "applications": public_applications(p.get("applications")),
            "featured": bool(p.get("featured")),
            "active": p.get("active") is not False,
            "availability": text(p.get("availability")),
            "availability_status": text(p.get("availability_status")),
            "stock_status": text(p.get("stock_status")),
            "description": text(p.get("description")),
            "image_folder": text(p.get("image_folder") or p.get("id")),
            "gallery": list(p.get("gallery") or []),
            "gallery_dimensions": dict(p.get("gallery_dimensions") or {}),
            "catalogue_updated_at": text(p.get("catalogue_updated_at")),
            "updated_at": text(p.get("updated_at") or p.get("catalogue_updated_at")),
        }
    
    def search_from_catalogue(p):
        # Unverified/conflicting references remain in the canonical catalogue
        # for reconciliation, but must not leak into public search fields.
        part = "" if p.get("suppress_public_part_number") else part_number(p)
        name = text(p.get("product_name") or p.get("name"))
        brand = text(p.get("brand_name") or p.get("brand"))
        category = text(p.get("category_name") or p.get("category"))
        vehicles = arr(p.get("vehicles"))
        description = text(p.get("description"))
        keywords = [v for v in [name, part, brand, category, text(p.get("subcategory_name") or p.get("subcategory")), description, *vehicles] if v]
        return {
            "id": text(p.get("id")),
            "type": "product",
            "title": name,
            "subtitle": f"Part No. {part}" if part else "Part number on request",
            "keywords": keywords,
            "description": description,
            "applications": public_applications(p.get("applications")),
            "vehicles": vehicles,
            "part_number": part,
            "manufacturer_part_number": "" if (p.get("suppress_product_schema_identifiers") or p.get("suppress_public_part_number")) else text(p.get("manufacturer_part_number")),
            "manufacturer_part_numbers": [] if (p.get("suppress_product_schema_identifiers") or p.get("suppress_public_part_number")) else ([text(p.get("manufacturer_part_number"))] if text(p.get("manufacturer_part_number")) else []),
            "manufacturer_part_number_is_composite": bool(p.get("manufacturer_part_number_is_composite")),
            "suppress_product_schema_identifiers": bool(p.get("suppress_product_schema_identifiers")),
            "suppress_public_part_number": bool(p.get("suppress_public_part_number")),
            "alternate_part_numbers": list(p.get("alternate_part_numbers") or []),
            "oem_numbers": list(p.get("oem_numbers") or []),
            "cross_references": list(p.get("cross_references") or []),
            "slug": text(p.get("slug")),
            "url": f"/en/products/{text(p.get('slug'))}",
            "image": text(p.get("image")),
            "approx_weight_g": approximate_weight_grams(p),
            # Declared contents remain separate from packed/carrier mass.
            "declared_net_content_g": p.get("declared_net_content_g"),
            "declared_net_content_status": text(p.get("declared_net_content_status")),
            "declared_net_content_source": text(p.get("declared_net_content_source")),
            "declared_net_content_notes": text(p.get("declared_net_content_notes")),
            "dimensions_mm": p.get("dimensions_mm"),
            "dimension_specs_mm": list(p.get("dimension_specs_mm") or []),
            "weight_calculation_quantity": p.get("weight_calculation_quantity"),
            "dimensions_label": text(p.get("dimensions_label")),
            "dimensions_source": text(p.get("dimensions_source")),
            "calculated_weight_g": p.get("calculated_weight_g"),
            "weight_estimation_status": text(p.get("weight_estimation_status")),
            "weight_estimation_method": text(p.get("weight_estimation_method")),
            "weight_estimation_notes": text(p.get("weight_estimation_notes")),
            **({
                "manufacturer_weight_kg": p.get("manufacturer_weight_kg"),
                "manufacturer_weight_status": text(p.get("manufacturer_weight_status")),
                "manufacturer_dimensions_mm": p.get("manufacturer_dimensions_mm"),
                "manufacturer_dimension_specs": list(p.get("manufacturer_dimension_specs") or []),
                "manufacturer_spec_source": text(p.get("manufacturer_spec_source")),
                "manufacturer_spec_notes": text(p.get("manufacturer_spec_notes")),
            } if text(p.get("manufacturer_spec_source")) else {}),
            "icon": "",
            "category": {"id": text(p.get("category_id")), "name": category},
            "brand": {"id": text(p.get("brand_id")), "name": brand},
            "vehicle_count": len(vehicles),
            "product_count": 0,
            "featured": bool(p.get("featured")),
            "active": p.get("active") is not False,
            "availability": text(p.get("availability")),
            "availability_status": text(p.get("availability_status")),
            "stock_status": text(p.get("stock_status")),
            "weight": 100,
        }
    
    changed = set()
    products = json.loads(PRODUCTS_PATH.read_text(encoding="utf-8"))
    product_by_id = {text(p.get("id")): p for p in products if p.get("id")}
    
    catalogue_by_id = {
        text(p.get("id")): p
        for p in catalogue
        if p.get("id")
    }
    
    # The catalogue index is the product master. Keep the JSON projection
    # synchronized for every catalogue record, including active-state changes.
    for pid, source in catalogue_by_id.items():
        desired = product_from_catalogue(source)
        current = product_by_id.get(pid)
        if current is None:
            products.append(desired)
            product_by_id[pid] = products[-1]
            changed.add(str(PRODUCTS_PATH))
            continue
    
        projection_fields = (
            "slug", "part_number", "manufacturer_part_number",
            "manufacturer_part_numbers", "manufacturer_part_number_is_composite",
            "suppress_product_schema_identifiers", "suppress_public_part_number",
            "alternate_part_numbers",
            "oem_numbers", "cross_references", "mrp", "selling_price", "prior_price_30d",
            "price_history_1m", "price_history_3m", "price_history_6m",
            "price_history_all_time", "price_history_since", "approx_weight_g",
            "hsn_code", "hsn_description", "hsn_confidence",
            "hsn_classification_status", "hsn_basis", "hsn_review_note",
            "hsn_reference_date", "hsn_research_source", "hsn_research_date",
            "hsn_stock_reference_code", "hsn_stock_reference_codes",
            "hsn_stock_reference_status", "hsn_stock_reference_alignment",
            "hsn_stock_reference_record_count", "hsn_stock_reference_source_files",
            "hsn_stock_reference_date",
            "hsn_supplier_invoice_code", "hsn_supplier_invoice_codes",
            "hsn_supplier_invoice_match_status", "hsn_supplier_invoice_match_methods",
            "hsn_supplier_invoice_source_names", "hsn_supplier_invoice_external_ids",
            "hsn_supplier_invoice_source_file", "hsn_supplier_invoice_match_date",
            "hsn_supplier_invoice_candidate_alignment", "hsn_dpiit_mapping", "gst_rate_candidate", "gst_rate_percent", "gst_cgst_rate_percent", "gst_sgst_rate_percent", "gst_igst_rate_percent", "gst_rate_effective_from", "gst_rate_source_reference", "gst_rate_basis", "declared_net_content_g", "declared_net_content_status", "declared_net_content_source", "declared_net_content_notes", "dimensions_mm", "dimension_specs_mm", "weight_calculation_quantity", "dimensions_label", "dimensions_source", "calculated_weight_g", "weight_estimation_status", "weight_estimation_method", "weight_estimation_notes", "discount_percent", "discountPercent",
            "manufacturer_weight_kg", "manufacturer_weight_status",
            "manufacturer_dimensions_mm", "manufacturer_dimension_specs",
            "manufacturer_spec_source", "manufacturer_spec_notes",
            "product_name", "name", "partNumber", "brand_id", "brand_name",
            "brand", "category_id", "category_name", "category",
            "subcategory_id", "subcategory_name", "subcategory",
            "image", "primary_image", "image_url", "card_image_url", "vehicles",
            "applications", "featured", "active", "availability", "availability_status", "stock_status", "description",
            "image_folder", "gallery", "gallery_dimensions",
            "catalogue_updated_at", "updated_at",
        )
        updates = {
            field: desired.get(field)
            for field in projection_fields
            if current.get(field) != desired.get(field)
        }
        if updates:
            current.update(updates)
            changed.add(str(PRODUCTS_PATH))

    # The public product projection contains active catalogue products only.
    # Inactive master records remain in catalogue-index.json for traceability,
    # but must not stay in the public browse/search projection.
    active_product_ids = {text(p.get("id")) for p in active}
    filtered_products = [p for p in products if text(p.get("id")) in active_product_ids]
    if len(filtered_products) != len(products):
        changed.add(str(PRODUCTS_PATH))
    products = filtered_products
    product_by_id = {text(p.get("id")): p for p in products if text(p.get("id"))}

    search = json.loads(SEARCH_PATH.read_text(encoding="utf-8"))

    # Search is a public discovery surface. It must contain only active
    # catalogue products; inactive master records must never remain searchable.
    active_ids = {text(p.get("id")) for p in active}
    search = [
        p for p in search
        if p.get("type") != "product" or text(p.get("id")) in active_ids
    ]
    search_by_id = {
        text(p.get("id")): p
        for p in search
        if p.get("type") == "product" and p.get("id")
    }
    
    search_fields = (
        "title", "subtitle", "keywords", "description", "applications",
        "vehicles", "part_number", "manufacturer_part_number",
        "manufacturer_part_numbers", "manufacturer_part_number_is_composite",
        "suppress_public_part_number", "alternate_part_numbers",
        "oem_numbers", "cross_references", "slug", "image",
        "vehicle_count", "featured", "active", "availability", "availability_status", "stock_status", "approx_weight_g", "declared_net_content_g", "declared_net_content_status", "declared_net_content_source", "declared_net_content_notes", "dimensions_mm", "dimension_specs_mm", "weight_calculation_quantity", "dimensions_label", "dimensions_source", "calculated_weight_g", "weight_estimation_status", "weight_estimation_method", "weight_estimation_notes",
        "manufacturer_weight_kg", "manufacturer_weight_status",
        "manufacturer_dimensions_mm", "manufacturer_dimension_specs",
        "manufacturer_spec_source", "manufacturer_spec_notes",
    )
    
    for p in active:
        pid = text(p.get("id"))
        if not pid:
            continue
        current = search_by_id.get(pid)
        desired = search_from_catalogue(p)
        if current is None:
            search.append(desired)
            search_by_id[pid] = search[-1]
            changed.add(str(SEARCH_PATH))
            continue
    
        updates = {
            field: desired.get(field)
            for field in search_fields
            if current.get(field) != desired.get(field)
        }
        desired_category = desired.get("category")
        desired_brand = desired.get("brand")
        for field, value in (("category", desired_category), ("brand", desired_brand)):
            if current.get(field) != value:
                updates[field] = value
    
        if updates:
            current.update(updates)
            changed.add(str(SEARCH_PATH))
    
    by_id = {text(p.get("id")): p for p in active}
    title_vehicle_by_id = unique_vehicle_title_variants(active)
    expected_slugs = {text(p.get("slug")) for p in active if text(p.get("slug"))}

    def materialize_missing_product_pages(lang, product_dir):
        """Re-create PDPs for products that became active after receiving valid images."""
        # Repair canonical product URLs whose old static shell has no usable
        # embedded product record. Leaving such a file in place prevents the
        # missing-page generator from recreating it, and the strict validator
        # will correctly reject it later. Restrict cleanup to expected active
        # slugs so unrelated legacy/orphan pages are handled by the normal
        # synchronization loop below.
        for candidate in sorted(product_dir.glob("*.html")):
            if candidate.stem not in expected_slugs:
                continue
            candidate_html = candidate.read_text(encoding="utf-8", errors="ignore")
            match = find_product_page_data(candidate_html)
            if match:
                try:
                    json.loads(match.group(1))
                    continue
                except json.JSONDecodeError:
                    pass
            candidate.unlink()
            changed.add(str(candidate))
            print(
                f"Removed malformed active {lang} PDP shell for regeneration: "
                f"{candidate.name}"
            )

        current_slugs = {path.stem for path in product_dir.glob("*.html")}
        # A product may already have a valid page under its former slug.
        # Do not materialize a second page for the same product ID before the
        # later synchronization loop renames the existing page to the new slug.
        current_product_ids = set()
        for candidate in product_dir.glob("*.html"):
            candidate_html = candidate.read_text(encoding="utf-8", errors="ignore")
            match = find_product_page_data(candidate_html)
            if not match:
                continue
            try:
                candidate_data = json.loads(match.group(1))
            except json.JSONDecodeError:
                continue
            product_id = text(candidate_data.get("id"))
            if product_id:
                current_product_ids.add(product_id)
        missing_products = [
            product for product in active
            if text(product.get("slug"))
            and text(product.get("id")) not in current_product_ids
            and text(product.get("slug")) not in current_slugs
        ]
        if not missing_products:
            return 0

        template_path = None
        template_html = ""
        template_data = None
        for candidate in sorted(product_dir.glob("*.html")):
            candidate_html = candidate.read_text(encoding="utf-8", errors="ignore")
            match = find_product_page_data(candidate_html)
            if not match:
                continue
            try:
                candidate_data = json.loads(match.group(1))
            except json.JSONDecodeError:
                continue
            # Clone only a valid PDP mapped to a currently active product.
            if text(candidate_data.get("id")) in by_id:
                template_path = candidate
                template_html = candidate_html
                template_data = candidate_data
                break

        if template_path is None or template_data is None:
            raise SystemExit(
                f"Cannot generate {lang} PDPs: no valid active product page is available as a template"
            )

        old_id = text(template_data.get("id"))
        old_slug = text(template_data.get("slug") or template_path.stem)
        old_name = text(template_data.get("product_name") or template_data.get("name"))
        created = 0

        def money(value):
            try:
                amount = float(value)
            except (TypeError, ValueError):
                return "On request"
            if not (amount > 0):
                return "On request"
            if abs(amount - round(amount)) < 0.00001:
                return f"₹{int(round(amount)):,}"
            return f"₹{amount:,.2f}".rstrip("0").rstrip(".")

        def replace_row_value(page, labels, value):
            label_pattern = "|".join(re.escape(label) for label in labels)
            pattern = (
                r'(<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>'
                r'\s*<strong>\s*(?:' + label_pattern + r')\s*</strong>\s*<span>)(.*?)(</span>)'
            )
            return re.sub(
                pattern,
                lambda match: match.group(1) + html_module.escape(str(value), quote=False) + match.group(3),
                page,
                count=1,
                flags=re.I | re.S,
            )

        for product in missing_products:
            slug = text(product.get("slug"))
            product_id = text(product.get("id"))
            name = text(product.get("product_name") or product.get("name"))
            brand = text(product.get("brand_name") or product.get("brand"))
            category = text(product.get("category_name") or product.get("category"))
            subcategory = text(product.get("subcategory_name") or product.get("subcategory"))
            part = "" if product.get("suppress_public_part_number") else part_number(product)
            description = text(product.get("description"))
            applications = public_applications(product.get("applications"))
            vehicles = arr(product.get("vehicles"))

            # Start with a known-good localized PDP shell, then replace its
            # embedded record with canonical catalogue fields before normalizers run.
            page = template_html
            if old_name:
                page = replace_product_name_markup(page, old_name, name)
            if old_slug:
                page = page.replace(old_slug, slug)
            if old_id and product_id:
                page = page.replace(old_id, product_id)

            seeded = dict(template_data)
            seeded.update(product_from_catalogue(product))
            seeded_candidate = product.get("gst_rate_candidate") if isinstance(product.get("gst_rate_candidate"), dict) else {}
            seeded["gst_rate_candidate_approved"] = (
                seeded_candidate.get("invoice_ready") is True
                and seeded_candidate.get("accountant_approval_required") is False
                and seeded_candidate.get("accountant_approval_status") == "approved"
            )
            seeded["seo"] = dict(template_data.get("seo") or {})
            seeded["seo"]["canonical"] = f"{BASE}/{lang}/products/{slug}"
            seeded["seo"]["title"] = build_product_page_title(
                brand, part, seo_product_name_for_title(product_id, name), title_vehicle_by_id.get(product_id)
            )
            seeded["seo"]["description"] = build_product_meta_description({**product, "applications": public_applications(product.get("applications"))}, language=lang)
            seeded["seo"]["keywords"] = [value for value in (name, part, "commercial vehicle spare parts", "truck spare parts") if value]
            seeded["schema"] = {}
            seeded["created_at"] = text(product.get("created_at") or template_data.get("created_at"))
            seeded["updated_at"] = text(product.get("updated_at") or product.get("catalogue_updated_at"))
            seeded["manufacturer_part_number"] = "" if product.get("suppress_product_schema_identifiers") else text(product.get("manufacturer_part_number"))
            seeded["manufacturer_part_numbers"] = [] if product.get("suppress_product_schema_identifiers") else list(product.get("manufacturer_part_numbers") or ([seeded["manufacturer_part_number"]] if seeded["manufacturer_part_number"] else []))
            seeded["suppress_product_schema_identifiers"] = bool(product.get("suppress_product_schema_identifiers"))
            seeded["suppress_public_part_number"] = bool(product.get("suppress_public_part_number"))

            # Bring visible PDP identity fields across with the embedded data.
            page = replace_row_value(page, ("Part Number", "भाग संख्या", "पार्ट नंबर", "পার্ট নম্বর", "পার্ট নং"), part or "Available on request")
            if product.get("suppress_public_part_number"):
                page = suppress_public_part_number_markup(page)
            page = replace_row_value(page, ("Brand", "ब्रांड", "ব্র্যান্ড"), brand or "—")
            page = replace_row_value(page, ("Category", "श्रेणी", "विभाग", "বিভাগ", "ক্যাটাগরি"), category or "—")
            page = replace_row_value(page, ("Sub Category", "Subcategory", "उपश्रेणी", "उप-विभाग", "উপ-বিভাগ", "উপবিভাগ"), subcategory or "—")
            page = replace_row_value(page, ("Applications", "अनुप्रयोग", "एप्लिकेशन", "उपयोग", "অ্যাপ্লিকেশন", "প্রয়োগ", "ব্যবহার"), ", ".join(applications[:2]) if applications else empty_application_fallback(lang))
            page = replace_row_value(page, ("Compatible Vehicles", "संगत वाहन", "उपयुक्त वाहन", "সামঞ্জস্যপূর্ণ গাড়ি", "উপযুক্ত গাড়ি"), ", ".join(vehicles) if vehicles else "Confirm vehicle application")

            # Replace the visible price values in MRP-then-selling-price order.
            price_re = re.compile(
                r'(<span\b[^>]*class=["\'][^"\']*\bpdp-price-value\b[^"\']*["\'][^>]*>)(.*?)(</span>)',
                flags=re.I | re.S,
            )
            price_values = iter((money(product.get("mrp")), money(product.get("selling_price"))))
            page = price_re.sub(
                lambda match: match.group(1) + next(price_values, "On request") + match.group(3),
                page,
                count=2,
            )
            # MRP is not the 30-day prior price required for a price-reduction claim.
            # Remove legacy MRP-derived discount badges; verified prior-price evidence is
            # rendered separately below when the observation window is complete.
            page = re.sub(
                r'<span\b[^>]*class=["\'][^"\']*\bpdp-price-discount\b[^"\']*["\'][^>]*>.*?</span>',
                "",
                page,
                count=1,
                flags=re.I | re.S,
            )

            # Align the static description and application list so the page is
            # meaningful even before JavaScript enhancement has run.
            page = re.sub(
                r'(<div\s+class=["\']pdp-description-card["\']>\s*<h3>\s*Description\s*</h3>\s*<p>).*?(</p>)',
                lambda match: match.group(1) + html_module.escape(description, quote=False) + match.group(2),
                page,
                count=1,
                flags=re.I | re.S,
            )
            application_items = "".join(
                f"<li>{html_module.escape(item, quote=False)}</li>" for item in applications
            ) or f"<li>{html_module.escape(empty_application_fallback(lang), quote=False)}</li>"
            page = re.sub(
                r'(<div\s+class=["\']pdp-description-card["\']>\s*<h3>\s*(?:Applications|अनुप्रयोग|एप्लिकेशन|उपयोग|অ্যাপ্লিকেশন|প্রয়োগ|ব্যবহার)\s*</h3>\s*<ul>).*?(</ul>)',
                lambda match: match.group(1) + application_items + match.group(2),
                page,
                count=1,
                flags=re.I | re.S,
            )

            vehicle_cards = "".join(
                f'<span class="pdp-vehicle-button" data-vehicle-name="{html_module.escape(vehicle, quote=True)}">{html_module.escape(vehicle, quote=False)}</span>'
                for vehicle in vehicles
            ) or '<span class="pdp-vehicle-empty">Confirm vehicle application before ordering.</span>'
            page = re.sub(
                r'(<div\s+class=["\']pdp-vehicle-grid["\']\s*>).*?(</div>\s*</section>)',
                lambda match: match.group(1) + vehicle_cards + match.group(2),
                page,
                count=1,
                flags=re.I | re.S,
            )

            # Regenerated PDPs may inherit the shell's former product brand logo.
            # Always bind the brand badge to the target catalogue record, not the
            # template page that happened to be selected as a shell.
            brand_id = text(product.get("brand_id")).casefold()
            brands_path = ROOT / "assets/data/brands.json"
            brands_by_id = {
                text(item.get("id")).casefold(): item
                for item in json.loads(brands_path.read_text(encoding="utf-8"))
                if isinstance(item, dict) and text(item.get("id"))
            }
            brand_record = brands_by_id.get(brand_id, {})
            brand_logo = text(brand_record.get("logo"))
            if brand_logo:
                def sync_brand_badge(badge_match):
                    opening, inner, closing = badge_match.group(1), badge_match.group(2), badge_match.group(3)
                    if not re.search(r"<img\b", inner, flags=re.I):
                        inner = (
                            f'<img src="{html_module.escape(brand_logo, quote=True)}" '
                            f'alt="{html_module.escape(brand, quote=True)}" loading="lazy" '
                            'decoding="async" width="56" height="56">'
                        )
                    else:
                        inner = re.sub(
                            r'\bsrc\s*=\s*(["\'])[^"\']*\1',
                            lambda _: f'src="{html_module.escape(brand_logo, quote=True)}"',
                            inner,
                            count=1,
                            flags=re.I,
                        )
                        if re.search(r'\balt\s*=', inner, flags=re.I):
                            inner = re.sub(
                                r'\balt\s*=\s*(["\'])[^"\']*\1',
                                lambda _: f'alt="{html_module.escape(brand, quote=True)}"',
                                inner,
                                count=1,
                                flags=re.I,
                            )
                        else:
                            inner = re.sub(
                                r"<img\b",
                                lambda m: m.group(0) + f' alt="{html_module.escape(brand, quote=True)}"',
                                inner,
                                count=1,
                                flags=re.I,
                            )
                    return opening + inner + closing

                page, _ = re.subn(
                    r'(<div\b[^>]*class=["\'][^"\']*\bpdp-brand-badge\b[^"\']*["\'][^>]*>)(.*?)(</div>)',
                    sync_brand_badge,
                    page,
                    count=1,
                    flags=re.I | re.S,
                )

            # Remove unrelated vehicle placeholder photos from regenerated PDPs.
            # Keep the vehicle names and fitment information, but don't present a
            # generic placeholder as if it were vehicle-specific imagery.
            vehicle_grid = (
                '<div class="pdp-vehicle-grid">'
                + ''.join(
                    '<div class="pdp-vehicle-card"><div class="pdp-vehicle-content">'
                    f'<h4>{html_module.escape(vehicle, quote=False)}</h4>'
                    '</div></div>'
                    for vehicle in vehicles
                )
                + '</div>'
            ) if vehicles else '<p class="pdp-empty-state">Confirm vehicle application before ordering.</p>'
            page = re.sub(
                r'<div\s+class=["\']pdp-vehicle-grid["\']\s*>.*?</div>\s*</section>',
                lambda _: vehicle_grid + '</section>',
                page,
                count=1,
                flags=re.I | re.S,
            )

            # Keep the primary image and alt text tied to this product.
            primary_image = text(seeded.get("image_url"))
            page = re.sub(
                r'(<img\b[^>]*\bid=["\']pdpMainImage["\'][^>]*\bsrc=["\'])[^"\']*(["\'])',
                lambda match: match.group(1) + primary_image + match.group(2),
                page,
                count=1,
                flags=re.I,
            )
            page = re.sub(
                r'(<img\b[^>]*\bid=["\']pdpMainImage["\'][^>]*\balt=["\'])[^"\']*(["\'])',
                lambda match: match.group(1) + html_module.escape(name, quote=True) + match.group(2),
                page,
                count=1,
                flags=re.I,
            )

            data_match = find_product_page_data(page)
            if not data_match:
                raise SystemExit(f"Generated PDP template has no embedded data: {template_path}")
            page = replace_product_page_data(page, seeded, indent=2)

            target_path = product_dir / f"{slug}.html"
            if target_path.exists():
                raise SystemExit(f"Refusing to overwrite an existing PDP while generating: {target_path}")
            target_path.write_text(page, encoding="utf-8")
            created += 1

        if created:
            print(f"Generated {created} missing {lang} product pages from the canonical catalogue.")
        return created

    for lang in ("en", "hi", "bn"):
        product_dir = ROOT / lang / "products"
        materialize_missing_product_pages(lang, product_dir)
        for path in list(product_dir.glob("*.html")):
            html = path.read_text(encoding="utf-8")
            original = html
            match = find_product_page_data(html)

            if not match:
                if path.stem not in expected_slugs:
                    path.unlink()
                    changed.add(str(path))
                continue

            try:
                data = json.loads(match.group(1))
            except json.JSONDecodeError:
                if path.stem not in expected_slugs:
                    path.unlink()
                    changed.add(str(path))
                continue

            product = by_id.get(text(data.get("id")))
            if not product:
                path.unlink()
                changed.add(str(path))
                continue

            target_path = product_dir / f"{text(product.get('slug'))}.html"
            if path != target_path:
                if target_path.exists():
                    raise SystemExit(
                        f"Cannot rename product page without collision: {path} -> {target_path}"
                    )
                path.rename(target_path)
                changed.add(str(path))
                changed.add(str(target_path))
                path = target_path
                html = path.read_text(encoding="utf-8")
                original = html
                match = find_product_page_data(html)
                if not match:
                    raise SystemExit(f"Renamed product page lost embedded data: {path}")
                data = json.loads(match.group(1))
    
            slug = text(product.get("slug"))
            canonical = f"https://www.souviks.co.in/{lang}/products/{slug}"
            brand = text(product.get("brand_name") or product.get("brand"))
            name = text(product.get("product_name") or product.get("name"))
            part = "" if product.get("suppress_public_part_number") else part_number(product)
            title = build_product_page_title(
                brand,
                part,
                seo_product_name_for_title(text(product.get("id")), name),
                title_vehicle_by_id.get(text(product.get("id"))),
            )
    
            # Keep full factual copy in the page and Product JSON-LD, while
            # using a separate, concise description for search-result snippets.
            content_description = build_product_schema_description(product)
            description = build_product_meta_description({**product, "applications": public_applications(product.get("applications"))}, language=lang)
            seo_description = content_description
    
            title_text = html_module.escape(title, quote=False)
            title_attr = html_module.escape(title, quote=True)
            description_attr = html_module.escape(description, quote=True)
            old_name = text(data.get("product_name") or data.get("name"))
    
            data["slug"] = slug
            data["brand_id"] = text(product.get("brand_id"))
            data["brand_name"] = brand
            data["brand"] = brand
            data["product_name"] = name
            data["name"] = name
            data["applications"] = public_applications(product.get("applications"))
            data["vehicles"] = arr(product.get("vehicles"))
    
            data["subcategory_id"] = text(product.get("subcategory_id"))
            data["subcategory_name"] = text(product.get("subcategory_name") or product.get("subcategory"))
            data["subcategory"] = data["subcategory_name"]
            data["category_id"] = text(product.get("category_id"))
            data["category_name"] = text(product.get("category_name") or product.get("category"))
            data["category"] = data["category_name"]
            data["part_number"] = part
            data["partNumber"] = part
            data["manufacturer_part_number"] = "" if product.get("suppress_product_schema_identifiers") else text(product.get("manufacturer_part_number"))
            data["manufacturer_part_numbers"] = [] if product.get("suppress_product_schema_identifiers") else list(
                product.get("manufacturer_part_numbers")
                or ([data["manufacturer_part_number"]] if data["manufacturer_part_number"] else [])
            )
            data["manufacturer_part_number_is_composite"] = bool(product.get("manufacturer_part_number_is_composite"))
            data["suppress_product_schema_identifiers"] = bool(product.get("suppress_product_schema_identifiers"))
            data["suppress_public_part_number"] = bool(product.get("suppress_public_part_number"))
            data["mrp"] = product.get("mrp")
            data["selling_price"] = product.get("selling_price")
            data["gst_rate_percent"] = product.get("gst_rate_percent")
            data["availability"] = text(product.get("availability"))
            data["availability_status"] = text(product.get("availability_status"))
            data["stock_status"] = text(product.get("stock_status"))
            gst_candidate = product.get("gst_rate_candidate") if isinstance(product.get("gst_rate_candidate"), dict) else {}
            data["gst_rate_candidate_approved"] = (
                gst_candidate.get("invoice_ready") is True
                and gst_candidate.get("accountant_approval_required") is False
                and gst_candidate.get("accountant_approval_status") == "approved"
            )
            data["hsn_code"] = text(product.get("hsn_code"))
            data["hsn_description"] = text(product.get("hsn_description"))
            data["hsn_confidence"] = text(product.get("hsn_confidence"))
            data["hsn_classification_status"] = text(product.get("hsn_classification_status"))
            data["hsn_basis"] = text(product.get("hsn_basis"))
            data["hsn_review_note"] = text(product.get("hsn_review_note"))
            data["hsn_reference_date"] = text(product.get("hsn_reference_date"))
            data["hsn_supplier_invoice_code"] = text(product.get("hsn_supplier_invoice_code"))
            data["hsn_supplier_invoice_codes"] = list(product.get("hsn_supplier_invoice_codes") or [])
            data["hsn_supplier_invoice_match_status"] = text(product.get("hsn_supplier_invoice_match_status"))
            data["hsn_supplier_invoice_match_methods"] = list(product.get("hsn_supplier_invoice_match_methods") or [])
            data["hsn_supplier_invoice_source_names"] = list(product.get("hsn_supplier_invoice_source_names") or [])
            data["hsn_supplier_invoice_external_ids"] = list(product.get("hsn_supplier_invoice_external_ids") or [])
            data["hsn_supplier_invoice_source_file"] = text(product.get("hsn_supplier_invoice_source_file"))
            data["hsn_supplier_invoice_match_date"] = text(product.get("hsn_supplier_invoice_match_date"))
            data["hsn_supplier_invoice_candidate_alignment"] = text(product.get("hsn_supplier_invoice_candidate_alignment"))
            data["prior_price_30d"] = product.get("prior_price_30d")
            data["price_history_1m"] = product.get("price_history_1m")
            data["price_history_3m"] = product.get("price_history_3m")
            data["price_history_6m"] = product.get("price_history_6m")
            data["price_history_all_time"] = product.get("price_history_all_time")
            data["price_history_since"] = product.get("price_history_since")
            data["discount_percent"] = product.get("discount_percent")
            data["discountPercent"] = product.get("discount_percent")
            data["approx_weight_g"] = approximate_weight_grams(product)
            # Declared container contents are catalogue metadata, not packed mass.
            # Keep this aligned with catalogue/product/search projections without
            # feeding it into approximate_weight_grams() or checkout shipping logic.
            data["declared_net_content_g"] = product.get("declared_net_content_g")
            data["declared_net_content_status"] = text(product.get("declared_net_content_status"))
            data["declared_net_content_source"] = text(product.get("declared_net_content_source"))
            data["declared_net_content_notes"] = text(product.get("declared_net_content_notes"))
            data["dimensions_mm"] = product.get("dimensions_mm")
            data["dimension_specs_mm"] = list(product.get("dimension_specs_mm") or [])
            data["weight_calculation_quantity"] = product.get("weight_calculation_quantity")
            data["dimensions_label"] = text(product.get("dimensions_label"))
            data["dimensions_source"] = text(product.get("dimensions_source"))
            data["calculated_weight_g"] = product.get("calculated_weight_g")
            data["weight_estimation_status"] = text(product.get("weight_estimation_status"))
            data["weight_estimation_method"] = text(product.get("weight_estimation_method"))
            data["weight_estimation_notes"] = text(product.get("weight_estimation_notes"))
            if text(product.get("manufacturer_spec_source")):
                data["manufacturer_weight_kg"] = product.get("manufacturer_weight_kg")
                data["manufacturer_weight_status"] = text(product.get("manufacturer_weight_status"))
                data["manufacturer_dimensions_mm"] = product.get("manufacturer_dimensions_mm")
                data["manufacturer_dimension_specs"] = list(product.get("manufacturer_dimension_specs") or [])
                data["manufacturer_spec_source"] = text(product.get("manufacturer_spec_source"))
                data["manufacturer_spec_notes"] = text(product.get("manufacturer_spec_notes"))
            data["updated_at"] = text(
                product.get("updated_at")
                or product.get("catalogue_updated_at")
                or data.get("catalogue_updated_at")
            )
            data["seo"] = dict(data.get("seo") or {})
            data["seo"]["title"] = title
            data["description"] = content_description
            data["seo"]["description"] = description
            data["seo"]["canonical"] = canonical
    
            html = replace_product_page_data(html, data)
            if old_name and old_name != name:
                html = replace_product_name_markup(html, old_name, name)
            html = sync_product_page_identity_markup(html, product)
            html = sync_product_page_vehicle_summary_markup(
                html, product.get("vehicles"), language=lang
            )

            # Keep server-rendered product prices in sync with the canonical
            # catalogue. The client hydrates these fields later, but prices
            # must already be correct in the static HTML for SEO and no-JS users.
            def format_pdp_price(value):
                try:
                    amount = float(value)
                except (TypeError, ValueError):
                    return None
                if not amount >= 0 or amount in (float("inf"), float("-inf")):
                    return None
                if abs(amount - round(amount)) < 0.00001:
                    return f"₹{int(round(amount)):,}"
                return f"₹{amount:,.2f}".rstrip("0").rstrip(".")

            mrp_value = None
            selling_value = None
            try:
                candidate = float(product.get("mrp"))
                if candidate >= 0 and candidate not in (float("inf"), float("-inf")):
                    mrp_value = candidate
            except (TypeError, ValueError):
                pass
            try:
                candidate = float(product.get("selling_price"))
                if candidate >= 0 and candidate not in (float("inf"), float("-inf")):
                    selling_value = candidate
            except (TypeError, ValueError):
                pass

            pricing_parts = []
            mrp_display = format_pdp_price(mrp_value)
            selling_display = format_pdp_price(selling_value)
            mrp_discount_percent = None
            if mrp_value is not None and selling_value is not None and mrp_value > selling_value > 0:
                try:
                    stored_discount = int(product.get("discount_percent"))
                    expected_discount = int(round((mrp_value - selling_value) / mrp_value * 100))
                    if stored_discount > 0 and stored_discount == expected_discount:
                        mrp_discount_percent = stored_discount
                except (TypeError, ValueError, ZeroDivisionError):
                    pass
            below_mrp_labels = {
                "en": "below MRP",
                "hi": "एमआरपी से कम",
                "bn": "এমআরপি থেকে কম",
            }
            below_mrp_label = below_mrp_labels.get(lang, below_mrp_labels["en"])
            if mrp_display is not None:
                if mrp_discount_percent is not None:
                    pricing_parts.append(
                        '<div class="pdp-price-mrp">'
                        '<span class="pdp-price-label">MRP</span>'
                        f'<s class="pdp-price-value pdp-price-mrp-value">{html_module.escape(mrp_display, quote=False)}</s>'
                        '</div>'
                    )
                    pricing_parts.append(
                        '<span class="pdp-price-discount pdp-price-mrp-discount">'
                        f'{mrp_discount_percent}% {html_module.escape(below_mrp_label, quote=False)}'
                        '</span>'
                    )
                else:
                    pricing_parts.append(
                        '<div class="pdp-price-mrp">'
                        '<span class="pdp-price-label">MRP</span>'
                        f'<span class="pdp-price-value">{html_module.escape(mrp_display, quote=False)}</span>'
                        '</div>'
                    )
            if selling_display is not None:
                prior_price_html = ""
                pricing_parts.append(
                    '<div class="pdp-price-selling">'
                    '<span class="pdp-price-label">Selling Price</span>'
                    f'<span class="pdp-price-value">{html_module.escape(selling_display, quote=False)}</span>'
                    '</div>'
                )

            prior_price_30d_value = None
            try:
                prior_candidate = float(product.get("prior_price_30d"))
                if prior_candidate > 0 and prior_candidate < float("inf"):
                    prior_price_30d_value = prior_candidate
            except (TypeError, ValueError):
                pass
            if (
                selling_value is not None
                and prior_price_30d_value is not None
                and prior_price_30d_value > selling_value
            ):
                verified_prior_discount_percent = int(round(
                    (prior_price_30d_value - selling_value) / prior_price_30d_value * 100
                ))
                prior_labels = {
                    "en": {
                        "heading": "Lowest price in last 30 days",
                        "lower": "lower than the lowest price in the last 30 days",
                    },
                    "hi": {
                        "heading": "पिछले 30 दिनों का सबसे कम मूल्य",
                        "lower": "पिछले 30 दिनों के सबसे कम मूल्य से कम",
                    },
                    "bn": {
                        "heading": "গত ৩০ দিনের সর্বনিম্ন মূল্য",
                        "lower": "গত ৩০ দিনের সর্বনিম্ন মূল্যের চেয়ে কম",
                    },
                }.get(lang, {
                    "heading": "Lowest price in last 30 days",
                    "lower": "lower than the lowest price in the last 30 days",
                })
                prior_display = format_pdp_price(prior_price_30d_value)
                pricing_parts.append(
                    '<div class="pdp-price-prior">'
                    f'<span class="pdp-price-label">{html_module.escape(prior_labels["heading"], quote=False)}</span>'
                    f'<s class="pdp-price-prior-value">{html_module.escape(prior_display or "", quote=False)}</s>'
                    '</div>'
                )
                if verified_prior_discount_percent > 0:
                    pricing_parts.append(
                        '<span class="pdp-price-discount">'
                        f'{verified_prior_discount_percent}% {html_module.escape(prior_labels["lower"], quote=False)}'
                        '</span>'
                    )

            history_periods = (
                ("1m", "price_history_1m"),
                ("3m", "price_history_3m"),
                ("6m", "price_history_6m"),
                ("all_time", "price_history_all_time"),
            )
            history_labels = {
                "en": {
                    "heading": "Lowest recorded catalogue price",
                    "1m": "1 month",
                    "3m": "3 months",
                    "6m": "6 months",
                    "all_time": "All time",
                    "since": "Tracking since",
                    "note": "Based on recorded catalogue prices, not completed transaction prices.",
                },
                "hi": {
                    "heading": "दर्ज न्यूनतम कैटलॉग मूल्य",
                    "1m": "1 माह",
                    "3m": "3 माह",
                    "6m": "6 माह",
                    "all_time": "अब तक",
                    "since": "ट्रैकिंग से",
                    "note": "यह दर्ज कैटलॉग कीमतों पर आधारित है, पूर्ण लेन-देन कीमतों पर नहीं।",
                },
                "bn": {
                    "heading": "নথিভুক্ত সর্বনিম্ন ক্যাটালগ মূল্য",
                    "1m": "১ মাস",
                    "3m": "৩ মাস",
                    "6m": "৬ মাস",
                    "all_time": "এখন পর্যন্ত",
                    "since": "ট্র্যাকিং থেকে",
                    "note": "এটি নথিভুক্ত ক্যাটালগ মূল্যের উপর ভিত্তি করে, সম্পন্ন লেনদেনের মূল্যের উপর নয়।",
                },
            }
            labels_for_history = history_labels.get(lang, history_labels["en"])
            history_rows = []
            for period_key, product_field in history_periods:
                try:
                    recorded_value = float(product.get(product_field))
                    if recorded_value <= 0 or recorded_value in (float("inf"), float("-inf")):
                        continue
                except (TypeError, ValueError):
                    continue
                period_label = labels_for_history[period_key]
                since_html = ""
                if period_key == "all_time":
                    since_value = str(product.get("price_history_since") or "").strip()
                    since_date = since_value[:10] if len(since_value) >= 10 else ""
                    if since_date:
                        since_html = (
                            '<small class="pdp-price-history-since">'
                            f'{html_module.escape(labels_for_history["since"], quote=False)}: '
                            f'{html_module.escape(since_date, quote=False)}'
                            '</small>'
                        )
                history_rows.append(
                    '<div class="pdp-price-history-row">'
                    f'<dt>{html_module.escape(period_label, quote=False)}</dt>'
                    f'<dd>{html_module.escape(format_pdp_price(recorded_value), quote=False)}</dd>'
                    f'{since_html}'
                    '</div>'
                )
            price_history_html = ""
            if history_rows:
                price_history_html = (
                    '<section class="pdp-price-history" aria-label="Recorded price history">'
                    f'<h3>{html_module.escape(labels_for_history["heading"], quote=False)}</h3>'
                    '<dl class="pdp-price-history-list">'
                    + ''.join(history_rows)
                    + '</dl>'
                    f'<p class="pdp-price-history-note">{html_module.escape(labels_for_history["note"], quote=False)}</p>'
                    '</section>'
                )
            if not pricing_parts:
                pricing_parts.append('<span class="pdp-price-label">Price on request</span>')
            pricing_markup = '<div class="pdp-pricing" aria-label="Product pricing">' + ''.join(pricing_parts) + '</div>'

            # Replace the PDP pricing block and its recorded history section
            # together. The helper handles nested pricing markup and keeps
            # repeated catalogue builds idempotent.
            html, pricing_block_found = replace_pdp_pricing_block(
                html,
                pricing_markup=pricing_markup,
                price_history_markup=price_history_html,
            )
            if price_history_html and not pricing_block_found:
                raise SystemExit(f"Could not insert recorded price history panel in {path}")

            # Explicit stock state wins; otherwise preserve the conservative default for other brands.
            if schema_availability_url(product) == "https://schema.org/InStock":
                availability_label = {
                    "en": "In Stock",
                    "hi": "स्टॉक में उपलब्ध",
                    "bn": "স্টকে উপলব্ধ",
                }.get(lang, "In Stock")
                html = re.sub(
                    r'(<span\b(?=[^>]*class=["\'][^"\']*\bpdp-stock\b[^"\']*["\'])[^>]*>).*?(</span>)',
                    lambda match: match.group(1) + html_module.escape(availability_label, quote=False) + match.group(2),
                    html,
                    count=1,
                    flags=re.I | re.S,
                )
            elif mrp_display is not None or selling_display is not None:
                availability_label = {
                    "en": "Availability subject to confirmation",
                    "hi": "उपलब्धता की पुष्टि आवश्यक",
                    "bn": "উপলভ্যতা নিশ্চিতকরণ সাপেক্ষে",
                }.get(lang, "Availability subject to confirmation")
                html = re.sub(
                    r'(<span\b(?=[^>]*class=["\'][^"\']*\bpdp-stock\b[^"\']*["\'])[^>]*>).*?(</span>)',
                    lambda match: match.group(1) + html_module.escape(availability_label, quote=False) + match.group(2),
                    html,
                    count=1,
                    flags=re.I | re.S,
                )

            # Render verified availability and condition facts consistently with Product JSON-LD.
            html = sync_product_offer_facts_markup(html, product, language=lang)

            part_row_pattern = (
                r'(<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>\s*'
                r'<strong>\s*(?:Part Number|भाग संख्या|पार्ट नंबर|পার্ট নম্বর|পার্ট নং)\s*</strong>\s*<span>).*?(</span>)'
            )
            html = re.sub(
                part_row_pattern,
                lambda match: match.group(1) + html_module.escape(part or "Available on request", quote=False) + match.group(2),
                html,
                count=1,
                flags=re.I | re.S,
            )
            if product.get("suppress_public_part_number"):
                html = suppress_public_part_number_markup(html)

            # Publish only high-confidence product HSN on the customer-facing PDP.
            # Provisional/review-required candidates remain in the catalogue and order
            # snapshot metadata but are not presented as final customer classifications.
            hsn_code = text(product.get("hsn_code"))
            hsn_description = text(product.get("hsn_description"))
            hsn_is_confirmed = (
                text(product.get("hsn_classification_status")).casefold() == "classified"
                and text(product.get("hsn_confidence")).casefold() == "high"
                and bool(re.fullmatch(r"\d{8}", hsn_code))
            )
            hsn_labels = {
                "en": "HSN Code",
                "hi": "एचएसएन कोड",
                "bn": "এইচএসএন কোড",
            }
            html = re.sub(
                r'<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>\s*'
                r'<strong>\s*(?:HSN Code|एचएसएन कोड|এইচএসএন কোড)\s*</strong>\s*<span>.*?</span>\s*</div>',
                "",
                html,
                count=1,
                flags=re.I | re.S,
            )
            if hsn_is_confirmed:
                hsn_value = hsn_code + ((" - " + hsn_description) if hsn_description else "")
                hsn_row = (
                    '<div class="pdp-row"><strong>'
                    + html_module.escape(hsn_labels.get(lang, "HSN Code"), quote=False)
                    + '</strong><span>'
                    + html_module.escape(hsn_value, quote=False)
                    + '</span></div>'
                )
                meta_row_pattern = re.compile(
                    r'(<div\b[^>]*class=["\'][^"\']*\bpdp-meta\b[^"\']*["\'][^>]*>.*?)(</div>\s*<section\b[^>]*id=["\']product-delivery-estimator["\'])',
                    flags=re.I | re.S,
                )
                html, hsn_inserted = meta_row_pattern.subn(
                    lambda match: match.group(1) + hsn_row + match.group(2),
                    html,
                    count=1,
                )
                if hsn_inserted != 1:
                    raise SystemExit(f"Could not add the confirmed HSN row to product metadata in {path}")

            # Replace a thin/static Description paragraph with the same
            # factual content used by the generated embedded product record.
            description_html = html_module.escape(content_description, quote=False)
            html = re.sub(
                r'(<div\s+class=["\']pdp-description-card["\']>\s*<h3>\s*Description\s*</h3>\s*<p>)(.*?)(</p>)',
                lambda m: m.group(1) + description_html + m.group(3),
                html,
                count=1,
                flags=re.I | re.S,
            )
            # Refresh the public Applications summary and full list from the canonical catalogue.
            # Keep the metadata row concise; all customer-facing applications remain in the detail card.
            applications = public_applications(product.get("applications"))
            application_fallback = empty_application_fallback(lang)
            application_summary = ", ".join(applications[:2]) if applications else application_fallback
            application_row_pattern = (
                r'(<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>\s*'
                r'<strong>\s*(?:Applications|अनुप्रयोग|एप्लिकेशन|उपयोग|অ্যাপ্লিকেশন|প্রয়োগ|ব্যবহার)\s*</strong>\s*<span>)(.*?)(</span>\s*</div>)'
            )
            html, application_row_count = re.subn(
                application_row_pattern,
                lambda m: m.group(1) + html_module.escape(application_summary, quote=False) + m.group(3),
                html,
                count=1,
                flags=re.I | re.S,
            )
            if application_row_count != 1:
                raise SystemExit(f"Could not update public application summary row in {path}")

            application_items = "".join(
                f"<li>{html_module.escape(item, quote=False)}</li>" for item in applications
            ) or f"<li>{html_module.escape(application_fallback, quote=False)}</li>"
            application_list_pattern = (
                r'(<div\s+class=["\']pdp-description-card["\']>\s*<h3>\s*'
                r'(?:Applications|अनुप्रयोग|एप्लिकेशन|उपयोग|অ্যাপ্লিকেশন|প্রয়োগ|ব্যবহার)\s*</h3>\s*<ul>)(.*?)(</ul>)'
            )
            application_list_matches = list(
                re.finditer(application_list_pattern, html, flags=re.I | re.S)
            )
            if len(application_list_matches) == 1:
                html = re.sub(
                    application_list_pattern,
                    lambda m: m.group(1) + application_items + m.group(3),
                    html,
                    count=1,
                    flags=re.I | re.S,
                )
            elif not application_list_matches:
                # Legacy PDP shells without a dedicated Applications card receive
                # a customer-facing section rather than silently hiding the notes.
                application_heading = {
                    "en": "Applications",
                    "hi": "उपयोग",
                    "bn": "প্রয়োগ",
                }.get(lang, "Applications")
                application_section = (
                    '<section id="applications-section" class="pdp-section">'
                    '<div class="pdp-description-grid"><div class="pdp-description-card">'
                    f'<h3>{html_module.escape(application_heading, quote=False)}</h3>'
                    f'<ul>{application_items}</ul>'
                    '</div></div></section>'
                )
                description_section_pattern = re.compile(
                    r"(<section\b[^>]*id=['\"]description-section['\"][^>]*>.*?</section>)",
                    flags=re.I | re.S,
                )
                if description_section_pattern.search(html):
                    html = description_section_pattern.sub(
                        lambda m: m.group(1) + application_section,
                        html,
                        count=1,
                    )
                else:
                    vehicles_section_pattern = re.compile(
                        r"(<section\b[^>]*id=['\"]vehicles-section['\"])",
                        flags=re.I,
                    )
                    if not vehicles_section_pattern.search(html):
                        raise SystemExit(f"Could not place the public Applications section in {path}")
                    html = vehicles_section_pattern.sub(
                        application_section + r"\1",
                        html,
                        count=1,
                    )
            else:
                raise SystemExit(f"Multiple public Applications lists found in {path}")

            html, title_replacements = re.subn(
                r'<title\b[^>]*>[\s\S]*?</title>',
                lambda _: f"<title>{title_text}</title>",
                html,
                count=1,
                flags=re.I,
            )
            if title_replacements != 1:
                raise SystemExit(
                    f"Expected exactly one document title to synchronize in {path}; "
                    f"found {title_replacements}."
                )
            # Replace the entire tag so legacy trailing fragments from malformed quoted titles are removed.
            html = re.sub(
                r'<meta\b(?=[^>]*\bproperty=["\']og:title["\'])[^>]*>',
                lambda _: f'<meta\n        property="og:title"\n        content="{title_attr}">',
                html,
                count=1,
                flags=re.I,
            )
            html = re.sub(
                r'<meta\b(?=[^>]*\bname=["\']twitter:title["\'])[^>]*>',
                lambda _: f'<meta\n        name="twitter:title"\n        content="{title_attr}">',
                html,
                count=1,
                flags=re.I,
            )
            html = re.sub(
                r'<meta\b(?=[^>]*\bname=["\']description["\'])[^>]*>',
                lambda _: f'<meta\n        name="description"\n        content="{description_attr}">',
                html, count=1, flags=re.I
            )
            html = re.sub(
                r'<meta\b(?=[^>]*\bproperty=["\']og:description["\'])[^>]*>',
                lambda _: f'<meta\n        property="og:description"\n        content="{description_attr}">',
                html, count=1, flags=re.I
            )
            html = re.sub(
                r'<meta\b(?=[^>]*\bname=["\']twitter:description["\'])[^>]*>',
                lambda _: f'<meta\n        name="twitter:description"\n        content="{description_attr}">',
                html, count=1, flags=re.I
            )
            html = re.sub(r'(<link\s+rel=["\']canonical["\']\s+href=["\'])[^"\']*(["\'])', lambda m: m.group(1) + canonical + m.group(2), html, count=1, flags=re.I)
            html = re.sub(r'(<meta\s+property=["\']og:url["\']\s+content=["\'])[^"\']*(["\'])', lambda m: m.group(1) + canonical + m.group(2), html, count=1, flags=re.I)
            html = re.sub(r'(<meta\s+name=["\']twitter:url["\']\s+content=["\'])[^"\']*(["\'])', lambda m: m.group(1) + canonical + m.group(2), html, count=1, flags=re.I)
            html = re.sub(
                r'(?m)(currentPage:[ \t]*\r?\n[ \t]*)[^\r\n]*',
                lambda m: m.group(1) + json.dumps(name) + ",",
                html,
                count=1,
            )
            # Keep every language alternate on the current canonical slug.
            # This prevents stale mixed-case or pre-normalization product URLs
            # from surviving in generated hreflang metadata.
            for alternate_lang in ("en", "bn", "hi"):
                alternate_url = f"https://www.souviks.co.in/{alternate_lang}/products/{slug}"
                html = re.sub(
                    rf'(<link\s+rel=["\']alternate["\']\s+hreflang=["\']{alternate_lang}["\']\s+href=["\'])[^"\']*(["\'])',
                    lambda m, target=alternate_url: m.group(1) + target + m.group(2),
                    html, count=1, flags=re.I
                )
            html = re.sub(
                r'(<link\s+rel=["\']alternate["\']\s+hreflang=["\']x-default["\']\s+href=["\'])[^"\']*(["\'])',
                lambda m: m.group(1) + f"https://www.souviks.co.in/en/products/{slug}" + m.group(2),
                html, count=1, flags=re.I
            )
    
            category_name = text(product.get("category_name") or product.get("category"))
            if category_name:
                html = re.sub(
                    r'(<div class=["\']pdp-row["\']>\s*<strong>\s*(?:Category|श्रेणी|विभाग|বিভাগ|ক্যাটাগরি)\s*</strong>\s*<span>)[^<]*(</span>)',
                    lambda m: m.group(1) + html_module.escape(category_name, quote=False) + m.group(2),
                    html, count=1, flags=re.I
                )

            sub_name = text(product.get("subcategory_name") or product.get("subcategory"))
            if sub_name:
                html = re.sub(
                    r'(<div class=["\']pdp-row["\']>\s*<strong>\s*(?:Sub Category|Subcategory|उपश्रेणी|उप-विभाग|উপ-বিভাগ|উপবিভাগ)\s*</strong>\s*<span>)[^<]*(</span>)',
                    lambda m: m.group(1) + html_module.escape(sub_name, quote=False) + m.group(2),
                    html, count=1, flags=re.I
                )
    
            html = strip_pdp_inquiry_field_names(html)
            if html != original:
                path.write_text(html, encoding="utf-8")
                changed.add(str(path))
    
    counter_files = [
        "en/index.html","hi/index.html","bn/index.html",
        "en/about.html","hi/about.html","bn/about.html",
        "en/products.html","hi/products.html","bn/products.html",
        "en/brands.html","hi/brands.html","bn/brands.html",
        "en/vehicles.html","hi/vehicles.html","bn/vehicles.html",
        "en/categories.html","hi/categories.html","bn/categories.html"
    ]
    for name in counter_files:
        path = ROOT / name
        if not path.exists():
            continue
        html = path.read_text(encoding="utf-8")
        original = html
        # Update product totals by the semantic product icon, not the visible
        # label. Homepage labels are localized, so matching "Products" only
        # updated English and left Hindi/Bengali counters stale.
        if name in {"en/index.html", "hi/index.html", "bn/index.html"}:
            html = re.sub(
                r'(<div\b[^>]*class=["\'][^"\']*\bhome-trust-item\b[^"\']*["\'][^>]*>.*?<img\b(?=[^>]*\bsrc=["\'][^"\']*/assets/icons/products\.svg["\'])[^>]*>.*?<strong>\s*)\d[\d,]*\+(\s*</strong>)',
                lambda m: m.group(1) + f"{count}+" + m.group(2),
                html,
                count=1,
                flags=re.I | re.S,
            )
        elif name in {"en/about.html", "hi/about.html", "bn/about.html"}:
            html = re.sub(
                r'(<div\b[^>]*class=["\'][^"\']*\bhero-stat\b[^"\']*["\'][^>]*>.*?<img\b(?=[^>]*\bsrc=["\'][^"\']*/assets/icons/products\.svg["\'])[^>]*>.*?<div\b[^>]*class=["\'][^"\']*\bstat-number\b[^"\']*["\'][^>]*>\s*)\d[\d,]*(\s*</div>)',
                lambda m: m.group(1) + str(count) + m.group(2),
                html,
                count=1,
                flags=re.I | re.S,
            )
        if html != original:
            path.write_text(html, encoding="utf-8")
            changed.add(str(path))
    
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for lang in ("en","bn","hi"):
        for p in active:
            slug = text(p.get("slug"))
            lines += ["  <url>", f"    <loc>https://www.souviks.co.in/{lang}/products/{slug}</loc>", "  </url>"]
    lines.append("</urlset>")
    sitemap = "\n".join(lines) + "\n"
    sitemap_path = ROOT / "sitemaps/products.xml"
    if sitemap_path.read_text(encoding="utf-8") != sitemap:
        sitemap_path.write_text(sitemap, encoding="utf-8")
        changed.add(str(sitemap_path))
    
    if not changed:
        print("Catalogue projections already synchronized.")
    else:
        print(f"Prepared {len(changed)} catalogue projection file changes.")
    
    # Persist the normalized master and all projections from one deterministic build.
    CATALOGUE_PATH.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    PRODUCTS_PATH.write_text(json.dumps(products, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SEARCH_PATH.write_text(json.dumps(search, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if override_path.exists():
        override_path.unlink()


def sync_static_product_images():
    
    import html as html_module
    import json
    import pathlib
    import re
    
    root = ROOT
    catalogue = json.loads((root / "assets/data/catalogue-index.json").read_text(encoding="utf-8"))
    products = {
        str(item.get("id")): item
        for item in catalogue
        if item.get("active") is not False and item.get("id")
    }
    brand_records = json.loads((root / "assets/data/brands.json").read_text(encoding="utf-8"))
    brands_by_id = {
        str(item.get("id") or "").strip().casefold(): item
        for item in brand_records
        if isinstance(item, dict) and str(item.get("id") or "").strip()
    }
    
    changed = []
    
    def image_url(product, filename):
        folder = str(product.get("image_folder") or product.get("id") or "").strip()
        name = str(filename or "").strip()
        if not folder or not name:
            return ""
        return f"/assets/images/products/{folder}/{name}"
    
    # 1) Reconcile every static PDP with the canonical catalogue gallery.
    # When a catalogue slug is normalized or shortened, move the existing
    # generated PDP to the canonical filename before validating internal links.
    # The legacy filename remains covered by _redirects for inbound traffic.
    for lang in ("en", "hi", "bn"):
        directory = root / lang / "products"
        for path in list(directory.glob("*.html")):
            text = path.read_text(encoding="utf-8")
    
            data_match = find_product_page_data(text)
            if not data_match:
                continue
    
            try:
                embedded = json.loads(data_match.group(1))
            except json.JSONDecodeError:
                continue
    
            product = products.get(str(embedded.get("id")))
            if product:
                # Product pages are sometimes cloned from an unrelated active
                # PDP shell. Rebind the brand badge to this product's canonical
                # brand record so a Toyo page cannot retain a JAI logo.
                brand_id = str(product.get("brand_id") or "").strip().casefold()
                brand_record = brands_by_id.get(brand_id, {})
                brand_logo = str(brand_record.get("logo") or "").strip()
                brand_name = str(product.get("brand_name") or product.get("brand") or "").strip()
                if brand_logo and brand_name:
                    def sync_brand_badge(badge_match):
                        opening, inner, closing = badge_match.group(1), badge_match.group(2), badge_match.group(3)
                        if not re.search(r"<img\b", inner, flags=re.I):
                            inner = (
                                f'<img src="{html_module.escape(brand_logo, quote=True)}" '
                                f'alt="{html_module.escape(brand_name, quote=True)}" '
                                'loading="lazy" decoding="async" width="56" height="56">'
                            )
                        else:
                            inner = re.sub(
                                r'\bsrc\s*=\s*(["\'])[^"\']*\1',
                                lambda _: f'src="{html_module.escape(brand_logo, quote=True)}"',
                                inner,
                                count=1,
                                flags=re.I,
                            )
                            if re.search(r'\balt\s*=', inner, flags=re.I):
                                inner = re.sub(
                                    r'\balt\s*=\s*(["\'])[^"\']*\1',
                                    lambda _: f'alt="{html_module.escape(brand_name, quote=True)}"',
                                    inner,
                                    count=1,
                                    flags=re.I,
                                )
                            else:
                                inner = re.sub(
                                    r"<img\b",
                                    lambda m: m.group(0) + f' alt="{html_module.escape(brand_name, quote=True)}"',
                                    inner,
                                    count=1,
                                    flags=re.I,
                                )
                        return opening + inner + closing

                    text, badge_count = re.subn(
                        r'(<div\b[^>]*class=["\'][^"\']*\bpdp-brand-badge\b[^"\']*["\'][^>]*>)(.*?)(</div>)',
                        sync_brand_badge,
                        text,
                        count=1,
                        flags=re.I | re.S,
                    )
                    # The visible breadcrumb must follow the target product's brand,
                    # not the brand from the static PDP shell being repaired.
                    brand_slug = str(brand_record.get("slug") or brand_id).strip()
                    brand_url = f"{BASE}/{lang}/brands/{brand_slug}" if brand_slug else ""
                    if brand_url:
                        text, _ = re.subn(
                            r'(<li\b[^>]*class=["\'][^"\']*\bbreadcrumb-item\b[^"\']*["\'][^>]*>\s*'
                            r'<a\b[^>]*href=["\'])[^"\']*/brands/[^"\']*(["\'][^>]*>).*?(</a>\s*</li>)',
                            lambda match: (
                                match.group(1)
                                + html_module.escape(brand_url, quote=True)
                                + match.group(2)
                                + html_module.escape(brand_name, quote=False)
                                + match.group(3)
                            ),
                            text,
                            count=1,
                            flags=re.I | re.S,
                        )

                    # Some valid PDP templates intentionally have no badge.
                    # Update it when present; absence alone must not abort a build.

                # The vehicle list is catalogue context, not a product photo gallery.
                # Avoid showing a generic placeholder image as if it depicts a
                # specific vehicle; keep each mapped vehicle name visible.
                vehicle_names = [
                    str(vehicle).strip()
                    for vehicle in (product.get("vehicles") or [])
                    if str(vehicle).strip()
                ]
                vehicle_cards = (
                    '<div class="pdp-vehicle-grid">'
                    + ''.join(
                        f'<span class="pdp-vehicle-button" data-vehicle-name="{html_module.escape(vehicle, quote=True)}">{html_module.escape(vehicle, quote=False)}</span>'
                        for vehicle in vehicle_names
                    )
                    + '</div>'
                ) if vehicle_names else '<span class="pdp-vehicle-empty">Confirm vehicle application before ordering.</span>'
                text = re.sub(
                    r'(<div\s+class=["\']pdp-vehicle-grid["\']\s*>).*?(</div>\s*</section>)',
                    lambda m: m.group(1) + vehicle_cards + m.group(2),
                    text,
                    count=1,
                    flags=re.I | re.S,
                )

                canonical_slug = str(product.get("slug") or path.stem).strip()
                canonical_path = directory / f"{canonical_slug}.html"
                if canonical_slug and canonical_path != path:
                    if canonical_path.exists():
                        print(
                            f"WARNING: canonical product page already exists: "
                            f"{canonical_path}"
                        )
                    else:
                        path.rename(canonical_path)
                        path = canonical_path
                        text = path.read_text(encoding="utf-8")
            gallery = product.get("gallery") if product else None
            if not product or not isinstance(gallery, list) or not gallery:
                continue
    
            gallery = [str(name).strip() for name in gallery if str(name).strip()]
            if not gallery:
                continue
    
            refreshed = dict(embedded)
            refreshed["image_folder"] = product.get("image_folder") or embedded.get("image_folder") or product.get("id")
            refreshed["image"] = gallery[0]
            refreshed["primary_image"] = gallery[0]
            refreshed["image_url"] = image_url(product, gallery[0])
            refreshed["gallery"] = gallery
            refreshed["gallery_dimensions"] = {
                str(name): product.get("gallery_dimensions", {}).get(str(name))
                for name in gallery
                if isinstance(product.get("gallery_dimensions"), dict)
                and isinstance(product.get("gallery_dimensions", {}).get(str(name)), list)
                and len(product.get("gallery_dimensions", {}).get(str(name))) == 2
            }
    
            new_data = json.dumps(refreshed, ensure_ascii=False, separators=(",", ":"))
            if new_data != data_match.group(1):
                text = replace_product_page_data(text, refreshed)
    
            main_src = image_url(product, gallery[0])
            text, main_count = re.subn(
                r'(<img\b[^>]*\bid="pdpMainImage"[^>]*\bsrc=")[^"]+(")',
                lambda m: m.group(1) + main_src + m.group(2),
                text,
                count=1,
            )
    
            thumb_match = re.search(
                r'(<div\b[^>]*class=["\'][^"\']*\bpdp-thumbnails\b[^"\']*["\'][^>]*>)(.*?)(</div>)',
                text,
                flags=re.I | re.S,
            )
            if thumb_match:
                product_name = html_module.escape(str(refreshed.get("product_name") or refreshed.get("name") or "Product"), quote=True)
                thumbs = []
                for index, filename in enumerate(gallery, start=1):
                    src = image_url(product, filename)
                    thumbs.append(
                        f'<button class="pdp-thumb" type="button" aria-label="View {product_name} image {index}">'
                        f'<img src="{src}" alt="{product_name} image {index}" loading="lazy" decoding="async" draggable="false"></button>'
                    )
                replacement = thumb_match.group(1) + "".join(thumbs) + thumb_match.group(3)
                text = text[:thumb_match.start()] + replacement + text[thumb_match.end():]
    
            if text != path.read_text(encoding="utf-8"):
                path.write_text(text, encoding="utf-8")
                changed.append(str(path))
    
    # 2) Reconcile product-card thumbnails everywhere the static builder emitted them.
    for path in root.glob("**/*.html"):
        if "/products/" in path.as_posix() and path.parent.name != "products":
            # Entity pages can still contain product cards; do not skip them.
            pass
    
        text = path.read_text(encoding="utf-8")
        original = text
        is_products_listing = path.name == "products.html" and path.parent.name in {"en", "bn", "hi"}
        card_index = 0
    
        def refresh_card(match):
            nonlocal card_index
            card_index += 1
            card = match.group(0)

            id_match = re.search(
                r'\bdata-saved-product-id\s*=\s*(["\'])(.*?)\1|\bdata-id\s*=\s*(["\'])(.*?)\3',
                card,
                flags=re.I,
            )
            product_id = ""
            if id_match:
                product_id = str(id_match.group(2) or id_match.group(4) or "").strip()
            product = products.get(product_id) if product_id else None

            # Product-card markup is generated catalogue output. Never publish a stale
            # card whose product is inactive/unknown, or one that cannot map to a slug.
            if not product:
                return ""
            slug = str(product.get("slug") or "").strip()
            if not slug:
                return ""

            relative_parts = path.relative_to(root).parts
            language = relative_parts[0] if relative_parts and relative_parts[0] in {"en", "hi", "bn"} else "en"
            canonical_product_url = f"/{language}/products/{slug}"

            def refresh_product_link(anchor_match):
                anchor = anchor_match.group(0)
                href_match = re.search(
                    r'\bhref\s*=\s*(["\'])(.*?)\1',
                    anchor,
                    flags=re.I,
                )
                if not href_match or not re.match(
                    r"^/(?:en|hi|bn)/products(?:/|$)",
                    href_match.group(2),
                    flags=re.I,
                ):
                    return anchor
                start_href, end_href = href_match.span(2)
                return (
                    anchor[:start_href]
                    + canonical_product_url
                    + anchor[end_href:]
                )

            card = re.sub(r"<a\b[^>]*>", refresh_product_link, card, flags=re.I)

            gallery = product.get("gallery")
            if isinstance(gallery, list) and gallery:
                gallery = [str(name).strip() for name in gallery if str(name).strip()]
            else:
                gallery = []

            if gallery:
                src = image_url(product, gallery[0])
                image_state = "catalogue"
            else:
                src = str(product.get("image_url") or "/assets/images/placeholder.webp").strip()
                image_state = "missing"

            if not src:
                src = "/assets/images/placeholder.webp"
                image_state = "missing"

            def update_image(image_match):
                attrs = image_match.group(0)
                attrs = re.sub(r'\sloading\s*=\s*(["\']).*?\1', "", attrs, flags=re.I)
                attrs = re.sub(r'\sfetchpriority\s*=\s*(["\']).*?\1', "", attrs, flags=re.I)
                attrs = re.sub(r'\sdata-image-state\s*=\s*(["\']).*?\1', "", attrs, flags=re.I)
                attrs = re.sub(r'\ssrc\s*=\s*(["\']).*?\1', "", attrs, flags=re.I)

                if is_products_listing and card_index <= 4:
                    loading_attrs = 'loading="eager" fetchpriority="high"'
                else:
                    loading_attrs = 'loading="lazy"'

                state_attr = html_module.escape(image_state, quote=True)
                src_attr = html_module.escape(src, quote=True)
                return attrs.replace(
                    "<img ",
                    f'<img {loading_attrs} data-image-state="{state_attr}" src="{src_attr}" ',
                    1,
                )

            return re.sub(
                r'<img\b(?=[^>]*\bclass\s*=\s*["\'][^"\']*\bproduct-image-file\b[^"\']*["\'])[^>]*>',
                update_image,
                card,
                count=1,
                flags=re.I | re.S,
            )

        text = re.sub(
            r'<article\b(?=[^>]*\bclass\s*=\s*["\'][^"\']*\bproduct-card\b[^"\']*["\'])[^>]*>.*?</article>',
            refresh_card,
            text,
            flags=re.I | re.S,
        )
    
        if text != original:
            path.write_text(text, encoding="utf-8")
            if str(path) not in changed:
                changed.append(str(path))
    
    if not changed:
        print("Static product image markup is already synchronized.")
    else:
        print(f"Synchronized static product images in {len(changed)} HTML files.")


def sync_static_product_taxonomy_and_recommendations():
    """Reconcile PDP taxonomy breadcrumbs and recommendation cards from catalogue masters."""
    import html as html_module
    import json
    import re

    from product_card import product_card_html

    catalogue = json.loads((ROOT / "assets/data/catalogue-index.json").read_text(encoding="utf-8"))
    categories = json.loads((ROOT / "assets/data/categories.json").read_text(encoding="utf-8"))
    active_products = [
        item for item in catalogue
        if isinstance(item, dict) and item.get("active") is not False and item.get("id")
    ]
    products_by_id = {str(item.get("id")): item for item in active_products}
    # This function is also called by the post-thumbnail PDP recommendation
    # synchronizer, so it must independently apply the dated suppression
    # manifest before passing products to the shared public card renderer.
    apply_product_schema_identity_suppressions(products_by_id)
    active_products = list(products_by_id.values())
    categories_by_id = {
        str(item.get("id") or "").strip(): item
        for item in categories
        if isinstance(item, dict) and item.get("active") is not False and item.get("id")
    }

    def clean(value):
        return str(value or "").strip()

    def arrayish(value):
        if isinstance(value, list):
            return [clean(item) for item in value if clean(item)]
        return [item.strip() for item in re.split(r"[,;]", clean(value)) if item.strip()]

    def tokens(value):
        normalized = re.sub(
            r"[^a-z0-9\u0900-\u097f\u0980-\u09ff]+",
            " ",
            clean(value).casefold(),
        )
        return {token for token in normalized.split() if len(token) >= 3}

    def overlap(left_values, right_values):
        left = set()
        right = set()
        for value in (left_values if isinstance(left_values, list) else [left_values]):
            left.update(tokens(value))
        for value in (right_values if isinstance(right_values, list) else [right_values]):
            right.update(tokens(value))
        return len(left & right)

    def has_usable_media(item):
        if not item or re.search(r"placeholder|coming soon|image unavailable", clean(item.get("product_name")), re.I):
            return False
        folder = clean(item.get("image_folder"))
        gallery = [
            clean(value) for value in item.get("gallery", [])
            if clean(value)
        ] if isinstance(item.get("gallery"), list) else []
        primary = clean(item.get("primary_image"))
        image_url = clean(item.get("image_url"))
        if folder and (gallery or primary):
            return True
        return bool(image_url and "/assets/images/placeholder.webp" not in image_url)

    def recommendation_score(product, candidate):
        product_vehicles = [value.casefold() for value in arrayish(product.get("vehicles"))]
        candidate_vehicles = [value.casefold() for value in arrayish(candidate.get("vehicles"))]
        shared_vehicles = len(set(product_vehicles) & set(candidate_vehicles))
        shared_applications = overlap(product.get("applications"), candidate.get("applications"))
        name_overlap = overlap(
            [product.get("product_name"), product.get("subcategory_name")],
            [candidate.get("product_name"), candidate.get("subcategory_name")],
        )
        score = shared_vehicles * 40
        score += min(shared_applications, 3) * 15
        score += name_overlap * 4
        if candidate.get("subcategory_id") == product.get("subcategory_id"):
            score += 30
        if candidate.get("category_id") == product.get("category_id"):
            score += 10
        if candidate.get("brand_id") == product.get("brand_id"):
            score += 8
        if candidate.get("featured") is True:
            score += 2
        return score, shared_vehicles, shared_applications

    def recommendations(product):
        current_vehicle_set = set(arrayish(product.get("vehicles")))
        frequent_scored = []
        for index, candidate in enumerate(active_products):
            if candidate.get("id") == product.get("id") or not has_usable_media(candidate):
                continue
            candidate_vehicles = arrayish(candidate.get("vehicles"))
            if not any(vehicle in current_vehicle_set for vehicle in candidate_vehicles):
                continue
            score, shared_vehicles, shared_applications = recommendation_score(product, candidate)
            frequent_scored.append((
                candidate, index, score, shared_vehicles, shared_applications
            ))
        frequent_scored.sort(key=lambda row: (
            -row[2], -row[3], -row[4],
            clean(row[0].get("product_name")).casefold(), row[1]
        ))
        frequent = [row[0] for row in frequent_scored[:6]]
        frequent_ids = {clean(item.get("id")) for item in frequent}

        related_scored = []
        for index, candidate in enumerate(active_products):
            if (
                candidate.get("id") == product.get("id")
                or clean(candidate.get("id")) in frequent_ids
                or candidate.get("category_id") != product.get("category_id")
                or not has_usable_media(candidate)
            ):
                continue
            score, _, _ = recommendation_score(product, candidate)
            same_subcategory_first = 0 if candidate.get("subcategory_id") == product.get("subcategory_id") else 1
            related_scored.append((
                candidate, index, score, same_subcategory_first
            ))
        related_scored.sort(key=lambda row: (
            -row[2], row[3], clean(row[0].get("product_name")).casefold(), row[1]
        ))
        return frequent, [row[0] for row in related_scored[:6]]

    def replace_div_contents(source, class_token, replacement):
        opening = re.search(
            r'<div\b(?=[^>]*\bclass=["\'][^"\']*\b'
            + re.escape(class_token)
            + r'\b[^"\']*["\'])[^>]*>',
            source,
            flags=re.I | re.S,
        )
        if not opening:
            return source
        depth = 1
        tag_pattern = re.compile(r"</?div\b[^>]*>", flags=re.I | re.S)
        for tag in tag_pattern.finditer(source, opening.end()):
            if tag.group(0).lstrip().startswith("</"):
                depth -= 1
            else:
                depth += 1
            if depth == 0:
                return source[:opening.end()] + replacement + source[tag.start():]
        return source

    def sync_visible_taxonomy(page_html, lang, category, subcategory):
        category_name = clean(category.get("name"))
        category_slug = clean(category.get("slug") or category.get("id"))
        category_url = f"{BASE}/{lang}/categories/{category_slug}"
        category_row = re.compile(
            r'(<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>\s*'
            r'<strong>\s*(?:Category|श्रेणी|বিভাগ)\s*</strong>\s*<span>)(.*?)(</span>\s*</div>)',
            flags=re.I | re.S,
        )
        page_html, _ = category_row.subn(
            lambda match: match.group(1) + html_module.escape(category_name) + match.group(3),
            page_html,
            count=1,
        )

        if subcategory:
            subcategory_name = clean(subcategory.get("name"))
            subcategory_row = re.compile(
                r'(<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>\s*'
                r'<strong>\s*(?:Sub\s*Category|Subcategory|उप[-\s]?श्रेणी|उप[-\s]?विभाग|উপ[-\s]?বিভাগ|উপ[-\s]?শ্রেণি|उপबिभाग|उপश्रेणी)\s*</strong>\s*<span>)(.*?)(</span>\s*</div>)',
                flags=re.I | re.S,
            )
            page_html, _ = subcategory_row.subn(
                lambda match: match.group(1) + html_module.escape(subcategory_name) + match.group(3),
                page_html,
                count=1,
            )

        category_crumb = (
            '<li class="breadcrumb-item"><a href="'
            + html_module.escape(category_url, quote=True)
            + '">'
            + html_module.escape(category_name)
            + '</a></li>'
        )
        crumb_pattern = re.compile(
            r'(<li\b[^>]*class=["\'][^"\']*\bbreadcrumb-item\b[^"\']*["\'][^>]*>)\s*'
            r'<a\b(?=[^>]*href=["\'][^"\']*/categories/)[^>]*>.*?</a>\s*(</li>)',
            flags=re.I | re.S,
        )
        page_html, crumb_count = crumb_pattern.subn(
            lambda match: match.group(1) + category_crumb[len('<li class="breadcrumb-item">'):-5] + match.group(2),
            page_html,
            count=1,
        )
        if not crumb_count:
            brand_crumb = re.search(
                r'<li\b[^>]*class=["\'][^"\']*\bbreadcrumb-item\b[^"\']*["\'][^>]*>\s*'
                r'<a\b(?=[^>]*href=["\'][^"\']*/brands/)[^>]*>.*?</a>\s*</li>',
                page_html,
                flags=re.I | re.S,
            )
            if brand_crumb:
                page_html = page_html[:brand_crumb.start()] + category_crumb + page_html[brand_crumb.start():]
        return page_html, category_url, category_name

    changed_files = []
    for lang in ("en", "hi", "bn"):
        directory = ROOT / lang / "products"
        if not directory.is_dir():
            continue
        for path in sorted(directory.glob("*.html")):
            page_html = path.read_text(encoding="utf-8")
            original = page_html
            data_match = find_product_page_data(page_html)
            if not data_match:
                continue
            try:
                embedded = json.loads(data_match.group(1))
            except json.JSONDecodeError:
                continue
            product = products_by_id.get(clean(embedded.get("id")))
            if not product:
                continue

            category_id = clean(product.get("category_id"))
            category = categories_by_id.get(category_id)
            if not category:
                continue
            subcategory_id = clean(product.get("subcategory_id"))
            subcategory = next(
                (
                    item for item in category.get("subcategories", [])
                    if isinstance(item, dict) and clean(item.get("id")) == subcategory_id
                ),
                None,
            )
            category_name = clean(category.get("name"))
            subcategory_name = clean(subcategory.get("name")) if subcategory else clean(product.get("subcategory_name"))

            refreshed = dict(embedded)
            refreshed["category_id"] = category_id
            refreshed["category_name"] = category_name
            refreshed["category"] = category_name
            if subcategory:
                refreshed["subcategory_id"] = subcategory_id
                refreshed["subcategory_name"] = subcategory_name
                refreshed["subcategory"] = subcategory_name
            new_data = json.dumps(refreshed, ensure_ascii=False, separators=(",", ":"))
            page_html = replace_product_page_data(page_html, refreshed)

            page_html, category_url, category_name = sync_visible_taxonomy(
                page_html, lang, category, subcategory
            )

            # Rebuild every BreadcrumbList from the authoritative category assignment.
            breadcrumb_replacements = []
            block_pattern = re.compile(
                r'(<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>)(.*?)(</script>)',
                flags=re.I | re.S,
            )
            for match in block_pattern.finditer(page_html):
                try:
                    schema = json.loads(match.group(2).strip())
                except json.JSONDecodeError:
                    continue
                graph = schema.get("@graph") if isinstance(schema, dict) else None
                nodes = graph if isinstance(graph, list) else [schema]
                schema_changed = False
                for node in nodes:
                    if not isinstance(node, dict) or node.get("@type") != "BreadcrumbList":
                        continue
                    items = node.get("itemListElement")
                    if not isinstance(items, list):
                        continue
                    category_items = [
                        item for item in items
                        if isinstance(item, dict) and "/categories/" in clean(item.get("item"))
                    ]
                    if category_items:
                        first = category_items[0]
                        if first.get("name") != category_name or first.get("item") != category_url:
                            first["name"] = category_name
                            first["item"] = category_url
                            schema_changed = True
                        if len(category_items) > 1:
                            items[:] = [item for item in items if item not in category_items[1:]]
                            schema_changed = True
                    else:
                        insert_at = next(
                            (
                                index + 1 for index, item in enumerate(items)
                                if isinstance(item, dict)
                                and clean(item.get("name")).casefold() in {"products", "उत्पाद", "পণ্যসমূহ"}
                            ),
                            1 if items else 0,
                        )
                        items.insert(insert_at, {
                            "@type": "ListItem",
                            "position": insert_at + 1,
                            "name": category_name,
                            "item": category_url,
                        })
                        schema_changed = True
                    for index, item in enumerate(items, start=1):
                        if isinstance(item, dict) and item.get("position") != index:
                            item["position"] = index
                            schema_changed = True
                if schema_changed:
                    breadcrumb_replacements.append((
                        match.start(),
                        match.end(),
                        match.group(1) + "\n" + json.dumps(schema, ensure_ascii=False, indent=2) + "\n" + match.group(3),
                    ))
            for start, end, replacement in reversed(breadcrumb_replacements):
                page_html = page_html[:start] + replacement + page_html[end:]

            frequent, related = recommendations(product)
            frequent_html = "".join(product_card_html(item, lang) for item in frequent)
            related_html = "".join(product_card_html(item, lang) for item in related)
            page_html = replace_div_contents(page_html, "pdp-frequent-slider", frequent_html)
            page_html = replace_div_contents(page_html, "pdp-related-slider-main", related_html)

            if page_html != original:
                path.write_text(page_html, encoding="utf-8")
                changed_files.append(str(path.relative_to(ROOT)))

    if not changed_files:
        print("Product PDP taxonomy and recommendation markup are already synchronized.")
    else:
        print(
            "Synchronized taxonomy breadcrumbs and catalogue-based recommendations in "
            f"{len(changed_files)} product pages across en/hi/bn."
        )


def normalize_blank_part_numbers():
    
    import pathlib
    changed = []
    for lang in ("en", "hi", "bn"):
        root = ROOT / lang / "products"
        if not root.exists():
            continue
        for path in root.glob("*.html"):
            text = path.read_text(encoding="utf-8")
            original = text
            text = text.replace("Part Number: .", "Part Number: available on request.")
            text = text.replace(
                "<strong>Part Number</strong><span></span>",
                "<strong>Part Number</strong><span>Available on request</span>"
            )
            if text != original:
                path.write_text(text, encoding="utf-8")
                changed.append(str(path))
    if not changed:
        print("No blank part-number presentation fixes required.")
    else:
        print(f"Normalized {len(changed)} product pages.")


def sync_product_seo_and_schema():
    
    import html as html_module
    import json
    import pathlib
    import re
    
    root = ROOT
    catalogue = {
        str(item.get("id")): item
        for item in json.loads((root / "assets/data/catalogue-index.json").read_text(encoding="utf-8"))
        if item.get("active") is not False and item.get("id")
    }
    apply_product_schema_identity_suppressions(catalogue)
    title_vehicle_by_id = unique_vehicle_title_variants(list(catalogue.values()))
    changed = []
    
    def text(value):
        return str(value or "").strip()

    def arr(value):
        if isinstance(value, list):
            return [text(item) for item in value if text(item)]
        return [item.strip() for item in re.split(r"[,;]", text(value)) if item.strip()]

    brand_records = json.loads((root / "assets/data/brands.json").read_text(encoding="utf-8"))
    brands_by_id = {
        str(item.get("id") or "").strip().casefold(): item
        for item in brand_records
        if isinstance(item, dict) and str(item.get("id") or "").strip()
    }

    def canonical_url(lang, slug):
        return f"https://www.souviks.co.in/{lang}/products/{slug}"
    
    def image_urls(product):
        folder = str(product.get("image_folder") or product.get("id") or "").strip()
        gallery = product.get("gallery")
        if folder and isinstance(gallery, list) and gallery:
            return [
                f"https://www.souviks.co.in/assets/images/products/{folder}/{str(name).strip()}"
                for name in gallery if str(name).strip()
            ]
        image = str(product.get("image_url") or "").strip()
        return [f"https://www.souviks.co.in{image}"] if image and image.startswith("/") else []
    
    for lang in ("en", "hi", "bn"):
        for path in (root / lang / "products").glob("*.html"):
            html = path.read_text(encoding="utf-8")
            data_match = find_product_page_data(html)
            embedded = {}
            if data_match:
                try:
                    embedded = json.loads(data_match.group(1))
                except json.JSONDecodeError:
                    continue

            # Older PDP shells can retain valid visible/structured product data
            # while lacking the app's embedded data marker. Resolve those pages
            # from their canonical filename instead of silently skipping SEO sync.
            product_id = str(embedded.get("id") or "").strip()
            product = catalogue.get(product_id) if product_id else None
            if product is None:
                product = next(
                    (
                        item for item in catalogue.values()
                        if str(item.get("slug") or "").strip() == path.stem
                    ),
                    None,
                )
            if product is None:
                continue
            slug = str(product.get("slug") or embedded.get("slug") or path.stem)
            url = canonical_url(lang, slug)
    
            jsonld_blocks = re.findall(
                r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
                html,
                flags=re.I | re.S,
            )
            types = set()
            for block in jsonld_blocks:
                try:
                    obj = json.loads(block.strip())
                except json.JSONDecodeError:
                    continue
                graph = obj.get("@graph") if isinstance(obj, dict) else None
                nodes = graph if isinstance(graph, list) else [obj]
                for node in nodes:
                    node_type = node.get("@type") if isinstance(node, dict) else None
                    if isinstance(node_type, list):
                        types.update(str(v) for v in node_type)
                    elif node_type:
                        types.add(str(node_type))
    
            original = html
    
            # Keep image-related metadata synchronized with the canonical catalogue.
            gallery_urls = image_urls(product)
            primary_image_url = gallery_urls[0] if gallery_urls else ""
            if primary_image_url:
                html = re.sub(
                    r'(<meta\b[^>]*property=["\']og:image["\'][^>]*content=["\'])[^"\']*(["\'])',
                    lambda m: m.group(1) + primary_image_url + m.group(2),
                    html,
                    count=1,
                    flags=re.I,
                )
                image_alt = html_module.escape(
                    str(product.get("product_name") or product.get("name") or "Product image"),
                    quote=True,
                )
                html = re.sub(
                    r'(<meta\b[^>]*property=["\']og:image:alt["\'][^>]*content=["\'])[^"\']*(["\'])',
                    lambda m: m.group(1) + image_alt + m.group(2),
                    html,
                    count=1,
                    flags=re.I,
                )
                html = re.sub(
                    r'(<meta\b[^>]*name=["\']twitter:image["\'][^>]*content=["\'])[^"\']*(["\'])',
                    lambda m: m.group(1) + primary_image_url + m.group(2),
                    html,
                    count=1,
                    flags=re.I,
                )
                html = re.sub(
                    r'(<meta\b[^>]*name=["\']twitter:image:alt["\'][^>]*content=["\'])[^"\']*(["\'])',
                    lambda m: m.group(1) + image_alt + m.group(2),
                    html,
                    count=1,
                    flags=re.I,
                )
                html = re.sub(
                    r'(<link\b[^>]*rel=["\']preload["\'][^>]*as=["\']image["\'][^>]*href=["\'])[^"\']*(["\'])',
                    lambda m: m.group(1) + primary_image_url.replace("https://www.souviks.co.in", "") + m.group(2),
                    html,
                    count=1,
                    flags=re.I,
                )
    
            # Canonical and social URLs must match the generated language-specific PDP URL.
            html = re.sub(
                r'(<link\b[^>]*rel=["\']canonical["\'][^>]*href=["\'])[^"\']*(["\'])',
                lambda m: m.group(1) + url + m.group(2),
                html,
                count=1,
                flags=re.I,
            )
            html = re.sub(
                r'(<meta\b[^>]*property=["\']og:url["\'][^>]*content=["\'])[^"\']*(["\'])',
                lambda m: m.group(1) + url + m.group(2),
                html,
                count=1,
                flags=re.I,
            )
            html = re.sub(
                r'(<meta\b[^>]*name=["\']twitter:url["\'][^>]*content=["\'])[^"\']*(["\'])',
                lambda m: m.group(1) + url + m.group(2),
                html,
                count=1,
                flags=re.I,
            )
    
            name = text(product.get("product_name") or product.get("name"))
            part = "" if product.get("suppress_public_part_number") else text(product.get("part_number") or product.get("partNumber"))
            brand = text(product.get("brand_name") or product.get("brand"))

            # This is the final PDP synchronizer in the catalogue build. Reapply
            # the canonical title projection here as well as in the page renderer,
            # so legacy/generated shells cannot retain an obsolete title after a
            # successful catalogue rebuild. Keep the full product H1/identity
            # intact; the compact override affects document/social titles only.
            title_name = seo_product_name_for_title(text(product.get("id") or embedded.get("id")), name)
            canonical_title = build_product_page_title(
                brand,
                part,
                title_name,
                title_vehicle_by_id.get(text(product.get("id") or embedded.get("id"))),
            )
            canonical_title_text = html_module.escape(canonical_title, quote=False)
            canonical_title_attr = html_module.escape(canonical_title, quote=True)
            html = re.sub(
                r"<title>[\s\S]*?</title>",
                lambda _: f"<title>{canonical_title_text}</title>",
                html,
                count=1,
                flags=re.I,
            )
            html = re.sub(
                r"""<meta\b(?=[^>]*\bproperty=["'])og:title["'][^>]*>""",
                lambda _: f'<meta\n        property="og:title"\n        content="{canonical_title_attr}">',
                html,
                count=1,
                flags=re.I,
            )
            html = re.sub(
                r"""<meta\b(?=[^>]*\bname=["'])twitter:title["'][^>]*>""",
                lambda _: f'<meta\n        name="twitter:title"\n        content="{canonical_title_attr}">',
                html,
                count=1,
                flags=re.I,
            )

            # Keep Product structured data aligned with the full factual page copy.
            schema_description = build_product_schema_description(product)

            if "Product" not in types:
                description = schema_description
                images = image_urls(product)
    
                identifiers = []
                if not product.get("suppress_product_schema_identifiers"):
                    for value in (
                        product.get("part_number"),
                        product.get("manufacturer_part_number"),
                        *(product.get("manufacturer_part_numbers") or []),
                    ):
                        value = str(value or "").strip()
                        if value and not any(item["value"] == value for item in identifiers):
                            identifiers.append({"propertyID": "part_number", "value": value})
    
                product_schema = {
                    "@context": "https://schema.org",
                    "@type": "Product",
                    "@id": url + "#product",
                    "name": name,
                    "url": url,
                    "mainEntityOfPage": url,
                    "description": description,
                    "image": images,
                    "sku": str(product.get("id") or ""),
                    "brand": {
                        "@type": "Brand",
                        "name": str(product.get("brand_name") or product.get("brand") or ""),
                    },
                    "category": str(product.get("category_name") or product.get("category") or ""),
                }
    
                pin_dimensions = product.get("dimensions_mm")
                if (
                    isinstance(pin_dimensions, list)
                    and len(pin_dimensions) == 2
                    and all(isinstance(value, (int, float)) and not isinstance(value, bool) and value > 0 for value in pin_dimensions)
                ):
                    diameter_mm, overall_length_mm = pin_dimensions
                    product_schema["additionalProperty"] = [
                        {"@type": "PropertyValue", "name": "Diameter", "value": diameter_mm, "unitText": "mm"},
                        {"@type": "PropertyValue", "name": "Overall length", "value": overall_length_mm, "unitText": "mm"},
                        {"@type": "PropertyValue", "name": "Weight estimation status", "value": str(product.get("weight_estimation_status") or "estimated")},
                    ]
                    estimated_net_grams = product.get("calculated_weight_g")
                    if isinstance(estimated_net_grams, (int, float)) and not isinstance(estimated_net_grams, bool) and estimated_net_grams > 0:
                        product_schema["weight"] = {
                            "@type": "QuantitativeValue",
                            "value": round(float(estimated_net_grams) / 1000, 3),
                            "unitCode": "KGM",
                        }

                partial_dimension_properties = dimension_spec_properties(product)
                if partial_dimension_properties:
                    existing_properties = product_schema.get("additionalProperty")
                    if not isinstance(existing_properties, list):
                        existing_properties = []
                    product_schema["additionalProperty"] = existing_properties + partial_dimension_properties

                mpn = ""
                if not product.get("suppress_product_schema_identifiers"):
                    if product.get("manufacturer_part_number_is_composite"):
                        mpn = str(product.get("manufacturer_part_number") or "").strip()
                    else:
                        mpn = str(product.get("part_number") or product.get("partNumber") or "").strip()
                        if not mpn:
                            mpn = str(product.get("manufacturer_part_number") or "").strip()
                if mpn:
                    product_schema["mpn"] = mpn
                if identifiers:
                    product_schema["identifier"] = identifiers
    
                selling_price = product.get("selling_price")
                try:
                    numeric_price = float(selling_price)
                except (TypeError, ValueError):
                    numeric_price = None
                if numeric_price is not None and numeric_price > 0:
                    offer = {
                        "@type": "Offer",
                        "url": url,
                        "priceCurrency": "INR",
                        "price": numeric_price,
                        "seller": {
                            "@type": "Organization",
                            "name": "Souviks",
                        },
                    }
                    explicit_availability = schema_availability_url(product)
                    if explicit_availability:
                        offer["availability"] = explicit_availability
                    explicit_condition = schema_item_condition_url(product)
                    if explicit_condition:
                        offer["itemCondition"] = explicit_condition
                    product_schema["offers"] = offer
    
                schema_html = (
                    '    <script type="application/ld+json">\n'
                    + json.dumps(product_schema, ensure_ascii=False, indent=2)
                    + '\n    </script>\n\n'
                )
    
                first_ld = re.search(
                    r'\s*<script\b[^>]*type=["\']application/ld\+json["\']',
                    html,
                    flags=re.I,
                )
                if first_ld:
                    html = html[:first_ld.start()] + "\n" + schema_html + html[first_ld.start():]
                else:
                    head_close = re.search(r'</head>', html, flags=re.I)
                    if head_close:
                        html = html[:head_close.start()] + "\n" + schema_html + html[head_close.start():]
    
            # Repair an existing Product node as well as creating a missing one.
            repaired_blocks = []
            for match in re.finditer(
                r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
                html,
                flags=re.I | re.S,
            ):
                block = match.group(1)
                try:
                    obj = json.loads(block.strip())
                except json.JSONDecodeError:
                    continue
    
                graph = obj.get("@graph") if isinstance(obj, dict) else None
                nodes = graph if isinstance(graph, list) else [obj]
                updated = False
    
                for node in nodes:
                    if not isinstance(node, dict) or node.get("@type") != "Product":
                        continue
    
                    node["@id"] = url + "#product"
                    node["name"] = str(product.get("product_name") or product.get("name") or node.get("name") or "")
                    node["url"] = url
                    node["mainEntityOfPage"] = url
                    node["description"] = schema_description
                    if gallery_urls:
                        node["image"] = gallery_urls
                    node["sku"] = str(product.get("id") or node.get("sku") or "")
    
                    brand_name = str(product.get("brand_name") or product.get("brand") or "").strip()
                    if brand_name:
                        node["brand"] = {"@type": "Brand", "name": brand_name}
    
                    category_name = str(product.get("category_name") or product.get("category") or "").strip()
                    if category_name:
                        node["category"] = category_name

                    # Refresh inferred dimensions and weight on existing Product
                    # JSON-LD nodes as well as on newly created schema. Most PDPs
                    # already have a Product block, so updating only the creation
                    # path leaves these catalogue attributes out of structured data.
                    pin_dimensions = product.get("dimensions_mm")
                    if (
                        isinstance(pin_dimensions, list)
                        and len(pin_dimensions) == 2
                        and all(
                            isinstance(value, (int, float))
                            and not isinstance(value, bool)
                            and value > 0
                            for value in pin_dimensions
                        )
                    ):
                        diameter_mm, overall_length_mm = pin_dimensions
                        managed_property_names = {
                            "Diameter",
                            "Overall length",
                            "Weight estimation status",
                        }
                        existing_properties = node.get("additionalProperty")
                        if not isinstance(existing_properties, list):
                            existing_properties = []
                        properties = [
                            item
                            for item in existing_properties
                            if not (
                                isinstance(item, dict)
                                and item.get("name") in managed_property_names
                            )
                        ]
                        properties.extend(
                            [
                                {
                                    "@type": "PropertyValue",
                                    "name": "Diameter",
                                    "value": diameter_mm,
                                    "unitText": "mm",
                                },
                                {
                                    "@type": "PropertyValue",
                                    "name": "Overall length",
                                    "value": overall_length_mm,
                                    "unitText": "mm",
                                },
                                {
                                    "@type": "PropertyValue",
                                    "name": "Weight estimation status",
                                    "value": str(
                                        product.get("weight_estimation_status")
                                        or "estimated"
                                    ),
                                },
                            ]
                        )
                        node["additionalProperty"] = properties

                        estimated_net_grams = product.get("calculated_weight_g")
                        if (
                            isinstance(estimated_net_grams, (int, float))
                            and not isinstance(estimated_net_grams, bool)
                            and estimated_net_grams > 0
                        ):
                            node["weight"] = {
                                "@type": "QuantitativeValue",
                                "value": round(float(estimated_net_grams) / 1000, 3),
                                "unitCode": "KGM",
                            }

                    partial_dimension_properties = dimension_spec_properties(product)
                    if partial_dimension_properties:
                        partial_names = {item["name"] for item in partial_dimension_properties}
                        existing_properties = node.get("additionalProperty")
                        if not isinstance(existing_properties, list):
                            existing_properties = []
                        existing_properties = [
                            item for item in existing_properties
                            if not (isinstance(item, dict) and item.get("name") in partial_names)
                        ]
                        node["additionalProperty"] = existing_properties + partial_dimension_properties

                    # Refresh identifiers on legacy Product nodes too.
                    if product.get("suppress_product_schema_identifiers"):
                        node.pop("mpn", None)
                        node.pop("identifier", None)
                    else:
                        if product.get("manufacturer_part_number_is_composite"):
                            mpn = str(product.get("manufacturer_part_number") or "").strip()
                        else:
                            mpn = str(
                                product.get("part_number")
                                or product.get("partNumber")
                                or product.get("manufacturer_part_number")
                                or ""
                            ).strip()
                        if mpn:
                            node["mpn"] = re.sub(r"\s+", " ", mpn)
                        else:
                            node.pop("mpn", None)

                        identifiers = []
                        for value in (
                            product.get("part_number"),
                            product.get("manufacturer_part_number"),
                            *(product.get("manufacturer_part_numbers") or []),
                        ):
                            value = re.sub(r"\s+", " ", str(value or "").strip())
                            if value and value not in identifiers:
                                identifiers.append(value)
                        if identifiers:
                            node["identifier"] = [
                                {"propertyID": "part_number", "value": value}
                                for value in identifiers
                            ]
                        else:
                            node.pop("identifier", None)

                    offers = node.get("offers") if isinstance(node.get("offers"), dict) else {}
                    offers["@type"] = "Offer"
                    offers["url"] = url
                    offers["priceCurrency"] = "INR"
                    explicit_availability = schema_availability_url(product)
                    if explicit_availability:
                        offers["availability"] = explicit_availability
                    else:
                        # Never retain a stock claim that is not supported by
                        # the current product catalogue record.
                        offers.pop("availability", None)
                    explicit_condition = schema_item_condition_url(product)
                    if explicit_condition:
                        offers["itemCondition"] = explicit_condition
                    else:
                        offers.pop("itemCondition", None)
                    try:
                        numeric_price = float(product.get("selling_price"))
                    except (TypeError, ValueError):
                        numeric_price = None
                    if numeric_price is not None and numeric_price > 0:
                        offers["price"] = numeric_price
                        node["offers"] = offers
                    else:
                        node.pop("offers", None)
                    updated = True
    
                if updated:
                    replacement = '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>'
                    repaired_blocks.append((match.start(), match.end(), replacement))
    
            for start, end, replacement in reversed(repaired_blocks):
                html = html[:start] + replacement + html[end:]
    
            # Repair the final breadcrumb item when a legacy PDP JSON-LD
            # block already exists, then fall back to creating a new list.
            breadcrumb_repaired = []
            for match in re.finditer(
                r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
                html, flags=re.I | re.S
            ):
                block = match.group(1)
                try:
                    obj = json.loads(block.strip())
                except json.JSONDecodeError:
                    continue
                graph = obj.get("@graph") if isinstance(obj, dict) else None
                nodes = graph if isinstance(graph, list) else [obj]
                updated = False
                for node in nodes:
                    if not isinstance(node, dict) or node.get("@type") != "BreadcrumbList":
                        continue
                    items = node.get("itemListElement")
                    if isinstance(items, list) and items and isinstance(items[0], dict):
                        home_url = f"{BASE}/{lang}/"
                        if items[0].get("item") != home_url:
                            items[0]["item"] = home_url
                            updated = True
                    if isinstance(items, list) and items and isinstance(items[-1], dict):
                        if items[-1].get("item") != url:
                            items[-1]["item"] = url
                            updated = True

                    # A generated PDP must breadcrumb to its canonical brand,
                    # not the brand belonging to a copied template page.
                    brand_id = text(product.get("brand_id")).casefold()
                    brand_record = brands_by_id.get(brand_id, {})
                    brand_name = text(product.get("brand_name") or product.get("brand"))
                    brand_slug = text(brand_record.get("slug") or brand_id)
                    brand_url = f"{BASE}/{lang}/brands/{brand_slug}" if brand_slug else ""
                    if isinstance(items, list) and brand_name and brand_url:
                        for crumb in items:
                            if not isinstance(crumb, dict):
                                continue
                            crumb_url = text(crumb.get("item"))
                            if "/brands/" not in crumb_url:
                                continue
                            if crumb.get("name") != brand_name:
                                crumb["name"] = brand_name
                                updated = True
                            if crumb_url != brand_url:
                                crumb["item"] = brand_url
                                updated = True
                if updated:
                    breadcrumb_repaired.append(
                        (
                            match.start(),
                            match.end(),
                            '<script type="application/ld+json">\n'
                            + json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
                            + '\n</script>'
                        )
                    )
            for start, end, replacement in reversed(breadcrumb_repaired):
                html = html[:start] + replacement + html[end:]

            # Ensure every product PDP has a valid BreadcrumbList.
            jsonld_blocks_after = re.findall(
                r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
                html,
                flags=re.I | re.S,
            )
            has_breadcrumb = False
            for block in jsonld_blocks_after:
                try:
                    obj = json.loads(block.strip())
                except json.JSONDecodeError:
                    continue
                graph = obj.get("@graph") if isinstance(obj, dict) else None
                nodes = graph if isinstance(graph, list) else [obj]
                for node in nodes:
                    if isinstance(node, dict) and node.get("@type") == "BreadcrumbList":
                        has_breadcrumb = True
                        break
                if has_breadcrumb:
                    break
    
            if not has_breadcrumb:
                breadcrumb = {
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": f"{BASE}/{lang}/",
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": str(product.get("category_name") or product.get("category") or "Products"),
                            "item": f"https://www.souviks.co.in/{lang}/categories/{str(product.get("category_id") or "").strip()}",
                        },
                        {
                            "@type": "ListItem",
                            "position": 3,
                            "name": name,
                            "item": url,
                        },
                    ],
                }
                breadcrumb_html = (
                    '    <script type="application/ld+json">\n'
                    + json.dumps(breadcrumb, ensure_ascii=False, indent=2)
                    + '\n    </script>\n\n'
                )
                head_close = re.search(r'</head>', html, flags=re.I)
                if head_close:
                    html = html[:head_close.start()] + breadcrumb_html + html[head_close.start():]
    
            if html != original:
                path.write_text(html, encoding="utf-8")
                changed.append(str(path))
    
    if not changed:
        print("Product JSON-LD and BreadcrumbList are already complete.")
    else:
        print(f"Repaired Product JSON-LD in {len(changed)} pages.")



def normalize_internal_redirect_links():
    """Rewrite internal links that still point at exact legacy redirect sources."""
    redirect_path = ROOT / "_redirects"
    if not redirect_path.is_file():
        return 0

    redirects = {}
    for line in redirect_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        parts = stripped.split()
        if len(parts) < 2:
            continue
        source, destination = parts[:2]
        # Only normalize exact, concrete paths. Pattern redirects are runtime
        # routing rules and must not be expanded into page HTML.
        if any(token in source for token in (":splat", ":lang", ":slug", "*")):
            continue
        source_path = source
        if source.startswith(BASE):
            source_path = urlparse(source).path
        destination_path = destination
        if destination.startswith(BASE):
            destination_path = urlparse(destination).path
        if not source_path.startswith("/") or not destination_path.startswith("/"):
            continue
        redirects[source_path] = destination_path

    if not redirects:
        return 0

    # Compile the full concrete redirect map once. Recompiling and scanning
    # every page once per rule made large catalogue builds needlessly quadratic.
    rewrite_redirects = compile_exact_redirect_rewriter(redirects, BASE)
    changed = 0
    for path in ROOT.glob("**/*.html"):
        html = path.read_text(encoding="utf-8", errors="ignore")
        original = html
        # One exact-path pass preserves localized PDPs and product-image URLs.
        html = rewrite_redirects(html)
        if html != original:
            path.write_text(html, encoding="utf-8")
            changed += 1

    if changed:
        print(f"Normalized internal links away from {changed} HTML files containing exact redirect sources.")
    return changed

def sync_organization_schema():
    """Ensure Souviks Organization schema nodes expose a crawlable logo."""
    import json
    import re

    logo_url = "https://www.souviks.co.in/assets/logo/souviks-logo.png"
    changed = 0

    for path in ROOT.glob("**/*.html"):
        html = path.read_text(encoding="utf-8")
        original = html
        replacements = []

        for match in re.finditer(
            r"""<script\b[^>]*type=["']application/ld\+json["'][^>]*>(.*?)</script>""",
            html,
            flags=re.I | re.S,
        ):
            block = match.group(1)
            try:
                obj = json.loads(block.strip())
            except json.JSONDecodeError:
                continue

            graph = obj.get("@graph") if isinstance(obj, dict) else None
            nodes = graph if isinstance(graph, list) else [obj]
            updated = False

            for node in nodes:
                if not isinstance(node, dict):
                    continue
                targets = []
                node_type = node.get("@type")
                if node_type == "Organization":
                    targets.append(node)
                publisher = node.get("publisher")
                if isinstance(publisher, dict) and publisher.get("@type") == "Organization":
                    targets.append(publisher)

                # Product offers use a nested seller Organization rather than
                # a publisher field. Add the same canonical logo there too.
                offers = node.get("offers")
                offer_nodes = offers if isinstance(offers, list) else [offers]
                for offer in offer_nodes:
                    if not isinstance(offer, dict):
                        continue
                    seller = offer.get("seller")
                    if isinstance(seller, dict) and seller.get("@type") == "Organization":
                        targets.append(seller)

                for target in targets:
                    if str(target.get("name") or "").strip().casefold() != "souviks":
                        continue
                    if not target.get("logo"):
                        target["logo"] = {
                            "@type": "ImageObject",
                            "url": logo_url,
                        }
                        updated = True

            if updated:
                replacement = '<script type="application/ld+json">\n' + json.dumps(
                    obj, ensure_ascii=False, indent=2
                ) + '\n</script>'
                replacements.append((match.start(), match.end(), replacement))

        for start, end, replacement in reversed(replacements):
            html = html[:start] + replacement + html[end:]

        if html != original:
            path.write_text(html, encoding="utf-8")
            changed += 1

    print(
        "Organization schema logo synchronized in "
        f"{changed} HTML files." if changed else
        "Organization schema logos already synchronized."
    )


def sync_product_listing_meta_descriptions() -> None:
    """Use distinct, useful localized descriptions on the three catalogue landing pages."""
    import html as html_module
    import re
    descriptions = {
        "en": (
            "Shop commercial vehicle spare parts at Souviks: clutch, brake, bearing, "
            "filter and lubricant components for Tata, Ashok Leyland and Eicher vehicles across India."
        ),
        "hi": (
            "Souviks पर टाटा, अशोक लेलैंड और आइशर वाहनों के लिए क्लच, ब्रेक, बेयरिंग, "
            "फ़िल्टर और लुब्रिकेंट के स्पेयर पार्ट्स खोजें। पूरे भारत में आपूर्ति।"
        ),
        "bn": (
            "Souviks-এ টাটা, অশোক লেল্যান্ড ও আইশার গাড়ির জন্য ক্লাচ, ব্রেক, বিয়ারিং, "
            "ফিল্টার ও লুব্রিকেন্টের স্পেয়ার পার্টস খুঁজুন। সারা ভারতে সরবরাহ।"
        ),
    }
    changed = 0
    for language, description in descriptions.items():
        path = ROOT / language / "products.html"
        if not path.is_file():
            continue
        html = path.read_text(encoding="utf-8")
        original = html
        value = html_module.escape(description, quote=True)
        replacements = (
            (r"<meta\b(?=[^>]*\bname=['\"]description['\"])[^>]*>",
             f'<meta name="description" content="{value}">'),
            (r"<meta\b(?=[^>]*\bproperty=['\"]og:description['\"])[^>]*>",
             f'<meta property="og:description" content="{value}">'),
            (r"<meta\b(?=[^>]*\bname=['\"]twitter:description['\"])[^>]*>",
             f'<meta name="twitter:description" content="{value}">'),
        )
        for index, (pattern, replacement) in enumerate(replacements):
            html, count = re.subn(pattern, lambda _: replacement, html, count=1, flags=re.I)
            if count == 0 and index == 0:
                html = re.sub(r"</head>", f"    {replacement}\n</head>", html, count=1, flags=re.I)
        if html != original:
            path.write_text(html, encoding="utf-8")
            changed += 1
    print(f"Localized product-listing meta descriptions synchronized in {changed} HTML files.")
def sync_active_catalogue_counts() -> None:
    """Keep server-rendered catalogue totals aligned with the active master records."""
    import json
    import re

    catalogue_path = ROOT / "assets" / "data" / "catalogue-index.json"
    catalogue = json.loads(catalogue_path.read_text(encoding="utf-8"))
    if not isinstance(catalogue, list):
        raise ValueError("catalogue-index.json must contain an array")

    active_count = sum(
        1 for product in catalogue
        if isinstance(product, dict)
        and product.get("id")
        and product.get("active") is not False
    )
    if active_count <= 0:
        raise ValueError("Refusing to write empty active catalogue counts")

    # The count shown in a hero statistic is identified semantically by the
    # Products icon, not by replacing every matching number (which could alter
    # product IDs such as SVKS001045 or unrelated category/vehicle statistics).
    hero_open = re.compile(
        r'<div\b[^>]*class=["\'][^"\']*\bhero-stat["\'][^>]*>',
        flags=re.I,
    )
    stat_number = re.compile(
        r'(<(?:div|span)\b(?=[^>]*\bclass=["\'][^"\']*\bstat-number\b)[^>]*>\s*)'
        r'\d+(\s*</(?:div|span)\s*>)',
        flags=re.I,
    )

    product_pages = (
        "en/products.html",
        "hi/products.html",
        "bn/products.html",
    )
    collection_pages = (
        "en/brands.html", "hi/brands.html", "bn/brands.html",
        "en/categories.html", "hi/categories.html", "bn/categories.html",
        "en/vehicles.html", "hi/vehicles.html", "bn/vehicles.html",
    )
    page_counts = {}

    for relative in (*product_pages, *collection_pages):
        path = ROOT / relative
        if not path.is_file():
            raise FileNotFoundError(f"Expected generated catalogue page is missing: {relative}")

        html = path.read_text(encoding="utf-8")
        original = html

        # Update only count slots whose HTML id explicitly defines the count.
        updated_ids = {}
        for element_id in ("totalProducts", "totalResults"):
            pattern = re.compile(
                r'(<(?P<tag>[a-z][\w:-]*)\b(?=[^>]*\bid=["\']'
                + re.escape(element_id)
                + r'["\'])[^>]*>\s*)'
                r'\d+'
                r'(\s*</(?P=tag)\s*>)',
                flags=re.I,
            )
            html, replacements = pattern.subn(
                lambda match: f"{match.group(1)}{active_count}{match.group(3)}",
                html,
                count=1,
            )
            updated_ids[element_id] = replacements

        if relative in product_pages:
            if updated_ids != {"totalProducts": 1, "totalResults": 1}:
                raise ValueError(
                    f"{relative}: expected exactly one totalProducts and totalResults count slot; "
                    f"found {updated_ids}"
                )

            # Match the Products icon and its stat-number within the same hero-stat
        # element. Never scan through the remainder of the document: that could
        # accidentally make a later statistic (such as Vehicles) look like Products.
        product_stat = re.compile(
            r'(<div\b[^>]*class=["\'][^"\']*\bhero-stat["\'][^>]*>\s*'
            r'<img\b(?=[^>]*\bsrc=["\'][^"\']*/products\.svg(?:[?#][^"\']*)?["\'])[^>]*>\s*'
            r'<div\b[^>]*>\s*<(?:div|span)\b(?=[^>]*\bclass=["\'][^"\']*\bstat-number\b)[^>]*>\s*)'
            r'\d+'
            r'(\s*</(?:div|span)\s*>)',
            flags=re.I | re.S,
        )
        html, product_stat_updates = product_stat.subn(
            lambda match: f"{match.group(1)}{active_count}{match.group(2)}",
            html,
            count=1,
        )
        if product_stat_updates != 1:
            raise ValueError(f"{relative}: could not find the Products hero-stat count to synchronize")

        if html != original:
            path.write_text(html, encoding="utf-8")
        page_counts[relative] = active_count

    print(
        f"Synchronized active catalogue count ({active_count}) across "
        f"{len(page_counts)} generated catalogue pages."
    )



def sync_catalogue_summary_counts() -> None:
    """Reconcile public summary counts from the active catalogue and entity directories."""
    import json
    import re

    data_dir = ROOT / "assets" / "data"
    catalogue = json.loads((data_dir / "catalogue-index.json").read_text(encoding="utf-8"))
    brands_path = data_dir / "brands.json"
    categories_path = data_dir / "categories.json"
    brands = json.loads(brands_path.read_text(encoding="utf-8"))
    categories = json.loads(categories_path.read_text(encoding="utf-8"))

    active_products = [
        p for p in catalogue
        if isinstance(p, dict) and p.get("id") and p.get("active") is not False
    ]
    product_count = len(active_products)
    active_brands = [
        b for b in brands
        if isinstance(b, dict) and b.get("active") is not False and str(b.get("slug") or "").strip()
    ]
    brand_count = len(active_brands)
    if product_count <= 0 or brand_count <= 0:
        raise ValueError("Refusing to publish empty product or brand summary counts")

    counts_by_category = {}
    for product in active_products:
        category_id = str(product.get("category_id") or "").strip()
        if category_id:
            counts_by_category[category_id] = counts_by_category.get(category_id, 0) + 1

    count_before_parts = re.compile(
        r"(?<![\w])\d[\d,]*\+?(?=\s+(?:active\s+)?"
        r"(?:commercial-vehicle\s+)?(?:spare\s+)?(?:parts|products)\b)",
        flags=re.I,
    )
    changed_files = 0

    for lang in ("en", "hi", "bn"):
        home = ROOT / lang / "index.html"
        if not home.is_file():
            continue
        html = home.read_text(encoding="utf-8")
        original = html
        for icon_name, count in (("products.svg", product_count), ("brands.svg", brand_count)):
            pattern = re.compile(
                r'(<div\b[^>]*class="[^"]*\bhome-trust-item\b[^"]*"[^>]*>'
                r'(?:(?!</div>).)*?<img\b(?=[^>]*src="[^"]*/'
                + re.escape(icon_name)
                + r'(?:[?#][^"]*)?")[^>]*>(?:(?!</div>).)*?<strong>)[^<]*(</strong>)',
                flags=re.I | re.S,
            )
            html, replacements = pattern.subn(
                lambda m: m.group(1) + f"{count}+" + m.group(2), html, count=1
            )
            if replacements != 1:
                raise ValueError(f"{home.relative_to(ROOT)}: could not uniquely locate {icon_name} summary")
        if html != original:
            home.write_text(html, encoding="utf-8")
            changed_files += 1

    for lang in ("en", "hi", "bn"):
        about = ROOT / lang / "about.html"
        if not about.is_file():
            continue
        html = about.read_text(encoding="utf-8")
        original = html
        html = count_before_parts.sub(lambda _: str(product_count), html)
        html = re.sub(
            r"(?<![\w])\d[\d,]*\+?(?=\s+brands?\b)",
            str(brand_count),
            html,
            flags=re.I,
        )
        if html != original:
            about.write_text(html, encoding="utf-8")
            changed_files += 1

    categories_changed = False
    for category in categories:
        if not isinstance(category, dict):
            continue
        category_id = str(category.get("id") or "").strip()
        if not category_id:
            continue
        category_count = counts_by_category.get(category_id, 0)
        for field in ("description", "short_description"):
            value = category.get(field)
            if isinstance(value, str):
                updated = count_before_parts.sub(lambda _: str(category_count), value)
                if updated != value:
                    category[field] = updated
                    categories_changed = True

        slug = str(category.get("slug") or category_id).strip()
        for lang in ("en", "hi", "bn"):
            page = ROOT / lang / "categories" / f"{slug}.html"
            if not page.is_file():
                continue
            html = page.read_text(encoding="utf-8")
            original = html
            html = count_before_parts.sub(lambda _: str(category_count), html)
            if html != original:
                page.write_text(html, encoding="utf-8")
                changed_files += 1

    if categories_changed:
        categories_path.write_text(
            json.dumps(categories, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        changed_files += 1

    print(
        f"Catalogue summary counts synchronized: {product_count} active products, "
        f"{brand_count} active brands, {len(counts_by_category)} categories with active products; "
        f"{changed_files} files updated."
    )


def main() -> None:
    # Temporary checkpoint for the PDP identified by the latest release gate.
    # This pinpoints which transformation drops the embedded data assignment.
    debug_pdp = ROOT / "en/products/ai-425-combination-switch-tata-1109.html"

    def checkpoint(stage: str) -> None:
        if not debug_pdp.is_file():
            print(f"[PDP checkpoint] {stage}: target page missing")
            return
        page = debug_pdp.read_text(encoding="utf-8", errors="ignore")
        marker_present = "SOUVIKS_PRODUCT_PAGE_DATA" in page
        data_match = find_product_page_data(page)
        print(
            f"[PDP checkpoint] {stage}: bytes={len(page)} "
            f"marker={marker_present} parsed_assignment={data_match is not None}"
        )
        if not marker_present or data_match is None:
            raise SystemExit(f"PDP data was lost after build stage: {stage}")

    sync_product_listing_meta_descriptions()
    checkpoint("sync_product_listing_meta_descriptions")
    print("[catalogue build] before initial catalogue reconciliation", flush=True)
    reconcile_catalogue_projections()
    print("[catalogue build] after initial catalogue reconciliation", flush=True)
    checkpoint("initial reconcile_catalogue_projections")
    sync_active_catalogue_counts()
    checkpoint("sync_active_catalogue_counts")
    sync_catalogue_summary_counts()
    checkpoint("sync_catalogue_summary_counts")
    sync_static_product_images()
    checkpoint("sync_static_product_images")
    sync_static_product_taxonomy_and_recommendations()
    checkpoint("sync_static_product_taxonomy_and_recommendations")
    normalize_blank_part_numbers()
    checkpoint("normalize_blank_part_numbers")
    sync_product_seo_and_schema()
    checkpoint("sync_product_seo_and_schema")
    normalize_internal_redirect_links()
    checkpoint("normalize_internal_redirect_links")
    sync_organization_schema()
    checkpoint("sync_organization_schema")
    runpy.run_path(str(ROOT / "scripts/catalogue/normalize_page_config.py"), run_name="__main__")
    checkpoint("normalize_page_config")
    runpy.run_path(str(ROOT / "scripts/catalogue/sync_rfq_module.py"), run_name="__main__")
    checkpoint("sync_rfq_module")
    # Reconcile PDPs after the HTML synchronizers have finished.
    reconcile_catalogue_projections()
    checkpoint("final reconcile_catalogue_projections")
    runpy.run_path(
        str(ROOT / "scripts/catalogue/sync_product_route_projections.py"),
        run_name="__main__",
    )
    checkpoint("sync_product_route_projections")
    # Product detail actions are a projection of the final embedded PDP identity.
    # Run this after route projection so cart and enquiry references cannot lag
    # behind owner-approved part-number overlays or final page regeneration.
    runpy.run_path(
        str(ROOT / "scripts/catalogue/sync_product_actions.py"),
        run_name="__main__",
    )
    checkpoint("sync_product_actions")
    runpy.run_path(str(ROOT / "scripts/catalogue/validate.py"), run_name="__main__")


if __name__ == "__main__":
    main()

# Rebuild catalogue projections when new product images land on main.
