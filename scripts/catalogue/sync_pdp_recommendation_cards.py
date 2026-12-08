#!/usr/bin/env python3
"""Refresh related-product cards after the final product-card image derivatives exist."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_SCRIPTS = str(ROOT / "scripts" / "catalogue")
if CATALOGUE_SCRIPTS not in sys.path:
    sys.path.insert(0, CATALOGUE_SCRIPTS)

from build import sync_static_product_taxonomy_and_recommendations  # noqa: E402


def main() -> None:
    # PDP recommendation cards are initially rendered before thumbnails are
    # generated. Re-render them after the thumbnail pass so they never retain
    # links to derivatives that were removed for native SVG source images.
    sync_static_product_taxonomy_and_recommendations()


if __name__ == "__main__":
    main()
