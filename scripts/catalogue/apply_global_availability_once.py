#!/usr/bin/env python3
"""Apply the owner-approved one-time availability migration to the website catalogue."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets" / "data" / "catalogue-index.json"
MIGRATION_PATH = ROOT / "assets" / "data" / "catalogue-availability-migration-2026-12-23.json"
FIELDS = ("availability", "availability_status", "stock_status")


def main() -> None:
    if not MIGRATION_PATH.exists():
        print("No pending one-time availability migration.")
        return

    try:
        policy = json.loads(MIGRATION_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Cannot read availability migration policy: {exc}") from exc

    if (
        not isinstance(policy, dict)
        or policy.get("schema_version") != 1
        or policy.get("status") != "In Stock"
        or policy.get("scope") != "all-active-products"
        or policy.get("owner_approved") is not True
    ):
        raise SystemExit("Availability migration policy is invalid or not owner-approved.")

    try:
        products = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Cannot read canonical catalogue: {exc}") from exc

    if not isinstance(products, list) or not products:
        raise SystemExit("Canonical catalogue must be a non-empty JSON array.")

    active_count = 0
    changed_products = 0
    changed_fields = 0

    for product in products:
        if not isinstance(product, dict) or product.get("active") is False:
            continue

        active_count += 1
        product_changed = False
        for field in FIELDS:
            if product.get(field) != "In Stock":
                product[field] = "In Stock"
                changed_fields += 1
                product_changed = True

        if product_changed:
            changed_products += 1

    if active_count == 0:
        raise SystemExit("No active products found; refusing to apply an empty migration.")

    CATALOGUE_PATH.write_text(
        json.dumps(products, ensure_ascii=False, indent=2) + "\\n",
        encoding="utf-8",
    )
    MIGRATION_PATH.unlink()

    print(
        "Owner-approved availability migration applied: "
        f"{active_count} active products, {changed_products} products changed, "
        f"{changed_fields} fields set to In Stock. One-time marker removed."
    )


if __name__ == "__main__":
    main()
