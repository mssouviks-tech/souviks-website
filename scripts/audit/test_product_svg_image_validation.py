#!/usr/bin/env python3
"""Validate safe SVG catalogue images and the reviewed four-view product galleries."""
from __future__ import annotations

import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))
sys.path.insert(0, str(ROOT / "scripts" / "audit"))

from build import valid_product_image  # noqa: E402
from critical_build import is_loadable_image  # noqa: E402
from generate_product_thumbnails import is_vector_image  # noqa: E402

MANIFEST = ROOT / "assets" / "data" / "catalogue-sku-audit-overrides-2026-12-05.json"
REVIEWED_SKUS = {
    "SVKS000184",
    "SVKS000201",
    "SVKS000202",
    "SVKS000203",
    "SVKS000204",
    "SVKS000205",
    "SVKS000206",
    "SVKS000207",
    "SVKS000208",
    "SVKS000209",
    "SVKS000210",
    "SVKS000211",
    "SVKS000213",
    "SVKS000214",
    "SVKS000215",
    "SVKS000223",
    "SVKS000228",
    "SVKS000236",
    "SVKS000237",
    "SVKS000238",
    "SVKS000239",
    "SVKS000241",
    "SVKS000247",
    "SVKS000216",
    "SVKS000217",
    "SVKS000218",
    "SVKS000219",
    "SVKS000220",
    "SVKS000221",
    "SVKS000222",
    "SVKS000224",
    "SVKS000225",
    "SVKS000226",
    "SVKS000229",
    "SVKS000230",
    "SVKS000231",
    "SVKS000232",
    "SVKS000233",
    "SVKS000234",
    "SVKS000245",
    "SVKS000246",
    "SVKS000248",
    "SVKS000249",
    "SVKS000250",
    "SVKS000179",
    "SVKS000181",
    "SVKS000182",
    "SVKS000185",
    "SVKS000186",
    "SVKS000187",
    "SVKS000188",
    "SVKS000191",
    "SVKS000196",
    "SVKS000235",
    "SVKS000240",
    "SVKS000244",
    "SVKS000151",
    "SVKS000155",
    "SVKS000156",
    "SVKS000157",
    "SVKS000158",
    "SVKS000159",
    "SVKS000171",
    "SVKS000172",
    "SVKS000173",
    "SVKS000160",
    "SVKS000161",
    "SVKS000162",
    "SVKS000174",
    "SVKS000197",
}


MIXED_GALLERY_SKUS = {"SVKS000180", "SVKS000183"}


def main() -> None:
    assert is_vector_image(Path("1.svg"))
    assert is_vector_image(Path("1.SVG"))
    assert not is_vector_image(Path("1.webp"))

    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    records = {item["id"]: item["fields"] for item in manifest["records"]}
    assert REVIEWED_SKUS.issubset(records), "Reviewed SVG product records are missing"

    checked = 0
    for product_id in sorted(REVIEWED_SKUS):
        gallery = records[product_id].get("gallery") or []
        assert len(gallery) == 4, f"{product_id}: expected four gallery views"
        for filename in gallery:
            assert filename.lower().endswith(".svg"), f"{product_id}: non-SVG gallery item {filename}"
            path = ROOT / "assets" / "images" / "products" / product_id / filename
            assert valid_product_image(path), f"{product_id}: invalid or unsafe SVG {filename}"
            assert is_loadable_image(path), f"{product_id}: critical build rejects safe SVG {filename}"
            checked += 1

    for product_id in sorted(MIXED_GALLERY_SKUS):
        gallery = records[product_id].get("gallery") or []
        assert len(gallery) == 4, f"{product_id}: expected four gallery views"
        for filename in gallery:
            if filename.lower().endswith(".svg"):
                path = ROOT / "assets" / "images" / "products" / product_id / filename
                assert valid_product_image(path), f"{product_id}: invalid or unsafe SVG {filename}"
                assert is_loadable_image(path), f"{product_id}: critical build rejects safe SVG {filename}"
                checked += 1

    with tempfile.TemporaryDirectory() as temp_dir:
        root = Path(temp_dir)
        unsafe_script = root / "unsafe-script.svg"
        unsafe_script.write_text(
            '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
            encoding="utf-8",
        )
        assert not valid_product_image(unsafe_script), "SVG scripts must be rejected"
        assert not is_loadable_image(unsafe_script), "Critical build must reject SVG scripts"

        unsafe_reference = root / "unsafe-reference.svg"
        unsafe_reference.write_text(
            '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://example.com/x.png"/></svg>',
            encoding="utf-8",
        )
        assert not valid_product_image(unsafe_reference), "External SVG references must be rejected"
        assert not is_loadable_image(unsafe_reference), "Critical build must reject external SVG references"

        malformed = root / "malformed.svg"
        malformed.write_text("<svg><g></svg>", encoding="utf-8")
        assert not valid_product_image(malformed), "Malformed SVG must be rejected"
        assert not is_loadable_image(malformed), "Critical build must reject malformed SVG"

    print(f"Product SVG image validation passed: {checked} safe gallery assets across {len(REVIEWED_SKUS)} SKUs.")


if __name__ == "__main__":
    main()
