#!/usr/bin/env python3
"""Regression tests for the 28 December 2026 Texspin grease pricing table."""

from __future__ import annotations

import copy
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_SCRIPTS = str(ROOT / "scripts" / "catalogue")
if CATALOGUE_SCRIPTS not in sys.path:
    sys.path.insert(0, CATALOGUE_SCRIPTS)

from texspin_grease_pricing_overrides import apply_texspin_grease_pricing_overrides


class TexspinGreasePricingTests(unittest.TestCase):
    def _catalogue(self) -> list[dict]:
        return json.loads((ROOT / "assets/data/catalogue-index.json").read_text(encoding="utf-8"))

    def test_owner_table_updates_seven_existing_products_and_preserves_site_discounts(self) -> None:
        catalogue = self._catalogue()
        result = apply_texspin_grease_pricing_overrides(catalogue)
        by_id = {product["id"]: product for product in catalogue}
        expected = {
            "SVKS000840": ("TXL3-1SG+", 650, 410, 37),
            "SVKS000554": ("TXL3-2SG+", 1280, 1088, 15),
            "SVKS000555": ("TXL3-3SG+", 1960, 1568, 20),
            "SVKS000556": ("TXL3-5SG+", 3120, 2340, 25),
            "SVKS000557": ("TXL3-7SG+", 4290, 2317, 46),
            "SVKS000770": ("TXL1-5IP+", 3620, 3149, 13),
            "SVKS000769": ("TXL1-10IP+", 7090, 5743, 19),
        }
        self.assertEqual(len(result), len(expected))
        for product_id, (part, mrp, selling, discount) in expected.items():
            with self.subTest(product_id=product_id):
                product = by_id[product_id]
                self.assertEqual(product["part_number"], part)
                self.assertEqual(product["manufacturer_part_number"], part)
                self.assertEqual(product["manufacturer_part_numbers"], [part])
                self.assertEqual(product["mrp"], mrp)
                self.assertEqual(product["selling_price"], selling)
                self.assertEqual(product["discount_percent"], discount)
                self.assertNotIn("suppress_public_part_number", product)
                self.assertNotIn("suppress_product_schema_identifiers", product)

        # Premium 5 kg and Superior 5 kg remain two separate catalogue identities.
        self.assertNotEqual(by_id["SVKS000770"]["id"], by_id["SVKS000556"]["id"])
        self.assertEqual(by_id["SVKS000770"]["part_number"], "TXL1-5IP+")
        self.assertEqual(by_id["SVKS000556"]["part_number"], "TXL3-5SG+")

        # The premium grease identity is confirmed by the 28 December owner-supplied
        # price list. Keep the canonical PDP override and pricing overlay identical.
        description_manifest = json.loads(
            (ROOT / "assets/data/product-description-overrides-2026-12-19.json").read_text(encoding="utf-8")
        )
        pricing_manifest = json.loads(
            (ROOT / "assets/data/texspin-grease-pricing-overrides-2026-12-28.json").read_text(encoding="utf-8")
        )
        pricing_record = next(
            record for record in pricing_manifest["records"]
            if record["product_id"] == "SVKS000770"
        )
        reviewed_description = description_manifest["product_description_overrides"]["SVKS000770"]
        self.assertEqual(reviewed_description, pricing_record["description"])
        self.assertIn("TXL1-5IP+", reviewed_description)
        self.assertIn("5 kg", reviewed_description)

    def test_overlay_is_idempotent(self) -> None:
        catalogue = self._catalogue()
        apply_texspin_grease_pricing_overrides(catalogue)
        first = {
            product["id"]: {
                key: product.get(key)
                for key in (
                    "product_name", "part_number", "manufacturer_part_number",
                    "manufacturer_part_numbers", "mrp", "selling_price",
                    "discount_percent", "description",
                )
            }
            for product in catalogue
            if product.get("id", "").startswith("SVKS000")
            and product.get("id") in {
                "SVKS000554", "SVKS000555", "SVKS000556", "SVKS000557",
                "SVKS000769", "SVKS000770", "SVKS000840",
            }
        }
        apply_texspin_grease_pricing_overrides(catalogue)
        second = {
            product["id"]: {
                key: product.get(key)
                for key in (
                    "product_name", "part_number", "manufacturer_part_number",
                    "manufacturer_part_numbers", "mrp", "selling_price",
                    "discount_percent", "description",
                )
            }
            for product in catalogue
            if product.get("id") in first
        }
        self.assertEqual(first, second)


if __name__ == "__main__":
    unittest.main()
