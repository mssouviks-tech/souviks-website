#!/usr/bin/env python3
"""Regression tests for evidence-backed quick navigation on entity pages."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import (  # noqa: E402
    ENTITY_GROUP_NAV_LIMIT,
    context_section,
    entity_group_navigation,
)


class EntityGroupNavigationTests(unittest.TestCase):
    def test_category_navigation_links_only_to_rendered_subcategory_groups(self) -> None:
        products = [
            {
                "subcategory_id": "fuel-filter",
                "subcategory_name": "Fuel Filter",
            }
            for _ in range(4)
        ] + [
            {
                "subcategory_id": "air-filter",
                "subcategory_name": "Air Filter",
            }
            for _ in range(2)
        ] + [
            {
                "subcategory_id": "",
                "subcategory_name": "Unlinked legacy group",
            }
        ]

        markup = entity_group_navigation(
            "category",
            {"id": "filters"},
            products,
            "en",
        )

        self.assertIn('href="#category-filters-fuel-filter"', markup)
        self.assertIn('href="#category-filters-air-filter"', markup)
        self.assertIn(">Fuel Filter<span class=\"entity-quick-nav__count\">4</span>", markup)
        self.assertNotIn("Unlinked legacy group", markup)
        self.assertLess(
            markup.index('href="#category-filters-fuel-filter"'),
            markup.index('href="#category-filters-air-filter"'),
        )

    def test_brand_and_vehicle_navigation_use_their_actual_gallery_prefixes(self) -> None:
        products = [
            {"category_id": "air-system", "category_name": "Air System"},
            {"category_id": "air-system", "category_name": "Air System"},
            {"category_id": "brakes", "category_name": "Brakes"},
        ]

        brand = entity_group_navigation("brand", {"id": "wabco"}, products, "en")
        vehicle = entity_group_navigation("vehicle", {"id": "tata-signa"}, products, "en")

        self.assertIn('href="#brand-wabco-air-system"', brand)
        self.assertIn('href="#brand-wabco-brakes"', brand)
        self.assertIn('href="#vehicle-tata-signa-air-system"', vehicle)
        self.assertIn('href="#vehicle-tata-signa-brakes"', vehicle)

    def test_navigation_is_bounded_deterministic_and_localized(self) -> None:
        products = [
            {
                "subcategory_id": f"sub-{index:02d}",
                "subcategory_name": f"Subcategory {index:02d}",
            }
            for index in range(ENTITY_GROUP_NAV_LIMIT + 3)
        ]
        markup = entity_group_navigation(
            "category",
            {"id": "suspension-steering"},
            products,
            "bn",
        )
        self.assertEqual(markup.count('class="entity-quick-nav__link"'), ENTITY_GROUP_NAV_LIMIT)
        self.assertIn('aria-label="অনুযায়ী দেখুন"', markup)
        self.assertIn('href="#category-suspension-steering-sub-00"', markup)
        self.assertNotIn('href="#category-suspension-steering-sub-11"', markup)

    def test_empty_or_unsupported_entities_do_not_render_empty_navigation(self) -> None:
        self.assertEqual(entity_group_navigation("category", {}, [], "en"), "")
        self.assertEqual(entity_group_navigation("unknown", {"id": "x"}, [], "en"), "")
        self.assertEqual(
            entity_group_navigation(
                "category",
                {"id": "filters"},
                [{"subcategory_name": "Missing ID"}],
                "en",
            ),
            "",
        )

    def test_context_section_places_quick_navigation_before_catalogue_context_cards(self) -> None:
        products = [
            {
                "subcategory_id": "fuel-filter",
                "subcategory_name": "Fuel Filter",
                "brand_id": "fleetguard",
                "brand_name": "Fleetguard",
                "vehicles": ["Tata LPT"],
            }
        ]
        section = context_section(
            "category",
            {"id": "filters", "name": "Filters"},
            products,
            "en",
            {"brand": {}, "vehicle": {}, "category": {}},
        )
        self.assertIn('href="#category-filters-fuel-filter"', section)
        self.assertLess(
            section.index('class="entity-quick-nav"'),
            section.index('class="entity-context-grid"'),
        )


if __name__ == "__main__":
    unittest.main()
