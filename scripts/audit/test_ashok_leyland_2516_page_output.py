#!/usr/bin/env python3
"""Validate generated Ashok Leyland 2516 SEO output in all supported locales."""
from __future__ import annotations

import json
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
    vehicle = next((item for item in vehicles if item.get("id") == "ashok-leyland-2516"), None)
    if vehicle is None:
        raise SystemExit("Ashok Leyland 2516 record is missing from vehicles.json")

    vehicle_product_ids = {
        str(value).strip() for value in (vehicle.get("products") or []) if str(value).strip()
    }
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
    category_counts = Counter(
        str(product.get("category_id") or "").strip()
        for product in products if str(product.get("category_id") or "").strip()
    )
    priced_count = sum(
        1 for product in products
        if isinstance(product.get("selling_price"), (int, float))
        and product.get("selling_price") > 0
    )
    compatibility_manifest = json.loads(
        (ROOT / "assets/data/vehicle-compatibility-overrides-2026-12-05.json").read_text(encoding="utf-8")
    )
    compatibility_overrides = compatibility_manifest.get("product_vehicle_overrides", {})
    reviewed_exclusions = {
        "SVKS000945", "SVKS001146", "SVKS000869", "SVKS000875",
        "SVKS000284", "SVKS000291", "SVKS000292", "SVKS000647",
    }
    invalid_exclusions = sorted(
        product_id for product_id in reviewed_exclusions
        if compatibility_overrides.get(product_id) != []
    )
    if invalid_exclusions:
        raise SystemExit(
            "Ashok Leyland 2516 reviewed compatibility exclusions changed: "
            + ", ".join(invalid_exclusions)
        )
    if reviewed_exclusions & vehicle_product_ids:
        raise SystemExit(
            "Explicitly excluded products remain on the Ashok Leyland 2516 vehicle page: "
            + ", ".join(sorted(reviewed_exclusions & vehicle_product_ids))
        )

    if (
        len(products) != 185
        or len(category_counts) != 10
        or priced_count != 183
        or vehicle.get("product_count") != len(products)
    ):
        raise SystemExit(
            "Ashok Leyland 2516 catalogue coverage changed after applying reviewed compatibility exclusions: "
            f"{len(products)} active listings, {len(category_counts)} categories, "
            f"{priced_count} priced listings."
        )

    expected_hero = vehicle_hero_description(
        "ashok-leyland-2516", len(products), len(category_counts),
        vehicle.get("description", ""), products,
    )
    if vehicle.get("description") != expected_hero:
        raise SystemExit("vehicles.json description is not synchronized with the canonical hero generator.")
    if vehicle.get("seo", {}).get("description") != expected_hero:
        raise SystemExit("vehicles.json SEO description is not synchronized with the canonical hero.")
    expected_navigation = entity_group_navigation("vehicle", vehicle, products, "en")

    for language in ("en", "hi", "bn"):
        page_path = ROOT / language / "vehicles/ashok-leyland-2516.html"
        page = page_path.read_text(encoding="utf-8")
        parser = PageParser()
        parser.feed(page)

        expected_title = vehicle_page_title("Ashok Leyland 2516", language)
        expected_meta = entity_meta_description("vehicle", vehicle, products, language)
        expected_summary = localized_entity_description("vehicle", vehicle, products, language)
        expected_canonical = f"https://www.souviks.co.in/{language}/vehicles/ashok-leyland-2516"
        expected_alternates = {
            "en-in": "https://www.souviks.co.in/en/vehicles/ashok-leyland-2516",
            "bn-in": "https://www.souviks.co.in/bn/vehicles/ashok-leyland-2516",
            "hi-in": "https://www.souviks.co.in/hi/vehicles/ashok-leyland-2516",
            "x-default": "https://www.souviks.co.in/en/vehicles/ashok-leyland-2516",
        }
        if parser.title != expected_title:
            raise SystemExit(f"{language} title changed unexpectedly: {parser.title!r}")
        if parser.h1 != "Ashok Leyland 2516":
            raise SystemExit(f"{language} H1 changed unexpectedly: {parser.h1!r}")
        if parser.meta.get("description") != expected_meta:
            raise SystemExit(f"{language} meta description does not match the canonical generator.")
        if parser.meta.get("og:description") != expected_meta or parser.meta.get("twitter:description") != expected_meta:
            raise SystemExit(f"{language} social description does not match the canonical generator.")
        if parser.summary != expected_summary:
            raise SystemExit(f"{language} visible first-screen summary does not match the canonical generator.")
        if parser.canonical != expected_canonical:
            raise SystemExit(f"{language} canonical changed unexpectedly: {parser.canonical!r}")
        if parser.alternates != expected_alternates:
            raise SystemExit(f"{language} hreflang alternates changed unexpectedly.")
        if "noindex" in parser.meta.get("robots", "").casefold():
            raise SystemExit(f"{language} vehicle page unexpectedly became noindex.")
        if len(expected_meta) > 158:
            raise SystemExit(f"{language} meta description exceeds 158 characters.")
        if "2516 XL" in expected_summary or "tipper" in expected_summary.casefold():
            raise SystemExit(f"{language} summary adds unsupported 2516 variant claims.")
        if language == "en":
            if expected_navigation not in page:
                raise SystemExit("English Ashok Leyland 2516 browse navigation is not synchronized.")
            if f"Products: {len(products)}" not in page:
                raise SystemExit("English Ashok Leyland 2516 visible product count is stale.")

    print(
        "Ashok Leyland 2516 generated SEO output passed: "
        f"{len(products)} active listings, {len(category_counts)} categories, "
        f"{priced_count} priced listings, reviewed compatibility exclusions, EN/HI/BN copy and canonical/hreflang checks."
    )


if __name__ == "__main__":
    main()
