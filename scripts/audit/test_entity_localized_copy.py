#!/usr/bin/env python3
"""Ensure localized entity-page body copy uses the chosen language and factual catalogue data."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import (  # noqa: E402
    category_hero_description,
    category_short_description,
    context_section,
    entity_meta_description,
    localized_entity_description,
    vehicle_hero_description,
    tvs_girling_brand_hero_description,
    tata_genuine_parts_brand_hero_description,
)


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

    def test_brakes_bearings_and_clutch_hero_and_localized_intro_copy_use_verified_groups(self) -> None:
        cases = {
            "brakes": {
                "count": 440,
                "hero_terms": (
                    "brake linings",
                    "brake valves",
                    "brake chambers",
                    "brake hardware",
                    "brake assemblies",
                    "brake drums",
                    "brake hoses",
                    "slack adjusters",
                    "actuators",
                ),
                "short_terms": ("brake linings", "brake valves", "chambers", "drums", "actuators"),
                "hi_terms": ("440 सक्रिय", "ब्रेक लाइनिंग", "ब्रेक वाल्व", "ब्रेक चैंबर", "एक्सल"),
                "bn_terms": ("440টি সক্রিয়", "ব্রেক লাইনিং", "ব্রেক ভালভ", "ব্রেক চেম্বার", "অ্যাক্সেল"),
            },
            "bearings": {
                "count": 161,
                "hero_terms": (
                    "kingpin bearings",
                    "taper roller bearings",
                    "center bearings",
                    "clutch release bearings",
                    "dimensions",
                    "assembly position",
                ),
                "short_terms": ("kingpin", "taper roller", "center", "clutch release bearing"),
                "hi_terms": ("161 सक्रिय", "किंगपिन", "टेपर रोलर", "क्लच रिलीज़ बेयरिंग", "आयाम"),
                "bn_terms": ("161টি সক্রিয়", "কিংপিন", "টেপার রোলার", "ক্লাচ রিলিজ বেয়ারিং", "মাপ"),
            },
            "clutch-parts": {
                "count": 83,
                "hero_terms": (
                    "clutch master cylinders",
                    "clutch release bearings",
                    "clutch plates",
                    "covers",
                    "kits and assemblies",
                    "part reference",
                    "vehicle/engine application",
                ),
                "short_terms": ("master cylinders", "release bearings", "plates", "covers", "kits and assemblies"),
                "hi_terms": ("83 सक्रिय", "क्लच मास्टर सिलेंडर", "क्लच रिलीज़ बेयरिंग", "दर्ज वाहन/इंजन एप्लिकेशन"),
                "bn_terms": ("83টি সক্রিয়", "ক্লাচ মাস্টার সিলিন্ডার", "ক্লাচ রিলিজ বেয়ারিং", "নথিভুক্ত গাড়ি/ইঞ্জিনের প্রয়োগ"),
            },
        }
        for category_id, case in cases.items():
            item = {"id": category_id, "name": category_id.title(), "description": "Generic fallback"}
            products = [{} for _ in range(case["count"])]
            hero = category_hero_description(category_id, case["count"], item["description"])
            short = category_short_description(category_id, case["count"], item["description"])
            localized = localized_entity_description("category", item, products, "hi")
            bengali = localized_entity_description("category", item, products, "bn")
            with self.subTest(category=category_id):
                for term in case["hero_terms"]:
                    self.assertIn(term, hero.casefold())
                for term in case["short_terms"]:
                    self.assertIn(term, short.casefold())
                for term in case["hi_terms"]:
                    self.assertIn(term, localized)
                for term in case["bn_terms"]:
                    self.assertIn(term, bengali)
                self.assertIn(str(case["count"]), hero)
                self.assertNotEqual(hero, "Generic fallback")

        self.assertEqual(category_hero_description("clutch-parts", 82, "Stale fallback"), "Stale fallback")
        self.assertEqual(category_short_description("clutch-parts", 82, "Stale fallback"), "Stale fallback")

    def test_clutch_category_meta_description_covers_multiple_real_subcategories(self) -> None:
        subcategory_counts = (
            ("Clutch Master Cylinder", 17),
            ("Clutch Release Bearing", 14),
            ("Collector Ring", 8),
            ("Clutch Plate", 7),
            ("Clutch Cover", 6),
            ("Clutch Kit", 5),
            ("Clutch Assembly", 4),
            ("Flywheel Assembly", 4),
            ("Clutch Disc", 3),
            ("Clutch Slave Cylinder", 3),
            ("Pressure Plate", 3),
            ("Clutch Release Parts", 2),
            ("Clutch Spring", 2),
            ("Clutch Pipe", 1),
            ("Clutch Booster", 1),
            ("Clutch Lever", 1),
            ("Clutch Servo", 1),
            ("Clutch Repair Kit", 1),
        )
        products = [
            {
                "category_id": "clutch-parts",
                "category_name": "Clutch Parts",
                "subcategory_name": subcategory,
            }
            for subcategory, total in subcategory_counts
            for _ in range(total)
        ]
        self.assertEqual(len(products), 83)
        item = {"id": "clutch-parts", "name": "Clutch Parts"}

        expected = {
            "en": (
                "Clutch parts at Souviks: 83 listings for master cylinders, release bearings, "
                "plates, covers, kits and assemblies. Check part reference and vehicle fitment."
            ),
            "hi": (
                "Souviks पर 83 कमर्शियल-वाहन क्लच पार्ट्स देखें: मास्टर सिलेंडर, रिलीज़ बेयरिंग, "
                "प्लेट, कवर, किट और असेंबली। पार्ट नंबर और फिटमेंट जाँचें।"
            ),
            "bn": (
                "Souviks-এ 83টি বাণিজ্যিক-যানের ক্লাচ পার্ট দেখুন: মাস্টার সিলিন্ডার, রিলিজ বেয়ারিং, "
                "প্লেট, কভার, কিট ও অ্যাসেম্বলি। পার্ট নম্বর ও ফিটমেন্ট যাচাই করুন।"
            ),
        }
        for language, expected_description in expected.items():
            with self.subTest(language=language):
                description = entity_meta_description("category", item, products, language)
                self.assertEqual(description, expected_description)
                self.assertGreaterEqual(len(description), 70)
                self.assertLessEqual(len(description), 158)

        self.assertIn("master cylinders, release bearings, plates, covers, kits and assemblies", expected["en"])
        self.assertIn("Clutch Master Cylinder", dict(subcategory_counts))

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

    def test_tata_signa_search_copy_reflects_pricing_coverage_and_component_groups(self) -> None:
        category_counts = (
            ("suspension-steering", "Suspension & Steering", 54),
            ("bearings", "Bearings", 11),
            ("electricals", "Electricals", 7),
            ("filters", "Filters", 6),
            ("clutch-parts", "Clutch Parts", 6),
            ("brakes", "Brakes", 4),
            ("engine-components", "Engine Components", 3),
            ("air-system", "Air System", 2),
            ("cooling-system", "Cooling System", 1),
            ("fasteners-hardware", "Fasteners & Hardware", 1),
        )
        products = []
        for category_id, category_name, total in category_counts:
            for _ in range(total):
                products.append(
                    {
                        "category_id": category_id,
                        "category_name": category_name,
                        "selling_price": 1250 if len(products) < 93 else None,
                    }
                )

        self.assertEqual(len(products), 95)
        hero = vehicle_hero_description("tata-signa", 95, 10, "Generic fallback.", products)
        self.assertIn("95 active Tata Signa spare parts", hero)
        self.assertIn("10 catalogue categories", hero)
        self.assertIn("Prices are displayed on 93 listings; 2 currently require a quotation.", hero)
        self.assertIn(
            "Suspension & Steering (54), Bearings (11), Electricals (7), Clutch Parts (6)",
            hero,
        )
        self.assertIn("recorded application", hero)
        self.assertIn("exact Signa variant, model year, engine and axle", hero)
        self.assertNotIn("fixed price list", hero.casefold())
        self.assertNotIn("downloadable pdf", hero.casefold())

        item = {
            "id": "tata-signa",
            "model": "Tata Signa",
            "categories": [
                {"id": category_id, "name": category_name}
                for category_id, category_name, _ in category_counts
            ],
        }
        meta = entity_meta_description("vehicle", item, products, "en")
        self.assertEqual(
            meta,
            "Tata Signa parts catalogue at Souviks: 95 active listings across 10 categories; "
            "93 show prices. Confirm variant, model year, engine and axle before ordering.",
        )
        self.assertLessEqual(len(meta), 158)
        self.assertNotIn("price list", meta.casefold())




    def test_tata_signa_localized_hero_uses_corrected_95_product_coverage(self) -> None:
        category_counts = (
            ("suspension-steering", "Suspension & Steering", 54),
            ("bearings", "Bearings", 11),
            ("electricals", "Electricals", 7),
            ("filters", "Filters", 6),
            ("clutch-parts", "Clutch Parts", 6),
            ("brakes", "Brakes", 4),
            ("engine-components", "Engine Components", 3),
            ("air-system", "Air System", 2),
            ("cooling-system", "Cooling System", 1),
            ("fasteners-hardware", "Fasteners & Hardware", 1),
        )
        products = []
        for category_id, category_name, total in category_counts:
            for _ in range(total):
                products.append({
                    "category_id": category_id,
                    "category_name": category_name,
                    "selling_price": 1250 if len(products) < 93 else None,
                })
        item = {"id": "tata-signa", "model": "Tata Signa"}
        hindi = localized_entity_description("vehicle", item, products, "hi")
        bengali = localized_entity_description("vehicle", item, products, "bn")
        self.assertIn("95 सक्रिय स्पेयर पार्ट्स", hindi)
        self.assertIn("93 लिस्टिंग पर कीमत दिखाई गई है", hindi)
        self.assertIn("Suspension & Steering (54)", hindi)
        self.assertIn("95টি সক্রিয় স্পেয়ার পার্ট", bengali)
        self.assertIn("93টি লিস্টিংয়ে দাম দেখানো আছে", bengali)
        self.assertIn("Suspension & Steering (54)", bengali)

    def test_tata_lpt_hero_qualifies_series_level_fitment_and_verified_groups(self) -> None:
        category_counts = (
            ("Suspension & Steering", 156),
            ("Bearings", 19),
            ("Filters", 19),
            ("Clutch Parts", 16),
            ("Electricals", 15),
            ("Engine Components", 15),
            ("Air System", 7),
            ("Brakes", 6),
            ("Rubber Parts", 5),
            ("Fasteners & Hardware", 3),
            ("Lubricants", 1),
        )
        products = []
        for category_name, total in category_counts:
            products.extend({"category_name": category_name} for _ in range(total))

        self.assertEqual(len(products), 262)
        hero = vehicle_hero_description("tata-lpt", 262, 11, "Generic fallback.", products)
        self.assertIn("262 active spare parts mapped to Tata LPT", hero)
        self.assertIn("11 catalogue categories", hero)
        self.assertIn(
            "Suspension & Steering (156), Bearings (19), Filters (19), "
            "Clutch Parts (16), Electricals (15)",
            hero,
        )
        self.assertIn("recorded application", hero)
        self.assertIn("exact LPT series or model, vehicle year, engine and axle", hero)

    def test_tata_ace_hero_uses_verified_references_prices_and_variant_guardrails(self) -> None:
        category_counts = (
            ("Suspension & Steering", 21),
            ("Engine Components", 15),
            ("Filters", 12),
            ("Brakes", 9),
            ("Electricals", 6),
            ("Clutch Parts", 3),
            ("Rubber Parts", 3),
            ("Bearings", 2),
            ("Cooling System", 2),
            ("Fasteners & Hardware", 1),
        )
        products = []
        for category_name, total in category_counts:
            for index in range(total):
                product = {"category_name": category_name, "selling_price": 1250, "vehicles": ["Tata Ace"]}
                if category_name == "Suspension & Steering" and index == 0:
                    product.update({"brand": "KFL", "name": "I.J. Cross Tata Ace Mint", "part_number": "KF5110"})
                if category_name == "Clutch Parts" and index == 0:
                    product.update({
                        "brand": "Tata Genuine Parts",
                        "name": "Set of 3 (CP + PR + CRB) 190 Dia",
                        "part_number": "885425092829",
                        "vehicles": ["Tata Ace", "Tata Magic"],
                    })
                products.append(product)

        self.assertEqual(len(products), 74)
        hero = vehicle_hero_description("tata-ace", 74, 10, "Generic fallback.", products)
        self.assertIn("74 active Tata Ace spare parts", hero)
        self.assertIn("Prices are displayed on 74 listings.", hero)
        self.assertIn(
            "Suspension & Steering (21), Engine Components (15), Filters (12), "
            "Brakes (9), Electricals (6)",
            hero,
        )
        self.assertIn("KFL I.J. Cross (KF5110) is recorded for Tata Ace.", hero)
        self.assertIn(
            "Tata Genuine Parts clutch set (885425092829) is recorded for Tata Ace and Tata Magic.",
            hero,
        )
        self.assertIn("Ace Gold, Ace HT / HT Diesel, Ace XL, Ace Zip, Ace Mega and Super Ace", hero)
        self.assertIn("rather than assuming interchangeability", hero)

        item = {"id": "tata-ace", "model": "Tata Ace"}
        meta = entity_meta_description("vehicle", item, products, "en")
        self.assertEqual(
            meta,
            "Tata Ace spare parts catalogue at Souviks: 74 active listings; prices shown on 74. "
            "Check part numbers, exact variant, year and engine before ordering.",
        )
        self.assertLessEqual(len(meta), 158)

    def test_tata_ace_copy_distinguishes_related_recorded_applications(self) -> None:
        vehicle = {"id": "tata-ace", "model": "Tata Ace"}
        hindi = localized_entity_description("vehicle", vehicle, self.products, "hi")
        bengali = localized_entity_description("vehicle", vehicle, self.products, "bn")
        self.assertIn("Tata Ace HT / HT Diesel", hindi)
        self.assertIn("Tata Ace Mega", hindi)
        self.assertIn("Tata Super Ace", hindi)
        self.assertIn("कुछ पार्ट्स एक से अधिक अनुप्रयोगों", hindi)
        self.assertIn("Tata Ace HT / HT Diesel", bengali)
        self.assertIn("Tata Ace Mega", bengali)
        self.assertIn("Tata Super Ace", bengali)
        self.assertIn("কিছু পার্ট একাধিক প্রয়োগের", bengali)

        # Other vehicle pages keep the existing generic model/variant reminder.
        other = localized_entity_description(
            "vehicle", {"id": "tata-lpt", "model": "Tata LPT"}, self.products, "bn"
        )
        self.assertNotIn("Tata Super Ace", other)

    def test_tata_ace_meta_description_is_localized_and_bounded(self) -> None:
        vehicle = {
            "id": "tata-ace",
            "model": "Tata Ace",
            "categories": [{"id": "brakes"}],
        }
        for language, expected in (
            ("en", "exact variant, year and engine"),
            ("hi", "HT, Mega या Super Ace"),
            ("bn", "HT, Mega বা Super Ace"),
        ):
            meta = entity_meta_description("vehicle", vehicle, self.products, language)
            self.assertIn(expected, meta)
            self.assertLessEqual(len(meta), 158)

    def test_tata_genuine_parts_hero_and_meta_use_verified_catalogue_coverage(self) -> None:
        category_counts = (
            ("engine-components", "Engine Components", 27),
            ("filters", "Filters", 19),
            ("clutch-parts", "Clutch Parts", 11),
            ("brakes", "Brakes", 9),
            ("rubber-parts", "Rubber Parts", 9),
            ("suspension-steering", "Suspension & Steering", 8),
            ("cooling-system", "Cooling System", 5),
            ("lubricants", "Lubricants", 5),
            ("electricals", "Electricals", 4),
            ("bearings", "Bearings", 3),
            ("fasteners-hardware", "Fasteners & Hardware", 1),
        )
        products = []
        for category_id, category_name, total in category_counts:
            for _ in range(total):
                index = len(products)
                vehicles = (
                    ["Tata Ace"] if index < 49 else
                    ["Tata Magic"] if index < 78 else
                    ["Tata LPT"] if index < 97 else
                    ["Universal"]
                )
                products.append({
                    "id": f"SVKS{index:06d}",
                    "category_id": category_id,
                    "category_name": category_name,
                    "selling_price": 299 if index < 101 else None,
                    "vehicles": vehicles,
                })

        self.assertEqual(len(products), 101)
        hero = tata_genuine_parts_brand_hero_description(products)
        self.assertIn("101 active Tata Genuine Parts products", hero)
        self.assertIn("11 categories", hero)
        self.assertIn("prices are shown on 101 listings", hero)
        self.assertIn("Engine Components (27)", hero)
        self.assertIn("Filters (19)", hero)
        self.assertIn("Clutch Parts (11)", hero)
        self.assertIn("Brakes (9)", hero)
        self.assertIn("Tata Ace, Tata Magic, Tata LPT", hero)
        self.assertIn("product's application and exact fitment", hero)
        self.assertNotIn("authorised", hero.casefold())
        self.assertNotIn("official stockist", hero.casefold())
        self.assertNotIn("Part No.", hero)

        item = {"id": "tata-genuine-parts", "name": "Tata Genuine Parts"}
        meta = entity_meta_description("brand", item, products, "en")
        self.assertLessEqual(len(meta), 158)
        self.assertGreaterEqual(len(meta), 70)
        self.assertIn("Tata Genuine Parts", meta)
        self.assertIn("101 commercial-vehicle listings", meta)
        self.assertIn("101", meta)
        self.assertIn("fitment", meta.casefold())
        self.assertNotIn("authorised", meta.casefold())
        self.assertNotIn("official stockist", meta.casefold())

    def test_tvs_girling_hero_promotes_verified_high_intent_product_families(self) -> None:
        products = (
            [{"subcategory_name": "Clutch Master Cylinder"}] * 16
            + [{"subcategory_name": "Brake Pad"}] * 3
            + [{"subcategory_name": "Air Repair Kit"}] * 14
            + [{}] * 96
        )
        hero = tvs_girling_brand_hero_description(products)

        self.assertIn("129 active TVS Girling products", hero)
        self.assertIn("16 Clutch Master Cylinder listings", hero)
        self.assertIn("3 Brake Pad kit listings", hero)
        self.assertIn("14 Air Repair Kit listings", hero)
        self.assertIn("Brakes, Air System and Clutch Parts", hero)
        self.assertIn("exact part reference", hero)
        self.assertIn("caliper and pad profile", hero)
        self.assertNotIn("10 mm Benjo Washer", hero)


    def test_suspension_steering_meta_prioritizes_verified_category_groups(self) -> None:
        item = {"id": "suspension-steering", "name": "Suspension & Steering"}
        category_products = [{}] * 588

        meta = entity_meta_description("category", item, category_products, "en")
        hero = category_hero_description("suspension-steering", 588, "")
        short = category_short_description("suspension-steering", 588, "")

        self.assertEqual(
            meta,
            "Souviks supplies 588 truck suspension and steering parts, including "
            "leaf springs, spring pins, tie-rod ends and drag links. Confirm exact fitment.",
        )
        self.assertLessEqual(len(meta), 158)
        self.assertNotIn("steering yoke", meta.casefold())
        self.assertNotIn("manufacturer", meta.casefold())
        # The broader category intro still names the verified lower-volume yoke/teeth groups.
        self.assertIn("slip yokes", hero.casefold())
        self.assertIn("drive-flange teeth", hero.casefold())
        self.assertIn("slip yokes", short.casefold())
        self.assertIn("drive-flange teeth", short.casefold())

    def test_brakes_and_bearings_meta_descriptions_are_localized_and_bounded(self) -> None:
        cases = {
            "brakes": {
                "count": 440,
                "expected": {
                    "en": (
                        "Browse 440 truck and bus brake parts at Souviks, including brake linings, "
                        "valves, chambers, drums and actuators. Check part number and vehicle fitment."
                    ),
                    "hi": (
                        "Souviks पर 440 कमर्शियल वाहन ब्रेक पार्ट्स देखें: ब्रेक लाइनिंग, वाल्व, "
                        "चैंबर, ड्रम और एक्टुएटर। ऑर्डर से पहले पार्ट नंबर और वाहन फिटमेंट जाँचें।"
                    ),
                    "bn": (
                        "Souviks-এ 440টি বাণিজ্যিক-যানের ব্রেক পার্ট দেখুন: ব্রেক লাইনিং, ভালভ, "
                        "চেম্বার, ড্রাম ও অ্যাকচুয়েটর। অর্ডারের আগে পার্ট নম্বর ও ফিটমেন্ট যাচাই করুন।"
                    ),
                },
            },
            "bearings": {
                "count": 161,
                "expected": {
                    "en": (
                        "Browse 161 commercial-vehicle bearings at Souviks: kingpin, taper roller, "
                        "center and clutch release types. Check part number and fitment."
                    ),
                    "hi": (
                        "Souviks पर 161 कमर्शियल वाहन बेयरिंग पार्ट्स देखें: किंगपिन, टेपर रोलर, "
                        "सेंटर और क्लच रिलीज़ बेयरिंग। ऑर्डर से पहले पार्ट नंबर और फिटमेंट जाँचें।"
                    ),
                    "bn": (
                        "Souviks-এ 161টি বাণিজ্যিক-যানের বেয়ারিং পার্ট দেখুন: কিংপিন, টেপার রোলার, "
                        "সেন্টার ও ক্লাচ রিলিজ বেয়ারিং। অর্ডারের আগে পার্ট নম্বর ও ফিটমেন্ট যাচাই করুন।"
                    ),
                },
            },
        }
        for category_id, case in cases.items():
            item = {"id": category_id, "name": category_id.title()}
            products = [{} for _ in range(case["count"])]
            for language, expected in case["expected"].items():
                with self.subTest(category=category_id, language=language):
                    actual = entity_meta_description("category", item, products, language)
                    self.assertEqual(actual, expected)
                    self.assertGreaterEqual(len(actual), 70)
                    self.assertLessEqual(len(actual), 158)

    def test_english_copy_remains_unchanged(self) -> None:
        item = {"id": "filters", "name": "Filters", "description": "Approved English copy."}
        self.assertEqual(
            localized_entity_description("category", item, self.products, "en"),
            "Approved English copy.",
        )


    def test_ashok_leyland_2516_hero_and_snippets_use_catalogue_evidence(self) -> None:
        category_counts = (
            ("Suspension & Steering", 82),
            ("Filters", 22),
            ("Brakes", 18),
            ("Electricals", 17),
            ("Engine Components", 17),
            ("Clutch Parts", 13),
            ("Bearings", 11),
            ("Air System", 7),
            ("Rubber Parts", 3),
            ("Lubricants", 3),
        )
        products = []
        for category_name, total in category_counts:
            for _ in range(total):
                products.append({
                    "category_name": category_name,
                    "selling_price": None if len(products) >= 191 else 1250,
                    "vehicles": ["Ashok Leyland 2516"],
                })

        self.assertEqual(len(products), 193)
        self.assertEqual(sum(1 for product in products if product.get("selling_price")), 191)
        vehicle = {
            "id": "ashok-leyland-2516",
            "model": "Ashok Leyland 2516",
            "categories": [{"name": name} for name, _ in category_counts],
        }
        hero = vehicle_hero_description(
            "ashok-leyland-2516", len(products), len(category_counts), "Generic fallback.", products
        )
        self.assertIn("Souviks maps 193 active catalogue listings", hero)
        self.assertIn("across 10 categories", hero)
        self.assertIn("Prices are displayed on 191 listings.", hero)
        self.assertIn(
            "Suspension & Steering (82), Filters (22), Brakes (18), Electricals (17), Engine Components (17)",
            hero,
        )
        self.assertIn("part reference and recorded application", hero)
        self.assertIn("exact 2516 variant, model year, engine and axle", hero)
        self.assertNotIn("2516 XL", hero)
        self.assertNotIn("tipper", hero.casefold())
        self.assertNotIn("all variants", hero.casefold())

        for language in ("en", "hi", "bn"):
            meta = entity_meta_description("vehicle", vehicle, products, language)
            self.assertLessEqual(len(meta), 158)
            self.assertIn("191", meta)
            localized = localized_entity_description(
                "vehicle", {**vehicle, "description": hero}, products, language
            )
            self.assertIn("193", localized)
            self.assertIn("191", localized)
            if language == "en":
                self.assertIn("recorded application", localized.casefold())

        self.assertIn("spare parts", entity_meta_description("vehicle", vehicle, products, "en"))
        self.assertIn("part reference", entity_meta_description("vehicle", vehicle, products, "en"))
        self.assertIn("वेरिएंट", entity_meta_description("vehicle", vehicle, products, "hi"))
        self.assertIn("ভ্যারিয়েন্ট", entity_meta_description("vehicle", vehicle, products, "bn"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
