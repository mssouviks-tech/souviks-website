#!/usr/bin/env python3
"""Regression tests for brace-aware extraction of embedded product JSON."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))

from product_page_data import find_product_page_data


def main() -> None:
    source = (
        '<script>window.SOUVIKS_PRODUCT_PAGE_DATA = '
        '{"id":"SVKS000219",'
        '"description":"literal }; marker, \\"quoted\\" text, and { brace",'
        '"nested":{"items":[{"close":"}"}]}};'
        '</script>'
    )

    match = find_product_page_data(source)
    assert match is not None, "expected the embedded product record to be found"

    data = json.loads(match.group(1))
    assert data["id"] == "SVKS000219"
    assert data["description"] == 'literal }; marker, "quoted" text, and { brace'
    assert data["nested"]["items"][0]["close"] == "}"

    assert source[match.start(1):match.end(1)] == match.group(1)
    assert source[match.end():] == "</script>"

    rewritten = (
        source[:match.start()]
        + "window.SOUVIKS_PRODUCT_PAGE_DATA = "
        + json.dumps(data, ensure_ascii=False)
        + ";"
        + source[match.end():]
    )
    rewritten_match = find_product_page_data(rewritten)
    assert rewritten_match is not None
    assert json.loads(rewritten_match.group(1)) == data

    assert find_product_page_data("<script>const product = {};</script>") is None
    assert find_product_page_data(
        '<script>window.SOUVIKS_PRODUCT_PAGE_DATA = {"id":"broken";</script>'
    ) is None

    print("Brace-aware product page JSON extraction passed.")


if __name__ == "__main__":
    main()
