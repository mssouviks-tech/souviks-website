#!/usr/bin/env python3
"""Validate the audited vehicle-fitment manifest and >10-product vehicle pages."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "assets" / "data"
LANGUAGES = ("en", "hi", "bn")


def load(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def normal(value) -> str:
    return str(value or "").strip().casefold()


def deduplicated_gallery(product_id: str, gallery: list) -> list[str]:
    """Mirror build.py's content-hash de-duplication without hiding missing sources."""
    folder = ROOT / "assets" / "images" / "products" / product_id
    selected: list[str] = []
    seen_hashes: set[str] = set()
    for entry in gallery:
        filename = (
            str(entry.get("filename") or entry.get("file") or entry.get("name") or "").strip()
            if isinstance(entry, dict)
            else str(entry or "").strip()
        )
        if not filename or Path(filename).name != filename:
            raise SystemExit(f"{product_id}: invalid gallery filename in audit manifest: {filename!r}")
        source = folder / filename
        if not source.is_file():
            raise SystemExit(f"{product_id}: audited gallery source is missing: {filename}")
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        if digest in seen_hashes:
            continue
        seen_hashes.add(digest)
        selected.append(filename)
        if len(selected) == 4:
            break
    return selected


def main() -> None:
    manifest = load("catalogue-sku-audit-overrides-2026-12-05.json")
    expected_ids = {f"SVKS{number:06d}" for number in range(51, 251)}
    records = manifest.get("records")
    actual_ids = {str(record.get("id") or "") for record in records or []}
    if manifest.get("scope") != "SVKS000051-SVKS000250" or len(records or []) != 200 or actual_ids != expected_ids:
        raise SystemExit("SKU audit manifest must contain SVKS000051–SVKS000250 exactly once (200 records).")

    catalogue = load("catalogue-index.json")
    projection = load("products.json")
    vehicle_master = load("vehicles.json")
    by_id = {str(product.get("id") or ""): product for product in catalogue if isinstance(product, dict)}
    projection_by_id = {str(product.get("id") or ""): product for product in projection if isinstance(product, dict)}

    # The publisher reapplies the SKU manifest on later builds. Every declared
    # vehicle entity must therefore already exist with the same stable identity;
    # approved aliases must survive without duplicating or replacing page data.
    entity_additions = manifest.get("vehicle_entity_additions", [])
    entity_ids = [str(item.get("id") or "") for item in entity_additions if isinstance(item, dict)]
    if len(entity_ids) != len(entity_additions) or len(entity_ids) != len(set(entity_ids)):
        raise SystemExit("SKU audit vehicle entity additions must have unique, valid IDs.")
    vehicles_by_id = {
        str(item.get("id") or ""): item
        for item in vehicle_master
        if isinstance(item, dict) and str(item.get("id") or "")
    }
    for addition in entity_additions:
        vehicle_id = str(addition["id"])
        vehicle = vehicles_by_id.get(vehicle_id)
        if vehicle is None:
            raise SystemExit(f"{vehicle_id}: approved SKU audit vehicle entity was not created.")
        expected_manufacturer = str(addition.get("manufacturer_name") or "").strip().casefold()
        actual_manufacturer = str((vehicle.get("manufacturer") or {}).get("name") or "").strip().casefold()
        manufacturer_pair = {expected_manufacturer, actual_manufacturer}
        manufacturer_matches = (
            expected_manufacturer == actual_manufacturer
            or manufacturer_pair == {"maruti", "maruti suzuki"}
        )
        if (
            str(vehicle.get("slug") or "").strip() != str(addition.get("slug") or "").strip()
            or str(vehicle.get("model") or "").strip() != str(addition.get("model") or "").strip()
            or str(vehicle.get("vehicle_type") or "Commercial Vehicle").strip()
                != str(addition.get("vehicle_type") or "Commercial Vehicle").strip()
            or str(vehicle.get("entity_type") or "vehicle_model") != "vehicle_model"
            or not manufacturer_matches
        ):
            raise SystemExit(f"{vehicle_id}: existing vehicle entity conflicts with the approved SKU audit manifest.")
        actual_aliases = {str(value).strip().casefold() for value in (vehicle.get("aliases") or [])}
        missing_aliases = [
            str(value).strip()
            for value in (addition.get("aliases") or [])
            if str(value).strip() and str(value).strip().casefold() not in actual_aliases
        ]
        if missing_aliases:
            raise SystemExit(f"{vehicle_id}: approved vehicle aliases are missing: {missing_aliases}")

    canonical = load("catalogue-sku-audit-overrides-first-50-2026-12-05.json")
    if canonical.get("schema_version") != 1 or canonical.get("scope") != "SVKS000001-SVKS000050":
        raise SystemExit("First-batch persistent SKU audit snapshot has an unsupported schema or scope.")
    canonical_records = canonical.get("field_updates")
    expected_first_batch = {f"SVKS{number:06d}" for number in range(1, 51)}
    canonical_ids = {str(record.get("id") or "") for record in canonical_records or []}
    if len(canonical_records or []) != 50 or canonical_ids != expected_first_batch:
        raise SystemExit("Canonical catalogue overrides must contain SVKS000001-SVKS000050 exactly once (50 records).")

    for record in canonical_records:
        product_id = str(record["id"])
        product = by_id.get(product_id)
        if product is None:
            raise SystemExit(f"{product_id}: missing from catalogue-index.json")
        for field, expected in record.items():
            if field == "id":
                continue
            if product.get(field) != expected:
                raise SystemExit(f"{product_id}: canonical audit field {field!r} was not applied to catalogue-index.json")

    for record in records:
        product_id = str(record["id"])
        product = by_id.get(product_id)
        if product is None:
            raise SystemExit(f"{product_id}: missing from catalogue-index.json")
        for field, expected in (record.get("fields") or {}).items():
            actual = product.get(field)
            if field == "gallery" and isinstance(expected, list):
                # The catalogue builder deliberately removes byte-identical
                # gallery views and caps each public gallery at four unique files.
                expected = deduplicated_gallery(product_id, expected)
            if actual != expected:
                raise SystemExit(f"{product_id}: audit field {field!r} was not applied to catalogue-index.json")

    for addition in manifest.get("alternate_part_number_additions", []):
        product_id = str(addition.get("id") or "")
        expected = {str(value) for value in (addition.get("part_numbers") or [])}
        master = by_id.get(product_id)
        projected = projection_by_id.get(product_id)
        if master is None or projected is None:
            raise SystemExit(f"{product_id}: alternate part-number product is missing")
        if not expected.issubset(set(master.get("alternate_part_numbers") or [])):
            raise SystemExit(f"{product_id}: approved alternate part number missing from catalogue index")
        if not expected.issubset(set(projected.get("alternate_part_numbers") or [])):
            raise SystemExit(f"{product_id}: approved alternate part number missing from product projection")

    target_ids = {f"SVKS{number:06d}" for number in range(1, 251)}
    for product_id in target_ids:
        master = by_id.get(product_id)
        projected = projection_by_id.get(product_id)
        if master is None or projected is None:
            raise SystemExit(f"{product_id}: missing from catalogue or product projection")
        if (master.get("vehicles") or []) != (projected.get("vehicles") or []):
            raise SystemExit(f"{product_id}: vehicle compatibility differs between catalogue and products projection")

    for application_id in ("universal", "tractors"):
        application = next((item for item in vehicle_master if normal(item.get("id")) == application_id), None)
        if application is None or application.get("entity_type") != "compatibility_application" or application.get("indexable") is not False:
            raise SystemExit(f"{application_id} must be explicitly classified as a non-indexable compatibility application.")

    prima = next((item for item in vehicle_master if normal(item.get("id")) == "tata-prima"), None)
    if prima is None or "tk-pr" not in {normal(value) for value in prima.get("aliases", [])}:
        raise SystemExit("Confirmed legacy model reference TK-PR must remain an alias of Tata Prima.")

    labels_by_entity: dict[str, str] = {}
    for vehicle in vehicle_master:
        vehicle_id = normal(vehicle.get("id"))
        labels = [vehicle_id, normal(vehicle.get("model")), *(normal(value) for value in vehicle.get("aliases", []))]
        for label in labels:
            if not label:
                continue
            owner = labels_by_entity.get(label)
            if owner and owner != vehicle_id:
                raise SystemExit(f"Vehicle label {label!r} is assigned to multiple master entities: {owner}, {vehicle_id}")
            labels_by_entity[label] = vehicle_id

        accepted = {label for label in labels if label}
        matched = [
            product for product in catalogue
            if product.get("active") is not False
            and any(normal(value) in accepted for value in (product.get("vehicles") or []))
        ]
        expected_product_ids = {str(product.get("id") or "") for product in matched if product.get("id")}
        stored_product_ids = {str(value) for value in (vehicle.get("products") or [])}
        if expected_product_ids != stored_product_ids:
            raise SystemExit(f"{vehicle.get('model')}: vehicle product list is stale.")
        if int(vehicle.get("product_count") or 0) != len(expected_product_ids):
            raise SystemExit(f"{vehicle.get('model')}: vehicle product_count is stale.")

        is_model = vehicle.get("active") is not False and vehicle.get("entity_type") != "compatibility_application"
        eligible = is_model and vehicle.get("indexable") is not False and len(expected_product_ids) > 10
        slug = str(vehicle.get("slug") or "").strip()
        for language in LANGUAGES:
            page = ROOT / language / "vehicles" / f"{slug}.html"
            if eligible:
                if not page.is_file():
                    raise SystemExit(f"Missing {language} vehicle page for {vehicle.get('model')} (>10 products).")
                html = page.read_text(encoding="utf-8")
                robots = re.search(r'<meta\s+name=["\']robots["\']\s+content=["\']([^"\']+)', html, re.I)
                if not robots or not robots.group(1).startswith("index,follow"):
                    raise SystemExit(f"{page.relative_to(ROOT)} must be indexable for an eligible vehicle model.")
            elif page.is_file():
                html = page.read_text(encoding="utf-8")
                robots = re.search(r'<meta\s+name=["\']robots["\']\s+content=["\']([^"\']+)', html, re.I)
                if not robots or not robots.group(1).startswith("noindex,follow"):
                    raise SystemExit(f"{page.relative_to(ROOT)} must be noindex below the vehicle-page threshold.")

    label_counts: dict[str, int] = {}
    for product in catalogue:
        if product.get("active") is False:
            continue
        for value in set(normal(item) for item in (product.get("vehicles") or []) if normal(item)):
            label_counts[value] = label_counts.get(value, 0) + 1
    for label, count in label_counts.items():
        if count > 10:
            owner_id = labels_by_entity.get(label)
            owner = next((item for item in vehicle_master if normal(item.get("id")) == owner_id), None)
            if owner is None:
                raise SystemExit(f"Vehicle label {label!r} has {count} products but no vehicle-master record.")
            if owner.get("entity_type") == "compatibility_application":
                continue
            if owner.get("indexable") is False:
                raise SystemExit(f"Vehicle model {label!r} has {count} products but is explicitly non-indexable.")

    eligible_count = sum(
        1 for vehicle in vehicle_master
        if vehicle.get("active") is not False
        and vehicle.get("entity_type") != "compatibility_application"
        and vehicle.get("indexable") is not False
        and int(vehicle.get("product_count") or 0) > 10
    )
    print(f"SKU 001–250 fitment manifest applied; product projections aligned; {eligible_count} vehicle models exceed 10 products and have localized indexable pages.")


if __name__ == "__main__":
    main()
