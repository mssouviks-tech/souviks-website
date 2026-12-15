#!/usr/bin/env python3
"""Validate the generated Tata Genuine DEF product page against source evidence."""
from __future__ import annotations

import json
import sys
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))
from application_display import public_applications

PRODUCT_ID = "SVKS000981"
PART_NUMBER = "886399000003"
SLUG = "tata-genuine-parts-886399000003-tata-genuine-def-20l-bucket"


class ProductPageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.metadata: dict[str, str] = {}
        self.title_parts: list[str] = []
        self.h1_parts: list[str] = []
        self.jsonld_scripts: list[str] = []
        self.rows: list[tuple[str, str]] = []
        self.current_script: list[str] | None = None
        self.in_title = False
        self.in_h1 = False
        self.in_row = False
        self.in_strong = False
        self.in_span = False
        self.row_label: list[str] = []
        self.row_value: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = {key.casefold(): value or "" for key, value in attrs}
        if tag == "meta":
            key = attributes.get("name") or attributes.get("property")
            if key:
                self.metadata[key.casefold()] = attributes.get("content", "")
        elif tag == "script" and attributes.get("type", "").casefold() == "application/ld+json":
            self.current_script = []
        elif tag == "title":
            self.in_title = True
        elif tag == "h1" and not self.h1_parts:
            self.in_h1 = True
        elif tag == "div" and "pdp-row" in attributes.get("class", "").split():
            self.in_row = True
            self.row_label = []
            self.row_value = []
        elif self.in_row and tag == "strong":
            self.in_strong = True
        elif self.in_row and tag == "span":
            self.in_span = True

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.in_h1:
            self.h1_parts.append(data)
        if self.current_script is not None:
            self.current_script.append(data)
        if self.in_row and self.in_strong:
            self.row_label.append(data)
        if self.in_row and self.in_span:
            self.row_value.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag == "h1":
            self.in_h1 = False
        elif tag == "strong":
            self.in_strong = False
        elif tag == "span":
            self.in_span = False
        elif tag == "div" and self.in_row:
            self.rows.append(("".join(self.row_label).strip(), "".join(self.row_value).strip()))
            self.in_row = False
        elif tag == "script" and self.current_script is not None:
            self.jsonld_scripts.append("".join(self.current_script))
            self.current_script = None

    @property
    def title(self) -> str:
        return "".join(self.title_parts).strip()

    @property
    def h1(self) -> str:
        return "".join(self.h1_parts).strip()

    def row(self, label: str) -> str:
        for key, value in self.rows:
            if key.casefold() == label.casefold():
                return value
        return ""


def find_product(value):
    if isinstance(value, dict):
        product_type = value.get("@type")
        if product_type == "Product" or (
            isinstance(product_type, list) and "Product" in product_type
        ):
            return value
        for child in value.values():
            found = find_product(child)
            if found:
                return found
    elif isinstance(value, list):
        for child in value:
            found = find_product(child)
            if found:
                return found
    return None


class DefProductPageTests(unittest.TestCase):
    def test_source_record_no_longer_claims_universal_fitment(self) -> None:
        catalogue = json.loads(
            (ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8")
        )
        records = [item for item in catalogue if item.get("id") == PRODUCT_ID]
        self.assertEqual(len(records), 1)
        product = records[0]
        self.assertEqual(product.get("part_number"), PART_NUMBER)
        self.assertEqual(product.get("vehicles"), [])
        self.assertIn("Selective Catalytic Reduction (SCR)", product.get("description", ""))
        self.assertIn("Diesel Exhaust Fluid (DEF)", product.get("description", ""))
        self.assertNotIn("lubrication", product.get("description", "").casefold())
        self.assertTrue(
            any("fitment qualification" in item.casefold() for item in product.get("applications", []))
        )

    def test_internal_fitment_qualification_is_not_exposed_as_a_public_application(self) -> None:
        catalogue = json.loads(
            (ROOT / "assets" / "data" / "catalogue-index.json").read_text(encoding="utf-8")
        )
        product = next(item for item in catalogue if item.get("id") == PRODUCT_ID)
        self.assertEqual(
            public_applications(product.get("applications", [])),
            [
                "Diesel Exhaust Fluid (DEF)",
                "Selective Catalytic Reduction (SCR) exhaust-aftertreatment system",
            ],
        )

    def test_generated_english_page_uses_correct_def_application_and_no_universal_fitment(self) -> None:
        page_path = ROOT / "en" / "products" / f"{SLUG}.html"
        parser = ProductPageParser()
        parser.feed(page_path.read_text(encoding="utf-8"))

        self.assertIn("DEF 20L Bucket", parser.title)
        self.assertIn(PART_NUMBER, parser.title)
        self.assertEqual(parser.h1, "Tata Genuine DEF 20L bucket")

        description = parser.metadata.get("description", "")
        self.assertGreaterEqual(len(description), 70)
        self.assertLessEqual(len(description), 158)
        self.assertNotIn("Universal", description)
        self.assertNotIn("lubrication", description.casefold())

        applications = parser.row("Applications")
        compatible_vehicles = parser.row("Compatible Vehicles")
        self.assertIn("Diesel Exhaust Fluid (DEF)", applications)
        self.assertIn("Selective Catalytic Reduction (SCR)", applications)
        self.assertNotIn("Universal", compatible_vehicles)
        self.assertTrue(
            compatible_vehicles
            in {"Confirm vehicle application", "Vehicle application to be confirmed"}
            or "confirm vehicle application" in compatible_vehicles.casefold()
        )

        product = None
        for raw in parser.jsonld_scripts:
            product = find_product(json.loads(raw))
            if product:
                break
        self.assertIsNotNone(product)
        self.assertEqual(product.get("sku"), PRODUCT_ID)
        self.assertEqual(product.get("mpn"), PART_NUMBER)
        self.assertEqual(product.get("name"), "Tata Genuine DEF 20L bucket")
        schema_description = product.get("description", "")
        self.assertIn("Diesel Exhaust Fluid (DEF)", schema_description)
        self.assertIn("Selective Catalytic Reduction (SCR)", schema_description)
        self.assertNotIn("lubrication", schema_description.casefold())


if __name__ == "__main__":
    unittest.main(verbosity=2)
