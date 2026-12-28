#!/usr/bin/env python3
"""Validate generated Tata Signa SEO copy and links against the active catalogue."""

from __future__ import annotations

import html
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
    vehicle_hero_description,
    vehicle_page_title,
)


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.meta: dict[str, str] = {}
        self.links: list[tuple[str, str]] = []
        self.title_parts: list[str] = []
        self.h1_parts: list[str] = []
        self.in_title = False
        self.in_h1 = False
        self.title_seen = False
        self.h1_seen = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key.casefold(): value or "" for key, value in attrs}
        if tag == "meta":
            key = values.get("name") or values.get("property")
            if key:
                self.meta[key.casefold()] = values.get("content", "")
        elif tag == "link":
            self.links.append((values.get("rel", "").casefold(), values.get("href", "")))
        elif tag == "title" and not self.title_seen:
            self.in_title = True
            self.title_seen = True
        elif tag == "h1" and not self.h1_seen:
            self.in_h1 = True
            self.h1_seen = True

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.in_h1:
            self.h1_parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag == "h1":
            self.in_h1 = False

    @property
    def title(self) -> str:
        return " ".join("".join(self.title_parts).split())

    @property
    def h1(self) -> str:
        return " ".join("".join(self.h1_parts).split())

    @property
    def canonical(self) -> str:
        return next((href for rel, href in self.links if "canonical" in rel.split()), "")


def main() -> None:
    vehicles = json.loads((ROOT / "assets/data/vehicles.json").read_text(encoding="utf-8"))
    catalogue = json.loads((ROOT / "assets/data/catalogue-index.json").read_text(encoding="utf-8"))
    vehicle = next((item for item in vehicles if item.get("id") == "tata-signa"), None)
    if vehicle is None:
        raise SystemExit("Tata Signa record is missing from vehicles.json")

    products = [
        product
        for product in catalogue
        if product.get("active") is not False
        and any(str(value).strip().casefold() == "tata signa" for value in (product.get("vehicles") or []))
    ]
    compatibility = json.loads(
        (ROOT / "assets/data/vehicle-compatibility-overrides-2026-12-05.json").read_text(encoding="utf-8")
    )
    compatibility_overrides = compatibility.get("product_vehicle_overrides", {})
    if compatibility_overrides.get("SVKS000335") != []:
        raise SystemExit("SVKS000335 must retain its reviewed empty vehicle-compatibility override.")
    if len(products) != 95:
        raise SystemExit(f"Expected 95 active Tata Signa products after reviewed compatibility exclusions; found {len(products)}")
    active_product_ids = {str(product.get("id") or "") for product in products}
    expected_vehicle_product_ids = set(str(value) for value in (vehicle.get("products") or []))
    if active_product_ids != expected_vehicle_product_ids:
        raise SystemExit("Tata Signa vehicle master product IDs differ from the active catalogue compatibility mapping.")
    if "SVKS000335" in active_product_ids:
        raise SystemExit("SVKS000335 is explicitly excluded from Tata Signa compatibility and must not appear on its vehicle page.")
    if vehicle.get("product_count") != len(products):
        raise SystemExit("Tata Signa vehicle master count differs from its active catalogue compatibility mapping.")

    category_counts = Counter(
        str(product.get("category_id") or "").strip()
        for product in products
        if str(product.get("category_id") or "").strip()
    )
    if len(category_counts) != 10:
        raise SystemExit(f"Expected 10 active Tata Signa categories; found {len(category_counts)}")

    page_path = ROOT / "en/vehicles/tata-signa.html"
    page = page_path.read_text(encoding="utf-8")
    parser = PageParser()
    parser.feed(page)

    expected_title = vehicle_page_title("Tata Signa", "en")
    expected_meta = entity_meta_description("vehicle", vehicle, products, "en")
    expected_hero = vehicle_hero_description(
        "tata-signa",
        len(products),
        len(category_counts),
        vehicle.get("description", ""),
        products,
    )

    if parser.title != expected_title:
        raise SystemExit(f"Unexpected Tata Signa title: {parser.title!r}")
    if parser.h1 != "Tata Signa":
        raise SystemExit(f"Unexpected Tata Signa H1: {parser.h1!r}")
    if parser.meta.get("description") != expected_meta:
        raise SystemExit(
            "Tata Signa meta description differs from the catalogue-derived expected copy: "
            f"{parser.meta.get('description')!r}"
        )
    if parser.canonical != "https://www.souviks.co.in/en/vehicles/tata-signa":
        raise SystemExit(f"Unexpected Tata Signa canonical: {parser.canonical!r}")
    if html.escape(expected_hero, quote=True) not in page:
        raise SystemExit("Generated Tata Signa first-screen copy differs from the catalogue-backed expected copy.")
    if "SVKS000335" in page or "P32151D" in page:
        raise SystemExit("Tata Signa page still displays a product excluded by the reviewed compatibility manifest.")

    expected_navigation = entity_group_navigation("vehicle", vehicle, products, "en")
    if expected_navigation not in page:
        raise SystemExit("Generated Tata Signa quick navigation differs from its current catalogue groups.")

    navigation_targets = re.findall(r'href="#([^"]+)"', expected_navigation)
    for target in navigation_targets:
        if f'id="{target}"' not in page:
            raise SystemExit(f"Tata Signa quick-navigation target is missing: {target}")

    for language in ("hi", "bn"):
        localized_path = ROOT / language / "vehicles/tata-signa.html"
        localized_page = localized_path.read_text(encoding="utf-8")
        localized_parser = PageParser()
        localized_parser.feed(localized_page)
        if localized_parser.h1 != "Tata Signa":
            raise SystemExit(f"{language} Tata Signa H1 changed unexpectedly.")
        expected_canonical = f"https://www.souviks.co.in/{language}/vehicles/tata-signa"
        if localized_parser.canonical != expected_canonical:
            raise SystemExit(f"{language} Tata Signa canonical changed unexpectedly.")
        expected_localized_meta = entity_meta_description("vehicle", vehicle, products, language)
        if localized_parser.meta.get("description") != expected_localized_meta:
            raise SystemExit(f"{language} Tata Signa meta description is not synchronized with the 95-product catalogue.")
        expected_localized_hero = localized_entity_description("vehicle", vehicle, products, language)
        if html.escape(expected_localized_hero, quote=True) not in localized_page:
            raise SystemExit(f"{language} Tata Signa first-screen copy is not localized or is stale.")
        if "SVKS000335" in localized_page or "P32151D" in localized_page:
            raise SystemExit(f"{language} Tata Signa page still displays the excluded SVKS000335 product.")

    print(
        "Tata Signa generated SEO output passed: "
        f"{len(products)} products, {len(category_counts)} categories, "
        f"{len(navigation_targets)} valid priority navigation anchors."
    )


if __name__ == "__main__":
    main()
