#!/usr/bin/env python3
"""Apply the narrowly scoped, owner-approved Tata LPT family mappings.

The compatibility manifest is the approval record. This script applies only the
two approved records, preserves every pre-existing vehicle mapping, and keeps
the distinction between a family-level catalogue label and exact-variant
fitment. It never invents a model-year, engine, axle or chassis application.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets" / "data" / "catalogue-index.json"
COMPATIBILITY_PATH = ROOT / "assets" / "data" / "vehicle-compatibility-overrides-2026-12-05.json"
DESCRIPTION_PATH = ROOT / "assets" / "data" / "product-description-overrides-2026-12-19.json"

APPROVED_ON = "2026-12-25"
OWNER_SCOPE = (
    "For SVKS000482 (TVS Girling 29068117) and SVKS000484 (TVS Girling 29068161), "
    "retain each product record and add Tata LPT as an additional family-level catalogue application. "
    "Preserve SVKS000482's Tata 2515 and Tata 3515 applications."
)
EXPECTED = {
    "SVKS000482": {
        "part_number": "29068117",
        "before": ["Tata 2515", "Tata 3515"],
        "after": ["Tata 2515", "Tata 3515", "Tata LPT"],
        "required_description": ("Tata 2515", "Tata 3515", "Tata LPT", "family-level"),
    },
    "SVKS000484": {
        "part_number": "29068161",
        "before": [],
        "after": ["Tata LPT"],
        "required_description": ("TML LPO-series", "Tata LPT family", "exact LPT series"),
    },
}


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


def main() -> int:
    approval = read_json(COMPATIBILITY_PATH)
    owner_decision = approval.get("owner_decision") if isinstance(approval, dict) else None
    override_map = approval.get("product_vehicle_overrides") if isinstance(approval, dict) else None
    if (
        not isinstance(approval, dict)
        or approval.get("schema_version") != 1
        or not isinstance(owner_decision, dict)
        or owner_decision.get("approved_on") != APPROVED_ON
        or owner_decision.get("approver") != "Souviks business owner"
        or owner_decision.get("scope") != OWNER_SCOPE
        or "family-level" not in str(owner_decision.get("limitation") or "")
        or "exact LPT" not in str(owner_decision.get("limitation") or "")
        or not isinstance(override_map, dict)
    ):
        raise SystemExit("Tata LPT owner approval manifest is missing or has changed.")

    for product_id, expected in EXPECTED.items():
        if override_map.get(product_id) != expected["after"]:
            raise SystemExit(f"Owner-approved Tata LPT mapping differs for {product_id}.")

    descriptions = read_json(DESCRIPTION_PATH)
    description_map = descriptions.get("product_description_overrides") if isinstance(descriptions, dict) else None
    if not isinstance(description_map, dict):
        raise SystemExit("Product description manifest is missing its override map.")

    catalogue = read_json(CATALOGUE_PATH)
    if not isinstance(catalogue, list):
        raise SystemExit("Canonical catalogue must be a JSON array.")
    records = [item for item in catalogue if isinstance(item, dict)]
    by_id = {str(item.get("id") or ""): item for item in records}
    if len(by_id) != len(records):
        raise SystemExit("Canonical catalogue contains duplicate or blank product IDs.")

    changes = 0
    for product_id, expected in EXPECTED.items():
        product = by_id.get(product_id)
        if product is None or product.get("active") is False:
            raise SystemExit(f"Approved active product is missing: {product_id}.")
        if (
            str(product.get("brand") or "").strip() != "TVS Girling"
            or str(product.get("part_number") or product.get("partNumber") or "").strip() != expected["part_number"]
        ):
            raise SystemExit(f"Product identity changed for approved Tata LPT mapping: {product_id}.")

        description = description_map.get(product_id)
        if not isinstance(description, str) or not all(
            phrase in description for phrase in expected["required_description"]
        ):
            raise SystemExit(f"Source-bounded description/variant caveat is missing for {product_id}.")
        # The canonical publisher does not otherwise consume this dated
        # description overlay. Apply the approved, source-bounded description
        # here as well as the vehicle label so preview and production builders
        # produce the same product-page content.
        description_changed = product.get("description") != description
        if description_changed:
            product["description"] = description
            changes += 1

        current = product.get("vehicles")
        if not isinstance(current, list):
            raise SystemExit(f"{product_id} vehicle mapping must be a list.")
        current = [str(value).strip() for value in current if str(value or "").strip()]
        if current == expected["after"]:
            continue
        if current != expected["before"]:
            raise SystemExit(
                f"Refusing to overwrite unexpected vehicle mappings for {product_id}: {current!r}"
            )
        product["vehicles"] = list(expected["after"])
        changes += 1

    if changes:
        write_json(CATALOGUE_PATH, catalogue)

    print(
        "Tata LPT family application overlay passed: "
        f"{len(EXPECTED)} product identities retained; "
        f"{changes} approved description/vehicle fields reconciled; existing Tata 2515/3515 mappings preserved; "
        "exact LPT variant confirmation remains required."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
