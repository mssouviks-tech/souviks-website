#!/usr/bin/env python3
"""Regression tests for Merchant Center readiness reporting without inferred facts."""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "audit"))

from merchant_readiness import inspect_product_page, money, unique_product_rows  # noqa: E402


class MerchantReadinessTests(unittest.TestCase):
    def setUp(self) -> None:
        self.product = {
            "id": "SVKS000001",
            "slug": "example-product",
            "product_name": "Example Filter",
            "brand_name": "Fleetguard",
            "part_number": "LF19662",
            "selling_price": 1250.50,
            "image_url": "/assets/images/products/SVKS000001/1.webp",
            "availability": "in_stock",
            "item_condition": "NewCondition",
            "gtin13": "8901234567890",
        }

    def page(self, product_node: dict) -> str:
        schema = {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": "Example Filter",
            "sku": "SVKS000001",
            "mpn": "LF19662",
            "image": ["https://www.souviks.co.in/assets/images/products/SVKS000001/1.webp"],
            **product_node,
        }
        return (
            '<meta name="robots" content="index,follow">'
            '<link rel="canonical" href="https://www.souviks.co.in/en/products/example-product">'
            '<script type="application/ld+json">' + json.dumps(schema) + "</script>"
            '<div class="pdp-pricing"><div class="pdp-price-selling">'
            '<span class="pdp-price-label">Selling Price</span>'
            '<span class="pdp-price-value">₹1,250.50</span>'
            "</div></div>"
        )

    def inspect(self, page: str) -> dict:
        with tempfile.TemporaryDirectory(dir=ROOT) as directory:
            path = Path(directory) / "example-product.html"
            path.write_text(page, encoding="utf-8")
            return inspect_product_page(path, self.product)

    def test_money_parser_handles_inr_grouping_and_rejects_invalid_values(self) -> None:
        self.assertEqual(money("₹1,25,050.50"), money("125050.50"))
        self.assertEqual(money("INR 1,250"), money("1250"))
        self.assertIsNone(money("on request"))
        self.assertIsNone(money(None))

    def test_product_offer_price_must_match_catalogue_and_visible_page(self) -> None:
        result = self.inspect(self.page({
            "offers": {
                "@type": "Offer",
                "url": "https://www.souviks.co.in/en/products/example-product",
                "priceCurrency": "INR",
                "price": 1250.50,
                "availability": "https://schema.org/InStock",
                "itemCondition": "https://schema.org/NewCondition",
                "shippingDetails": {"@type": "OfferShippingDetails"},
                "hasMerchantReturnPolicy": {"@type": "MerchantReturnPolicy"},
            },
            "gtin13": "8901234567890",
        }))
        self.assertEqual(result["errors"], [])
        self.assertTrue(result["offer_price_matches_catalogue"])
        self.assertTrue(result["visible_price_matches_catalogue"])
        self.assertTrue(result["explicit_availability_present"])
        self.assertTrue(result["item_condition_present"])
        self.assertTrue(result["gtin_present"])
        self.assertTrue(result["shipping_details_present"])
        self.assertTrue(result["merchant_return_policy_present"])

    def test_offer_condition_must_match_confirmed_catalogue_condition(self) -> None:
        result = self.inspect(self.page({
            "offers": {
                "@type": "Offer",
                "priceCurrency": "INR",
                "price": 1250.50,
                "availability": "https://schema.org/InStock",
                "itemCondition": "https://schema.org/UsedCondition",
            }
        }))
        self.assertTrue(any("itemCondition" in error for error in result["errors"]))
        self.assertFalse(result["item_condition_present"])

    def test_unknown_stock_state_is_not_promoted_to_availability(self) -> None:
        product = dict(self.product)
        product.pop("availability")
        product.pop("item_condition")
        product.pop("gtin13")
        self.product = product
        result = self.inspect(self.page({
            "offers": {
                "@type": "Offer",
                "priceCurrency": "INR",
                "price": 1250.50,
            }
        }))
        self.assertEqual(result["errors"], [])
        self.assertFalse(result["explicit_availability_present"])
        self.assertFalse(result["item_condition_present"])
        self.assertFalse(result["gtin_present"])

    def test_visible_or_schema_price_mismatch_is_a_blocking_error(self) -> None:
        page = self.page({
            "offers": {
                "@type": "Offer",
                "priceCurrency": "INR",
                "price": 999,
            }
        })
        result = self.inspect(page)
        joined = " ".join(result["errors"])
        self.assertIn("Offer price", joined)
        self.assertIn("visible PDP price", joined)

    def test_unpriced_request_item_does_not_receive_an_invented_offer(self) -> None:
        self.product["selling_price"] = None
        page = self.page({}).replace(
            '<div class="pdp-pricing"><div class="pdp-price-selling">'
            '<span class="pdp-price-label">Selling Price</span>'
            '<span class="pdp-price-value">₹1,250.50</span>'
            "</div></div>",
            "",
        )
        result = self.inspect(page)
        self.assertEqual(result["errors"], [])
        self.assertFalse(result["catalogue_has_positive_price"])
        self.assertFalse(result["single_offer_present"])
        self.assertFalse(result["offer_price_matches_catalogue"])

    def test_unique_product_report_prefers_english_page_for_product_level_counts(self) -> None:
        rows = [
            {"product_id": "SVKS000001", "path": "en/products/example.html"},
            {"product_id": "SVKS000001", "path": "hi/products/example.html"},
            {"product_id": "SVKS000002", "path": "bn/products/second.html"},
        ]
        selected = unique_product_rows(rows)
        self.assertEqual(selected["SVKS000001"]["path"], "en/products/example.html")
        self.assertEqual(selected["SVKS000002"]["path"], "bn/products/second.html")

    def test_mpn_whitespace_is_normalized_like_the_structured_data_validator(self) -> None:
        self.product["part_number"] = "MP  58"
        result = self.inspect(self.page({
            "mpn": "MP 58",
            "offers": {
                "@type": "Offer",
                "priceCurrency": "INR",
                "price": 1250.50,
                "availability": "https://schema.org/InStock",
                "itemCondition": "https://schema.org/NewCondition",
            },
        }))
        self.assertEqual(result["errors"], [])
        self.assertTrue(result["mpn_present"])

    def test_multiple_offers_are_not_counted_as_a_single_product_offer(self) -> None:
        result = self.inspect(self.page({
            "offers": [
                {"@type": "Offer", "priceCurrency": "INR", "price": 1250.50},
                {"@type": "Offer", "priceCurrency": "INR", "price": 1300},
            ]
        }))
        self.assertTrue(any("must expose one Offer" in error for error in result["errors"]))


if __name__ == "__main__":
    unittest.main(verbosity=2)
