#!/usr/bin/env python3
"""Apply the source-backed Tata Genuine DEF description and fitment correction."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets" / "data" / "catalogue-index.json"
PRODUCT_ID = "SVKS000981"
PART_NUMBER = "886399000003"

DESCRIPTION = (
    "Tata Genuine Diesel Exhaust Fluid (DEF) 20 L is a consumable for diesel vehicles "
    "equipped with Selective Catalytic Reduction (SCR) exhaust-aftertreatment systems. "
    "It is injected into the exhaust stream to support the reduction of nitrogen oxides "
    "(NOx) into nitrogen and water. Use only the DEF specification recommended by the "
    "vehicle manufacturer."
)
APPLICATIONS = [
    "Diesel Exhaust Fluid (DEF)",
    "Selective Catalytic Reduction (SCR) exhaust-aftertreatment system",
    (
        "Fitment qualification (catalogue-only audit, 8 November 2026): the prior "
        "“Universal” vehicle label is not supported by vehicle-specific fitment "
        "evidence. Confirm the DEF specification against the vehicle manufacturer's "
        "requirements; no all-makes/all-models vehicle fitment is asserted."
    ),
]


def main() -> None:
    catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    matches = [
        product for product in catalogue
        if isinstance(product, dict) and product.get("id") == PRODUCT_ID
    ]
    if len(matches) != 1:
        raise SystemExit(f"Expected exactly one {PRODUCT_ID} record; found {len(matches)}")

    product = matches[0]
    if str(product.get("part_number") or "").strip() != PART_NUMBER:
        raise SystemExit(f"{PRODUCT_ID}: part identity does not match the reviewed DEF record")
    if str(product.get("product_name") or product.get("name") or "").casefold() != "tata genuine def 20l bucket":
        raise SystemExit(f"{PRODUCT_ID}: product identity changed; review required")

    already_correct = (
        product.get("description") == DESCRIPTION
        and product.get("applications") == APPLICATIONS
        and product.get("vehicles") == []
    )
    if already_correct:
        print(f"{PRODUCT_ID}: source correction already applied.")
        return

    previous_description = str(product.get("description") or "")
    previous_vehicles = product.get("vehicles")
    if (
        "lubrication and fluid-maintenance system" not in previous_description.casefold()
        or previous_vehicles != ["Universal"]
    ):
        raise SystemExit(
            f"{PRODUCT_ID}: current description/fitment differs from the reviewed source state; "
            "refusing to overwrite an unexpected record."
        )

    previous_applications = product.get("applications")
    if not isinstance(previous_applications, list) or not any(
        "fitment qualification" in str(value).casefold()
        for value in previous_applications
    ):
        raise SystemExit(f"{PRODUCT_ID}: expected 8 November fitment audit note is missing.")

    product["description"] = DESCRIPTION
    product["applications"] = APPLICATIONS
    product["vehicles"] = []

    CATALOGUE_PATH.write_text(
        json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"{PRODUCT_ID}: corrected DEF/SCR application description; "
        "removed unsupported Universal vehicle fitment; retained internal audit qualification."
    )


if __name__ == "__main__":
    main()
