#!/usr/bin/env python3
"""Keep TVS Girling 29068161 out of unverified Tata LPT fitment claims."""
from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "assets" / "data"
SKU = "SVKS000484"
PART_NUMBER = "29068161"
SLUG = "29068161-clutch-master-cylinder"
LANGUAGES = {
    "en": "Compatible Vehicles",
    "hi": "संगत वाहन",
    "bn": "সামঞ্জস্যপূর্ণ যানবাহন",
}


def load(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def fail(message: str) -> None:
    raise SystemExit("TVS GIRLING 29068161 FITMENT ERROR: " + message)


def main() -> None:
    compatibility = load("vehicle-compatibility-overrides-2026-12-05.json")
    if compatibility.get("product_vehicle_overrides", {}).get(SKU) != []:
        fail("the persistent vehicle-compatibility override must explicitly map the SKU to no vehicle.")

    description_manifest = load("product-description-overrides-2026-12-19.json")
    expected_description = description_manifest.get("product_description_overrides", {}).get(SKU)
    if not isinstance(expected_description, str) or "TML LPO-series" not in expected_description:
        fail("the reviewed description must preserve the bounded TML LPO-series qualification.")

    catalogue = load("catalogue-index.json")
    projection = load("products.json")
    by_id = {str(item.get("id") or ""): item for item in catalogue if isinstance(item, dict)}
    projected = {str(item.get("id") or ""): item for item in projection if isinstance(item, dict)}
    product = by_id.get(SKU)
    public_product = projected.get(SKU)
    if product is None or public_product is None:
        fail("the SKU must remain in both the canonical catalogue and public product projection.")
    if str(product.get("part_number") or "") != PART_NUMBER or str(product.get("brand") or "") != "TVS Girling":
        fail("brand and exact catalogue part number must remain unchanged.")
    if product.get("description") != expected_description or public_product.get("description") != expected_description:
        fail("the reviewed description must be present in both catalogue and public projection.")
    if product.get("vehicles") or public_product.get("vehicles"):
        fail("Tata LPT must not remain as an unverified vehicle mapping.")
    if not {"Brake Hydraulic System", "Clutch Hydraulic System"}.issubset(set(product.get("applications") or [])):
        fail("system-level brake/clutch hydraulic applications must be retained.")

    vehicles = load("vehicles.json")
    lpt = next((item for item in vehicles if str(item.get("id") or "") == "tata-lpt"), None)
    if lpt is None or SKU in {str(value) for value in (lpt.get("products") or [])}:
        fail("the Tata LPT vehicle entity must not list this unresolved SKU.")

    for language, vehicle_label in LANGUAGES.items():
        pdp_path = ROOT / language / "products" / f"{SLUG}.html"
        vehicle_path = ROOT / language / "vehicles" / "tata-lpt.html"
        if not pdp_path.is_file() or not vehicle_path.is_file():
            fail(f"localized {language} PDP and Tata LPT page must both exist.")
        pdp = pdp_path.read_text(encoding="utf-8")
        vehicle_page = vehicle_path.read_text(encoding="utf-8")
        row = re.search(
            r"<div\b[^>]*class=[\"'][^\"']*\bpdp-row\b[^\"']*[\"'][^>]*>\s*"
            r"<strong>\s*" + re.escape(vehicle_label) + r"\s*</strong>\s*<span>(.*?)</span>\s*</div>",
            pdp,
            flags=re.I | re.S,
        )
        if not row:
            fail(f"{language} PDP is missing its compatible-vehicle row.")
        row_value = html.unescape(re.sub(r"<[^>]+>", " ", row.group(1))).strip()
        if "tata lpt" in row_value.casefold():
            fail(f"{language} PDP still exposes Tata LPT as a confirmed compatible vehicle.")
        if SKU in vehicle_page:
            fail(f"{language} Tata LPT page still includes the unresolved product card.")
        if "Vehicle applications include Tata LPT" in html.unescape(pdp):
            fail(f"{language} PDP still contains the superseded Tata LPT description.")

    print("TVS Girling 29068161 fitment guard passed across source data and en/hi/bn pages.")


if __name__ == "__main__":
    main()
