#!/usr/bin/env python3
"""Regression checks for the 2 January 2027 JAI and Toyo pricing update."""
from __future__ import annotations
import copy
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_SCRIPTS = str(ROOT / "scripts" / "catalogue")
if CATALOGUE_SCRIPTS not in sys.path:
    sys.path.insert(0, CATALOGUE_SCRIPTS)
from jai_toyo_pricing_overrides import apply_jai_toyo_pricing_overrides

class JaiToyoPricingTests(unittest.TestCase):
    def _json(self, name: str):
        return json.loads((ROOT / name).read_text(encoding="utf-8"))

    def _by_id(self, rows):
        return {str(row["id"]): row for row in rows if isinstance(row, dict) and row.get("id")}

    def test_manifest_covers_all_brand_listings(self):
        manifest = self._json("assets/data/jai-toyo-pricing-overrides-2027-01-02.json")
        self.assertEqual(manifest["record_count"], 60)
        self.assertEqual(manifest["excluded_count"], 46)
        self.assertEqual(manifest["catalogue_coverage_counts"], {"JAI": 100, "Toyo": 6})
        self.assertEqual({x["id"] for x in manifest["source_documents"]}, {"jai", "toyo"})
        included = {x["product_id"] for x in manifest["records"]}
        held = {x["product_id"] for x in manifest["excluded"]}
        self.assertEqual(len(included), 60)
        self.assertEqual(len(held), 46)
        self.assertFalse(included & held)

        jai_leaf_ids = {
            row["id"] for row in self._json("assets/data/catalogue-index.json")
            if str(row.get("brand_name") or row.get("brand") or "").casefold() == "jai"
            and str(row.get("subcategory_name") or row.get("subcategory") or "").casefold() == "leaf spring"
        }
        priced_jai_ids = {
            item["product_id"] for item in manifest["records"]
            if item["expected_brand"].casefold() == "jai"
        }
        self.assertEqual(len(jai_leaf_ids), 54)
        self.assertEqual(priced_jai_ids, jai_leaf_ids)
        self.assertEqual(
            sum(item["expected_brand"].casefold() == "jai" for item in manifest["excluded"]),
            46,
        )
        self.assertTrue(all(item.get("source_code") and item.get("source_column") for item in manifest["records"]))

    def test_supplier_rates_become_selling_prices_and_discount_is_preserved(self):
        manifest = self._json("assets/data/jai-toyo-pricing-overrides-2027-01-02.json")
        catalogue = self._json("assets/data/catalogue-index.json")
        public = self._by_id(self._json("assets/data/products.json"))
        rebuilt = copy.deepcopy(catalogue)
        apply_jai_toyo_pricing_overrides(rebuilt)
        rebuilt_by_id = self._by_id(rebuilt)

        for record in manifest["records"]:
            product_id = record["product_id"]
            selling = int(record["source_selling_price"])
            mrp = int(record["expected_new_mrp"])
            discount = int(record["website_discount_percent"])
            canonical = rebuilt_by_id[product_id]
            projection = public[product_id]

            self.assertEqual(int(canonical["selling_price"]), selling, product_id)
            self.assertEqual(int(canonical["mrp"]), mrp, product_id)
            self.assertEqual(int(canonical["discount_percent"]), discount, product_id)
            self.assertEqual(int(canonical["discountPercent"]), discount, product_id)
            self.assertEqual(int(projection["selling_price"]), selling, product_id)
            self.assertEqual(int(projection["mrp"]), mrp, product_id)
            self.assertEqual(int(projection["discount_percent"]), discount, product_id)
            self.assertEqual(round((mrp - selling) * 100 / mrp), discount, product_id)

            slug = str(canonical.get("slug") or "")
            self.assertTrue(slug, f"{product_id}: missing slug")
            for language in ("en", "hi", "bn"):
                page_path = ROOT / language / "products" / f"{slug}.html"
                self.assertTrue(page_path.is_file(), f"{product_id}: missing {language} page")
                page = page_path.read_text(encoding="utf-8")
                match = re.search(
                    r"window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});",
                    page, flags=re.S
                )
                self.assertIsNotNone(match, f"{product_id}: missing PDP data in {language}")
                embedded = json.loads(match.group(1))
                self.assertEqual(int(embedded["selling_price"]), selling, product_id + "/" + language)
                self.assertEqual(int(embedded["mrp"]), mrp, product_id + "/" + language)
                self.assertEqual(int(embedded["discount_percent"]), discount, product_id + "/" + language)

    def test_held_products_are_left_untouched(self):
        manifest = self._json("assets/data/jai-toyo-pricing-overrides-2027-01-02.json")
        catalogue = self._json("assets/data/catalogue-index.json")
        before = self._by_id(copy.deepcopy(catalogue))
        apply_jai_toyo_pricing_overrides(catalogue)
        after = self._by_id(catalogue)
        for record in manifest["excluded"]:
            product_id = record["product_id"]
            for field in ("mrp", "selling_price", "discount_percent"):
                self.assertEqual(after[product_id].get(field), before[product_id].get(field), product_id + "/" + field)

    def test_overlay_is_idempotent(self):
        catalogue = self._json("assets/data/catalogue-index.json")
        manifest = self._json("assets/data/jai-toyo-pricing-overrides-2027-01-02.json")
        apply_jai_toyo_pricing_overrides(catalogue)
        ids = {x["product_id"] for x in manifest["records"]}
        first = {key: (value.get("mrp"), value.get("selling_price"), value.get("discount_percent"))
                 for key, value in self._by_id(catalogue).items() if key in ids}
        apply_jai_toyo_pricing_overrides(catalogue)
        second = {key: (value.get("mrp"), value.get("selling_price"), value.get("discount_percent"))
                  for key, value in self._by_id(catalogue).items() if key in ids}
        self.assertEqual(first, second)

if __name__ == "__main__":
    unittest.main()
