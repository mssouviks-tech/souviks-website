#!/usr/bin/env python3
"""Validate generated Tata LPT SEO copy and links against the active catalogue."""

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
    vehicle = next((item for item in vehicles if item.get("id") == "tata-lpt"), None)
    if vehicle is None:
        raise SystemExit("Tata LPT record is missing from vehicles.json")

    vehicle_product_ids = {
        str(value).strip()
        for value in (vehicle.get("products") or [])
        if str(value).strip()
    }
    product_by_id = {
        str(product.get("id") or "").strip(): product
        for product in catalogue
        if str(product.get("id") or "").strip()
    }
    missing_ids = vehicle_product_ids - set(product_by_id)
    if missing_ids:
        raise SystemExit(
            f"Vehicle master references missing catalogue IDs: {sorted(missing_ids)[:10]}"
        )
    products = [
        product_by_id[product_id]
        for product_id in sorted(vehicle_product_ids)
        if product_by_id[product_id].get("active") is not False
    ]
    tagged_product_ids = {
        str(product.get("id") or "").strip()
        for product in catalogue
        if product.get("active") is not False
        and any(
            str(application).strip().casefold() == "tata lpt"
            for application in (product.get("vehicles") or [])
        )
        and str(product.get("id") or "").strip()
    }
    if vehicle_product_ids != tagged_product_ids:
        missing_from_vehicle = sorted(tagged_product_ids - vehicle_product_ids)
        stale_in_vehicle = sorted(vehicle_product_ids - tagged_product_ids)
        raise SystemExit(
            "Tata LPT vehicle master differs from active product fitment tags: "
            f"missing={missing_from_vehicle[:10]}, stale={stale_in_vehicle[:10]}"
        )
    owner_approved_tvs = {"SVKS000484", "SVKS000482"}
    if not owner_approved_tvs.issubset(vehicle_product_ids):
        missing = sorted(owner_approved_tvs - vehicle_product_ids)
        raise SystemExit(
            "Tata LPT must include both owner-approved additional family applications: "
            + ", ".join(missing)
        )
    if not products:
        raise SystemExit("Tata LPT must retain at least one active catalogue product.")

    category_counts = Counter(
        str(product.get("category_id") or "").strip()
        for product in products
        if str(product.get("category_id") or "").strip()
    )
    if len(category_counts) != 11:
        raise SystemExit(f"Expected 11 active Tata LPT categories; found {len(category_counts)}")

    page_path = ROOT / "en/vehicles/tata-lpt.html"
    page = page_path.read_text(encoding="utf-8")
    parser = PageParser()
    parser.feed(page)

    expected_title = vehicle_page_title("Tata LPT", "en")
    expected_meta = entity_meta_description("vehicle", vehicle, products, "en")
    expected_hero = vehicle_hero_description(
        "tata-lpt",
        len(products),
        len(category_counts),
        vehicle.get("description", ""),
        products,
    )

    if parser.title != expected_title:
        raise SystemExit(f"Unexpected Tata LPT title: {parser.title!r}")
    if parser.h1 != "Tata LPT":
        raise SystemExit(f"Unexpected Tata LPT H1: {parser.h1!r}")
    if parser.meta.get("description") != expected_meta:
        raise SystemExit(
            "Tata LPT meta description differs from the catalogue-derived expected copy: "
            f"{parser.meta.get('description')!r}"
        )
    if parser.canonical != "https://www.souviks.co.in/en/vehicles/tata-lpt":
        raise SystemExit(f"Unexpected Tata LPT canonical: {parser.canonical!r}")
    if html.escape(expected_hero, quote=True) not in page:
        raise SystemExit("Generated Tata LPT first-screen copy differs from the catalogue-backed expected copy.")

    expected_navigation = entity_group_navigation("vehicle", vehicle, products, "en")
    if expected_navigation not in page:
        raise SystemExit("Generated Tata LPT quick navigation differs from its current catalogue groups.")

    navigation_targets = re.findall(r'href="#([^"]+)"', expected_navigation)
    for target in navigation_targets:
        if f'id="{target}"' not in page:
            raise SystemExit(f"Tata LPT quick-navigation target is missing: {target}")

    for language in ("hi", "bn"):
        localized_path = ROOT / language / "vehicles/tata-lpt.html"
        localized_page = localized_path.read_text(encoding="utf-8")
        localized_parser = PageParser()
        localized_parser.feed(localized_page)
        if localized_parser.h1 != "Tata LPT":
            raise SystemExit(f"{language} Tata LPT H1 changed unexpectedly.")
        expected_canonical = f"https://www.souviks.co.in/{language}/vehicles/tata-lpt"
        if localized_parser.canonical != expected_canonical:
            raise SystemExit(f"{language} Tata LPT canonical changed unexpectedly.")

    print(
        "Tata LPT generated SEO output passed: "
        f"{len(products)} products, {len(category_counts)} categories, "
        f"{len(navigation_targets)} valid priority navigation anchors."
    )


if __name__ == "__main__":
    main()
