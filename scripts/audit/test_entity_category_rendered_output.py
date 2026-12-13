#!/usr/bin/env python3
"""Verify generated HTML for the five approved English category SEO titles."""
from __future__ import annotations

import json
import unittest
from html.parser import HTMLParser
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


class CategoryPageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.metadata: dict[str, str] = {}
        self.links: list[tuple[str, str]] = []
        self.title_parts: list[str] = []
        self.h1_parts: list[str] = []
        self.in_title = False
        self.in_h1 = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = {key.casefold(): value or "" for key, value in attrs}
        if tag == "meta":
            key = attributes.get("property") or attributes.get("name")
            if key:
                self.metadata[key.casefold()] = attributes.get("content", "")
        elif tag == "link":
            self.links.append((attributes.get("rel", "").casefold(), attributes.get("href", "")))
        elif tag == "title":
            self.in_title = True
        elif tag == "h1" and not self.h1_parts:
            self.in_h1 = True

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.in_h1:
            self.h1_parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag == "h1":
            self.in_h1 = False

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

    def test_approved_titles_reach_generated_document_and_social_metadata(self) -> None:
        for slug, expected in APPROVED.items():
            with self.subTest(category=slug):
                record = self.categories[slug]
                seo = record.get("seo", {})
                self.assertTrue(seo.get("apply_title_to_page"))
                self.assertEqual(seo.get("title"), expected["title"])
                self.assertFalse(seo.get("apply_h1_to_page", False))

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
                self.assertEqual(parser.h1, expected["h1"])
                self.assertEqual(
                    parser.canonical,
                    f"https://www.souviks.co.in/en/categories/{slug}",
                )
                robots = parser.metadata.get("robots", "").casefold()
                self.assertIn("index", robots)
                self.assertNotIn("noindex", robots)


if __name__ == "__main__":
    unittest.main(verbosity=2)
