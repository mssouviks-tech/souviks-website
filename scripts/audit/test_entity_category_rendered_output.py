#!/usr/bin/env python3
"""Verify generated category titles and localized SEO copy in rendered HTML."""
from __future__ import annotations

import json
import re
import sys
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import (  # noqa: E402
    ENTITY_PRODUCT_GALLERY_PREVIEW_LIMIT,
    entity_product_galleries,
)

APPROVED = {
    "filters": {
        "title": "Truck Filters for Commercial Vehicles in India | Souviks",
        "h1": "Commercial Vehicle Filters",
    },
    "brakes": {
        "title": "Truck & Bus Brake Components | Souviks",
        "h1": "Truck & Bus Brake Components",
    },
    "bearings": {
        "title": "Commercial Vehicle Bearings | Souviks",
        "h1": "Commercial Vehicle Bearings",
    },
    "clutch-parts": {
        "title": "Truck Clutch Parts & Components | Souviks",
        "h1": "Truck Clutch Parts & Components",
    },
    "suspension-steering": {
        "title": "Truck Suspension & Steering Parts | Souviks",
        "h1": "Truck Suspension & Steering Parts",
    },
}


class CategoryPageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.metadata: dict[str, str] = {}
        self.links: list[tuple[str, str]] = []
        self.alternate_hrefs: dict[str, str] = {}
        self.title_parts: list[str] = []
        self.h1_parts: list[str] = []
        self.in_title = False
        self.in_h1 = False
        self.gallery_counts: dict[str, int] = {}
        self.gallery_card_counts: dict[str, int] = {}
        self.current_gallery_id = ""
        self.in_gallery_count = False
        self.gallery_count_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = {key.casefold(): value or "" for key, value in attrs}
        if tag == "meta":
            key = attributes.get("property") or attributes.get("name")
            if key:
                self.metadata[key.casefold()] = attributes.get("content", "")
        elif tag == "link":
            rel = attributes.get("rel", "").casefold()
            href = attributes.get("href", "")
            self.links.append((rel, href))
            hreflang = attributes.get("hreflang", "").casefold()
            if "alternate" in rel.split() and hreflang:
                self.alternate_hrefs[hreflang] = href
        elif tag == "title":
            self.in_title = True
        elif tag == "h1" and not self.h1_parts:
            self.in_h1 = True
        elif tag == "section" and "entity-product-gallery" in attributes.get("class", "").split():
            self.current_gallery_id = attributes.get("id", "")
            if self.current_gallery_id:
                self.gallery_card_counts[self.current_gallery_id] = 0
        elif tag == "article" and self.current_gallery_id and "product-card" in attributes.get("class", "").split():
            self.gallery_card_counts[self.current_gallery_id] += 1
        elif tag == "span" and "entity-product-gallery__count" in attributes.get("class", "").split():
            self.in_gallery_count = True
            self.gallery_count_parts = []

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.in_h1:
            self.h1_parts.append(data)
        if self.in_gallery_count:
            self.gallery_count_parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag == "h1":
            self.in_h1 = False
        elif tag == "span" and self.in_gallery_count:
            count_match = re.search(r"\d+", "".join(self.gallery_count_parts))
            if self.current_gallery_id and count_match:
                self.gallery_counts[self.current_gallery_id] = int(count_match.group(0))
            self.in_gallery_count = False
            self.gallery_count_parts = []
        elif tag == "section" and self.current_gallery_id:
            self.current_gallery_id = ""

    @property
    def title(self) -> str:
        return "".join(self.title_parts).strip()

    @property
    def h1(self) -> str:
        return "".join(self.h1_parts).strip()

    @property
    def canonical(self) -> str:
        for rel, href in self.links:
            if "canonical" in rel.split():
                return href
        return ""


class GeneratedCategoryTitleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        categories = json.loads(
            (ROOT / "assets" / "data" / "categories.json").read_text(encoding="utf-8")
        )
        cls.categories = {item.get("id"): item for item in categories}
        cls.catalogue = json.loads(
            (ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8")
        )

    def test_approved_titles_reach_generated_document_and_social_metadata(self) -> None:
        for slug, expected in APPROVED.items():
            with self.subTest(category=slug):
                record = self.categories[slug]
                seo = record.get("seo", {})
                self.assertTrue(seo.get("apply_title_to_page"))
                self.assertEqual(seo.get("title"), expected["title"])
                self.assertTrue(seo.get("apply_h1_to_page"))
                self.assertEqual(seo.get("h1"), expected["h1"])

                page_path = ROOT / "en" / "categories" / f"{slug}.html"
                parser = CategoryPageParser()
                parser.feed(page_path.read_text(encoding="utf-8"))

                self.assertEqual(parser.title, expected["title"])
                self.assertEqual(parser.metadata.get("og:title"), expected["title"])
                self.assertEqual(parser.metadata.get("twitter:title"), expected["title"])
                description = parser.metadata.get("description", "").strip()
                self.assertGreaterEqual(len(description), 70)
                self.assertLessEqual(len(description), 158)
                self.assertNotIn("The listed range.", description)
                if slug == "filters":
                    self.assertEqual(
                        description,
                        "Browse 280 truck filter parts in India at Souviks, including Fleetguard, Leyparts, Tata Genuine Parts, Bosch and Mahle. Confirm part and engine fitment.",
                    )
                elif slug == "suspension-steering":
                    self.assertEqual(
                        description,
                        "Souviks supplies 588 truck suspension and steering parts, including leaf springs, spring pins, tie-rod ends and drag links. Confirm exact fitment.",
                    )
                elif slug == "clutch-parts":
                    self.assertEqual(
                        description,
                        "Clutch parts at Souviks: 83 listings for master cylinders, release bearings, plates, covers, kits and assemblies. Check part reference and vehicle fitment.",
                    )
                self.assertEqual(parser.h1, expected["h1"])
                self.assertEqual(
                    parser.canonical,
                    f"https://www.souviks.co.in/en/categories/{slug}",
                )
                robots = parser.metadata.get("robots", "").casefold()
                self.assertIn("index", robots)
                self.assertNotIn("noindex", robots)

    def test_brakes_and_bearings_hero_copy_is_present_in_generated_pages(self) -> None:
        expected = {
            "brakes": {
                "en": (
                    "Souviks lists 440 active commercial-vehicle brake parts, including brake linings, "
                    "brake valves, brake chambers, brake hardware, brake assemblies, brake drums, "
                    "brake hoses, slack adjusters and actuators."
                ),
                "hi": "Souviks की Brakes श्रेणी में 440 सक्रिय कमर्शियल-वाहन ब्रेक पार्ट्स सूचीबद्ध हैं:",
                "bn": "Souviks-এর Brakes বিভাগে 440টি সক্রিয় বাণিজ্যিক-যানের ব্রেক পার্ট তালিকাভুক্ত:",
            },
            "bearings": {
                "en": (
                    "Souviks lists 161 active commercial-vehicle bearing parts, including kingpin "
                    "bearings, taper roller bearings, center bearings and clutch release bearings."
                ),
                "hi": "Souviks की Bearings श्रेणी में 161 सक्रिय कमर्शियल-वाहन बेयरिंग पार्ट्स सूचीबद्ध हैं:",
                "bn": "Souviks-এর Bearings বিভাগে 161টি সক্রিয় বাণিজ্যিক-যানের বেয়ারিং পার্ট তালিকাভুক্ত:",
            },
        }
        for category_id, languages in expected.items():
            for language, phrase in languages.items():
                with self.subTest(category=category_id, language=language):
                    page_path = ROOT / language / "categories" / f"{category_id}.html"
                    page = page_path.read_text(encoding="utf-8")
                    self.assertIn(phrase, page)

    def test_brakes_and_bearings_meta_descriptions_are_localized_in_generated_html(self) -> None:
        expected = {
            "brakes": {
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
            "bearings": {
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
        }
        for category_id, languages in expected.items():
            for language, description in languages.items():
                with self.subTest(category=category_id, language=language):
                    parser = CategoryPageParser()
                    page_path = ROOT / language / "categories" / f"{category_id}.html"
                    parser.feed(page_path.read_text(encoding="utf-8"))
                    self.assertEqual(parser.metadata.get("description"), description)
                    self.assertEqual(parser.metadata.get("og:description"), description)
                    self.assertEqual(parser.metadata.get("twitter:description"), description)
                    self.assertGreaterEqual(len(description), 70)
                    self.assertLessEqual(len(description), 158)

    def test_clutch_description_and_social_metadata_are_localized_in_generated_html(self) -> None:
        expected_descriptions = {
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
        for language, expected in expected_descriptions.items():
            with self.subTest(language=language):
                parser = CategoryPageParser()
                page_path = ROOT / language / "categories" / "clutch-parts.html"
                parser.feed(page_path.read_text(encoding="utf-8"))
                self.assertEqual(parser.metadata.get("description"), expected)
                self.assertEqual(parser.metadata.get("og:description"), expected)
                self.assertEqual(parser.metadata.get("twitter:description"), expected)
                self.assertGreaterEqual(len(expected), 70)
                self.assertLessEqual(len(expected), 158)

    def test_clutch_hero_copy_is_localized_in_generated_html(self) -> None:
        expected = {
            "en": (
                "Souviks lists 83 active commercial-vehicle clutch parts, including clutch master "
                "cylinders, clutch release bearings, clutch plates, covers, kits and assemblies. "
                "Confirm the part reference and recorded vehicle/engine application before ordering."
            ),
            "hi": (
                "Souviks की Clutch Parts श्रेणी में 83 सक्रिय कमर्शियल-वाहन क्लच पार्ट्स सूचीबद्ध हैं: "
                "क्लच मास्टर सिलेंडर, क्लच रिलीज़ बेयरिंग, क्लच प्लेट, क्लच कवर, क्लच किट और क्लच "
                "असेंबली। ऑर्डर से पहले पार्ट नंबर और दर्ज वाहन/इंजन एप्लिकेशन मिलाएँ।"
            ),
            "bn": (
                "Souviks-এর Clutch Parts বিভাগে 83টি সক্রিয় বাণিজ্যিক-যানের ক্লাচ পার্ট তালিকাভুক্ত: "
                "ক্লাচ মাস্টার সিলিন্ডার, ক্লাচ রিলিজ বেয়ারিং, ক্লাচ প্লেট, ক্লাচ কভার, ক্লাচ কিট ও "
                "ক্লাচ অ্যাসেম্বলি। অর্ডারের আগে পার্ট নম্বর ও নথিভুক্ত গাড়ি/ইঞ্জিনের প্রয়োগ মিলিয়ে নিন।"
            ),
        }
        for language, paragraph in expected.items():
            with self.subTest(language=language):
                page_path = ROOT / language / "categories" / "clutch-parts.html"
                page = page_path.read_text(encoding="utf-8")
                self.assertIn(f"<p>{paragraph}</p>", page)
                self.assertIn("<div>Products: 83</div>", page)

    def test_priority_category_hreflang_is_region_targeted_and_reciprocal(self) -> None:
        for slug in APPROVED:
            expected = {
                "en-in": f"https://www.souviks.co.in/en/categories/{slug}",
                "bn-in": f"https://www.souviks.co.in/bn/categories/{slug}",
                "hi-in": f"https://www.souviks.co.in/hi/categories/{slug}",
                "x-default": f"https://www.souviks.co.in/en/categories/{slug}",
            }
            for language in ("en", "hi", "bn"):
                with self.subTest(category=slug, language=language):
                    parser = CategoryPageParser()
                    page_path = ROOT / language / "categories" / f"{slug}.html"
                    parser.feed(page_path.read_text(encoding="utf-8"))
                    self.assertEqual(parser.alternate_hrefs, expected)
                    self.assertEqual(
                        parser.canonical,
                        f"https://www.souviks.co.in/{language}/categories/{slug}",
                    )

    def test_generated_subcategory_galleries_preserve_totals_and_bound_card_previews(self) -> None:
        for slug in APPROVED:
            expected: dict[str, int] = {}
            for product in self.catalogue:
                if product.get("active") is False or product.get("category_id") != slug:
                    continue
                subcategory_id = str(product.get("subcategory_id") or "").strip()
                if not subcategory_id:
                    continue
                gallery_id = f"category-{slug}-{subcategory_id}"
                expected[gallery_id] = expected.get(gallery_id, 0) + 1

            self.assertTrue(expected, f"{slug}: expected at least one active subcategory gallery")
            for language in ("en", "hi", "bn"):
                with self.subTest(category=slug, language=language):
                    parser = CategoryPageParser()
                    page_path = ROOT / language / "categories" / f"{slug}.html"
                    parser.feed(page_path.read_text(encoding="utf-8"))
                    self.assertEqual(
                        parser.gallery_counts,
                        expected,
                        f"{slug}/{language}: rendered gallery totals must match active catalogue products",
                    )
                    expected_previews = {
                        gallery_id: min(total, ENTITY_PRODUCT_GALLERY_PREVIEW_LIMIT)
                        for gallery_id, total in expected.items()
                    }
                    self.assertEqual(
                        parser.gallery_card_counts,
                        expected_previews,
                        f"{slug}/{language}: each gallery must render only the bounded card preview",
                    )


    def test_empty_cooling_pump_category_is_retained_but_not_indexed_or_surfaced(self) -> None:
        record = self.categories["cooling-pump"]
        self.assertIs(record.get("active"), True)
        self.assertEqual(record.get("product_count"), 0)
        self.assertEqual(
            sum(
                1 for product in self.catalogue
                if product.get("active") is not False
                and product.get("category_id") == "cooling-pump"
            ),
            0,
        )

        sitemap = (ROOT / "sitemaps" / "categories.xml").read_text(encoding="utf-8")
        for language in ("en", "hi", "bn"):
            with self.subTest(language=language):
                page_path = ROOT / language / "categories" / "cooling-pump.html"
                parser = CategoryPageParser()
                parser.feed(page_path.read_text(encoding="utf-8"))
                self.assertIn("noindex", parser.metadata.get("robots", "").casefold())
                self.assertIn("follow", parser.metadata.get("robots", "").casefold())
                self.assertEqual(
                    parser.canonical,
                    f"https://www.souviks.co.in/{language}/categories/cooling-pump",
                )
                self.assertNotIn(
                    f"https://www.souviks.co.in/{language}/categories/cooling-pump",
                    sitemap,
                )

                listing = (ROOT / language / "categories.html").read_text(encoding="utf-8")
                self.assertNotIn(
                    f'href="/{language}/categories/cooling-pump"',
                    listing,
                )


class EntityProductGalleryOrderingTests(unittest.TestCase):
    def test_gallery_order_matches_query_priorities_and_catalogue_coverage(self) -> None:
        def group_rows(group_id: str, group_name: str, count: int, field: str) -> list[dict]:
            return [
                {
                    "id": f"{group_id}-{index}",
                    "slug": f"{group_id}-{index}",
                    "product_name": f"{group_name} sample {index}",
                    "brand_name": "Test Brand",
                    "active": True,
                    f"{field}_id": group_id,
                    f"{field}_name": group_name,
                }
                for index in range(count)
            ]

        def gallery_ids(markup: str) -> list[str]:
            return re.findall(
                r'<section class="entity-product-gallery" id="([^"]+)"',
                markup,
            )

        tvs_products = (
            group_rows("bearings", "Bearings", 15, "category")
            + group_rows("brakes", "Brakes", 9, "category")
            + group_rows("air-system", "Air System", 8, "category")
            + group_rows("clutch-parts", "Clutch Parts", 1, "category")
        )
        tvs_markup = entity_product_galleries(
            "brand", {"id": "tvs-girling"}, tvs_products, "en"
        )
        self.assertEqual(
            gallery_ids(tvs_markup)[:4],
            [
                "brand-tvs-girling-clutch-parts",
                "brand-tvs-girling-air-system",
                "brand-tvs-girling-brakes",
                "brand-tvs-girling-bearings",
            ],
        )

        suspension_products = (
            group_rows("leaf-spring", "Leaf Spring", 24, "subcategory")
            + group_rows("drag-link", "Drag Link", 5, "subcategory")
            + group_rows("cross-joint", "Cross Joint", 4, "subcategory")
            + group_rows("slip-yoke", "Slip Yoke", 2, "subcategory")
        )
        suspension_markup = entity_product_galleries(
            "category",
            {"id": "suspension-steering"},
            suspension_products,
            "en",
        )
        self.assertEqual(
            gallery_ids(suspension_markup)[:4],
            [
                "category-suspension-steering-slip-yoke",
                "category-suspension-steering-cross-joint",
                "category-suspension-steering-drag-link",
                "category-suspension-steering-leaf-spring",
            ],
        )

        ace_products = (
            group_rows("bearings", "Bearings", 2, "category")
            + group_rows("brakes", "Brakes", 9, "category")
            + group_rows("filters", "Filters", 12, "category")
            + group_rows("engine-components", "Engine Components", 15, "category")
            + group_rows("suspension-steering", "Suspension & Steering", 21, "category")
        )
        ace_markup = entity_product_galleries(
            "vehicle", {"id": "tata-ace"}, ace_products, "en"
        )
        self.assertEqual(
            gallery_ids(ace_markup),
            [
                "vehicle-tata-ace-suspension-steering",
                "vehicle-tata-ace-engine-components",
                "vehicle-tata-ace-filters",
                "vehicle-tata-ace-brakes",
                "vehicle-tata-ace-bearings",
            ],
        )


    def test_gallery_order_uses_stable_name_and_id_tie_breaks(self) -> None:
        def product(group_id: str, group_name: str, suffix: str) -> dict:
            return {
                "id": f"{group_id}-{suffix}",
                "slug": f"{group_id}-{suffix}",
                "product_name": f"{group_name} sample {suffix}",
                "brand_name": "Test Brand",
                "active": True,
                "category_id": group_id,
                "category_name": group_name,
            }

        products = [
            product("z-bearings", "Bearings", "1"),
            product("z-bearings", "Bearings", "2"),
            product("brakes", "Brakes", "1"),
            product("brakes", "Brakes", "2"),
            product("a-bearings", "Bearings", "1"),
            product("a-bearings", "Bearings", "2"),
        ]
        markup = entity_product_galleries(
            "vehicle", {"id": "tata-signa"}, products, "en"
        )
        gallery_ids = re.findall(
            r'<section class="entity-product-gallery" id="([^"]+)"',
            markup,
        )
        self.assertEqual(
            gallery_ids,
            [
                "vehicle-tata-signa-a-bearings",
                "vehicle-tata-signa-z-bearings",
                "vehicle-tata-signa-brakes",
            ],
        )


class TataLptOwnerApprovedApplicationTests(unittest.TestCase):
    def test_owner_approved_tata_lpt_application_preserves_existing_model_mappings(self) -> None:
        manifest_path = ROOT / "assets" / "data" / "vehicle-compatibility-overrides-2026-12-05.json"
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        overrides = manifest["product_vehicle_overrides"]
        self.assertEqual(overrides["SVKS000482"], ["Tata 2515", "Tata 3515", "Tata LPT"])
        self.assertEqual(overrides["SVKS000484"], ["Tata LPT"])
        owner_decision = manifest["owner_decision"]
        self.assertEqual(owner_decision["approved_on"], "2026-12-25")
        self.assertIn("family-level", owner_decision["limitation"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
