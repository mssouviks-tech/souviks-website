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



    def test_multiline_alternate_markup_is_rewritten(self) -> None:
        raw = (
            '<link\n'
            '    rel="alternate"\n'
            '    hreflang="en"\n'
            '    href="https://www.souviks.co.in/en/a">'
            '<link\n'
            '    rel="alternate"\n'
            '    hreflang="bn"\n'
            '    href="https://www.souviks.co.in/bn/a">'
            '<link\n'
            '    rel="alternate"\n'
            '    hreflang="hi"\n'
            '    href="https://www.souviks.co.in/hi/a">'
            '<link\n'
            '    rel="alternate"\n'
            '    hreflang="x-default"\n'
            '    href="https://www.souviks.co.in/en/a">'
        )
        updated, count = update_hreflang_codes(raw)
        self.assertEqual(count, 3)
        self.assertIn('hreflang="en-IN"', updated)
        self.assertIn('hreflang="bn-IN"', updated)
        self.assertIn('hreflang="hi-IN"', updated)
        self.assertIn('hreflang="x-default"', updated)

    def test_preview_commit_allowlist_covers_priority_locale_pages(self) -> None:
        workflow = (
            ROOT / ".github" / "workflows" / "seo-draft-category-preview.yml"
        ).read_text(encoding="utf-8")
        add_start = workflow.index("          git add --")
        add_end = workflow.index(
            "\n\n          if git diff --cached --quiet", add_start
        )
        staged_paths = workflow[add_start:add_end]
        required_paths = [
            "index.html",
            "en/index.html",
            "bn/index.html",
            "hi/index.html",
            *[
                f"{language}/categories/{category}.html"
                for category in ("filters", "suspension-steering")
                for language in ("en", "bn", "hi")
            ],
            *[
                f"{language}/brands/{brand}.html"
                for brand in ("tata-genuine-parts", "tvs-girling")
                for language in ("en", "bn", "hi")
            ],
            *[
                f"{language}/vehicles/{vehicle}.html"
                for vehicle in ("tata-signa", "tata-lpt", "tata-ace")
                for language in ("en", "bn", "hi")
            ],
            *[
                f"{language}/products/{product}.html"
                for product in (
                    "885425092829-set-of-3-cp-pr-crb-190-dia",
                    "885425102829-kit-clpr-plate-tata-ace-wbrg",
                )
                for language in ("en", "bn", "hi")
            ],
        ]
        for path in required_paths:
            with self.subTest(path=path):
                self.assertIn(path, staged_paths)

        trigger_start = workflow.index("    paths:")
        trigger_end = workflow.index("\n\npermissions:", trigger_start)
        trigger_paths = workflow[trigger_start:trigger_end]
        required_trigger_pathspecs = [
            "index.html",
            "en/index.html",
            "bn/index.html",
            "hi/index.html",
            "en/categories/**",
            "bn/categories/**",
            "hi/categories/**",
            "en/brands/tata-genuine-parts.html",
            "bn/brands/tata-genuine-parts.html",
            "hi/brands/tata-genuine-parts.html",
            "en/brands/tvs-girling.html",
            "bn/brands/tvs-girling.html",
            "hi/brands/tvs-girling.html",
            *[
                f"{language}/vehicles/{vehicle}.html"
                for vehicle in ("tata-signa", "tata-lpt", "tata-ace")
                for language in ("en", "bn", "hi")
            ],
            "bn/products/885425092829-set-of-3-cp-pr-crb-190-dia.html",
            "hi/products/885425092829-set-of-3-cp-pr-crb-190-dia.html",
            "bn/products/885425102829-kit-clpr-plate-tata-ace-wbrg.html",
            "hi/products/885425102829-kit-clpr-plate-tata-ace-wbrg.html",
            "scripts/audit/test_hreflang_sync.py",
        ]
        for pathspec in required_trigger_pathspecs:
            with self.subTest(trigger_pathspec=pathspec):
                self.assertIn(f'"{pathspec}"', trigger_paths)


        localized_globs = [
            ("en/*.html", "en/**/*.html"),
            ("bn/*.html", "bn/**/*.html"),
            ("hi/*.html", "hi/**/*.html"),
        ]
        for patterns in localized_globs:
            for pathspec in patterns:
                with self.subTest(stage_pathspec=pathspec):
                    self.assertIn(f"':(glob){pathspec}'", staged_paths)
                with self.subTest(trigger_glob=pathspec):
                    self.assertIn(f'"{pathspec}"', trigger_paths)

    def test_sync_covers_contact_about_and_listing_pages_in_all_locales(self) -> None:
        alternate_markup = (
            '<link rel="alternate" hreflang="en" href="https://www.souviks.co.in/en/a">'
            '<link rel="alternate" hreflang="bn" href="https://www.souviks.co.in/bn/a">'
            '<link rel="alternate" hreflang="hi" href="https://www.souviks.co.in/hi/a">'
            '<link rel="alternate" hreflang="x-default" href="https://www.souviks.co.in/en/a">'
        )
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            expected_paths = set()
            for language in ("en", "bn", "hi"):
                for page in ("contact.html", "about.html", "products.html"):
                    path = root / language / page
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_text(alternate_markup, encoding="utf-8")
                    expected_paths.add(path)

            discovered = set(iter_localized_html(root))
            self.assertEqual(discovered, expected_paths)
            changed_pages, changed_tags = sync_hreflang(root)
            self.assertEqual(changed_pages, 9)
            self.assertEqual(changed_tags, 27)
            for path in expected_paths:
                updated = path.read_text(encoding="utf-8")
                self.assertIn('hreflang="en-IN"', updated)
                self.assertIn('hreflang="bn-IN"', updated)
                self.assertIn('hreflang="hi-IN"', updated)
                self.assertIn('hreflang="x-default"', updated)


    def test_global_export_pages_keep_unqualified_english_and_india_targeted_other_locales(self) -> None:
        alternate_markup = (
            '<link rel="alternate" hreflang="en-IN" href="https://www.souviks.co.in/en/exports">'
            '<link rel="alternate" hreflang="hi-IN" href="https://www.souviks.co.in/hi/exports">'
            '<link rel="alternate" hreflang="bn-IN" href="https://www.souviks.co.in/bn/exports">'
            '<link rel="alternate" hreflang="x-default" href="https://www.souviks.co.in/en/exports">'
        )
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            export_paths = []
            for language in ("en", "hi", "bn"):
                path = root / language / "exports.html"
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(alternate_markup, encoding="utf-8")
                export_paths.append(path)

            changed_pages, changed_tags = sync_hreflang(root)
            self.assertEqual(changed_pages, 3)
            self.assertEqual(changed_tags, 3)

            for path in export_paths:
                updated = path.read_text(encoding="utf-8")
                self.assertIn(
                    'hreflang="en" href="https://www.souviks.co.in/en/exports"',
                    updated,
                )
                self.assertIn('hreflang="hi-IN"', updated)
                self.assertIn('hreflang="bn-IN"', updated)
                self.assertIn('hreflang="x-default"', updated)

    def test_global_export_pages_preserve_english_when_already_unqualified(self) -> None:
        alternate_markup = (
            '<link rel="alternate" hreflang="en" href="https://www.souviks.co.in/en/exports">'
            '<link rel="alternate" hreflang="hi-IN" href="https://www.souviks.co.in/hi/exports">'
            '<link rel="alternate" hreflang="bn-IN" href="https://www.souviks.co.in/bn/exports">'
            '<link rel="alternate" hreflang="x-default" href="https://www.souviks.co.in/en/exports">'
        )
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            export_paths = []
            for language in ("en", "hi", "bn"):
                path = root / language / "exports.html"
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(alternate_markup, encoding="utf-8")
                export_paths.append(path)

            changed_pages, changed_tags = sync_hreflang(root)
            self.assertEqual(changed_pages, 0)
            self.assertEqual(changed_tags, 0)

            for path in export_paths:
                self.assertEqual(path.read_text(encoding="utf-8"), alternate_markup)

    def test_sync_discovers_nested_localized_pages(self) -> None:
        alternate_markup = (
            '<link rel="alternate" hreflang="en" href="https://www.souviks.co.in/en/a">'
            '<link rel="alternate" hreflang="bn" href="https://www.souviks.co.in/bn/a">'
            '<link rel="alternate" hreflang="hi" href="https://www.souviks.co.in/hi/a">'
            '<link rel="alternate" hreflang="x-default" href="https://www.souviks.co.in/en/a">'
        )
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            nested_page = root / "en" / "vehicles" / "tata-signa.html"
            nested_page.parent.mkdir(parents=True, exist_ok=True)
            nested_page.write_text(alternate_markup, encoding="utf-8")
            self.assertIn(nested_page, set(iter_localized_html(root)))
            changed_pages, changed_tags = sync_hreflang(root)
            self.assertEqual(changed_pages, 1)
            self.assertEqual(changed_tags, 3)
            self.assertIn('hreflang="en-IN"', nested_page.read_text(encoding="utf-8"))


    def test_release_and_publication_builds_sync_regional_hreflang_before_audits(self) -> None:
        release = (
            ROOT / ".github" / "workflows" / "catalogue-pr-release-gate.yml"
        ).read_text(encoding="utf-8")
        release_compile = release.split(
            "      - name: Compile catalogue builders", 1
        )[1].split("      - name: Build and validate candidate", 1)[0]
        release_build = release.split(
            "      - name: Build and validate candidate", 1
        )[1]
        self.assertIn('"scripts/catalogue/sync_hreflang.py"', release_compile)
        self.assertLess(
            release_build.index("python3 scripts/catalogue/sync_hreflang.py"),
            release_build.index("python3 scripts/audit/critical_build.py"),
        )

        publisher = (
            ROOT / ".github" / "workflows" / "build-static-catalogue.yml"
        ).read_text(encoding="utf-8")
        publisher_compile = publisher.split(
            "      - name: Compile catalogue builders", 1
        )[1].split("      - name: Require catalogue publication token", 1)[0]
        publisher_prepare = publisher.split("          prepare_candidate() {", 1)[1].split(
            "\n          }\n\n          prepare_candidate", 1
        )[0]
        self.assertIn('"scripts/catalogue/sync_hreflang.py"', publisher_compile)
        self.assertLess(
            publisher_prepare.index("python3 scripts/catalogue/sync_hreflang.py"),
            publisher_prepare.index("run_candidate_checks"),
        )

        preview = (
            ROOT / ".github" / "workflows" / "pr-preview-performance.yml"
        ).read_text(encoding="utf-8")
        changes_classifier = preview.split(
            "      - name: Classify browser-visible performance changes", 1
        )[1].split("\n  lighthouse:", 1)[0]
        self.assertIn('if (!files) {', changes_classifier)
        self.assertIn('core.setOutput("runtime_changed", "true");', changes_classifier)
        self.assertIn("Running full Lighthouse validation as the safe fallback.", changes_classifier)
        self.assertNotIn("throw lastError", changes_classifier)

        baseline = preview.split(
            "      - name: Build main baseline with its own catalogue pipeline", 1
        )[1].split("      - name: Start local main and PR preview servers", 1)[0]
        self.assertLess(
            baseline.index("python3 scripts/catalogue/sync_root_homepage.py"),
            baseline.index("python3 scripts/catalogue/sync_hreflang.py"),
        )
        self.assertLess(
            baseline.index("python3 scripts/catalogue/sync_hreflang.py"),
            baseline.index("          popd"),
        )

if __name__ == "__main__":
    unittest.main()
