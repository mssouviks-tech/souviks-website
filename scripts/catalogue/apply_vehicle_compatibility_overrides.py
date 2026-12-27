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



def approved_vehicle_mapping_state(
    product_id: str,
    current: list[str],
    expected: dict[str, Any],
    canonical_product: dict[str, Any],
) -> bool:
    """Accept the reviewed before/after state, plus one evidence-backed partial state.

    SVKS000482 currently has only the owner-approved broad Tata LPT label in
    some catalogue projections. Its canonical application evidence still names
    Tata 2515 and Tata 3515, and the 25 December owner decision explicitly says
    to preserve those applications while adding Tata LPT. Restore the complete
    approved list only when that exact evidence is still present.
    """
    if current in (expected["before"], expected["after"]):
        return True
    if product_id != "SVKS000482" or current != ["Tata LPT"]:
        return False
    # The preceding source-description override step has already verified
    # this exact owner-approved description against the review manifest.
    # It is the durable evidence at this point in the candidate pipeline.
    approved_description = str(canonical_product.get("description") or "")
    return all(
        phrase in approved_description
        for phrase in expected["required_description"]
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

    products_path = ROOT / "assets" / "data" / "products.json"
    search_path = ROOT / "assets" / "data" / "search.json"
    products = read_json(products_path)
    search = read_json(search_path)
    if not isinstance(products, list) or not isinstance(search, list):
        raise SystemExit("Public product and search projections must be JSON arrays.")

    products_by_id: dict[str, list[dict[str, Any]]] = {}
    for record in products:
        if isinstance(record, dict):
            identifier = str(record.get("id") or "").strip()
            if identifier:
                products_by_id.setdefault(identifier, []).append(record)

    search_by_id: dict[str, list[dict[str, Any]]] = {}
    for record in search:
        if isinstance(record, dict) and record.get("type") == "product":
            identifier = str(record.get("id") or "").strip()
            if identifier:
                search_by_id.setdefault(identifier, []).append(record)

    canonical_changes = 0
    product_projection_changes = 0
    search_projection_changes = 0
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
        if product.get("description") != description:
            raise SystemExit(
                f"{product_id} must receive its reviewed source-bounded description before vehicle mapping."
            )

        current = product.get("vehicles")
        if not isinstance(current, list):
            raise SystemExit(f"{product_id} canonical vehicle mapping must be a list.")
        current = [str(value).strip() for value in current if str(value or "").strip()]
        if not approved_vehicle_mapping_state(product_id, current, expected, product):
            raise SystemExit(
                f"Refusing to overwrite unexpected canonical vehicle mappings for {product_id}: {current!r}"
            )
        if current != expected["after"]:
            product["vehicles"] = list(expected["after"])
            canonical_changes += 1

        public_records = products_by_id.get(product_id, [])
        if len(public_records) != 1 or public_records[0].get("active") is False:
            raise SystemExit(
                f"{product_id} must have exactly one active public products.json projection."
            )
        public_record = public_records[0]
        public_vehicles = public_record.get("vehicles")
        if not isinstance(public_vehicles, list):
            raise SystemExit(f"{product_id} public products.json vehicle mapping must be a list.")
        public_vehicles = [str(value).strip() for value in public_vehicles if str(value or "").strip()]
        if not approved_vehicle_mapping_state(product_id, public_vehicles, expected, product):
            raise SystemExit(
                f"Refusing to overwrite unexpected products.json vehicle mappings for {product_id}: {public_vehicles!r}"
            )
        if public_vehicles != expected["after"]:
            public_record["vehicles"] = list(expected["after"])
            product_projection_changes += 1

        search_records = search_by_id.get(product_id, [])
        if len(search_records) != 1:
            raise SystemExit(
                f"{product_id} must have exactly one product-search projection."
            )
        search_record = search_records[0]
        search_vehicles = search_record.get("vehicles")
        if not isinstance(search_vehicles, list):
            raise SystemExit(f"{product_id} product-search vehicle mapping must be a list.")
        search_vehicles = [str(value).strip() for value in search_vehicles if str(value or "").strip()]
        if not approved_vehicle_mapping_state(product_id, search_vehicles, expected, product):
            raise SystemExit(
                f"Refusing to overwrite unexpected search.json vehicle mappings for {product_id}: {search_vehicles!r}"
            )
        if search_vehicles != expected["after"]:
            search_record["vehicles"] = list(expected["after"])
            search_projection_changes += 1
        keywords = search_record.get("keywords")
        if not isinstance(keywords, list):
            keywords = []
        if "Tata LPT" not in [str(value).strip() for value in keywords]:
            search_record["keywords"] = [*keywords, "Tata LPT"]

    # Persist only after all canonical and public projection records pass their
    # identity and before/after guards. This keeps the approved mapping atomic.
    write_json(CATALOGUE_PATH, catalogue)
    write_json(products_path, products)
    write_json(search_path, search)

    print(
        "Tata LPT family application overlay passed: "
        f"{len(EXPECTED)} product identities retained; "
        f"{canonical_changes} canonical, {product_projection_changes} public product and "
        f"{search_projection_changes} search vehicle mappings updated; "
        "existing Tata 2515/3515 applications preserved; exact LPT variant confirmation remains required."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
