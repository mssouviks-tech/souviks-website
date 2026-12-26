#!/usr/bin/env python3
"""Ensure public contact NAP and hours stay aligned with homepage LocalBusiness JSON-LD."""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
JSONLD_RE = re.compile(
    r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
    re.I | re.S,
)

EXPECTED_STREET = "CN-119(2), Souviks Building, Beside NH-2, Andal More"
EXPECTED_LOCALITY = "Andal"
EXPECTED_REGION = "West Bengal"
EXPECTED_POSTCODE = "713321"
EXPECTED_COUNTRY = "IN"
EXPECTED_EMAIL = "info@souviks.co.in"
EXPECTED_PHONES = {"+919434331896", "+917908215701"}
EXPECTED_HOURS = {"07:00 AM – 07:30 PM"}
EXPECTED_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def clean(value: object) -> str:
    return re.sub(r"\s+", " ", html.unescape(str(value or ""))).strip()


def schema_nodes(homepage_path: Path = ROOT / "index.html") -> list[dict]:
    homepage = homepage_path.read_text(encoding="utf-8")
    nodes: list[dict] = []
    for raw in JSONLD_RE.findall(homepage):
        try:
            parsed = json.loads(raw.strip())
        except json.JSONDecodeError as exc:
            raise AssertionError(f"Homepage contains invalid JSON-LD: {exc}") from exc
        graph = parsed.get("@graph", []) if isinstance(parsed, dict) else []
        candidates = graph if isinstance(graph, list) else []
        if not candidates and isinstance(parsed, dict):
            candidates = [parsed]
        nodes.extend(node for node in candidates if isinstance(node, dict))
    return nodes


def main() -> None:
    nodes = schema_nodes()
    businesses = []
    for node in nodes:
        raw_type = node.get("@type")
        types = set(raw_type) if isinstance(raw_type, list) else {raw_type}
        if "LocalBusiness" in types:
            businesses.append(node)

    assert len(businesses) == 1, (
        "Expected exactly one homepage LocalBusiness node; "
        f"found {len(businesses)}."
    )
    business = businesses[0]
    address = business.get("address")
    assert isinstance(address, dict), "LocalBusiness.address must be a PostalAddress."
    assert clean(address.get("streetAddress")) == EXPECTED_STREET
    assert clean(address.get("addressLocality")) == EXPECTED_LOCALITY
    assert clean(address.get("addressRegion")) == EXPECTED_REGION
    assert clean(address.get("postalCode")) == EXPECTED_POSTCODE
    assert clean(address.get("addressCountry")) == EXPECTED_COUNTRY

    assert clean(business.get("email")) == EXPECTED_EMAIL
    phone_values = business.get("telephone")
    if isinstance(phone_values, str):
        phone_values = [phone_values]
    normalized_schema_phones = {
        re.sub(r"[^+0-9]", "", str(value)) for value in (phone_values or [])
    }
    assert EXPECTED_PHONES.issubset(normalized_schema_phones), (
        f"LocalBusiness telephone values are incomplete: {normalized_schema_phones}"
    )

    hours = business.get("openingHoursSpecification")
    assert isinstance(hours, list) and len(hours) == 1
    specification = hours[0]
    assert clean(specification.get("opens")) == "07:00"
    assert clean(specification.get("closes")) == "19:30"
    assert specification.get("dayOfWeek") == EXPECTED_DAYS

    for language in ("en", "hi", "bn"):
        localized_nodes = schema_nodes(ROOT / language / "index.html")
        localized_businesses = []
        for node in localized_nodes:
            raw_type = node.get("@type")
            types = set(raw_type) if isinstance(raw_type, list) else {raw_type}
            if "LocalBusiness" in types:
                localized_businesses.append(node)
        assert len(localized_businesses) == 1, f"{language}/index.html must contain one LocalBusiness node."
        localized_hours = localized_businesses[0].get("openingHoursSpecification")
        assert isinstance(localized_hours, list) and len(localized_hours) == 1
        assert clean(localized_hours[0].get("opens")) == "07:00"
        assert clean(localized_hours[0].get("closes")) == "19:30"
        assert localized_hours[0].get("dayOfWeek") == EXPECTED_DAYS

    expected_visible_address = (
        "CN-119(2), Souviks Building, Beside NH-2, Andal More, "
        "Andal, West Bengal 713321, India"
    )
    for language in ("en", "hi", "bn"):
        page_path = ROOT / language / "contact.html"
        page = page_path.read_text(encoding="utf-8")
        visible = clean(re.sub(r"<[^>]+>", " ", page))
        assert expected_visible_address in visible, (
            f"{language}/contact.html does not show the approved public address."
        )
        assert f"mailto:{EXPECTED_EMAIL}" in page, (
            f"{language}/contact.html is missing the public contact email."
        )
        normalized_page_phones = {
            re.sub(r"[^+0-9]", "", href)
            for href in re.findall(r"""href=["']tel:([^"']+)["']""", page, re.I)
        }
        assert EXPECTED_PHONES.issubset(normalized_page_phones), (
            f"{language}/contact.html is missing a public contact phone: "
            f"{normalized_page_phones}"
        )
        for visible_hours in EXPECTED_HOURS:
            assert visible_hours in visible, (
                f"{language}/contact.html is missing business hours {visible_hours!r}."
            )
        assert "08:00 AM – 07:00 PM" not in visible
        assert "08:30 AM – 07:00 PM" not in visible
        assert "google.com/maps/embed" in page, (
            f"{language}/contact.html is missing the existing location map."
        )

    print(
        "LocalBusiness NAP contract passed: homepage structured data, "
        "three localized contact pages, public phones/email, map and opening hours."
    )


if __name__ == "__main__":
    main()
