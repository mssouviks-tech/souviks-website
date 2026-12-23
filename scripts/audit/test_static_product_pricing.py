#!/usr/bin/env python3
"""Regression test for the approved Souviks product pricing updates.

Run after scripts/catalogue/build.py so the catalogue overrides have been
reconciled into the master catalogue, HTML pages, and search projections.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))
from product_card import product_card_html

EXPECTED = {
    # Representative product used to catch stale embedded PDP JSON. Its MRP and
    # selling price are both present in the canonical catalogue and must have a
    # matching MRP-relative discount_percent after the static build.
    "SVKS000006": {
        "mrp": 25,
        "selling_price": 13,
        "discount_percent": 48,
        "part_number": "",
    },
    "SVKS000111": {
        "mrp": 1490,
        "selling_price": 1400.6,
        "discount_percent": 6,
        "part_number": "282942103701",
    },
    "SVKS000149": {
        "mrp": 2124,
        "selling_price": 1996.56,
        "discount_percent": 6,
        "part_number": "571020100106",
    },
    "SVKS000182": {
        "mrp": 205,
        "selling_price": 200,
        "discount_percent": 2,
        "part_number": "885426012829",
    },
    "SVKS000183": {
        "mrp": 353,
        "selling_price": 350,
        "discount_percent": 1,
        "part_number": "885499102829",
    },
    "SVKS000975": {
        "mrp": 316,
        "selling_price": 297.04,
        "discount_percent": 6,
        "part_number": "269533403101",
        "manufacturer_part_number": "269533403101",
        "name": "TAPER ROLLER BRG 30204",
        "slug": "tata-genuine-parts-269533403101-taper-roller-brg-30204",
    },
    "SVKS000211": {
        "mrp": 1200,
        "selling_price": 1080,
        "discount_percent": 10,
        "part_number": "32308",
    },
    "SVKS000938": {
        "mrp": 800,
        "selling_price": 760,
        "discount_percent": 5,
        "part_number": "820080500",
    },
    "SVKS000577": {
        "mrp": 480,
        "selling_price": 400,
        "discount_percent": 17,
        "part_number": "300001215",
    },
    "SVKS000578": {
        "mrp": 510,
        "selling_price": 435,
        "discount_percent": 15,
        "part_number": "300001202",
    },
    "SVKS000579": {
        "mrp": 535,
        "selling_price": 440,
        "discount_percent": 18,
        "part_number": "300001366",
    },
    "SVKS000580": {
        "mrp": 398,
        "selling_price": 384,
        "discount_percent": 4,
        "part_number": "9121400130",
    },
    "SVKS000581": {
        "mrp": 620,
        "selling_price": 488,
        "discount_percent": 21,
        "part_number": "300001185",
    },
    "SVKS000582": {
        "mrp": 540,
        "selling_price": 450,
        "discount_percent": 17,
        "part_number": "300001215",
    },
    "SVKS000583": {
        "mrp": 505,
        "selling_price": 430,
        "discount_percent": 15,
        "part_number": "300001137",
    },
    "SVKS000584": {
        "mrp": 516,
        "selling_price": 440,
        "discount_percent": 15,
        "part_number": "300001458",
    },
    "SVKS001017": {
        "mrp": 610,
        "selling_price": 480,
        "discount_percent": 21,
        "part_number": "300001366",
    },
    "SVKS001012": {
        "mrp": 2165,
        "selling_price": 1980,
        "discount_percent": 9,
        "part_number": "S114004-000M00",
    },
    "SVKS000560": {
        "mrp": 2870,
        "selling_price": 2650,
        "discount_percent": 8,
        "part_number": "32214",
    },
    "SVKS000561": {
        "mrp": 4250,
        "selling_price": 3950,
        "discount_percent": 7,
        "part_number": "32215",
    },
    "SVKS000562": {
        "mrp": 1950,
        "selling_price": 1750,
        "discount_percent": 10,
        "part_number": "32309",
    },
    "SVKS000563": {
        "mrp": 1850,
        "selling_price": 1650,
        "discount_percent": 11,
        "part_number": "539/532",
    },
    "SVKS000564": {
        "mrp": 2180,
        "selling_price": 1985,
        "discount_percent": 9,
        "part_number": "566/563",
    },
    "SVKS000440": {
        "mrp": 1950,
        "selling_price": 1889,
        "discount_percent": 3,
        "part_number": "539/532X",
    },
    "SVKS000443": {
        "mrp": 291,
        "selling_price": 280,
        "discount_percent": 4,
        "part_number": "AU-AVX13-925",
        "name": "AU-AVX13-925 Fan Belt",
        "slug": "au-avx13-925-fan-belt",
    },
    "SVKS000436": {
        "mrp": 1987,
        "selling_price": 1450,
        "discount_percent": 27,
        "part_number": "4054BP2",
    },
}

EXPECTED_AVAILABILITY_LABELS = {
    "en": "In Stock",
    "hi": "स्टॉक में उपलब्ध",
    "bn": "স্টকে উপলভ্য",
}

def display_price(value: float | int) -> str:
    amount = float(value)
    if abs(amount - round(amount)) < 0.00001:
        return f"₹{int(round(amount)):,}"
    return f"₹{amount:,.2f}".rstrip("0").rstrip(".")

catalogue = json.loads((ROOT / "assets/data/catalogue-index.json").read_text(encoding="utf-8"))
products_by_id = {
    str(product.get("id")): product
    for product in catalogue
    if isinstance(product, dict) and product.get("id")
}

# The release gate must apply the owner-approved migration before running this
# regression. Assert the actual requirement across every active catalogue row.
active_products = [
    product for product in catalogue
    if isinstance(product, dict) and product.get("active") is not False
]
assert active_products, "No active products found for availability migration regression"
for active_product in active_products:
    product_id = str(active_product.get("id") or "(missing id)")
    for field in ("availability", "availability_status", "stock_status"):
        assert active_product.get(field) == "In Stock", (
            f"{product_id}: expected {field}='In Stock' after migration, "
            f"got {active_product.get(field)!r}"
        )

# The catalogue builder must persist the MRP-relative arithmetic on every
# record with valid positive MRP and selling price. This remains an internal
# reference field, not a public discount claim.
for catalogue_product in catalogue:
    try:
        mrp_value = float(catalogue_product.get("mrp"))
        selling_value = float(catalogue_product.get("selling_price"))
    except (TypeError, ValueError):
        continue
    if not (0 < selling_value <= mrp_value and mrp_value < float("inf")):
        continue
    expected_discount = int(round((mrp_value - selling_value) / mrp_value * 100))
    actual_discount = catalogue_product.get("discount_percent")
    assert actual_discount is not None and int(actual_discount) == expected_discount, (
        f"{catalogue_product.get('id')}: expected stored discount_percent "
        f"{expected_discount}, got {actual_discount!r}"
    )
    assert catalogue_product.get("discountPercent") == expected_discount, (
        f"{catalogue_product.get('id')}: discountPercent compatibility alias not synchronized"
    )

for product_id, expected in EXPECTED.items():
    product = products_by_id.get(product_id)
    assert product is not None, f"{product_id}: missing from catalogue-index.json"

    for field in ("mrp", "selling_price"):
        actual = product.get(field)
        assert actual is not None and abs(float(actual) - expected[field]) < 0.00001, (
            f"{product_id}: catalogue {field} expected {expected[field]!r}, got {actual!r}"
        )

    assert int(product.get("discount_percent", -1)) == expected["discount_percent"], (
        f"{product_id}: incorrect catalogue discount_percent {product.get('discount_percent')!r}"
    )
    assert str(product.get("part_number") or product.get("partNumber") or "") == expected["part_number"], (
        f"{product_id}: incorrect catalogue part number"
    )

    if "manufacturer_part_number" in expected:
        assert product.get("manufacturer_part_number") == expected["manufacturer_part_number"], (
            f"{product_id}: incorrect manufacturer_part_number"
        )
    if "name" in expected:
        assert (product.get("product_name") or product.get("name")) == expected["name"], (
            f"{product_id}: incorrect product name"
        )
    if "slug" in expected:
        assert product.get("slug") == expected["slug"], f"{product_id}: incorrect product slug"

    slug = str(product.get("slug") or "")
    assert slug, f"{product_id}: missing product slug"

    for language in ("en", "hi", "bn"):
        page_path = ROOT / language / "products" / f"{slug}.html"
        assert page_path.is_file(), f"{product_id}: missing {language} product page {page_path}"
        page = page_path.read_text(encoding="utf-8")

        embedded_match = re.search(
            r"window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});",
            page,
            flags=re.S,
        )
        assert embedded_match, f"{product_id}: missing embedded product data in {language} page"
        embedded = json.loads(embedded_match.group(1))

        for field in ("mrp", "selling_price"):
            actual = embedded.get(field)
            assert actual is not None and abs(float(actual) - expected[field]) < 0.00001, (
                f"{product_id}: {language} embedded {field} expected {expected[field]!r}, got {actual!r}"
            )
        assert int(embedded.get("discount_percent", -1)) == expected["discount_percent"], (
            f"{product_id}: incorrect {language} embedded discount"
        )
        assert str(embedded.get("part_number") or embedded.get("partNumber") or "") == expected["part_number"], (
            f"{product_id}: incorrect {language} embedded part number"
        )

        # The price-history panel is rendered after .pdp-pricing and before .pdp-meta.
        # Capture this whole area instead of requiring those two blocks to be adjacent.
        # Use a two-part pattern so the match stops before the next product metadata block.
        pricing_area_match = re.search(
            r"""(<div\b(?=[^>]*class=["'][^"']*\bpdp-pricing\b[^"']*["'])[^>]*>.*?)"""
            r"""(?=<div\b(?=[^>]*class=["'][^"']*\bpdp-meta\b[^"']*["'])[^>]*>)""",
            page,
            flags=re.I | re.S,
        )
        assert pricing_area_match, f"{product_id}: missing server-rendered pricing area on {language} page"
        pricing_area = pricing_area_match.group(1)
        pricing = pricing_area
        assert display_price(expected["mrp"]) in pricing, (
            f"{product_id}: {language} pricing area missing MRP {display_price(expected['mrp'])}"
        )
        assert display_price(expected["selling_price"]) in pricing, (
            f"{product_id}: {language} pricing area missing selling price {display_price(expected['selling_price'])}"
        )
        below_mrp_labels = {
            "en": "below MRP",
            "hi": "एमआरपी से कम",
            "bn": "এমআরপি থেকে কম",
        }
        assert (
            f'<s class="pdp-price-value pdp-price-mrp-value">{display_price(expected["mrp"])}</s>'
            in pricing
        ), f"{product_id}: {language} MRP must be struck through when a stored MRP discount exists"
        assert (
            f'class="pdp-price-discount pdp-price-mrp-discount">{expected["discount_percent"]}% '
            f'{below_mrp_labels[language]}' in pricing
        ), f"{product_id}: {language} MRP-relative percentage is missing"
        period_labels = {
            "en": {
                "price_history_1m": "1 month",
                "price_history_3m": "3 months",
                "price_history_6m": "6 months",
                "price_history_all_time": "All time",
            },
            "hi": {
                "price_history_1m": "1 माह",
                "price_history_3m": "3 माह",
                "price_history_6m": "6 माह",
                "price_history_all_time": "अब तक",
            },
            "bn": {
                "price_history_1m": "১ মাস",
                "price_history_3m": "৩ মাস",
                "price_history_6m": "৬ মাস",
                "price_history_all_time": "এখন পর্যন্ত",
            },
        }[language]
        for field, period_label in period_labels.items():
            recorded_low = embedded.get(field)
            if recorded_low not in (None, ""):
                assert period_label in pricing_area, (
                    f"{product_id}: {language} price history panel missing {period_label}"
                )
                assert display_price(recorded_low) in pricing_area, (
                    f"{product_id}: {language} price history panel missing {field} value"
                )
        all_time_low = embedded.get("price_history_all_time")
        since = str(embedded.get("price_history_since") or "")[:10]
        if all_time_low not in (None, "") and since:
            assert since in pricing_area, (
                f"{product_id}: {language} all-time price history is missing its tracking start date"
            )

        stock_match = re.search(
            r'<span\b(?=[^>]*class=["\'][^"\']*\bpdp-stock\b[^"\']*["\'])[^>]*>(.*?)</span>',
            page,
            flags=re.I | re.S,
        )
        assert stock_match, f"{product_id}: {language} page missing stock/availability badge"
        assert EXPECTED_AVAILABILITY_LABELS[language] in stock_match.group(1), (
            f"{product_id}: expected localized In Stock badge in {language}, "
            f"got {stock_match.group(1)!r}"
        )

        if product_id == "SVKS000975":
            assert "269533403101" in page and "Available on request" not in re.search(
                r'<div\b[^>]*class=["\'][^"\']*\bpdp-row\b[^"\']*["\'][^>]*>\s*'
                r'<strong>\s*(?:Part Number|भाग संख्या|पार्ट नंबर|পার্ট নম্বর|পার্ট নং)\s*</strong>\s*<span>.*?</span>',
                page,
                flags=re.I | re.S,
            ).group(0), f"{product_id}: visible part number not synchronized in {language} page"

redirects = (ROOT / "_redirects").read_text(encoding="utf-8")
old_slug = "tata-genuine-parts-249533403101-tapper-roller-bearing-30204"
new_slug = EXPECTED["SVKS000975"]["slug"]
for language in ("en", "hi", "bn"):
    expected_redirect = f"/{language}/products/{old_slug} /{language}/products/{new_slug} 301"
    assert expected_redirect in redirects, f"Missing legacy bearing URL redirect: {expected_redirect}"

# The stored MRP-relative arithmetic is displayed as a clearly qualified
# comparison to the declared MRP, not as a historical prior-price claim.
mrp_only_card = product_card_html({
    "id": "TEST-MRP-ONLY",
    "slug": "test-mrp-only",
    "product_name": "Test part",
    "brand_name": "Test brand",
    "mrp": 100,
    "selling_price": 80,
    "discount_percent": 20,
    "prior_price_30d": None,
}, "en")
assert '<s class="product-price-mrp-value">₹100</s>' in mrp_only_card
assert 'product-price-mrp-discount">20% below MRP' in mrp_only_card
assert "product-price-prior-value" not in mrp_only_card

# A separate 30-day price badge is allowed only with verified prior-price evidence.
verified_prior_card = product_card_html({
    "id": "TEST-VERIFIED-PRIOR",
    "slug": "test-verified-prior",
    "product_name": "Test part",
    "brand_name": "Test brand",
    "mrp": 100,
    "selling_price": 80,
    "discount_percent": 20,
    "prior_price_30d": 95,
}, "en")
assert '<s class="product-price-mrp-value">₹100</s>' in verified_prior_card
assert 'product-price-mrp-discount">20% below MRP' in verified_prior_card
assert '<s class="product-price-prior-value">₹95</s>' in verified_prior_card
assert 'class="product-price-discount">16% lower than the lowest price in the last 30 days' in verified_prior_card

print(f"Static product pricing regression passed for {len(EXPECTED)} SKUs across en/hi/bn pages.")
