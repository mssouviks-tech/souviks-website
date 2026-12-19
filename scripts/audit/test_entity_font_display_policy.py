#!/usr/bin/env python3
"""Protect entity-page typography from late Google Fonts swaps."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path

GENERATED_OUTPUT = "--generated-output" in sys.argv
if GENERATED_OUTPUT:
    sys.argv.remove("--generated-output")

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import stabilize_entity_font_display  # noqa: E402


class EntityFontDisplayPolicyTests(unittest.TestCase):
    def test_google_fonts_links_use_optional_without_touching_other_stylesheets(self) -> None:
        source = (
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?'
            'family=Inter:wght@400;700&amp;family=Poppins:wght@600;700&amp;display=swap" '
            'media="print" onload="this.media=\\'all\\'">'
            '<link rel="stylesheet" href="/assets/css/site-base.css?v=1&amp;display=swap">'
            '<noscript><link href="https://fonts.googleapis.com/css2?family=Inter&amp;display=swap" '
            'rel="stylesheet"></noscript>'
        )

        updated = stabilize_entity_font_display(source)

        self.assertEqual(updated.count("display=optional"), 2)
        self.assertNotIn("fonts.googleapis.com/css2?family=Inter&amp;display=swap", updated)
        self.assertIn('/assets/css/site-base.css?v=1&amp;display=swap', updated)
        self.assertIn('media="print"', updated)
        self.assertIn("onload=", updated)

    def test_policy_is_idempotent(self) -> None:
        source = (
            '<link href="https://fonts.googleapis.com/css2?family=Inter&amp;display=swap">'
        )
        once = stabilize_entity_font_display(source)
        self.assertEqual(stabilize_entity_font_display(once), once)

    @unittest.skipUnless(GENERATED_OUTPUT, "requires the catalogue generator to have run first")
    def test_all_generated_entity_pages_use_optional_google_fonts(self) -> None:
        checked = 0
        missing: list[str] = []
        for language in ("en", "hi", "bn"):
            for kind in ("brands", "categories", "vehicles"):
                directory = ROOT / language / kind
                if not directory.is_dir():
                    continue
                for path in directory.glob("*.html"):
                    page = path.read_text(encoding="utf-8")
                    font_links = [
                        tag for tag in page.split("<link")
                        if "fonts.googleapis.com/css2?" in tag
                    ]
                    if not font_links:
                        continue
                    checked += 1
                    if any(
                        "display=swap" in tag and "display=optional" not in tag
                        for tag in font_links
                    ):
                        missing.append(str(path.relative_to(ROOT)))
        self.assertGreater(checked, 0, "No generated entity pages with Google Fonts were checked.")
        self.assertEqual(missing, [], "Entity pages still permit a late font swap: " + ", ".join(missing))


if __name__ == "__main__":
    unittest.main()
