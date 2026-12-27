#!/usr/bin/env python3
"""Apply the dated owner-approved availability declaration to the canonical catalogue."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets" / "data" / "catalogue-index.json"
APPROVAL_PATH = ROOT / "assets" / "data" / "product-availability-approval-2026-12-23.json"
FIELDS = ("availability", "availability_status", "stock_status")
EXPECTED_STATUS = "In Stock"


def main() -> None:
    try:
        approval = json.loads(APPROVAL_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid owner availability approval manifest: {exc}") from exc

    if not isinstance(approval, dict) or approval.get("schema_version") != 1:
        raise SystemExit("Owner availability approval manifest has an unsupported schema")
    if approval.get("approved_on") != "2026-12-23":
        raise SystemExit("Owner availability approval date is not recognised")
    if not str(approval.get("approval_source") or "").strip():
        raise SystemExit("Owner availability approval source is missing")
    expected_count = approval.get("record_count")
    product_ids = approval.get("product_ids")
    if (
        not isinstance(expected_count, int)
        or isinstance(expected_count, bool)
        or expected_count <= 0
        or not isinstance(product_ids, list)
        or len(product_ids) != expected_count
        or any(not isinstance(pid, str) or not pid.strip() for pid in product_ids)
        or len(set(product_ids)) != len(product_ids)
    ):
        raise SystemExit("Owner availability approval has an invalid product ID snapshot")
    if any(approval.get(field) != EXPECTED_STATUS for field in FIELDS):
        raise SystemExit("Owner availability approval must declare In Stock in all three fields")

    try:
        catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid canonical catalogue index: {exc}") from exc
    if not isinstance(catalogue, list):
        raise SystemExit("Canonical catalogue index must be a JSON array")

    active = [p for p in catalogue if isinstance(p, dict) and p.get("active") is not False]
    active_ids = [str(p.get("id") or "").strip() for p in active]
    if any(not pid for pid in active_ids) or len(active_ids) != len(set(active_ids)):
        raise SystemExit("Canonical active catalogue contains a missing or duplicate product ID")

    approved_ids = set(product_ids)
    current_ids = set(active_ids)
    if current_ids != approved_ids:
        missing = sorted(approved_ids - current_ids)
        unapproved = sorted(current_ids - approved_ids)
        raise SystemExit(
            "Active catalogue no longer matches the dated owner approval snapshot "
            f"(missing={missing[:10]}, unapproved={unapproved[:10]}). "
            "Obtain a new approval rather than silently extending the declaration."
        )

    changed = 0
    for product in active:
        for field in FIELDS:
            if product.get(field) != EXPECTED_STATUS:
                product[field] = EXPECTED_STATUS
                changed += 1

    if changed:
        CATALOGUE_PATH.write_text(
            json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    print(
        f"Owner availability approval PASS — {len(active)} active products; "
        f"{len(active) * len(FIELDS)} availability fields verified as In Stock; "
        f"{changed} field values updated."
    )


if __name__ == "__main__":
    main()
