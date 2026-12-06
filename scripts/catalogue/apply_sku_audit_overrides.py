#!/usr/bin/env python3
"""Apply versioned, narrowly-scoped product catalogue audit corrections.

This script runs before the static catalogue build. It changes only the fields
approved in the audit manifest and refuses any out-of-scope commercial, tax,
manufacturer-reference, stock or activation changes.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "assets/data/catalogue-sku-audit-overrides-2026-12-05.json"
CATALOGUE = ROOT / "assets/data/catalogue-index.json"
DIMENSIONS = ROOT / "assets/data/product-dimension-specifications.json"
CATEGORIES = ROOT / "assets/data/categories.json"
REDIRECTS = ROOT / "_redirects"

ALLOWED_FIELDS = {
    "slug", "product_name", "name", "description", "applications", "vehicles",
    "category_id", "category_name", "category",
    "subcategory_id", "subcategory_name", "subcategory", "dimension_specs_mm",
}
PROTECTED_FIELDS = {
    "mrp", "selling_price", "discount_percent", "discountPercent",
    "part_number", "manufacturer_part_number", "manufacturer_part_numbers",
    "alternate_part_numbers", "oem_numbers", "hsn_code",
    "hsn_supplier_invoice_code", "hsn_supplier_invoice_codes",
    "gst_rate_percent", "gst_cgst_rate_percent", "gst_sgst_rate_percent",
    "gst_igst_rate_percent", "gst_rate_candidate", "featured", "active",
}
EXPECTED_IDS = {f"SVKS{number:06d}" for number in range(51, 201)}


def read_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Cannot read {path.relative_to(ROOT)}: {exc}") from exc


def write_json(path: Path, value: Any) -> None:
    path.write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def protected_snapshot(product: dict[str, Any]) -> str:
    return json.dumps(
        {key: product.get(key) for key in sorted(PROTECTED_FIELDS)},
        ensure_ascii=False,
        sort_keys=True,
    )


def main() -> int:
    manifest = read_json(MANIFEST)
    if manifest.get("schema_version") != 1 or manifest.get("scope") != "SVKS000051-SVKS000200":
        raise SystemExit("Unsupported SKU audit override schema or scope")

    records = manifest.get("records")
    if not isinstance(records, list):
        raise SystemExit("SKU audit override records must be a list")
    ids = [str(record.get("id") or "") for record in records if isinstance(record, dict)]
    if len(ids) != 50 or len(set(ids)) != 50 or set(ids) != EXPECTED_IDS:
        raise SystemExit("SKU audit override must contain exactly SVKS000051–SVKS000200 once each")

    catalogue = read_json(CATALOGUE)
    if not isinstance(catalogue, list):
        raise SystemExit("Catalogue index must contain a product list")
    by_id = {
        str(product.get("id") or ""): product
        for product in catalogue
        if isinstance(product, dict)
    }

    changed = 0
    for record in records:
        product_id = str(record["id"])
        product = by_id.get(product_id)
        if product is None:
            raise SystemExit(f"Audit manifest references missing catalogue SKU {product_id}")
        fields = record.get("fields")
        if not isinstance(fields, dict) or not fields:
            raise SystemExit(f"Audit manifest has no field overrides for {product_id}")
        unknown = set(fields) - ALLOWED_FIELDS
        if unknown:
            raise SystemExit(f"Disallowed override fields for {product_id}: {sorted(unknown)}")
        before = protected_snapshot(product)
        for key, value in fields.items():
            product[key] = value
        product["catalogue_updated_at"] = "2026-12-06T09:00:00+05:30"
        product["updated_at"] = "2026-12-05T09:00:00+05:30"
        if protected_snapshot(product) != before:
            raise SystemExit(f"Protected commercial/tax/reference fields changed for {product_id}")
        changed += 1

    dimension_updates = manifest.get("dimension_updates", [])
    if not isinstance(dimension_updates, list):
        raise SystemExit("dimension_updates must be a list")
    dimensions = read_json(DIMENSIONS)
    dimension_products = dimensions.get("products")
    if not isinstance(dimension_products, list):
        raise SystemExit("Product dimension manifest has no products list")
    dimension_by_id = {
        str(product.get("id") or ""): product
        for product in dimension_products
        if isinstance(product, dict)
    }
    for update in dimension_updates:
        product_id = str(update.get("id") or "")
        record = dimension_by_id.get(product_id)
        if record is None:
            raise SystemExit(f"Missing dimension record for {product_id}")
        product_name = str(update.get("product_name") or "").strip()
        specs = update.get("specs")
        if not product_name or not isinstance(specs, list) or not specs:
            raise SystemExit(f"Invalid dimension update for {product_id}")
        for spec in specs:
            if (
                not isinstance(spec, dict)
                or not str(spec.get("name") or "").strip()
                or not isinstance(spec.get("value_mm"), (int, float))
                or isinstance(spec.get("value_mm"), bool)
                or spec["value_mm"] <= 0
            ):
                raise SystemExit(f"Invalid named dimension for {product_id}")
        record["product_name"] = product_name
        record["specs"] = specs
        record["dimensions_label"] = "Manufacturer-confirmed clutch set specification (mm); not shipping-carton dimensions"
    if dimension_updates:
        dimensions["records"] = len(dimension_products)
        write_json(DIMENSIONS, dimensions)

    category_additions = manifest.get("category_subcategory_additions", [])
    if not isinstance(category_additions, list):
        raise SystemExit("category_subcategory_additions must be a list")
    categories = read_json(CATEGORIES)
    for addition in category_additions:
        category_id = str(addition.get("category_id") or "")
        subcategory = addition.get("subcategory")
        if not isinstance(subcategory, dict):
            raise SystemExit("Invalid category subcategory addition")
        category = next(
            (item for item in categories if isinstance(item, dict) and item.get("id") == category_id),
            None,
        )
        if category is None:
            raise SystemExit(f"Unknown category for subcategory addition: {category_id}")
        subcategories = category.setdefault("subcategories", [])
        existing = next(
            (item for item in subcategories if isinstance(item, dict) and item.get("id") == subcategory.get("id")),
            None,
        )
        if existing is None:
            subcategories.append(subcategory)
        elif existing.get("name") != subcategory.get("name"):
            raise SystemExit(f"Conflicting subcategory definition: {subcategory.get('id')}")
    if category_additions:
        write_json(CATEGORIES, categories)

    redirect_updates = manifest.get("redirects", [])
    if not isinstance(redirect_updates, list):
        raise SystemExit("redirects must be a list")
    if redirect_updates:
        current = REDIRECTS.read_text(encoding="utf-8")
        additions: list[str] = []
        for redirect in redirect_updates:
            product_id = str(redirect.get("product_id") or "")
            old_slug = str(redirect.get("old_slug") or "")
            new_slug = str(redirect.get("new_slug") or "")
            if not product_id or not old_slug or not new_slug:
                raise SystemExit("Invalid product redirect entry")
            comment = f"# {product_id}: corrected product name, type and dimension."
            if comment in current:
                continue
            if old_slug in current:
                raise SystemExit(f"An existing redirect already references the old SKU slug: {old_slug}")
            rows = [
                f"/products/{old_slug} /en/products/{new_slug} 301",
                f"/products/{old_slug}.html /en/products/{new_slug} 301",
                f"/en/products/{old_slug} /en/products/{new_slug} 301",
                f"/en/products/{old_slug}.html /en/products/{new_slug} 301",
                f"/hi/products/{old_slug} /hi/products/{new_slug} 301",
                f"/hi/products/{old_slug}.html /hi/products/{new_slug} 301",
                f"/bn/products/{old_slug} /bn/products/{new_slug} 301",
                f"/bn/products/{old_slug}.html /bn/products/{new_slug} 301",
            ]
            additions.extend([comment, *rows])
        if additions:
            REDIRECTS.write_text(current.rstrip() + "\n\n" + "\n".join(additions) + "\n", encoding="utf-8")

    write_json(CATALOGUE, catalogue)
    print(
        f"Applied catalogue audit overrides to {changed} SKUs; "
        f"{len(dimension_updates)} dimension records; "
        f"{len(category_additions)} category additions; "
        f"{len(redirect_updates)} URL migrations."
    )
    print("MRP, selling prices, discounts, HSN, GST, part references, stock and active flags were preserved.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
