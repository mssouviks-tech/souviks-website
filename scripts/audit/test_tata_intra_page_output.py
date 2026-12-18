#!/usr/bin/env python3
"""Validate generated Tata Intra SEO output against the active catalogue and fitment notes."""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import (  # noqa: E402
    entity_group_navigation,
    entity_meta_description,
    localized_entity_description,
    tata_intra_pending_spring_pin_count,
    tata_intra_variant_labels,
    vehicle_hero_description,
    vehicle_page_title,
)


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.meta: dict[str, str] = {}
        self.links: list[tuple[str, str, str]] = []
        self.title_parts: list[str] = []
        self.h1_parts: list[str] = []
        self.summary_parts: list[str] = []
        self.in_title = False
        self.in_h1 = False
        self.in_vehicle_info = False
        self.in_summary = False
        self.title_seen = False
        self.h1_seen = False
        self.summary_seen = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key.casefold(): value or "" for key, value in attrs}
        if tag == "meta":
            key = values.get("name") or values.get("property")
            if key:
                self.meta[key.casefold()] = values.get("content", "")
        elif tag == "link":
            self.links.append((
                values.get("rel", "").casefold(),
                values.get("href", ""),
                values.get("hreflang", "").casefold(),
            ))
        elif tag == "title" and not self.title_seen:
            self.in_title = True
            self.title_seen = True
        elif tag == "div" and "vehicle-info" in values.get("class", "").split():
            self.in_vehicle_info = True
        elif tag == "h1" and self.in_vehicle_info and not self.h1_seen:
            self.in_h1 = True
            self.h1_seen = True
        elif tag == "p" and self.in_vehicle_info and not self.summary_seen:
            self.in_summary = True
            self.summary_seen = True

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.in_h1:
            self.h1_parts.append(data)
        if self.in_summary:
            self.summary_parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag == "h1":
            self.in_h1 = False
        elif tag == "p":
            self.in_summary = False
        elif tag == "div" and self.in_vehicle_info:
            self.in_vehicle_info = False

    @property
    def title(self) -> str:
        return " ".join("".join(self.title_parts).split())

    @property
    def h1(self) -> str:
        return " ".join("".join(self.h1_parts).split())

    @property
    def summary(self) -> str:
        return " ".join("".join(self.summary_parts).split())

    @property
    def canonical(self) -> str:
        return next((href for rel, href, _ in self.links if "canonical" in rel.split()), "")

    @property
    def alternates(self) -> dict[str, str]:
        return {
            language: href for rel, href, language in self.links
            if "alternate" in rel.split() and language
        }


def main() -> None:
    vehicles = json.loads((ROOT / "assets/data/vehicles.json").read_text(encoding="utf-8"))
    catalogue = json.loads((ROOT / "assets/data/catalogue-index.json").read_text(encoding="utf-8"))
    vehicle = next((item for item in vehicles if item.get("id") == "tata-intra"), None)
    if vehicle is None:
        raise SystemExit("Tata Intra record is missing from vehicles.json")

    vehicle_product_ids = {
        str(value).strip() for value in (vehicle.get("products") or []) if str(value).strip()
    }
    if len(vehicle_product_ids) != 14:
        raise SystemExit(f"Expected 14 unique Tata Intra product IDs; found {len(vehicle_product_ids)}")

    product_by_id = {
        str(product.get("id") or "").strip(): product
        for product in catalogue if str(product.get("id") or "").strip()
    }
    missing_ids = vehicle_product_ids - set(product_by_id)
    if missing_ids:
        raise SystemExit(f"Vehicle master references missing catalogue IDs: {sorted(missing_ids)[:10]}")

    products = [
        product_by_id[product_id]
        for product_id in sorted(vehicle_product_ids)
        if product_by_id[product_id].get("active") is not False
    ]
    if len(products) != 14:
        raise SystemExit(f"Expected 14 active Tata Intra products; found {len(products)}")

    category_counts = Counter(
        str(product.get("category_name") or "").strip()
        for product in products if str(product.get("category_name") or "").strip()
    )
    expected_categories = {
        "Suspension & Steering": 7,
        "Clutch Parts": 4,
        "Brakes": 2,
        "Filters": 1,
    }
    if dict(category_counts) != expected_categories:
        raise SystemExit(f"Unexpected Tata Intra category coverage: {dict(category_counts)!r}")

    priced_count = sum(
        1 for product in products
        if isinstance(product.get("selling_price"), (int, float))
        and product.get("selling_price") > 0
    )
    if priced_count != 14:
        raise SystemExit(f"Expected all 14 Tata Intra listings to have positive prices; found {priced_count}")

    variants = set(tata_intra_variant_labels(products))
    if variants != {"V10", "V20", "V30"}:
        raise SystemExit(f"Expected explicit V10/V20/V30 product mappings; found {sorted(variants)!r}")
    if not any("Tata Intra" in (product.get("vehicles") or []) for product in products):
        raise SystemExit("Expected some products to retain a broader Tata Intra mapping.")

    pending_spring_pins = tata_intra_pending_spring_pin_count(products)
    if pending_spring_pins != 1:
        raise SystemExit(
            "Expected one spring-pin listing with supplier/OE confirmation pending; "
            f"found {pending_spring_pins}."
        )

    expected_hero = vehicle_hero_description(
        "tata-intra",
        len(products),
        len(category_counts),
        vehicle.get("description", ""),
        products,
    )
    if vehicle.get("description") != expected_hero:
        raise SystemExit("Tata Intra vehicle description is not synchronized with the canonical hero generator.")
    if vehicle.get("seo", {}).get("description") != expected_hero:
        raise SystemExit("Tata Intra SEO description is not synchronized with the canonical hero.")
    if not all(value in expected_hero for value in (
        "Tata Intra V10", "Tata Intra V20", "Tata Intra V30",
        "One spring-pin listing", "supplier/OE fitment confirmation",
    )):
        raise SystemExit("Tata Intra first-screen copy is missing a variant or fitment qualification.")
    if any(product.get("part_number") and product.get("part_number") in expected_hero for product in products):
        raise SystemExit("Tata Intra first-screen copy unexpectedly exposes product references.")

    expected_navigation = entity_group_navigation("vehicle", vehicle, products, "en")
    expected_alternates = {
        "en-in": "https://www.souviks.co.in/en/vehicles/tata-intra",
        "bn-in": "https://www.souviks.co.in/bn/vehicles/tata-intra",
        "hi-in": "https://www.souviks.co.in/hi/vehicles/tata-intra",
        "x-default": "https://www.souviks.co.in/en/vehicles/tata-intra",
    }

    for language in ("en", "hi", "bn"):
        page_path = ROOT / language / "vehicles/tata-intra.html"
        page = page_path.read_text(encoding="utf-8")
        parser = PageParser()
        parser.feed(page)

        expected_title = vehicle_page_title("Tata Intra", language)
        expected_meta = entity_meta_description("vehicle", vehicle, products, language)
        expected_summary = localized_entity_description("vehicle", vehicle, products, language)
        expected_canonical = f"https://www.souviks.co.in/{language}/vehicles/tata-intra"

        if parser.title != expected_title:
            raise SystemExit(f"{language} Tata Intra title changed unexpectedly: {parser.title!r}")
        if parser.h1 != "Tata Intra":
            raise SystemExit(f"{language} Tata Intra H1 changed unexpectedly: {parser.h1!r}")
        if parser.meta.get("description") != expected_meta:
            raise SystemExit(f"{language} Tata Intra meta description differs from the canonical generator.")
        if parser.meta.get("og:description") != expected_meta:
            raise SystemExit(f"{language} Tata Intra Open Graph description differs from the canonical generator.")
        if parser.meta.get("twitter:description") != expected_meta:
            raise SystemExit(f"{language} Tata Intra Twitter description differs from the canonical generator.")
        if parser.summary != expected_summary:
            raise SystemExit(f"{language} Tata Intra first-screen summary differs from the canonical generator.")
        if parser.canonical != expected_canonical:
            raise SystemExit(f"{language} Tata Intra canonical changed unexpectedly: {parser.canonical!r}")
        if parser.alternates != expected_alternates:
            raise SystemExit(f"{language} Tata Intra hreflang alternates changed unexpectedly.")
        if "noindex" in parser.meta.get("robots", "").casefold():
            raise SystemExit(f"{language} Tata Intra page unexpectedly became noindex.")
        if len(expected_meta) > 158:
            raise SystemExit(f"{language} Tata Intra meta description exceeds 158 characters.")

        if language == "en":
            if expected_navigation not in page:
                raise SystemExit("English Tata Intra browse navigation is not synchronized with catalogue groups.")
            for target in re.findall(r'href="#([^"]+)"', expected_navigation):
                if f'id="{target}"' not in page:
                    raise SystemExit(f"Tata Intra navigation target is missing: {target}")
            if "Products: 14" not in page:
                raise SystemExit("English Tata Intra visible product count is stale.")

    print(
        "Tata Intra generated SEO output passed: "
        f"{len(products)} active listings, {len(category_counts)} categories, "
        f"{priced_count} priced listings, V10/V20/V30 fitment caveat and EN/HI/BN metadata."
    )


if __name__ == "__main__":
    main()
