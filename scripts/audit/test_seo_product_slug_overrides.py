#!/usr/bin/env python3
"""Draft-stage source contract for the SVKS000142 50 mm × 6 mm washer correction.

The full catalogue release gate builds the generated PDPs and runs the
legacy-product redirect contract. This lightweight draft check validates the
canonical inputs before that full gate is enabled.
"""
from __future__ import annotations

import ast
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PRODUCT_ID = "SVKS000142"
OLD_SLUG = "45-mm-bell-crank-washer-6mm-thickness"
NEW_SLUG = "50-mm-bell-crank-washer-6mm-thickness"
LANGUAGES = ("en", "hi", "bn")


def read_json(relative_path: str):
    return json.loads((ROOT / relative_path).read_text(encoding="utf-8"))


def find_record(records, product_id: str):
    if isinstance(records, list):
        return next((item for item in records if isinstance(item, dict) and item.get("id") == product_id), None)
    if isinstance(records, dict):
        if records.get("id") == product_id:
            return records
        for value in records.values():
            found = find_record(value, product_id)
            if found is not None:
                return found
    return None


def read_slug_overrides() -> dict:
    source = (ROOT / "scripts/catalogue/build.py").read_text(encoding="utf-8")
    tree = ast.parse(source)
    matches = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and any(
            isinstance(target, ast.Name) and target.id == "slug_overrides"
            for target in node.targets
        ):
            matches.append(ast.literal_eval(node.value))
    assert len(matches) == 1, "build.py must expose exactly one canonical slug_overrides mapping"
    return matches[0]


def read_concrete_redirects() -> dict[str, tuple[str, str]]:
    rules = {}
    for line_number, line in enumerate(
        (ROOT / "_redirects").read_text(encoding="utf-8").splitlines(), start=1
    ):
        parts = line.split()
        if not parts or parts[0].startswith("#"):
            continue
        assert len(parts) >= 3, f"_redirects:{line_number}: malformed rule"
        source, destination, status = parts[:3]
        if any(token in source for token in (":splat", ":lang", ":slug", "*")):
            continue
        assert source not in rules or rules[source] == (destination, status), (
            f"_redirects:{line_number}: conflicting duplicate source {source}"
        )
        rules[source] = (destination, status)
    return rules


def main() -> None:
    catalogue = read_json("assets/data/catalogue-index.json")
    product = find_record(catalogue, PRODUCT_ID)
    assert product is not None and product.get("active") is True, (
        f"{PRODUCT_ID} must remain an active catalogue product"
    )
    assert product.get("product_name") == "50 mm Bell Crank Washer 6mm Thickness"
    dimensions = {
        str(item.get("name") or ""): item.get("value_mm")
        for item in (product.get("dimension_specs_mm") or [])
        if isinstance(item, dict)
    }
    assert dimensions.get("Specified washer size") == 50
    assert dimensions.get("Washer thickness") == 6
    assert not product.get("vehicles"), "Do not assert unverified vehicle-specific fitment"

    overrides = read_json("assets/data/catalogue-sku-audit-overrides-2026-12-05.json")
    override = find_record(overrides, PRODUCT_ID)
    fields = (override or {}).get("fields") or {}
    description = str(fields.get("description") or "")
    assert "50 mm" in description and "6 mm" in description, (
        "The canonical SKU override description must retain both measured dimensions"
    )
    assert " mm ×  mm" not in description, "Description contains an unresolved measurement placeholder"
    assert fields.get("vehicles") == [], "The SKU override must not invent vehicle fitment"
    applications = fields.get("applications") or []
    assert any("no vehicle-specific fitment is asserted" in str(item).casefold() for item in applications), (
        "The SKU override must retain the explicit fitment qualification"
    )

    slug_overrides = read_slug_overrides()
    assert slug_overrides.get(PRODUCT_ID) == NEW_SLUG, (
        "The canonical catalogue builder must correct the old 45 mm slug"
    )

    rules = read_concrete_redirects()
    expected = [
        (f"/products/{OLD_SLUG}", f"/en/products/{NEW_SLUG}"),
        (f"/products/{OLD_SLUG}.html", f"/en/products/{NEW_SLUG}"),
    ]
    for language in LANGUAGES:
        expected.extend([
            (f"/{language}/products/{OLD_SLUG}", f"/{language}/products/{NEW_SLUG}"),
            (f"/{language}/products/{OLD_SLUG}.html", f"/{language}/products/{NEW_SLUG}"),
        ])
    for source, destination in expected:
        assert rules.get(source) == (destination, "301"), (
            f"Expected direct 301 redirect missing: {source} -> {destination}"
        )
        assert destination not in rules, f"Redirect chain detected: {source} -> {destination}"

    print(
        "SVKS000142 source SEO contract PASS — verified 50 mm × 6 mm dimensions, "
        "no vehicle-specific fitment, canonical slug override and 8 direct 301 routes."
    )


if __name__ == "__main__":
    main()
