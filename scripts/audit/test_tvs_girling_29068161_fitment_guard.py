#!/usr/bin/env python3
"""Guard source-backed fitment for TVS Girling clutch master-cylinder references."""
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
RELATED_SKU = "SVKS000482"
RELATED_PART_NUMBER = "29068117"
RELATED_SLUG = "29068117-clutch-master-cylinder"
RELATED_OE_REFERENCE = "278229100111"
LANGUAGES = {
    "en": "Compatible Vehicles",
    "hi": "संगत वाहन",
    "bn": "সামঞ্জস্যপূর্ণ যানবাহন",
}


def load(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def fail(message: str) -> None:
    raise SystemExit("TVS GIRLING FITMENT ERROR: " + message)


def compatible_vehicle_value(page: str, label: str, language: str) -> str:
    row = re.search(
        r"<div\b[^>]*class=[\"'][^\"']*\bpdp-row\b[^\"']*[\"'][^>]*>\s*"
        r"<strong>\s*" + re.escape(label) + r"\s*</strong>\s*<span>(.*?)</span>\s*</div>",
        page,
        flags=re.I | re.S,
    )
    if not row:
        fail(f"{language} PDP is missing its compatible-vehicle row.")
    return html.unescape(re.sub(r"<[^>]+>", " ", row.group(1))).strip()


def vehicle_section(page: str, language: str) -> str:
    match = re.search(
        r"<section\b[^>]*id=[\"']vehicles-section[\"'][^>]*>(.*?)</section>",
        page,
        flags=re.I | re.S,
    )
    if not match:
        fail(f"{language} PDP is missing the full compatible-vehicles section.")
    return html.unescape(match.group(1))


def embedded_product_record(page: str, language: str) -> dict:
    match = re.search(
        r"window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});",
        page,
        flags=re.S,
    )
    if not match:
        fail(f"{language} PDP is missing its embedded product data.")
    try:
        data = json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        fail(f"{language} PDP has invalid embedded product data: {exc}.")
    if not isinstance(data, dict):
        fail(f"{language} PDP embedded product data must be an object.")
    return data


def embedded_vehicle_values(page: str, language: str) -> list[str]:
    match = re.search(
        r"window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});",
        page,
        flags=re.S,
    )
    if not match:
        fail(f"{language} PDP is missing its embedded product data.")
    try:
        data = json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        fail(f"{language} PDP has invalid embedded product data: {exc}.")
    values = data.get("vehicles") if isinstance(data, dict) else None
    if not isinstance(values, list):
        fail(f"{language} PDP embedded vehicle applications must be a list.")
    return [str(value).strip() for value in values if str(value or "").strip()]


def main() -> None:
    compatibility = load("vehicle-compatibility-overrides-2026-12-05.json")
    overrides = compatibility.get("product_vehicle_overrides", {})
    if overrides.get(SKU) != ["Tata LPT"]:
        fail("29068161 must retain the owner-approved additional Tata LPT family application.")
    if overrides.get(RELATED_SKU) != ["Tata 2515", "Tata 3515", "Tata LPT"]:
        fail("29068117 must retain Tata 2515/3515 and add the owner-approved Tata LPT family application.")

    description_manifest = load("product-description-overrides-2026-12-19.json")
    expected_description = description_manifest.get("product_description_overrides", {}).get(SKU)
    if (not isinstance(expected_description, str) or "TML LPO-series" not in expected_description
            or "Tata LPT family" not in expected_description or "exact LPT series" not in expected_description):
        fail("the reviewed 29068161 description must preserve the TML LPO-series evidence and exact-variant qualification.")
    expected_related_description = description_manifest.get("product_description_overrides", {}).get(RELATED_SKU)
    if (
        not isinstance(expected_related_description, str)
        or "Tata 2515" not in expected_related_description
        or "Tata 3515" not in expected_related_description
        or "Tata LPT" not in expected_related_description
        or "family-level" not in expected_related_description
    ):
        fail("the reviewed 29068117 description must preserve 2515/3515 and the owner-approved Tata LPT family application.")

    catalogue = load("catalogue-index.json")
    projection = load("products.json")
    search = load("search.json")
    by_id = {str(item.get("id") or ""): item for item in catalogue if isinstance(item, dict)}
    projected = {str(item.get("id") or ""): item for item in projection if isinstance(item, dict)}
    searched = {
        str(item.get("id") or ""): item
        for item in search
        if isinstance(item, dict) and item.get("type") == "product"
    }

    product = by_id.get(SKU)
    public_product = projected.get(SKU)
    search_product = searched.get(SKU)
    if product is None or public_product is None or search_product is None:
        fail("the 29068161 SKU must remain in canonical, public product and product-search projections.")
    if str(product.get("part_number") or "") != PART_NUMBER or str(product.get("brand") or "") != "TVS Girling":
        fail("29068161 brand and exact catalogue part number must remain unchanged.")
    description_mismatches = []
    if product.get("description") != expected_description:
        description_mismatches.append(f"catalogue={product.get('description')!r}")
    if public_product.get("description") != expected_description:
        description_mismatches.append(f"products.json={public_product.get('description')!r}")
    if search_product.get("description") != expected_description:
        description_mismatches.append(f"search.json={search_product.get('description')!r}")
    if description_mismatches:
        fail(
            "the reviewed 29068161 description must be present in canonical, public product and product-search projections; "
            + "; ".join(description_mismatches)
            + f"; expected={expected_description!r}"
        )
    if (
        product.get("vehicles") != ["Tata LPT"]
        or public_product.get("vehicles") != ["Tata LPT"]
        or search_product.get("vehicles") != ["Tata LPT"]
    ):
        fail(
            "29068161 must expose the owner-approved Tata LPT family application in "
            f"catalogue, products.json and search.json; got "
            f"{product.get('vehicles')!r}, {public_product.get('vehicles')!r}, "
            f"{search_product.get('vehicles')!r}."
        )
    if not {"Brake Hydraulic System", "Clutch Hydraulic System"}.issubset(set(product.get("applications") or [])):
        fail("29068161 system-level brake/clutch hydraulic applications must be retained.")

    related = by_id.get(RELATED_SKU)
    related_public = projected.get(RELATED_SKU)
    established = by_id.get("SVKS000119")
    related_search = searched.get(RELATED_SKU)
    if related is None or related_public is None or related_search is None or established is None:
        fail("both active 29068117 catalogue records must remain in canonical, public product and search projections.")
    if (
        str(related.get("part_number") or "") != RELATED_PART_NUMBER
        or str(related.get("manufacturer_part_number") or "") != RELATED_OE_REFERENCE
        or str(related.get("brand") or "") != "TVS Girling"
    ):
        fail("the 29068117 branded reference, OE reference and brand must remain unchanged.")
    if (
        related.get("description") != expected_related_description
        or related_public.get("description") != expected_related_description
        or related_search.get("description") != expected_related_description
    ):
        fail("the reviewed 29068117 description must reach canonical, public product and product-search projections.")
    expected_related_vehicles = ["Tata 2515", "Tata 3515", "Tata LPT"]
    if (
        related.get("vehicles") != expected_related_vehicles
        or related_public.get("vehicles") != expected_related_vehicles
        or related_search.get("vehicles") != expected_related_vehicles
    ):
        fail(
            "the 29068117 mapping must preserve Tata 2515/3515 and add Tata LPT in "
            f"catalogue, products.json and search.json; got "
            f"{related.get('vehicles')!r}, {related_public.get('vehicles')!r}, "
            f"{related_search.get('vehicles')!r}."
        )
    if established.get("part_number") != RELATED_PART_NUMBER or established.get("manufacturer_part_number") != RELATED_OE_REFERENCE:
        fail("the original 29068117 reference record must preserve the same manufacturer/OE identity.")

    vehicles = load("vehicles.json")
    lpt = next((item for item in vehicles if str(item.get("id") or "") == "tata-lpt"), None)
    tata_2515 = next((item for item in vehicles if str(item.get("id") or "") == "tata-2515"), None)
    tata_3515 = next((item for item in vehicles if str(item.get("id") or "") == "tata-3515"), None)
    if lpt is None:
        fail("the Tata LPT vehicle entity is missing.")
    lpt_products = {str(value) for value in (lpt.get("products") or [])}
    if not {SKU, RELATED_SKU}.issubset(lpt_products):
        fail("the Tata LPT vehicle entity must list both owner-approved additional family applications.")
    if (
        tata_2515 is None or tata_3515 is None
        or RELATED_SKU not in {str(value) for value in (tata_2515.get("products") or [])}
        or RELATED_SKU not in {str(value) for value in (tata_3515.get("products") or [])}
    ):
        fail("Tata 2515 and Tata 3515 entity product lists must include the corrected 29068117 SKU.")

    for language, vehicle_label in LANGUAGES.items():
        lpt_pdp_path = ROOT / language / "products" / f"{SLUG}.html"
        related_pdp_path = ROOT / language / "products" / f"{RELATED_SLUG}.html"
        lpt_vehicle_path = ROOT / language / "vehicles" / "tata-lpt.html"
        if not lpt_pdp_path.is_file() or not related_pdp_path.is_file() or not lpt_vehicle_path.is_file():
            fail(f"localized {language} product or Tata LPT page is missing.")
        lpt_pdp = lpt_pdp_path.read_text(encoding="utf-8")
        related_pdp = related_pdp_path.read_text(encoding="utf-8")
        lpt_vehicle_page = lpt_vehicle_path.read_text(encoding="utf-8")

        value_29068161 = compatible_vehicle_value(lpt_pdp, vehicle_label, language)
        if "tata lpt" not in value_29068161.casefold():
            fail(f"{language} 29068161 PDP is missing the owner-approved Tata LPT family application.")
        if embedded_vehicle_values(lpt_pdp, language) != ["Tata LPT"]:
            fail(f"{language} 29068161 embedded PDP data must contain only the owner-approved Tata LPT family application.")
        if "Vehicle applications include Tata LPT" in html.unescape(lpt_pdp):
            fail(f"{language} 29068161 PDP still contains the superseded Tata LPT description.")
        lpt_section = vehicle_section(lpt_pdp, language)
        if not re.search(r"data-vehicle-name=[\"']Tata LPT[\"']", lpt_section, flags=re.I):
            fail(f"{language} 29068161 full vehicle section is missing Tata LPT.")
        if "Vehicle-system qualification" in html.unescape(lpt_pdp):
            fail(f"{language} 29068161 PDP still exposes an internal fitment-qualification note.")
        if language == "en":
            embedded_description = str(embedded_product_record(lpt_pdp, language).get("description") or "")
            description_marker = "<h3>Description</h3><p>"
            description_start = lpt_pdp.find(description_marker)
            if description_start >= 0:
                description_start += len(description_marker)
                description_end = lpt_pdp.find("</p>", description_start)
                visible_description = (
                    html.unescape(lpt_pdp[description_start:description_end])
                    if description_end >= 0
                    else "<description paragraph is not closed>"
                )
            else:
                visible_description = "<description card not found>"
            if expected_description not in embedded_description or expected_description not in visible_description:
                fail(
                    "the English 29068161 PDP must display the exact owner-approved, source-bounded description "
                    "in both embedded data and the visible Description card; "
                    f"embedded={embedded_description!r}; visible={visible_description!r}; "
                    f"expected={expected_description!r}"
                )

        value_29068117 = compatible_vehicle_value(related_pdp, vehicle_label, language)
        if not all(name in value_29068117 for name in ("Tata 2515", "Tata 3515", "Tata LPT")):
            fail(f"{language} 29068117 PDP must show Tata 2515, Tata 3515 and Tata LPT.")
        if embedded_vehicle_values(related_pdp, language) != ["Tata 2515", "Tata 3515", "Tata LPT"]:
            fail(f"{language} 29068117 embedded PDP data must preserve Tata 2515/3515 and add Tata LPT.")
        related_section = vehicle_section(related_pdp, language)
        section_names = set(re.findall(r"data-vehicle-name=[\"']([^\"']+)[\"']", related_section, flags=re.I))
        if section_names != {"Tata 2515", "Tata 3515", "Tata LPT"}:
            fail(f"{language} 29068117 full vehicle section must show Tata 2515, Tata 3515 and Tata LPT.")
        if "Vehicle fitment evidence" in html.unescape(related_pdp):
            fail(f"{language} 29068117 PDP still exposes an internal fitment-evidence note.")
        if language == "en" and expected_related_description not in html.unescape(related_pdp):
            fail("the English 29068117 PDP must display its corrected Tata 2515/3515 description.")

        if SKU not in lpt_vehicle_page or RELATED_SKU not in lpt_vehicle_page:
            fail(f"{language} Tata LPT page must include both owner-approved family applications.")

    print("TVS Girling 29068161/29068117 fitment guard passed across source data and en/hi/bn pages.")


if __name__ == "__main__":
    main()
