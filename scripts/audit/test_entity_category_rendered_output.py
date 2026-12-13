#!/usr/bin/env python3
"""Verify generated HTML for the five approved English category SEO titles."""
from __future__ import annotations

import html
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

APPROVED = {
    "filters": {
        "title": "Commercial Vehicle Filters in India | Souviks",
        "h1": "Filters",
    },
    "brakes": {
        "title": "Truck & Bus Brake Components | Souviks",
        "h1": "Brakes",
    },
    "bearings": {
        "title": "Commercial Vehicle Bearings | Souviks",
        "h1": "Bearings",
    },
    "clutch-parts": {
        "title": "Truck Clutch Parts & Components | Souviks",
        "h1": "Clutch Parts",
    },
    "suspension-steering": {
        "title": "Truck Suspension & Steering Parts | Souviks",
        "h1": "Suspension & Steering",
    },
}


def attribute_content(source: str, attribute: str, value: str) -> str:
    pattern = (
        r"<meta\\b(?=[^>]*\\b"
        + re.escape(attribute)
        + r"=[\\"']"
        + re.escape(value)
        + r"[\\"'])[^>]*\\bcontent=[\\"']([^\\"']*)[\\"'][^>]*>"
    )
    match = re.search(pattern, source, flags=re.I)
    if match:
        return html.unescape(match.group(1).strip())
    # Support the inverse attribute order without accepting a different tag.
    pattern = (
        r"<meta\\b(?=[^>]*\\bcontent=[\\"']([^\\"']*)[\\"'])"
        r"(?=[^>]*\\b"
        + re.escape(attribute)
        + r"=[\\"']"
        + re.escape(value)
        + r"[\\"'])[^>]*>"
    )
    match = re.search(pattern, source, flags=re.I)
    return html.unescape(match.group(1).strip()) if match else ""


def link_href(source: str, relation: str) -> str:
    for tag in re.findall(r"<link\\b[^>]*>", source, flags=re.I):
        rel = re.search(r"\\brel=[\\"']([^\\"']+)[\\"']", tag, flags=re.I)
        href = re.search(r"\\bhref=[\\"']([^\\"']+)[\\"']", tag, flags=re.I)
        if rel and href and relation in rel.group(1).casefold().split():
            return html.unescape(href.group(1).strip())
    return ""


class GeneratedCategoryTitleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        categories = json.loads(
            (ROOT / "assets" / "data" / "categories.json").read_text(encoding="utf-8")
        )
        cls.categories = {item.get("id"): item for item in categories}

    def test_approved_titles_reach_generated_document_and_social_metadata(self) -> None:
        for slug, expected in APPROVED.items():
            with self.subTest(category=slug):
                record = self.categories[slug]
                seo = record.get("seo", {})
                self.assertTrue(seo.get("apply_title_to_page"))
                self.assertEqual(seo.get("title"), expected["title"])
                self.assertFalse(seo.get("apply_h1_to_page", False))

                page_path = ROOT / "en" / "categories" / f"{slug}.html"
                page = page_path.read_text(encoding="utf-8")

                title = re.search(r"<title\\b[^>]*>([\\s\\S]*?)</title>", page, flags=re.I)
                self.assertIsNotNone(title, f"{page_path}: missing title")
                self.assertEqual(html.unescape(title.group(1)).strip(), expected["title"])
                self.assertEqual(
                    attribute_content(page, "property", "og:title"), expected["title"]
                )
                self.assertEqual(
                    attribute_content(page, "name", "twitter:title"), expected["title"]
                )

                h1 = re.search(
                    r'<div class="category-info">\\s*<h1>([\\s\\S]*?)</h1>',
                    page,
                    flags=re.I,
                )
                self.assertIsNotNone(h1, f"{page_path}: missing category H1")
                self.assertEqual(html.unescape(h1.group(1)).strip(), expected["h1"])

                self.assertEqual(
                    link_href(page, "canonical"),
                    f"https://www.souviks.co.in/en/categories/{slug}",
                )
                robots = attribute_content(page, "name", "robots")
                self.assertIn("index", robots)
                self.assertNotIn("noindex", robots)


if __name__ == "__main__":
    unittest.main(verbosity=2)
