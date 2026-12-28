#!/usr/bin/env python3
"""Regression tests for Merchant Center readiness reporting without inferred facts."""

from __future__ import annotations

import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "audit"))

from merchant_readiness import (
    build_mpn_review_queue,
    catalogue_mpn_value,
    inspect_product_page,
    load_catalogue,
    jsonld_nodes,
    money,
    types,
    unique_product_rows,
)  # noqa: E402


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

    def test_unominda_tail_lamp_mpn_is_source_backed_and_emitted_without_visible_disclosure(self) -> None:
        products = json.loads((ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8"))
        product = next(row for row in products if row.get("id") == "SVKS000558")
        active_products = [row for row in products if row.get("active") is not False]
        products_missing_mpn = [
            row for row in active_products
            if not str(row.get("part_number") or row.get("partNumber") or row.get("manufacturer_part_number") or "").strip()
        ]
        self.assertEqual(len(active_products), 2280)
        self.assertEqual(len(products_missing_mpn), 150)
        evidence = json.loads(
            (ROOT / "assets" / "data" / "product-mpn-evidence-2026-12-19.json").read_text(encoding="utf-8")
        )
        approval = next(row for row in evidence["records"] if row.get("product_id") == "SVKS000558")

        self.assertEqual(product.get("manufacturer_part_number"), "TL-67027AML")
        self.assertEqual(product.get("part_number"), "")
        self.assertEqual(product.get("partNumber"), "")
        self.assertTrue(product.get("suppress_public_part_number"))
        self.assertEqual(approval["part_number"], "TL-67027AML")
        self.assertEqual(approval["matched_side"], "RH")
        self.assertEqual(approval["rated_voltage"], "24V")
        self.assertEqual(approval["confidence"], "high")
        self.assertTrue(any("unomindakart.com" in url for url in approval["source_urls"]))

        page_path = ROOT / "en" / "products" / "tail-lamp-signa-24v.html"
        page = page_path.read_text(encoding="utf-8")
        nodes, errors = jsonld_nodes(page)
        self.assertEqual(errors, [])
        product_nodes = [node for node in nodes if "Product" in types(node)]
        self.assertEqual(len(product_nodes), 1)
        self.assertEqual(product_nodes[0].get("sku"), "SVKS000558")
        self.assertEqual(product_nodes[0].get("mpn"), "TL-67027AML")

        title = re.search(r"<title[^>]*>(.*?)</title>", page, flags=re.I | re.S)
        self.assertIsNotNone(title)
        self.assertNotIn("TL-67027AML", title.group(1))
        description = re.search(
            r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)["\']',
            page,
            flags=re.I | re.S,
        )
        self.assertIsNotNone(description)
        self.assertNotIn("TL-67027AML", description.group(1))
        self.assertIn("Available on request", page)

    def test_tvs_sfl_third_arm_bolt_mpns_are_source_backed_and_hidden_from_visible_copy(self) -> None:
        products = json.loads(
            (ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8")
        )
        evidence = json.loads(
            (ROOT / "assets" / "data" / "product-mpn-evidence-2026-12-19.json").read_text(encoding="utf-8")
        )
        self.assertEqual(evidence["record_count"], 21)
        approvals = {row["product_id"]: row for row in evidence["records"]}
        expected = {
            "SVKS000067": ("M19560-0200", "M16X1.5X143", "Third Arm Bolt (Small) (1312 ONLY)"),
            "SVKS000069": ("M19570-0200", "M16X1.5X174", "Third Arm Bolt (Big) (1312 ONLY)"),
        }
        active_products = [row for row in products if row.get("active") is not False]
        missing_mpn = [
            row for row in active_products
            if not str(row.get("part_number") or row.get("partNumber") or row.get("manufacturer_part_number") or "").strip()
        ]
        self.assertEqual(len(active_products), 2280)
        self.assertEqual(len(missing_mpn), 150)

        for product_id, (mpn, spec, catalogue_name) in expected.items():
            product = next(row for row in products if row.get("id") == product_id)
            approval = approvals[product_id]
            self.assertEqual(product.get("brand_id"), "tvs-girling")
            self.assertEqual(product.get("manufacturer_part_number"), mpn)
            self.assertEqual(product.get("part_number"), "")
            self.assertEqual(product.get("partNumber"), "")
            self.assertTrue(product.get("suppress_public_part_number"))
            self.assertEqual(approval["part_number"], mpn)
            self.assertEqual(approval["source_type"], "uploaded_tvs_catalogue_exact_dimension_match")
            self.assertEqual(approval["source_file"], "SFL.pdf")
            self.assertEqual(approval["source_file_sha256"], "f6af4ba895402db31f748770b9a83f40a4742aa3eb6a9b6a44a4370a9bbfd55d")
            self.assertEqual(approval["source_pages"], [15])
            self.assertEqual(approval["catalogue_dimensions"], spec)
            self.assertEqual(approval["catalogue_product_name"], catalogue_name)

            page_path = ROOT / "en" / "products" / f"{product['slug']}.html"
            page = page_path.read_text(encoding="utf-8")
            nodes, errors = jsonld_nodes(page)
            self.assertEqual(errors, [])
            product_nodes = [node for node in nodes if "Product" in types(node)]
            self.assertEqual(len(product_nodes), 1)
            self.assertEqual(product_nodes[0].get("sku"), product_id)
            self.assertEqual(product_nodes[0].get("mpn"), mpn)

            title = re.search(r"<title[^>]*>(.*?)</title>", page, flags=re.I | re.S)
            self.assertIsNotNone(title)
            self.assertNotIn(mpn, title.group(1))
            description = re.search(
                r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)["\']',
                page,
                flags=re.I | re.S,
            )
            self.assertIsNotNone(description)
            self.assertNotIn(mpn, description.group(1))
            self.assertIn("Available on request", page)

    def test_sfl_standard_hex_bolt_mpns_follow_grade_priority_and_old_af_spec(self) -> None:
        products = json.loads(
            (ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8")
        )
        projected = json.loads(
            (ROOT / "assets" / "data" / "products.json").read_text(encoding="utf-8")
        )
        evidence = json.loads(
            (ROOT / "assets" / "data" / "product-mpn-evidence-2026-12-19.json").read_text(encoding="utf-8")
        )
        self.assertEqual(evidence["record_count"], 21)
        approvals = {row["product_id"]: row for row in evidence["records"]}
        master = {row["id"]: row for row in products}
        projection = {row["id"]: row for row in projected}
        expected = {
            "SVKS000008": {
                "mpn": "212103035-0201",
                "dimensions": {"Nominal thread diameter": 10, "Thread pitch": 1.5, "Nominal bolt length": 35},
                "af_variant": "old",
                "across_flats_mm": 17,
            },
            "SVKS000044": {
                "mpn": "212143050-0201",
                "dimensions": {"Nominal thread diameter": 14, "Thread pitch": 1.5, "Nominal bolt length": 50},
                "af_variant": "old",
                "across_flats_mm": 22,
            },
            "SVKS000045": {
                "mpn": "212143060-0201",
                "dimensions": {"Nominal thread diameter": 14, "Thread pitch": 1.5, "Nominal bolt length": 60},
                "af_variant": "old",
                "across_flats_mm": 22,
            },
            "SVKS000046": {
                "mpn": "212143075-0200",
                "dimensions": {"Nominal thread diameter": 14, "Thread pitch": 1.5, "Nominal bolt length": 75},
                "af_variant": "old",
                "across_flats_mm": 22,
            },
            "SVKS000059": {
                "mpn": "212163100-0200",
                "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 100},
                "af_variant": "standard_24mm",
                "across_flats_mm": 24,
            },
            "SVKS000070": {
                "mpn": "212163050-0201",
                "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 50},
                "af_variant": "standard_24mm",
                "across_flats_mm": 24,
            },
            "SVKS000009": {
                "mpn": "212103045-0201",
                "dimensions": {"Nominal thread diameter": 10, "Thread pitch": 1.5, "Nominal bolt length": 45},
                "af_variant": "old",
                "across_flats_mm": 17,
            },
            "SVKS000010": {
                "mpn": "212103050-0200",
                "dimensions": {"Nominal thread diameter": 10, "Thread pitch": 1.5, "Nominal bolt length": 50},
                "af_variant": "old",
                "across_flats_mm": 17,
            },
            "SVKS000011": {
                "mpn": "212103060-0201",
                "dimensions": {"Nominal thread diameter": 10, "Thread pitch": 1.5, "Nominal bolt length": 60},
                "af_variant": "old",
                "across_flats_mm": 17,
            },
            "SVKS000027": {
                "mpn": "212123045-0201",
                "dimensions": {"Nominal thread diameter": 12, "Thread pitch": 1.5, "Nominal bolt length": 45},
                "af_variant": "old",
                "across_flats_mm": 19,
            },
            "SVKS000029": {
                "mpn": "212123050-0200",
                "dimensions": {"Nominal thread diameter": 12, "Thread pitch": 1.5, "Nominal bolt length": 50},
                "af_variant": "old",
                "across_flats_mm": 19,
            },
            "SVKS000032": {
                "mpn": "212123060-0201",
                "dimensions": {"Nominal thread diameter": 12, "Thread pitch": 1.5, "Nominal bolt length": 60},
                "af_variant": "old",
                "across_flats_mm": 19,
            },
            "SVKS000066": {
                "mpn": "212163125-0200",
                "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 125},
                "af_variant": "standard_24mm",
                "across_flats_mm": 24,
            },
            "SVKS000071": {
                "mpn": "212163060-0201",
                "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 60},
                "af_variant": "standard_24mm",
                "across_flats_mm": 24,
            },
            "SVKS000072": {
                "mpn": "212163075-0200",
                "dimensions": {"Nominal thread diameter": 16, "Thread pitch": 1.5, "Nominal bolt length": 75},
                "af_variant": "standard_24mm",
                "across_flats_mm": 24,
            },
        }
        active = [row for row in products if row.get("active") is not False]
        missing = [
            row for row in active
            if not str(row.get("part_number") or row.get("partNumber") or row.get("manufacturer_part_number") or "").strip()
        ]
        self.assertEqual(len(active), 2280)
        self.assertEqual(len(missing), 150)

        for product_id, values in expected.items():
            product = master[product_id]
            emitted = projection[product_id]
            approval = approvals[product_id]
            self.assertEqual(product.get("brand_id"), "tvs-girling")
            self.assertEqual(product.get("manufacturer_part_number"), values["mpn"])
            self.assertEqual(product.get("part_number"), "")
            self.assertEqual(product.get("partNumber"), "")
            self.assertTrue(product.get("suppress_public_part_number"))
            # Public products.json must not expose MPNs that the disclosure
            # policy suppresses. The generated Product JSON-LD below retains
            # the source-backed MPN for structured product identification.
            self.assertEqual(emitted.get("manufacturer_part_number"), "")
            self.assertEqual(emitted.get("manufacturer_part_numbers"), [])
            self.assertEqual(emitted.get("part_number"), "")
            self.assertTrue(emitted.get("suppress_public_part_number"))
            self.assertFalse(emitted.get("manufacturer_part_number_is_composite", False))

            self.assertEqual(approval.get("source_type"), "sfl_standard_hex_bolt_grade_match")
            self.assertEqual(approval.get("part_number"), values["mpn"])
            self.assertEqual(approval.get("property_class"), "8.8")
            self.assertEqual(approval.get("head_style"), "hexagonal A/F")
            self.assertEqual(approval.get("af_variant"), values["af_variant"])
            self.assertEqual(approval.get("across_flats_mm"), values["across_flats_mm"])
            self.assertEqual(approval.get("standard"), "SFL standard hexagonal head bolt - 21")
            self.assertEqual(approval.get("source_catalogue_page"), "10")
            self.assertGreaterEqual(len(approval.get("source_urls") or []), 2)
            if product_id == "SVKS000029":
                self.assertEqual(approval.get("application_source_page"), "26")
                self.assertIn("rear hanger bolt", approval.get("application_description", "").casefold())
                self.assertTrue(any("PARTS%20CATALOGUE.pdf#page=26" in url for url in approval.get("source_urls", [])))
            self.assertEqual(product.get("dimension_specs_mm"), [
                {"name": name, "value_mm": value, "source": "product_name"}
                for name, value in values["dimensions"].items()
            ])

            page_path = ROOT / "en" / "products" / f"{product['slug']}.html"
            page = page_path.read_text(encoding="utf-8")
            nodes, errors = jsonld_nodes(page)
            self.assertEqual(errors, [])
            product_nodes = [node for node in nodes if "Product" in types(node)]
            self.assertEqual(len(product_nodes), 1)
            self.assertEqual(product_nodes[0].get("sku"), product_id)
            self.assertEqual(product_nodes[0].get("mpn"), values["mpn"])

            title = re.search(r"<title[^>]*>(.*?)</title>", page, flags=re.I | re.S)
            self.assertIsNotNone(title)
            self.assertNotIn(values["mpn"], title.group(1))
            description = re.search(
                r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)["\']',
                page,
                flags=re.I | re.S,
            )
            self.assertIsNotNone(description)
            self.assertNotIn(values["mpn"], description.group(1))
            visible_part_row = re.search(
                r'<strong>\s*Part Number\s*</strong>\s*<span>(.*?)</span>',
                page,
                flags=re.I | re.S,
            )
            self.assertIsNotNone(visible_part_row)
            self.assertEqual(visible_part_row.group(1).strip(), "Available on request")

    def test_sfl_wheel_bolt_nut_mpn_pairs_use_component_numbers_and_preserve_assembly_reference(self) -> None:
        products = json.loads(
            (ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8")
        )
        projected = json.loads(
            (ROOT / "assets" / "data" / "products.json").read_text(encoding="utf-8")
        )
        evidence = json.loads(
            (ROOT / "assets" / "data" / "product-mpn-evidence-2026-12-19.json").read_text(encoding="utf-8")
        )
        self.assertEqual(evidence["record_count"], 21)
        approvals = {row["product_id"]: row for row in evidence["records"]}
        master = {row["id"]: row for row in products}
        projection = {row["id"]: row for row in projected}
        expected = {
            "SVKS000811": {
                "assembly": "A02309020-0200",
                "bolt": "M23090-0200",
                "nut": "M01510-0200",
                "mpn": "M23090-0200 + M01510-0200",
            },
            "SVKS000812": {
                "assembly": "A15979020-0200",
                "bolt": "M15970-0200",
                "nut": "M85900-0200",
                "mpn": "M15970-0200 + M85900-0200",
            },
            "SVKS000813": {
                "assembly": "A22479020-0200",
                "bolt": "M22470-0200",
                "nut": "M85900-0200",
                "mpn": "M22470-0200 + M85900-0200",
            },
        }

        for product_id, values in expected.items():
            product = master[product_id]
            emitted = projection[product_id]
            approval = approvals[product_id]
            self.assertEqual(product.get("part_number"), values["assembly"])
            self.assertEqual(product.get("manufacturer_part_number"), values["mpn"])
            self.assertEqual(product.get("manufacturer_part_number_is_composite"), True)
            self.assertEqual(emitted.get("part_number"), values["assembly"])
            self.assertEqual(emitted.get("manufacturer_part_number"), values["mpn"])
            self.assertEqual(emitted.get("manufacturer_part_numbers"), [values["mpn"]])
            self.assertEqual(emitted.get("manufacturer_part_number_is_composite"), True)
            self.assertEqual(approval.get("bolt_part_number"), values["bolt"])
            self.assertEqual(approval.get("nut_part_number"), values["nut"])
            self.assertEqual(approval.get("assembly_reference_part_number"), values["assembly"])
            self.assertEqual(approval.get("part_number"), values["mpn"])
            self.assertEqual(catalogue_mpn_value(emitted), values["mpn"])
            self.assertEqual(
                approval.get("source_type"),
                "uploaded_sfl_catalogue_bolt_nut_pair",
            )
            self.assertEqual(approval.get("source_file"), "SFL.pdf")
            self.assertEqual(
                approval.get("source_file_sha256"),
                "f6af4ba895402db31f748770b9a83f40a4742aa3eb6a9b6a44a4370a9bbfd55d",
            )
            self.assertIn(approval.get("source_pages"), ([11], [13], [14]))
            self.assertIn("SFL%20AUTO%202022%2019Oct22.pdf", approval.get("companion_source_url", ""))

            for language in ("en", "hi", "bn"):
                page_path = ROOT / language / "products" / f"{product['slug']}.html"
                page = page_path.read_text(encoding="utf-8")
                nodes, errors = jsonld_nodes(page)
                self.assertEqual(errors, [], f"{product_id} {language}")
                product_nodes = [node for node in nodes if "Product" in types(node)]
                self.assertEqual(len(product_nodes), 1, f"{product_id} {language}")
                self.assertEqual(product_nodes[0].get("sku"), product_id)
                self.assertEqual(product_nodes[0].get("mpn"), values["mpn"])
                title = re.search(r"<title[^>]*>(.*?)</title>", page, flags=re.I | re.S)
                self.assertIsNotNone(title)
                self.assertNotIn(values["mpn"], title.group(1))
                self.assertIn(values["assembly"], page)
                self.assertIn(values["mpn"], page)  # structured Product.mpn

            english_page = (ROOT / "en" / "products" / f"{product['slug']}.html").read_text(encoding="utf-8")
            visible_part_row = re.search(
                r'<strong>\s*Part Number\s*</strong>\s*<span>(.*?)</span>',
                english_page,
                flags=re.I | re.S,
            )
            self.assertIsNotNone(visible_part_row)
            self.assertEqual(visible_part_row.group(1).strip(), values["assembly"])
            description = re.search(
                r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)["\']',
                english_page,
                flags=re.I | re.S,
            )
            self.assertIsNotNone(description)
            self.assertNotIn(values["mpn"], description.group(1))

    def test_catalogue_mpn_value_does_not_promote_internal_or_cross_reference_values(self) -> None:
        product = {
            "id": "SVKS000999",
            "part_number": "",
            "manufacturer_part_number": "",
            "oem_numbers": ["OEM-123"],
            "alternate_part_numbers": ["ALT-456"],
            "cross_references": ["CROSS-789"],
            "gtin13": "8901234567890",
        }
        self.assertEqual(catalogue_mpn_value(product), "")
        self.assertEqual(
            catalogue_mpn_value({
                "part_number": "",
                "manufacturer_part_number": "212103035-0201",
                "suppress_public_part_number": True,
            }),
            "212103035-0201",
        )
        self.assertEqual(
            catalogue_mpn_value({
                "part_number": "UNVERIFIED-SHARED-CODE",
                "suppress_product_schema_identifiers": True,
            }),
            "",
        )
        self.assertEqual(catalogue_mpn_value({"part_number": "MP  58"}), "MP 58")
        self.assertEqual(
            catalogue_mpn_value({
                "part_number": "ASSEMBLY-REF",
                "manufacturer_part_number": "BOLT-1 + NUT-2",
                "manufacturer_part_number_is_composite": True,
            }),
            "BOLT-1 + NUT-2",
        )

    def test_owner_supplied_texspin_references_are_applied_to_merchant_audit(self) -> None:
        by_id, _ = load_catalogue()
        premium_5kg = by_id["SVKS000770"]
        superior_5kg = by_id["SVKS000556"]
        premium_10kg = by_id["SVKS000769"]

        # The 28 December owner-supplied reference/pricing overlay resolves the
        # previous Premium-versus-Superior conflict. All three public references
        # must now be distinct, unsuppressed and consistent with Product.mpn.
        self.assertFalse(premium_5kg.get("suppress_public_part_number", False))
        self.assertFalse(premium_5kg.get("suppress_product_schema_identifiers", False))
        self.assertEqual(premium_5kg.get("product_name"), "Premium Grease 5KG Texspin")
        self.assertEqual(premium_5kg.get("part_number"), "TXL1-5IP+")
        self.assertEqual(catalogue_mpn_value(premium_5kg), "TXL1-5IP+")

        self.assertFalse(superior_5kg.get("suppress_public_part_number", False))
        self.assertFalse(superior_5kg.get("suppress_product_schema_identifiers", False))
        self.assertEqual(superior_5kg.get("part_number"), "TXL3-5SG+")
        self.assertEqual(catalogue_mpn_value(superior_5kg), "TXL3-5SG+")

        self.assertFalse(premium_10kg.get("suppress_public_part_number", False))
        self.assertFalse(premium_10kg.get("suppress_product_schema_identifiers", False))
        self.assertEqual(premium_10kg.get("product_name"), "Premium Grease 10KG")
        self.assertEqual(premium_10kg.get("part_number"), "TXL1-10IP+")
        self.assertEqual(catalogue_mpn_value(premium_10kg), "TXL1-10IP+")

    def test_product_schema_rejects_mpn_when_public_identity_is_suppressed(self) -> None:
        suppressed_product = dict(
            self.product,
            part_number="TXL 3 - 5SG + 5KG",
            suppress_public_part_number=True,
            suppress_product_schema_identifiers=True,
        )
        offer = {
            "@type": "Offer",
            "url": "https://www.souviks.co.in/en/products/example-product",
            "priceCurrency": "INR",
            "price": 1250.50,
            "availability": "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition",
            "shippingDetails": {"@type": "OfferShippingDetails"},
            "hasMerchantReturnPolicy": {"@type": "MerchantReturnPolicy"},
        }
        valid = self.page({"offers": offer}).replace('"mpn": "LF19662", ', "", 1)
        with tempfile.TemporaryDirectory(dir=ROOT) as directory:
            path = Path(directory) / "premium-grease.html"
            path.write_text(valid, encoding="utf-8")
            result = inspect_product_page(path, suppressed_product)
        self.assertEqual(result["errors"], [])

        leaked = self.page({
            "mpn": "TXL 3 - 5SG + 5KG",
            "identifier": [{"value": "TXL 3 - 5SG + 5KG"}],
            "offers": offer,
        })
        with tempfile.TemporaryDirectory(dir=ROOT) as directory:
            path = Path(directory) / "premium-grease-leaked.html"
            path.write_text(leaked, encoding="utf-8")
            result = inspect_product_page(path, suppressed_product)
        self.assertIn(
            "Product.mpn must be omitted because Product schema identifier suppression is active",
            result["errors"],
        )
        self.assertIn(
            "Product.identifier must be omitted because Product schema identifier suppression is active",
            result["errors"],
        )

    def test_mpn_review_queue_records_evidence_without_inventing_candidates(self) -> None:
        products = [
            {
                "id": "SVKS000999",
                "slug": "washer-example",
                "brand_name": "TVS Girling",
                "product_name": "10 mm Benjo Washer",
                "category_name": "Fasteners & Hardware",
                "subcategory_name": "Washer",
                "part_number": "",
                "manufacturer_part_number": "",
                "hsn_supplier_invoice_match_status": "matched",
                "hsn_supplier_invoice_source_names": ["TVS Girling - 10 mm Benjo Washer"],
                "hsn_supplier_invoice_source_file": "hsn.xlsx",
                "hsn_stock_reference_status": "unique_consistent",
                "hsn_stock_reference_record_count": 1,
                "hsn_stock_reference_source_files": ["hsn-reference-part-1.csv"],
            },
            {
                "id": "SVKS000998",
                "brand_name": "Fleetguard",
                "product_name": "Priced Filter",
                "part_number": "LF99999",
                "selling_price": 100,
            },
            {
                "id": "SVKS000997",
                "brand_name": "Rider",
                "product_name": "Unknown PU Connector",
                "part_number": "",
                "manufacturer_part_number": "",
                "hsn_stock_reference_status": "not_in_source",
            },
        ]

        report = build_mpn_review_queue(products)

        self.assertEqual(report["summary"]["active_products_missing_mpn"], 2)
        self.assertEqual(report["summary"]["with_supplier_invoice_match"], 1)
        self.assertEqual(report["summary"]["with_unique_consistent_hsn_stock_reference"], 1)
        self.assertEqual(report["summary"]["not_in_hsn_stock_reference_source"], 1)
        self.assertEqual(report["summary"]["with_no_mpn_candidate"], 2)
        self.assertEqual(
            report["evidence_intersections"],
            [
                {
                    "supplier_invoice_match_status": "matched",
                    "hsn_stock_reference_status": "unique_consistent",
                    "count": 1,
                },
                {
                    "supplier_invoice_match_status": "not_recorded",
                    "hsn_stock_reference_status": "not_in_source",
                    "count": 1,
                },
            ],
        )
        item = next(row for row in report["items"] if row["product_id"] == "SVKS000999")
        self.assertIsNone(item["mpn_candidate"])
        self.assertEqual(item["supplier_invoice_source_descriptions"], ["TVS Girling - 10 mm Benjo Washer"])
        self.assertEqual(item["supplier_invoice_source_file"], "hsn.xlsx")
        self.assertEqual(item["review_status"], "awaiting_manufacturer_or_supplier_evidence")
        self.assertEqual(len(report["items"]), 2)

    def test_held_candidate_products_remain_without_guessed_mpn(self) -> None:
        products = json.loads(
            (ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8")
        )
        held_ids = {
            "SVKS000329",  # Harish bell crank set
            "SVKS000330",  # Harish Prima front spring bush
            "SVKS000429",  # BGL pressure plate: 8-hole vs 12-hole unresolved
            "SVKS000566",  # JMP trailer double-pin hanger: supplier has no code
            "SVKS000567",  # Everest UJ cross: 48 x 135 supplier match is ambiguous
            "SVKS000672",  # Bapi side indicator
            "SVKS000673",  # Bapi side indicator
            "SVKS000674",  # Bapi side indicator glass
            "SVKS000675",  # Bapi universal side indicator
        }
        by_id = {row.get("id"): row for row in products}
        self.assertTrue(held_ids.issubset(by_id))
        for product_id in held_ids:
            self.assertEqual(catalogue_mpn_value(by_id[product_id]), "", product_id)

        report = build_mpn_review_queue(products)
        queued = {row["product_id"]: row for row in report["items"]}
        # The 28 December owner-supplied Texspin overlay resolves the two
        # previously held Premium references; the remaining active MPN gap is 150.
        self.assertEqual(report["summary"]["active_products_missing_mpn"], 150)
        for product_id in held_ids:
            self.assertIn(product_id, queued)
            self.assertIsNone(queued[product_id]["mpn_candidate"], product_id)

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
