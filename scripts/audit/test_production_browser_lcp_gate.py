#!/usr/bin/env python3
"""Tests for production browser LCP route classification and element validation."""

from __future__ import annotations

import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GATE_PATH = ROOT / "scripts" / "regression" / "production-browser-lcp-gate.py"
SPEC = importlib.util.spec_from_file_location("production_browser_lcp_gate", GATE_PATH)
if SPEC is None or SPEC.loader is None:
    raise RuntimeError(f"Could not load production LCP gate from {GATE_PATH}")
GATE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(GATE)

classify = GATE.classify
expected_lcp_element = GATE.expected_lcp_element


class ProductionBrowserLCPRouteTests(unittest.TestCase):
    def test_classifies_core_and_priority_entity_routes(self) -> None:
        cases = {
            "/": "Homepage",
            "/index.html": "Homepage",
            "/en/products": "Product listing",
            "/en/products.html": "Product listing",
            "/en/products/10-x-15-nut": "Product detail",
            "/en/products/885425092829-set-of-3-cp-pr-crb-190-dia": "Product detail",
            "/bn/products/885425092829-set-of-3-cp-pr-crb-190-dia.html": "Product detail",
            "/en/categories/filters": "Category page",
            "/bn/categories/suspension-steering.html": "Category page",
            "/en/brands/tvs-girling": "Brand page",
            "/hi/brands/tata-genuine-parts.html": "Brand page",
            "/en/vehicles/tata-signa": "Vehicle page",
            "/bn/vehicles/tata-lpt.html": "Vehicle page",
        }
        for path, expected in cases.items():
            with self.subTest(path=path):
                self.assertEqual(classify(path), expected)

    def test_unrelated_and_parameter_routes_are_not_misclassified(self) -> None:
        for path in ("/en/account", "/en/search?q=filters", "/en/categories"):
            with self.subTest(path=path):
                self.assertIsNone(classify(path))

    def test_core_template_lcp_elements_remain_specific(self) -> None:
        self.assertTrue(expected_lcp_element(
            "Homepage",
            {"tagName": "IMG", "className": "home-hero-image"},
        ))
        self.assertFalse(expected_lcp_element(
            "Homepage",
            {"tagName": "DIV", "className": "home-hero-image"},
        ))
        self.assertTrue(expected_lcp_element(
            "Product listing",
            {"tagName": "IMG", "className": "products-hero-media"},
        ))
        self.assertTrue(expected_lcp_element(
            "Product detail",
            {"tagName": "IMG", "id": "pdpMainImage"},
        ))

    def test_entity_template_lcp_can_be_image_or_visible_text_block(self) -> None:
        visible_image = {
            "tagName": "IMG",
            "className": "brand-logo",
            "rect": {"width": 320, "height": 180},
        }
        visible_heading = {
            "tagName": "H1",
            "className": "entity-title",
            "rect": {"width": 300, "height": 64},
        }
        zero_size = {
            "tagName": "DIV",
            "className": "hidden",
            "rect": {"width": 0, "height": 0},
        }
        for route in ("Category page", "Brand page", "Vehicle page"):
            with self.subTest(route=route):
                self.assertTrue(expected_lcp_element(route, visible_image))
                self.assertTrue(expected_lcp_element(route, visible_heading))
                self.assertFalse(expected_lcp_element(route, zero_size))


if __name__ == "__main__":
    unittest.main(verbosity=2)
