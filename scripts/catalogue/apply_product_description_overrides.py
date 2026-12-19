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

    for product_id, description in overrides.items():
        if not isinstance(description, str) or not description.strip():
            raise ValueError(f"{product_id}: corrected product description must be a non-empty string.")
        product = by_id[product_id]
        if product.get("active") is False:
            raise ValueError(f"{product_id}: cannot apply a public description correction to an inactive SKU.")
        product["description"] = description.strip()

    catalogue_path.write_text(
        json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Applied {len(overrides)} reviewed product-description override(s).")


if __name__ == "__main__":
    main()
