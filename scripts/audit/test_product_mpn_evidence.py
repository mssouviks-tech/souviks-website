#!/usr/bin/env python3
"""Regression tests for the source-backed manufacturer MPN overlay."""

from __future__ import annotations

import copy
import json
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from apply_product_mpn_evidence import (  # noqa: E402
    COMPOSITES,
    STANDARD_HEX,
    apply_to_catalogue,
    validate_manifest,
)

CATALOGUE_PATH = ROOT / "assets/data/catalogue-index.json"
PRODUCTS_PATH = ROOT / "assets/data/products.json"
MANIFEST_PATH = ROOT / "assets/data/product-mpn-evidence-2026-12-21.json"
FLEETGUARD_GST_PATH = ROOT / "assets/data/fleetguard-accountant-approved-gst-2026-12-21.json"


def _load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def _active_products(catalogue: list[dict]) -> list[dict]:
    return [product for product in catalogue if product.get("active") is not False]


def _missing_identifier_count(catalogue: list[dict]) -> int:
    return sum(
        1
        for product in _active_products(catalogue)
        if not str(
            product.get("part_number")
            or product.get("partNumber")
            or product.get("manufacturer_part_number")
            or ""
        ).strip()
    )


def _product_jsonld(page: str) -> list[dict]:
    nodes: list[dict] = []
    pattern = re.compile(
        r'<script\b(?=[^>]*\btype=["\']application/ld\+json["\'])[^>]*>(.*?)</script\s*>',
        flags=re.I | re.S,
    )
    for raw in pattern.findall(page):
        try:
            parsed = json.loads(raw.strip())
        except json.JSONDecodeError:
            continue
        candidates = parsed if isinstance(parsed, list) else [parsed]
        for candidate in candidates:
            if not isinstance(candidate, dict):
                continue
            node_type = candidate.get("@type")
            types = node_type if isinstance(node_type, list) else [node_type]
            if "Product" in types:
                nodes.append(candidate)
            graph = candidate.get("@graph")
            if isinstance(graph, list):
                for node in graph:
                    if isinstance(node, dict):
                        node_type = node.get("@type")
                        types = node_type if isinstance(node_type, list) else [node_type]
                        if "Product" in types:
                            nodes.append(node)
    return nodes


class ProductMpnEvidenceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.catalogue = _load_json(CATALOGUE_PATH)
        cls.manifest = _load_json(MANIFEST_PATH)
        cls.records = validate_manifest(cls.manifest)
        cls.by_id = {row["id"]: row for row in cls.catalogue}
        cls.records_by_id = {row["product_id"]: row for row in cls.records}

    def test_manifest_scope_and_identity_are_exact(self) -> None:
        self.assertEqual(self.manifest["reviewed_on"], "2026-12-21")
        self.assertEqual(self.manifest["record_count"], 21)
        self.assertEqual(len(self.records_by_id), 21)
        self.assertEqual(len(self.records), 21)
        self.assertEqual(len(set(self.records_by_id)), 21)
        self.assertEqual(
            set(self.records_by_id),
            {"SVKS000558", "SVKS000067", "SVKS000069",
             "SVKS000811", "SVKS000812", "SVKS000813"}
            | set(STANDARD_HEX),
        )

    def test_catalogue_overlay_is_idempotent_and_reduces_only_18_blank_identifiers(self) -> None:
        products = copy.deepcopy(self.catalogue)
        baseline = copy.deepcopy(products)
        for approval in self.records:
            product = next(row for row in baseline if row.get("id") == approval["product_id"])
            product.pop("manufacturer_part_number", None)
            product.pop("manufacturer_part_numbers", None)
            product.pop("manufacturer_part_number_is_composite", None)
            product.pop("suppress_public_part_number", None)
        before = _missing_identifier_count(baseline)
        active_before = len(_active_products(baseline))
        self.assertEqual(active_before, 2280)
        self.assertEqual(before, 168)

        applied = apply_to_catalogue(products, self.manifest)
        self.assertEqual(applied, 21)
        self.assertEqual(_missing_identifier_count(products), 150)

        # The three bolt-and-nut sets already have assembly references in
        # part_number. Only the 18 formerly blank products reduce the gap.
        part_number_records = [
            row for row in self.records
            if row["source_type"] != "uploaded_sfl_catalogue_bolt_nut_pair"
        ]
        self.assertEqual(len(part_number_records), 18)

        second_pass = apply_to_catalogue(products, self.manifest)
        self.assertEqual(second_pass, 21)
        self.assertEqual(_missing_identifier_count(products), 150)

    def test_standard_hex_bolts_follow_owner_grade_priority_and_head_spec(self) -> None:
        for product_id, expected in STANDARD_HEX.items():
            product = self.by_id[product_id]
            approval = self.records_by_id[product_id]
            self.assertEqual(product.get("brand_id"), "tvs-girling")
            self.assertEqual(product.get("active"), True)
            self.assertEqual(product.get("product_name"), expected[0])
            self.assertEqual(product.get("part_number"), "")
            self.assertEqual(approval.get("part_number"), expected[1])
            self.assertEqual(approval.get("property_class"), "8.8")
            self.assertEqual(approval.get("head_style"), "hexagonal A/F")
            self.assertEqual(approval.get("af_variant"), expected[6])
            self.assertEqual(approval.get("across_flats_mm"), expected[5])
            self.assertEqual(
                approval.get("standard"),
                "SFL standard hexagonal head bolt - 21",
            )
            actual = {
                item.get("name"): item.get("value_mm")
                for item in product.get("dimension_specs_mm") or []
            }
            self.assertEqual(actual.get("Nominal thread diameter"), expected[2])
            self.assertEqual(actual.get("Thread pitch"), expected[3])
            self.assertEqual(actual.get("Nominal bolt length"), expected[4])

    def test_composite_wheel_kit_mpns_preserve_the_assembly_reference(self) -> None:
        for product_id, expected in COMPOSITES.items():
            product = self.by_id[product_id]
            approval = self.records_by_id[product_id]
            mpn = f'{expected["bolt"]} + {expected["nut"]}'
            self.assertEqual(product.get("part_number"), expected["assembly"])
            self.assertEqual(approval.get("part_number"), mpn)
            self.assertEqual(approval.get("bolt_part_number"), expected["bolt"])
            self.assertEqual(approval.get("nut_part_number"), expected["nut"])
            self.assertEqual(
                approval.get("assembly_reference_part_number"),
                expected["assembly"],
            )
            self.assertEqual(
                approval.get("source_type"),
                "uploaded_sfl_catalogue_bolt_nut_pair",
            )

    def test_m13520_duplicate_is_not_assigned_to_the_generic_blank_sku(self) -> None:
        # SFL p.12 gives M13520-0200 for an M12 x 1.5 x 35 rear foundation
        # bolt. Current main already carries that code on SVKS000816, so do
        # not duplicate it onto the generic blank SVKS000026.
        generic = self.by_id["SVKS000026"]
        identified = self.by_id["SVKS000816"]
        self.assertEqual(generic.get("part_number"), "")
        self.assertEqual(generic.get("manufacturer_part_number"), "")
        self.assertEqual(identified.get("part_number"), "M13520-0200")
        self.assertNotIn("SVKS000026", self.records_by_id)

    def test_unresolved_fastener_candidates_remain_unassigned(self) -> None:
        for product_id in ("SVKS000007", "SVKS000028", "SVKS000068"):
            product = self.by_id[product_id]
            self.assertEqual(product.get("part_number"), "")
            self.assertEqual(product.get("manufacturer_part_number"), "")
            self.assertNotIn(product_id, self.records_by_id)

    def test_fleetguard_additions_keep_their_existing_part_numbers(self) -> None:
        gst_approval = _load_json(FLEETGUARD_GST_PATH)
        ids = [row.get("id") for row in gst_approval["records"]]
        self.assertEqual(gst_approval["record_count"], 212)
        self.assertEqual(len(ids), 212)
        self.assertEqual(len(set(ids)), 212)
        for product_id in ids:
            product = self.by_id[product_id]
            self.assertEqual(product.get("brand_id"), "fleetguard")
            self.assertTrue(str(product.get("part_number") or "").strip(), product_id)
            self.assertNotIn(product_id, self.records_by_id)

    def test_generated_product_pages_emit_mpn_without_public_part_number_disclosure(self) -> None:
        for product_id, approval in self.records_by_id.items():
            product = self.by_id[product_id]
            mpn = approval["part_number"]
            is_composite = approval["source_type"] == "uploaded_sfl_catalogue_bolt_nut_pair"
            expected_visible_part = (
                approval["assembly_reference_part_number"]
                if is_composite
                else "Available on request"
            )
            for language in ("en", "hi", "bn"):
                page_path = ROOT / language / "products" / f"{product['slug']}.html"
                self.assertTrue(page_path.is_file(), f"Missing {language} PDP for {product_id}")
                page = page_path.read_text(encoding="utf-8")
                nodes = _product_jsonld(page)
                self.assertEqual(len(nodes), 1, f"{product_id} {language}")
                self.assertEqual(nodes[0].get("sku"), product_id)
                self.assertEqual(nodes[0].get("mpn"), mpn)

                title = re.search(r"<title[^>]*>(.*?)</title>", page, flags=re.I | re.S)
                self.assertIsNotNone(title, f"{product_id} {language}")
                self.assertNotIn(mpn, title.group(1))

                description = re.search(
                    r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)["\']',
                    page,
                    flags=re.I | re.S,
                )
                self.assertIsNotNone(description, f"{product_id} {language}")
                self.assertNotIn(mpn, description.group(1))

                if language == "en":
                    row = re.search(
                        r'<strong>\s*Part Number\s*</strong>\s*<span>(.*?)</span>',
                        page,
                        flags=re.I | re.S,
                    )
                    self.assertIsNotNone(row, product_id)
                    self.assertEqual(row.group(1).strip(), expected_visible_part, product_id)
                    self.assertNotIn(mpn, row.group(1), product_id)


if __name__ == "__main__":
    unittest.main(verbosity=2)
