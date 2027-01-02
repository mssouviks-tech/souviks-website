#!/usr/bin/env python3
"""Apply owner-approved JAI and Toyo source prices while preserving website discounts."""
from __future__ import annotations
import json
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
MANIFEST_PATH = ROOT / "assets" / "data" / "jai-toyo-pricing-overrides-2027-01-02.json"

def _text(value: Any) -> str:
    return str(value or "").strip()

def _brand(value: Any) -> str:
    return _text(value).casefold()

def _discount(product: dict[str, Any], product_id: str) -> int:
    raw = product.get("discount_percent")
    if raw is None:
        raw = product.get("discountPercent")
    try:
        value = int(raw)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"{product_id}: missing or invalid website discount") from exc
    if not 0 <= value < 100:
        raise ValueError(f"{product_id}: discount must be between 0 and 99")
    if product.get("discount_percent") is not None and product.get("discountPercent") is not None:
        if int(product["discount_percent"]) != int(product["discountPercent"]):
            raise ValueError(f"{product_id}: discount aliases differ")
    return value

def _mrp(selling: int, discount: int) -> int:
    value = Decimal(selling) * Decimal(100) / Decimal(100 - discount)
    return int(value.quantize(Decimal("1"), rounding=ROUND_HALF_UP))

def apply_jai_toyo_pricing_overrides(catalogue: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Apply source prices after catalogue imports and before public projections."""
    try:
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Cannot load JAI/Toyo pricing manifest: {exc}") from exc

    records = manifest.get("records") if isinstance(manifest, dict) else None
    excluded = manifest.get("excluded") if isinstance(manifest, dict) else None
    if (
        not isinstance(manifest, dict)
        or manifest.get("schema_version") != 1
        or manifest.get("updated_on") != "2027-01-02"
        or not isinstance(records, list)
        or not isinstance(excluded, list)
        or len(records) != 60
        or len(excluded) != 46
        or manifest.get("record_count") != 60
        or manifest.get("excluded_count") != 46
    ):
        raise ValueError("JAI/Toyo pricing manifest has an unsupported schema or record count")

    sources = manifest.get("source_documents")
    source_by_id = {
        _text(item.get("id")): item
        for item in sources or []
        if isinstance(item, dict) and _text(item.get("id"))
    }
    if set(source_by_id) != {"jai", "toyo"}:
        raise ValueError("JAI/Toyo source-document records are invalid")

    by_id = {
        _text(p.get("id")): p for p in catalogue
        if isinstance(p, dict) and _text(p.get("id"))
    }
    brand_counts = Counter(
        _brand(p.get("brand_name") or p.get("brand"))
        for p in catalogue if isinstance(p, dict)
        and _brand(p.get("brand_name") or p.get("brand")) in {"jai", "toyo"}
    )
    expected_counts = {
        "jai": int(manifest["catalogue_coverage_counts"]["JAI"]),
        "toyo": int(manifest["catalogue_coverage_counts"]["Toyo"]),
    }
    if dict(brand_counts) != expected_counts:
        raise ValueError(f"JAI/Toyo catalogue coverage changed: {dict(brand_counts)}")

    jai_leaf_ids = {
        _text(p.get("id")) for p in catalogue if isinstance(p, dict)
        and _brand(p.get("brand_name") or p.get("brand")) == "jai"
        and _text(p.get("subcategory_name") or p.get("subcategory")).casefold() == "leaf spring"
    }
    priced_jai_ids = {
        _text(r.get("product_id")) for r in records
        if _brand(r.get("expected_brand")) == "jai"
    }
    excluded_jai_leaf_ids = {
        _text(r.get("product_id")) for r in excluded
        if _brand(r.get("expected_brand")) == "jai"
        and _text(by_id.get(_text(r.get("product_id")), {}).get("subcategory_name")
                  or by_id.get(_text(r.get("product_id")), {}).get("subcategory")).casefold() == "leaf spring"
    }
    if len(jai_leaf_ids) != 54 or priced_jai_ids != jai_leaf_ids or excluded_jai_leaf_ids:
        raise ValueError(
            "All 54 JAI Leaf Spring catalogue listings must be priced from the SPD JAI list. "
            f"catalogue={len(jai_leaf_ids)}, priced={len(priced_jai_ids)}, excluded_leaf={sorted(excluded_jai_leaf_ids)}"
        )

    included_ids = [_text(r.get("product_id")) for r in records]
    held_ids = [_text(r.get("product_id")) for r in excluded]
    if (
        any(not x for x in included_ids + held_ids)
        or len(set(included_ids)) != len(included_ids)
        or len(set(held_ids)) != len(held_ids)
        or set(included_ids) & set(held_ids)
    ):
        raise ValueError("JAI/Toyo pricing manifest contains duplicate product IDs")
    target_ids = {
        _text(p.get("id")) for p in catalogue if isinstance(p, dict)
        and _brand(p.get("brand_name") or p.get("brand")) in {"jai", "toyo"}
    }
    if set(included_ids) | set(held_ids) != target_ids:
        raise ValueError("JAI/Toyo manifest no longer accounts for every brand listing")

    applied: list[dict[str, Any]] = []
    for record in records:
        product_id = _text(record.get("product_id"))
        product = by_id.get(product_id)
        if product is None:
            raise ValueError(f"{product_id}: unknown product ID")
        if _brand(product.get("brand_name") or product.get("brand")) != _brand(record.get("expected_brand")):
            raise ValueError(f"{product_id}: brand changed")
        part = _text(product.get("part_number") or product.get("partNumber"))
        if part != _text(record.get("expected_part_number")):
            raise ValueError(f"{product_id}: part number changed: {part!r}")
        name = _text(product.get("product_name") or product.get("name"))
        if name != _text(record.get("expected_product_name")):
            raise ValueError(f"{product_id}: product name changed")
        discount = _discount(product, product_id)
        approved_discount = int(record.get("website_discount_percent"))
        if discount != approved_discount:
            raise ValueError(f"{product_id}: website discount changed from approved {approved_discount}% to {discount}%")

        selling = int(record.get("source_selling_price"))
        expected_mrp = int(record.get("expected_new_mrp"))
        if selling <= 0 or _mrp(selling, discount) != expected_mrp:
            raise ValueError(f"{product_id}: incorrect source selling price or derived MRP")
        source = source_by_id.get(_text(record.get("source_document_id")))
        if not source or _text(source.get("effective_date")) != _text(record.get("source_effective_date")):
            raise ValueError(f"{product_id}: source document/date mismatch")
        if not _text(record.get("source_code")) or not _text(record.get("source_column")):
            raise ValueError(f"{product_id}: source code and leaf-position column are required")

        product["selling_price"] = selling
        product["mrp"] = expected_mrp
        product["discount_percent"] = discount
        product["discountPercent"] = discount
        product["pricing_source_document"] = _text(source.get("title"))
        product["pricing_source_effective_date"] = _text(source.get("effective_date"))
        product["pricing_source_code"] = _text(record.get("source_code"))
        product["pricing_source_column"] = _text(record.get("source_column"))
        product["pricing_source_page"] = int(record.get("source_page"))
        product["catalogue_updated_at"] = manifest["updated_on"]
        applied.append({
            "id": product_id, "selling_price": selling,
            "mrp": expected_mrp, "discount_percent": discount
        })

    for record in excluded:
        product_id = _text(record.get("product_id"))
        product = by_id.get(product_id)
        if product is None:
            raise ValueError(f"{product_id}: held product is missing")
        if _brand(product.get("brand_name") or product.get("brand")) != _brand(record.get("expected_brand")):
            raise ValueError(f"{product_id}: held product brand changed")
        if _text(product.get("part_number") or product.get("partNumber")) != _text(record.get("expected_part_number")):
            raise ValueError(f"{product_id}: held product part number changed")
        if _text(product.get("product_name") or product.get("name")) != _text(record.get("expected_product_name")):
            raise ValueError(f"{product_id}: held product name changed")
        if not _text(record.get("reason")):
            raise ValueError(f"{product_id}: held product needs an explicit reason")

    print(
        "JAI/Toyo source-price overlay applied: "
        f"{sum(_brand(x['expected_brand']) == 'jai' for x in records)} JAI + "
        f"{sum(_brand(x['expected_brand']) == 'toyo' for x in records)} Toyo; "
        f"{len(excluded)} held; website discounts preserved."
    )
    return applied
