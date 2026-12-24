#!/usr/bin/env python3
"""Regression checks for the localized primary menu and checkout Cart action."""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from navigation import LABELS, LANGUAGES, render_header_actions, render_navigation  # noqa: E402

REQUIRED_NAV_ROUTES = {
    "home": "",
    "products": "products",
    "categories": "categories",
    "brands": "brands",
    "vehicles": "vehicles",
    "business-buyers": "business-buyers",
    "exports": "exports",
    "about": "about",
    "contact": "contact",
}


def fail(message: str) -> None:
    raise SystemExit(f"[navigation/header actions] ERROR: {message}")


def menu_routes(items):
    routes = {"home": ""}
    child_groups = {}
    for kind, key, _label, payload in items:
        if kind == "link":
            routes[key] = payload
        elif kind == "dropdown":
            for child_key, _child_label, route in payload:
                routes[child_key] = route
                child_groups[child_key] = key
        else:
            fail(f"unknown navigation item kind: {kind}")
    return routes, child_groups


def menu_signature(items):
    signature = []
    for kind, key, _label, payload in items:
        if kind == "link":
            signature.append((kind, key, payload))
        elif kind == "dropdown":
            signature.append((kind, key, tuple((child_key, route) for child_key, _child_label, route in payload)))
        else:
            fail(f"unknown navigation item kind: {kind}")
    return tuple(signature)


def main() -> int:
    redirects_path = ROOT / "_redirects"
    if not redirects_path.is_file():
        fail("Cloudflare Pages redirects file is missing")
    redirects = redirects_path.read_text(encoding="utf-8").splitlines()
    for expected_redirect in (
        "/:lang/request-quote /:lang/cart 301",
        "/:lang/request-quote.html /:lang/cart 301",
    ):
        if expected_redirect not in redirects:
            fail("legacy Request a Quote route must redirect to checkout Cart: " + expected_redirect)

    canonical_signature = menu_signature(LABELS[LANGUAGES[0]]["items"])

    for language in LANGUAGES:
        items = LABELS[language]["items"]
        if menu_signature(items) != canonical_signature:
            fail(f"{language}: localized navigation structure or route destinations differ")

        routes, child_groups = menu_routes(items)
        missing = set(REQUIRED_NAV_ROUTES) - set(routes)
        if missing:
            fail(f"{language}: required navigation routes are missing: {', '.join(sorted(missing))}")

        page = render_navigation(language, f"/{language}/products/example-product")
        header = render_header_actions(language)

        expected_top_level = len(items)
        expected_dropdowns = sum(1 for kind, *_ in items if kind == "dropdown")
        top_level_count = page.count('class="nav-menu-item')
        if top_level_count != expected_top_level:
            fail(f"{language}: menu source has {expected_top_level} items but renderer produced {top_level_count}")

        dropdown_count = page.count('class="nav-menu-item nav-dropdown')
        if dropdown_count != expected_dropdowns:
            fail(f"{language}: menu source has {expected_dropdowns} dropdowns but renderer produced {dropdown_count}")

        if page.count('class="nav-link nav-dropdown-toggle active"') != 1:
            fail(f"{language}: the Shop group is not marked active on product routes")
        if f'href="/{language}/products" class="nav-link active" aria-current="page"' in page:
            fail(f"{language}: a product detail page incorrectly marks the Products index as current")

        for kind, key, _label, _payload in items:
            if kind != "dropdown":
                continue
            menu_id = f"navDropdown-{key}"
            toggle_id = f"navDropdownToggle-{key}"
            if f'id="{menu_id}" class="nav-dropdown-menu"' not in page:
                fail(f"{language}: missing submenu {menu_id}")
            if (
                f'id="{toggle_id}" class="nav-link nav-dropdown-toggle' not in page
                or f'aria-expanded="false" aria-controls="{menu_id}"' not in page
            ):
                fail(f"{language}: missing accessible disclosure control for {menu_id}")

        for key, route in routes.items():
            href = f'/{language}/' if key == "home" else f'/{language}/{route}'
            if page.count(f'href="{href}"') != 1:
                fail(f"{language}: expected exactly one navigation destination {href}")

            current_path = f"/{language}/" if key == "home" else f"/{language}/{route}"
            rendered = render_navigation(language, current_path)
            if f'href="{href}" class="nav-link active" aria-current="page"' not in rendered:
                fail(f"{language}: route {key} does not mark its direct or child link current")
            group = child_groups.get(key)
            if group:
                if 'class="nav-menu-item nav-dropdown is-active"' not in rendered:
                    fail(f"{language}: route {key} does not activate a dropdown group")
                if f'id="navDropdownToggle-{group}" class="nav-link nav-dropdown-toggle active"' not in rendered:
                    fail(f"{language}: route {key} does not activate its {group} parent")

        for route in ("request-part", "request-quote", "cart"):
            if f'href="/{language}/{route}"' in page:
                fail(f"{language}: {route} should not add clutter to the primary navigation")

        if f'href="/{language}/cart"' not in header or "purchase-cart-count" not in header:
            fail(f"{language}: checkout Cart or its live item count is missing")
        if f'>{LABELS[language]["header_cart"]} ' not in header:
            fail(f"{language}: checkout Cart label is not localized correctly")
        if "RFQ Basket" in header or "Request a Part" in header or f'href="/{language}/request-part"' in header:
            fail(f"{language}: header still exposes a removed Request a Part or RFQ basket action")

    print("Navigation/header regression passed: menu counts and dropdowns follow the localized navigation configuration.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
