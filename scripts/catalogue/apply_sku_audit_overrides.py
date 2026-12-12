#!/usr/bin/env python3
"""Apply versioned, narrowly-scoped product catalogue audit corrections.

This script runs after the first canonical catalogue build and before final projection/entity generation. It changes only the fields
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
VEHICLES = ROOT / "assets/data/vehicles.json"
REDIRECTS = ROOT / "_redirects"

ALLOWED_FIELDS = {
    "slug", "product_name", "name", "description", "applications", "vehicles",
    "image", "primary_image", "image_url", "gallery",
    "category_id", "category_name", "category",
    "subcategory_id", "subcategory_name", "subcategory", "dimension_specs_mm", "card_image_url",
}
PROTECTED_FIELDS = {
    "mrp", "selling_price", "discount_percent", "discountPercent",
    "part_number", "manufacturer_part_number", "manufacturer_part_numbers",
    "alternate_part_numbers", "oem_numbers", "hsn_code",
    "hsn_supplier_invoice_code", "hsn_supplier_invoice_codes",
    "gst_rate_percent", "gst_cgst_rate_percent", "gst_sgst_rate_percent",
    "gst_igst_rate_percent", "gst_rate_candidate", "featured", "active",
}
EXPECTED_IDS = {f"SVKS{number:06d}" for number in range(51, 251)}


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
    if manifest.get("schema_version") != 1 or manifest.get("scope") != "SVKS000051-SVKS000250":
        raise SystemExit("Unsupported SKU audit override schema or scope")

    records = manifest.get("records")
    if not isinstance(records, list):
        raise SystemExit("SKU audit override records must be a list")
    ids = [str(record.get("id") or "") for record in records if isinstance(record, dict)]
    if len(ids) != len(EXPECTED_IDS) or len(set(ids)) != len(EXPECTED_IDS) or set(ids) != EXPECTED_IDS:
        raise SystemExit("SKU audit override must contain exactly SVKS000051–SVKS000250 once each (200 records)")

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

    # Only this explicitly user-confirmed alternate reference may be added in the audit.
    alternate_additions = manifest.get("alternate_part_number_additions", [])
    if not isinstance(alternate_additions, list):
        raise SystemExit("alternate_part_number_additions must be a list")
    approved_alternates = {"SVKS000184": {"886735000005"}}
    alternate_values_added = 0
    for addition in alternate_additions:
        if not isinstance(addition, dict) or set(addition) != {"id", "part_numbers"}:
            raise SystemExit("Invalid alternate part-number addition record")
        product_id = str(addition.get("id") or "")
        numbers = addition.get("part_numbers")
        if product_id not in approved_alternates or not isinstance(numbers, list) or not numbers:
            raise SystemExit(f"Unapproved alternate part-number addition for {product_id}")
        if set(str(value).strip() for value in numbers) != approved_alternates[product_id]:
            raise SystemExit(f"Alternate part-number addition differs from explicit approval for {product_id}")
        product = by_id.get(product_id)
        if product is None or str(product.get("part_number") or "").strip() != "886335000005":
            raise SystemExit("SVKS000184 primary reference changed; refusing alternate-number addition")
        current = product.get("alternate_part_numbers") or []
        if not isinstance(current, list):
            raise SystemExit(f"alternate_part_numbers must be a list for {product_id}")
        for value in numbers:
            value = str(value).strip()
            if value not in current:
                current.append(value)
                alternate_values_added += 1
        product["alternate_part_numbers"] = current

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

    # Apply exact model aliases and additional vehicle entities from the reviewed evidence.
    alias_updates = manifest.get("vehicle_alias_updates", [])
    entity_additions = manifest.get("vehicle_entity_additions", [])
    if not isinstance(alias_updates, list) or not isinstance(entity_additions, list):
        raise SystemExit("Vehicle alias updates and entity additions must be lists")
    if alias_updates or entity_additions:
        vehicle_records = read_json(VEHICLES)
        if not isinstance(vehicle_records, list):
            raise SystemExit("Vehicle master must contain a list")
        vehicles_by_id = {str(item.get("id") or ""): item for item in vehicle_records if isinstance(item, dict)}
        for update in alias_updates:
            vehicle_id = str(update.get("id") or "")
            vehicle = vehicles_by_id.get(vehicle_id)
            if vehicle is None:
                raise SystemExit(f"Vehicle alias update references unknown model: {vehicle_id}")
            if set(update) - {"id", "model", "add_aliases"}:
                raise SystemExit(f"Unsupported vehicle alias update fields for {vehicle_id}")
            if update.get("model"):
                vehicle["model"] = str(update["model"]).strip()
            aliases = vehicle.setdefault("aliases", [])
            if not isinstance(aliases, list):
                raise SystemExit(f"Vehicle aliases must be a list for {vehicle_id}")
            for alias in update.get("add_aliases", []):
                alias = str(alias or "").strip()
                if alias and alias.casefold() not in {str(value).casefold() for value in aliases}:
                    aliases.append(alias)
        universal = vehicles_by_id.get("universal")
        if universal is not None:
            universal["entity_type"] = "compatibility_application"
            universal["indexable"] = False
        tractors = vehicles_by_id.get("tractors")
        if tractors is not None:
            tractors["entity_type"] = "compatibility_application"
            tractors["indexable"] = False
        for addition in entity_additions:
            if not isinstance(addition, dict):
                raise SystemExit("Vehicle entity addition must be an object")
            vehicle_id = str(addition.get("id") or "").strip()
            slug = str(addition.get("slug") or "").strip()
            model = str(addition.get("model") or "").strip()
            manufacturer_name = str(addition.get("manufacturer_name") or "").strip()
            if not all((vehicle_id, slug, model, manufacturer_name)):
                raise SystemExit("Vehicle entity addition needs id, slug, model and manufacturer_name")
            if set(addition) - {"id", "slug", "model", "manufacturer_name", "aliases", "vehicle_type"}:
                raise SystemExit(f"Unsupported vehicle entity addition fields for {vehicle_id}")
            vehicle_type = str(addition.get("vehicle_type") or "Commercial Vehicle").strip()
            if vehicle_type not in {"Commercial Vehicle", "Passenger Vehicle"}:
                raise SystemExit(f"Unsupported vehicle type for {vehicle_id}: {vehicle_type}")
            addition_aliases = addition.get("aliases", [])
            if not isinstance(addition_aliases, list):
                raise SystemExit(f"Vehicle aliases must be a list for {vehicle_id}")

            existing = vehicles_by_id.get(vehicle_id)
            if existing is not None:
                # A catalogue build may apply this manifest repeatedly. Reuse a
                # pre-existing entity only when its stable identity matches the
                # approved manifest; preserve build-generated counts, descriptions
                # and product membership instead of replacing the entity.
                existing_manufacturer = str(
                    (existing.get("manufacturer") or {}).get("name") or ""
                ).strip().casefold()
                expected_manufacturer = manufacturer_name.casefold()
                manufacturer_pair = {existing_manufacturer, expected_manufacturer}
                manufacturer_matches = (
                    existing_manufacturer == expected_manufacturer
                    or manufacturer_pair == {"maruti", "maruti suzuki"}
                )
                if (
                    str(existing.get("slug") or "").strip() != slug
                    or str(existing.get("model") or "").strip() != model
                    or str(existing.get("vehicle_type") or "Commercial Vehicle").strip() != vehicle_type
                    or str(existing.get("entity_type") or "vehicle_model") != "vehicle_model"
                    or not manufacturer_matches
                ):
                    raise SystemExit(
                        f"Conflicting existing vehicle entity for {vehicle_id}; "
                        "refusing to overwrite its identity"
                    )
                aliases = existing.setdefault("aliases", [])
                if not isinstance(aliases, list):
                    raise SystemExit(f"Existing vehicle aliases must be a list for {vehicle_id}")
                existing_aliases = {str(value).strip().casefold() for value in aliases}
                for value in addition_aliases:
                    alias = str(value or "").strip()
                    if alias and alias.casefold() not in existing_aliases:
                        aliases.append(alias)
                        existing_aliases.add(alias.casefold())
                continue

            vehicle = {
                "id": vehicle_id, "slug": slug,
                "manufacturer": {"id": "", "name": manufacturer_name, "logo": ""},
                "model": model, "variant": "", "generation": "", "year_from": "", "year_to": "",
                "fuel_type": "", "vehicle_type": vehicle_type, "entity_type": "vehicle_model",
                "image": "", "image_dimensions": [], "cutout": "", "hero": "", "banner": "",
                "description": "", "short_description": "", "categories": [], "brands": [],
                "featured_products": [], "products": [], "product_count": 0, "featured": False,
                "active": True, "seo": {}, "schema": {}, "created_at": "2026-12-06", "updated_at": "2026-12-06",
                "aliases": [str(value).strip() for value in addition_aliases if str(value).strip()],
            }
            vehicle_records.append(vehicle)
            vehicles_by_id[vehicle_id] = vehicle
        write_json(VEHICLES, vehicle_records)

    write_json(CATALOGUE, catalogue)
    print(
        f"Applied catalogue audit overrides to {changed} SKUs; "
        f"{len(dimension_updates)} dimension records; "
        f"{len(category_additions)} category additions; "
        f"{len(redirect_updates)} URL migrations."
    )
    print(f"Applied {alternate_values_added} explicitly approved alternate part-number additions; primary/OE references were preserved.")
    print("MRP, selling prices, discounts, HSN, GST, stock and active flags were preserved.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
