#!/usr/bin/env python3
"""Regression checks for the reviewed SVKS000142 SEO slug correction."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PRODUCT_ID = "SVKS000142"
NEW_SLUG = "50-mm-bell-crank-washer-6mm-thickness"
OLD_SLUG = "45-mm-bell-crank-washer-6mm-thickness"


def one_record(path: Path) -> dict:
    rows = json.loads(path.read_text(encoding="utf-8"))
    matches = [row for row in rows if isinstance(row, dict) and row.get("id") == PRODUCT_ID]
    if len(matches) != 1:
        raise SystemExit(f"{path}: expected one {PRODUCT_ID} record, found {len(matches)}")
    return matches[0]


def main() -> None:
    master = one_record(ROOT / "assets/data/catalogue-index.json")
    projection = one_record(ROOT / "assets/data/products.json")
    search_projection = one_record(ROOT / "assets/data/search.json")

    for label, record in (("catalogue-index", master), ("products projection", projection)):
        if record.get("slug") != NEW_SLUG:
            raise SystemExit(f"{label}: expected slug {NEW_SLUG!r}, got {record.get('slug')!r}")
        if str(record.get("name") or "").strip() != "50 mm Bell Crank Washer 6mm Thickness":
            raise SystemExit(f"{label}: product identity does not match the approved record")

    if search_projection.get("slug") != NEW_SLUG:
        raise SystemExit(f"search projection: expected slug {NEW_SLUG!r}, got {search_projection.get('slug')!r}")
    if search_projection.get("url") != f"/en/products/{NEW_SLUG}":
        raise SystemExit("search projection URL does not match the canonical product slug")

    for language in ("en", "hi", "bn"):
        product_dir = ROOT / language / "products"
        if not (product_dir / f"{NEW_SLUG}.html").is_file():
            raise SystemExit(f"{language}: generated PDP missing for {NEW_SLUG}")
        if (product_dir / f"{OLD_SLUG}.html").exists():
            raise SystemExit(f"{language}: stale PDP still exists for {OLD_SLUG}")

    redirects = (ROOT / "_redirects").read_text(encoding="utf-8")
    for language in ("en", "hi", "bn"):
        old_path = f"/{language}/products/{OLD_SLUG}"
        new_path = f"/{language}/products/{NEW_SLUG}"
        if old_path not in redirects or new_path not in redirects:
            raise SystemExit(f"Missing {language} legacy redirect from old slug to new slug")

    product_sitemap = (ROOT / "sitemaps/products.xml").read_text(encoding="utf-8")
    for language in ("en", "hi", "bn"):
        expected_url = f"https://www.souviks.co.in/{language}/products/{NEW_SLUG}"
        if expected_url not in product_sitemap:
            raise SystemExit(f"Product sitemap missing {language} URL for {NEW_SLUG}")

    print("SVKS000142 SEO slug, localized PDPs, legacy redirects and sitemap are aligned.")


if __name__ == "__main__":
    main()
