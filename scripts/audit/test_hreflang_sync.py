#!/usr/bin/env python3
"""Tests for India-targeted hreflang synchronization."""

from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from sync_hreflang import (  # noqa: E402
    iter_localized_html,
    sync_hreflang,
    update_hreflang_codes,
)


class HreflangSynchronizationTests(unittest.TestCase):
    def test_language_codes_become_india_region_codes_without_changing_urls(self) -> None:
        raw = (
            '<link rel="alternate" hreflang="en" href="https://www.souviks.co.in/en/a">'
            '<link rel="alternate" hreflang="bn" href="https://www.souviks.co.in/bn/a">'
            '<link rel="alternate" hreflang="hi" href="https://www.souviks.co.in/hi/a">'
            '<link rel="alternate" hreflang="x-default" href="https://www.souviks.co.in/en/a">'
        )
        updated, count = update_hreflang_codes(raw)
        self.assertEqual(count, 3)
        self.assertIn('hreflang="en-IN" href="https://www.souviks.co.in/en/a"', updated)
        self.assertIn('hreflang="bn-IN" href="https://www.souviks.co.in/bn/a"', updated)
        self.assertIn('hreflang="hi-IN" href="https://www.souviks.co.in/hi/a"', updated)
        self.assertIn('hreflang="x-default" href="https://www.souviks.co.in/en/a"', updated)

    def test_only_alternate_links_are_rewritten(self) -> None:
        raw = (
            '<link rel="canonical" hreflang="en" href="https://www.souviks.co.in/en/a">'
            '<link rel="stylesheet" hreflang="bn" href="/assets/site.css">'
            '<link rel="stylesheet" hreflang="hi" href="/assets/locale.css">'
        )
        updated, count = update_hreflang_codes(raw)
        self.assertEqual(count, 0)
        self.assertEqual(updated, raw)

    def test_region_codes_are_idempotent(self) -> None:
        raw = (
            '<link rel="alternate" hreflang="en-IN" href="https://www.souviks.co.in/en/a">'
            '<link rel="alternate" hreflang="bn-IN" href="https://www.souviks.co.in/bn/a">'
            '<link rel="alternate" hreflang="hi-IN" href="https://www.souviks.co.in/hi/a">'
        )
        updated, count = update_hreflang_codes(raw)
        self.assertEqual(count, 0)
        self.assertEqual(updated, raw)

    def test_link_attributes_and_quote_style_are_preserved(self) -> None:
        raw = "<link href='https://www.souviks.co.in/en/a' hreflang='en' rel='alternate'>"
        updated, count = update_hreflang_codes(raw)
        self.assertEqual(count, 1)
        self.assertEqual(
            updated,
            "<link href='https://www.souviks.co.in/en/a' hreflang='en-IN' rel='alternate'>",
        )

    def test_all_four_homepage_files_are_included_and_updated(self) -> None:
        alternate_markup = (
            '<link rel="alternate" hreflang="en" href="https://www.souviks.co.in/">'
            '<link rel="alternate" hreflang="bn" href="https://www.souviks.co.in/bn/">'
            '<link rel="alternate" hreflang="hi" href="https://www.souviks.co.in/hi/">'
            '<link rel="alternate" hreflang="x-default" href="https://www.souviks.co.in/">'
        )
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            homepage_paths = [
                root / "index.html",
                root / "en" / "index.html",
                root / "bn" / "index.html",
                root / "hi" / "index.html",
            ]
            for path in homepage_paths:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(alternate_markup, encoding="utf-8")

            discovered = set(iter_localized_html(root))
            self.assertEqual(discovered, set(homepage_paths))

            changed_pages, changed_tags = sync_hreflang(root)
            self.assertEqual(changed_pages, 4)
            self.assertEqual(changed_tags, 12)

            for path in homepage_paths:
                updated = path.read_text(encoding="utf-8")
                self.assertIn('hreflang="en-IN" href="https://www.souviks.co.in/"', updated)
                self.assertIn('hreflang="bn-IN" href="https://www.souviks.co.in/bn/"', updated)
                self.assertIn('hreflang="hi-IN" href="https://www.souviks.co.in/hi/"', updated)
                self.assertIn('hreflang="x-default" href="https://www.souviks.co.in/"', updated)


if __name__ == "__main__":
    unittest.main()
