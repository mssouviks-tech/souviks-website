#!/usr/bin/env python3
"""Synchronize public product route projections from the canonical catalogue."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets/data/catalogue-index.json"
PRODUCTS_PATH = ROOT / "assets/data/products.json"
SEARCH_PATH = ROOT / "assets/data/search.json"


def load(path: Path):
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Cannot read route projection source {path}: {exc}") from exc
    if not isinstance(value, list):
        raise SystemExit(f"Expected a JSON array in {path}")
    return value


def main() -> None:
    catalogue = load(CATALOGUE_PATH)
    products = load(PRODUCTS_PATH)
    search = load(SEARCH_PATH)

    active_by_id = {
        str(row.get("id") or "").strip(): row
        for row in catalogue
        if isinstance(row, dict)
        and row.get("active") is not False
        and str(row.get("id") or "").strip()
    }
    if not active_by_id:
        raise SystemExit("Canonical catalogue has no active products")

    product_changes = 0
    for row in products:
        if not isinstance(row, dict):
            continue
        product_id = str(row.get("id") or "").strip()
        source = active_by_id.get(product_id)
        if source is None:
            continue
        slug = str(source.get("slug") or "").strip()
        if not slug:
            raise SystemExit(f"Canonical product {product_id} has no slug")
        if row.get("slug") != slug:
            row["slug"] = slug
            product_changes += 1

    search_changes = 0
    for row in search:
        if not isinstance(row, dict) or row.get("type") != "product":
            continue
        product_id = str(row.get("id") or "").strip()
        source = active_by_id.get(product_id)
        if source is None:
            continue
        slug = str(source.get("slug") or "").strip()
        if not slug:
            raise SystemExit(f"Canonical product {product_id} has no slug")
        expected_url = f"/en/products/{slug}"
        changed = False
        if row.get("slug") != slug:
            row["slug"] = slug
            changed = True
        if row.get("url") != expected_url:
            row["url"] = expected_url
            changed = True
        if changed:
            search_changes += 1

    # Re-read and assert the post-write route contract before downstream validation.
    product_by_id = {
        str(row.get("id") or "").strip(): row
        for row in products
        if isinstance(row, dict) and str(row.get("id") or "").strip()
    }
    search_by_id = {
        str(row.get("id") or "").strip(): row
        for row in search
        if isinstance(row, dict) and row.get("type") == "product"
        and str(row.get("id") or "").strip()
    }
    for product_id, source in active_by_id.items():
        slug = str(source.get("slug") or "").strip()
        product = product_by_id.get(product_id)
        search_row = search_by_id.get(product_id)
        if product is not None and str(product.get("slug") or "").strip() != slug:
            raise SystemExit(f"Product projection route did not synchronize for {product_id}")
        if search_row is not None and (
            str(search_row.get("slug") or "").strip() != slug
            or str(search_row.get("url") or "").strip() != f"/en/products/{slug}"
        ):
            raise SystemExit(f"Search projection route did not synchronize for {product_id}")

    if product_changes:
        PRODUCTS_PATH.write_text(
            json.dumps(products, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    if search_changes:
        SEARCH_PATH.write_text(
            json.dumps(search, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    print(
        "Product route projections synchronized from catalogue-index.json: "
        f"{product_changes} product rows, {search_changes} search rows updated."
    )


if __name__ == "__main__":
    main()
