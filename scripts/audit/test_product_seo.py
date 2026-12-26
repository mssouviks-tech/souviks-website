#!/usr/bin/env python3
"""Regression tests for factual product descriptions and SEO snippets."""
from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from product_seo import (  # noqa: E402
    build_factual_product_description,
    build_product_meta_description,
    build_product_schema_description,
    is_weak_product_description,
    product_part_number,
    schema_availability_url,
    schema_item_condition_url,
    sync_product_offer_facts_markup,
    sync_product_page_identity_markup,
    sync_product_page_vehicle_summary_markup,
)


class ProductSeoTests(unittest.TestCase):
    def setUp(self) -> None:
        self.product = {
            "id": "SVKS000123",
            "brand_name": "Texspin",
            "product_name": "TX-430-CRK9 Collector Ring",
            "name": "TX-430-CRK9 Collector Ring",
            "part_number": "TX-430-CRK9",
            "manufacturer_part_number": "TX-430-CRK9",
            "category_name": "Clutch Components",
            "subcategory_name": "Clutch Accessories",
            "description": (
                "The Texspin Tata Prima 430 dia. collector ring supports the "
                "mechanical linkage or assembly identified by the product name, "
                "allowing its connected parts to."
            ),
            "applications": ["Tata Prima 430"],
            "vehicles": ["Tata Prima 430"],
        }

    def test_known_generic_description_is_replaced_with_catalogue_facts(self) -> None:
        original = self.product["description"]
        self.assertTrue(is_weak_product_description(original))
        improved = build_product_schema_description(self.product)
        self.assertNotIn("supports the mechanical linkage", improved.lower())
        self.assertNotIn("allowing its connected parts", improved.lower())
        self.assertIn("Texspin", improved)
        self.assertIn("TX-430-CRK9", improved)
        self.assertIn("Clutch Accessories", improved)
        self.assertIn("Tata Prima 430", improved)
        self.assertNotIn("before ordering", improved.lower())

    def test_part_number_abbreviation_does_not_split_application_snippet(self) -> None:
        product = {
            "id": "SVKS001325",
            "brand_name": "Leyparts",
            "product_name": "Current Sensor",
            "name": "Current Sensor",
            "part_number": "X7826200",
            "category_name": "Electricals",
            "subcategory_name": "Sensor",
            "description": (
                "Leyparts Current Sensor (Part No. X7826200) is listed in Souviks' "
                "Sensor range within Electricals. Recorded applications: Haulage BSIII."
            ),
            "applications": ["Haulage BSIII"],
            "vehicles": [],
        }

        for language in ("en", "hi", "bn"):
            with self.subTest(language=language):
                snippet = build_product_meta_description(product, language=language)
                self.assertGreaterEqual(len(snippet), 70)
                self.assertLessEqual(len(snippet), 158)
                self.assertEqual(snippet.count("X7826200"), 1, msg=f"Unexpected duplicate part number: {snippet!r}")
                self.assertIn("Haulage BSIII", snippet)
                self.assertNotRegex(
                    snippet,
                    r"\\(Part No\\.\\s*Application:",
                )
                self.assertNotIn("(Part No. X7826200) (Part No.", snippet)

    def test_brand_part_number_precedes_oem_cross_reference_in_snippet(self) -> None:
        product = {
            "id": "SVKS000347",
            "brand_name": "Fleetguard",
            "product_name": "LF0902800 (LF9028)",
            "name": "LF0902800 (LF9028)",
            "part_number": "LF9028",
            "partNumber": "LF9028",
            "manufacturer_part_number": "252718130145",
            "manufacturer_part_numbers": ["252718130145"],
            "description": (
                "Genuine Fleetguard lube oil filter cross-referenced to Tata Genuine "
                "Parts 252718130145. Designed for heavy-duty diesel engine lubrication "
                "systems; confirm the filter housing and engine variant before ordering."
            ),
            "vehicles": ["Tata LPT"],
        }
        self.assertEqual(product_part_number(product), "LF9028")
        snippet = build_product_meta_description(product, language="en")
        self.assertIn("LF9028", snippet)
        self.assertNotIn("Part No. 252718130145", snippet)
        self.assertNotIn("(Part No. 252718130145)", snippet)

    def test_oem_reference_remains_separate_from_brand_part_number(self) -> None:
        product = {
            "brand_name": "WABCO",
            "product_name": "DDU Repair Kit",
            "part_number": "300003086",
            "manufacturer_part_number": "885444202516",
            "manufacturer_part_numbers": ["885444202516"],
            "description": (
                "WABCO DDU Repair Kit is catalogued under WABCO product reference "
                "300003086 and carries the vehicle/OE reference 885444202516."
            ),
        }
        self.assertEqual(product_part_number(product), "300003086")
        snippet = build_product_meta_description(product, language="en")
        self.assertIn("300003086", snippet)
        self.assertNotIn("Part No. 885444202516", snippet)

    def test_clutch_set_meta_description_does_not_end_in_a_partial_component_list(self) -> None:
        product = {
            "id": "SVKS000181",
            "brand_name": "Tata Genuine Parts",
            "product_name": "170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic",
            "name": "170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic",
            "part_number": "885425102829",
            "category_name": "Clutch Parts",
            "subcategory_name": "Clutch Kit",
            "description": (
                "The Tata Genuine Parts 170 mm clutch cover and disc kit with release "
                "bearing and bush combines the main friction and release components used "
                "to engage and disengage engine power at the gearbox. The clutch disc "
                "transfers torque when engaged, while the pressure plate and release "
                "bearing support smooth clutch operation. Confirm the engine, gearbox, "
                "spline and supplied bearing/bush configuration before ordering."
            ),
            "vehicles": ["Tata Ace", "Tata Magic"],
            "applications": ["Clutch Transmission System"],
        }
        snippet = build_product_meta_description(product, language="en")
        self.assertGreaterEqual(len(snippet), 70)
        self.assertLessEqual(len(snippet), 158)
        self.assertIn("885425102829", snippet)
        self.assertNotIn("bearing and (part no.", snippet.casefold())
        self.assertNotRegex(
            snippet.casefold(),
            r"\b(?:and|or|with|of|for|plus|[&+])\s+\(part no\.",
        )
        self.assertFalse(snippet.casefold().endswith((" and", " with", " of", " for")))

    def test_existing_specific_description_is_preserved_for_product_content(self) -> None:
        product = dict(self.product)
        product["description"] = (
            "The collector ring is a component in the Texspin TX-430-CRK9 assembly "
            "listed for the Tata Prima 430 application."
        )
        improved = build_product_schema_description(product)
        self.assertEqual(improved, product["description"])
        self.assertGreater(len(improved), 80)

    def test_fallback_does_not_repeat_part_number(self) -> None:
        result = build_factual_product_description(self.product)
        self.assertEqual(result.casefold().count("tx-430-crk9"), 1)

    def test_meta_description_is_bounded_and_page_specific(self) -> None:
        for language in ("en", "hi", "bn"):
            snippet = build_product_meta_description(self.product, language=language)
            self.assertGreaterEqual(len(snippet), 70)
            self.assertLessEqual(len(snippet), 158)
            self.assertIn("TX-430-CRK9", snippet)
            self.assertNotIn("allowing its connected parts", snippet.lower())
            self.assertFalse(snippet.endswith((" ", ",", ";", ":")))

    def test_meta_description_uses_explicit_factual_suffix_when_room_allows(self) -> None:
        product = {
            "brand_name": "TVS Girling",
            "product_name": "18 mm Union",
            "part_number": "18MM-UNION",
            "category_name": "Air System",
            "subcategory_name": "Air Repair Kit",
            "description": (
                "TVS Girling 18 mm Union joins matching air-line tube ends in a "
                "compressed-air connection."
            ),
            "vehicles": ["Universal"],
        }
        snippet = build_product_meta_description(product, language="en")
        self.assertLessEqual(len(snippet), 158)
        self.assertIn("TVS Girling", snippet)
        self.assertIn("Souviks", snippet)

    def test_meta_description_keeps_first_sentence_when_it_exceeds_snippet_budget(self) -> None:
        product = {
            "brand_name": "Texspin",
            "product_name": "380 CRK7 lever kit",
            "part_number": "TX-380-CRK7",
            "category_name": "Clutch Parts",
            "subcategory_name": "Collector Ring",
            "description": (
                "The Texspin 380 CRK7 lever kit (part TX-380-CRK7) has a descriptive "
                "sentence that exceeds the available search snippet space while retaining "
                "the product identity and core component context for prospective buyers. "
                "Vehicle applications include Tata LPT."
            ),
            "vehicles": ["Tata LPT"],
        }
        snippet = build_product_meta_description(product, language="en")
        self.assertLessEqual(len(snippet), 158)
        self.assertGreaterEqual(len(snippet), 80)
        self.assertIn("Texspin", snippet)
        self.assertIn("TX-380-CRK7", snippet)
        self.assertNotEqual(snippet, "Vehicle applications include Tata LPT.")
        self.assertTrue(snippet.endswith("Check part fitment, current price and availability with Souviks."))

    def test_short_lead_is_expanded_to_the_minimum_and_retains_part_number(self) -> None:
        product = {
            "brand_name": "ASK",
            "product_name": "Brake Linings",
            "part_number": "AFFBPTTS1",
            "category_name": "Brake Components",
            "subcategory_name": "Brake Linings",
            "description": (
                "ASK Brake Linings. These brake linings are listed for commercial-vehicle "
                "applications in the Souviks catalogue."
            ),
            "vehicles": ["Tata LPT"],
        }
        snippets = [
            build_product_meta_description(product, language=language)
            for language in ("en", "hi", "bn")
        ]
        for snippet in snippets:
            self.assertGreaterEqual(len(snippet), 70)
            self.assertLessEqual(len(snippet), 158)
            self.assertIn("AFFBPTTS1", snippet)
            self.assertIn("ASK Brake Linings", snippet)

        second_product = dict(product)
        second_product["part_number"] = "AFFBPTTS2"
        second_snippet = build_product_meta_description(second_product, language="en")
        self.assertNotEqual(snippets[0], second_snippet)
        self.assertIn("AFFBPTTS2", second_snippet)

    def test_long_product_snippet_keeps_recorded_vehicle_fitment(self) -> None:
        product = {
            "brand_name": "KFL",
            "product_name": "UJ Cross 48 x 135",
            "part_number": "KF5122",
            "category_name": "Suspension & Steering",
            "subcategory_name": "Cross Joint",
            "description": (
                "The KFL KF5122 UJ Cross 48 x 135 transmits torque between connected "
                "shafts while accommodating changes in shaft angle during driveline movement."
            ),
            "vehicles": ["Tata LPT", "Ashok Leyland 2516"],
            "applications": ["Propeller Shaft Assembly", "Driveline System"],
        }
        broad = build_product_meta_description(product, language="en")
        narrowed_product = dict(product)
        narrowed_product["vehicles"] = ["Ashok Leyland 2516"]
        narrowed_product["description"] = (
            "The KFL KF5122 UJ Cross 48 x 135 transmits torque between connected "
            "shafts while accommodating changes in shaft angle during driveline movement."
        )
        narrowed = build_product_meta_description(narrowed_product, language="en")

        for snippet in (broad, narrowed):
            self.assertGreaterEqual(len(snippet), 70)
            self.assertLessEqual(len(snippet), 158)
            self.assertIn("KF5122", snippet)
            self.assertTrue(snippet.endswith("Check part fitment, current price and availability with Souviks."))
        self.assertIn("Tata LPT", broad)
        self.assertIn("Ashok Leyland 2516", broad)
        self.assertNotEqual(broad, narrowed)
        self.assertIn("Ashok Leyland 2516", narrowed)

    def test_long_meta_description_preserves_terminal_thickness_variant(self) -> None:
        base = {
            "brand_name": "Harish",
            "product_name": "25 mm Spring Leaf Side Washer 4mm Thickness",
            "category_name": "Suspension & Steering",
            "subcategory_name": "Leaf Spring Side Washer",
            "description": (
                "The Harish 25 mm Spring Leaf Side Washer 4mm Thickness provides a bearing "
                "and spacing surface within the suspension assembly and controls contact "
                "between adjacent leaf spring components under load during vehicle operation. "
                "Vehicle applications include Tata LPT, Ashok Leyland 2516 and Eicher Pro Series."
            ),
            "vehicles": ["Tata LPT", "Ashok Leyland 2516", "Eicher Pro Series"],
            "applications": ["Leaf spring suspension"],
        }
        thinner = build_product_meta_description(base, language="en")

        thicker_product = dict(base)
        thicker_product["product_name"] = "25 mm Spring Leaf Side Washer 5mm Thickness"
        thicker_product["description"] = base["description"].replace(
            "4mm Thickness", "5mm Thickness"
        )
        thicker = build_product_meta_description(thicker_product, language="en")

        for snippet in (thinner, thicker):
            self.assertGreaterEqual(len(snippet), 70)
            self.assertLessEqual(len(snippet), 158)
            self.assertTrue(
                snippet.endswith("Check part fitment, current price and availability with Souviks.")
            )
        self.assertIn("4mm Thickness", thinner)
        self.assertIn("5mm Thickness", thicker)
        self.assertNotEqual(thinner, thicker)

    def test_long_localized_snippets_never_truncate_the_part_number(self) -> None:
        base = {
            "brand_name": "Texspin",
            "product_name": "Tata 1210/1312/1313/1510/1512/1612/1613/1615/1616 with hub",
            "category_name": "Clutch Parts",
            "subcategory_name": "Clutch Release Bearing",
            "description": (
                "The Texspin Tata 1210/1312/1313/1510/1512/1612/1613/1615/1616 with hub "
                "is listed in the commercial vehicle clutch release bearing range for "
                "the recorded Tata applications and the supplier catalogue specification."
            ),
            "vehicles": ["Tractors"],
            "applications": [
                "Clutch release and actuation system; fitment/specification: "
                "Tata 1210/1312/1313/1510/1512/1612/1613/1615/1616 with hub."
            ],
        }
        first = dict(base, part_number="1888180 WH")
        second = dict(base, part_number="TX-1888180 WH")
        for language in ("en", "hi", "bn"):
            first_snippet = build_product_meta_description(first, language=language)
            second_snippet = build_product_meta_description(second, language=language)
            for snippet, part in (
                (first_snippet, "1888180 WH"),
                (second_snippet, "TX-1888180 WH"),
            ):
                self.assertGreaterEqual(len(snippet), 70)
                self.assertLessEqual(len(snippet), 158)
                self.assertIn(part, snippet)
                self.assertNotIn("(Part No. Souviks", snippet)
            self.assertNotEqual(first_snippet, second_snippet)

    def test_search_console_priority_meta_overrides_are_bounded_and_identity_guarded(self) -> None:
        cases = [
            (
                {
                    "id": "SVKS000188",
                    "brand_name": "Tata Genuine Parts",
                    "product_name": "Assy. Water Pump ACE/Magic/Super Ace/Venture",
                    "part_number": "886720000003",
                },
                "Tata Ace water pump assembly (Part No. 886720000003) for Tata Ace, Tata Magic, Tata Super Ace and Tata Venture. Check engine variant and fitment with Souviks.",
            ),
            (
                {
                    "id": "SVKS000286",
                    "brand_name": "Fenner",
                    "product_name": "V Belt Mahindra Bolero",
                    "part_number": "4PK-986SPV",
                },
                "Fenner 4PK-986SPV V belt for Mahindra Bolero Pik-Up and Mahindra Bolero MaXX Pik-Up. Check current price and fitment with Souviks.",
            ),
            (
                {
                    "id": "SVKS000981",
                    "brand_name": "Tata Genuine Parts",
                    "product_name": "Tata Genuine DEF 20L bucket",
                    "part_number": "886399000003",
                },
                "Tata Genuine DEF 20 L bucket (Part No. 886399000003) is diesel exhaust fluid for SCR-equipped vehicles. Check specification and current price with Souviks.",
            ),
            (
                {
                    "id": "SVKS000181",
                    "brand_name": "Tata Genuine Parts",
                    "product_name": "170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic",
                    "part_number": "885425102829",
                },
                "Tata Genuine Parts 885425102829 170 mm clutch cover & disc set with release bearing and bush for Tata Ace/Magic. Confirm engine/gearbox before ordering.",
            ),
            (
                {
                    "id": "SVKS000184",
                    "brand_name": "Tata Genuine Parts",
                    "product_name": "ACE Crown Wheel & Pinion Set 39x8",
                    "part_number": "886335000005",
                },
                "Tata Genuine Parts 886335000005 39x8 crown wheel and pinion set for Tata Ace and Tata Ace Gold. Confirm axle ratio and variant before ordering.",
            ),
            (
                {
                    "id": "SVKS000458",
                    "brand_name": "Tata Genuine Parts",
                    "product_name": "Fuel Filter Spinon BS4",
                    "part_number": "278609990141",
                },
                "Tata Genuine Parts 278609990141 BS4 diesel fuel filter spin-on for Tata Ace and Tata Magic. Check fitment and current price with Souviks.",
            ),
            (
                {
                    "id": "SVKS000484",
                    "brand_name": "TVS Girling",
                    "product_name": "Clutch Master Cylinder",
                    "part_number": "29068161",
                },
                "TVS Girling 29068161 clutch master cylinder for the clutch hydraulic system. Confirm Tata TML LPO-series vehicle and clutch actuation variant before ordering.",
            ),
            (
                {
                    "id": "SVKS000871",
                    "brand_name": "WABCO",
                    "product_name": "Relay Valve Kit",
                    "part_number": "300003079",
                },
                "WABCO 300003079 Relay Valve Kit: WABCO lists a valve repair kit for the Ashok Leyland twin-cylinder 704 cc flange-mounted compressor. Verify fitment.",
            ),
            (
                {
                    "id": "SVKS000937",
                    "brand_name": "TVS Girling",
                    "product_name": "Air Spring for TATA HDT 16 Wheel",
                    "part_number": "SIAS7705",
                },
                "TVS Girling SIAS7705 RLM48-30 main air spring for Tata Motors HDT 16-wheel use. Verify mounting, axle position and fitment.",
            ),
            (
                {
                    "id": "SVKS000001",
                    "brand_name": "Fleetguard",
                    "product_name": "Filter Assy. Kit",
                    "part_number": "LF19662",
                },
                "Fleetguard LF19662 filter assembly kit is a replacement for the matching filter housing. Confirm fluid circuit, element and housing reference before ordering.",
            ),
            (
                {
                    "id": "SVKS000461",
                    "brand_name": "Tata Genuine Parts",
                    "product_name": "Piston Ring ACE BS3/4",
                    "part_number": "278803990113",
                },
                "Tata Ace piston ring 278803990113, Tata Genuine Parts, BS3/BS4 listing. Confirm engine code and ring grade; check current price before ordering.",
            ),
            (
                {
                    "id": "SVKS000822",
                    "brand_name": "Tata Genuine Parts",
                    "product_name": "Set of 3 filter (9902+9904+9916)",
                    "part_number": "885418032516",
                },
                "Tata Genuine Parts 885418032516: three-filter set 9902, 9904 and 9916 for Tata Ace. Verify engine variant, housing and each element before ordering.",
            ),
            (
                {
                    "id": "SVKS000770",
                    "brand_name": "Texspin",
                    "product_name": "Premium Grease 5KG Texspin",
                    "part_number": "TXL 3 - 5SG + 5KG",
                    "suppress_public_part_number": True,
                },
                "Texspin Premium Grease 5 kg pack. Confirm product code, grade and equipment specification against the current pack label before ordering.",
            ),
        ]

        for product, expected in cases:
            with self.subTest(product_id=product["id"]):
                snippet = build_product_meta_description(product, language="en")
                self.assertEqual(snippet, expected)
                self.assertGreaterEqual(len(snippet), 70)
                self.assertLessEqual(len(snippet), 158)
                if product.get("suppress_public_part_number"):
                    self.assertEqual(product_part_number(product), "")
                    self.assertNotIn(product["part_number"], snippet)
                else:
                    self.assertIn(product["part_number"], snippet)
                self.assertNotIn("₹", snippet)
                self.assertNotIn("in stock", snippet.casefold())

                for language in ("hi", "bn"):
                    localized = build_product_meta_description(product, language=language)
                    self.assertNotEqual(localized, snippet)
                    if product.get("suppress_public_part_number"):
                        self.assertNotIn(product["part_number"], localized)
                    else:
                        self.assertIn(product["part_number"], localized)

        wrong_part = dict(cases[0][0], part_number="WRONG-REFERENCE")
        with self.assertRaisesRegex(ValueError, "part identity does not match"):
            build_product_meta_description(wrong_part, language="en")

        wrong_brand = dict(cases[1][0], brand_name="Other Brand")
        with self.assertRaisesRegex(ValueError, "brand does not match"):
            build_product_meta_description(wrong_brand, language="en")

    def test_availability_is_never_inferred(self) -> None:
        self.assertEqual(
            schema_availability_url({"availability": "in_stock"}),
            "https://schema.org/InStock",
        )
        self.assertEqual(
            schema_availability_url({"stock_status": "OUT OF STOCK"}),
            "https://schema.org/OutOfStock",
        )
        self.assertIsNone(schema_availability_url({"availability": "available on request"}))
        self.assertIsNone(schema_availability_url({"selling_price": 95}))


    def test_suppressed_public_part_number_stays_out_of_copy_but_can_be_structured(self) -> None:
        product = {
            "brand_name": "UnoMinda",
            "product_name": "Tail Lamp Signa 24V",
            "name": "Tail Lamp Signa 24V",
            "part_number": "",
            "partNumber": "",
            "manufacturer_part_number": "TL-67027AML",
            "suppress_public_part_number": True,
            "description": "UnoMinda Tail Lamp Signa 24V for the recorded Tata Signa application.",
            "vehicles": ["Tata Signa"],
        }
        self.assertEqual(product_part_number(product), "")
        snippet = build_product_meta_description(product)
        schema_description = build_product_schema_description(product)
        self.assertNotIn("TL-67027AML", snippet)
        self.assertNotIn("TL-67027AML", schema_description)

    def test_explicit_condition_maps_to_schema_offer_item_condition(self) -> None:
        self.assertEqual(
            schema_item_condition_url({"condition": "new"}),
            "https://schema.org/NewCondition",
        )
        self.assertEqual(
            schema_item_condition_url({"item_condition": "USED"}),
            "https://schema.org/UsedCondition",
        )
        self.assertEqual(
            schema_item_condition_url({"itemCondition": "https://schema.org/RefurbishedCondition"}),
            "https://schema.org/RefurbishedCondition",
        )
        self.assertIsNone(schema_item_condition_url({"condition": "available on request"}))
        self.assertIsNone(schema_item_condition_url({"selling_price": 95}))

    def test_verified_offer_facts_are_rendered_and_idempotent(self) -> None:
        source = (
            '<div class="pdp-badges"><span class="pdp-stock">Availability subject to confirmation</span></div>'
            '<div class="pdp-meta"><div class="pdp-row"><strong>Brand</strong><span>Fleetguard</span></div></div>'
            '<section id="product-delivery-estimator"></section>'
        )
        product = {"availability": "in_stock", "condition": "new"}
        rendered = sync_product_offer_facts_markup(source, product, language="en")
        self.assertIn('<span class="pdp-stock">In Stock</span>', rendered)
        self.assertIn('<strong>Condition</strong><span>New</span>', rendered)
        self.assertEqual(rendered.count("<strong>Condition</strong>"), 1)
        self.assertEqual(
            sync_product_offer_facts_markup(rendered, product, language="en"),
            rendered,
        )

    def test_verified_offer_facts_are_localized(self) -> None:
        source = (
            '<div class="pdp-badges"><span class="pdp-stock">Pending</span></div>'
            '<div class="pdp-meta"><div class="pdp-row"><strong>Brand</strong><span>Fleetguard</span></div></div>'
            '<section id="product-delivery-estimator"></section>'
        )
        product = {"availability": "in_stock", "condition": "new"}
        hindi = sync_product_offer_facts_markup(source, product, language="hi")
        bengali = sync_product_offer_facts_markup(source, product, language="bn")
        self.assertIn("स्टॉक में उपलब्ध", hindi)
        self.assertIn("<strong>स्थिति</strong><span>नया</span>", hindi)
        self.assertIn("স্টকে উপলব্ধ", bengali)
        self.assertIn("<strong>অবস্থা</strong><span>নতুন</span>", bengali)


    def test_stale_static_h1_and_primary_image_alt_are_synced_even_when_embedded_name_is_current(self) -> None:
        source = (
            '<div class="pdp-main-image" role="button" '
            'aria-label="Enlarge 14&quot; Center Bolt 5/8 image">'
            '<img id="pdpMainImage" src="/image.webp" alt="14&quot; Center Bolt 5/8">'
            '</div>'
            '<h1 class="pdp-title">14&quot; Center Bolt 5/8</h1>'
        )
        product = {"product_name": '10" Center Bolt 5/8', "name": '10" Center Bolt 5/8'}

        updated = sync_product_page_identity_markup(source, product)

        self.assertIn('<h1 class="pdp-title">10" Center Bolt 5/8</h1>', updated)
        self.assertIn('alt="10&quot; Center Bolt 5/8"', updated)
        self.assertIn('aria-label="Enlarge 10&quot; Center Bolt 5/8 image"', updated)
        self.assertNotIn("14&quot;", updated)

    def test_visible_compatible_vehicle_row_uses_canonical_catalogue_fitment(self) -> None:
        source = (
            '<div class="pdp-row"><strong>Compatible Vehicles</strong>'
            '<span>Tata LPT</span></div>'
        )

        updated = sync_product_page_vehicle_summary_markup(
            source, ["Ashok Leyland U-Truck"], language="en"
        )

        self.assertIn("<span>Ashok Leyland U-Truck</span>", updated)
        self.assertNotIn("Tata LPT", updated)

    def test_bengali_compatible_vehicle_label_is_updated_from_catalogue_fitment(self) -> None:
        source = (
            '<div class="pdp-row"><strong>সামঞ্জস্যপূর্ণ যানবাহন</strong>'
            '<span>Tata LPT</span></div>'
        )

        updated = sync_product_page_vehicle_summary_markup(
            source, ["Ashok Leyland U-Truck"], language="bn"
        )

        self.assertIn("<span>Ashok Leyland U-Truck</span>", updated)
        self.assertNotIn("Tata LPT", updated)

    def test_missing_vehicle_list_uses_confirmation_not_an_inferred_fitment(self) -> None:
        source = (
            '<div class="pdp-row"><strong>Compatible Vehicles</strong>'
            '<span>Tata LPT</span></div>'
        )

        updated = sync_product_page_vehicle_summary_markup(source, [], language="en")

        self.assertIn("<span>Confirm vehicle application</span>", updated)
        self.assertNotIn("Tata LPT", updated)


if __name__ == "__main__":
    unittest.main(verbosity=2)
