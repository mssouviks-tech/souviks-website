#!/usr/bin/env python3
"""Regression checks for generated vehicle-detail layout and content order."""

from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import (  # noqa: E402
    ENTITY_PRODUCT_GALLERY_PREVIEW_LIMIT,
    build_entity_link_indexes,
    linked_entity_card,
    render_vehicle_compatibility_buttons,
)

LANGUAGES = ("en", "hi", "bn")
PRODUCT_LABELS = {"en": "Products", "hi": "उत्पाद", "bn": "পণ্য"}


def fail(message: str) -> None:
    raise SystemExit(f"VEHICLE PAGE LAYOUT ERROR: {message}")


def validate_entity_bundle_assets() -> None:
    """Verify indexed thumbnails, bundle behavior and immutable entity-page asset hashes."""
    products_path = ROOT / "assets" / "data" / "products.json"
    index_path = ROOT / "assets" / "data" / "catalogue-index.json"
    products = json.loads(products_path.read_text(encoding="utf-8"))
    catalogue_index = json.loads(index_path.read_text(encoding="utf-8"))
    index_by_id = {
        str(item.get("id") or "").strip(): item
        for item in catalogue_index
        if isinstance(item, dict) and item.get("id")
    }

    thumbnail_pattern = re.compile(
        r"^/assets/images/product-thumbnails/[^/?#]+/[^/?#]+\.webp$",
        flags=re.I,
    )
    for product in products:
        product_id = str(product.get("id") or "").strip()
        indexed = index_by_id.get(product_id)
        if indexed is None:
            fail(f"catalogue-index.json is missing product {product_id}")
        source_thumbnail = str(product.get("card_image_url") or "").strip()
        indexed_thumbnail = str(indexed.get("card_image_url") or "").strip()
        if indexed_thumbnail != source_thumbnail:
            fail(f"catalogue-index.json card_image_url differs from products.json for {product_id}")
        if indexed_thumbnail and not thumbnail_pattern.fullmatch(indexed_thumbnail):
            fail(f"catalogue-index.json contains an unsafe card thumbnail path for {product_id}")

    bundle_routes = {
        "vehicle.js": "vehicles",
        "brand.js": "brands",
        "category.js": "categories",
    }

    for bundle_name, route in bundle_routes.items():
        bundle_path = ROOT / "assets" / "js" / "bundles" / bundle_name
        bundle = bundle_path.read_text(encoding="utf-8").replace(r"\/", "/")
        for required in (
            "product?.card_image_url",
            "assets/images/product-thumbnails/",
            "product?.image_url",
        ):
            if required not in bundle:
                fail(f"{bundle_path.relative_to(ROOT)} is missing thumbnail preference/fallback {required!r}")

        expected_version = hashlib.sha256(bundle_path.read_bytes()).hexdigest()[:12]
        asset_reference = f"/assets/js/bundles/{bundle_name}"

        for language in LANGUAGES:
            directory = ROOT / language / route
            for page_path in sorted(directory.glob("*.html")):
                page = page_path.read_text(encoding="utf-8")
                if asset_reference not in page:
                    continue
                version_match = re.search(
                    re.escape(asset_reference) + r"\?v=([a-f0-9]{12})",
                    page,
                    flags=re.I,
                )
                if not version_match or version_match.group(1) != expected_version:
                    actual = version_match.group(1) if version_match else "missing"
                    fail(
                        f"{page_path.relative_to(ROOT)} references {bundle_name} version "
                        f"{actual}; expected current immutable hash {expected_version}"
                    )


def validate_cross_entity_link_helpers() -> None:
    brands = [
        {"id": "acme", "slug": "acme", "name": "ACME", "active": True},
        {"id": "inactive", "slug": "inactive", "name": "Inactive", "active": False},
        {"id": "same-a", "slug": "same-a", "name": "Shared Name", "active": True},
        {"id": "same-b", "slug": "same-b", "name": "Shared Name", "active": True},
    ]
    categories = [
        {"id": "filters", "slug": "filters", "name": "Filters", "active": True},
        {"id": "gear-parts", "slug": "gear-parts", "name": "Gear Parts", "active": True},
        {"id": "inactive-category", "slug": "inactive-category", "name": "Hidden", "active": False},
    ]
    vehicles = [
        {"id": "tata-signa", "slug": "tata-signa", "name": "Tata Signa", "model": "Tata Signa", "active": True, "indexable": True},
        {"id": "rare-model", "slug": "rare-model", "model": "Rare Model", "active": True, "indexable": True},
        {"id": "york-axle", "slug": "york-axle", "model": "York Axle", "active": True, "indexable": False, "entity_type": "compatibility_application"},
    ]
    catalogue = (
        [{"active": True, "vehicles": ["Tata Signa"]} for _ in range(11)]
        + [{"active": True, "vehicles": ["Rare Model"]} for _ in range(10)]
        + [{"active": True, "vehicles": ["York Axle"]} for _ in range(12)]
    )
    indexes = build_entity_link_indexes(brands, categories, vehicles, catalogue)

    category_html = linked_entity_card(
        "Categories",
        [
            {"id": "filters", "name": "Filters"},
            {"id": "unknown", "name": "Unmapped category"},
            {"id": "wrong-id", "name": "Gear Parts"},
            {"id": "filters", "name": "Filters"},
            {"id": "inactive-category", "name": "Hidden"},
        ],
        "category",
        "en",
        indexes,
    )
    if category_html.count('href="/en/categories/filters"') != 1:
        fail("category context must link each verified category once")
    if 'href="/en/categories/gear-parts"' in category_html or "Gear Parts" not in category_html:
        fail("an explicit invalid entity ID must stay text instead of relinking by label")
    if "Unmapped category" not in category_html or "href=\"/en/categories/unknown\"" in category_html:
        fail("unresolved category labels must remain text, not guessed links")
    if "href=\"/en/categories/inactive-category\"" in category_html or ">Hidden</a>" in category_html:
        fail("inactive category records must not become link destinations")

    brand_html = linked_entity_card(
        "Brands",
        [{"id": "acme", "name": "ACME"}, "Shared Name"],
        "brand",
        "hi",
        indexes,
    )
    if 'href="/hi/brands/acme"' not in brand_html:
        fail("verified brand identity must use the requested locale route")
    if "href=\"/hi/brands/same-a\"" in brand_html or "href=\"/hi/brands/same-b\"" in brand_html:
        fail("ambiguous label-only brand references must not generate links")

    vehicle_html = linked_entity_card(
        "Vehicle applications",
        ["Tata Signa", "Rare Model", "York Axle", "Unknown Model"],
        "vehicle",
        "bn",
        indexes,
    )
    if 'href="/bn/vehicles/tata-signa"' not in vehicle_html:
        fail("verified vehicle labels must link to the localized vehicle page")
    if "href=\"/bn/vehicles/rare-model\"" in vehicle_html:
        fail("vehicle pages with ten or fewer products must not be linked")
    if "Unknown Model" not in vehicle_html or "href=\"/bn/vehicles/Unknown-Model\"" in vehicle_html:
        fail("unresolved vehicle labels must remain plain text")

    button_markup = render_vehicle_compatibility_buttons(
        ["Tata Signa", "Rare Model", "York Axle"],
        "en",
        {"tata signa": vehicles[0]},
    )
    if 'href="/en/vehicles/tata-signa"' not in button_markup:
        fail("vehicle compatibility chips must link eligible vehicle pages")
    if '<span class="pdp-vehicle-button" data-vehicle-name="Rare Model">Rare Model</span>' not in button_markup:
        fail("models with ten or fewer products must remain non-linking compatibility chips")
    if '<span class="pdp-vehicle-button" data-vehicle-name="York Axle">York Axle</span>' not in button_markup:
        fail("axle/application compatibility labels must remain non-linking chips")


def validate_generated_vehicle_entity_links() -> None:
    brands = json.loads((ROOT / "assets/data/brands.json").read_text(encoding="utf-8"))
    categories = json.loads((ROOT / "assets/data/categories.json").read_text(encoding="utf-8"))
    vehicles = json.loads((ROOT / "assets/data/vehicles.json").read_text(encoding="utf-8"))
    products = json.loads((ROOT / "assets/data/products.json").read_text(encoding="utf-8"))
    category_by_id = {
        str(item.get("id") or "").strip(): item
        for item in categories
        if item.get("active") is not False
    }
    brand_by_id = {
        str(item.get("id") or "").strip(): item
        for item in brands
        if item.get("active") is not False
    }

    noindex_vehicle_slugs = {
        str(item.get("slug") or "").strip()
        for item in vehicles
        if item.get("active") is not False
        and str(item.get("slug") or "").strip()
        and (
            item.get("indexable") is False
            or item.get("entity_type") == "compatibility_application"
            or (
                str(item.get("product_count") or 0).isdigit()
                and int(item.get("product_count") or 0) <= 10
            )
        )
    }

    checked = 0
    for language in LANGUAGES:
        directory = ROOT / language / "vehicles"
        for path in sorted(directory.glob("*.html")):
            item = next((row for row in vehicles if str(row.get("slug") or "") == path.stem), None)
            if item is None:
                fail(f"{path.relative_to(ROOT)} does not map to vehicles.json")
            page = path.read_text(encoding="utf-8")
            marker_at = page.find("<!-- ENTITY_CONTEXT_VEHICLE -->")
            section_at = page.find('<section class="entity-context section-spacing">', marker_at)
            section_end = page.find("</section>", section_at) if section_at >= 0 else -1
            if section_at < 0 or section_end < 0:
                fail(f"{path.relative_to(ROOT)} is missing its vehicle context section")
            context = page[section_at:section_end]

            for relationship, target_index, route in (
                ("categories", category_by_id, "categories"),
                ("brands", brand_by_id, "brands"),
            ):
                for value in item.get(relationship) or []:
                    identity = str(value.get("id") or "").strip() if isinstance(value, dict) else str(value).strip()
                    target = target_index.get(identity)
                    if target is None:
                        continue
                    slug = str(target.get("slug") or "").strip()
                    if slug and f'href="/{language}/{route}/{slug}"' not in context:
                        fail(
                            f"{path.relative_to(ROOT)} is missing its verified "
                            f"{relationship[:-1]} link to {slug}"
                        )

        # Brand pages must link their catalogue-derived category IDs; category
        # pages must link their catalogue-derived brand IDs.
        for route, entity_kind, records, relation_field, target_index, target_route in (
            ("brands", "BRAND", brands, "categories", category_by_id, "categories"),
            ("categories", "CATEGORY", categories, "brands", brand_by_id, "brands"),
        ):
            for record in records:
                if record.get("active") is False:
                    continue
                path = ROOT / language / route / f'{record.get("slug")}.html'
                if not path.is_file():
                    continue
                page = path.read_text(encoding="utf-8")
                marker_at = page.find(f"<!-- ENTITY_CONTEXT_{entity_kind} -->")
                section_at = page.find('<section class="entity-context section-spacing">', marker_at)
                section_end = page.find("</section>", section_at) if section_at >= 0 else -1
                context = page[section_at:section_end] if section_at >= 0 and section_end >= 0 else page
                for value in record.get(relation_field) or []:
                    identity = str(value.get("id") or "").strip() if isinstance(value, dict) else str(value).strip()
                    target = target_index.get(identity)
                    target_slug = str((target or {}).get("slug") or "").strip()
                    if target_slug and f'href="/{language}/{target_route}/{target_slug}"' not in context:
                        fail(
                            f"{path.relative_to(ROOT)} is missing cross-entity link "
                            f"{target_route}/{target_slug}"
                        )

        # Indexable vehicle destinations are linked by exact model/name from brand
        # and category pages. A noindex vehicle detail page must never be a target.
        vehicle_by_label = {}
        for item in vehicles:
            if (
                item.get("active") is False
                or item.get("indexable") is False
                or item.get("entity_type") == "compatibility_application"
                or int(item.get("product_count") or 0) <= 10
            ):
                continue
            model = str(item.get("model") or item.get("name") or "").strip()
            if model:
                vehicle_by_label.setdefault(model.casefold(), []).append(item)
        vehicle_by_label = {
            label: matches[0]
            for label, matches in vehicle_by_label.items()
            if len(matches) == 1
        }

        for route, entity_kind, records, relation_field in (
            ("brands", "BRAND", brands, "vehicles"),
            ("categories", "CATEGORY", categories, "vehicles"),
        ):
            for record in records:
                if record.get("active") is False:
                    continue
                path = ROOT / language / route / f'{record.get("slug")}.html'
                if not path.is_file():
                    continue
                page = path.read_text(encoding="utf-8")
                marker_at = page.find(f"<!-- ENTITY_CONTEXT_{entity_kind} -->")
                section_at = page.find('<section class="entity-context section-spacing">', marker_at)
                section_end = page.find("</section>", section_at) if section_at >= 0 else -1
                context = page[section_at:section_end] if section_at >= 0 and section_end >= 0 else page

                for label in record.get(relation_field) or []:
                    target = vehicle_by_label.get(str(label).strip().casefold())
                    if target is None:
                        continue
                    target_slug = str(target.get("slug") or "").strip()
                    target_count = int(target.get("product_count") or 0)
                    if (
                        target_slug
                        and target.get("indexable") is not False
                        and target.get("entity_type") != "compatibility_application"
                        and target_count > 10
                        and f'href="/{language}/vehicles/{target_slug}"' not in context
                    ):
                        fail(
                            f"{path.relative_to(ROOT)} is missing indexable vehicle link {target_slug}"
                        )

                for slug in noindex_vehicle_slugs:
                    if f'href="/{language}/vehicles/{slug}"' in page:
                        fail(
                            f"{path.relative_to(ROOT)} links to noindex vehicle page {slug}"
                        )

        # Vehicle pages must expose all verified linked category and brand records.
        for path in sorted((ROOT / language / "vehicles").glob("*.html")):
            vehicle = next(
                (row for row in vehicles if str(row.get("slug") or "") == path.stem),
                None,
            )
            if vehicle is None:
                continue
            page = path.read_text(encoding="utf-8")
            marker_at = page.find("<!-- ENTITY_CONTEXT_VEHICLE -->")
            section_at = page.find('<section class="entity-context section-spacing">', marker_at)
            section_end = page.find("</section>", section_at) if section_at >= 0 else -1
            context = page[section_at:section_end] if section_at >= 0 and section_end >= 0 else page
            for relationship, target_index, route in (
                ("categories", category_by_id, "categories"),
                ("brands", brand_by_id, "brands"),
            ):
                for value in vehicle.get(relationship) or []:
                    identity = str(value.get("id") or "").strip() if isinstance(value, dict) else str(value).strip()
                    target = target_index.get(identity)
                    slug = str((target or {}).get("slug") or "").strip()
                    if slug and f'href="/{language}/{route}/{slug}"' not in context:
                        fail(
                            f"{path.relative_to(ROOT)} is missing cross-entity link {route}/{slug}"
                        )

            # Every vehicle gallery keeps its full catalogue count but renders
            # only a bounded card preview; the View All link preserves discovery.
            vehicle_id = str(vehicle.get("id") or "").strip()
            vehicle_product_ids = {
                str(value).strip()
                for value in (vehicle.get("products") or [])
                if str(value).strip()
            }
            expected_gallery_counts: dict[str, int] = {}
            for product in products:
                product_id = str(product.get("id") or "").strip()
                category_id = str(product.get("category_id") or "").strip()
                if (
                    product_id in vehicle_product_ids
                    and product.get("active") is not False
                    and category_id
                ):
                    expected_gallery_counts[category_id] = (
                        expected_gallery_counts.get(category_id, 0) + 1
                    )

            gallery_pattern = re.compile(
                r"""<section\b(?=[^>]*\bclass=["'][^"']*\bentity-product-gallery\b[^"']*["'])[^>]*>[\s\S]*?</section>""",
                flags=re.I,
            )
            rendered_gallery_counts: dict[str, int] = {}
            for gallery_match in gallery_pattern.finditer(page):
                gallery = gallery_match.group(0)
                id_match = re.search(r"""\bid=["']([^"']+)""", gallery, flags=re.I)
                if not id_match:
                    fail(f"{path.relative_to(ROOT)} has a product gallery without an ID")
                gallery_id = id_match.group(1)
                prefix = f"vehicle-{vehicle_id}-"
                if not gallery_id.startswith(prefix):
                    continue
                category_id = gallery_id[len(prefix):]
                expected_total = expected_gallery_counts.get(category_id)
                if expected_total is None:
                    fail(f"{path.relative_to(ROOT)} renders an unverified gallery {gallery_id}")

                count_match = re.search(
                    r"""<span\b(?=[^>]*\bclass=["'][^"']*entity-product-gallery__count[^"']*["'])[^>]*>\s*(\d+)""",
                    gallery,
                    flags=re.I,
                )
                if not count_match or int(count_match.group(1)) != expected_total:
                    fail(
                        f"{path.relative_to(ROOT)} gallery {gallery_id} must retain the full "
                        f"catalogue total {expected_total}"
                    )

                card_count = len(re.findall(
                    r"""<article\b(?=[^>]*\bclass=["'][^"']*\bproduct-card\b[^"']*["'])[^>]*>""",
                    gallery,
                    flags=re.I,
                ))
                expected_preview = min(expected_total, ENTITY_PRODUCT_GALLERY_PREVIEW_LIMIT)
                if card_count != expected_preview:
                    fail(
                        f"{path.relative_to(ROOT)} gallery {gallery_id} renders {card_count} "
                        f"cards; expected bounded preview of {expected_preview}"
                    )

                view_all = re.search(
                    r"""<a\b(?=[^>]*\bclass=["'][^"']*entity-product-gallery__view-all[^"']*["'])[^>]*\bhref=["']([^"']+)""",
                    gallery,
                    flags=re.I,
                )
                href = view_all.group(1) if view_all else ""
                if (
                    f"vehicles={vehicle_id}" not in href
                    or f"category_id={category_id}" not in href
                ):
                    fail(
                        f"{path.relative_to(ROOT)} gallery {gallery_id} is missing its "
                        "vehicle/category-filtered View All destination"
                    )
                rendered_gallery_counts[category_id] = expected_total

            if rendered_gallery_counts != expected_gallery_counts:
                fail(
                    f"{path.relative_to(ROOT)} gallery groups do not match the vehicle's "
                    "active catalogue product categories"
                )
        checked += 1

    if checked != len(LANGUAGES):
        fail("not all supported languages were checked")


def main() -> None:
    validate_cross_entity_link_helpers()
    validate_generated_vehicle_entity_links()
    validate_entity_bundle_assets()
    vehicles_path = ROOT / "assets/data/vehicles.json"
    vehicles = json.loads(vehicles_path.read_text(encoding="utf-8"))
    by_slug = {str(item.get("slug") or "").strip(): item for item in vehicles}

    # Vehicle and brand bundles may refresh stale static images from the
    # catalogue, but must never overwrite a validated card thumbnail with the
    # full-resolution product-detail image.
    for bundle_name in ("vehicle.js", "brand.js", "category.js"):
        bundle_path = ROOT / "assets/js/bundles" / bundle_name
        bundle = bundle_path.read_text(encoding="utf-8").replace(r"\/", "/")
        if "product?.card_image_url" not in bundle:
            fail(f"{bundle_path.relative_to(ROOT)} must prefer card_image_url")
        if "assets/images/product-thumbnails/" not in bundle:
            fail(f"{bundle_path.relative_to(ROOT)} must validate thumbnail paths")
        if "product?.image_url" not in bundle:
            fail(f"{bundle_path.relative_to(ROOT)} must retain the original-image fallback")

    css = (ROOT / "assets/css/bundles/vehicle.css").read_text(encoding="utf-8")
    gallery_rule = re.search(
        r"body\.page-vehicle\s+#product-grid\.products-grid\s*\{([^}]*)\}",
        css,
        flags=re.I | re.S,
    )
    if not gallery_rule:
        fail("shared vehicle gallery layout override is missing from vehicle.css")
    if not re.search(r"display\s*:\s*flex\s*;", gallery_rule.group(1), flags=re.I):
        fail("vehicle gallery wrapper must use flex layout")
    if not re.search(r"flex-direction\s*:\s*column\s*;", gallery_rule.group(1), flags=re.I):
        fail("vehicle category galleries must stack vertically")

    indexable_models = [
        item for item in vehicles
        if item.get("active") is not False
        and item.get("indexable") is not False
        and item.get("entity_type") != "compatibility_application"
        and int(item.get("product_count") or 0) > 10
        and str(item.get("slug") or "").strip()
    ]
    checked = 0
    for language in LANGUAGES:
        for item in indexable_models:
            required_page = ROOT / language / "vehicles" / f'{item.get("slug")}.html'
            if not required_page.is_file():
                fail(
                    f"{required_page.relative_to(ROOT)} is missing for a vehicle model "
                    f"with {item.get('product_count')} active products"
                )
        directory = ROOT / language / "vehicles"
        for path in sorted(directory.glob("*.html")):
            page = path.read_text(encoding="utf-8")
            if language == "en" and path.stem == "tata-signa":
                hero_open = page.find('<div class="vehicle-info">')
                paragraph_open = page.find("<p>", hero_open)
                paragraph_end = page.find("</p>", paragraph_open)
                hero_text = page[paragraph_open + 3:paragraph_end] if hero_open >= 0 and paragraph_open >= 0 and paragraph_end > paragraph_open else ""
                if (
                    "96 active Tata Signa spare parts" not in hero_text
                    or "10 catalogue categories" not in hero_text
                    or "current quotation" not in hero_text
                    or "exact Signa variant" not in hero_text
                    or "price list" in hero_text.casefold()
                ):
                    fail("English Tata Signa hero copy is missing its query-informed catalogue and fitment guidance")
                if "Tata Signa spare parts catalogue at Souviks" not in page:
                    fail("Tata Signa metadata must target catalogue intent and the quotation route")
            if path.stem in {"tata-signa", "tata-lpt", "tata-ace"}:
                hero_image = re.search(
                    r"""<div class=["']vehicle-image["']>\s*(<img\b[^>]*>)""",
                    page,
                    flags=re.I,
                )
                hero_tag = hero_image.group(1) if hero_image else ""
                if not (
                    re.search(r"""\bloading=["']eager["']""", hero_tag, flags=re.I)
                    and re.search(r"""\bfetchpriority=["']high["']""", hero_tag, flags=re.I)
                    and re.search(r"""\bwidth=["']400["']""", hero_tag, flags=re.I)
                    and re.search(r"""\bheight=["']300["']""", hero_tag, flags=re.I)
                ):
                    fail(
                        f"{path.relative_to(ROOT)} must eager-load its above-the-fold 400x300 vehicle hero image"
                    )
            marker = "<!-- ENTITY_CONTEXT_VEHICLE -->"
            if page.count(marker) != 1:
                fail(f"{path.relative_to(ROOT)} must contain exactly one vehicle context marker")

            marker_at = page.find(marker)
            section_at = page.find('<section class="entity-context section-spacing">', marker_at)
            section_end = page.find("</section>", section_at) if section_at >= 0 else -1
            main_open = re.search(r"<main\b", page, flags=re.I)
            main_close = re.search(r"</main\s*>", page, flags=re.I)
            footer = re.search(r"<footer\b", page, flags=re.I)

            if not (main_open and main_close and footer):
                fail(f"{path.relative_to(ROOT)} is missing main/footer landmarks")
            if not (
                main_open.start() < marker_at < section_at < section_end < main_close.start() < footer.start()
            ):
                fail(
                    f"{path.relative_to(ROOT)} must place vehicle context inside main, "
                    "after compatible products and before the footer"
                )

            hero_count = re.search(
                r'<div class=["\']vehicle-info["\'][\s\S]*?<div>\s*Products:\s*(\d+)\s*</div>',
                page,
                flags=re.I,
            )
            if not hero_count:
                fail(f"{path.relative_to(ROOT)} has no readable vehicle product count")

            context = page[section_at:section_end]
            label = re.escape(PRODUCT_LABELS[language])
            context_count = re.search(
                rf'<div class="entity-context-card"><span>{label}</span><strong>(\d+)</strong></div>',
                context,
            )
            if not context_count:
                fail(f"{path.relative_to(ROOT)} has no product count in its context cards")

            expected = by_slug.get(path.stem, {}).get("product_count")
            counts = (int(hero_count.group(1)), int(context_count.group(1)))
            if counts[0] != counts[1]:
                fail(
                    f"{path.relative_to(ROOT)} shows inconsistent hero/context counts: "
                    f"{counts[0]} vs {counts[1]}"
                )
            if expected is not None and counts[0] != int(expected):
                fail(
                    f"{path.relative_to(ROOT)} shows {counts[0]} products but vehicles.json "
                    f"declares {expected}"
                )
            checked += 1

    if checked == 0:
        fail("no generated vehicle detail pages were found")
    print(f"Vehicle page layout checks passed for {checked} pages across {len(LANGUAGES)} languages.")


if __name__ == "__main__":
    main()
