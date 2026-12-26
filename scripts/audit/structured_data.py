#!/usr/bin/env python3
"""Validate generated JSON-LD, canonical alignment and Product data parity."""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import date
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE_SCRIPTS = str(ROOT / "scripts" / "catalogue")
if CATALOGUE_SCRIPTS not in sys.path:
    sys.path.insert(0, CATALOGUE_SCRIPTS)

from product_seo import schema_availability_url, schema_item_condition_url

BASE = "https://www.souviks.co.in"
CANONICAL_RE = re.compile(r'<link\b[^>]*\brel=["\']canonical["\'][^>]*\bhref=["\']([^"\']+)["\']', re.I | re.S)
JSONLD_RE = re.compile(r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', re.I | re.S)
PRODUCT_DATA_RE = re.compile(r'window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});', re.I | re.S)


def fail(errors: list[str]) -> None:
    if not errors:
        return
    print("\n".join(errors[:300]))
    if len(errors) > 300:
        print(f"... and {len(errors) - 300} more errors")
    raise SystemExit(1)


def load_catalogue() -> dict[str, dict]:
    path = ROOT / "assets/data/catalogue-index.json"
    raw = path.read_text(encoding="utf-8")
    if not raw.strip():
        raise SystemExit(f"Empty catalogue file: {path}")
    rows = json.loads(raw)
    catalogue = {str(row.get("id")).strip(): row for row in rows if row.get("id") and row.get("active") is not False}
    suppression_path = ROOT / "assets/data/product-schema-identity-suppressions-2026-12-22.json"
    try:
        suppression = json.loads(suppression_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid Product schema identity suppression manifest: {exc}")
    records = suppression.get("records") if isinstance(suppression, dict) else None
    reviewed_on = suppression.get("reviewed_on") if isinstance(suppression, dict) else None
    try:
        valid_reviewed_on = isinstance(reviewed_on, str) and date.fromisoformat(reviewed_on).isoformat() == reviewed_on
    except ValueError:
        valid_reviewed_on = False
    if (
        not isinstance(suppression, dict)
        or suppression.get("schema_version") != 1
        or not valid_reviewed_on
        or suppression.get("scope") != "suppress_unverified_conflicting_product_schema_identifiers"
        or not isinstance(records, list)
        or len(records) != suppression.get("record_count")
    ):
        raise SystemExit("Product schema identity suppression manifest has an unsupported schema or record count")
    seen = set()
    for record in records:
        if not isinstance(record, dict):
            raise SystemExit("Every Product schema identity suppression record must be an object")
        product_id = str(record.get("product_id") or "").strip()
        conflicting_id = str(record.get("conflicting_product_id") or "").strip()
        expected_brand = str(record.get("expected_brand") or "").strip()
        expected_name = str(record.get("expected_product_name") or "").strip()
        expected_part_number = str(record.get("expected_part_number") or "").strip()
        product = catalogue.get(product_id)
        if (
            not product_id or product_id in seen or product is None
            or not expected_brand or not expected_name or not expected_part_number
            or str(product.get("brand_name") or product.get("brand") or "").strip() != expected_brand
            or str(product.get("product_name") or product.get("name") or "").strip() != expected_name
            or str(product.get("part_number") or product.get("partNumber") or "").strip() != expected_part_number
        ):
            raise SystemExit(f"Product schema identity suppression evidence does not match catalogue for {product_id!r}")

        # A conflicting SKU is optional: some references are unverified without
        # a confirmed duplicate/collision record. When one is supplied, validate
        # its exact identity and reference before suppressing the public identifier.
        if conflicting_id:
            conflicting = catalogue.get(conflicting_id)
            conflicting_name = str(record.get("conflicting_product_name") or "").strip()
            if (
                conflicting is None or not conflicting_name
                or str(conflicting.get("product_name") or conflicting.get("name") or "").strip() != conflicting_name
                or str(conflicting.get("brand_name") or conflicting.get("brand") or "").strip() != expected_brand
                or str(conflicting.get("part_number") or conflicting.get("partNumber") or "").strip() != expected_part_number
            ):
                raise SystemExit(f"Product schema identity conflict evidence does not match catalogue for {product_id!r}")
        elif str(record.get("conflicting_product_name") or "").strip():
            raise SystemExit(f"Product schema identity suppression for {product_id!r} names a conflicting product without its ID")

        seen.add(product_id)
        product["suppress_product_schema_identifiers"] = True
    return catalogue


def schema_nodes(obj):
    graph = obj.get("@graph") if isinstance(obj, dict) else None
    if isinstance(graph, list):
        return [node for node in graph if isinstance(node, dict)]
    return [obj] if isinstance(obj, dict) else []


def schema_types(node: dict) -> set[str]:
    value = node.get("@type")
    if isinstance(value, list):
        return {str(item) for item in value}
    return {str(value)} if value else set()


def normalize_url(value: str) -> str:
    value = value.strip()
    if value.endswith("/") and value != f"{BASE}/":
        return value.rstrip("/")
    return value


def page_path_info(path: Path):
    parts = path.relative_to(ROOT).parts
    if len(parts) == 3 and parts[0] in {"en", "hi", "bn"} and parts[1] == "products":
        return parts[0], Path(parts[2]).stem
    return None, None


def expected_image(product: dict) -> str:
    image_url = str(product.get("image_url") or "").strip()
    if image_url and not image_url.endswith("/placeholder.webp"):
        return BASE + image_url if image_url.startswith("/") else image_url
    folder = str(product.get("image_folder") or product.get("id") or "").strip()
    gallery = product.get("gallery") or []
    if folder and gallery:
        return f"{BASE}/assets/images/products/{folder}/{gallery[0]}"
    return ""


def generated_path_for_url(value: str) -> Path | None:
    parsed = urlparse(value)
    if parsed.scheme != "https" or parsed.netloc != "www.souviks.co.in":
        return None
    parts = [part for part in parsed.path.split("/") if part]
    if not parts:
        return ROOT / "index.html"
    if parts[0] not in {"en", "hi", "bn"}:
        return None
    if len(parts) == 1:
        return ROOT / parts[0] / "index.html"
    if len(parts) == 2:
        return ROOT / parts[0] / f"{parts[1]}.html"
    if len(parts) == 3:
        return ROOT / parts[0] / parts[1] / f"{parts[2]}.html"
    return None


def validate_breadcrumb_node(path: Path, node: dict, canonical: str, errors: list[str]) -> None:
    items = node.get("itemListElement")
    if not isinstance(items, list) or not items:
        errors.append(f"{path}: BreadcrumbList.itemListElement must be a non-empty array")
        return

    for expected_position, item in enumerate(items, start=1):
        if not isinstance(item, dict):
            errors.append(f"{path}: BreadcrumbList item {expected_position} is not an object")
            continue
        if item.get("@type") != "ListItem":
            errors.append(f"{path}: BreadcrumbList item {expected_position} is not a ListItem")
        if item.get("position") != expected_position:
            errors.append(
                f"{path}: BreadcrumbList position {item.get('position')!r} != {expected_position}"
            )
        if not str(item.get("name") or "").strip():
            errors.append(f"{path}: BreadcrumbList item {expected_position} has no name")
        item_url = item.get("item")
        if not isinstance(item_url, str) or not item_url.strip():
            errors.append(f"{path}: BreadcrumbList item {expected_position} has no URL")
        else:
            parsed = urlparse(item_url)
            if parsed.scheme != "https" or parsed.netloc != "www.souviks.co.in":
                errors.append(
                    f"{path}: BreadcrumbList item {expected_position} must use the canonical HTTPS host: {item_url!r}"
                )
            else:
                target = generated_path_for_url(item_url)
                if target is None or not target.is_file():
                    errors.append(
                        f"{path}: BreadcrumbList item {expected_position} points to a non-generated route: {item_url!r}"
                    )

    last_item = items[-1] if isinstance(items[-1], dict) else {}
    last_url = last_item.get("item")
    if canonical and isinstance(last_url, str) and normalize_url(last_url) != normalize_url(canonical):
        errors.append(f"{path}: BreadcrumbList last item {last_url!r} != canonical {canonical!r}")


def walk_schema_images(value):
    found: list[str] = []
    if isinstance(value, dict):
        image = value.get("image")
        if isinstance(image, str):
            found.append(image)
        elif isinstance(image, list):
            found.extend(str(item) for item in image if item)
        for child in value.values():
            if isinstance(child, (dict, list)):
                found.extend(walk_schema_images(child))
    elif isinstance(value, list):
        for child in value:
            if isinstance(child, (dict, list)):
                found.extend(walk_schema_images(child))
    return found


def validate_html(path: Path, catalogue: dict[str, dict], errors: list[str], images: set[str]):
    html = path.read_text(encoding="utf-8", errors="ignore")
    blocks = JSONLD_RE.findall(html)
    if not blocks:
        return

    canonical_match = CANONICAL_RE.search(html)
    canonical = canonical_match.group(1).strip() if canonical_match else ""

    page_lang, slug = page_path_info(path)
    expected_product = None
    if page_lang and slug:
        expected_product = next((p for p in catalogue.values() if str(p.get("slug") or "").strip() == slug), None)

    product_nodes = []
    breadcrumb_nodes = []

    for index, block in enumerate(blocks, start=1):
        try:
            obj = json.loads(block.strip())
        except json.JSONDecodeError as exc:
            errors.append(f"{path}: invalid JSON-LD block {index}: {exc}")
            continue

        images.update(
            url for url in walk_schema_images(obj)
            if isinstance(url, str) and url.startswith(("http://", "https://"))
        )

        for node in schema_nodes(obj):
            types = schema_types(node)
            if "Product" in types:
                product_nodes.append(node)
            if "BreadcrumbList" in types:
                breadcrumb_nodes.append(node)

            if types.intersection({"Product", "WebPage", "CollectionPage", "AboutPage", "ContactPage", "SearchResultsPage"}):
                for field in ("url", "mainEntityOfPage"):
                    value = node.get(field)
                    if isinstance(value, str) and value.startswith(BASE):
                        if not canonical:
                            errors.append(f"{path}: schema {field} has no canonical to compare against")
                        elif normalize_url(value) != normalize_url(canonical):
                            errors.append(f"{path}: schema {field} {value!r} != canonical {canonical!r}")
                node_id = node.get("@id")
                if isinstance(node_id, str) and node_id.startswith(BASE):
                    id_base = node_id.split("#", 1)[0]
                    if canonical and normalize_url(id_base) != normalize_url(canonical):
                        errors.append(f"{path}: schema @id {node_id!r} does not resolve to canonical {canonical!r}")

    if not expected_product:
        return

    if len(breadcrumb_nodes) != 1:
        errors.append(f"{path}: expected exactly one BreadcrumbList schema node, found {len(breadcrumb_nodes)}")
    for breadcrumb_node in breadcrumb_nodes:
        validate_breadcrumb_node(path, breadcrumb_node, canonical, errors)

    if len(product_nodes) != 1:
        errors.append(f"{path}: expected exactly one Product schema node, found {len(product_nodes)}")
        if not product_nodes:
            return

    product_node = product_nodes[0]
    expected_name = str(expected_product.get("product_name") or expected_product.get("name") or "").strip()
    schema_name = str(product_node.get("name") or "").strip()
    if not schema_name:
        errors.append(f"{path}: Product.name is missing")
    if expected_name and schema_name != expected_name:
        errors.append(f"{path}: Product schema name {schema_name!r} != catalogue {expected_name!r}")

    product_images = product_node.get("image")
    if not product_images or (isinstance(product_images, list) and not any(str(item).strip() for item in product_images)):
        errors.append(f"{path}: Product.image is missing or empty")

    sku = str(product_node.get("sku") or "").strip()
    expected_sku = str(expected_product.get("id") or "").strip()
    if not sku:
        errors.append(f"{path}: Product.sku is missing")
    elif expected_sku and sku != expected_sku:
        errors.append(f"{path}: Product.sku {sku!r} != catalogue product ID {expected_sku!r}")

    brand = product_node.get("brand")
    expected_brand = str(expected_product.get("brand_name") or expected_product.get("brand") or "").strip()
    if not isinstance(brand, dict) or not str(brand.get("name") or "").strip():
        errors.append(f"{path}: Product.brand.name is missing")
    elif expected_brand and str(brand.get("name") or "").strip() != expected_brand:
        errors.append(f"{path}: Product.brand.name {brand.get('name')!r} != catalogue brand {expected_brand!r}")

    if expected_product.get("suppress_product_schema_identifiers"):
        if "mpn" in product_node:
            errors.append(f"{path}: Product.mpn must be omitted until the colliding catalogue reference is verified")
        if "identifier" in product_node:
            errors.append(f"{path}: Product.identifier must be omitted until the colliding catalogue reference is verified")
    else:
        if expected_product.get("manufacturer_part_number_is_composite"):
            expected_mpn = str(expected_product.get("manufacturer_part_number") or "").strip()
        else:
            expected_mpn = str(
                expected_product.get("part_number")
                or expected_product.get("partNumber")
                or expected_product.get("manufacturer_part_number")
                or ""
            ).strip()
        schema_mpn = re.sub(r"\s+", " ", str(product_node.get("mpn") or "").strip())
        expected_mpn_normalized = re.sub(r"\s+", " ", expected_mpn)
        if expected_mpn_normalized and schema_mpn != expected_mpn_normalized:
            errors.append(
                f"{path}: Product.mpn {schema_mpn!r} != catalogue part number {expected_mpn_normalized!r}"
            )

    expected_offer_price = expected_product.get("selling_price")
    offers = product_node.get("offers")
    if offers is None and expected_offer_price not in (None, ""):
        errors.append(f"{path}: catalogue has selling_price but Product offers is missing")
    if isinstance(offers, dict):
        schema_price = offers.get("price")
        if offers.get("priceCurrency") != "INR":
            errors.append(f"{path}: Offer.priceCurrency must be INR")
        if expected_offer_price is None or str(expected_offer_price).strip() == "":
            errors.append(f"{path}: Offer exists without a current selling price in catalogue")
        else:
            try:
                if abs(float(schema_price) - float(expected_offer_price)) > 0.01:
                    errors.append(f"{path}: Offer price {schema_price!r} != catalogue selling_price {expected_offer_price!r}")
            except (TypeError, ValueError):
                errors.append(f"{path}: Offer price is not numeric: {schema_price!r}")

        expected_availability = schema_availability_url(expected_product)
        if expected_availability:
            if offers.get("availability") != expected_availability:
                errors.append(
                    f"{path}: Offer.availability {offers.get('availability')!r} != catalogue {expected_availability!r}"
                )
        elif "availability" in offers:
            errors.append(f"{path}: Offer declares availability without an explicit recognized catalogue stock state")

        expected_condition = schema_item_condition_url(expected_product)
        if expected_condition:
            if offers.get("itemCondition") != expected_condition:
                errors.append(
                    f"{path}: Offer.itemCondition {offers.get('itemCondition')!r} != catalogue {expected_condition!r}"
                )
        elif "itemCondition" in offers:
            errors.append(f"{path}: Offer declares itemCondition without an explicit recognized catalogue condition")

        offer_url = offers.get("url")
        if isinstance(offer_url, str) and canonical and normalize_url(offer_url) != normalize_url(canonical):
            errors.append(f"{path}: Offer.url {offer_url!r} != canonical {canonical!r}")

    node_url = product_node.get("url")
    if isinstance(node_url, str) and canonical and normalize_url(node_url) != normalize_url(canonical):
        errors.append(f"{path}: Product.url {node_url!r} != canonical {canonical!r}")

    expected_img = expected_image(expected_product)
    schema_images = product_node.get("image")
    schema_image_values = [schema_images] if isinstance(schema_images, str) else [str(item) for item in (schema_images or []) if item] if isinstance(schema_images, list) else []
    if expected_img and schema_image_values and normalize_url(schema_image_values[0]) != normalize_url(expected_img):
        errors.append(f"{path}: Product.image {schema_image_values[0]!r} != catalogue image {expected_img!r}")

    folder = str(expected_product.get("image_folder") or expected_product.get("id") or "").strip()
    gallery = expected_product.get("gallery") or []
    if folder and isinstance(gallery, list) and gallery:
        expected_images = [
            f"{BASE}/assets/images/products/{folder}/{str(filename).strip()}"
            for filename in gallery if str(filename).strip()
        ]
        if schema_image_values and [normalize_url(value) for value in schema_image_values] != [
            normalize_url(value) for value in expected_images
        ]:
            errors.append(f"{path}: Product.image gallery does not match the catalogue gallery URLs")

    if offers is not None and not isinstance(offers, dict):
        errors.append(f"{path}: Product.offers must be a single Offer object")


def check_remote_images(images: set[str], errors: list[str]):
    """Verify public JSON-LD images with bounded concurrency and transient-failure retries."""
    def check_one(url: str) -> str | None:
        parsed = urlparse(url)
        if parsed.scheme != "https" or parsed.netloc != "www.souviks.co.in":
            return f"Schema image is not a public Souviks HTTPS URL: {url}"

        request = urllib.request.Request(
            url,
            method="GET",
            headers={
                "User-Agent": "Souviks-Structured-Data-Audit/1.0",
                "Range": "bytes=0-0",
            },
        )

        last_error = None
        for attempt in range(3):
            try:
                with urllib.request.urlopen(request, timeout=12) as response:
                    if 200 <= response.status < 400:
                        return None
                    last_error = f"Schema image returned HTTP {response.status}: {url}"
                    if response.status not in {408, 425, 429} and response.status < 500:
                        return last_error
            except urllib.error.HTTPError as exc:
                last_error = f"Schema image returned HTTP {exc.code}: {url}"
                if exc.code not in {408, 425, 429} and exc.code < 500:
                    return last_error
            except Exception as exc:
                last_error = f"Schema image check failed for {url}: {exc}"

            if attempt < 2:
                time.sleep(0.35 * (attempt + 1))

        return last_error or f"Schema image check failed after retries: {url}"

    urls = sorted(images)
    if not urls:
        return

    image_errors = []
    worker_count = min(12, len(urls))
    with ThreadPoolExecutor(max_workers=worker_count) as executor:
        futures = {executor.submit(check_one, url): url for url in urls}
        for future in as_completed(futures):
            try:
                error = future.result()
            except Exception as exc:
                error = f"Schema image checker crashed for {futures[future]}: {exc}"
            if error:
                image_errors.append(error)
                if len(image_errors) >= 50:
                    for pending in futures:
                        if not pending.done():
                            pending.cancel()
                    break

    errors.extend(image_errors[:50])


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check-images", action="store_true", help="Verify every distinct JSON-LD image URL resolves publicly.")
    args = parser.parse_args()

    catalogue = load_catalogue()
    errors: list[str] = []
    images: set[str] = set()

    html_files = sorted(ROOT.rglob("*.html"))
    for path in html_files:
        if path == ROOT / "index.html":
            continue
        validate_html(path, catalogue, errors, images)

    if args.check_images:
        check_remote_images(images, errors)

    print(f"Structured-data audit scanned {len(html_files) - 1} generated HTML files and {len(images)} distinct JSON-LD images.")
    fail(errors)
    print("Structured-data syntax, canonical alignment and product parity OK.")


if __name__ == "__main__":
    main()
