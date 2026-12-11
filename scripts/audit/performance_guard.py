#!/usr/bin/env python3
"""Guard static asset budgets, cache-version integrity, and script-loading regressions."""

from __future__ import annotations

import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

# Baseline recorded 2026-10-08 from the current main revision.
# A 12% headroom allows intentional small changes while still blocking drift.
BASELINES = {
    "assets/js/site-core.js": 65_901,
    "assets/js/bundles/index.js": 31_941,
    "assets/js/bundles/products.js": 175_235,
    "assets/js/bundles/product.js": 116_583,
    "assets/js/bundles/account.js": 286_432,
    "assets/css/site-base.css": 93_640,
    "assets/css/bundles/index.css": 34_101,
    "assets/css/bundles/products.css": 26_140,
    "assets/css/bundles/product.css": 44_012,
    "assets/css/bundles/account.css": 75_545,
}

HEADROOM = 1.12
MAX_PUBLIC_ASSET_BYTES = 25 * 1024 * 1024
VERSIONED_ASSET_RE = re.compile(
    r'(?P<asset>/(?:assets/js/(?:site-core|catalogue-core)\.js'
    r'|assets/js/bundles/[^"?]+\.js'
    r'|assets/js/(?:account|products|product|request-quote|components)/[^"?]+\.js'
    r'|assets/css/[^"?]+\.css))'
    r'(?P<query>\?v=(?P<version>[0-9a-f]{12}))?'
)


def fail(message: str, errors: list[str]) -> None:
    errors.append(message)


def check_asset_sizes(errors: list[str]) -> None:
    for relative, baseline in BASELINES.items():
        path = ROOT / relative
        if not path.is_file():
            fail(f"missing performance-budget asset: {relative}", errors)
            continue
        actual = path.stat().st_size
        ceiling = int(baseline * HEADROOM)
        if actual > ceiling:
            growth = ((actual / baseline) - 1) * 100
            fail(
                f"{relative}: {actual:,} bytes exceeds {ceiling:,}-byte ceiling "
                f"({growth:.1f}% above baseline)",
                errors,
            )


def check_public_asset_limits(errors: list[str]) -> None:
    """Prevent any deployed asset from exceeding Cloudflare's 25 MiB file limit."""
    assets_root = ROOT / "assets"
    if not assets_root.is_dir():
        fail("missing public assets directory: assets", errors)
        return

    for path in assets_root.rglob("*"):
        if not path.is_file():
            continue
        actual = path.stat().st_size
        if actual > MAX_PUBLIC_ASSET_BYTES:
            fail(
                f"{path.relative_to(ROOT)}: {actual:,} bytes exceeds the "
                f"25 MiB per-asset deployment limit",
                errors,
            )


def check_cache_versions(errors: list[str]) -> None:
    """Require current content hashes for every locally served JS/CSS asset in HTML."""
    html_paths = [
        *sorted(ROOT.glob("*.html")),
        *sorted((ROOT / "en").rglob("*.html")),
        *sorted((ROOT / "hi").rglob("*.html")),
        *sorted((ROOT / "bn").rglob("*.html")),
    ]
    digest_cache: dict[str, str] = {}

    for html_path in html_paths:
        if not html_path.is_file():
            continue
        raw = html_path.read_text(encoding="utf-8", errors="ignore")
        for match in VERSIONED_ASSET_RE.finditer(raw):
            relative = match.group("asset").lstrip("/")
            asset_path = ROOT / relative
            if not asset_path.is_file():
                fail(
                    f"{html_path.relative_to(ROOT)} references missing cacheable asset {relative}",
                    errors,
                )
                continue

            if relative not in digest_cache:
                digest_cache[relative] = hashlib.sha256(asset_path.read_bytes()).hexdigest()[:12]

            actual = match.group("version")
            expected = digest_cache[relative]
            if actual != expected:
                observed = f"?v={actual}" if actual else "no version query"
                fail(
                    f"{html_path.relative_to(ROOT)} has a stale cache version for {relative}: "
                    f"expected ?v={expected}, got {observed}",
                    errors,
                )


def check_script_loading(errors: list[str]) -> None:
    for path in ROOT.glob("**/*.html"):
        if any(part in {".git", "node_modules"} for part in path.parts):
            continue
        raw = path.read_text(encoding="utf-8", errors="ignore")

        for match in re.finditer(
            r"<script\b([^>]*?)\bsrc=[\"']([^\"']+)[\"'][^>]*>",
            raw,
            flags=re.I | re.S,
        ):
            attrs = match.group(0)
            src = match.group(2).split("?", 1)[0]
            if "assets/js/bundles/" in src or src.endswith("/site-core.js"):
                if not re.search(r"\bdefer(?:\s*=|\s|>)", attrs, re.I):
                    fail(
                        f"{path.relative_to(ROOT)}: page runtime {src} is not deferred",
                        errors,
                    )

        analytics = re.findall(
            r"<script\b[^>]*src=[\"']([^\"']*googletagmanager\.com/gtag/js[^\"']*)[\"'][^>]*>",
            raw,
            flags=re.I | re.S,
        )
        for src in analytics:
            tag = re.search(
                rf"<script\b[^>]*src=[\"']{re.escape(src)}[\"'][^>]*>",
                raw,
                flags=re.I | re.S,
            )
            if tag and not re.search(r"\basync(?:\s*=|\s|>)", tag.group(0), re.I):
                fail(
                    f"{path.relative_to(ROOT)}: Google Analytics loader is not async: {src}",
                    errors,
                )


def check_responsive_mobile_hero_assets(errors: list[str]) -> None:
    """Keep mobile LCP hero derivatives, source selection, and preload hints synchronized."""
    hero_dir = ROOT / "assets" / "images" / "hero"
    product_desktop = hero_dir / "product-hero.webp"
    product_mobile = hero_dir / "product-hero-mobile.webp"
    if not product_desktop.is_file():
        fail(f"missing desktop hero image: {product_desktop.relative_to(ROOT)}", errors)
    if not product_mobile.is_file():
        fail(f"missing responsive mobile hero image: {product_mobile.relative_to(ROOT)}", errors)
    elif product_desktop.is_file() and product_mobile.stat().st_size >= product_desktop.stat().st_size:
        fail(
            f"{product_mobile.relative_to(ROOT)} must be smaller than "
            f"{product_desktop.relative_to(ROOT)} for mobile delivery",
            errors,
        )

    home_desktop = hero_dir / "index-hero.webp"
    home_avif = hero_dir / "index-hero-mobile-crop.avif"
    home_webp = hero_dir / "index-hero-mobile-crop.webp"
    if not home_desktop.is_file():
        fail(f"missing desktop homepage hero: {home_desktop.relative_to(ROOT)}", errors)
    for mobile in (home_avif, home_webp):
        if not mobile.is_file():
            fail(f"missing responsive homepage hero derivative: {mobile.relative_to(ROOT)}", errors)
            continue
        if mobile.stat().st_size > 80_000:
            fail(
                f"{mobile.relative_to(ROOT)}: mobile homepage hero must be at most 80,000 bytes",
                errors,
            )
        if home_desktop.is_file() and mobile.stat().st_size >= home_desktop.stat().st_size:
            fail(
                f"{mobile.relative_to(ROOT)} must be smaller than "
                f"{home_desktop.relative_to(ROOT)}",
                errors,
            )

    home_pages = [
        ROOT / "index.html",
        ROOT / "en" / "index.html",
        ROOT / "hi" / "index.html",
        ROOT / "bn" / "index.html",
    ]
    for path in home_pages:
        if not path.is_file():
            continue
        raw = path.read_text(encoding="utf-8", errors="ignore")
        if "home-hero-image" not in raw:
            continue
        mobile_avif_source = re.search(
            r'<source\b(?=[^>]*\bmedia=["\']\(max-width:\s*768px\)["\'])'
            r'(?=[^>]*\bsrcset=["\'][^"\']*/assets/images/hero/index-hero-mobile-crop\.avif\?v=[0-9a-f]{12}["\'])'
            r'(?=[^>]*\btype=["\']image/avif["\'])[^>]*>',
            raw,
            flags=re.I | re.S,
        )
        mobile_webp_source = re.search(
            r'<source\b(?=[^>]*\bmedia=["\']\(max-width:\s*768px\)["\'])'
            r'(?=[^>]*\bsrcset=["\'][^"\']*/assets/images/hero/index-hero-mobile-crop\.webp\?v=[0-9a-f]{12}["\'])'
            r'(?=[^>]*\btype=["\']image/webp["\'])[^>]*>',
            raw,
            flags=re.I | re.S,
        )
        if not mobile_avif_source or not mobile_webp_source:
            fail(
                f"{path.relative_to(ROOT)}: home hero needs versioned AVIF and WebP mobile sources",
                errors,
            )

        mobile_preloads = re.findall(
            r'<link\b(?=[^>]*\brel=["\']preload["\'])'
            r'(?=[^>]*\bas=["\']image["\'])'
            r'(?=[^>]*\bhref=["\'][^"\']*/assets/images/hero/index-hero-mobile-crop\.avif\?v=[0-9a-f]{12}["\'])'
            r'(?=[^>]*\btype=["\']image/avif["\'])'
            r'(?=[^>]*\bmedia=["\']\(max-width:\s*768px\)["\'])[^>]*>',
            raw,
            flags=re.I | re.S,
        )
        if len(mobile_preloads) != 1:
            fail(
                f"{path.relative_to(ROOT)}: expected exactly one AVIF mobile homepage hero preload, found {len(mobile_preloads)}",
                errors,
            )

        desktop_preload = re.search(
            r'<link\b(?=[^>]*\brel=["\']preload["\'])'
            r'(?=[^>]*\bas=["\']image["\'])'
            r'(?=[^>]*\bhref=["\'][^"\']*/assets/images/hero/index-hero\.webp\?v=[0-9a-f]{12}["\'])[^>]*>',
            raw,
            flags=re.I | re.S,
        )
        if desktop_preload:
            fail(
                f"{path.relative_to(ROOT)}: remove desktop hero preload to prevent duplicate mobile hero downloads",
                errors,
            )

        picture = re.search(
            r'<picture\b(?=[^>]*\bclass=["\'][^"\']*\bhome-hero-picture\b[^"\']*["\'])'
            r'[^>]*>([\s\S]*?)</picture\s*>',
            raw,
            flags=re.I | re.S,
        )
        if not picture:
            fail(f"{path.relative_to(ROOT)}: home hero must use a responsive <picture>", errors)
        else:
            picture_markup = picture.group(1)
            mobile_avif_source = re.search(
                r'<source\b(?=[^>]*\bmedia=["\']\(max-width:\s*768px\)["\'])'
                r'(?=[^>]*\bsrcset=["\'][^"\']*/assets/images/hero/index-hero-mobile-crop\.avif\?v=[0-9a-f]{12}["\'])'
                r'(?=[^>]*\btype=["\']image/avif["\'])[^>]*>',
                picture_markup,
                flags=re.I | re.S,
            )
            mobile_webp_source = re.search(
                r'<source\b(?=[^>]*\bmedia=["\']\(max-width:\s*768px\)["\'])'
                r'(?=[^>]*\bsrcset=["\'][^"\']*/assets/images/hero/index-hero-mobile-crop\.webp\?v=[0-9a-f]{12}["\'])'
                r'(?=[^>]*\btype=["\']image/webp["\'])[^>]*>',
                picture_markup,
                flags=re.I | re.S,
            )
            desktop_image = re.search(
                r'<img\b(?=[^>]*\bclass=["\'][^"\']*\bhome-hero-image\b[^"\']*["\'])'
                r'(?=[^>]*\bsrc=["\'][^"\']*/assets/images/hero/index-hero\.webp\?v=[0-9a-f]{12}["\'])'
                r'(?=[^>]*\bfetchpriority=["\']high["\'])[^>]*>',
                picture_markup,
                flags=re.I | re.S,
            )
            if not mobile_avif_source or not mobile_webp_source:
                fail(
                    f"{path.relative_to(ROOT)}: home hero picture is missing the AVIF/WebP mobile source pair",
                    errors,
                )
            elif picture_markup.find(mobile_avif_source.group(0)) > picture_markup.find(mobile_webp_source.group(0)):
                fail(f"{path.relative_to(ROOT)}: AVIF source must precede the WebP fallback", errors)
            if not desktop_image:
                fail(f"{path.relative_to(ROOT)}: home hero picture is missing the high-priority desktop image", errors)

    product_pages = [ROOT / language / "products.html" for language in ("en", "hi", "bn")]
    for path in product_pages:
        if not path.is_file():
            continue
        raw = path.read_text(encoding="utf-8", errors="ignore")
        mobile_preloads = re.findall(
            r"""<link\b(?=[^>]*\brel=["']preload["'])"""
            r"""(?=[^>]*\bas=["']image["'])"""
            r"""(?=[^>]*\bhref=["'][^"']*/assets/images/hero/"""
            r"""product-hero-mobile-crop\.avif\?v=[0-9a-f]{12}["'])"""
            r"""(?=[^>]*\bmedia=["']\(max-width:\s*768px\)["'])[^>]*>""",
            raw,
            flags=re.I | re.S,
        )
        if len(mobile_preloads) != 1:
            fail(
                f"{path.relative_to(ROOT)}: expected exactly one responsive AVIF mobile hero preload, found {len(mobile_preloads)}",
                errors,
            )

        duplicate_mobile_preloads = re.findall(
            r"""<link\b(?=[^>]*\brel=["']preload["'])"""
            r"""(?=[^>]*\bas=["']image["'])"""
            r"""(?=[^>]*\bhref=["'][^"']*/assets/images/hero/"""
            r"""product-hero-mobile(?:-crop)?\.(?:avif|webp)(?:\?[^"']*)?["'])"""
            r"""[^>]*>""",
            raw,
            flags=re.I | re.S,
        )
        if len(duplicate_mobile_preloads) != 1:
            fail(
                f"{path.relative_to(ROOT)}: duplicate mobile hero image preloads detected ({len(duplicate_mobile_preloads)})",
                errors,
            )
        if duplicate_mobile_preloads and "product-hero-mobile-crop.avif" not in duplicate_mobile_preloads[0]:
            fail(f"{path.relative_to(ROOT)}: the sole mobile hero preload must be the AVIF crop", errors)

        # The responsive <picture> already selects the correct source. A separate
        # desktop preload was still fetched by mobile Lighthouse despite its
        # min-width media hint, duplicating the mobile image transfer. Let the
        # high-priority <img src> load the desktop source on desktop instead.
        desktop_preload = re.search(
            r'<link\b(?=[^>]*\brel=["\']preload["\'])'
            r'(?=[^>]*\bas=["\']image["\'])'
            r'(?=[^>]*\bhref=["\'][^"\']*/assets/images/hero/'
            r'product-hero\.webp\?v=[0-9a-f]{12}["\'])[^>]*>',
            raw,
            flags=re.I | re.S,
        )
        if desktop_preload:
            fail(
                f"{path.relative_to(ROOT)}: remove desktop hero preload to prevent duplicate mobile hero downloads",
                errors,
            )

    # A media-specific preload is only useful when the page actually selects
    # the same mobile image for its LCP <img>. Guard the source-selection contract
    # so mobile does not preload one asset while the <img> downloads another.
    for path in product_pages:
        if not path.is_file():
            continue
        raw = path.read_text(encoding="utf-8", errors="ignore")
        picture = re.search(
            r'<picture\b(?=[^>]*\bclass=["\'][^"\']*\bproducts-hero-picture\b[^"\']*["\'])'
            r'[^>]*>([\s\S]*?)</picture\s*>',
            raw,
            flags=re.I | re.S,
        )
        if not picture:
            fail(
                f"{path.relative_to(ROOT)}: product hero must use a responsive <picture>",
                errors,
            )
            continue

        picture_markup = picture.group(1)
        mobile_source = re.search(
            r'<source\b(?=[^>]*\bmedia=["\']\(max-width:\s*768px\)["\'])'
            r'(?=[^>]*\bsrcset=["\'][^"\']*/assets/images/hero/'
            r'product-hero-mobile-crop\.webp\?v=[0-9a-f]{12}["\'])[^>]*>',
            picture_markup,
            flags=re.I | re.S,
        )
        desktop_image = re.search(
            r'<img\b(?=[^>]*\bclass=["\'][^"\']*\bproducts-hero-media\b[^"\']*["\'])'
            r'(?=[^>]*\bsrc=["\'][^"\']*/assets/images/hero/product-hero\.webp\?v=[0-9a-f]{12}["\'])'
            r'(?=[^>]*\bfetchpriority=["\']high["\'])[^>]*>',
            picture_markup,
            flags=re.I | re.S,
        )
        if not mobile_source:
            fail(
                f"{path.relative_to(ROOT)}: product hero <picture> is missing the versioned mobile source",
                errors,
            )
        if not desktop_image:
            fail(
                f"{path.relative_to(ROOT)}: product hero <picture> is missing the high-priority desktop image",
                errors,
            )

    # The homepage hero media must occupy an explicit positive stacking layer.
    # A negative z-index inside an isolated hero can put the image behind the
    # section background and delay its visible paint on mobile browsers.
    index_css = ROOT / "assets" / "css" / "bundles" / "index.css"
    if not index_css.is_file():
        fail("missing assets/css/bundles/index.css for homepage hero paint-layer contract", errors)
    else:
        css = index_css.read_text(encoding="utf-8", errors="ignore")
        media = re.search(
            r'\.home-hero-media\s*\{([^}]*)\}',
            css,
            flags=re.I | re.S,
        )
        content = re.search(
            r'\.home-hero-container\s*\{([^}]*)\}',
            css,
            flags=re.I | re.S,
        )
        if not media or not re.search(r'\bz-index\s*:\s*0\s*;', media.group(1), re.I):
            fail("assets/css/bundles/index.css: homepage hero media must use z-index: 0", errors)
        if not content or not re.search(r'\bz-index\s*:\s*1\s*;', content.group(1), re.I):
            fail("assets/css/bundles/index.css: homepage hero content must use z-index: 1", errors)

    products_css = ROOT / "assets" / "css" / "bundles" / "products.css"
    if not products_css.is_file():
        fail("missing assets/css/bundles/products.css for responsive product hero layout", errors)
    else:
        css = products_css.read_text(encoding="utf-8", errors="ignore")
        if not re.search(
            r'\.products-hero--img-lcp\s*>\s*\.products-hero-picture',
            css,
            flags=re.I,
        ) or not re.search(
            r'\.products-hero-picture\s*>\s*\.products-hero-media',
            css,
            flags=re.I,
        ):
            fail(
                "assets/css/bundles/products.css: responsive product hero picture/image layout is incomplete",
                errors,
            )

def check_listing_hydration_waits_for_lcp(errors: list[str]) -> None:
    """Prevent full catalogue sorting/facet work from racing the product hero LCP."""
    path = ROOT / "assets" / "js" / "products" / "products-page.js"
    if not path.is_file():
        fail("missing product listing controller for LCP hydration contract", errors)
        return

    source = path.read_text(encoding="utf-8", errors="ignore")
    required = {
        "LCP observer": "new PerformanceObserver",
        "LCP entry type": '"largest-contentful-paint"',
        "hero target": '".products-hero-media"',
        "post-LCP idle scheduling": "scheduleProductsPageInitialisationWhenIdle",
        "single-start guard": "productsPageInitialisationStarted",
        "immediate search interaction": 'event.target?.id !== "searchInput"',
        "immediate filter interaction": "PRODUCTS_PAGE_CONTROL_SELECTOR",
        "early select preservation": "pendingProductsPageControlValues.set",
        "pending interaction replay": "applyPendingProductsPageControls",
        "early reset preservation": "pendingProductsPageReset",
    }
    for label, token in required.items():
        if token not in source:
            fail(
                f"{path.relative_to(ROOT)}: missing {label} in the product-listing hydration contract",
                errors,
            )



def check_homepage_featured_image_loading(errors: list[str]) -> None:
    """Keep below-hero featured product images lazy on every homepage."""
    pages = (
        ("root", ROOT / "index.html"),
        ("en", ROOT / "en" / "index.html"),
        ("hi", ROOT / "hi" / "index.html"),
        ("bn", ROOT / "bn" / "index.html"),
    )
    track_open_re = re.compile(
        r'''<div\b(?=[^>]*\bclass=["'][^"']*\bhome-product-track\b[^"']*["'])[^>]*>''',
        flags=re.I,
    )
    div_re = re.compile(r'''</?div\b[^>]*>''', flags=re.I)
    image_re = re.compile(
        r'''<img\b(?=[^>]*\bclass=["'][^"']*\bproduct-image-file\b[^"']*["'])[^>]*>''',
        flags=re.I | re.S,
    )

    for label, path in pages:
        if not path.is_file():
            fail(f"missing {label} homepage for featured-image priority contract", errors)
            continue
        raw = path.read_text(encoding="utf-8", errors="ignore")
        opening = track_open_re.search(raw)
        if not opening:
            fail(f"{path.relative_to(ROOT)}: missing .home-product-track", errors)
            continue

        depth = 1
        track_end = None
        for match in div_re.finditer(raw, opening.end()):
            token = match.group(0)
            if token.startswith("</"):
                depth -= 1
                if depth == 0:
                    track_end = match.start()
                    break
            elif not token.rstrip().endswith("/>"):
                depth += 1
        if track_end is None:
            fail(f"{path.relative_to(ROOT)}: unclosed .home-product-track", errors)
            continue

        image_tags = image_re.findall(raw[opening.end():track_end])
        if not image_tags:
            fail(f"{path.relative_to(ROOT)}: no featured product images found", errors)
            continue

        for index, tag in enumerate(image_tags, start=1):
            loading = re.search(r'''\bloading=["']([^"']+)["']''', tag, re.I)
            priority = re.search(r'''\bfetchpriority=["']([^"']+)["']''', tag, re.I)
            if not loading or loading.group(1).lower() != "lazy":
                fail(
                    f"{path.relative_to(ROOT)}: featured product image {index} must be lazy loaded",
                    errors,
                )
            if priority and priority.group(1).lower() == "high":
                fail(
                    f"{path.relative_to(ROOT)}: featured product image {index} must not be high priority",
                    errors,
                )


def check_listing_critical_image_loading(errors: list[str]) -> None:
    """Keep priority on the LCP hero and defer all product-card images."""
    for language in ("en", "hi", "bn"):
        path = ROOT / language / "products.html"
        if not path.is_file():
            fail(f"missing {language} product listing for image priority contract", errors)
            continue
        raw = path.read_text(encoding="utf-8", errors="ignore")
        hero = re.search(
            r'<img\b(?=[^>]*\bclass=["\'][^"\']*\bproducts-hero-media\b[^"\']*["\'])[^>]*>',
            raw, flags=re.I | re.S
        )
        if not hero:
            fail(f"{path.relative_to(ROOT)}: missing product hero image", errors)
        else:
            tag = hero.group(0)
            for attr, label in ((r'\bloading=["\']eager["\']', "eager loading"),
                                (r'\bfetchpriority=["\']high["\']', "high fetch priority"),
                                (r'\bdecoding=["\']async["\']', "asynchronous decoding")):
                if not re.search(attr, tag, re.I):
                    fail(f"{path.relative_to(ROOT)}: LCP hero must retain {label}", errors)

        grid_start = raw.find('id="product-grid"')
        if grid_start < 0:
            fail(f"{path.relative_to(ROOT)}: missing #product-grid", errors)
            continue
        image_tags = re.findall(
            r'<img\b(?=[^>]*\bclass=["\'][^"\']*\bproduct-image-file\b[^"\']*["\'])[^>]*>',
            raw[grid_start:], flags=re.I | re.S
        )[:4]
        if len(image_tags) != 4:
            fail(f"{path.relative_to(ROOT)}: expected four initial product-card images, found {len(image_tags)}", errors)
            continue
        for index, tag in enumerate(image_tags):
            loading = re.search(r'\bloading=["\']([^"\']+)["\']', tag, re.I)
            priority = re.search(r'\bfetchpriority=["\']([^"\']+)["\']', tag, re.I)
            if not loading or loading.group(1).lower() != "lazy":
                fail(f"{path.relative_to(ROOT)}: product image {index + 1} must be lazy loaded", errors)
            if priority and priority.group(1).lower() == "high":
                fail(f"{path.relative_to(ROOT)}: product image {index + 1} must not be high priority", errors)


def check_mobile_listing_hero_assets(errors: list[str]) -> None:
    """Validate crop files, content hashes, and AVIF/WebP responsive source order."""
    hero_dir = ROOT / "assets/images/hero"
    expected = {}
    for filename in ("product-hero-mobile-crop.avif", "product-hero-mobile-crop.webp"):
        path = hero_dir / filename
        if not path.is_file():
            fail(f"missing optimized mobile product hero: {path.relative_to(ROOT)}", errors)
        else:
            expected[filename] = hashlib.sha256(path.read_bytes()).hexdigest()[:12]

    for language in ("en", "hi", "bn"):
        page = ROOT / language / "products.html"
        if not page.is_file():
            continue
        raw = page.read_text(encoding="utf-8", errors="ignore")
        for filename, version in expected.items():
            if f"{filename}?v={version}" not in raw:
                fail(f"{page.relative_to(ROOT)}: stale or missing content hash for {filename}", errors)
        picture = re.search(
            r'<picture\b(?=[^>]*\bclass=["\'][^"\']*\bproducts-hero-picture\b[^"\']*["\'])'
            r'[^>]*>([\s\S]*?)</picture\s*>',
            raw, flags=re.I | re.S
        )
        if not picture:
            fail(f"{page.relative_to(ROOT)}: missing responsive product hero picture", errors)
            continue
        markup = picture.group(1)
        avif = re.search(
            r'<source\b(?=[^>]*\bmedia=["\']\(max-width:\s*768px\)["\'])'
            r'(?=[^>]*\bsrcset=["\'][^"\']*product-hero-mobile-crop\.avif\?v=[0-9a-f]{12}["\'])'
            r'(?=[^>]*\btype=["\']image/avif["\'])[^>]*>',
            markup, flags=re.I | re.S
        )
        webp = re.search(
            r'<source\b(?=[^>]*\bmedia=["\']\(max-width:\s*768px\)["\'])'
            r'(?=[^>]*\bsrcset=["\'][^"\']*product-hero-mobile-crop\.webp\?v=[0-9a-f]{12}["\'])'
            r'(?=[^>]*\btype=["\']image/webp["\'])[^>]*>',
            markup, flags=re.I | re.S
        )
        if not avif or not webp:
            fail(f"{page.relative_to(ROOT)}: AVIF source and cropped WebP fallback are required", errors)
        elif markup.find(avif.group(0)) > markup.find(webp.group(0)):
            fail(f"{page.relative_to(ROOT)}: AVIF source must precede WebP fallback", errors)


def main() -> int:
    errors: list[str] = []
    check_asset_sizes(errors)
    check_public_asset_limits(errors)
    check_cache_versions(errors)
    check_script_loading(errors)
    check_responsive_mobile_hero_assets(errors)
    check_listing_hydration_waits_for_lcp(errors)
    check_listing_critical_image_loading(errors)
    check_homepage_featured_image_loading(errors)
    check_mobile_listing_hero_assets(errors)
    if errors:
        for error in errors:
            print(f"[FAIL] {error}")
        print(f"Performance guard failed: {len(errors)} issue(s).", file=sys.stderr)
        return 1

    print(
        f"Performance guard passed: {len(BASELINES)} asset budgets, "
        "25 MiB public-asset limits, JS/CSS cache hashes, script-loading contracts, "
        "responsive mobile hero assets/preloads, LCP-gated hydration, and initial listing-image priorities checked."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
