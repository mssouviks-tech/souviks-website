#!/usr/bin/env python3
"""Protect entity-page typography from late Google Fonts swaps."""

from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

GENERATED_OUTPUT = "--generated-output" in sys.argv
if GENERATED_OUTPUT:
    sys.argv.remove("--generated-output")

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from enrich_entities import stabilize_entity_font_display  # noqa: E402


INTER_LATIN = (
    "https://fonts.gstatic.com/s/inter/v21/"
    "UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2"
)
POPPINS_LATIN_700 = (
    "https://fonts.gstatic.com/s/poppins/v24/"
    "pxiByp8kv8JHgFVrLCz7Z1xlFQ.woff2"
)


def sample_page() -> str:
    return (
        '<link rel="preconnect" href="https://fonts.googleapis.com">'
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?'
        'family=Inter:wght@400;700&amp;family=Poppins:wght@600;700&amp;display=swap" '
        "media=\"print\" onload=\"this.media='all'\">"
        '<link rel="stylesheet" href="/assets/css/site-base.css?v=1&amp;display=swap">'
        '<noscript><link href="https://fonts.googleapis.com/css2?family=Inter&amp;display=swap" '
        'rel="stylesheet"></noscript>'
    )


class EntityFontDisplayPolicyTests(unittest.TestCase):
    def test_english_pages_preload_critical_faces_and_prevent_late_swaps(self) -> None:
        updated = stabilize_entity_font_display(sample_page(), "en")

        font_links = [
            match.group(0)
            for match in re.finditer(r"<link\b[^>]*>", updated, flags=re.I | re.S)
            if "fonts.googleapis.com/css2?" in match.group(0)
        ]
        self.assertEqual(len(font_links), 2)
        self.assertTrue(all("display=optional" in tag for tag in font_links))
        self.assertTrue(all("display=swap" not in tag for tag in font_links))
        self.assertEqual(updated.count(f'href="{INTER_LATIN}"'), 1)
        self.assertEqual(updated.count(f'href="{POPPINS_LATIN_700}"'), 1)
        self.assertIn('as="font" type="font/woff2" crossorigin', updated)

        first_font_stylesheet = updated.index("fonts.googleapis.com/css2?")
        self.assertLess(updated.index(INTER_LATIN), first_font_stylesheet)
        self.assertLess(updated.index(POPPINS_LATIN_700), first_font_stylesheet)
        self.assertIn('/assets/css/site-base.css?v=1&amp;display=swap', updated)
        self.assertIn('media="print"', updated)
        self.assertIn("onload=", updated)

    def test_hindi_and_bengali_keep_optional_without_latin_preloads(self) -> None:
        for language in ("hi", "bn"):
            with self.subTest(language=language):
                updated = stabilize_entity_font_display(sample_page(), language)
                font_links = [
                    match.group(0)
                    for match in re.finditer(r"<link\b[^>]*>", updated, flags=re.I | re.S)
                    if "fonts.googleapis.com/css2?" in match.group(0)
                ]
                self.assertEqual(len(font_links), 2)
                self.assertTrue(all("display=optional" in tag for tag in font_links))
                self.assertTrue(all("display=swap" not in tag for tag in font_links))
                self.assertNotIn(INTER_LATIN, updated)
                self.assertNotIn(POPPINS_LATIN_700, updated)
                self.assertIn('/assets/css/site-base.css?v=1&amp;display=swap', updated)

    def test_policy_is_idempotent_for_all_supported_languages(self) -> None:
        source = sample_page()
        for language in ("en", "hi", "bn"):
            with self.subTest(language=language):
                once = stabilize_entity_font_display(source, language)
                self.assertEqual(stabilize_entity_font_display(once, language), once)

    @unittest.skipUnless(GENERATED_OUTPUT, "requires the catalogue generator to have run first")
    def test_generated_entity_pages_use_locale_appropriate_font_policy(self) -> None:
        checked: dict[str, int] = {"en": 0, "hi": 0, "bn": 0}
        violations: list[str] = []
        for language in ("en", "hi", "bn"):
            for kind in ("brands", "categories", "vehicles"):
                directory = ROOT / language / kind
                if not directory.is_dir():
                    continue
                for path in directory.glob("*.html"):
                    page = path.read_text(encoding="utf-8")
                    font_tags = [
                        match.group(0)
                        for match in re.finditer(r"<link\b[^>]*>", page, flags=re.I | re.S)
                        if "fonts.googleapis.com/css2?" in match.group(0)
                    ]
                    if not font_tags:
                        continue
                    checked[language] += 1
                    preloads = [
                        match.group(0)
                        for match in re.finditer(r"<link\b[^>]*>", page, flags=re.I | re.S)
                        if 'rel="preload"' in match.group(0)
                        and 'as="font"' in match.group(0)
                    ]
                    relative = str(path.relative_to(ROOT))
                    if language == "en":
                        if any("display=optional" not in tag for tag in font_tags):
                            violations.append(f"{relative}: English Google Fonts link is not optional.")
                        if any("display=swap" in tag for tag in font_tags):
                            violations.append(f"{relative}: late-swap policy remains on English entity page.")
                        for url in (INTER_LATIN, POPPINS_LATIN_700):
                            if not any(url in tag and "crossorigin" in tag for tag in preloads):
                                violations.append(f"{relative}: missing preload for {url.rsplit('/', 1)[-1]}.")
                    else:
                        if any("display=optional" not in tag for tag in font_tags):
                            violations.append(f"{relative}: {language} Google Fonts link is not optional.")
                        if preloads:
                            violations.append(f"{relative}: unexpected Latin font preload on {language} page.")

        self.assertTrue(all(count > 0 for count in checked.values()), f"Missing generated entity pages: {checked}")
        self.assertEqual(violations, [], "\n".join(violations))


if __name__ == "__main__":
    unittest.main()
