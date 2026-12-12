#!/usr/bin/env python3
"""Ensure localized entity-page body copy uses the chosen language and factual catalogue data."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import context_section, localized_entity_description  # noqa: E402


class LocalizedEntityDescriptionTests(unittest.TestCase):
    def setUp(self) -> None:
        self.products = [
            {
                "category_name": "Filters",
                "subcategory_name": "Fuel Filter",
                "brand_name": "Fleetguard",
                "vehicles": ["Tata LPT"],
            },
            {
                "category_name": "Filters",
                "subcategory_name": "Fuel Water Separator",
                "brand_name": "Fleetguard",
                "vehicles": ["Tata LPT"],
            },
        ]

    def test_category_intro_is_localized_with_actual_count_and_terms(self) -> None:
        item = {"id": "filters", "name": "Filters", "description": "English fallback"}
        hindi = localized_entity_description("category", item, self.products, "hi")
        bengali = localized_entity_description("category", item, self.products, "bn")
        self.assertIn("2 सक्रिय", hindi)
        self.assertIn("Fuel Filter", hindi)
        self.assertNotEqual(hindi, "English fallback")
        self.assertIn("2টি সক্রিয়", bengali)
        self.assertIn("Fuel Water Separator", bengali)
        self.assertNotEqual(bengali, "English fallback")

    def test_vehicle_and_brand_intros_localize_factual_application_data(self) -> None:
        vehicle = {"id": "tata-lpt", "model": "Tata LPT"}
        brand = {"id": "fleetguard", "name": "Fleetguard"}
        vehicle_bn = localized_entity_description("vehicle", vehicle, self.products, "bn")
        brand_hi = localized_entity_description("brand", brand, self.products, "hi")
        self.assertIn("Tata LPT", vehicle_bn)
        self.assertIn("2টি সক্রিয়", vehicle_bn)
        self.assertIn("Fleetguard", brand_hi)
        self.assertIn("2 सक्रिय", brand_hi)
        self.assertIn("Filters", brand_hi)

    def test_context_faq_answers_and_heading_are_localized(self) -> None:
        item = {"id": "filters", "name": "Filters"}
        section_hi = context_section(
            "category", item, self.products, "hi",
            {"brand": {}, "vehicle": {}, "category": {}},
        )
        section_bn = context_section(
            "category", item, self.products, "bn",
            {"brand": {}, "vehicle": {}, "category": {}},
        )
        self.assertIn("Filters कैटलॉग जानकारी", section_hi)
        self.assertIn("Filters ক্যাটালগ তথ্য", section_bn)
        self.assertIn("कैटलॉग में", section_hi)
        self.assertIn("ক্যাটালগে", section_bn)
        self.assertNotIn("The current Filters catalogue includes", section_bn)

    def test_english_copy_remains_unchanged(self) -> None:
        item = {"id": "filters", "name": "Filters", "description": "Approved English copy."}
        self.assertEqual(
            localized_entity_description("category", item, self.products, "en"),
            "Approved English copy.",
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
