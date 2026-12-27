#!/usr/bin/env python3
"""Apply reviewed product-description corrections before catalogue projections are generated."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "assets" / "data"


def main() -> None:
    catalogue_path = DATA / "catalogue-index.json"
    manifest_path = DATA / "product-description-overrides-2026-12-19.json"
    catalogue = json.loads(catalogue_path.read_text(encoding="utf-8"))
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    overrides = manifest.get("product_description_overrides") if isinstance(manifest, dict) else None
    if (
        not isinstance(manifest, dict)
        or manifest.get("schema_version") != 1
        or not isinstance(overrides, dict)
        or not overrides
    ):
        raise ValueError("Product-description override manifest has an unsupported schema.")

    by_id = {
        str(product.get("id") or "").strip(): product
        for product in catalogue
        if isinstance(product, dict) and str(product.get("id") or "").strip()
    }
    missing = sorted(set(overrides) - set(by_id))
    if missing:
        raise ValueError("Product-description overrides reference missing SKUs: " + ", ".join(missing))

    products_path = DATA / "products.json"
    search_path = DATA / "search.json"
    products = json.loads(products_path.read_text(encoding="utf-8"))
    search = json.loads(search_path.read_text(encoding="utf-8"))
    if not isinstance(products, list) or not isinstance(search, list):
        raise ValueError("Public products/search projections must be JSON arrays.")

    products_by_id: dict[str, list[dict]] = {}
    for record in products:
        if isinstance(record, dict):
            product_id = str(record.get("id") or "").strip()
            if product_id:
                products_by_id.setdefault(product_id, []).append(record)

    search_by_id: dict[str, list[dict]] = {}
    for record in search:
        if isinstance(record, dict) and record.get("type") == "product":
            product_id = str(record.get("id") or "").strip()
            if product_id:
                search_by_id.setdefault(product_id, []).append(record)

    missing_products: list[str] = []
    missing_search: list[str] = []
    applied = 0
    for product_id, description in overrides.items():
        if not isinstance(description, str) or not description.strip():
            raise ValueError(f"{product_id}: corrected product description must be a non-empty string.")
        description = description.strip()
        product = by_id[product_id]
        if product.get("active") is False:
            raise ValueError(f"{product_id}: cannot apply a public description correction to an inactive SKU.")
        product["description"] = description

        public_records = products_by_id.get(product_id, [])
        if not public_records:
            missing_products.append(product_id)
        for public_record in public_records:
            if public_record.get("active") is False:
                raise ValueError(f"{product_id}: inactive row found in the public product projection.")
            public_record["description"] = description

        search_records = search_by_id.get(product_id, [])
        if not search_records:
            missing_search.append(product_id)
        for search_record in search_records:
            previous = str(search_record.get("description") or "").strip()
            search_record["description"] = description
            keywords = search_record.get("keywords")
            if not isinstance(keywords, list):
                keywords = []
            keywords = [
                str(value).strip()
                for value in keywords
                if str(value).strip() and str(value).strip() != previous
            ]
            if description not in keywords:
                keywords.append(description)
            search_record["keywords"] = keywords
        applied += 1

    if missing_products or missing_search:
        messages = []
        if missing_products:
            messages.append("products.json missing: " + ", ".join(sorted(missing_products)))
        if missing_search:
            messages.append("search.json missing: " + ", ".join(sorted(missing_search)))
        raise ValueError("Public description projection is incomplete; " + "; ".join(messages))

    # Write only after validating every canonical and public record, so a failed
    # projection check cannot leave a half-applied description update.
    catalogue_path.write_text(
        json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    products_path.write_text(
        json.dumps(products, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    search_path.write_text(
        json.dumps(search, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"Applied {applied} reviewed product-description override(s) to canonical, "
        "public product and product-search projections."
    )


if __name__ == "__main__":
    main()
