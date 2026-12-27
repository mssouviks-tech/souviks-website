#!/usr/bin/env python3
"""Synchronize final localized PDP titles and descriptions from canonical catalogue data."""

from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from application_display import public_applications
from product_page_data import find_product_page_data, replace_product_page_data
from product_seo import build_product_meta_description
from product_title import (
    build_product_page_title,
    seo_product_name_for_title,
    unique_vehicle_title_variants,
)

TATA_PART_NUMBER = re.compile(r"^tata-genuine-(\d{12})-", re.IGNORECASE)
TITLE_TAG = re.compile(r"<title\b[^>]*>[\s\S]*?</title>", re.IGNORECASE)
SOCIAL_TAGS = (
    (
        re.compile(r"""<meta\b(?=[^>]*\bproperty=["']og:title["'])[^>]*>""", re.IGNORECASE),
        "og:title",
    ),
    (
        re.compile(r"""<meta\b(?=[^>]*\bname=["']twitter:title["'])[^>]*>""", re.IGNORECASE),
        "twitter:title",
    ),
)

DESCRIPTION_TAGS = (
    (
        re.compile(r"""<meta\b(?=[^>]*\bname=["']description["'])[^>]*>""", re.IGNORECASE),
        "name",
        "description",
    ),
    (
        re.compile(r"""<meta\b(?=[^>]*\bproperty=["']og:description["'])[^>]*>""", re.IGNORECASE),
        "property",
        "og:description",
    ),
    (
        re.compile(r"""<meta\b(?=[^>]*\bname=["']twitter:description["'])[^>]*>""", re.IGNORECASE),
        "name",
        "twitter:description",
    ),
)


def main() -> None:
    catalogue_path = ROOT / "assets" / "data" / "catalogue-index.json"
    catalogue = json.loads(catalogue_path.read_text(encoding="utf-8"))
    active = [
        item
        for item in catalogue
        if isinstance(item, dict)
        and item.get("active") is not False
        and str(item.get("id") or "").strip()
    ]
    by_id = {str(item["id"]).strip(): item for item in active}
    by_slug = {
        str(item.get("slug") or "").strip(): item
        for item in active
        if str(item.get("slug") or "").strip()
    }
    vehicle_titles = unique_vehicle_title_variants(active)

    changed_pages = 0
    for language in ("en", "hi", "bn"):
        directory = ROOT / language / "products"
        if not directory.is_dir():
            continue

        for page_path in directory.glob("*.html"):
            page = page_path.read_text(encoding="utf-8")
            embedded = {}
            match = find_product_page_data(page)
            if match:
                try:
                    embedded = json.loads(match.group(1))
                except json.JSONDecodeError as exc:
                    raise SystemExit(
                        f"Invalid embedded product data in {page_path.relative_to(ROOT)}: {exc}"
                    ) from exc

            product_id = str(embedded.get("id") or "").strip()
            product = by_id.get(product_id) if product_id else None
            if product is None:
                product = by_slug.get(page_path.stem)
            if product is None:
                continue

            identifier = str(product.get("id") or "").strip()
            canonical_vehicles = product.get("vehicles") or []
            if identifier == "SVKS000981" and any(
                str(vehicle).strip().casefold() == "universal"
                for vehicle in canonical_vehicles
            ):
                raise SystemExit(
                    "SVKS000981 canonical master still contains Universal vehicle fitment "
                    "after the reviewed DEF accuracy overlay."
                )
            brand = str(product.get("brand_name") or product.get("brand") or "").strip()
            name = str(product.get("product_name") or product.get("name") or "").strip()
            part_number = ""
            if not product.get("suppress_public_part_number"):
                slug = str(product.get("slug") or "").strip()
                match = TATA_PART_NUMBER.match(slug)
                part_number = (
                    match.group(1)
                    if match
                    else str(product.get("part_number") or product.get("partNumber") or "").strip()
                )

            concise_name = seo_product_name_for_title(identifier, name)
            title = build_product_page_title(
                brand,
                part_number,
                concise_name,
                vehicle_titles.get(identifier),
            )
            description = build_product_meta_description(
                {
                    **product,
                    "applications": public_applications(product.get("applications")),
                },
                language=language,
            )
            if identifier == "SVKS000981" and "universal" in description.casefold():
                raise SystemExit(
                    "SVKS000981 final meta description still claims Universal fitment."
                )

            title_text = html.escape(title, quote=False)
            title_attr = html.escape(title, quote=True)
            description_attr = html.escape(description, quote=True)
            original = page

            title_matches = list(TITLE_TAG.finditer(page))
            if len(title_matches) != 1:
                raise SystemExit(
                    f"Expected one document title in {page_path.relative_to(ROOT)}; "
                    f"found {len(title_matches)}."
                )
            page = TITLE_TAG.sub(
                lambda _: f"<title>{title_text}</title>",
                page,
                count=1,
            )

            for pattern, label in SOCIAL_TAGS:
                matches = list(pattern.finditer(page))
                if len(matches) > 1:
                    raise SystemExit(
                        f"Expected at most one {label} tag in {page_path.relative_to(ROOT)}; "
                        f"found {len(matches)}."
                    )
                if not matches:
                    continue
                if label == "og:title":
                    replacement = (
                        '<meta\n        property="og:title"\n'
                        f'        content="{title_attr}">'
                    )
                else:
                    replacement = (
                        '<meta\n        name="twitter:title"\n'
                        f'        content="{title_attr}">'
                    )
                page = pattern.sub(lambda _, value=replacement: value, page, count=1)

            # The final metadata projection runs after stock-sheet imports and
            # all PDP rebuilds. Resolve the approved per-SKU description here so
            # an older product shell cannot retain stale fitment wording.
            data_match = find_product_page_data(page)
            if data_match:
                try:
                    embedded = json.loads(data_match.group(1))
                except json.JSONDecodeError as exc:
                    raise SystemExit(
                        f"Invalid embedded product data in {page_path.relative_to(ROOT)}: {exc}"
                    ) from exc
                embedded["seo"] = dict(embedded.get("seo") or {})
                embedded["seo"]["description"] = description
                page = replace_product_page_data(page, embedded)

            for pattern, attribute, label in DESCRIPTION_TAGS:
                matches = list(pattern.finditer(page))
                expected = 1 if label == "description" else 0
                if len(matches) > 1 or (label == "description" and len(matches) != 1):
                    raise SystemExit(
                        f"Expected one {label} tag in {page_path.relative_to(ROOT)}; "
                        f"found {len(matches)}."
                    )
                if not matches:
                    continue
                replacement = (
                    f'<meta\\n        {attribute}="{label}"\\n'
                    f'        content="{description_attr}">'
                )
                page = pattern.sub(lambda _, value=replacement: value, page, count=1)

            if identifier == "SVKS000981" and language == "en":
                print(f"DEF 20L meta-description verified: {description}")

            if page != original:
                page_path.write_text(page, encoding="utf-8")
                changed_pages += 1

            if identifier == "SVKS000981" and language == "en":
                print(f"DEF 20L title verified by final projection: {title}")

    print(f"Canonical product title projection synchronized across {changed_pages} localized PDPs.")


if __name__ == "__main__":
    main()
