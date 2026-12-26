#!/usr/bin/env python3
"""Apply narrowly guarded SEO slug corrections to the canonical catalogue."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets" / "data" / "catalogue-index.json"

PRODUCT_ID = "SVKS000142"
EXPECTED_NAME = "50 mm Bell Crank Washer 6mm Thickness"
OLD_SLUG = "45-mm-bell-crank-washer-6mm-thickness"
NEW_SLUG = "50-mm-bell-crank-washer-6mm-thickness"


def main() -> None:
    catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    matches = [
        product for product in catalogue
        if isinstance(product, dict) and product.get("id") == PRODUCT_ID
    ]
    if len(matches) != 1:
        raise SystemExit(f"Expected exactly one {PRODUCT_ID} record; found {len(matches)}")

    product = matches[0]
    name = str(product.get("name") or product.get("product_name") or "").strip()
    if name != EXPECTED_NAME:
        raise SystemExit(f"{PRODUCT_ID}: unexpected product identity {name!r}; refusing slug update")

    current_slug = str(product.get("slug") or "").strip()
    if current_slug == NEW_SLUG:
        print(f"{PRODUCT_ID}: SEO slug correction already applied.")
        return
    if current_slug != OLD_SLUG:
        raise SystemExit(
            f"{PRODUCT_ID}: expected source slug {OLD_SLUG!r}, found {current_slug!r}; review required"
        )

    product["slug"] = NEW_SLUG
    CATALOGUE_PATH.write_text(
        json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"{PRODUCT_ID}: corrected canonical slug to {NEW_SLUG}.")


if __name__ == "__main__":
    main()
