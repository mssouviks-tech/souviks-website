#!/usr/bin/env python3
"""Reconcile approved compact product-title overrides in generated localized PDPs.

The catalogue remains the source of product identity. This pass changes only
HTML title metadata for products with an explicit, reviewed SEO title override.
"""
from __future__ import annotations

import html
import json
import re
from pathlib import Path

from product_title import build_product_page_title, seo_product_name_for_title

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets" / "data" / "catalogue-index.json"
LANGUAGES = ("en", "hi", "bn")
META_TAG_RE = re.compile(r"<meta\b[^>]*>", flags=re.I)
TITLE_RE = re.compile(r"<title\b[^>]*>[\s\S]*?</title\s*>", flags=re.I)


def replace_meta_title(source: str, attribute: str, title_attr: str) -> tuple[str, int]:
    pattern = re.compile(
        rf"""(<meta\b(?=[^>]*\b{attribute}=["'])[^>]*\bcontent=["'])[^"']*(["'][^>]*>)""",
        flags=re.I,
    )
    return pattern.subn(
        lambda match: match.group(1) + title_attr + match.group(2),
        source,
        count=1,
    )


def main() -> None:
    records = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    if not isinstance(records, list):
        raise SystemExit("Canonical catalogue must be a JSON array.")

    targets = [
        product for product in records
        if isinstance(product, dict)
        and str(product.get("id") or "").strip() in {"SVKS000981", "SVKS000188"}
    ]
    expected_ids = {"SVKS000981", "SVKS000188"}
    found_ids = {str(product.get("id") or "").strip() for product in targets}
    if found_ids != expected_ids:
        raise SystemExit(f"Expected approved compact-title records {sorted(expected_ids)}, found {sorted(found_ids)}")

    changed = 0
    for product in targets:
        product_id = str(product.get("id") or "").strip()
        part = str(product.get("part_number") or "").strip()
        brand = str(product.get("brand_name") or product.get("brand") or "").strip()
        name = str(product.get("product_name") or product.get("name") or "").strip()
        slug = str(product.get("slug") or "").strip()
        if not all((part, brand, name, slug)):
            raise SystemExit(f"{product_id}: missing verified product identity for title reconciliation")

        title_name = seo_product_name_for_title(product_id, name)
        title = build_product_page_title(brand, part, title_name)
        if product_id == "SVKS000981" and "DEF 20L Bucket" not in title:
            raise SystemExit(f"{product_id}: approved title override did not retain 'DEF 20L Bucket': {title!r}")
        title_text = html.escape(title, quote=False)
        title_attr = html.escape(title, quote=True)

        for language in LANGUAGES:
            path = ROOT / language / "products" / f"{slug}.html"
            if not path.is_file():
                raise SystemExit(f"Missing generated product page: {path.relative_to(ROOT)}")
            source = path.read_text(encoding="utf-8")
            updated, title_count = TITLE_RE.subn(f"<title>{title_text}</title>", source, count=1)
            updated, og_count = replace_meta_title(updated, "property", title_attr)
            updated, twitter_count = replace_meta_title(updated, "name", title_attr)
            if title_count != 1 or og_count != 1 or twitter_count != 1:
                raise SystemExit(
                    f"{path.relative_to(ROOT)}: expected title/og:title/twitter:title once; "
                    f"found {title_count}/{og_count}/{twitter_count}"
                )
            if updated != source:
                path.write_text(updated, encoding="utf-8")
                changed += 1

    print(
        f"Approved compact product titles synchronized in {changed} localized PDPs "
        f"for {len(targets)} evidence-backed products."
    )


if __name__ == "__main__":
    main()
