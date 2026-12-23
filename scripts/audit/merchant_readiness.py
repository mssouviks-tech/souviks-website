#!/usr/bin/env python3
"""Report Merchant Center structured-data readiness from the generated catalogue.

This is a diagnostic, not a Merchant Center approval test. It validates visible
price and Product/Offer parity, then reports missing source data and policy
markup separately. It never infers stock, condition, GTIN, shipping or returns.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
BASE = "https://www.souviks.co.in"
LANGUAGES = ("en", "hi", "bn")
JSONLD_RE = re.compile(
    r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
    re.I | re.S,
)
ROBOTS_RE = re.compile(
    r'<meta\b(?=[^>]*\bname=["\']robots["\'])(?=[^>]*\bcontent=["\']([^"\']*)["\'])[^>]*>',
    re.I | re.S,
)
VISIBLE_SELLING_RE = re.compile(
    r'<div\b(?=[^>]*\bclass=["\'][^"\']*\bpdp-price-selling\b[^"\']*["\'])[^>]*>(.*?)</div>',
    re.I | re.S,
)
VISIBLE_PRICE_RE = re.compile(
    r'<(?:span|div)\b(?=[^>]*\bclass=["\'][^"\']*\bpdp-price-value\b[^"\']*["\'])[^>]*>(.*?)</(?:span|div)>',
    re.I | re.S,
)
TAG_RE = re.compile(r"<[^>]+>")
SPACE_RE = re.compile(r"\s+")

CATALOGUE_SCRIPTS = str(ROOT / "scripts" / "catalogue")
if CATALOGUE_SCRIPTS not in sys.path:
    sys.path.insert(0, CATALOGUE_SCRIPTS)

from product_seo import schema_availability_url, schema_item_condition_url  # noqa: E402


def clean_text(value: Any) -> str:
    return SPACE_RE.sub(" ", TAG_RE.sub(" ", str(value or ""))).strip()


def money(value: Any) -> Decimal | None:
    """Parse a numeric JSON value or a visible price string without rounding."""
    if value is None or isinstance(value, bool):
        return None
    raw = str(value).strip().replace(",", "")
    raw = raw.replace("₹", "").replace("INR", "").strip()
    match = re.search(r"-?\d+(?:\.\d+)?", raw)
    if not match:
        return None
    try:
        parsed = Decimal(match.group(0))
    except InvalidOperation:
        return None
    return parsed if parsed.is_finite() else None


def jsonld_nodes(page: str) -> tuple[list[dict[str, Any]], list[str]]:
    nodes: list[dict[str, Any]] = []
    errors: list[str] = []
    for index, block in enumerate(JSONLD_RE.findall(page), start=1):
        try:
            value = json.loads(block.strip())
        except json.JSONDecodeError as exc:
            errors.append(f"invalid JSON-LD block {index}: {exc}")
            continue
        if isinstance(value, dict) and isinstance(value.get("@graph"), list):
            nodes.extend(node for node in value["@graph"] if isinstance(node, dict))
        elif isinstance(value, dict):
            nodes.append(value)
    return nodes, errors


def types(node: dict[str, Any]) -> set[str]:
    value = node.get("@type")
    if isinstance(value, list):
        return {str(item) for item in value}
    return {str(value)} if value else set()


def catalogue_price(product: dict[str, Any]) -> Decimal | None:
    return money(product.get("selling_price"))


def catalogue_mpn_value(product: dict[str, Any]) -> str:
    """Return only an explicit catalogue identifier used by the current MPN check.

    Never derive MPN from the Souviks internal SKU, HSN, GTIN, OEM lists,
    alternate references or cross-reference arrays.
    """
    if product.get("suppress_product_schema_identifiers") is True:
        return ""
    if product.get("manufacturer_part_number_is_composite"):
        raw = product.get("manufacturer_part_number")
    else:
        raw = (
            product.get("part_number")
            or product.get("partNumber")
            or product.get("manufacturer_part_number")
        )
    return SPACE_RE.sub(" ", str(raw or "").strip())


def _text_values(value: Any) -> list[str]:
    values = value if isinstance(value, list) else [value]
    return [clean_text(item) for item in values if clean_text(item)]


def build_mpn_review_queue(products: Any) -> dict[str, Any]:
    """Build an audit-only SKU queue for active products without an explicit MPN."""
    rows = []
    for product in products or []:
        if not isinstance(product, dict) or product.get("active") is False:
            continue
        product_id = clean_text(product.get("id"))
        if not product_id or catalogue_mpn_value(product):
            continue

        invoice_status = clean_text(product.get("hsn_supplier_invoice_match_status")).casefold()
        stock_status = clean_text(product.get("hsn_stock_reference_status")).casefold()
        invoice_names = _text_values(product.get("hsn_supplier_invoice_source_names"))
        invoice_files = _text_values(product.get("hsn_supplier_invoice_source_file"))
        stock_files = _text_values(product.get("hsn_stock_reference_source_files"))
        try:
            stock_record_count = max(0, int(product.get("hsn_stock_reference_record_count") or 0))
        except (TypeError, ValueError):
            stock_record_count = 0

        rows.append({
            "product_id": product_id,
            "slug": clean_text(product.get("slug")),
            "brand": clean_text(product.get("brand_name") or product.get("brand")),
            "product_name": clean_text(product.get("product_name") or product.get("name")),
            "category": clean_text(product.get("category_name") or product.get("category")),
            "subcategory": clean_text(product.get("subcategory_name") or product.get("subcategory")),
            "supplier_invoice_match_status": invoice_status or "not_recorded",
            "supplier_invoice_source_file": invoice_files[0] if invoice_files else None,
            "supplier_invoice_source_descriptions": invoice_names,
            "hsn_stock_reference_status": stock_status or "not_recorded",
            "hsn_stock_reference_record_count": stock_record_count,
            "hsn_stock_reference_source_files": stock_files,
            "mpn_candidate": None,
            "review_status": "awaiting_manufacturer_or_supplier_evidence",
            "review_note": (
                "Product-name reconciliation and HSN stock-reference status do not establish "
                "a manufacturer part number. Obtain a manufacturer catalogue, supplier product "
                "master, or readable product/pack label before updating the catalogue."
            ),
        })

    rows.sort(key=lambda row: (
        row["brand"].casefold(),
        row["product_name"].casefold(),
        row["product_id"],
    ))
    brand_counts = Counter(row["brand"] or "Unspecified" for row in rows)
    category_counts = Counter(row["category"] or "Unspecified" for row in rows)
    evidence_counts = Counter((
        row["supplier_invoice_match_status"],
        row["hsn_stock_reference_status"],
    ) for row in rows)

    return {
        "summary": {
            "active_products_missing_mpn": len(rows),
            "with_supplier_invoice_match": sum(
                row["supplier_invoice_match_status"] == "matched" for row in rows
            ),
            "with_unique_consistent_hsn_stock_reference": sum(
                row["hsn_stock_reference_status"] == "unique_consistent" for row in rows
            ),
            "not_in_hsn_stock_reference_source": sum(
                row["hsn_stock_reference_status"] == "not_in_source" for row in rows
            ),
            "with_no_mpn_candidate": sum(row["mpn_candidate"] is None for row in rows),
        },
        "evidence_intersections": [
            {
                "supplier_invoice_match_status": invoice_status,
                "hsn_stock_reference_status": stock_status,
                "count": count,
            }
            for (invoice_status, stock_status), count in sorted(evidence_counts.items())
        ],
        "by_brand": [
            {"brand": label, "count": count}
            for label, count in sorted(brand_counts.items(), key=lambda item: (-item[1], item[0].casefold()))
        ],
        "by_category": [
            {"category": label, "count": count}
            for label, count in sorted(category_counts.items(), key=lambda item: (-item[1], item[0].casefold()))
        ],
        "items": rows,
        "scope_note": (
            "Internal audit queue only. It does not alter catalogue values or emit MPN markup. "
            "HSN invoice and stock-reference fields are provenance indicators, not manufacturer "
            "part-number evidence."
        ),
    }


def visible_price(page: str) -> Decimal | None:
    block = VISIBLE_SELLING_RE.search(page)
    if not block:
        return None
    value = VISIBLE_PRICE_RE.search(block.group(1))
    if not value:
        return None
    return money(clean_text(value.group(1)))


def has_explicit_gtin(product: dict[str, Any], product_node: dict[str, Any]) -> bool:
    fields = ("gtin", "gtin8", "gtin12", "gtin13", "gtin14", "ean", "upc", "barcode")
    source_values = [product.get(key) for key in fields]
    schema_values = [product_node.get(key) for key in fields]
    return any(str(value or "").strip() for value in source_values + schema_values)


def has_explicit_condition(product: dict[str, Any], product_node: dict[str, Any], offers: list[dict[str, Any]]) -> bool:
    expected = schema_item_condition_url(product)
    if not expected:
        return False
    if str(product_node.get("itemCondition") or "").strip() == expected:
        return True
    return any(str(offer.get("itemCondition") or "").strip() == expected for offer in offers)


def expected_image(product: dict[str, Any]) -> str:
    value = str(product.get("image_url") or "").strip()
    if value and not value.endswith("/placeholder.webp"):
        return BASE + value if value.startswith("/") else value
    folder = str(product.get("image_folder") or product.get("id") or "").strip()
    gallery = product.get("gallery") or []
    if folder and isinstance(gallery, list) and gallery:
        return f"{BASE}/assets/images/products/{folder}/{str(gallery[0]).strip()}"
    return ""


def product_pages() -> list[Path]:
    paths: list[Path] = []
    for language in LANGUAGES:
        directory = ROOT / language / "products"
        if directory.is_dir():
            paths.extend(sorted(directory.glob("*.html")))
    return paths


def load_catalogue() -> tuple[dict[str, dict[str, Any]], dict[str, list[dict[str, Any]]]]:
    path = ROOT / "assets" / "data" / "catalogue-index.json"
    rows = json.loads(path.read_text(encoding="utf-8"))
    by_slug: dict[str, list[dict[str, Any]]] = {}
    by_id: dict[str, dict[str, Any]] = {}
    for row in rows:
        if not isinstance(row, dict) or not row.get("id") or row.get("active") is False:
            continue
        by_id[str(row["id"]).strip()] = row
        slug = str(row.get("slug") or "").strip()
        if slug:
            by_slug.setdefault(slug, []).append(row)
    apply_product_schema_identity_suppressions(by_id)
    return by_id, by_slug


def apply_product_schema_identity_suppressions(catalogue_by_id: dict[str, dict[str, Any]]) -> None:
    """Apply reviewed public-identity suppressions before auditing generated Product.mpn.

    The canonical catalogue index retains internal references for reconciliation.
    The public Product schema must follow the separately reviewed suppression manifest.
    """
    manifest_path = ROOT / "assets" / "data" / "product-schema-identity-suppressions-2026-12-22.json"
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Invalid Product schema identity suppression manifest: {exc}") from exc

    records = manifest.get("records") if isinstance(manifest, dict) else None
    if (
        not isinstance(manifest, dict)
        or manifest.get("schema_version") != 1
        or manifest.get("reviewed_on") != "2026-12-23"
        or manifest.get("scope") != "suppress_unverified_conflicting_product_schema_identifiers"
        or not isinstance(records, list)
        or len(records) != manifest.get("record_count")
    ):
        raise ValueError("Product schema identity suppression manifest has an unsupported schema or record count")

    seen: set[str] = set()
    for record in records:
        if not isinstance(record, dict):
            raise ValueError("Every Product schema identity suppression record must be an object")
        product_id = str(record.get("product_id") or "").strip()
        conflicting_id = str(record.get("conflicting_product_id") or "").strip()
        if not product_id or product_id in seen or product_id == conflicting_id:
            raise ValueError(f"Invalid or duplicate Product schema identity suppression record: {product_id!r}")
        seen.add(product_id)

        product = catalogue_by_id.get(product_id)
        if product is None:
            raise ValueError(f"Product schema identity suppression references unknown SKU: {product_id!r}")

        product_name = str(product.get("product_name") or product.get("name") or "").strip()
        brand = str(product.get("brand_name") or product.get("brand") or "").strip()
        part_number = str(product.get("part_number") or product.get("partNumber") or "").strip()
        if (
            brand != str(record.get("expected_brand") or "").strip()
            or product_name != str(record.get("expected_product_name") or "").strip()
            or part_number != str(record.get("expected_part_number") or "").strip()
            or not str(record.get("reason") or "").strip()
        ):
            raise ValueError(f"Product schema identity suppression evidence no longer matches the catalogue for {product_id}")

        if conflicting_id:
            conflicting = catalogue_by_id.get(conflicting_id)
            if conflicting is None:
                raise ValueError(f"Product schema identity suppression references unknown conflicting SKU: {conflicting_id!r}")
            conflicting_name = str(conflicting.get("product_name") or conflicting.get("name") or "").strip()
            conflicting_brand = str(conflicting.get("brand_name") or conflicting.get("brand") or "").strip()
            conflicting_part = str(conflicting.get("part_number") or conflicting.get("partNumber") or "").strip()
            if (
                conflicting_name != str(record.get("conflicting_product_name") or "").strip()
                or conflicting_brand != brand
                or conflicting_part != part_number
            ):
                raise ValueError(
                    f"Conflicting Product schema identity evidence no longer matches the catalogue for {product_id}"
                )
        elif record.get("conflicting_product_name"):
            raise ValueError(f"Suppression record for {product_id} has a conflicting product name without a conflicting SKU")

        product["suppress_public_part_number"] = True
        product["suppress_product_schema_identifiers"] = True



def inspect_product_page(path: Path, product: dict[str, Any]) -> dict[str, Any]:
    page = path.read_text(encoding="utf-8", errors="ignore")
    nodes, parse_errors = jsonld_nodes(page)
    product_nodes = [node for node in nodes if "Product" in types(node)]
    canonical_match = re.search(
        r'<link\b(?=[^>]*\brel=["\']canonical["\'])(?=[^>]*\bhref=["\']([^"\']+)["\'])[^>]*>',
        page,
        re.I | re.S,
    )
    canonical = canonical_match.group(1).strip() if canonical_match else ""
    robots = ROBOTS_RE.search(page)
    noindex = bool(robots and "noindex" in robots.group(1).casefold())
    errors = list(parse_errors)

    if len(product_nodes) != 1:
        errors.append(f"expected exactly one Product JSON-LD node, found {len(product_nodes)}")

    product_node = product_nodes[0] if product_nodes else {}
    raw_offers = product_node.get("offers")
    if isinstance(raw_offers, dict):
        offers = [raw_offers]
    elif isinstance(raw_offers, list):
        offers = [offer for offer in raw_offers if isinstance(offer, dict)]
    else:
        offers = []

    price = catalogue_price(product)
    schema_offer = offers[0] if len(offers) == 1 else {}
    schema_price = money(schema_offer.get("price")) if schema_offer else None
    shown_price = visible_price(page)
    positive_catalogue_price = price is not None and price > 0

    if not noindex:
        if not canonical:
            errors.append("indexable product page has no canonical URL")
        else:
            parsed = urlparse(canonical)
            if parsed.scheme != "https" or parsed.netloc != "www.souviks.co.in":
                errors.append(f"canonical is not the production HTTPS host: {canonical}")
        if price is not None and price <= 0:
            errors.append(f"catalogue selling_price is not positive: {price}")
        if positive_catalogue_price:
            if len(offers) != 1:
                errors.append(f"priced product must expose one Offer; found {len(offers)}")
            if schema_price is None or schema_price <= 0:
                errors.append(f"Offer price is missing or non-positive: {schema_offer.get('price')!r}")
            elif schema_price != price:
                errors.append(f"Offer price {schema_price} does not match catalogue selling_price {price}")
            if schema_offer.get("priceCurrency") != "INR":
                errors.append(f"Offer.priceCurrency must be INR, found {schema_offer.get('priceCurrency')!r}")
            if shown_price is None:
                errors.append("catalogue-priced product has no parseable visible PDP selling price")
            elif shown_price != price:
                errors.append(f"visible PDP price {shown_price} does not match catalogue selling_price {price}")
            if schema_price is not None and shown_price is not None and schema_price != shown_price:
                errors.append(f"Offer price {schema_price} does not match visible PDP price {shown_price}")
        elif offers:
            errors.append("Offer exists although the catalogue has no positive selling_price")

    expected_availability = schema_availability_url(product)
    actual_availability = str(schema_offer.get("availability") or "").strip() if schema_offer else ""
    if actual_availability and not expected_availability:
        errors.append("Offer declares availability without an explicit recognized catalogue stock state")
    elif expected_availability and not actual_availability and (positive_catalogue_price or offers):
        errors.append("explicit catalogue availability is missing from the Offer")
    elif actual_availability and actual_availability != expected_availability:
        errors.append("Offer availability does not match the explicit catalogue stock state")

    expected_condition = schema_item_condition_url(product)
    actual_condition = str(schema_offer.get("itemCondition") or "").strip() if schema_offer else ""
    if actual_condition and not expected_condition:
        errors.append("Offer declares itemCondition without an explicit recognized catalogue condition")
    elif expected_condition and positive_catalogue_price and not actual_condition:
        errors.append("explicit catalogue condition is missing from the Offer")
    elif actual_condition and actual_condition != expected_condition:
        errors.append("Offer itemCondition does not match the explicit catalogue condition")

    if not positive_catalogue_price and shown_price is not None and not noindex:
        errors.append(f"catalogue has no positive selling_price but the PDP visibly shows {shown_price}")

    image = product_node.get("image")
    image_values = [image] if isinstance(image, str) else [str(item) for item in image if item] if isinstance(image, list) else []
    if not noindex and product_nodes and not image_values:
        errors.append("Product.image is missing")
    catalogue_image = expected_image(product)
    image_matches_catalogue = bool(
        image_values and catalogue_image and image_values[0].rstrip("/") == catalogue_image.rstrip("/")
    )
    if not noindex and catalogue_image and image_values and not image_matches_catalogue:
        errors.append("first Product.image does not match the catalogue primary image")

    expected_sku = str(product.get("id") or "").strip()
    schema_sku = str(product_node.get("sku") or "").strip()
    if not noindex and expected_sku and schema_sku != expected_sku:
        errors.append(f"Product.sku {schema_sku!r} does not match catalogue ID {expected_sku!r}")

    expected_mpn = catalogue_mpn_value(product)
    schema_mpn = SPACE_RE.sub(" ", str(product_node.get("mpn") or "").strip())
    if not noindex and product.get("suppress_product_schema_identifiers") is True:
        if "mpn" in product_node:
            errors.append("Product.mpn must be omitted because Product schema identifier suppression is active")
        if "identifier" in product_node:
            errors.append("Product.identifier must be omitted because Product schema identifier suppression is active")
    elif not noindex and expected_mpn and schema_mpn != expected_mpn:
        errors.append(f"Product.mpn {schema_mpn!r} does not match catalogue part number {expected_mpn!r}")
    gtin_present = has_explicit_gtin(product, product_node)
    condition_present = has_explicit_condition(product, product_node, offers)
    explicit_availability = bool(expected_availability and actual_availability == expected_availability)
    shipping_details_present = bool(schema_offer.get("shippingDetails") or product_node.get("shippingDetails"))
    return_policy_present = bool(
        schema_offer.get("hasMerchantReturnPolicy")
        or product_node.get("hasMerchantReturnPolicy")
    )

    return {
        "product_id": expected_sku,
        "path": path.relative_to(ROOT).as_posix(),
        "indexable": not noindex,
        "product_schema_present": len(product_nodes) == 1,
        "catalogue_has_positive_price": positive_catalogue_price,
        "single_offer_present": len(offers) == 1,
        "offer_price_matches_catalogue": bool(positive_catalogue_price and schema_price == price),
        "visible_price_matches_catalogue": bool(positive_catalogue_price and shown_price == price),
        "explicit_availability_present": explicit_availability,
        "item_condition_present": condition_present,
        "gtin_present": gtin_present,
        "mpn_present": bool(expected_mpn and schema_mpn),
        "product_image_present": bool(image_values),
        "primary_image_matches_catalogue": image_matches_catalogue,
        "shipping_details_present": shipping_details_present,
        "merchant_return_policy_present": return_policy_present,
        "errors": errors,
    }


def inspect_organization_policy() -> dict[str, bool]:
    homepage = (ROOT / "index.html").read_text(encoding="utf-8", errors="ignore")
    nodes, _ = jsonld_nodes(homepage)
    organizations = [node for node in nodes if types(node).intersection({"Organization", "LocalBusiness"})]
    return {
        "organization_schema_present": bool(organizations),
        "organization_merchant_return_policy_present": any(
            bool(node.get("hasMerchantReturnPolicy")) for node in organizations
        ),
        "organization_shipping_policy_present": any(
            bool(node.get("hasShippingService") or node.get("shippingDetails")) for node in organizations
        ),
    }


def unique_product_rows(rows: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    """Select one canonical report row per SKU, preferring its English PDP."""
    selected: dict[str, dict[str, Any]] = {}
    for row in rows:
        product_id = str(row.get("product_id") or "").strip()
        if not product_id:
            continue
        previous = selected.get(product_id)
        if previous is None or (
            str(row.get("path") or "").startswith("en/")
            and not str(previous.get("path") or "").startswith("en/")
        ):
            selected[product_id] = row
    return selected


def build_report() -> dict[str, Any]:
    by_id, by_slug = load_catalogue()
    rows: list[dict[str, Any]] = []
    unmatched: list[str] = []
    duplicate_slug_pages: list[str] = []
    for path in product_pages():
        slug = path.stem
        matches = by_slug.get(slug, [])
        if len(matches) != 1:
            (duplicate_slug_pages if len(matches) > 1 else unmatched).append(path.relative_to(ROOT).as_posix())
            continue
        rows.append(inspect_product_page(path, matches[0]))

    indexable = [row for row in rows if row["indexable"]]
    counts = {
        "active_catalogue_products": len(by_id),
        "generated_product_pages": len(rows) + len(unmatched) + len(duplicate_slug_pages),
        "matched_generated_product_pages": len(rows),
        "indexable_matched_product_pages": len(indexable),
        "product_schema_pages": sum(row["product_schema_present"] for row in indexable),
        "priced_catalogue_pages": sum(row["catalogue_has_positive_price"] for row in indexable),
        "single_offer_pages": sum(row["single_offer_present"] for row in indexable),
        "offer_price_matches_catalogue": sum(row["offer_price_matches_catalogue"] for row in indexable),
        "visible_price_matches_catalogue": sum(row["visible_price_matches_catalogue"] for row in indexable),
        "explicit_availability_pages": sum(row["explicit_availability_present"] for row in indexable),
        "item_condition_pages": sum(row["item_condition_present"] for row in indexable),
        "gtin_pages": sum(row["gtin_present"] for row in indexable),
        "mpn_pages": sum(row["mpn_present"] for row in indexable),
        "product_image_pages": sum(row["product_image_present"] for row in indexable),
        "primary_image_matches_catalogue": sum(row["primary_image_matches_catalogue"] for row in indexable),
        "offer_shipping_details_pages": sum(row["shipping_details_present"] for row in indexable),
        "offer_return_policy_pages": sum(row["merchant_return_policy_present"] for row in indexable),
        "pages_with_errors": sum(bool(row["errors"]) for row in indexable),
        "hard_error_count": sum(len(row["errors"]) for row in indexable),
    }
    policy = inspect_organization_policy()
    unique_rows = unique_product_rows(indexable)
    mpn_review_queue = build_mpn_review_queue(by_id.values())
    unique_summary = {
        "unique_indexable_catalogue_products": len(unique_rows),
        "unique_products_with_positive_price": sum(row["catalogue_has_positive_price"] for row in unique_rows.values()),
        "unique_products_without_positive_price": sum(not row["catalogue_has_positive_price"] for row in unique_rows.values()),
        "unique_products_with_explicit_availability": sum(row["explicit_availability_present"] for row in unique_rows.values()),
        "unique_products_with_item_condition": sum(row["item_condition_present"] for row in unique_rows.values()),
        "unique_products_with_gtin": sum(row["gtin_present"] for row in unique_rows.values()),
        "unique_products_with_mpn": sum(row["mpn_present"] for row in unique_rows.values()),
        "unique_products_with_shipping_details": sum(row["shipping_details_present"] for row in unique_rows.values()),
        "unique_products_with_return_policy": sum(row["merchant_return_policy_present"] for row in unique_rows.values()),
    }
    unpriced_products = [
        {"product_id": product_id, "english_page": row["path"]}
        for product_id, row in sorted(unique_rows.items())
        if not row["catalogue_has_positive_price"] and row["path"].startswith("en/")
    ]
    all_errors = [
        {"path": row["path"], "product_id": row["product_id"], "messages": row["errors"]}
        for row in indexable if row["errors"]
    ]
    return {
        "schema_version": 1,
        "assessment": "diagnostic_only_not_a_Merchant_Center_approval",
        "summary": counts,
        "unique_product_summary": unique_summary,
        "mpn_review_queue": mpn_review_queue,
        "unpriced_products": unpriced_products,
        "organization_policy": policy,
        "coverage_gaps": {
            "offer_pages_without_explicit_availability": counts["single_offer_pages"] - counts["explicit_availability_pages"],
            "offer_pages_without_item_condition": counts["single_offer_pages"] - counts["item_condition_pages"],
            "product_pages_without_gtin": counts["indexable_matched_product_pages"] - counts["gtin_pages"],
            "product_pages_without_mpn": counts["indexable_matched_product_pages"] - counts["mpn_pages"],
            "offer_pages_without_shipping_details": counts["single_offer_pages"] - counts["offer_shipping_details_pages"],
            "offer_pages_without_return_policy": counts["single_offer_pages"] - counts["offer_return_policy_pages"],
            "unique_products_without_positive_price": unique_summary["unique_products_without_positive_price"],
            "unique_products_without_explicit_availability": unique_summary["unique_indexable_catalogue_products"] - unique_summary["unique_products_with_explicit_availability"],
            "unique_products_without_item_condition": unique_summary["unique_indexable_catalogue_products"] - unique_summary["unique_products_with_item_condition"],
            "unique_products_without_gtin": unique_summary["unique_indexable_catalogue_products"] - unique_summary["unique_products_with_gtin"],
            "unique_products_without_mpn": unique_summary["unique_indexable_catalogue_products"] - unique_summary["unique_products_with_mpn"],
            "organization_return_policy_missing": not policy["organization_merchant_return_policy_present"],
            "organization_shipping_policy_missing": not policy["organization_shipping_policy_present"],
        },
        "unmatched_generated_pages": unmatched,
        "duplicate_slug_pages": duplicate_slug_pages,
        "blocking_errors": all_errors,
        "notes": [
            "Availability is counted only when backed by an explicit recognized catalogue stock state; active catalogue status, a price, or an Add to Cart button is not stock evidence.",
            "Condition and GTIN are counted only when explicitly supplied in catalogue data or Product/Offer JSON-LD; no defaults are inferred.",
            "Shipping and returns markup are reported as coverage gaps. Their values require approved, machine-readable commercial policy data.",
            "This report does not inspect Merchant Center diagnostics, account disapprovals, feed matching or Google URL Inspection.",
            "MPN review queue entries are audit-only; internal SKUs, HSN values, invoice descriptions, OEM lists and cross-references are not promoted to Product.mpn.",
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--report-file", type=Path, help="Optional JSON report output path.")
    args = parser.parse_args()
    report = build_report()
    print("Merchant Center readiness diagnostic:")
    print(json.dumps(report["summary"], sort_keys=True))
    print("Policy coverage:")
    print(json.dumps(report["organization_policy"], sort_keys=True))
    gaps = report["coverage_gaps"]
    print("Coverage gaps:")
    print(json.dumps(gaps, sort_keys=True))
    if args.report_file:
        args.report_file.parent.mkdir(parents=True, exist_ok=True)
        args.report_file.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Merchant readiness report written to {args.report_file}")
    if report["blocking_errors"]:
        print(f"Merchant readiness audit found {len(report['blocking_errors'])} page(s) with price/schema parity errors.")
        for issue in report["blocking_errors"][:100]:
            print(f"[FAIL] {issue['path']}: {'; '.join(issue['messages'])}")
        return 1
    print("Merchant readiness diagnostic completed with no hard price/schema parity errors.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
