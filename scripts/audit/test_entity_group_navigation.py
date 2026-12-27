#!/usr/bin/env python3
"""Regression tests for evidence-backed quick navigation on entity pages."""

from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import (  # noqa: E402
    ENTITY_GROUP_NAV_LIMIT,
    entity_group_navigation,
    entity_brand_navigation,
    entity_application_navigation,
    entity_product_galleries,
    insert_entity_page_content,
)


class EntityGroupNavigationTests(unittest.TestCase):
    def test_category_navigation_links_only_to_rendered_subcategory_groups(self) -> None:
        products = [
            {
                "subcategory_id": "fuel-filter",
                "subcategory_name": "Fuel Filter",
            }
            for _ in range(4)
        ] + [
            {
                "subcategory_id": "air-filter",
                "subcategory_name": "Air Filter",
            }
            for _ in range(2)
        ] + [
            {
                "subcategory_id": "",
                "subcategory_name": "Unlinked legacy group",
            }
        ]

        markup = entity_group_navigation(
            "category",
            {"id": "filters"},
            products,
            "en",
        )

        self.assertIn('href="#category-filters-fuel-filter"', markup)
        self.assertIn('href="#category-filters-air-filter"', markup)
        self.assertIn(">Fuel Filter<span class=\"entity-quick-nav__count\">4</span>", markup)
        self.assertNotIn("Unlinked legacy group", markup)
        self.assertLess(
            markup.index('href="#category-filters-fuel-filter"'),
            markup.index('href="#category-filters-air-filter"'),
        )

    def test_clutch_parts_navigation_promotes_query_supported_assembly_groups(self) -> None:
        products = []
        for group_id, group_name, count in (
            ("clutch-master-cylinder", "Clutch Master Cylinder", 17),
            ("clutch-release-bearing", "Clutch Release Bearing", 14),
            ("collector-ring", "Collector Ring", 8),
            ("clutch-plate", "Clutch Plate", 7),
            ("clutch-cover", "Clutch Cover", 6),
            ("clutch-kit", "Clutch Kit", 5),
            ("clutch-assembly", "Clutch Assembly", 4),
            ("flywheel-assembly", "Flywheel Assembly", 4),
        ):
            products.extend(
                {"subcategory_id": group_id, "subcategory_name": group_name}
                for _ in range(count)
            )

        markup = entity_group_navigation(
            "category", {"id": "clutch-parts"}, products, "en"
        )
        targets = re.findall(r'href="#([^"]+)"', markup)
        self.assertEqual(
            targets[:2],
            [
                "category-clutch-parts-clutch-assembly",
                "category-clutch-parts-clutch-kit",
            ],
        )
        self.assertIn(
            '>Clutch Assembly<span class="entity-quick-nav__count">4</span>',
            markup,
        )
        self.assertIn(
            '>Clutch Kit<span class="entity-quick-nav__count">5</span>',
            markup,
        )
        # Every quick link must correspond to a group rendered by the gallery builder.
        galleries = entity_product_galleries(
            "category", {"id": "clutch-parts"}, products, "en"
        )
        gallery_targets = re.findall(
            r'<section class="entity-product-gallery" id="([^"]+)"',
            galleries,
        )
        self.assertTrue(set(targets).issubset(set(gallery_targets)))

    def test_suspension_navigation_promotes_existing_yoke_and_drag_link_groups(self) -> None:
        products = []
        for group_id, group_name, count in (
            ("leaf-spring", "Leaf Spring", 181),
            ("spring-pin", "Spring Pin", 64),
            ("suspension-bush", "Suspension Bush", 48),
            ("cross-joint", "Cross Joint", 36),
            ("u-bolt", "U Bolt", 29),
            ("tie-rod-end", "Tie Rod End", 28),
            ("slip-yoke", "Slip Yoke", 15),
            ("drag-link", "Drag Link", 12),
        ):
            products.extend(
                {"subcategory_id": group_id, "subcategory_name": group_name}
                for _ in range(count)
            )

        markup = entity_group_navigation(
            "category", {"id": "suspension-steering"}, products, "en"
        )
        targets = re.findall(r'href="#([^"]+)"', markup)
        self.assertEqual(
            targets[:3],
            [
                "category-suspension-steering-slip-yoke",
                "category-suspension-steering-cross-joint",
                "category-suspension-steering-drag-link",
            ],
        )
        self.assertIn(
            '>Slip Yoke<span class="entity-quick-nav__count">15</span>',
            markup,
        )
        self.assertIn(
            '>Cross Joint<span class="entity-quick-nav__count">36</span>',
            markup,
        )
        self.assertIn(
            '>Drag Link<span class="entity-quick-nav__count">12</span>',
            markup,
        )
        galleries = entity_product_galleries(
            "category", {"id": "suspension-steering"}, products, "en"
        )
        gallery_targets = re.findall(
            r'<section class="entity-product-gallery" id="([^"]+)"',
            galleries,
        )
        self.assertTrue(set(targets).issubset(set(gallery_targets)))

    def test_brand_and_vehicle_navigation_use_their_actual_gallery_prefixes(self) -> None:
        products = [
            {"category_id": "air-system", "category_name": "Air System"},
            {"category_id": "air-system", "category_name": "Air System"},
            {"category_id": "brakes", "category_name": "Brakes"},
        ]

        brand = entity_group_navigation("brand", {"id": "wabco"}, products, "en")
        vehicle = entity_group_navigation("vehicle", {"id": "tata-signa"}, products, "en")

        self.assertIn('href="#brand-wabco-air-system"', brand)
        self.assertIn('href="#brand-wabco-brakes"', brand)
        self.assertIn('href="#vehicle-tata-signa-air-system"', vehicle)
        self.assertIn('href="#vehicle-tata-signa-brakes"', vehicle)

    def test_tata_genuine_parts_navigation_promotes_query_supported_categories(self) -> None:
        products = []
        for group_id, group_name, count in (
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
        ):
            products.extend(
                {"category_id": group_id, "category_name": group_name}
                for _ in range(count)
            )

        markup = entity_group_navigation(
            "brand", {"id": "tata-genuine-parts"}, products, "en"
        )
        targets = re.findall(r'href="#([^"]+)"', markup)
        self.assertEqual(
            targets,
            [
                "brand-tata-genuine-parts-clutch-parts",
                "brand-tata-genuine-parts-engine-components",
                "brand-tata-genuine-parts-filters",
                "brand-tata-genuine-parts-brakes",
                "brand-tata-genuine-parts-rubber-parts",
                "brand-tata-genuine-parts-suspension-steering",
                "brand-tata-genuine-parts-cooling-system",
                "brand-tata-genuine-parts-lubricants",
            ],
        )
        self.assertIn('>Clutch Parts<span class="entity-quick-nav__count">11</span>', markup)
        self.assertIn('>Engine Components<span class="entity-quick-nav__count">27</span>', markup)
        self.assertNotIn("885425092829", markup)
        self.assertNotIn("554629100109", markup)

    def test_tata_genuine_parts_application_navigation_links_only_indexed_vehicle_pages(self) -> None:
        vehicle_records = {
            "tata-ace": {"id": "tata-ace", "slug": "tata-ace", "name": "Tata Ace"},
            "tata-magic": {"id": "tata-magic", "slug": "tata-magic", "name": "Tata Magic"},
            "tata-lpt": {"id": "tata-lpt", "slug": "tata-lpt", "name": "Tata LPT"},
            # This model is deliberately below the 11-product indexing threshold.
            "tata-super-ace": {"id": "tata-super-ace", "slug": "tata-super-ace", "name": "Tata Super Ace"},
        }
        by_label = {
            "tata ace": vehicle_records["tata-ace"],
            "tata ace gold": vehicle_records["tata-ace"],
            "tata magic": vehicle_records["tata-magic"],
            "tata lpt": vehicle_records["tata-lpt"],
            # A thin/non-indexed entity is not present in the generated index.
        }
        products = [
            {"vehicles": ["Tata Ace", "Tata Ace Gold"]},
            {"vehicles": ["Tata Ace"]},
            {"vehicles": ["Tata Magic"]},
            {"vehicles": ["Tata LPT"]},
            {"vehicles": ["Tata Super Ace"]},
            {"vehicles": ["Universal"]},
        ]
        indexes = {"vehicle": {"by_id": vehicle_records, "by_label": by_label}}
        markup = entity_application_navigation(
            "brand", {"id": "tata-genuine-parts"}, products, "en", indexes
        )
        self.assertEqual(
            re.findall(r'href="([^"]+)"', markup),
            [
                "/en/vehicles/tata-ace",
                "/en/vehicles/tata-magic",
                "/en/vehicles/tata-lpt",
            ],
        )
        self.assertIn('>Tata Ace<span class="entity-quick-nav__count" title="Tata Genuine Parts records linked through recorded applications and indexed vehicle aliases">2</span>', markup)
        self.assertNotIn("Tata Super Ace", markup)
        self.assertNotIn("Universal", markup)

        hindi = entity_application_navigation(
            "brand", {"id": "tata-genuine-parts"}, products, "hi", indexes
        )
        bengali = entity_application_navigation(
            "brand", {"id": "tata-genuine-parts"}, products, "bn", indexes
        )
        self.assertIn('aria-label="वाहन अनुप्रयोग"', hindi)
        self.assertIn('href="/hi/vehicles/tata-ace"', hindi)
        self.assertIn('aria-label="গাড়ির প্রয়োগ"', bengali)
        self.assertIn('href="/bn/vehicles/tata-ace"', bengali)

        self.assertEqual(
            entity_application_navigation("brand", {"id": "tvs-girling"}, products, "en", indexes),
            "",
        )

    def test_tata_genuine_parts_application_navigation_is_inserted_before_galleries(self) -> None:
        products = [
            {
                "category_id": "clutch-parts",
                "category_name": "Clutch Parts",
                "vehicles": ["Tata Ace"],
            }
        ]
        indexes = {
            "brand": {"by_id": {}, "by_label": {}},
            "vehicle": {
                "by_id": {"tata-ace": {"id": "tata-ace", "slug": "tata-ace", "name": "Tata Ace"}},
                "by_label": {"tata ace": {"id": "tata-ace", "slug": "tata-ace", "name": "Tata Ace"}},
            },
            "category": {"by_id": {}, "by_label": {}},
        }
        page = """<main id="main-content">
<div class="brand-detail"><div class="brand-info"><h1>Tata Genuine Parts</h1><p>Hero.</p></div></div>
<!-- BRAND PRODUCTS -->
<section class="catalogue-products"><div id="product-grid" data-static-rendered="true">
<section class="entity-product-gallery" id="brand-tata-genuine-parts-clutch-parts"><h2>Clutch Parts</h2></section>
</div></section>
</main>"""
        result = insert_entity_page_content(
            page,
            "brand",
            {"id": "tata-genuine-parts", "name": "Tata Genuine Parts"},
            products,
            "en",
            indexes,
        )
        application_nav_at = result.index('aria-label="Applications"')
        gallery_at = result.index('id="brand-tata-genuine-parts-clutch-parts"')
        context_at = result.index('class="entity-context section-spacing"')
        self.assertLess(application_nav_at, gallery_at)
        self.assertLess(gallery_at, context_at)
        self.assertIn('href="/en/vehicles/tata-ace"', result)
        self.assertIn('href="#brand-tata-genuine-parts-clutch-parts"', result)
        self.assertEqual(result.count('class="container entity-quick-nav-wrap"'), 1)

    def test_tvs_girling_navigation_promotes_gsc_supported_groups(self) -> None:
        products = []
        for group_id, group_name, count in (
            ("fasteners-hardware", "Fasteners & Hardware", 7),
            ("air-system", "Air System", 5),
            ("clutch-parts", "Clutch Parts", 4),
            ("brakes", "Brakes", 3),
            ("cooling-system", "Cooling System", 2),
            ("lubricants", "Lubricants", 1),
        ):
            products.extend(
                {"category_id": group_id, "category_name": group_name}
                for _ in range(count)
            )

        tvs_navigation = entity_group_navigation(
            "brand", {"id": "tvs-girling"}, products, "en"
        )
        tvs_targets = re.findall(r'href="#([^"]+)"', tvs_navigation)
        self.assertEqual(
            tvs_targets,
            [
                "brand-tvs-girling-clutch-parts",
                "brand-tvs-girling-air-system",
                "brand-tvs-girling-brakes",
                "brand-tvs-girling-fasteners-hardware",
                "brand-tvs-girling-cooling-system",
                "brand-tvs-girling-lubricants",
            ],
        )

        # The query-informed override is intentionally restricted to TVS
        # Girling; unrelated brands continue to rank groups by catalogue count.
        other_brand = entity_group_navigation(
            "brand", {"id": "wabco"}, products, "en"
        )
        other_targets = re.findall(r'href="#([^"]+)"', other_brand)
        self.assertEqual(
            other_targets,
            [
                "brand-wabco-fasteners-hardware",
                "brand-wabco-air-system",
                "brand-wabco-clutch-parts",
                "brand-wabco-brakes",
                "brand-wabco-cooling-system",
                "brand-wabco-lubricants",
            ],
        )

    def test_filters_brand_navigation_uses_active_catalogue_brands_and_search_priority(self) -> None:
        brands = {
            "fleetguard": {"slug": "fleetguard", "name": "Fleetguard", "active": True},
            "leyparts": {"slug": "leyparts", "name": "Leyparts", "active": True},
            "tata-genuine-parts": {
                "slug": "tata-genuine-parts",
                "name": "Tata Genuine Parts",
                "active": True,
            },
            "bosch": {"slug": "bosch", "name": "Bosch", "active": True},
            "mahle": {"slug": "mahle", "name": "Mahle", "active": True},
            "valueparts": {"slug": "valueparts", "name": "Valueparts", "active": True},
            "inactive": {"slug": "inactive", "name": "Inactive Brand", "active": False},
        }
        products = []
        for brand_id, brand_name, count in (
            ("fleetguard", "Fleetguard", 28),
            ("leyparts", "Leyparts", 39),
            ("tata-genuine-parts", "Tata Genuine Parts", 19),
            ("bosch", "Bosch", 12),
            ("mahle", "Mahle", 8),
            ("valueparts", "Valueparts", 4),
            ("inactive", "Inactive Brand", 3),
            ("unknown", "Unknown Brand", 2),
        ):
            products.extend(
                {"brand_id": brand_id, "brand_name": brand_name}
                for _ in range(count)
            )

        indexes = {"brand": {"by_id": brands}}
        markup = entity_brand_navigation(
            "category", {"id": "filters"}, products, "en", indexes
        )
        targets = re.findall(r'href="([^"]+)"', markup)
        self.assertEqual(
            targets,
            [
                "/en/brands/fleetguard",
                "/en/brands/leyparts",
                "/en/brands/tata-genuine-parts",
                "/en/brands/bosch",
                "/en/brands/mahle",
            ],
        )
        self.assertIn('>Fleetguard<span class="entity-quick-nav__count">28</span>', markup)
        self.assertIn('>Leyparts<span class="entity-quick-nav__count">39</span>', markup)
        self.assertNotIn("Inactive Brand", markup)
        self.assertNotIn("Unknown Brand", markup)

        hindi = entity_brand_navigation(
            "category", {"id": "filters"}, products, "hi", indexes
        )
        self.assertIn('aria-label="ब्रांड"', hindi)
        self.assertIn('href="/hi/brands/fleetguard"', hindi)

        bengali = entity_brand_navigation(
            "category", {"id": "filters"}, products, "bn", indexes
        )
        self.assertIn('aria-label="ব্র্যান্ড"', bengali)
        self.assertIn('href="/bn/brands/fleetguard"', bengali)

        self.assertEqual(
            entity_brand_navigation(
                "category", {"id": "brakes"}, products, "en", indexes
            ),
            "",
        )
        self.assertEqual(
            entity_brand_navigation(
                "brand", {"id": "filters"}, products, "en", indexes
            ),
            "",
        )

    def test_filters_brand_navigation_is_inserted_before_product_galleries(self) -> None:
        products = [
            {
                "id": "SVKS-TEST-001",
                "slug": "test-filter-product",
                "product_name": "Test Fuel Filter",
                "name": "Test Fuel Filter",
                "brand_id": "fleetguard",
                "brand_name": "Fleetguard",
                "category_id": "filters",
                "category_name": "Filters",
                "subcategory_id": "fuel-filter",
                "subcategory_name": "Fuel Filter",
                "selling_price": None,
            }
        ]
        indexes = {
            "brand": {
                "by_id": {"fleetguard": {"slug": "fleetguard", "name": "Fleetguard", "active": True}},
                "by_label": {},
            },
            "vehicle": {"by_id": {}, "by_label": {}},
            "category": {"by_id": {}, "by_label": {}},
        }
        page = """<main id="main-content">
<div class="category-info"><h1>Filters</h1><p>Intro</p></div>
<!-- ==========================================================
CATEGORY PRODUCTS
========================================================== -->
<section class="catalogue-products">
  <div class="container"><div id="product-grid" data-static-rendered="true">
    <section class="entity-product-gallery" id="category-filters-fuel-filter"><h2>Fuel Filter</h2></section>
  </div></div>
</section>
</main>"""
        result = insert_entity_page_content(
            page,
            "category",
            {"id": "filters", "name": "Filters"},
            products,
            "en",
            indexes,
        )
        brand_nav_at = result.index('aria-label="Brands"')
        gallery_at = result.index('id="category-filters-fuel-filter"')
        context_at = result.index('class="entity-context section-spacing"')
        self.assertLess(brand_nav_at, gallery_at)
        self.assertLess(gallery_at, context_at)
        self.assertIn('href="/en/brands/fleetguard"', result)
        self.assertIn('href="#category-filters-fuel-filter"', result)
        self.assertEqual(result.count('class="container entity-quick-nav-wrap"'), 1)

    def test_quick_navigation_targets_match_actual_generated_gallery_ids(self) -> None:
        product = {
            "id": "SVKS-TEST-001",
            "slug": "test-filter-product",
            "product_name": "Test Fuel Filter",
            "name": "Test Fuel Filter",
            "brand_name": "Fleetguard",
            "brand_id": "fleetguard",
            "part_number": "FF-TEST-001",
            "category_id": "filters",
            "category_name": "Filters",
            "subcategory_id": "fuel-filter",
            "subcategory_name": "Fuel Filter",
            "selling_price": None,
        }
        for kind, item, expected_id in (
            ("category", {"id": "filters", "name": "Filters"}, "category-filters-fuel-filter"),
            ("brand", {"id": "fleetguard", "name": "Fleetguard"}, "brand-fleetguard-filters"),
            ("vehicle", {"id": "tata-signa", "model": "Tata Signa"}, "vehicle-tata-signa-filters"),
        ):
            with self.subTest(kind=kind):
                navigation = entity_group_navigation(kind, item, [product], "en")
                galleries = entity_product_galleries(kind, item, [product], "en")
                nav_targets = re.findall(r'href="#([^"]+)"', navigation)
                gallery_targets = re.findall(r'<section class="entity-product-gallery" id="([^"]+)"', galleries)
                self.assertEqual(nav_targets, [expected_id])
                self.assertEqual(gallery_targets, [expected_id])
                self.assertEqual(nav_targets, gallery_targets)

    def test_navigation_is_bounded_deterministic_and_localized(self) -> None:
        products = [
            {
                "subcategory_id": f"sub-{index:02d}",
                "subcategory_name": f"Subcategory {index:02d}",
            }
            for index in range(ENTITY_GROUP_NAV_LIMIT + 3)
        ]
        markup = entity_group_navigation(
            "category",
            {"id": "suspension-steering"},
            products,
            "bn",
        )
        self.assertEqual(markup.count('class="entity-quick-nav__link"'), ENTITY_GROUP_NAV_LIMIT)
        self.assertIn('aria-label="অনুযায়ী দেখুন"', markup)
        self.assertIn('href="#category-suspension-steering-sub-00"', markup)
        self.assertNotIn('href="#category-suspension-steering-sub-11"', markup)

    def test_empty_or_unsupported_entities_do_not_render_empty_navigation(self) -> None:
        self.assertEqual(entity_group_navigation("category", {}, [], "en"), "")
        self.assertEqual(entity_group_navigation("unknown", {"id": "x"}, [], "en"), "")
        self.assertEqual(
            entity_group_navigation(
                "category",
                {"id": "filters"},
                [{"subcategory_name": "Missing ID"}],
                "en",
            ),
            "",
        )

    def test_product_galleries_precede_supporting_context_and_quick_links_target_them(self) -> None:
        products = [
            {
                "subcategory_id": "fuel-filter",
                "subcategory_name": "Fuel Filter",
                "brand_id": "fleetguard",
                "brand_name": "Fleetguard",
                "vehicles": ["Tata LPT"],
            }
        ]
        page = """<main id="main-content">
<div class="category-info"><h1>Filters</h1><p>Intro</p></div>
<!-- ==========================================================
CATEGORY PRODUCTS
========================================================== -->
<section class="catalogue-products">
  <div class="container"><div id="product-grid" data-static-rendered="true">
    <section class="entity-product-gallery" id="category-filters-fuel-filter"><h2>Fuel Filter</h2></section>
  </div></div>
</section>
</main>"""
        result = insert_entity_page_content(
            page,
            "category",
            {"id": "filters", "name": "Filters"},
            products,
            "en",
            {"brand": {}, "vehicle": {}, "category": {}},
        )
        nav_at = result.index('class="entity-quick-nav"')
        gallery_at = result.index('id="category-filters-fuel-filter"')
        context_at = result.index('class="entity-context section-spacing"')
        self.assertLess(nav_at, gallery_at)
        self.assertLess(gallery_at, context_at)
        self.assertLess(context_at, result.index("</main>"))
        self.assertEqual(result.count('id="category-filters-fuel-filter"'), 1)
        self.assertIn('href="#category-filters-fuel-filter"', result)

    def test_entity_content_insertion_is_idempotent(self) -> None:
        products = [
            {
                "subcategory_id": "fuel-filter",
                "subcategory_name": "Fuel Filter",
            }
        ]
        page = """<main id="main-content">
<!-- CATEGORY PRODUCTS -->
<section class="catalogue-products"><div id="product-grid">
<section id="category-filters-fuel-filter"></section>
</div></section>
</main>"""
        args = (
            page,
            "category",
            {"id": "filters", "name": "Filters"},
            products,
            "en",
            {"brand": {}, "vehicle": {}, "category": {}},
        )
        once = insert_entity_page_content(*args)
        twice = insert_entity_page_content(
            once,
            "category",
            {"id": "filters", "name": "Filters"},
            products,
            "en",
            {"brand": {}, "vehicle": {}, "category": {}},
        )
        self.assertEqual(twice.count('class="container entity-quick-nav-wrap"'), 1)
        self.assertEqual(twice.count('class="entity-context section-spacing"'), 1)
        self.assertEqual(twice.count('id="category-filters-fuel-filter"'), 1)


if __name__ == "__main__":
    unittest.main()
