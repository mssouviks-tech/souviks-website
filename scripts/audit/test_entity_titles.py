#!/usr/bin/env python3
"""Regression tests for localized brand-page title generation."""
from __future__ import annotations

import html
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import (  # noqa: E402
    brand_page_title,
    category_hero_description,
    category_short_description,
    category_page_title,
    LOCALIZED_CATEGORY_TITLES,
    category_page_h1,
    update_category_h1,
    entity_meta_description,
    update_meta,
    update_page_title,
    update_collection_page_name_from_title,
    vehicle_page_title,
)


class CollectionPageStructuredTitleTests(unittest.TestCase):
    @staticmethod
    def _collection_page_nodes(value):
        found = []
        if isinstance(value, list):
            for child in value:
                found.extend(CollectionPageStructuredTitleTests._collection_page_nodes(child))
        elif isinstance(value, dict):
            schema_type = value.get("@type")
            types = schema_type if isinstance(schema_type, list) else [schema_type]
            if "CollectionPage" in types:
                found.append(value)
            for child in value.values():
                if isinstance(child, (dict, list)):
                    found.extend(CollectionPageStructuredTitleTests._collection_page_nodes(child))
        return found

    def test_collection_page_name_tracks_decoded_document_title_only(self) -> None:
        page = """<title>Truck &amp; Bus Brake Components | Souviks</title>
        <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "name": "Brakes Parts | Souviks",
          "about": {"@type": "Thing", "name": "Brakes"},
          "mainEntity": {"@type": "ItemList", "numberOfItems": 42}
        }
        </script>
        <script type="application/ld+json">
        {"@context":"https://schema.org","@type":"BreadcrumbList",
         "itemListElement":[{"@type":"ListItem","name":"Brakes"}]}
        </script>"""
        updated = update_collection_page_name_from_title(page)
        scripts = re.findall(
            r'<script\b[^>]*\btype=["\']application/ld\+json["\'][^>]*>([\s\S]*?)</script>',
            updated,
            flags=re.I,
        )
        self.assertEqual(len(scripts), 2)
        payloads = [json.loads(raw) for raw in scripts]
        collection = self._collection_page_nodes(payloads)
        self.assertEqual(len(collection), 1)
        self.assertEqual(collection[0]["name"], "Truck & Bus Brake Components | Souviks")
        self.assertEqual(collection[0]["about"]["name"], "Brakes")
        self.assertEqual(collection[0]["mainEntity"]["numberOfItems"], 42)
        self.assertEqual(payloads[1]["name"] if "name" in payloads[1] else "", "")
        self.assertEqual(update_collection_page_name_from_title(updated), updated)

    def test_all_priority_entity_html_has_matching_collection_page_name(self) -> None:
        routes = (
            ("categories", "filters"),
            ("categories", "suspension-steering"),
            ("brands", "tata-genuine-parts"),
            ("brands", "tvs-girling"),
            ("vehicles", "tata-signa"),
            ("vehicles", "tata-lpt"),
            ("vehicles", "tata-ace"),
        )
        for language in ("en", "hi", "bn"):
            for directory, slug in routes:
                path = ROOT / language / directory / f"{slug}.html"
                source = path.read_text(encoding="utf-8")
                title_match = re.search(
                    r"<title\b[^>]*>([\s\S]*?)</title\s*>",
                    source,
                    flags=re.I,
                )
                self.assertIsNotNone(title_match, f"{path.relative_to(ROOT)} has no document title")
                expected_title = html.unescape(
                    re.sub(r"<[^>]+>", " ", title_match.group(1))
                ).strip()
                scripts = re.findall(
                    r'<script\b[^>]*\btype=["\']application/ld\+json["\'][^>]*>([\s\S]*?)</script>',
                    source,
                    flags=re.I,
                )
                payloads = []
                for raw in scripts:
                    try:
                        payloads.append(json.loads(raw))
                    except json.JSONDecodeError:
                        continue
                collection = self._collection_page_nodes(payloads)
                self.assertEqual(
                    len(collection), 1,
                    f"{path.relative_to(ROOT)} must have exactly one CollectionPage node",
                )
                self.assertEqual(
                    collection[0].get("name"), expected_title,
                    f"{path.relative_to(ROOT)} CollectionPage.name must match its document title",
                )


class BrandPageTitleTests(unittest.TestCase):
    def test_titles_are_descriptive_localized_and_bounded(self) -> None:
        expected_terms = {
            "en": "Commercial Vehicle Parts",
            "hi": "ट्रक स्पेयर पार्ट्स",
            "bn": "ট্রাক স্পেয়ার পার্টস",
        }
        for language, term in expected_terms.items():
            with self.subTest(language=language):
                title = brand_page_title("JAI", language)
                self.assertGreaterEqual(len(title), 15)
                self.assertLessEqual(len(title), 70)
                self.assertIn("JAI", title)
                self.assertIn("Souviks", title)
                self.assertIn(term, title)

    def test_tata_genuine_parts_title_avoids_redundant_parts_wording(self) -> None:
        title = brand_page_title("Tata Genuine Parts", "en")
        self.assertEqual(title, "Tata Genuine Parts for Commercial Vehicles | Souviks")
        self.assertLessEqual(len(title), 70)
        self.assertEqual(brand_page_title("Tata Genuine Parts", "hi"), "Tata Genuine Parts ट्रक स्पेयर पार्ट्स | Souviks")
        self.assertEqual(brand_page_title("Tata Genuine Parts", "bn"), "Tata Genuine Parts ট্রাক স্পেয়ার পার্টস | Souviks")

    def test_tvs_girling_title_matches_catalogue_search_intent(self) -> None:
        title = brand_page_title("TVS Girling", "en")
        self.assertEqual(title, "TVS Girling Parts Catalogue | Souviks")
        self.assertLessEqual(len(title), 70)

    def test_long_brand_name_stays_within_title_contract(self) -> None:
        for language in ("en", "hi", "bn"):
            with self.subTest(language=language):
                title = brand_page_title("Extraordinarily Long Commercial Vehicle Manufacturer Brand", language)
                self.assertLessEqual(len(title), 70)
                self.assertIn("Souviks", title)

    def test_entity_meta_descriptions_are_complete_localized_and_bounded(self) -> None:
        products = [
            {
                "category_id": category,
                "category_name": category,
                "subcategory_name": "Replacement Part",
                "selling_price": 125.0,
            }
            for category in (
                "Air System", "Bearings", "Brakes", "Clutch Parts", "Cooling Pump"
            )
            for _ in range(21)
        ][:101]
        item = {"id": "tata-genuine-parts", "name": "Tata Genuine Parts"}
        descriptions = {
            language: entity_meta_description("brand", item, products, language)
            for language in ("en", "hi", "bn")
        }
        for language, description in descriptions.items():
            with self.subTest(language=language):
                self.assertGreaterEqual(len(description), 70)
                self.assertLessEqual(len(description), 158)
                self.assertIn("Tata Genuine Parts", description)
                self.assertNotIn("The listed range.", description)
                self.assertTrue(description.endswith((".", "।")))
        self.assertIn("101 commercial-vehicle listings", descriptions["en"])
        self.assertIn("5 categories", descriptions["en"])
        self.assertIn("prices shown on 101", descriptions["en"])
        self.assertIn("सक्रिय", descriptions["hi"])
        self.assertIn("সক্রিয়", descriptions["bn"])

    def test_tvs_girling_meta_description_matches_catalogue_queries_and_range(self) -> None:
        products = (
            [{"subcategory_name": "Clutch Master Cylinder"}] * 15
            + [{"subcategory_name": "Clutch Slave Cylinder"}]
            + [{"subcategory_name": "Brake Pad"}] * 3
            + [{"subcategory_name": "Air Repair Kit"}] * 14
            + [{}] * 96
        )
        snippet = entity_meta_description(
            "brand",
            {"id": "tvs-girling", "name": "TVS Girling"},
            products,
            "en",
        )

        self.assertEqual(len(products), 129)
        self.assertEqual(
            snippet,
            "TVS Girling at Souviks: 129 active parts, including 15 clutch master cylinders, "
            "3 brake-pad kits and 14 air repair kits. Check reference and fitment.",
        )
        self.assertGreaterEqual(len(snippet), 70)
        self.assertLessEqual(len(snippet), 158)

    def test_tvs_girling_generated_page_uses_the_verified_hero_and_meta_copy(self) -> None:
        page = (ROOT / "en" / "brands" / "tvs-girling.html").read_text(encoding="utf-8")
        hero = (
            "Souviks lists 129 active TVS Girling products, including 15 Clutch Master Cylinder "
            "listings, 3 Brake Pad kit listings and 14 Air Repair Kit listings."
        )
        meta = (
            "TVS Girling at Souviks: 129 active parts, including 15 clutch master cylinders, "
            "3 brake-pad kits and 14 air repair kits. Check reference and fitment."
        )
        catalogue = json.loads(
            (ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8")
        )
        tvs_products = [
            product for product in catalogue
            if product.get("active") is not False and product.get("brand_id") == "tvs-girling"
        ]
        self.assertEqual(len(tvs_products), 129)
        subcategory_counts = {}
        for product in tvs_products:
            subcategory = str(
                product.get("subcategory_name") or product.get("subcategory") or ""
            ).strip().casefold()
            if subcategory:
                subcategory_counts[subcategory] = subcategory_counts.get(subcategory, 0) + 1
        self.assertEqual(subcategory_counts.get("clutch master cylinder"), 15)
        self.assertEqual(subcategory_counts.get("clutch slave cylinder"), 3)
        self.assertEqual(subcategory_counts.get("brake pad"), 3)
        self.assertEqual(subcategory_counts.get("air repair kit"), 14)
        slave_cylinder_ids = {
            product.get("id")
            for product in tvs_products
            if str(
                product.get("subcategory_name") or product.get("subcategory") or ""
            ).strip().casefold() == "clutch slave cylinder"
        }
        self.assertEqual(
            slave_cylinder_ids,
            {"SVKS000471", "SVKS000472", "SVKS000483"},
        )
        corrected_slave = next(
            product for product in tvs_products if product.get("id") == "SVKS000483"
        )
        self.assertEqual(corrected_slave.get("product_name"), "Concentric Slave Cylinder")
        self.assertEqual(corrected_slave.get("subcategory_name"), "Clutch Slave Cylinder")
        self.assertIn(hero, page)
        self.assertGreaterEqual(page.count(meta), 3)
        for target in (
            "#brand-tvs-girling-brakes",
            "#brand-tvs-girling-air-system",
            "#brand-tvs-girling-clutch-parts",
        ):
            self.assertIn(f'href="{target}"', page)
            self.assertIn(f'id="{target[1:]}"', page)

    def test_meta_update_preserves_apostrophes_and_updates_all_previews(self) -> None:
        page = '''
        <meta name="description" content="Souviks' original description.">
        <meta property="og:description" content="Souviks' original social description.">
        <meta name="twitter:description" content="Souviks' original Twitter description.">
        '''
        description = (
            "Souviks' Tata Genuine Parts catalogue lists verified commercial-vehicle "
            "parts. Check part numbers and vehicle fitment before ordering."
        )
        updated = update_meta(page, description)
        escaped = "Souviks&#x27; Tata Genuine Parts catalogue lists verified commercial-vehicle parts."
        self.assertEqual(updated.count(escaped), 3)
        self.assertEqual(updated.count("<meta"), 3)
        self.assertIn('content="' + escaped, updated)
        self.assertNotIn("The listed range.", updated)

    def test_overlong_meta_uses_complete_sentence_boundary(self) -> None:
        first = "Tata Genuine Parts at Souviks covers truck and bus replacement components across several categories."
        second = (
            "The catalogue includes additional applications and common replacement areas for commercial vehicles."
        )
        snippet = update_meta(
            '<meta name="description" content="Old."><meta property="og:description" content="Old.">'
            '<meta name="twitter:description" content="Old.">',
            first + " " + second + " A third sentence follows."
        )
        self.assertIn('content="' + first + '"', snippet)
        self.assertNotIn("several categories. The catalogue", snippet)

    def test_document_and_social_titles_are_updated_together(self) -> None:
        page = """
        <title>JAI | Souviks</title>
        <meta property="og:title" content="JAI | Souviks">
        <meta name="twitter:title" content="JAI | Souviks">
        """
        title = "JAI Commercial Vehicle Parts | Souviks"
        updated = update_page_title(page, title)
        self.assertEqual(updated.count(title), 3)
        self.assertNotIn('content="JAI | Souviks"', updated)


class CategoryPageTitleTests(unittest.TestCase):
    def test_priority_category_hero_and_meta_copy_use_verified_catalogue_groups(self) -> None:
        filters = category_hero_description("filters", 280, "fallback")
        suspension = category_hero_description("suspension-steering", 588, "fallback")
        self.assertIn("280 active commercial-vehicle filter parts", filters)
        self.assertIn("fuel-water separators", filters)
        self.assertIn("588 active truck suspension and steering parts", suspension)
        self.assertIn("tie-rod ends, drag links", suspension)
        self.assertIn("cross holders and half-yokes", suspension)
        self.assertNotIn("steering yokes", suspension)
        brakes = category_hero_description("brakes", 440, "Existing copy")
        bearings = category_hero_description("bearings", 161, "Existing copy")
        self.assertIn("440 active commercial-vehicle brake parts", brakes)
        self.assertIn("161 active commercial-vehicle bearing parts", bearings)
        self.assertEqual(category_hero_description("brakes", 42, "Existing copy"), "Existing copy")
        self.assertEqual(category_short_description("brakes", 42, "Existing copy"), "Existing copy")

        filters_meta = entity_meta_description(
            "category", {"id": "filters", "name": "Filters"}, [{}] * 280, "en"
        )
        suspension_meta = entity_meta_description(
            "category", {"id": "suspension-steering", "name": "Suspension & Steering"}, [{}] * 588, "en"
        )
        for meta in (filters_meta, suspension_meta):
            self.assertGreaterEqual(len(meta), 70)
            self.assertLessEqual(len(meta), 158)
        self.assertIn("Browse 280 truck filter parts in India at Souviks", filters_meta)
        self.assertIn("Fleetguard, Leyparts", filters_meta)
        self.assertIn("280 truck filter parts", filters_meta)
        self.assertIn("588 truck suspension and steering parts", suspension_meta)
        self.assertIn("leaf springs, spring pins, tie-rod ends and drag links", suspension_meta)
        self.assertIn("Souviks supplies", suspension_meta)
        self.assertNotIn("manufacturer", suspension_meta.casefold())
        self.assertNotIn("steering yoke", suspension_meta.casefold())

    def test_repository_records_include_only_the_five_approved_english_titles(self) -> None:
        categories = json.loads(
            (ROOT / "assets" / "data" / "categories.json").read_text(encoding="utf-8")
        )
        by_id = {item.get("id"): item for item in categories}
        approved = {
            "filters": "Truck Filters for Commercial Vehicles in India | Souviks",
            "brakes": "Truck & Bus Brake Components | Souviks",
            "bearings": "Commercial Vehicle Bearings | Souviks",
            "clutch-parts": "Truck Clutch Parts & Components | Souviks",
            "suspension-steering": "Truck Suspension & Steering Parts | Souviks",
        }
        self.assertEqual(set(approved), {key for key in by_id if key in approved})
        for category_id, title in approved.items():
            with self.subTest(category=category_id):
                item = by_id[category_id]
                self.assertEqual(category_page_title(item, "en"), title)
                expected_localized = {
                    "filters": {
                        "hi": "कमर्शियल वाहन फ़िल्टर पार्ट्स | Souviks",
                        "bn": "কমার্শিয়াল গাড়ির ফিল্টার পার্টস | Souviks",
                    },
                    "brakes": {
                        "hi": "ट्रक और बस ब्रेक पार्ट्स | Souviks",
                        "bn": "ট্রাক ও বাসের ব্রেক পার্টস | Souviks",
                    },
                    "bearings": {
                        "hi": "कमर्शियल वाहन बेयरिंग्स | Souviks",
                        "bn": "কমার্শিয়াল গাড়ির বেয়ারিংস | Souviks",
                    },
                    "clutch-parts": {
                        "hi": "ट्रक क्लच पार्ट्स | Souviks",
                        "bn": "ট্রাক ক্লাচ পার্টস | Souviks",
                    },
                    "suspension-steering": {
                        "hi": "ट्रक सस्पेंशन और स्टीयरिंग पार्ट्स | Souviks",
                        "bn": "ট্রাক সাসপেনশন ও স্টিয়ারিং পার্টস | Souviks",
                    },
                }
                self.assertEqual(category_page_title(item, "hi"), expected_localized[category_id]["hi"])
                self.assertEqual(category_page_title(item, "bn"), expected_localized[category_id]["bn"])
                expected_h1 = {
                    "filters": "Commercial Vehicle Filters",
                    "brakes": "Truck & Bus Brake Components",
                    "bearings": "Commercial Vehicle Bearings",
                    "clutch-parts": "Truck Clutch Parts & Components",
                    "suspension-steering": "Truck Suspension & Steering Parts",
                }[category_id]
                self.assertEqual(category_page_h1(item, "en"), expected_h1)
                self.assertTrue(item.get("seo", {}).get("apply_h1_to_page", False))

    def test_all_13_category_titles_are_reviewed_and_localized_for_hindi_and_bengali(self) -> None:
        categories = json.loads(
            (ROOT / "assets" / "data" / "categories.json").read_text(encoding="utf-8")
        )
        by_id = {item.get("id"): item for item in categories}
        self.assertEqual(set(LOCALIZED_CATEGORY_TITLES), set(by_id))
        for category_id, translations in LOCALIZED_CATEGORY_TITLES.items():
            with self.subTest(category=category_id):
                self.assertEqual(set(translations), {"hi", "bn"})
                for language, expected in translations.items():
                    title = category_page_title(by_id[category_id], language)
                    self.assertEqual(title, expected)
                    self.assertLessEqual(len(title), 70)
                    self.assertIn("Souviks", title)
                    self.assertNotEqual(title, f"{by_id[category_id]['name']} | Souviks")

    def test_filters_title_matches_truck_filter_search_intent(self) -> None:
        categories = json.loads(
            (ROOT / "assets" / "data" / "categories.json").read_text(encoding="utf-8")
        )
        filters = next(item for item in categories if item.get("id") == "filters")
        title = category_page_title(filters, "en")

        self.assertTrue(title.startswith("Truck Filters"))
        self.assertIn("Commercial Vehicles in India", title)
        self.assertLessEqual(len(title), 70)

    def test_uses_only_explicitly_approved_english_category_titles(self) -> None:
        approved = {
            "filters": "Commercial Vehicle Filters in India | Souviks",
            "brakes": "Truck & Bus Brake Components | Souviks",
            "bearings": "Commercial Vehicle Bearings | Souviks",
            "clutch-parts": "Truck Clutch Parts & Components | Souviks",
            "suspension-steering": "Truck Suspension & Steering Parts | Souviks",
        }
        for category_id, title in approved.items():
            with self.subTest(category=category_id):
                item = {
                    "id": category_id,
                    "seo": {"title": title, "apply_title_to_page": True},
                }
                self.assertEqual(category_page_title(item, "en"), title)
                self.assertTrue(category_page_title(item, "hi"))
                self.assertTrue(category_page_title(item, "bn"))
                self.assertLessEqual(len(title), 70)

    def test_every_category_has_unique_localized_document_titles(self) -> None:
        categories = json.loads(
            (ROOT / "assets" / "data" / "categories.json").read_text(encoding="utf-8")
        )
        self.assertEqual(len(categories), 13)
        for item in categories:
            with self.subTest(category=item["id"]):
                english = category_page_title(item, "en") or f'{item["name"]} | Souviks'
                hindi = category_page_title(item, "hi")
                bengali = category_page_title(item, "bn")
                self.assertTrue(hindi)
                self.assertTrue(bengali)
                self.assertEqual(len({english, hindi, bengali}), 3)
                self.assertLessEqual(max(len(english), len(hindi), len(bengali)), 70)

    def test_ignores_unapproved_legacy_category_titles(self) -> None:
        item = {
            "id": "rubber-parts",
            "name": "Rubber Parts",
            "seo": {"title": "Rubber Parts Parts | Souviks"},
        }
        self.assertEqual(category_page_title(item, "en"), "")

    def test_applies_only_explicitly_approved_english_category_h1(self) -> None:
        headings = {
            "filters": "Commercial Vehicle Filters",
            "brakes": "Truck & Bus Brake Components",
            "bearings": "Commercial Vehicle Bearings",
            "clutch-parts": "Truck Clutch Parts & Components",
            "suspension-steering": "Truck Suspension & Steering Parts",
        }
        for category_id, heading in headings.items():
            with self.subTest(category=category_id):
                item = {
                    "id": category_id,
                    "seo": {"h1": heading, "apply_h1_to_page": True},
                }
                self.assertEqual(category_page_h1(item, "en"), heading)
                self.assertEqual(category_page_h1(item, "hi"), "")
                self.assertEqual(category_page_h1(item, "bn"), "")

    def test_updates_only_the_category_info_h1(self) -> None:
        page = (
            '<div class="category-info"><h1>Filters</h1>'
            '<p>Existing catalogue introduction.</p></div>'
        )
        updated = update_category_h1(page, "Commercial Vehicle Filters")
        self.assertIn("<h1>Commercial Vehicle Filters</h1>", updated)
        self.assertIn("<p>Existing catalogue introduction.</p>", updated)

    def test_rejects_category_titles_over_the_70_character_limit(self) -> None:
        item = {
            "id": "filters",
            "seo": {
                "title": "A" * 71,
                "apply_title_to_page": True,
            },
        }
        with self.assertRaises(ValueError):
            category_page_title(item, "en")

class VehiclePageTitleTests(unittest.TestCase):
    def test_titles_are_localized_descriptive_and_bounded(self) -> None:
        expected_terms = {
            "en": "Spare Parts",
            "hi": "स्पेयर पार्ट्स",
            "bn": "স্পেয়ার পার্টস",
        }
        for language, term in expected_terms.items():
            with self.subTest(language=language):
                title = vehicle_page_title("Tata Intra", language)
                self.assertIn("Tata Intra", title)
                self.assertIn(term, title)
                self.assertIn("Souviks", title)
                self.assertLessEqual(len(title), 70)

    def test_tata_signa_title_matches_catalogue_search_intent(self) -> None:
        title = vehicle_page_title("Tata Signa", "en")
        self.assertEqual(title, "Tata Signa Spare Parts Catalogue | Souviks")
        self.assertLessEqual(len(title), 70)

    def test_tata_ace_title_matches_spare_parts_list_intent(self) -> None:
        title = vehicle_page_title("Tata Ace", "en")
        self.assertEqual(title, "Tata Ace Spare Parts Catalogue | Souviks")
        self.assertLessEqual(len(title), 70)

    def test_long_model_name_uses_compact_descriptor_without_exceeding_limit(self) -> None:
        model = "Extraordinarily Long Commercial Vehicle Model With Multiple Qualifiers"
        for language in ("en", "hi", "bn"):
            with self.subTest(language=language):
                title = vehicle_page_title(model, language)
                self.assertLessEqual(len(title), 70)
                self.assertTrue(title.endswith("Souviks"))
                self.assertIn("Parts" if language == "en" else ("पार्ट्स" if language == "hi" else "পার্টস"), title)


if __name__ == "__main__":
    unittest.main(verbosity=2)
