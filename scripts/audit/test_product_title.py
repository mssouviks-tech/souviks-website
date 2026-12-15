#!/usr/bin/env python3
"""Regression tests for product-title variants and safe shortening."""
from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from product_title import (  # noqa: E402
    build_product_page_title,
    seo_product_name_for_title,
    shorten_product_name_for_title,
    unique_vehicle_title_variants,
)


class ProductTitleShorteningTests(unittest.TestCase):
    def test_short_names_remain_unchanged(self) -> None:
        self.assertEqual(shorten_product_name_for_title("Front Leaf Spring", 30), "Front Leaf Spring")

    def test_left_and_right_side_suffixes_are_preserved(self) -> None:
        left = shorten_product_name_for_title(
            "H/L Assy 1312/1210 WT/P Line Glass P43 LH", 34
        )
        right = shorten_product_name_for_title(
            "H/L Assy 1312/1210 WT/P Line Glass P43 RH", 34
        )
        self.assertLessEqual(len(left), 34)
        self.assertLessEqual(len(right), 34)
        self.assertTrue(left.endswith("P43 LH"), left)
        self.assertTrue(right.endswith("P43 RH"), right)
        self.assertNotEqual(left, right)

    def test_type_number_is_preserved(self) -> None:
        title = shorten_product_name_for_title(
            "Tata LPT 3718 Front Parabolic Leaf Spring Type 2", 34
        )
        self.assertLessEqual(len(title), 34)
        self.assertTrue(title.endswith("Leaf Spring Type 2"), title)

    def test_auxiliary_variant_is_preserved(self) -> None:
        title = shorten_product_name_for_title(
            "TML Intra V30 Front Suspension Main Leaf AUX-A", 28
        )
        self.assertLessEqual(len(title), 28)
        self.assertTrue(title.endswith("Main Leaf AUX-A"), title)

    def test_size_and_oversize_qualifiers_are_preserved(self) -> None:
        size_variant = shorten_product_name_for_title(
            "25 mm Spring Leaf Side Washer 4mm Thickness", 34
        )
        oversize_variant = shorten_product_name_for_title(
            "Kingpin Thrust Pad 1st O/S", 24
        )
        self.assertLessEqual(len(size_variant), 34)
        self.assertLessEqual(len(oversize_variant), 24)
        self.assertTrue(size_variant.endswith("4mm Thickness"), size_variant)
        self.assertTrue(oversize_variant.endswith("1st O/S"), oversize_variant)

    def test_exact_word_boundary_preserves_the_complete_final_word(self) -> None:
        name = "170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic"
        self.assertEqual(
            shorten_product_name_for_title(name, 26),
            "170 mm Clutch Cover & Disc",
        )

    def test_shortening_does_not_leave_dangling_punctuation(self) -> None:
        title = shorten_product_name_for_title(
            "Very Long Commercial Vehicle Component Description, RH", 24
        )
        self.assertLessEqual(len(title), 24)
        self.assertFalse(title.endswith((" ", ",", ";", ":", "-", ".")))

    def test_shortening_removes_incomplete_parenthetical_component_lists(self) -> None:
        title_name = shorten_product_name_for_title(
            "Set of 3 (CP + PR + CRB) 190 Dia", 24
        )
        self.assertEqual(title_name, "Set of 3 190 Dia")
        self.assertFalse(title_name.endswith(("(", "+", "&", "and")))

    def test_shortening_does_not_leave_dangling_conjunctions_or_operators(self) -> None:
        examples = [
            ("170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic", 24),
            ("Assembly with bracket and support", 26),
            ("Set of 3 (CP + PR + CRB) 190 Dia", 24),
        ]
        for name, limit in examples:
            with self.subTest(name=name):
                shortened = shorten_product_name_for_title(name, limit)
                self.assertLessEqual(len(shortened), limit)
                self.assertFalse(
                    shortened.casefold().endswith((" and", " or", " with", " of", " for", "+", "&", "/")),
                    shortened,
                )
                self.assertFalse(shortened.endswith("("), shortened)

    def test_product_page_title_stays_readable_for_long_clutch_product_names(self) -> None:
        cases = [
            (
                "Tata Genuine Parts",
                "885425092829",
                "Set of 3 (CP + PR + CRB) 190 Dia",
                "Set of 3",
            ),
            (
                "Tata Genuine Parts",
                "885425102829",
                "170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic",
                "170 mm Clutch Cover & Disc",
            ),
        ]
        for brand, part, name, expected in cases:
            with self.subTest(part=part):
                title = build_product_page_title(brand, part, name)
                self.assertLessEqual(len(title), 70)
                self.assertIn(expected, title)
                self.assertFalse(title.endswith(("(", "+", "&", "and", "with", "of", "for")))

    def test_crown_wheel_title_keeps_the_complete_component_pair(self) -> None:
        title = build_product_page_title(
            "Tata Genuine Parts",
            "886335000005",
            "ACE Crown Wheel & Pinion Set 39x8",
        )
        self.assertLessEqual(len(title), 70)
        self.assertIn("Crown Wheel & Pinion", title)
        self.assertFalse(title.endswith("& | Souviks"), title)

    def test_diameter_qualifier_survives_parenthetical_component_list_shortening(self) -> None:
        shortened = shorten_product_name_for_title(
            "Set of 3 (CP + PR + CRB) 190 Dia", 24
        )
        self.assertEqual(shortened, "Set of 3 190 Dia")
        title = build_product_page_title(
            "Tata Genuine Parts",
            "885425092829",
            "Set of 3 (CP + PR + CRB) 190 Dia",
        )
        self.assertLessEqual(len(title), 70)
        self.assertIn("190 Dia", title)
        self.assertNotIn("(CP +", title)

    def test_high_impression_product_titles_preserve_distinguishing_terms(self) -> None:
        cases = [
            (
                "Tata Genuine Parts",
                "886720000004",
                "Water Pump 2518 E3 Mod. High Flow",
                ("Water Pump 2518", "High Flow"),
            ),
            (
                "Tata Genuine Parts",
                "278618999994",
                "Oil Filter Element Spinon BS4",
                ("Oil Filter", "Spinon BS4"),
            ),
            (
                "Tata Genuine Parts",
                "554629100109",
                "Concentric Slave Cylinder Assy. BS6",
                ("Concentric Slave Cylinder",),
            ),
        ]
        for brand, part, name, required_terms in cases:
            with self.subTest(part=part):
                title = build_product_page_title(brand, part, name)
                self.assertLessEqual(len(title), 80 if name.upper().endswith((" BS3", " BS4", " BS6")) else 70)
                for term in required_terms:
                    self.assertIn(term, title)

    def test_complete_terminal_emission_variant_titles_use_a_controlled_extended_budget(self) -> None:
        cases = [
            ("272425000235", "Clutch Set Assy. Dia 215 BS6", "Tata Genuine Parts - 272425000235 Clutch Set Assy. Dia 215 BS6 | Souviks"),
            ("272425400235", "Clutch Cover Assy. Dia 215 BS6", "Tata Genuine Parts - 272425400235 Clutch Cover Assy. Dia 215 BS6 | Souviks"),
            ("554629100109", "Concentric Slave Cylinder Assy. BS6", "Tata Genuine Parts - 554629100109 Concentric Slave Cylinder Assy. BS6 | Souviks"),
            ("554629100110", "Clutch Master Cylinder with Hose BS6", "Tata Genuine Parts - 554629100110 Clutch Master Cylinder with Hose BS6 | Souviks"),
            ("278618999994", "Oil Filter Element Spinon BS4", "Tata Genuine Parts - 278618999994 Oil Filter Element Spinon BS4 | Souviks"),
            ("570918130102", "Oil Filter Element Spinon BS4", "Tata Genuine Parts - 570918130102 Oil Filter Element Spinon BS4 | Souviks"),
            ("208230100108", "Accelerator Cable 3105 mm BS3", "Tata Genuine Parts - 208230100108 Accelerator Cable 3105 mm BS3 | Souviks"),
        ]
        for part, name, expected in cases:
            with self.subTest(part=part):
                title = build_product_page_title("Tata Genuine Parts", part, name)
                self.assertEqual(title, expected)
                self.assertLessEqual(len(title), 80)

    def test_terminal_emission_variant_survives_when_complete_title_exceeds_budget(self) -> None:
        cases = [
            ("886409000006", "Fuel Filter Element Kit 1.5L/2.2L BS6"),
            ("TX 6396SC", "Clutch Release Bearing for Ashok Leyland 1.75\" 6S GB 380 dia BS6"),
        ]
        for part, name in cases:
            with self.subTest(part=part):
                brand = "Texspin" if part == "TX 6396SC" else "Tata Genuine Parts"
                title = build_product_page_title(brand, part, name)
                self.assertLessEqual(len(title), 70)
                self.assertIn("BS6", title)

    def test_shared_part_identity_uses_distinct_recorded_vehicle_qualifiers(self) -> None:
        products = [
            {
                "id": "SVKS000276",
                "brand_name": "Leyparts",
                "part_number": "F0987915",
                "product_name": "Pivot Pin Relay Drop Arm",
                "vehicles": ["Tata LPT"],
            },
            {
                "id": "SVKS000761",
                "brand_name": "Leyparts",
                "part_number": "F0987915",
                "product_name": "Pivot Pin Relay   Drop Arm",
                "vehicles": ["Ashok Leyland 2516"],
            },
        ]
        variants = unique_vehicle_title_variants(products)
        self.assertEqual(variants, {
            "SVKS000276": "Tata LPT",
            "SVKS000761": "Ashok Leyland 2516",
        })
        titles = [
            build_product_page_title(
                product["brand_name"],
                product["part_number"],
                product["product_name"],
                variants[product["id"]],
            )
            for product in products
        ]
        self.assertNotEqual(titles[0], titles[1])
        self.assertIn("Tata LPT", titles[0])
        self.assertIn("Ashok Leyland 2516", titles[1])
        self.assertIn("F0987915", titles[0])
        self.assertIn("F0987915", titles[1])
        self.assertTrue(all(len(title) <= 70 for title in titles))

    def test_overlapping_multi_vehicle_profiles_generate_distinct_qualified_titles(self) -> None:
        products = [
            {
                "id": "SVKS000345",
                "brand_name": "KFL",
                "part_number": "KF5122",
                "product_name": "UJ Cross 48 x 135",
                "vehicles": ["Tata LPT", "Ashok Leyland 2516"],
            },
            {
                "id": "SVKS000841",
                "brand_name": "KFL",
                "part_number": "KF5122",
                "product_name": "UJ Cross 48 x 135",
                "vehicles": ["Ashok Leyland 2516"],
            },
        ]
        variants = unique_vehicle_title_variants(products)
        self.assertEqual(
            variants,
            {
                "SVKS000345": "Tata LPT, Ashok Leyland 2516",
                "SVKS000841": "Ashok Leyland 2516",
            },
        )
        titles = [
            build_product_page_title(
                product["brand_name"],
                product["part_number"],
                product["product_name"],
                variants[product["id"]],
            )
            for product in products
        ]
        self.assertNotEqual(titles[0], titles[1])
        self.assertIn("Tata LPT", titles[0])
        self.assertIn("Ashok Leyland 2516", titles[0])
        self.assertIn("Ashok Leyland 2516", titles[1])
        self.assertIn("KF5122", titles[0])
        self.assertIn("KF5122", titles[1])
        self.assertTrue(all(len(title) <= 70 for title in titles))

    def test_identical_multi_vehicle_profiles_do_not_generate_title_variants(self) -> None:
        products = [
            {"id": "A", "brand": "X", "part_number": "123", "name": "Part", "vehicles": ["Tata LPT", "Ashok Leyland 2516"]},
            {"id": "B", "brand": "X", "part_number": "123", "name": "Part", "vehicles": ["tata lpt", "Ashok Leyland 2516"]},
        ]
        self.assertEqual(unique_vehicle_title_variants(products), {})

    def test_universal_or_shared_vehicle_values_do_not_generate_title_variants(self) -> None:
        products = [
            {"id": "A", "brand": "X", "part_number": "123", "name": "Part", "vehicles": ["Universal"]},
            {"id": "B", "brand": "X", "part_number": "123", "name": "Part", "vehicles": ["Tata LPT"]},
        ]
        self.assertEqual(unique_vehicle_title_variants(products), {})



    def test_gsc_supported_product_name_overrides_only_affect_title_projection(self) -> None:
        cases = [
            (
                "SVKS000981",
                "Tata Genuine DEF 20L bucket",
                "DEF 20L Bucket",
                "886399000003",
            ),
            (
                "SVKS000188",
                "Assy. Water Pump ACE/Magic/Super Ace/Venture",
                "Water Pump ACE/Magic",
                "886720000003",
            ),
        ]
        for product_id, original_name, compact_name, part in cases:
            with self.subTest(product_id=product_id):
                title_name = seo_product_name_for_title(product_id, original_name)
                self.assertEqual(title_name, compact_name)
                title = build_product_page_title(
                    "Tata Genuine Parts", part, title_name
                )
                self.assertLessEqual(len(title), 70)
                self.assertIn(compact_name, title)
                self.assertIn(part, title)
        self.assertEqual(
            seo_product_name_for_title("SVKS000981X", "A different product"),
            "A different product",
        )
        self.assertEqual(
            seo_product_name_for_title("SVKS000188X", "A different product"),
            "A different product",
        )

if __name__ == "__main__":
    unittest.main(verbosity=2)
