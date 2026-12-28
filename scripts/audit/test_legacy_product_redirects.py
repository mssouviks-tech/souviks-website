#!/usr/bin/env python3
"""Regression checks for verified GSC legacy product URL redirects."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))
from internal_redirects import (  # noqa: E402
    compile_exact_redirect_rewriter,
    replace_exact_redirect_reference,
)
LANGUAGES = ("en", "bn", "hi")
MANIFEST_PATH = ROOT / "assets/data/legacy-product-redirects.json"
REDIRECTS_PATH = ROOT / "_redirects"
CATALOGUE_PATH = ROOT / "assets/data/catalogue-index.json"

ROOT_LEGACY_RULES = {
    "/products": "/en/products",
    "/products.html": "/en/products",
    "/brands": "/en/brands",
    "/brands.html": "/en/brands",
    "/categories": "/en/categories",
    "/categories.html": "/en/categories",
    "/vehicles": "/en/vehicles",
    "/vehicles.html": "/en/vehicles",
    "/about": "/en/about",
    "/about.html": "/en/about",
    "/contact": "/en/contact",
    "/contact.html": "/en/contact",
    "/terms": "/en/terms",
    "/terms.html": "/en/terms",
    "/privacy-policy": "/en/privacy-policy",
    "/privacy-policy.html": "/en/privacy-policy",
    "/refund": "/en/refund",
    "/refund.html": "/en/refund",
    "/shipping": "/en/shipping",
    "/shipping.html": "/en/shipping",
    "/request-part": "/en/request-part",
    "/request-part.html": "/en/request-part",
    "/request-quote": "/en/cart",
    "/request-quote.html": "/en/cart",
    "/thank-you": "/en/thank-you",
    "/thank-you.html": "/en/thank-you",
    "/products/12-x-12-mm-union": "/en/products/12-x-12-mm-union",
    "/" + "$" + "{LANG}" + "/brands.html": "/en/brands",
}


def load_json(path: Path):
    with path.open(encoding="utf-8") as stream:
        return json.load(stream)


def read_redirects() -> dict[str, tuple[str, str]]:
    rules: dict[str, tuple[str, str]] = {}
    for lineno, line in enumerate(REDIRECTS_PATH.read_text(encoding="utf-8").splitlines(), start=1):
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        parts = stripped.split()
        if len(parts) < 3:
            raise AssertionError(f"_redirects:{lineno}: expected source, destination and status")
        source, destination, status = parts[:3]
        if any(token in source for token in (":splat", ":lang", ":slug", "*")):
            continue
        if source in rules and rules[source] != (destination, status):
            raise AssertionError(f"_redirects:{lineno}: conflicting concrete rule for {source}")
        rules[source] = (destination, status)
    return rules



def test_exact_redirect_path_boundaries() -> None:
    base = "https://www.souviks.co.in"
    source = "/products/old-product"
    destination = "/en/products/new-product"
    sample = (
        f'<link rel="canonical" href="{base}/en/products/old-product">'
        f'<meta property="og:image" content="{base}/assets/images/products/SVKS000596/1.webp">'
        '<a href="/products/old-product?source=gsc#specs">Legacy product</a>'
        f'<a href="{base}/products/old-product">Absolute legacy product</a>'
        '<a href="/bn/products/old-product">Localized product</a>'
    )
    rewritten = replace_exact_redirect_reference(
        sample, source, destination, base
    )
    assert f'href="{base}/en/products/old-product"' in rewritten
    assert f'content="{base}/assets/images/products/SVKS000596/1.webp"' in rewritten
    assert 'href="/en/products/new-product?source=gsc#specs"' in rewritten
    assert f'href="{base}/en/products/new-product"' in rewritten
    assert 'href="/bn/products/old-product"' in rewritten

    listing_sample = (
        f'<link rel="canonical" href="{base}/en/products">'
        '<img src="/assets/images/products/SVKS000596/1.webp">'
        '<a href="/products?source=legacy">Products</a>'
        '<a href="/products/another-product">Nested route</a>'
    )
    listing_rewritten = replace_exact_redirect_reference(
        listing_sample, "/products", "/en/products", base
    )
    assert f'href="{base}/en/products"' in listing_rewritten
    assert 'src="/assets/images/products/SVKS000596/1.webp"' in listing_rewritten
    assert 'href="/en/products?source=legacy"' in listing_rewritten
    assert 'href="/products/another-product"' in listing_rewritten


def test_bulk_exact_redirect_path_boundaries() -> None:
    base = "https://www.souviks.co.in"
    rewrite = compile_exact_redirect_rewriter(
        {
            "/products": "/en/products",
            "/products/old-product": "/en/products/new-product",
            "/brands": "/en/brands",
        },
        base,
    )
    sample = (
        f'<a href="{base}/products/old-product?source=gsc#specs">Old PDP</a>'
        '<a href="/products?source=legacy">Product list</a>'
        '<a href="/products/another-product">Nested PDP</a>'
        '<a href="/en/products/old-product">Localized PDP</a>'
        '<a href="/assets/images/products/SVKS000151/1.svg">Product image</a>'
        '<a href="/products-old/part">Different path segment</a>'
        '<a href="/brands.html">Legacy brand list</a>'
    )
    rewritten = rewrite(sample)
    assert f'href="{base}/en/products/new-product?source=gsc#specs"' in rewritten
    assert 'href="/en/products?source=legacy"' in rewritten
    assert 'href="/products/another-product"' in rewritten
    assert 'href="/en/products/old-product"' in rewritten
    assert 'href="/assets/images/products/SVKS000151/1.svg"' in rewritten
    assert 'href="/products-old/part"' in rewritten
    assert 'href="/brands.html"' in rewritten


def catalogue_redirect_part_number(product: dict) -> str:
    """Return the catalogue part number represented by a legacy URL slug.

    A product may also carry a separate manufacturer MPN (including a composite
    supplier cross-reference). Legacy redirect slugs are built from part_number,
    so that field must be preferred for URL identity validation.
    """
    return str(
        product.get("part_number")
        or product.get("partNumber")
        or product.get("manufacturer_part_number")
        or ""
    )


def test_redirect_slug_identity_prefers_catalogue_part_number() -> None:
    product = {
        "part_number": "A02309020-0200",
        "partNumber": "A02309020-0200",
        "manufacturer_part_number": "M23090-0200+M01510-0200",
    }
    assert catalogue_redirect_part_number(product) == "A02309020-0200"


def main() -> None:
    test_exact_redirect_path_boundaries()
    test_bulk_exact_redirect_path_boundaries()
    test_redirect_slug_identity_prefers_catalogue_part_number()
    manifest = load_json(MANIFEST_PATH)
    catalogue = load_json(CATALOGUE_PATH)
    assert manifest.get("schema_version") == 1, "unsupported redirect manifest schema"
    migrations = manifest.get("migrations")
    assert isinstance(migrations, list) and migrations, "manifest has no migrations"

    products = {
        str(product.get("id") or "").strip(): product
        for product in catalogue
        if isinstance(product, dict) and product.get("active") is not False
    }
    rules = read_redirects()
    redirect_lines = {
        line.strip()
        for line in REDIRECTS_PATH.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.strip().startswith("#")
    }
    middleware = (ROOT / "functions/_middleware.js").read_text(encoding="utf-8")
    assert "function normalizeLegacyAliasPath(pathname)" in middleware, (
        "legacy host middleware must normalize legacy page paths"
    )
    assert "url.pathname = normalizeLegacyAliasPath(url.pathname)" in middleware, (
        "legacy host middleware must normalize path before its single redirect"
    )
    assert '["/brands.html", "/en/brands"]' in middleware, (
        "root brands.html alias must be folded into host normalization"
    )
    assert '["/request-quote.html", "/en/cart"]' in middleware, (
        "root request-quote.html alias must be folded into host normalization"
    )
    assert "const rootEntityHtmlPage = pathname.match(/^\\/(products|brands|categories|vehicles)\\/([^/]+)\\.html$/)" in middleware, (
        "root-level legacy .html entity routes must be folded into the apex-host redirect"
    )
    assert "const rootEntityPage = pathname.match(/^\\/(products|brands|categories|vehicles)\\/([^/]+)$/)" in middleware, (
        "root-level legacy clean entity routes must be folded into the apex-host redirect"
    )
    assert 'return "/en/" + rootEntityHtmlPage[1] + "/" + rootEntityHtmlPage[2];' in middleware
    assert 'return "/en/" + rootEntityPage[1] + "/" + rootEntityPage[2];' in middleware
    seen_old = set()
    seen_products = set()
    expected_count = 0

    for migration in migrations:
        old_slug = str(migration.get("old_slug") or "").strip()
        new_slug = str(migration.get("new_slug") or "").strip()
        product_id = str(migration.get("product_id") or "").strip()
        assert old_slug and new_slug and product_id, f"incomplete migration: {migration!r}"
        assert old_slug != new_slug, f"old and new slugs are identical: {old_slug}"
        assert old_slug not in seen_old, f"duplicate old slug: {old_slug}"
        assert product_id not in seen_products, f"duplicate product ID: {product_id}"
        seen_old.add(old_slug)
        seen_products.add(product_id)

        product = products.get(product_id)
        assert product is not None, f"{old_slug}: {product_id} is not an active product"
        assert str(product.get("slug") or "").strip() == new_slug, (
            f"{old_slug}: target slug does not match product {product_id}"
        )

        declared_brand = str(migration.get("brand") or "").strip()
        actual_brand = str(product.get("brand_name") or product.get("brand") or "").strip()
        if declared_brand and actual_brand:
            assert declared_brand.casefold() == actual_brand.casefold(), (
                f"{old_slug}: manifest brand {declared_brand!r} != catalogue brand {actual_brand!r}"
            )

        declared_part = re.sub(r"\s+", "", str(migration.get("part_number") or "")).casefold()
        actual_part = catalogue_redirect_part_number(product)
        actual_part = re.sub(r"\s+", "", actual_part).casefold()
        if declared_part and actual_part:
            assert declared_part == actual_part, (
                f"{old_slug}: manifest part number {declared_part!r} != catalogue value {actual_part!r}"
            )

        for language in LANGUAGES:
            target_file = ROOT / language / "products" / f"{new_slug}.html"
            assert target_file.is_file(), f"missing destination page: {target_file.relative_to(ROOT)}"

        expected_rules = [
            (f"/products/{old_slug}", f"/en/products/{new_slug}"),
            (f"/products/{old_slug}.html", f"/en/products/{new_slug}"),
        ]
        for language in LANGUAGES:
            expected_rules.extend([
                (f"/{language}/products/{old_slug}", f"/{language}/products/{new_slug}"),
                (f"/{language}/products/{old_slug}.html", f"/{language}/products/{new_slug}"),
            ])

        for source, destination in expected_rules:
            assert rules.get(source) == (destination, "301"), (
                f"missing or incorrect direct 301: {source} -> {destination}; found {rules.get(source)!r}"
            )
            assert destination not in rules, (
                f"redirect chain: {source} -> {destination} -> {rules[destination][0]}"
            )
            expected_count += 1

    for source, destination in ROOT_LEGACY_RULES.items():
        assert rules.get(source) == (destination, "301"), (
            f"missing or incorrect root legacy 301: {source} -> {destination}"
        )
        assert destination not in rules, (
            f"root legacy redirect chain: {source} -> {destination} -> {rules[destination][0]}"
        )

    # SVKS000142's former URL said 45 mm although its canonical product name
    # and dimension specification say 50 mm × 6 mm. Preserve every old route.
    washer = products.get("SVKS000142")
    assert washer is not None, "SVKS000142 must remain an active catalogue product"
    assert washer.get("product_name") == "50 mm Bell Crank Washer 6mm Thickness"
    assert washer.get("slug") == "50-mm-bell-crank-washer-6mm-thickness"
    assert not washer.get("vehicles"), "the washer has no verified vehicle-specific fitment"
    dimension_specs = washer.get("dimension_specs_mm") or []
    dimensions = {str(item.get("name") or ""): item.get("value_mm") for item in dimension_specs}
    assert dimensions.get("Specified washer size") == 50, "SVKS000142 must retain its 50 mm nominal size"
    assert dimensions.get("Washer thickness") == 6, "SVKS000142 must retain its 6 mm thickness"
    description = str(washer.get("description") or "")
    assert "50 mm" in description and "6 mm" in description, "SVKS000142 SEO description must retain both verified dimensions"
    assert " mm ×  mm" not in description, "SVKS000142 SEO description must not contain missing dimension placeholders"
    old_washer_slug = "45-mm-bell-crank-washer-6mm-thickness"
    new_washer_slug = "50-mm-bell-crank-washer-6mm-thickness"
    washer_redirects = [
        (f"/products/{old_washer_slug}", f"/en/products/{new_washer_slug}"),
        (f"/products/{old_washer_slug}.html", f"/en/products/{new_washer_slug}"),
    ]
    for language in LANGUAGES:
        target_file = ROOT / language / "products" / f"{new_washer_slug}.html"
        assert target_file.is_file(), f"missing generated 50 mm × 6 mm PDP: {target_file.relative_to(ROOT)}"
        washer_redirects.extend([
            (f"/{language}/products/{old_washer_slug}", f"/{language}/products/{new_washer_slug}"),
            (f"/{language}/products/{old_washer_slug}.html", f"/{language}/products/{new_washer_slug}"),
        ])
    for source, destination in washer_redirects:
        assert rules.get(source) == (destination, "301"), (
            f"missing direct 301 for SVKS000142 route: {source} -> {destination}"
        )
        assert destination not in rules, f"SVKS000142 redirect chain: {source} -> {destination}"

    chains = [
        (source, destination, rules[destination][0])
        for source, (destination, _status) in rules.items()
        if destination in rules
    ]
    assert not chains, f"concrete redirect chains detected: {chains[:10]}"
    template_token_path = "/" + "$" + "{LANG}" + "/brands.html"
    assert rules.get(template_token_path) == ("/en/brands", "301"), (
        "the malformed GSC language-token URL must redirect directly to the English brands page"
    )
    for source, destination in (
        ("/products/:slug.html", "/en/products/:slug"),
        ("/brands/:slug.html", "/en/brands/:slug"),
        ("/categories/:slug.html", "/en/categories/:slug"),
        ("/vehicles/:slug.html", "/en/vehicles/:slug"),
    ):
        assert f"{source} {destination} 301" in redirect_lines, (
            f"missing root .html entity redirect rule: {source} -> {destination}"
        )

    print(
        "Legacy product redirect contract PASS: "
        f"{len(migrations)} verified product migrations, "
        f"{expected_count} direct product 301 variants, "
        f"{len(ROOT_LEGACY_RULES)} root legacy rules, no concrete redirect chains."
    )


if __name__ == "__main__":
    main()
