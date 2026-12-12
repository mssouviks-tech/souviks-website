#!/usr/bin/env python3
"""Tests for India-targeted hreflang synchronization."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from sync_hreflang import update_hreflang_codes  # noqa: E402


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
            '<link rel="alternate stylesheet" hreflang="hi" href="/assets/locale.css">'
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


if __name__ == "__main__":
    unittest.main()
