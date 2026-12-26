#!/usr/bin/env python3
"""Validate reviewed WebP product galleries and retained SVG source assets."""
from __future__ import annotations
import json
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "catalogue"))
sys.path.insert(0, str(ROOT / "scripts" / "audit"))
from build import valid_product_image  # noqa: E402
from critical_build import is_loadable_image  # noqa: E402
from generate_product_thumbnails import is_vector_image  # noqa: E402

MANIFEST = ROOT / "assets/data/catalogue-sku-audit-overrides-2026-12-05.json"
CATALOGUE = ROOT / "assets/data/catalogue-index.json"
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
ALL_REVIEWED_SKUS = REVIEWED_SKUS | MIXED_GALLERY_SKUS


def main() -> None:
    assert is_vector_image(Path("1.svg"))
    assert not is_vector_image(Path("1.webp"))
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    records = {item["id"]: item["fields"] for item in manifest["records"]}
    catalogue = json.loads(CATALOGUE.read_text(encoding="utf-8"))
    catalogue_by_id = {item["id"]: item for item in catalogue if item.get("id")}
    checked_webp = 0
    checked_svg_sources = 0

    for product_id in sorted(ALL_REVIEWED_SKUS):
        fields = records.get(product_id)
        assert fields is not None, f"{product_id}: reviewed image record is missing"
        gallery = fields.get("gallery") or []
        assert 1 <= len(gallery) <= 4, f"{product_id}: expected one to four WebP views"
        expected = [f"{index}.webp" for index in range(1, len(gallery) + 1)]
        assert gallery == expected, f"{product_id}: gallery is not sequential WebP: {gallery}"
        assert fields.get("image") == expected[0], f"{product_id}: image does not match first WebP"
        assert fields.get("primary_image") == expected[0], f"{product_id}: primary image does not match first WebP"
        assert fields.get("image_url") == f"/assets/images/products/{product_id}/{expected[0]}", (
            f"{product_id}: image URL is not aligned with the WebP primary image"
        )

        folder = ROOT / "assets" / "images" / "products" / product_id
        for filename in gallery:
            path = folder / filename
            assert valid_product_image(path), f"{product_id}: invalid WebP {filename}"
            assert is_loadable_image(path), f"{product_id}: critical build rejects WebP {filename}"
            with Image.open(path) as image:
                image.load()
                assert image.format == "WEBP", f"{product_id}: {filename} is not encoded as WebP"
                assert image.width > 0 and image.height > 0, f"{product_id}: {filename} has invalid dimensions"
            checked_webp += 1

        for source in folder.glob("*.svg"):
            assert is_vector_image(source), f"{product_id}: SVG source extension check failed"
            assert valid_product_image(source), f"{product_id}: unsafe or malformed SVG source {source.name}"
            assert is_loadable_image(source), f"{product_id}: critical build rejects source SVG {source.name}"
            assert source.name not in gallery, f"{product_id}: public gallery still references SVG {source.name}"
            checked_svg_sources += 1

        canonical = catalogue_by_id.get(product_id)
        assert canonical is not None, f"{product_id}: catalogue record is missing after build"
        assert canonical.get("gallery") == gallery, f"{product_id}: catalogue gallery differs from reviewed manifest"
        assert canonical.get("image") == expected[0], f"{product_id}: catalogue image field is stale"
        assert canonical.get("primary_image") == expected[0], f"{product_id}: catalogue primary image is stale"
        assert canonical.get("image_url") == fields["image_url"], f"{product_id}: catalogue image URL is stale"

    print(
        "Product WebP gallery validation passed: "
        f"{checked_webp} sequential WebP gallery images across {len(ALL_REVIEWED_SKUS)} SKUs; "
        f"{checked_svg_sources} safe SVG source files retained but not publicly referenced."
    )


if __name__ == "__main__":
    main()
