"""Reviewed public-identifier suppressions for catalogue product records.

The canonical stock reference is retained for internal reconciliation. These
flags suppress only customer-facing part-number copy and Product.mpn /
Product.identifier until the current supplier evidence is verified.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
MANIFEST_PATH = ROOT / "assets" / "data" / "product-schema-identity-suppressions-2026-12-22.json"


def apply_product_schema_identity_suppressions(
    catalogue_by_id: dict[str, dict[str, Any]],
) -> None:
    """Validate the dated manifest and mark its exact products for suppression."""
    try:
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Invalid Product schema identity suppression manifest: {exc}") from exc

    records = manifest.get("records") if isinstance(manifest, dict) else None
    if (
        not isinstance(manifest, dict)
        or manifest.get("schema_version") != 1
        or manifest.get("reviewed_on") != "2026-12-23"
        or manifest.get("scope") != "suppress_unverified_conflicting_product_schema_identifiers"
        or not isinstance(records, list)
        or len(records) != manifest.get("record_count")
    ):
        raise ValueError("Product schema identity suppression manifest has an unsupported schema or record count")

    seen: set[str] = set()
    for record in records:
        if not isinstance(record, dict):
            raise ValueError("Every Product schema identity suppression record must be an object")
        product_id = str(record.get("product_id") or "").strip()
        conflicting_id = str(record.get("conflicting_product_id") or "").strip()
        if not product_id or product_id in seen or product_id == conflicting_id:
            raise ValueError(f"Invalid or duplicate Product schema identity suppression record: {product_id!r}")
        seen.add(product_id)

        product = catalogue_by_id.get(product_id)
        if product is None:
            raise ValueError(f"Product schema identity suppression references unknown SKU: {product_id!r}")

        product_name = str(product.get("product_name") or product.get("name") or "").strip()
        brand = str(product.get("brand_name") or product.get("brand") or "").strip()
        part_number = str(product.get("part_number") or product.get("partNumber") or "").strip()
        if (
            brand != str(record.get("expected_brand") or "").strip()
            or product_name != str(record.get("expected_product_name") or "").strip()
            or part_number != str(record.get("expected_part_number") or "").strip()
            or not str(record.get("reason") or "").strip()
        ):
            raise ValueError(f"Product schema identity suppression evidence no longer matches the catalogue for {product_id}")

        if conflicting_id:
            conflicting = catalogue_by_id.get(conflicting_id)
            if conflicting is None:
                raise ValueError(f"Product schema identity suppression references unknown conflicting SKU: {conflicting_id!r}")
            conflicting_name = str(conflicting.get("product_name") or conflicting.get("name") or "").strip()
            conflicting_brand = str(conflicting.get("brand_name") or conflicting.get("brand") or "").strip()
            conflicting_part = str(conflicting.get("part_number") or conflicting.get("partNumber") or "").strip()
            if (
                conflicting_name != str(record.get("conflicting_product_name") or "").strip()
                or conflicting_brand != brand
                or conflicting_part != part_number
            ):
                raise ValueError(
                    f"Conflicting Product schema identity evidence no longer matches the catalogue for {product_id}"
                )
        elif record.get("conflicting_product_name"):
            raise ValueError(f"Suppression record for {product_id} has a conflicting product name without a conflicting SKU")

        product["suppress_public_part_number"] = True
        product["suppress_product_schema_identifiers"] = True
