#!/usr/bin/env python3
"""Idempotently import the image-backed Fleetguard additions manifest into the catalogue master.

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
PAYLOAD_DIR = ROOT / ".github/fleetguard-payload-2026-12-21"
EXPECTED_COUNT = 222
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
    catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    categories = json.loads(CATEGORIES_PATH.read_text(encoding="utf-8"))
    if not isinstance(catalogue, list) or not isinstance(categories, list):
        raise SystemExit("Catalogue master and category master must be arrays.")

    catalogue_by_id = {
        str(product.get("id") or "").strip(): product
        for product in catalogue if isinstance(product, dict) and product.get("id")
    }
    categories_by_id = {
        str(category.get("id") or "").strip(): category
        for category in categories if isinstance(category, dict) and category.get("id")
    }
    seen_ids = set()
    inserted = 0
    updated = 0
    changed_categories = False
    for source in records:
        if not isinstance(source, dict):
            raise SystemExit("Every Fleetguard additions record must be an object.")
        category_id = str(source.get("category_id") or "").strip()
        category = categories_by_id.get(category_id)
        if category is None:
            raise SystemExit(f"{source.get('id')}: unknown category {category_id!r}.")
        subcategory_id = str(source.get("subcategory_id") or "").strip()
        subcategories = category.get("subcategories")
        if not isinstance(subcategories, list):
            raise SystemExit(f"{category_id}: category subcategories must be an array.")
        subcategory = next(
            (
                item for item in subcategories
                if isinstance(item, dict) and str(item.get("id") or "").strip() == subcategory_id
            ),
            None,
        )
        canonical_subcategory_name = (
            str(subcategory.get("name") or "").strip()
            if subcategory else str(source.get("subcategory_name") or source.get("subcategory") or "").strip()
        )
        if not subcategory and canonical_subcategory_name:
            subcategories.append({"id": subcategory_id, "name": canonical_subcategory_name})
            categories_by_id[category_id] = category
            changed_categories = True
        source["category_name"] = str(category.get("name") or "").strip()
        source["category"] = source["category_name"]
        source["subcategory_name"] = canonical_subcategory_name
        source["subcategory"] = canonical_subcategory_name
        validate_record(source, seen_ids)
        product_id = str(source["id"]).strip()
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
            json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    if changed_categories:
        CATEGORIES_PATH.write_text(
            json.dumps(categories, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    pending_records = []
    for product in records:
        product_id = str(product.get("id") or "").strip()
        hsn_code = str(product.get("hsn_code") or "").strip()
        pending_records.append({
            "id": product_id,
            "hsn_code": hsn_code,
            "gst_rate_candidate": {
                "total_rate_percent": 18,
                "cgst_rate_percent": 9,
                "sgst_rate_percent": 9,
                "igst_rate_percent": 18,
                "status": "candidate_for_accountant_review",
                "effective_from": "2025-09-22",
                "cgst_notification": "Notification No. 9/2025-Central Tax (Rate), G.S.R. 641(E), 17 September 2025",
                "igst_notification": "Notification No. 9/2025-Integrated Tax (Rate), 17 September 2025",
                "source_references": [
                    "https://taxinformation.cbic.gov.in/view-pdf/1010436/ENG/Notifications",
                    "https://courier.cbic.gov.in/ECCS/advisory/2025/NOTIFICATION%20NO.%209_2025-INTEGRATED%20TAX%20%28RATE%29%20-1759486719.pdf",
                ],
                "last_checked_on": "2026-12-20",
                "review_note": (
                    "18% default GST rate recorded per Souviks instruction. This Fleetguard SKU "
                    "is outside the 27 November 2026 accountant-approved catalogue scope. "
                    "The rate is not invoice-ready until specifically approved; HSN classification "
                    "and supplier-declared HSN evidence remain separate controls."
                ),
                "accountant_approval_required": True,
                "invoice_ready": False,
                "accountant_approval_status": "pending",
            },
        })
    pending_gst_path = ROOT / "assets/data/fleetguard-pending-gst-2026-12-21.json"
    pending_gst_path.write_text(
        json.dumps({
            "schema_version": 1,
            "generated_on": "2026-12-21",
            "source_manifest": ".github/fleetguard-payload-2026-12-21/",
            "record_count": len(pending_records),
            "note": "All 222 image-backed Fleetguard additions remain pending accountant GST approval. Listing rate is 18%; do not mark invoice-ready.",
            "records": pending_records,
        }, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"Fleetguard import applied: {inserted} inserted, {updated} already present/updated, "
        f"{len(records)} source records, {len(seen_ids)} unique SKUs; "
        f"{len(pending_records)} pending GST candidates written."
    )


if __name__ == "__main__":
    main()
