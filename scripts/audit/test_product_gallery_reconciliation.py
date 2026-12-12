#!/usr/bin/env python3
"""Regression tests for curated and fallback product-gallery selection."""
from __future__ import annotations

import tempfile
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from build import select_product_gallery_filenames  # noqa: E402


class ProductGalleryReconciliationTests(unittest.TestCase):
    def test_curated_gallery_is_deduplicated_without_legacy_image_contamination(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary)
            files = {
                "1.svg": b"<svg>front view</svg>",
                "2.svg": b"<svg>front view</svg>",  # byte-identical duplicate
                "3.svg": b"<svg>side view</svg>",
                "4.svg": b"<svg>rear view</svg>",
                "1.webp": b"stale legacy primary image",
                "2.webp": b"stale legacy secondary image",
            }
            paths = {}
            for name, content in files.items():
                path = folder / name
                path.write_bytes(content)
                paths[name] = path

            selected = select_product_gallery_filenames(
                current_gallery=["1.svg", "2.svg", "3.svg", "4.svg"],
                image="1.webp",
                primary_image="1.webp",
                files_by_name=paths,
                ordered_files=[paths[name] for name in files],
            )

            self.assertEqual(["1.svg", "3.svg", "4.svg"], selected)
            self.assertFalse(any(name.endswith(".webp") for name in selected))

    def test_curated_gallery_preserves_order_and_caps_at_four_views(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary)
            paths = {}
            for name in ("1.svg", "2.svg", "3.svg", "4.svg", "5.svg", "1.webp"):
                path = folder / name
                path.write_bytes(name.encode("utf-8"))
                paths[name] = path

            selected = select_product_gallery_filenames(
                current_gallery=["3.svg", "1.svg", "5.svg", "2.svg", "4.svg"],
                image="1.webp",
                primary_image="1.webp",
                files_by_name=paths,
                ordered_files=list(paths.values()),
            )

            self.assertEqual(["3.svg", "1.svg", "5.svg", "2.svg"], selected)
            self.assertNotIn("1.webp", selected)

    def test_missing_curated_gallery_falls_back_to_available_legacy_images(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary)
            first = folder / "1.webp"
            second = folder / "2.webp"
            first.write_bytes(b"legacy primary")
            second.write_bytes(b"legacy secondary")
            paths = {"1.webp": first, "2.webp": second}

            selected = select_product_gallery_filenames(
                current_gallery=["missing.svg"],
                image="1.webp",
                primary_image="1.webp",
                files_by_name=paths,
                ordered_files=[first, second],
            )

            self.assertEqual(["1.webp", "2.webp"], selected)


if __name__ == "__main__":
    unittest.main()
