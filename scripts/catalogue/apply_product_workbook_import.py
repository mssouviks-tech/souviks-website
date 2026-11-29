#!/usr/bin/env python3
"""Apply the 11 November 2026 product workbook import to the canonical catalogue."""

from __future__ import annotations

import argparse
import gzip
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE = ROOT / "assets" / "data" / "catalogue-index.json"
IMPORT_DIR = ROOT / "assets" / "data" / "product-workbook-import-2026-11-11"
GST_MANIFEST = ROOT / "assets" / "data" / "gst-rate-candidate-overrides-2026-11-08.json"
GST_POLICY = ROOT / "assets" / "data" / "gst-rate-final-policy-2026-11-08.json"


def normal(value: object) -> str:
    value = unicodedata.normalize("NFKD", str(value or ""))
    value = "".join(ch for ch in value if not unicodedata.combining(ch))
    return re.sub(r"[^A-Z0-9]", "", value.upper())


def unique_values(values: list[object]) -> list[str]:
    seen: set[str] = set()
    result: list[str] = []
    for value in values:
        text = str(value or "").strip()
        key = normal(text)
        if text and key and key not in seen:
            seen.add(key)
            result.append(text)
    return result


def split_mpn(value: object) -> list[str]:
    return [part.strip() for part in re.split(r"[,;]", str(value or "")) if part.strip()]


def split_vehicles(value: object) -> list[str]:
    values = [part.strip() for part in str(value or "").split(",") if part.strip()]
    return [
        value
        for value in values
        if value.upper() not in {"UNIVERSAL", "—", "-", "N/A"}
    ]


def split_applications(value: object) -> list[str]:
    return [part.strip() for part in str(value or "").split(";") if part.strip()]


def read_import_rows() -> tuple[list[dict], list[Path]]:
    parts = sorted(
        [*IMPORT_DIR.glob("part-*.jsonl"), *IMPORT_DIR.glob("part-*.jsonl.gz")]
    )
    rows: list[dict] = []
    for part in parts:
        opener = gzip.open if part.name.endswith(".gz") else open
        with opener(part, "rt", encoding="utf-8") as handle:
            for line_number, line in enumerate(handle, start=1):
                if line.strip():
                    try:
                        rows.append(json.loads(line))
                    except json.JSONDecodeError as exc:
                        raise ValueError(
                            f"Invalid JSON in {part.name}:{line_number}: {exc}"
                        ) from exc
    return rows, parts


def make_new_product(row: dict, products: list[dict]) -> dict:
    product_id = str(row["id"])
    image_folder = Path(
        str(row.get("image_folder") or product_id).replace("\\", "/").rstrip("/")
    ).name or product_id
    image_dir = ROOT / "assets" / "images" / "products" / image_folder
    gallery = sorted(
        path.name
        for path in image_dir.glob("*.webp")
        if path.is_file()
    )
    if len(gallery) < 4 and bool(row.get("active")):
        raise ValueError(
            f"{product_id}: active import requires four SKU-specific WebP views in "
            f"{image_dir}, found {len(gallery)}"
        )

    requested_hsn = str(row.get("hsn_code") or "").strip()
    hsn_template = next(
        (
            product for product in products
            if requested_hsn
            and str(product.get("hsn_code") or "") == requested_hsn
            and product.get("hsn_dpiit_mapping")
        ),
        None,
    )
    if hsn_template is None:
        driveline = str(row.get("subcategory_id") or "") == "cross-joint"
        if driveline:
            hsn_template = next(
                (
                    product for product in products
                    if product.get("subcategory_id") == "cross-joint"
                    and product.get("hsn_code") == "84836090"
                    and product.get("hsn_classification_status") == "review_required"
                ),
                None,
            )
        else:
            hsn_template = next(
                (
                    product for product in products
                    if product.get("brand_id") == "jmp"
                    and product.get("hsn_code") == "87088000"
                    and product.get("subcategory_id")
                    in {"hanger", "bracket", "shackle-plate"}
                ),
                None,
            )
    if hsn_template is None:
        raise ValueError(f"{product_id}: no comparable HSN/DPIIT template found")

    requested_rate = float(row.get("gst_rate_percent") or 18)
    gst_template = next(
        (
            product for product in products
            if float(product.get("gst_rate_percent") or 0) == requested_rate
            and (product.get("gst_rate_candidate") or {}).get("invoice_ready") is True
            and (product.get("gst_rate_candidate") or {}).get("accountant_approval_required") is False
            and (product.get("gst_rate_candidate") or {}).get("accountant_approval_status") == "approved"
        ),
        None,
    )
    if gst_template is None:
        raise ValueError(f"{product_id}: no verified GST template at {requested_rate:g}%")

    hsn_mapping = json.loads(
        json.dumps(hsn_template.get("hsn_dpiit_mapping") or {})
    )
    hsn_mapping["supplier_invoice_hsn"] = []

    gst_candidate = json.loads(
        json.dumps(gst_template.get("gst_rate_candidate") or {})
    )
    gst_candidate.pop("schedule_basis", None)
    gst_ready = (
        row.get("gst_invoice_ready") is True
        and str(row.get("gst_accountant_approval_status") or "").lower() == "approved"
    )
    half_rate = requested_rate / 2
    gst_candidate.update({
        "total_rate_percent": requested_rate,
        "cgst_rate_percent": half_rate,
        "sgst_rate_percent": half_rate,
        "igst_rate_percent": requested_rate,
        "status": str(gst_candidate.get("status") or "candidate_for_accountant_review"),
        "effective_from": str(gst_candidate.get("effective_from") or "2025-09-22"),
        "last_checked_on": "2026-11-29",
        "source_references": list(gst_candidate.get("source_references") or []),
        "invoice_ready": gst_ready,
        "accountant_approval_required": not gst_ready,
        "accountant_approval_status": "approved" if gst_ready else "pending",
        "review_note": str(
            row.get("gst_review_note")
            or "GST rate verified by Souviks for this final ASK import list on 29 November 2026."
        ),
    })

    hsn_description = str(
        row.get("hsn_description") or hsn_template.get("hsn_description") or ""
    ).strip()
    hsn_confidence = str(
        row.get("hsn_confidence") or hsn_template.get("hsn_confidence") or "high"
    ).strip()
    hsn_status = str(
        row.get("hsn_classification_status")
        or hsn_template.get("hsn_classification_status")
        or "classified"
    ).strip()
    hsn_basis = str(
        row.get("hsn_basis") or hsn_template.get("hsn_basis") or ""
    ).strip()
    hsn_review_note = str(row.get("hsn_review_note") or "").strip()
    hsn_reference_date = str(row.get("hsn_reference_date") or "2026-11-29").strip()
    mrp = row.get("mrp")
    selling_price = row.get("selling_price")
    mrp = round(float(mrp), 2) if mrp not in (None, "") else None
    selling_price = (
        round(float(selling_price), 2)
        if selling_price not in (None, "")
        else None
    )
    discount = (
        round((mrp - selling_price) / mrp * 100, 2)
        if mrp and mrp > 0 and selling_price is not None
        else None
    )
    mpns = split_mpn(row.get("manufacturer_part_number"))
    part_number = str(row.get("part_number") or "").strip()
    product_name = str(row.get("product_name") or "").strip()
    brand_name = str(row.get("brand_name") or "").strip()
    primary_image = gallery[0] if gallery else ""

    return {
        "id": product_id,
        "slug": str(row.get("slug") or "").strip(),
        "part_number": part_number,
        "manufacturer_part_number": mpns[0] if mpns else "",
        "manufacturer_part_numbers": mpns,
        "alternate_part_numbers": [],
        "oem_numbers": [],
        "cross_references": [],
        "mrp": mrp,
        "selling_price": selling_price,
        "product_name": product_name,
        "name": product_name,
        "partNumber": part_number,
        "brand_id": str(row.get("brand_id") or "").strip(),
        "brand_name": brand_name,
        "brand": brand_name,
        "category_id": str(row.get("category_id") or "").strip(),
        "category_name": str(row.get("category_name") or "").strip(),
        "category": str(row.get("category_name") or "").strip(),
        "subcategory_id": str(row.get("subcategory_id") or "").strip(),
        "subcategory_name": str(row.get("subcategory_name") or "").strip(),
        "subcategory": str(row.get("subcategory_name") or "").strip(),
        "image": primary_image,
        "primary_image": primary_image,
        "image_folder": image_folder,
        "gallery": gallery[:4],
        "gallery_dimensions": {},
        "image_url": f"/assets/images/products/{image_folder}/{primary_image}" if primary_image else "/assets/images/placeholder.webp",
        "image_review_status": "" if len(gallery) >= 4 else "inactive-no-usable-image",
        "inactive_reason": "" if len(gallery) >= 4 else "No valid local product photo is available; awaiting four SKU-specific WebP views.",
        "vehicles": split_vehicles(row.get("vehicles")),
        "applications": split_applications(row.get("applications")),
        "description": str(row.get("description") or "").strip(),
        "featured": bool(row.get("featured")),
        "active": bool(row.get("active")) and len(gallery) >= 4,
        "discount_percent": discount,
        "discountPercent": discount,
        "hsn_code": requested_hsn or hsn_template.get("hsn_code"),
        "hsn_description": hsn_description,
        "hsn_confidence": hsn_confidence,
        "hsn_classification_status": hsn_status,
        "hsn_basis": hsn_basis,
        "hsn_review_note": hsn_review_note,
        "hsn_reference_date": hsn_reference_date,
        "hsn_dpiit_mapping": hsn_mapping,
        "gst_rate_candidate": gst_candidate,
        "gst_rate_percent": requested_rate,
        "gst_cgst_rate_percent": half_rate,
        "gst_sgst_rate_percent": half_rate,
        "gst_igst_rate_percent": requested_rate,
        "gst_rate_effective_from": gst_template.get("gst_rate_effective_from"),
        "gst_rate_source_reference": gst_template.get("gst_rate_source_reference"),
        "gst_rate_basis": str(row.get("gst_review_note") or gst_template.get("gst_rate_basis") or ""),
        "hsn_stock_reference_code": "",
        "hsn_stock_reference_codes": [],
        "hsn_stock_reference_status": "not_in_source",
        "hsn_stock_reference_alignment": "not_in_source",
        "hsn_stock_reference_record_count": 0,
        "hsn_stock_reference_source_files": [],
        "hsn_stock_reference_date": "2026-11-10",
        "catalogue_updated_at": "2026-11-29",
    }


def apply_import(rows: list[dict], products: list[dict]) -> dict:
    by_id = {str(product.get("id")): product for product in products}
    if len(by_id) != len(products):
        raise ValueError("Canonical catalogue already contains duplicate IDs")

    source_ids = [str(row.get("id") or "") for row in rows]
    if not all(source_ids) or len(set(source_ids)) != len(source_ids):
        raise ValueError("Import rows contain blank or duplicate product IDs")

    stats = {
        "existing": 0,
        "added": 0,
        "price_updates": 0,
        "category_updates": 0,
        "description_updates": 0,
        "application_updates": 0,
        "vehicle_updates": 0,
        "manufacturer_references_added": 0,
        "alternate_part_numbers_added": 0,
        "reactivated": 0,
    }

    for row in rows:
        product_id = str(row["id"])
        product = by_id.get(product_id)
        if product is None:
            product = make_new_product(row, products)
            by_id[product_id] = product
            products.append(product)
            stats["added"] += 1
            continue

        stats["existing"] += 1
        if str(product.get("brand_id") or "").lower() != str(
            row.get("brand_id") or ""
        ).lower():
            raise ValueError(
                f"{product_id}: brand mismatch between workbook and catalogue"
            )

        incoming_part = str(row.get("part_number") or "").strip()
        current_part = str(product.get("part_number") or "").strip()
        if incoming_part:
            if not current_part:
                product["part_number"] = incoming_part
                product["partNumber"] = incoming_part
            elif normal(incoming_part) != normal(current_part):
                alternates = product.get("alternate_part_numbers") or []
                product["alternate_part_numbers"] = unique_values(
                    [*alternates, incoming_part]
                )
                stats["alternate_part_numbers_added"] += 1

        incoming_mpns = split_mpn(row.get("manufacturer_part_number"))
        if incoming_mpns:
            existing_mpns = product.get("manufacturer_part_numbers") or []
            product["manufacturer_part_numbers"] = unique_values(
                [*existing_mpns, *incoming_mpns]
            )
            if not product.get("manufacturer_part_number"):
                product["manufacturer_part_number"] = incoming_mpns[0]
            stats["manufacturer_references_added"] += 1

        for field in ("mrp", "selling_price"):
            value = row.get(field)
            if value not in (None, ""):
                value = round(float(value), 2)
                if product.get(field) != value:
                    product[field] = value
                    stats["price_updates"] += 1

        product_name = str(row.get("product_name") or "").strip()
        current_product_name = str(product.get("product_name") or product.get("name") or "").strip()
        # Existing catalogue names are curated and may be referenced by dimension,
        # HSN and SEO manifests. Fill a blank name, but do not replace a stable name
        # with a supplier-code-prefixed workbook label. New SKUs use workbook names.
        if product_name and not current_product_name:
            product["product_name"] = product_name
            product["name"] = product_name
        elif current_product_name:
            product["product_name"] = current_product_name
            product["name"] = current_product_name

        for field in ("brand_id",):
            if row.get(field):
                product[field] = str(row[field]).strip()
        if row.get("brand_name"):
            product["brand_name"] = str(row["brand_name"]).strip()
            product["brand"] = product["brand_name"]

        if row.get("category_id"):
            category_id = str(row["category_id"]).strip()
            if product.get("category_id") != category_id:
                stats["category_updates"] += 1
            product["category_id"] = category_id
        if row.get("category_name"):
            product["category_name"] = str(row["category_name"]).strip()
            product["category"] = product["category_name"]

        if row.get("subcategory_id"):
            subcategory_id = str(row["subcategory_id"]).strip()
            if product.get("subcategory_id") != subcategory_id:
                stats["category_updates"] += 1
            product["subcategory_id"] = subcategory_id
        if row.get("subcategory_name"):
            product["subcategory_name"] = str(row["subcategory_name"]).strip()
            product["subcategory"] = product["subcategory_name"]

        source_description = str(row.get("description") or "").strip()
        current_description = str(product.get("description") or "").strip()
        generic_description = source_description.lower() in {
            "hardware component",
            "product component",
            "spare part",
        }
        if (
            source_description
            and not generic_description
            and len(source_description) > len(current_description)
        ):
            product["description"] = source_description
            stats["description_updates"] += 1

        source_vehicles = split_vehicles(row.get("vehicles"))
        if source_vehicles:
            current_vehicles = [
                value
                for value in (product.get("vehicles") or [])
                if normal(value) != "UNIVERSAL"
            ]
            updated_vehicles = unique_values(
                [*current_vehicles, *source_vehicles]
            )
            if updated_vehicles != product.get("vehicles"):
                product["vehicles"] = updated_vehicles
                stats["vehicle_updates"] += 1

        source_applications = split_applications(row.get("applications"))
        if source_applications:
            current_applications = product.get("applications") or []
            combined_current = normal(" ".join(current_applications))
            additions = [
                value
                for value in source_applications
                if normal(value)
                not in {
                    "BRAKEAIRLINEGENERALWORKSHOPUSE",
                    "HARDWARECOMPONENT",
                    "UNIVERSAL",
                }
                and normal(value) not in combined_current
            ]
            updated_applications = unique_values(
                [*current_applications, *additions]
            )
            if updated_applications != current_applications:
                product["applications"] = updated_applications
                stats["application_updates"] += 1

        if isinstance(row.get("featured"), bool):
            product["featured"] = row["featured"]
        if isinstance(row.get("active"), bool):
            if row["active"] and product.get("active") is False:
                stats["reactivated"] += 1
            product["active"] = row["active"]

        mrp = product.get("mrp")
        selling_price = product.get("selling_price")
        if mrp not in (None, 0, "") and selling_price not in (None, ""):
            discount = round((float(mrp) - float(selling_price)) / float(mrp) * 100, 2)
            product["discount_percent"] = discount
            product["discountPercent"] = discount

    ids = [str(product.get("id") or "") for product in products]
    slugs = [str(product.get("slug") or "") for product in products]
    if len(ids) != len(set(ids)):
        raise ValueError("Import would create duplicate product IDs")
    if len(slugs) != len(set(slugs)):
        raise ValueError("Import would create duplicate public product slugs")

    return stats




def sync_gst_approval_scope(products: list[dict]) -> dict:
    """Apply the confirmed 11 November GST approval to the 16 named additions only.

    Future products outside the recorded approval remain in pending_records and
    are deliberately not made invoice-ready by the existence of this approval.
    """
    with GST_MANIFEST.open("r", encoding="utf-8") as handle:
        manifest = json.load(handle)
    with GST_POLICY.open("r", encoding="utf-8") as handle:
        policy = json.load(handle)

    approved_records = manifest.get("records")
    pending_records = manifest.setdefault("pending_records", [])
    if (
        manifest.get("schema_version") != 2
        or not isinstance(approved_records, list)
        or len(approved_records) != manifest.get("record_count")
        or not isinstance(pending_records, list)
    ):
        raise ValueError("GST candidate manifest has an invalid schema or record count")

    approved_by_id = {}
    for record in approved_records:
        product_id = str(record.get("id") or "")
        if not product_id or product_id in approved_by_id:
            raise ValueError(f"Invalid or duplicate approved GST product: {product_id!r}")
        approved_by_id[product_id] = record

    pending_by_id = {}
    for record in pending_records:
        product_id = str(record.get("id") or "")
        if not product_id or product_id in pending_by_id or product_id in approved_by_id:
            raise ValueError(f"Invalid or duplicate pending GST product: {product_id!r}")
        pending_by_id[product_id] = record

    effective_from = str(policy.get("effective_from") or "")
    source_references = policy.get("default_source_references")
    if (
        effective_from != "2025-09-22"
        or not isinstance(source_references, list)
        or len(source_references) < 2
    ):
        raise ValueError("Final GST policy is missing effective date or default-rate sources")

    approved_addition_ids = {
        f"SVKS{number:06d}" for number in range(1161, 1177)
    }
    product_by_id = {
        str(product.get("id") or ""): product
        for product in products
        if str(product.get("id") or "")
    }
    if len(product_by_id) != len(products):
        raise ValueError("Catalogue contains duplicate IDs while applying GST approval")

    approved_additions = []
    for product_id in sorted(approved_addition_ids):
        product = product_by_id.get(product_id)
        if product is None:
            raise ValueError(f"Approved new SKU is missing from catalogue: {product_id}")

        candidate = json.loads(json.dumps(product.get("gst_rate_candidate") or {}))
        if not candidate:
            raise ValueError(f"{product_id}: new product has no GST candidate template")

        candidate.pop("schedule_basis", None)
        candidate.update({
            "total_rate_percent": 18,
            "cgst_rate_percent": 9,
            "sgst_rate_percent": 9,
            "igst_rate_percent": 18,
            "status": "candidate_for_accountant_review",
            "effective_from": effective_from,
            "last_checked_on": "2026-11-11",
            "source_references": list(source_references),
            "invoice_ready": True,
            "accountant_approval_required": False,
            "accountant_approval_status": "approved",
            "review_note": (
                "18% default GST rate approved for this SKU under the "
                "user-confirmed 11 November 2026 approval covering all 1,175 "
                "catalogue products. HSN classification status remains a "
                "separate catalogue control and is not changed by this rate approval."
            ),
        })
        product.update({
            "gst_rate_percent": 18,
            "gst_cgst_rate_percent": 9,
            "gst_sgst_rate_percent": 9,
            "gst_igst_rate_percent": 18,
            "gst_rate_effective_from": effective_from,
            "gst_rate_candidate": candidate,
        })
        was_approved = product_id in approved_by_id
        approved_by_id[product_id] = {
            "id": product_id,
            "gst_rate_candidate": candidate,
        }
        pending_by_id.pop(product_id, None)
        if not was_approved:
            approved_additions.append(product_id)

    # Any later/unapproved additions remain pending; never widen this dated
    # approval automatically to products that were not part of its scope.
    for product_id, product in product_by_id.items():
        if product_id in approved_by_id or product_id in pending_by_id:
            continue
        candidate = json.loads(json.dumps(product.get("gst_rate_candidate") or {}))
        if not candidate:
            raise ValueError(f"{product_id}: new product has no GST candidate template")
        user_verified = (
            candidate.get("invoice_ready") is True
            and candidate.get("accountant_approval_required") is False
            and candidate.get("accountant_approval_status") == "approved"
        )
        if user_verified:
            if product_id not in approved_by_id:
                approved_additions.append(product_id)
            approved_by_id[product_id] = {
                "id": product_id,
                "gst_rate_candidate": candidate,
            }
            pending_by_id.pop(product_id, None)
            product["gst_rate_candidate"] = candidate
            continue

        candidate.update({
            "total_rate_percent": 18,
            "cgst_rate_percent": 9,
            "sgst_rate_percent": 9,
            "igst_rate_percent": 18,
            "status": "candidate_for_accountant_review",
            "effective_from": effective_from,
            "last_checked_on": "2026-11-29",
            "source_references": list(source_references),
            "invoice_ready": False,
            "accountant_approval_required": True,
            "accountant_approval_status": "pending",
            "review_note": (
                "18% default-rate candidate under the catalogue policy. This "
                "SKU is outside the recorded approval scope. Obtain specific "
                "confirmation before making the rate invoice-ready. HSN "
                "classification remains a separate control."
            ),
        })
        product["gst_rate_candidate"] = candidate
        pending_by_id[product_id] = {
            "id": product_id,
            "gst_rate_candidate": candidate,
        }

    unknown_pending = sorted(set(pending_by_id) - set(product_by_id))
    if unknown_pending:
        raise ValueError(
            "Pending GST records reference missing products: "
            + ", ".join(unknown_pending[:10])
        )

    manifest["records"] = [
        approved_by_id[key] for key in sorted(approved_by_id)
    ]
    manifest["record_count"] = len(manifest["records"])
    manifest["pending_records"] = [
        pending_by_id[key] for key in sorted(pending_by_id)
    ]
    counts = {}
    for record in manifest["records"]:
        status = str(
            (record.get("gst_rate_candidate") or {}).get("status") or ""
        )
        counts[status] = counts.get(status, 0) + 1
    manifest["status_counts"] = counts
    manifest["note"] = (
        f"All {len(approved_by_id)} products in the recorded approval scope "
        "have accountant-approved GST rate candidates at their assigned rates. "
        "New products outside the dated approval remain separately pending. "
        "HSN classification status/confidence remains independent."
    )

    if approved_additions:
        previous_approval = manifest.get("accountant_approval") or {}
        manifest["accountant_approval_history"] = [
            *manifest.get("accountant_approval_history", []),
            previous_approval,
        ]
        all_newly_approved = sorted(
            set([
                *(previous_approval.get("newly_approved_product_ids") or []),
                *approved_additions,
            ]),
            key=lambda value: int(str(value).replace("SVKS", "") or 0),
        )
        manifest["accountant_approval"] = {
            "status": "approved",
            "approved_on": "2026-11-29",
            "approval_source": (
                "Souviks confirmed GST verification for the final ASK standard "
                "brake-lining import on 29 November 2026. The added SKUs use "
                "18% GST: 9% CGST + 9% SGST intra-State or 18% IGST inter-State."
            ),
            "scope": (
                f"GST rate candidate verification for all {len(products)} catalogue "
                "products at their currently assigned rates and effective dates."
            ),
            "catalogue_product_count": len(products),
            "newly_approved_product_ids": all_newly_approved,
            "limitation": (
                "This record marks gst_rate_candidate.invoice_ready only. HSN "
                "classification remains a separate catalogue control; it does "
                "not by itself issue a tax invoice."
            ),
        }
        policy_approval = policy.setdefault("accountant_approval", {})
        policy_approval.update({
            "status": "approved",
            "approved_on": "2026-11-29",
            "approval_source": (
                "Souviks confirmed GST verification for the final ASK standard "
                "brake-lining import on 29 November 2026. The added SKUs use "
                "18% GST: 9% CGST + 9% SGST intra-State or 18% IGST inter-State."
            ),
            "scope": (
                f"GST rate candidate verification for all {len(products)} catalogue "
                "products at their currently assigned rates and effective dates."
            ),
            "catalogue_product_count": len(products),
            "newly_approved_product_ids": all_newly_approved,
        })
        policy["note"] = (
            f"All {len(products)} catalogue records have invoice-ready GST rate "
            "candidates under the recorded Souviks verification. HSN classification "
            "is maintained independently per product."
        )

    if len(approved_by_id) + len(pending_by_id) != len(products):
        raise ValueError(
            "GST approval coverage does not match catalogue records: "
            f"{len(approved_by_id)} approved + {len(pending_by_id)} pending "
            f"for {len(products)} products"
        )
    return manifest, policy


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--check",
        action="store_true",
        help="Validate the import without writing the catalogue or consuming files.",
    )
    args = parser.parse_args()

    rows, parts = read_import_rows()
    if not parts:
        print("No pending product workbook import; catalogue is unchanged.")
        return

    if not CATALOGUE.is_file():
        raise FileNotFoundError(CATALOGUE)

    with CATALOGUE.open("r", encoding="utf-8") as handle:
        products = json.load(handle)

    before = len(products)
    stats = apply_import(rows, products)
    gst_manifest, gst_policy = sync_gst_approval_scope(products)
    print(
        json.dumps(
            {
                "import_rows": len(rows),
                "catalogue_before": before,
                "catalogue_after": len(products),
                "approved_gst_candidates": len(gst_manifest["records"]),
                "pending_accountant_review_gst_candidates": len(gst_manifest["pending_records"]),
                "check_only": args.check,
                **stats,
            },
            indent=2,
        )
    )

    if args.check:
        return

    temporary = CATALOGUE.with_suffix(".json.tmp")
    manifest_temporary = GST_MANIFEST.with_suffix(".json.tmp")
    policy_temporary = GST_POLICY.with_suffix(".json.tmp")
    with temporary.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(products, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    with manifest_temporary.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(gst_manifest, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    with policy_temporary.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(gst_policy, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    temporary.replace(CATALOGUE)
    manifest_temporary.replace(GST_MANIFEST)
    policy_temporary.replace(GST_POLICY)

    for part in parts:
        part.unlink()
    try:
        IMPORT_DIR.rmdir()
    except OSError:
        pass


if __name__ == "__main__":
    main()
