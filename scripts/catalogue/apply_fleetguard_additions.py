#!/usr/bin/env python3
"""Idempotently import the scoped Fleetguard additions manifest into the catalogue master.

The compressed manifest is stored as ordered base64 text shards so GitHub Actions
can reconstruct the exact source JSON without relying on Git LFS or generated files.
"""
from __future__ import annotations

import base64
import gzip
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets/data/catalogue-index.json"
CATEGORIES_PATH = ROOT / "assets/data/categories.json"
BRANDS_PATH = ROOT / "assets/data/brands.json"
PAYLOAD_DIR = ROOT / ".github/fleetguard-payload-2026-12-20"
EXPECTED_COUNT = 147
EXPECTED_GST_RATE = 18
EXPECTED_DISCOUNT = 5


def read_manifest():
    parts = sorted(PAYLOAD_DIR.glob("part-*.b64"))
    if len(parts) != 24:
        raise SystemExit(
            f"Fleetguard payload must have exactly 24 base64 shards; found {len(parts)}."
        )
    encoded = "".join(path.read_text(encoding="ascii").strip() for path in parts)
    try:
        compressed = base64.b64decode(encoded, validate=True)
        manifest = json.loads(gzip.decompress(compressed).decode("utf-8"))
    except Exception as exc:
        raise SystemExit(f"Fleetguard payload is not a valid gzip JSON manifest: {exc}")
    records = manifest.get("records") if isinstance(manifest, dict) else None
    if (
        manifest.get("schema_version") != 1
        or manifest.get("record_count") != EXPECTED_COUNT
        or not isinstance(records, list)
        or len(records) != EXPECTED_COUNT
    ):
        raise SystemExit("Fleetguard additions manifest has an unsupported schema or record count.")
    # Load the additional, newly discovered PR #285 records. The original
    # 147-record compressed import remains unchanged and idempotent.
    extra_path = ROOT / "assets/data/fleetguard-pr285-additions-2026-12-21.json"
    try:
        extra_manifest = json.loads(extra_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid PR #285 Fleetguard additions manifest: {exc}")
    extra_records = extra_manifest.get("records") if isinstance(extra_manifest, dict) else None
    if (
        not isinstance(extra_manifest, dict)
        or extra_manifest.get("schema_version") != 1
        or not isinstance(extra_records, list)
        or len(extra_records) != extra_manifest.get("record_count")
    ):
        raise SystemExit("PR #285 Fleetguard additions schema or record count is invalid.")
    records = list(records) + extra_records
    manifest = dict(manifest)
    manifest["record_count"] = len(records)
    return manifest, records


def validate_record(record, seen_ids):
    product_id = str(record.get("id") or "").strip()
    part_number = str(record.get("part_number") or "").strip()
    if not product_id or product_id in seen_ids:
        raise SystemExit(f"Fleetguard additions contain a blank or duplicate SKU: {product_id!r}")
    seen_ids.add(product_id)
    if record.get("brand_id") != "fleetguard" or not part_number:
        raise SystemExit(f"{product_id}: Fleetguard brand or product part number is missing.")
    if record.get("active") is not True or record.get("featured") is not False:
        raise SystemExit(f"{product_id}: new Fleetguard records must be active and not featured.")
    if any(record.get(field) != "In Stock" for field in ("availability", "availability_status", "stock_status")):
        raise SystemExit(f"{product_id}: stock state must match the owner's In Stock instruction.")
    if record.get("gst_rate_percent") != EXPECTED_GST_RATE:
        raise SystemExit(f"{product_id}: GST rate is not 18%.")
    if (
        record.get("gst_cgst_rate_percent") != 9
        or record.get("gst_sgst_rate_percent") != 9
        or record.get("gst_igst_rate_percent") != 18
    ):
        raise SystemExit(f"{product_id}: GST component rates are inconsistent with 18%.")
    if record.get("discount_percent") != EXPECTED_DISCOUNT:
        raise SystemExit(f"{product_id}: website discount is not 5%.")
    # The source register used a shared flat image directory for most SKUs.
    # The current main branch now stores all 232 galleries in canonical per-SKU
    # folders, so normalize every incoming record to the exact local paths.
    record["image_folder"] = product_id
    record["image"] = "1.webp"
    record["primary_image"] = "1.webp"
    record["image_url"] = f"/assets/images/products/{product_id}/1.webp"
    record["gallery"] = ["1.webp", "2.webp", "3.webp", "4.webp"]
    record["gallery_dimensions"] = {}
    if record.get("base_mrp_2024") is None:
        if record.get("mrp") is not None or record.get("selling_price") is not None:
            raise SystemExit(f"{product_id}: an unpriced item must remain on Request a Part.")
    else:
        expected_mrp = round(float(record["base_mrp_2024"]) * 1.20, 2)
        expected_selling = round(expected_mrp * 0.95, 2)
        if abs(float(record.get("mrp") or 0) - expected_mrp) > 0.01:
            raise SystemExit(f"{product_id}: MRP does not follow the 20% uplift.")
        if abs(float(record.get("selling_price") or 0) - expected_selling) > 0.01:
            raise SystemExit(f"{product_id}: selling price does not follow the 5% discount.")
    hsn = str(record.get("hsn_code") or "").strip()
    status = str(record.get("hsn_classification_status") or "")
    if hsn and (len(hsn) != 8 or not hsn.isdigit()):
        raise SystemExit(f"{product_id}: HSN must be an eight-digit code or blank.")
    if not hsn and status != "review_required":
        raise SystemExit(f"{product_id}: blank HSN must remain review_required.")
    if hsn and status not in {"classified", "provisional", "review_required"}:
        raise SystemExit(f"{product_id}: unsupported HSN classification status.")
    if status == "classified" and (
        record.get("hsn_confidence") != "high" or hsn != "84839000"
    ):
        raise SystemExit(f"{product_id}: no unsupported HSN approval is allowed.")
    gallery = record.get("gallery")
    folder = str(record.get("image_folder") or product_id)
    if not isinstance(gallery, list) or len(gallery) != 4 or folder != product_id:
        raise SystemExit(f"{product_id}: an exact four-view SKU gallery is required.")
    image_dir = ROOT / "assets/images/products" / folder
    for filename in gallery:
        image = image_dir / str(filename)
        try:
            with image.open("rb") as stream:
                header = stream.read(12)
        except OSError as exc:
            raise SystemExit(f"{product_id}: missing gallery image {filename}: {exc}")
        if len(header) < 12 or header[:4] != b"RIFF" or header[8:12] != b"WEBP":
            raise SystemExit(f"{product_id}: gallery image is not a readable WebP: {filename}")
    if not str(record.get("category_id") or "").strip() or not str(record.get("subcategory_id") or "").strip():
        raise SystemExit(f"{product_id}: category/subcategory mapping is missing.")


def main():
    manifest, records = read_manifest()
    hsn_override_path = ROOT / "assets/data/fleetguard-hsn-accountant-mappings-2026-12-21.json"
    try:
        hsn_override_data = json.loads(hsn_override_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid Fleetguard accountant HSN mapping file: {exc}")
    hsn_override_records = hsn_override_data.get("records") if isinstance(hsn_override_data, dict) else None
    if (
        not isinstance(hsn_override_data, dict)
        or hsn_override_data.get("schema_version") != 1
        or not isinstance(hsn_override_records, list)
        or len(hsn_override_records) != hsn_override_data.get("record_count")
    ):
        raise SystemExit("Fleetguard accountant HSN mapping schema or record count is invalid.")
    hsn_overrides_by_id = {}
    for override in hsn_override_records:
        product_id = str(override.get("id") or "").strip()
        code = str(override.get("hsn_code") or "").strip()
        if (
            not product_id or product_id in hsn_overrides_by_id
            or len(code) != 8 or not code.isdigit()
            or not str(override.get("part_number") or "").strip()
            or not str(override.get("product_name") or "").strip()
            or override.get("hsn_classification_status") not in {"classified", "review_required"}
            or not str(override.get("hsn_basis") or "").strip()
        ):
            raise SystemExit(f"Invalid or duplicate Fleetguard HSN mapping for {product_id!r}.")
        hsn_overrides_by_id[product_id] = override

    catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    categories = json.loads(CATEGORIES_PATH.read_text(encoding="utf-8"))
    brands = json.loads(BRANDS_PATH.read_text(encoding="utf-8"))
    if not isinstance(catalogue, list) or not isinstance(categories, list) or not isinstance(brands, list):
        raise SystemExit("Catalogue, category and brand masters must be arrays.")

    catalogue_by_id = {
        str(product.get("id") or "").strip(): product
        for product in catalogue if isinstance(product, dict) and product.get("id")
    }
    categories_by_id = {
        str(category.get("id") or "").strip(): category
        for category in categories if isinstance(category, dict) and category.get("id")
    }
    seen_ids = set()
    applied_hsn_override_ids = set()
    inserted = 0
    updated = 0
    changed_categories = False
    for source in records:
        if not isinstance(source, dict):
            raise SystemExit("Every Fleetguard additions record must be an object.")
        validate_record(source, seen_ids)
        product_id = str(source["id"]).strip()
        hsn_override = hsn_overrides_by_id.get(product_id)
        if hsn_override is not None:
            if str(source.get("part_number") or "").strip() != str(hsn_override.get("part_number") or "").strip():
                raise SystemExit(f"{product_id}: Fleetguard accountant HSN mapping part number does not match the source SKU.")
            for field in (
                "hsn_code", "hsn_description", "hsn_confidence",
                "hsn_classification_status", "hsn_basis", "hsn_review_note",
                "hsn_reference_date", "hsn_research_source",
            ):
                source[field] = hsn_override.get(field, "")
            applied_hsn_override_ids.add(product_id)
        category_id = str(source.get("category_id") or "").strip()
        category = categories_by_id.get(category_id)
        if category is None:
            raise SystemExit(f"{product_id}: unknown category {category_id!r}.")
        subcategories = category.get("subcategories")
        if not isinstance(subcategories, list):
            raise SystemExit(f"{category_id}: category subcategories must be an array.")
        subcategory_id = str(source.get("subcategory_id") or "").strip()
        subcategory_name = str(source.get("subcategory_name") or source.get("subcategory") or "").strip()
        if not any(
            isinstance(item, dict) and str(item.get("id") or "").strip() == subcategory_id
            for item in subcategories
        ):
            subcategories.append({"id": subcategory_id, "name": subcategory_name})
            changed_categories = True

        current = catalogue_by_id.get(product_id)
        if current is None:
            catalogue.append(dict(source))
            catalogue_by_id[product_id] = catalogue[-1]
            inserted += 1
        else:
            if (
                str(current.get("brand_id") or "").strip() != "fleetguard"
                or str(current.get("part_number") or "").strip() != str(source.get("part_number") or "").strip()
            ):
                raise SystemExit(f"{product_id}: source SKU collides with an unrelated catalogue record.")
            # Manifest-owned fields are deterministic and repeatable; later
            # human-reviewed fields outside this manifest remain untouched.
            current.update(source)
            updated += 1

    if inserted or updated:
        CATALOGUE_PATH.write_text(
        json.dumps(catalogue, ensure_ascii=False, indent=2) + chr(10),
            encoding="utf-8",
        )
    # Rebuild category and Fleetguard-brand membership projections from the
    # active catalogue. This keeps filters, category pages and brand pages
    # aligned with the records imported above.
    active_products = [p for p in catalogue if isinstance(p, dict) and p.get("id") and p.get("active") is not False]
    affected_category_ids = {str(p.get("category_id") or "").strip() for p in records}
    products_by_category = {}
    for product in active_products:
        products_by_category.setdefault(str(product.get("category_id") or "").strip(), []).append(product)
    for category in categories:
        category_id = str(category.get("id") or "").strip()
        if not category_id or category_id not in affected_category_ids:
            continue
        members = products_by_category.get(category_id, [])
        product_ids = sorted(str(p.get("id")) for p in members)
        brand_names = {}
        for product in members:
            brand_id = str(product.get("brand_id") or "").strip()
            if brand_id:
                brand_names[brand_id] = str(product.get("brand_name") or product.get("brand") or brand_id).strip()
        desired_brands = [{"id": bid, "name": brand_names[bid]} for bid in sorted(brand_names)]
        vehicles = sorted({str(v).strip() for p in members for v in (p.get("vehicles") or []) if str(v).strip()})
        featured_ids = sorted(str(p.get("id")) for p in members if p.get("featured") is True)
        category["products"] = product_ids
        category["product_count"] = len(product_ids)
        category["brands"] = desired_brands
        category["vehicles"] = vehicles
        category["featured_products"] = featured_ids
        changed_categories = True

    fleetguard_brand = next((b for b in brands if isinstance(b, dict) and str(b.get("id") or "").strip() == "fleetguard"), None)
    if fleetguard_brand is None:
        raise SystemExit("Fleetguard brand record is missing from brands.json.")
    fleetguard_products = [p for p in active_products if str(p.get("brand_id") or "").strip().casefold() == "fleetguard"]
    fleetguard_ids = sorted(str(p.get("id")) for p in fleetguard_products)
    fleetguard_categories = sorted({str(p.get("category_id") or "").strip() for p in fleetguard_products if str(p.get("category_id") or "").strip()})
    fleetguard_subcategories = sorted({str(p.get("subcategory_id") or "").strip() for p in fleetguard_products if str(p.get("subcategory_id") or "").strip()})
    fleetguard_vehicles = sorted({str(v).strip() for p in fleetguard_products for v in (p.get("vehicles") or []) if str(v).strip()})
    fleetguard_brand["products"] = fleetguard_ids
    fleetguard_brand["product_count"] = len(fleetguard_ids)
    fleetguard_brand["categories"] = fleetguard_categories
    fleetguard_brand["subcategories"] = fleetguard_subcategories
    fleetguard_brand["vehicles"] = fleetguard_vehicles
    category_names = {str(c.get("id") or ""): str(c.get("name") or c.get("id") or "") for c in categories if isinstance(c, dict)}
    category_label = ", ".join(category_names.get(cid, cid) for cid in fleetguard_categories)
    fleetguard_brand["description"] = (
        f"Souviks currently lists {len(fleetguard_ids)} active Fleetguard products across {category_label}. "
        "Use the Fleetguard part number and exact engine/application details to confirm fitment. "
        "Newly added unpriced items are routed through Request a Part."
    )
    fleetguard_brand["short_description"] = f"Fleetguard commercial-vehicle parts across {category_label}."
    if isinstance(fleetguard_brand.get("seo"), dict):
        fleetguard_brand["seo"]["description"] = fleetguard_brand["description"]

    if inserted or updated:
        CATALOGUE_PATH.write_text(
            json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    if changed_categories:
        CATEGORIES_PATH.write_text(
            json.dumps(categories, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    BRANDS_PATH.write_text(
        json.dumps(brands, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    missing_hsn_override_ids = sorted(set(hsn_overrides_by_id) - applied_hsn_override_ids)
    if missing_hsn_override_ids:
        raise SystemExit(f"Fleetguard accountant HSN mappings do not match imported SKUs: {missing_hsn_override_ids}")

    approved_records = []
    gst_source_references = [
        "https://taxinformation.cbic.gov.in/view-pdf/1010436/ENG/Notifications",
        "https://courier.cbic.gov.in/ECCS/advisory/2025/NOTIFICATION%20NO.%209_2025-INTEGRATED%20TAX%20%28RATE%29%20-1759486719.pdf",
    ]
    for product in records:
        product_id = str(product.get("id") or "").strip()
        approved_records.append({
            "id": product_id,
            "hsn_code": str(product.get("hsn_code") or "").strip(),
            "gst_rate_candidate": {
                "total_rate_percent": 18,
                "cgst_rate_percent": 9,
                "sgst_rate_percent": 9,
                "igst_rate_percent": 18,
                "status": "candidate_for_accountant_review",
                "effective_from": "2025-09-22",
                "cgst_notification": "Notification No. 9/2025-Central Tax (Rate), G.S.R. 641(E), 17 September 2025",
                "igst_notification": "Notification No. 9/2025-Integrated Tax (Rate), 17 September 2025",
                "source_references": gst_source_references,
                "last_checked_on": "2026-12-21",
                "review_note": (
                    "18% GST rate confirmed accountant-validated by Souviks on 2026-12-21. "
                    "This approval applies to the GST rate only; HSN classification is a separate control."
                ),
                "accountant_approval_required": False,
                "invoice_ready": True,
                "accountant_approval_status": "approved",
            },
        })

    # Persist the accountant-approved GST candidate to the canonical catalogue
    # as well as the approval manifest. Otherwise a later catalogue import can
    # restore a pending candidate on the master while products.json is approved.
    if len(approved_records) != len(records):
        raise SystemExit("Fleetguard accountant GST approval coverage differs from the import record set.")
    for approved in approved_records:
        product_id = str(approved.get("id") or "").strip()
        product = catalogue_by_id.get(product_id)
        candidate = approved.get("gst_rate_candidate")
        if (
            product is None
            or str(product.get("brand_id") or "").strip().casefold() != "fleetguard"
            or not isinstance(candidate, dict)
            or str(product.get("hsn_code") or "").strip() != str(approved.get("hsn_code") or "").strip()
        ):
            raise SystemExit(f"Fleetguard approved GST record does not match canonical SKU {product_id!r}.")
        product["gst_rate_candidate"] = dict(candidate)
        product["gst_rate_effective_from"] = candidate["effective_from"]
        product["gst_rate_source_reference"] = "; ".join(candidate["source_references"])
        product["gst_rate_basis"] = (
            "Catalogue-wide standard GST rate per Souviks' explicit instruction: "
            "18% total; 9% CGST + 9% SGST for intra-State supply, or 18% IGST for inter-State supply."
        )

    CATALOGUE_PATH.write_text(
        json.dumps(catalogue, ensure_ascii=False, indent=2) + chr(10),
        encoding="utf-8",
    )
    approved_gst_path = ROOT / "assets/data/fleetguard-accountant-approved-gst-2026-12-21.json"
    approved_gst_path.write_text(
        json.dumps({
            "schema_version": 1,
            "approved_on": "2026-12-21",
            "approval_source": "Souviks confirmed on 2026-12-21 that all in-scope Fleetguard GST rates were validated by the accountant.",
            "scope": "All 212 in-scope existing and newly added Fleetguard catalogue SKUs in PR #285; 18% GST (9% CGST + 9% SGST / 18% IGST).",
            "limitation": "This approval covers GST rates only. HSN classification remains separately controlled; the four 84213920 drain-valve mappings remain review_required.",
            "record_count": len(approved_records),
            "records": approved_records,
        }, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"Fleetguard import applied: {inserted} inserted, {updated} already present/updated, "
        f"{len(records)} source records, {len(seen_ids)} unique SKUs; "
        f"{len(approved_records)} accountant-approved GST candidates written; "
        f"{len(applied_hsn_override_ids)} accountant HSN mappings applied."
    )


if __name__ == "__main__":
    main()
