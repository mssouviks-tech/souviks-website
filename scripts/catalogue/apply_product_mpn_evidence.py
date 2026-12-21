#!/usr/bin/env python3
"""Apply source-backed manufacturer part-number evidence to the canonical catalogue.

The overlay is deliberately narrow: every product, part number, size, grade,
head variant and source type is allowlisted. It never copies a cross-reference
or a generic same-size fastener number into the manufacturer-part-number field.
"""

from __future__ import annotations

import json
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_PATH = ROOT / "assets/data/catalogue-index.json"
MANIFEST_PATH = ROOT / "assets/data/product-mpn-evidence-2026-12-21.json"
EXPECTED_SFL_SHA256 = "f6af4ba895402db31f748770b9a83f40a4742aa3eb6a9b6a44a4370a9bbfd55d"
STANDARD_HEX_HOSTS = {
    "dsons.net", "www.dsons.net", "scribd.com", "www.scribd.com", "pssao.com"
}

UNO_MPN = {
    "SVKS000558": {
        "product_name": "Tail Lamp Signa 24V",
        "part_number": "TL-67027AML",
        "brand_id": "unominda",
        "matched_side": "RH",
        "rated_voltage": "24V",
        "vehicles": ["Tata Signa"],
    }
}

THIRD_ARM = {
    "SVKS000067": {
        "product_name": "16 x 1.5 x 143 bolt",
        "part_number": "M19560-0200",
        "catalogue_product_name": "Third Arm Bolt (Small) (1312 ONLY)",
        "catalogue_dimensions": "M16X1.5X143",
        "dimensions": {
            "Nominal thread diameter": 16,
            "Thread pitch": 1.5,
            "Nominal bolt length": 143,
        },
    },
    "SVKS000069": {
        "product_name": "16 x 1.5 x 174 bolt",
        "part_number": "M19570-0200",
        "catalogue_product_name": "Third Arm Bolt (Big) (1312 ONLY)",
        "catalogue_dimensions": "M16X1.5X174",
        "dimensions": {
            "Nominal thread diameter": 16,
            "Thread pitch": 1.5,
            "Nominal bolt length": 174,
        },
    },
}

STANDARD_HEX = {
    "SVKS000008": ("10 x 1.5 x 35 bolt", "212103035-0201", 10, 1.5, 35, 17, "old"),
    "SVKS000044": ("14 x 1.5 x 50 bolt", "212143050-0201", 14, 1.5, 50, 22, "old"),
    "SVKS000045": ("14 x 1.5 x 60 bolt", "212143060-0201", 14, 1.5, 60, 22, "old"),
    "SVKS000046": ("14 x 1.5 x 75 bolt", "212143075-0200", 14, 1.5, 75, 22, "old"),
    "SVKS000059": ("16 x 1.5 x 100 bolt", "212163100-0200", 16, 1.5, 100, 24, "standard_24mm"),
    "SVKS000070": ("16 x 1.5 x 50 bolt", "212163050-0201", 16, 1.5, 50, 24, "standard_24mm"),
    "SVKS000009": ("10 x 1.5 x 45 bolt", "212103045-0201", 10, 1.5, 45, 17, "old"),
    "SVKS000010": ("10 x 1.5 x 50 bolt", "212103050-0200", 10, 1.5, 50, 17, "old"),
    "SVKS000011": ("10 x 1.5 x 60 bolt", "212103060-0201", 10, 1.5, 60, 17, "old"),
    "SVKS000027": ("12 x 1.5 x 45 bolt", "212123045-0201", 12, 1.5, 45, 19, "old"),
    "SVKS000029": ("12 x 1.5 x 50 bolt", "212123050-0200", 12, 1.5, 50, 19, "old"),
    "SVKS000032": ("12 x 1.5 x 60 bolt", "212123060-0201", 12, 1.5, 60, 19, "old"),
    "SVKS000066": ("16 x 1.5 x 125 bolt", "212163125-0200", 16, 1.5, 125, 24, "standard_24mm"),
    "SVKS000071": ("16 x 1.5 x 60 bolt", "212163060-0201", 16, 1.5, 60, 24, "standard_24mm"),
    "SVKS000072": ("16 x 1.5 x 75 bolt", "212163075-0200", 16, 1.5, 75, 24, "standard_24mm"),
}

COMPOSITES = {
    "SVKS000811": {
        "product_name": "Tata M20 x   2.5 x 78 Knurled Bolt & Nut",
        "assembly": "A02309020-0200",
        "bolt": "M23090-0200",
        "nut": "M01510-0200",
        "dimensions": {
            "Nominal thread diameter": 20, "Thread pitch": 2.5, "Nominal bolt length": 78
        },
        "catalogue_dimensions": "M20X2.5X78",
        "catalogue_description": "Front wheel bolt - knurling; with M01510 nut",
        "source_page": 11,
    },
    "SVKS000812": {
        "product_name": "M22 x 2.5   x 115 Bolt W/M85900 Nut",
        "assembly": "A15979020-0200",
        "bolt": "M15970-0200",
        "nut": "M85900-0200",
        "dimensions": {
            "Nominal thread diameter": 22, "Thread pitch": 2.5, "Nominal bolt length": 115
        },
        "catalogue_dimensions": "M22X2.5X115",
        "catalogue_description": "Rear wheel bolt - knurling (oversize); bolt-and-nut assembly with M85900 nut",
        "source_page": 13,
    },
    "SVKS000813": {
        "product_name": "M22 x 2.5   x 125 Hub Bolt W/Nut Knurlbolt",
        "assembly": "A22479020-0200",
        "bolt": "M22470-0200",
        "nut": "M85900-0200",
        "dimensions": {
            "Nominal thread diameter": 22, "Thread pitch": 2.5, "Nominal bolt length": 125
        },
        "catalogue_dimensions": "M22X2.5X125",
        "catalogue_description": "Rear wheel bolt - knurling; bolt-and-nut assembly with M85900 nut",
        "source_page": 14,
    },
}


def _text(value: object) -> str:
    return str(value or "").strip()


def _actual_dimensions(product: dict) -> dict[str, float]:
    result: dict[str, float] = {}
    for dimension in product.get("dimension_specs_mm") or []:
        if not isinstance(dimension, dict):
            continue
        try:
            result[_text(dimension.get("name"))] = float(dimension.get("value_mm"))
        except (TypeError, ValueError):
            continue
    return result


def _assert_dimensions(product: dict, expected: dict[str, float], product_id: str) -> None:
    actual = _actual_dimensions(product)
    if any(actual.get(name) != value for name, value in expected.items()):
        raise SystemExit(f"Manufacturer MPN dimensions do not match SKU {product_id}: {actual!r}")


def _assert_source_urls(urls: object, hosts: set[str], product_id: str) -> None:
    if not isinstance(urls, list) or not urls:
        raise SystemExit(f"Manufacturer MPN evidence has no source URLs for {product_id}")
    for source_url in urls:
        parsed = urlparse(_text(source_url))
        if parsed.scheme != "https" or parsed.hostname not in hosts:
            raise SystemExit(f"Unapproved MPN source URL for {product_id}: {source_url!r}")


def validate_manifest(manifest: dict) -> list[dict]:
    records = manifest.get("records") if isinstance(manifest, dict) else None
    if (
        manifest.get("schema_version") != 1
        or manifest.get("reviewed_on") != "2026-12-21"
        or manifest.get("scope") != "explicit_manufacturer_part_number_evidence"
        or not isinstance(records, list)
        or len(records) != manifest.get("record_count")
        or manifest.get("record_count") != 21
    ):
        raise SystemExit("Product MPN evidence manifest has an unsupported schema, date or record count")
    ids = [_text(record.get("product_id")) for record in records if isinstance(record, dict)]
    if len(ids) != len(records) or len(set(ids)) != len(ids) or not all(ids):
        raise SystemExit("Product MPN evidence manifest contains invalid or duplicate product IDs")
    allowed_ids = set(UNO_MPN) | set(THIRD_ARM) | set(STANDARD_HEX) | set(COMPOSITES)
    if set(ids) != allowed_ids:
        raise SystemExit("Product MPN evidence manifest product scope does not match the reviewed allowlist")
    return records


def apply_to_catalogue(catalogue: list[dict], manifest: dict) -> int:
    records = validate_manifest(manifest)
    products_by_id = {
        _text(product.get("id")): product
        for product in catalogue
        if isinstance(product, dict) and _text(product.get("id"))
    }
    # Refuse an MPN that is already used as a part or manufacturer number by
    # another product. Cross-reference lists are not manufacturer assignments.
    used_codes: dict[str, str] = {}
    for product in catalogue:
        if not isinstance(product, dict):
            continue
        product_id = _text(product.get("id"))
        for field in ("part_number", "partNumber", "manufacturer_part_number"):
            code = _text(product.get(field))
            if code:
                used_codes.setdefault(code, product_id)
        for code in product.get("manufacturer_part_numbers") or []:
            if _text(code):
                used_codes.setdefault(_text(code), product_id)

    applied = 0
    seen_codes: set[str] = set()
    for approval in records:
        product_id = _text(approval.get("product_id"))
        product = products_by_id.get(product_id)
        mpn = _text(approval.get("part_number"))
        source_type = _text(approval.get("source_type"))
        if not product or product.get("active") is False:
            raise SystemExit(f"MPN evidence references missing or inactive SKU {product_id}")
        if (
            not mpn
            or _text(approval.get("confidence")) != "high"
            or _text(approval.get("field_to_update")) != "manufacturer_part_number"
        ):
            raise SystemExit(f"MPN evidence is incomplete for {product_id}")
        if mpn in seen_codes:
            raise SystemExit(f"Duplicate manufacturer MPN in evidence manifest: {mpn}")
        seen_codes.add(mpn)
        other_owner = used_codes.get(mpn)
        if other_owner and other_owner != product_id:
            raise SystemExit(f"Manufacturer MPN {mpn} is already assigned to another SKU: {other_owner}")
        if _text(product.get("brand_id")) != _text(approval.get("brand_id")):
            raise SystemExit(f"MPN brand mismatch for {product_id}")
        if _text(product.get("product_name") or product.get("name")) != _text(approval.get("product_name")):
            raise SystemExit(f"MPN product-name mismatch for {product_id}")
        existing_mpn = _text(product.get("manufacturer_part_number"))
        if existing_mpn and existing_mpn != mpn:
            raise SystemExit(f"Conflicting manufacturer MPN already exists for {product_id}: {existing_mpn}")

        if source_type == "manufacturer_catalogue_visual_match":
            expected = UNO_MPN.get(product_id)
            if not expected:
                raise SystemExit(f"Unapproved Uno Minda MPN product {product_id}")
            if (
                mpn != expected["part_number"]
                or _text(approval.get("matched_side")) != expected["matched_side"]
                or _text(approval.get("rated_voltage")) != expected["rated_voltage"]
                or _text(approval.get("brand_id")) != expected["brand_id"]
                or product.get("vehicles") != expected["vehicles"]
                or _text(product.get("part_number") or product.get("partNumber"))
            ):
                raise SystemExit(f"Uno Minda MPN identity or variant mismatch for {product_id}")
            _assert_source_urls(approval.get("source_urls"), {"unomindakart.com"}, product_id)

        elif source_type == "uploaded_tvs_catalogue_exact_dimension_match":
            expected = THIRD_ARM.get(product_id)
            if not expected or (
                mpn != expected["part_number"]
                or _text(approval.get("source_file")) != "SFL.pdf"
                or _text(approval.get("source_file_sha256")) != EXPECTED_SFL_SHA256
                or approval.get("source_pages") != [15]
                or _text(approval.get("catalogue_product_name")) != expected["catalogue_product_name"]
                or _text(approval.get("catalogue_dimensions")) != expected["catalogue_dimensions"]
                or _text(approval.get("vehicle_application")) != "Tata 1312 only"
                or _text(product.get("part_number") or product.get("partNumber"))
            ):
                raise SystemExit(f"TVS SFL third-arm MPN evidence is invalid for {product_id}")
            _assert_dimensions(product, expected["dimensions"], product_id)

        elif source_type == "sfl_standard_hex_bolt_grade_match":
            expected = STANDARD_HEX.get(product_id)
            if not expected:
                raise SystemExit(f"Unapproved SFL standard hex-bolt product {product_id}")
            name, expected_mpn, diameter, pitch, length, af, af_variant = expected
            if (
                mpn != expected_mpn
                or _text(approval.get("product_name")) != name
                or _text(approval.get("property_class")) != "8.8"
                or _text(approval.get("head_style")) != "hexagonal A/F"
                or _text(approval.get("af_variant")) != af_variant
                or approval.get("across_flats_mm") != af
                or _text(approval.get("standard")) != "SFL standard hexagonal head bolt - 21"
                or _text(approval.get("source_catalogue_page")) != "10"
                or _text(product.get("part_number") or product.get("partNumber"))
            ):
                raise SystemExit(f"SFL standard hex-bolt MPN/grade/head evidence is invalid for {product_id}")
            _assert_dimensions(product, {
                "Nominal thread diameter": diameter,
                "Thread pitch": pitch,
                "Nominal bolt length": length,
            }, product_id)
            _assert_source_urls(approval.get("source_urls"), STANDARD_HEX_HOSTS, product_id)
            if product_id == "SVKS000029":
                if (
                    _text(approval.get("application_source_page")) != "26"
                    or "rear hanger bolt" not in _text(approval.get("application_description")).casefold()
                ):
                    raise SystemExit("SVKS000029 requires its exact SFL rear-hanger application provenance")

        elif source_type == "uploaded_sfl_catalogue_bolt_nut_pair":
            expected = COMPOSITES.get(product_id)
            if not expected:
                raise SystemExit(f"Unapproved SFL composite MPN product {product_id}")
            bolt = expected["bolt"]
            nut = expected["nut"]
            composite_mpn = f"{bolt} + {nut}"
            parsed_source = urlparse(_text(approval.get("companion_source_url")))
            if (
                mpn != composite_mpn
                or _text(approval.get("bolt_part_number")) != bolt
                or _text(approval.get("nut_part_number")) != nut
                or _text(approval.get("assembly_reference_part_number")) != expected["assembly"]
                or _text(product.get("part_number") or product.get("partNumber")) != expected["assembly"]
                or _text(approval.get("source_file")) != "SFL.pdf"
                or _text(approval.get("source_file_sha256")) != EXPECTED_SFL_SHA256
                or approval.get("source_pages") != [expected["source_page"]]
                or parsed_source.scheme != "https"
                or parsed_source.hostname != "pssao.com"
                or "SFL%20AUTO%202022%2019Oct22.pdf" not in parsed_source.path
                or approval.get("companion_source_page") != 31
                or _text(approval.get("catalogue_dimensions")) != expected["catalogue_dimensions"]
                or _text(approval.get("catalogue_description")) != expected["catalogue_description"]
            ):
                raise SystemExit(f"SFL bolt-and-nut composite evidence is invalid for {product_id}")
            _assert_dimensions(product, expected["dimensions"], product_id)

        else:
            raise SystemExit(f"Unsupported MPN evidence type for {product_id}: {source_type}")

        product["manufacturer_part_number"] = mpn
        product["manufacturer_part_numbers"] = [mpn]
        if source_type == "uploaded_sfl_catalogue_bolt_nut_pair":
            product["manufacturer_part_number_is_composite"] = True
        else:
            product["suppress_public_part_number"] = True
        applied += 1

    return applied


def main() -> None:
    try:
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        catalogue = json.loads(CATALOGUE_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Unable to read the catalogue MPN evidence or source catalogue: {exc}")
    if not isinstance(catalogue, list):
        raise SystemExit("Canonical catalogue index must be a JSON array")
    applied = apply_to_catalogue(catalogue, manifest)
    CATALOGUE_PATH.write_text(
        json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Applied {applied} source-backed manufacturer MPN evidence record(s).")


if __name__ == "__main__":
    main()
