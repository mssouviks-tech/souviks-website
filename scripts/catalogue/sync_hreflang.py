#!/usr/bin/env python3
"""Align localized page hreflang values with Souviks' India-targeted language variants."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LANGUAGE_REGION_CODES = {
    "en": "en-IN",
    "hi": "hi-IN",
    "bn": "bn-IN",
}
LOCALIZED_DIRECTORIES = ("en", "hi", "bn")
ALTERNATE_TAG = re.compile(r"<link\b[^>]*>", re.I)


def update_hreflang_codes(
    page: str, *, preserve_global_english: bool = False
) -> tuple[str, int]:
    """Regionalize localized alternates, preserving URLs and global English where required."""
    replacements = 0

    def update_tag(match: re.Match[str]) -> str:
        nonlocal replacements
        tag = match.group(0)
        rel = re.search(r"""\brel=["']([^"']+)["']""", tag, flags=re.I)
        code = re.search(r"""\bhreflang=["']([^"']+)["']""", tag, flags=re.I)
        if not rel or "alternate" not in rel.group(1).casefold().split() or not code:
            return tag

        current = code.group(1).strip().casefold()
        # The worldwide export landing page is intentionally global in English.
        # Preserve an existing "en" value and repair any previously regionalized
        # English alternate back to "en"; Hindi and Bengali remain region-targeted.
        if preserve_global_english and current == "en":
            return tag
        if preserve_global_english and current == "en-in":
            target = "en"
        else:
            target = LANGUAGE_REGION_CODES.get(current)
        if not target:
            return tag

        updated, count = re.subn(
            r"""(\bhreflang\s*=\s*)(["'])[^"']+\2""",
            lambda item: item.group(1) + item.group(2) + target + item.group(2),
            tag,
            count=1,
            flags=re.I,
        )
        replacements += count
        return updated

    updated_page = ALTERNATE_TAG.sub(update_tag, page)
    return updated_page, replacements


def iter_localized_html(root: Path = ROOT):
    candidates = [root / "index.html"]
    for language in LOCALIZED_DIRECTORIES:
        directory = root / language
        if directory.is_dir():
            candidates.extend(directory.rglob("*.html"))
    yield from sorted({path for path in candidates if path.is_file()})


def sync_hreflang(root: Path = ROOT) -> tuple[int, int]:
    """Update all localized HTML pages; return changed-page and tag counts."""
    changed_pages = 0
    changed_tags = 0
    for path in iter_localized_html(root):
        original = path.read_text(encoding="utf-8")
        is_global_export_page = path.parent.name in LOCALIZED_DIRECTORIES and path.name == "exports.html"
        updated, replacements = update_hreflang_codes(
            original, preserve_global_english=is_global_export_page
        )
        if replacements:
            path.write_text(updated, encoding="utf-8")
            changed_pages += 1
            changed_tags += replacements
    return changed_pages, changed_tags


def main() -> None:
    pages, tags = sync_hreflang()
    print(
        "India-targeted hreflang synchronized: "
        f"{tags} alternate tags across {pages} localized HTML pages; URLs and x-default were preserved."
    )


if __name__ == "__main__":
    main()
