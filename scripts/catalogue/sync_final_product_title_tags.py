#!/usr/bin/env python3
"""Synchronize final localized PDP identity, application and metadata projections."""

from __future__ import annotations

import html
import json
import re
import runpy
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from application_display import empty_application_fallback, public_applications
from product_identity_suppressions import apply_product_schema_identity_suppressions
from product_page_data import find_product_page_data, replace_product_page_data
from build import suppress_public_part_number_markup
from product_seo import (
    build_product_meta_description,
    build_product_schema_description,
    schema_availability_url,
    sync_product_offer_facts_markup,
    sync_product_page_identity_markup,
    sync_product_page_vehicle_summary_markup,
)
from product_title import (
    build_product_page_title,
    seo_product_name_for_title,
    unique_vehicle_title_variants,
)

TATA_PART_NUMBER = re.compile(r"^tata-genuine-(\d{12})-", re.IGNORECASE)
TITLE_TAG = re.compile(r"<title\b[^>]*>[\s\S]*?</title>", re.IGNORECASE)
SOCIAL_TAGS = (
    (
        re.compile(r"""<meta\b(?=[^>]*\bproperty=["']og:title["'])[^>]*>""", re.IGNORECASE),
        "og:title",
    ),
    (
        re.compile(r"""<meta\b(?=[^>]*\bname=["']twitter:title["'])[^>]*>""", re.IGNORECASE),
        "twitter:title",
    ),
)
DESCRIPTION_TAGS = (
    (
        re.compile(r"""<meta\b(?=[^>]*\bname=["']description["'])[^>]*>""", re.IGNORECASE),
        "name",
        "description",
    ),
    (
        re.compile(r"""<meta\b(?=[^>]*\bproperty=["']og:description["'])[^>]*>""", re.IGNORECASE),
        "property",
        "og:description",
    ),
    (
        re.compile(r"""<meta\b(?=[^>]*\bname=["']twitter:description["'])[^>]*>""", re.IGNORECASE),
        "name",
        "twitter:description",
    ),
)
JSON_LD_TAG = re.compile(
    r'(<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>)(.*?)(</script>)',
    re.IGNORECASE | re.DOTALL,
)

APPLICATION_LABELS = {
    "en": (("Applications",), ("Applications",)),
    # Accept reviewed legacy label variants in existing localized PDP shells.
    "hi": (("अनुप्रयोग", "एप्लिकेशन", "उपयोग"), ("अनुप्रयोग", "एप्लिकेशन", "उपयोग")),
    "bn": (("প্রয়োগ", "অ্যাপ্লিকেশন", "ব্যবহার"), ("প্রয়োগ", "অ্যাপ্লিকেশন", "ব্যবহার")),
}
VEHICLE_LABELS = {
    "en": (("Compatible Vehicles",), "Confirm vehicle application"),
    "hi": (("संगत वाहन", "उपयुक्त वाहन", "वाहन अनुप्रयोग"), "वाहन अनुप्रयोग की पुष्टि करें"),
    "bn": (("সামঞ্জস্যপূর্ণ গাড়ি", "সামঞ্জস্যপূর্ণ যানবাহন", "উপযুক্ত যানবাহন"), "গাড়ির প্রয়োগ নিশ্চিত করুন"),
}
DESCRIPTION_LABELS = {
    "en": "Description",
    "hi": "विवरण",
    "bn": "বিবরণ",
}
PART_NUMBER_LABELS = {
    "en": ("Part Number",),
    "hi": ("भाग संख्या", "पार्ट नंबर", "पार्ट न॰"),
    "bn": ("পার্ট নম্বর", "পার্ট নং"),
}
VEHICLE_EMPTY_COPY = {
    "en": "Confirm vehicle application before ordering.",
    "hi": "ऑर्डर करने से पहले वाहन अनुप्रयोग की पुष्टि करें।",
    "bn": "অর্ডার করার আগে গাড়ির প্রয়োগ নিশ্চিত করুন।",
}


def strip_pdp_inquiry_field_names(source: str) -> str:
    """Make PDP enquiry forms POST-only and remove native field serialization."""
    aside_pattern = re.compile(
        r"""(<aside\b[^>]*>)([\s\S]*?)(</aside\s*>)""",
        flags=re.I,
    )

    def clean_aside(match: re.Match[str]) -> str:
        opening, body, closing = match.groups()
        if not re.search(
            r"""\bclass\s*=\s*(?:"[^"]*\bpdp-inquiry\b[^"]*"|'[^']*\bpdp-inquiry\b[^']*')""",
            opening,
            flags=re.I,
        ):
            return match.group(0)

        def clean_control(control_match: re.Match[str]) -> str:
            return re.sub(
                r"""\s+name\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)""",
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
                r"""\s*/?>$""",
                lambda close: ' method="post"' + close.group(0),
                form_opening,
                count=1,
            )

        body = re.sub(r"""<form\b[^>]*>""", force_post, body, count=1, flags=re.I)
        body = re.sub(
            r"""<(?:input|textarea|select)\b[^>]*>""",
            clean_control,
            body,
            flags=re.I,
        )
        return opening + body + closing

    return aside_pattern.sub(clean_aside, source)


def update_row(
    page: str,
    labels: tuple[str, ...],
    value: str,
    page_path: Path,
    required: bool = False,
) -> str:
    label_pattern = "|".join(re.escape(label) for label in labels)
    pattern = re.compile(
        r"""(<div\b[^>]*class=["'][^"']*\bpdp-row\b[^"']*["'][^>]*>\s*<strong>\s*(?:"""
        + label_pattern
        + r""")\s*</strong>\s*<span>)(.*?)(</span>)""",
        re.IGNORECASE | re.DOTALL,
    )
    updated, count = pattern.subn(
        lambda match: match.group(1) + html.escape(value, quote=False) + match.group(3),
        page,
        count=1,
    )
    if count > 1 or (required and count != 1):
        raise SystemExit(
            f"Expected one PDP row ({labels[0]}) in {page_path.relative_to(ROOT)}; found {count}."
        )
    return updated if count else page

def update_description_card(page: str, label: str, description: str) -> str:
    pattern = re.compile(
        r'(<div\s+class=["\'][^"\']*\bpdp-description-card\b[^"\']*["\']>'
        r'\s*<h3>\s*' + re.escape(label) + r'\s*</h3>\s*<p>)(.*?)(</p>)',
        re.IGNORECASE | re.DOTALL,
    )
    return pattern.sub(
        lambda match: match.group(1) + html.escape(description, quote=False) + match.group(3),
        page,
        count=1,
    )


def update_application_list(page: str, labels: tuple[str, ...], applications: list[str], language: str) -> str:
    items = "".join(
        f"<li>{html.escape(item, quote=False)}</li>" for item in applications
    ) or f"<li>{html.escape(empty_application_fallback(language), quote=False)}</li>"
    label_pattern = "|".join(re.escape(label) for label in labels)
    pattern = re.compile(
        r'(<div\s+class=["\'][^"\']*\bpdp-description-card\b[^"\']*["\']>'
        r'\s*<h3>\s*(?:' + label_pattern + r')\s*</h3>\s*<ul>)(.*?)(</ul>)',
        re.IGNORECASE | re.DOTALL,
    )
    return pattern.sub(lambda match: match.group(1) + items + match.group(3), page, count=1)


def update_vehicle_grid(page: str, vehicles: list[str], language: str) -> str:
    if vehicles:
        markup = "".join(
            '<span class="pdp-vehicle-button" data-vehicle-name="'
            + html.escape(vehicle, quote=True)
            + '">'
            + html.escape(vehicle, quote=False)
            + "</span>"
            for vehicle in vehicles
        )
    else:
        markup = (
            '<span class="pdp-vehicle-empty">'
            + html.escape(VEHICLE_EMPTY_COPY.get(language, VEHICLE_EMPTY_COPY["en"]), quote=False)
            + "</span>"
        )
    pattern = re.compile(
        r'(<div\b[^>]*class=["\'][^"\']*\bpdp-vehicle-grid\b[^"\']*["\'][^>]*>)'
        r'.*?(</div>\s*</section>)',
        re.IGNORECASE | re.DOTALL,
    )
    return pattern.sub(lambda match: match.group(1) + markup + match.group(2), page, count=1)


def update_product_json_ld(page: str, product: dict, description: str) -> str:
    """Synchronize Product JSON-LD with the public catalogue identity.

    The catalogue part_number is the public product identifier. Manufacturer
    part numbers and OEM cross-references are separate fields and must not
    overwrite Product.mpn. Reviewed suppression records remove identifiers
    entirely until the current product code is verified.
    """
    if product.get("manufacturer_part_number_is_composite"):
        schema_mpn = str(product.get("manufacturer_part_number") or "").strip()
    else:
        schema_mpn = str(
            product.get("part_number")
            or product.get("partNumber")
            or product.get("manufacturer_part_number")
            or ""
        ).strip()
    suppress_identifiers = bool(product.get("suppress_product_schema_identifiers"))
    identifier_values = []
    if not suppress_identifiers:
        for value in (
            product.get("part_number"),
            product.get("manufacturer_part_number"),
            *(product.get("manufacturer_part_numbers") or []),
        ):
            normalized = re.sub(r"\s+", " ", str(value or "").strip())
            if normalized and normalized not in identifier_values:
                identifier_values.append(normalized)
    product_id = str(product.get("id") or "").strip()
    product_name = str(product.get("product_name") or product.get("name") or "").strip()
    brand_name = str(product.get("brand_name") or product.get("brand") or "").strip()
    category_name = str(product.get("category_name") or product.get("category") or "").strip()

    def replace_block(match: re.Match[str]) -> str:
        try:
            payload = json.loads(match.group(2).strip())
        except json.JSONDecodeError:
            return match.group(0)

        changed = False

        def visit(node) -> None:
            nonlocal changed
            if isinstance(node, dict):
                node_type = node.get("@type")
                if node_type == "Product" or (
                    isinstance(node_type, list) and "Product" in node_type
                ):
                    node["description"] = description
                    if product_id:
                        node["sku"] = product_id
                    if product_name:
                        node["name"] = product_name
                    if brand_name:
                        node["brand"] = {"@type": "Brand", "name": brand_name}
                    if category_name:
                        node["category"] = category_name

                    if suppress_identifiers:
                        node.pop("mpn", None)
                        node.pop("identifier", None)
                    else:
                        if schema_mpn:
                            node["mpn"] = schema_mpn
                        else:
                            node.pop("mpn", None)
                        if identifier_values:
                            node["identifier"] = [
                                {"propertyID": "part_number", "value": value}
                                for value in identifier_values
                            ]
                        else:
                            node.pop("identifier", None)
                    changed = True

                for value in node.values():
                    visit(value)
            elif isinstance(node, list):
                for value in node:
                    visit(value)

        visit(payload)
        if not changed:
            return match.group(0)
        return (
            match.group(1)
            + "\n"
            + json.dumps(payload, ensure_ascii=False, indent=2)
            + "\n"
            + match.group(3)
        )

    return JSON_LD_TAG.sub(replace_block, page)


def main() -> None:
    # Re-run the narrow, source-backed correction after every workbook import.
    # The correction is idempotent and refuses unexpected product identities.
    runpy.run_path(
        str(ROOT / "scripts" / "catalogue" / "apply_def_product_accuracy_correction.py"),
        run_name="__main__",
    )

    catalogue_path = ROOT / "assets" / "data" / "catalogue-index.json"
    catalogue = json.loads(catalogue_path.read_text(encoding="utf-8"))
    active = [
        item for item in catalogue
        if isinstance(item, dict)
        and item.get("active") is not False
        and str(item.get("id") or "").strip()
    ]
    by_id = {str(item["id"]).strip(): item for item in active}
    # Reapply the dated, evidence-guarded suppression manifest after source
    # imports. The raw JSON catalogue intentionally retains internal references.
    apply_product_schema_identity_suppressions(by_id)
    active = list(by_id.values())
    by_slug = {
        str(item.get("slug") or "").strip(): item
        for item in active
        if str(item.get("slug") or "").strip()
    }
    vehicle_titles = unique_vehicle_title_variants(active)

    changed_pages = 0
    for language in ("en", "hi", "bn"):
        directory = ROOT / language / "products"
        if not directory.is_dir():
            continue

        for page_path in directory.glob("*.html"):
            page = page_path.read_text(encoding="utf-8")
            embedded = {}
            embedded_match = find_product_page_data(page)
            if embedded_match:
                try:
                    embedded = json.loads(embedded_match.group(1))
                except json.JSONDecodeError as exc:
                    raise SystemExit(
                        f"Invalid embedded product data in {page_path.relative_to(ROOT)}: {exc}"
                    ) from exc

            identifier = str(embedded.get("id") or "").strip()
            product = by_id.get(identifier) if identifier else None
            if product is None:
                product = by_slug.get(page_path.stem)
            if product is None:
                continue

            identifier = str(product.get("id") or "").strip()
            raw_vehicles = product.get("vehicles") or []
            if identifier == "SVKS000981" and any(
                str(vehicle).strip().casefold() == "universal"
                for vehicle in raw_vehicles
            ):
                raise SystemExit(
                    "SVKS000981 canonical master still contains Universal vehicle fitment."
                )

            applications = public_applications(product.get("applications"))
            vehicles = [
                str(value).strip()
                for value in raw_vehicles
                if str(value).strip() and str(value).strip().casefold() != "universal"
            ]
            if identifier == "SVKS000981":
                required_applications = {
                    "Diesel Exhaust Fluid (DEF)",
                    "Selective Catalytic Reduction (SCR) exhaust-aftertreatment system",
                }
                if not required_applications.issubset(set(applications)):
                    raise SystemExit(
                        "SVKS000981 canonical applications are missing the reviewed DEF/SCR scope."
                    )

            brand = str(product.get("brand_name") or product.get("brand") or "").strip()
            name = str(product.get("product_name") or product.get("name") or "").strip()
            part_number = ""
            if not product.get("suppress_public_part_number"):
                slug = str(product.get("slug") or "").strip()
                part_match = TATA_PART_NUMBER.match(slug)
                part_number = (
                    part_match.group(1)
                    if part_match
                    else str(product.get("part_number") or product.get("partNumber") or "").strip()
                )

            title = build_product_page_title(
                brand,
                part_number,
                seo_product_name_for_title(identifier, name),
                vehicle_titles.get(identifier),
            )
            description = build_product_meta_description(
                {**product, "applications": applications, "vehicles": vehicles},
                language=language,
            )
            schema_description = build_product_schema_description(
                {**product, "applications": applications, "vehicles": vehicles}
            )
            if identifier == "SVKS000981" and "universal" in description.casefold():
                raise SystemExit("SVKS000981 final meta description still claims Universal fitment.")

            title_text = html.escape(title, quote=False)
            title_attr = html.escape(title, quote=True)
            description_attr = html.escape(description, quote=True)
            original = page

            title_matches = list(TITLE_TAG.finditer(page))
            if len(title_matches) != 1:
                raise SystemExit(
                    f"Expected one document title in {page_path.relative_to(ROOT)}; found {len(title_matches)}."
                )
            page = TITLE_TAG.sub(
                lambda _: f"<title>{title_text}</title>",
                page,
                count=1,
            )

            for pattern, label in SOCIAL_TAGS:
                matches = list(pattern.finditer(page))
                if len(matches) > 1:
                    raise SystemExit(
                        f"Expected at most one {label} tag in {page_path.relative_to(ROOT)}; found {len(matches)}."
                    )
                if matches:
                    attribute = "property" if label == "og:title" else "name"
                    replacement = (
                        f'<meta\n        {attribute}="{label}"\n'
                        f'        content="{title_attr}">'
                    )
                    page = pattern.sub(lambda _, value=replacement: value, page, count=1)

            if embedded_match:
                suppress_public = bool(product.get("suppress_public_part_number"))
                suppress_schema_ids = bool(product.get("suppress_product_schema_identifiers"))
                embedded["brand_id"] = str(product.get("brand_id") or "")
                embedded["brand_name"] = brand
                embedded["brand"] = brand
                embedded["product_name"] = name
                embedded["name"] = name
                embedded["part_number"] = part_number
                embedded["partNumber"] = part_number
                embedded["manufacturer_part_number"] = (
                    ""
                    if suppress_schema_ids
                    else str(product.get("manufacturer_part_number") or "")
                )
                embedded["manufacturer_part_numbers"] = (
                    []
                    if suppress_schema_ids
                    else list(product.get("manufacturer_part_numbers") or [])
                )
                embedded["manufacturer_part_number_is_composite"] = bool(
                    product.get("manufacturer_part_number_is_composite")
                )
                embedded["suppress_public_part_number"] = suppress_public
                embedded["suppress_product_schema_identifiers"] = suppress_schema_ids
                embedded["description"] = str(product.get("description") or "")
                embedded["applications"] = applications
                embedded["vehicles"] = vehicles
                embedded["seo"] = dict(embedded.get("seo") or {})
                embedded["seo"]["title"] = title
                embedded["seo"]["description"] = description
                page = replace_product_page_data(page, embedded)

            description_patterns = (
                (
                    re.compile(r"""<meta\b(?=[^>]*\bname=["']description["'])[^>]*>""", re.IGNORECASE),
                    "name",
                    "description",
                    True,
                ),
                (
                    re.compile(r"""<meta\b(?=[^>]*\bproperty=["']og:description["'])[^>]*>""", re.IGNORECASE),
                    "property",
                    "og:description",
                    False,
                ),
                (
                    re.compile(r"""<meta\b(?=[^>]*\bname=["']twitter:description["'])[^>]*>""", re.IGNORECASE),
                    "name",
                    "twitter:description",
                    False,
                ),
            )
            for pattern, attribute, label, required in description_patterns:
                matches = list(pattern.finditer(page))
                if len(matches) > 1 or (required and len(matches) != 1):
                    raise SystemExit(
                        f"Expected one {label} tag in {page_path.relative_to(ROOT)}; found {len(matches)}."
                    )
                if matches:
                    replacement = (
                        f'<meta\n        {attribute}="{label}"\n'
                        f'        content="{description_attr}">'
                    )
                    page = pattern.sub(lambda _, value=replacement: value, page, count=1)

            application_labels, vehicle_fallback = (
                APPLICATION_LABELS.get(language, APPLICATION_LABELS["en"]),
                VEHICLE_LABELS.get(language, VEHICLE_LABELS["en"])[1],
            )
            application_summary = ", ".join(applications[:2]) if applications else empty_application_fallback(language)
            page = update_row(
                page,
                application_labels[0],
                application_summary,
                page_path,
                required=identifier == "SVKS000981",
            )
            page = update_row(
                page,
                VEHICLE_LABELS.get(language, VEHICLE_LABELS["en"])[0],
                ", ".join(vehicles) if vehicles else vehicle_fallback,
                page_path,
                required=identifier == "SVKS000981",
            )
            page = update_description_card(
                page,
                DESCRIPTION_LABELS.get(language, DESCRIPTION_LABELS["en"]),
                str(product.get("description") or ""),
            )
            page = update_application_list(
                page,
                application_labels[1],
                applications,
                language,
            )
            page = update_vehicle_grid(page, vehicles, language)
            page = update_row(
                page,
                PART_NUMBER_LABELS.get(language, PART_NUMBER_LABELS["en"]),
                part_number or "Available on request",
                page_path,
            )
            page = sync_product_page_identity_markup(page, product)
            page = sync_product_page_vehicle_summary_markup(page, vehicles, language)
            page = sync_product_offer_facts_markup(page, product, language)
            page = update_product_json_ld(page, product, schema_description)
            if product.get("suppress_public_part_number"):
                page = suppress_public_part_number_markup(page)
            page = strip_pdp_inquiry_field_names(page)

            # Fail closed if a legacy shell still exposes enquiry fields to
            # native GET serialization after the final localized PDP pass.
            inquiry_asides = re.findall(
                r"""<aside\b[^>]*class=["'][^"']*\bpdp-inquiry\b[^"']*["'][^>]*>[\s\S]*?</aside\s*>""",
                page,
                flags=re.I,
            )
            for inquiry in inquiry_asides:
                if re.search(
                    r"""<(?:input|textarea|select)\b[^>]*\bname\s*=""",
                    inquiry,
                    flags=re.I,
                ):
                    raise SystemExit(
                        f"Unsafe named inquiry field remains in {page_path.relative_to(ROOT)}."
                    )
                if re.search(
                    r"""<form\b(?![^>]*\bmethod=["']post["'])[^>]*>""",
                    inquiry,
                    flags=re.I,
                ):
                    raise SystemExit(
                        f"Non-POST inquiry form remains in {page_path.relative_to(ROOT)}."
                    )

            if identifier == "SVKS000981" and language == "en":
                print(f"DEF 20L meta-description verified: {description}")
                print(f"DEF 20L title verified by final projection: {title}")
                print("DEF 20L canonical applications: " + ", ".join(applications))
                print("DEF 20L compatible vehicles: " + (", ".join(vehicles) or "Confirm vehicle application"))

            if page != original:
                page_path.write_text(page, encoding="utf-8")
                changed_pages += 1

    print(f"Canonical product title and description projection synchronized across {changed_pages} localized PDPs.")


if __name__ == "__main__":
    main()
