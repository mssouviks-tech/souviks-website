#!/usr/bin/env python3
"""Apply owner-approved Texspin grease references and pricing after workbook imports."""

from __future__ import annotations

import json
import re
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
MANIFEST_PATH = ROOT / "assets" / "data" / "texspin-grease-pricing-overrides-2026-12-28.json"


def _text(value: Any) -> str:
    return str(value or "").strip()


def _normal(value: Any) -> str:
    return re.sub(r"[^A-Z0-9]", "", _text(value).upper())


def _selling_price(mrp: int, discount_percent: int) -> int:
    amount = Decimal(mrp) * (Decimal(100) - Decimal(discount_percent)) / Decimal(100)
    return int(amount.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def apply_texspin_grease_pricing_overrides(
    catalogue: list[dict[str, Any]], *, sync_dimensions: bool = False
) -> list[dict[str, Any]]:
    """Apply the dated owner-supplied table while preserving website discount rates.

    The incoming stock workbook may still contain the previous conflicting part
    references and prices. This overlay therefore runs after those imports and
    before the public products/search projections are generated. It is
    idempotent and refuses changed product identities or altered approved values.
    """
    try:
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Cannot load Texspin grease pricing manifest: {exc}") from exc

    records = manifest.get("records") if isinstance(manifest, dict) else None
    if (
        not isinstance(manifest, dict)
        or manifest.get("schema_version") != 1
        or manifest.get("updated_on") != "2026-12-28"
        or not isinstance(records, list)
        or len(records) != manifest.get("record_count")
        or len(records) != 7
    ):
        raise ValueError("Texspin grease pricing manifest has an unsupported schema or record count")

    by_id = {
        _text(product.get("id")): product
        for product in catalogue
        if isinstance(product, dict) and _text(product.get("id"))
    }
    seen: set[str] = set()
    applied: list[dict[str, Any]] = []

    for record in records:
        if not isinstance(record, dict):
            raise ValueError("Every Texspin grease pricing record must be an object")

        product_id = _text(record.get("product_id"))
        if not product_id or product_id in seen:
            raise ValueError(f"Missing or duplicate Texspin grease product ID: {product_id!r}")
        seen.add(product_id)

        product = by_id.get(product_id)
        if product is None:
            raise ValueError(f"Texspin grease pricing references an unknown SKU: {product_id}")

        brand = _text(product.get("brand_name") or product.get("brand"))
        product_name = _text(product.get("product_name") or product.get("name"))
        part_number = _text(product.get("part_number") or product.get("partNumber"))
        expected_name = _text(record.get("expected_product_name"))
        new_name = _text(record.get("new_product_name"))
        expected_part = _text(record.get("expected_part_number"))
        new_part = _text(record.get("part_number"))

        if brand != _text(record.get("expected_brand")):
            raise ValueError(f"{product_id}: Texspin brand identity changed")
        if product_name not in {expected_name, new_name}:
            raise ValueError(
                f"{product_id}: product name changed unexpectedly: {product_name!r}"
            )
        if part_number not in {expected_part, new_part}:
            raise ValueError(
                f"{product_id}: product reference changed unexpectedly: {part_number!r}"
            )

        mrp = record.get("mrp")
        table_selling_price = record.get("table_selling_price")
        discount = record.get("website_discount_percent")
        expected_selling = record.get("selling_price")
        try:
            mrp_int = int(mrp)
            table_selling_int = int(table_selling_price)
            discount_int = int(discount)
            expected_selling_int = int(expected_selling)
        except (TypeError, ValueError) as exc:
            raise ValueError(f"{product_id}: invalid pricing values in Texspin manifest") from exc

        if not (mrp_int > 0 and 0 <= discount_int < 100 and 0 < table_selling_int <= mrp_int):
            raise ValueError(f"{product_id}: invalid MRP, table price or website discount")
        derived_selling = _selling_price(mrp_int, discount_int)
        if derived_selling != expected_selling_int or not (0 < derived_selling <= mrp_int):
            raise ValueError(f"{product_id}: derived selling price does not match manifest")

        superseded = _normal(record.get("superseded_part_number"))
        for field in ("alternate_part_numbers", "oem_numbers", "cross_references"):
            values = product.get(field)
            if isinstance(values, list):
                product[field] = [
                    value for value in values
                    if _normal(value) not in {superseded, _normal(new_part)}
                ]

        product["product_name"] = new_name
        product["name"] = new_name
        product["part_number"] = new_part
        product["partNumber"] = new_part
        product["manufacturer_part_number"] = new_part
        product["manufacturer_part_numbers"] = [new_part]
        product["manufacturer_part_number_is_composite"] = False
        product["mrp"] = mrp_int
        product["selling_price"] = derived_selling
        product["discount_percent"] = discount_int
        product["discountPercent"] = discount_int
        product["description"] = _text(record.get("description"))
        seo = product.get("seo") if isinstance(product.get("seo"), dict) else {}
        seo["title"] = f"Texspin - {new_part} - {new_name} | Souviks"
        seo["description"] = _text(record.get("description"))
        seo["keywords"] = [
            new_name,
            new_part,
            "commercial vehicle spare parts",
            "truck spare parts",
        ]
        seo["canonical"] = (
            f"https://www.souviks.co.in/en/products/{_text(product.get('slug'))}"
        )
        product["seo"] = seo
        product.pop("suppress_public_part_number", None)
        product.pop("suppress_product_schema_identifiers", None)
        product["declared_net_content_source"] = "owner_supplied_texspin_grease_price_list_2026-12-28"
        product["declared_net_content_notes"] = (
            "Declared grease fill mass only, based on the owner-supplied pack-size table. "
            "This is not gross packaged mass or carrier billable weight; container/tin/pail "
            "weight and outer packaging have not been added."
        )
        product["catalogue_updated_at"] = manifest["updated_on"]

        applied.append({
            "id": product_id,
            "part_number": new_part,
            "mrp": mrp_int,
            "selling_price": derived_selling,
            "discount_percent": discount_int,
        })

    if sync_dimensions:
        dimension_path = ROOT / "assets" / "data" / "product-dimension-specifications.json"
        try:
            dimension_data = json.loads(dimension_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise ValueError(f"Cannot load grease dimension manifest: {exc}") from exc
        dimension_products = dimension_data.get("products") if isinstance(dimension_data, dict) else None
        if not isinstance(dimension_products, list) or len(dimension_products) != dimension_data.get("records"):
            raise ValueError("Texspin grease dimension manifest has an inconsistent product count")
        dimension_by_id = {
            _text(item.get("id")): item
            for item in dimension_products
            if isinstance(item, dict) and _text(item.get("id"))
        }
        for record in records:
            product_id = _text(record.get("product_id"))
            dimension_record = dimension_by_id.get(product_id)
            if dimension_record is None:
                raise ValueError(f"{product_id}: missing grease dimension-manifest record")
            allowed_parts = {
                _text(record.get("expected_part_number")),
                _text(record.get("part_number")),
            }
            allowed_names = {
                _text(record.get("expected_product_name")),
                _text(record.get("new_product_name")),
            }
            if _text(dimension_record.get("part_number")) not in allowed_parts:
                raise ValueError(f"{product_id}: unexpected existing dimension part reference")
            if _text(dimension_record.get("product_name")) not in allowed_names:
                raise ValueError(f"{product_id}: unexpected existing dimension product name")
            dimension_record["part_number"] = _text(record.get("part_number"))
            dimension_record["product_name"] = _text(record.get("new_product_name"))
            dimension_record["declared_net_content_source"] = "owner_supplied_texspin_grease_price_list_2026-12-28"
            dimension_record["declared_net_content_notes"] = (
                "Declared grease fill mass only, based on the owner-supplied pack-size table. "
                "This is not gross packaged mass or carrier billable weight; container/tin/pail "
                "weight and outer packaging have not been added."
            )
        dimension_path.write_text(
            json.dumps(dimension_data, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    print(
        "Texspin grease owner-approved pricing overlay applied: "
        f"{len(applied)} SKUs; distinct Premium TXL1 and Superior TXL3 references; "
        "website discount rates preserved."
    )
    return applied
