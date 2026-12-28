#!/usr/bin/env python3
"""Render product-detail actions and inquiry identity from the final PDP record.

Priced products use checkout-cart controls. Unpriced products link to Request a
Part. Both the Cart payload and the inquiry field must carry the same public
part reference that the generated product-page JSON exposes.
"""

from __future__ import annotations

import html
import json
import re
from pathlib import Path
from urllib.parse import urlencode
from product_identity_suppressions import apply_product_schema_identity_suppressions

ROOT = Path(__file__).resolve().parents[2]
LANGUAGES = ("en", "hi", "bn")
DATA_RE = re.compile(
    r"window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});",
    flags=re.S,
)
ACTIONS_RE = re.compile(
    r"""<div\b(?=[^>]*\bclass=["'][^"']*\bpdp-actions\b[^"']*["'])[^>]*>""",
    flags=re.I | re.S,
)
DIV_RE = re.compile(r"</?div\b[^>]*>", flags=re.I)
INQUIRY_INPUT_RE = re.compile(
    r"""<input\b(?=[^>]*\bid=["']pdpInquiryPartNumber["'])[^>]*>""",
    flags=re.I | re.S,
)
REQUEST_LABELS = {
    "en": "Request a Part",
    "hi": "पार्ट का अनुरोध",
    "bn": "পার্টের অনুরোধ",
}
CART_LABELS = {
    "en": "Add to Cart",
    "hi": "कार्ट में जोड़ें",
    "bn": "কার্টে যোগ করুন",
}
QUANTITY_LABELS = {
    "en": ("Quantity", "Decrease quantity", "Increase quantity"),
    "hi": ("मात्रा", "मात्रा घटाएँ", "मात्रा बढ़ाएँ"),
    "bn": ("পরিমাণ", "পরিমাণ কমান", "পরিমাণ বাড়ান"),
}


def clean(value) -> str:
    return str(value or "").strip()


def esc(value) -> str:
    return html.escape(clean(value), quote=True)


def positive_price(value) -> float | None:
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if number > 0 and number < float("inf") else None


def public_part_number(product: dict) -> str:
    if product.get("suppress_public_part_number"):
        return ""
    return clean(product.get("part_number") or product.get("partNumber"))


def request_part_url(product: dict, language: str) -> str:
    fields = {
        "product_id": clean(product.get("id")),
        "part_number": public_part_number(product),
        "product_name": clean(product.get("product_name") or product.get("name")),
        "brand": clean(product.get("brand_name") or product.get("brand")),
    }
    query = urlencode({key: value for key, value in fields.items() if value})
    return f"/{language}/request-part" + (f"?{query}" if query else "")


def render_actions(product: dict, language: str) -> str:
    product_id = clean(product.get("id"))
    part = public_part_number(product)
    name = clean(product.get("product_name") or product.get("name"))
    brand = clean(product.get("brand_name") or product.get("brand"))
    selling_price = positive_price(product.get("selling_price"))

    if product_id and product.get("active") is not False and selling_price is not None:
        quantity, decrease, increase = QUANTITY_LABELS[language]
        return (
            '<div class="pdp-qty" data-product-quantity-controls>'
            f'<button type="button" class="pdp-qty-minus" data-product-qty-decrease aria-label="{esc(decrease)}">−</button>'
            f'<label class="sr-only" for="pdpQty">{esc(quantity)}</label>'
            '<input id="pdpQty" data-product-quantity type="number" min="1" max="9999" step="1" '
            f'value="1" inputmode="numeric" aria-label="{esc(quantity)}">'
            f'<button type="button" class="pdp-qty-plus" data-product-qty-increase aria-label="{esc(increase)}">+</button>'
            '</div>'
            f'<button type="button" class="btn btn-secondary add-to-purchase-cart pdp-add-to-purchase-cart" '
            f'data-id="{esc(product_id)}" data-part="{esc(part)}" data-name="{esc(name)}" data-brand="{esc(brand)}" '
            f'aria-label="Add {esc(name)} to cart">{esc(CART_LABELS[language])}</button>'
        )

    if product_id and product.get("active") is not False:
        label = REQUEST_LABELS[language]
        return (
            f'<a class="btn btn-primary product-request-part-link pdp-request-part-link" '
            f'href="{esc(request_part_url(product, language))}" '
            f'aria-label="Request a part: {esc(name)}">{esc(label)}</a>'
        )
    return '<span class="pdp-price-label">Product currently unavailable</span>'


def replace_actions(source: str, actions: str) -> str:
    opening = ACTIONS_RE.search(source)
    if not opening:
        raise ValueError("Missing .pdp-actions container")

    depth = 1
    closing_start = None
    for match in DIV_RE.finditer(source, opening.end()):
        token = match.group(0)
        if token.startswith("</"):
            depth -= 1
            if depth == 0:
                closing_start = match.start()
                break
        elif not token.rstrip().endswith("/>"):
            depth += 1

    if closing_start is None:
        raise ValueError("Unclosed .pdp-actions container")

    return source[:opening.end()] + actions + source[closing_start:]


def replace_inquiry_part_number(source: str, part_number: str) -> str:
    """Keep the inquiry form prefill aligned with the public product identity."""
    matches = list(INQUIRY_INPUT_RE.finditer(source))
    if not matches:
        return source
    if len(matches) != 1:
        raise ValueError(
            f"Expected one #pdpInquiryPartNumber input, found {len(matches)}"
        )

    match = matches[0]
    tag = match.group(0)
    escaped = esc(part_number)
    value_attribute = re.compile(
        r"""(\bvalue\s*=\s*)(["'])(.*?)\2""",
        flags=re.I | re.S,
    )
    if value_attribute.search(tag):
        updated_tag = value_attribute.sub(
            lambda found: found.group(1) + found.group(2) + escaped + found.group(2),
            tag,
            count=1,
        )
    else:
        updated_tag = tag[:-1] + f' value="{escaped}">'
    return source[:match.start()] + updated_tag + source[match.end():]


def sync_page_actions(
    source: str,
    catalogue_product: dict,
    embedded_product: dict,
    language: str,
) -> str:
    """Use the just-generated PDP record for public identity, then sync both controls.

    The catalogue builder refreshes SOUVIKS_PRODUCT_PAGE_DATA from the canonical
    source before this pass. Taking its identity fields here prevents a later
    source-projection timing difference from leaving the visible Cart/inquiry
    fields behind the PDP JSON and Product schema.
    """
    product = dict(catalogue_product)
    for field in (
        "part_number",
        "partNumber",
        "product_name",
        "name",
        "brand_name",
        "brand",
        "selling_price",
        "suppress_public_part_number",
    ):
        if field in embedded_product:
            product[field] = embedded_product[field]
    product["id"] = clean(embedded_product.get("id") or product.get("id"))
    actions = render_actions(product, language)
    result = replace_actions(source, actions)
    return replace_inquiry_part_number(result, public_part_number(product))


def main() -> int:
    catalogue_path = ROOT / "assets" / "data" / "catalogue-index.json"
    records = json.loads(catalogue_path.read_text(encoding="utf-8"))
    products_by_id = {
        clean(item.get("id")): item
        for item in records
        if isinstance(item, dict) and item.get("id")
    }
    # The canonical JSON deliberately retains references for internal
    # reconciliation. Reapply the reviewed suppression manifest before
    # generating customer-facing purchase and Request a Part controls.
    apply_product_schema_identity_suppressions(products_by_id)

    updated = 0
    checked = 0
    inquiry_updated = 0
    for language in LANGUAGES:
        directory = ROOT / language / "products"
        if not directory.is_dir():
            raise FileNotFoundError(f"Missing language product directory: {directory}")

        for path in sorted(directory.glob("*.html")):
            source = path.read_text(encoding="utf-8")
            match = DATA_RE.search(source)
            if not match:
                continue
            try:
                embedded = json.loads(match.group(1))
            except json.JSONDecodeError as error:
                raise ValueError(f"{path.relative_to(ROOT)}: invalid embedded product data") from error

            product_id = clean(embedded.get("id"))
            product = products_by_id.get(product_id)
            if not product:
                continue

            result = sync_page_actions(source, product, embedded, language)
            checked += 1
            if replace_inquiry_part_number(
                source,
                public_part_number({
                    **product,
                    **{
                        key: embedded[key]
                        for key in (
                            "part_number",
                            "partNumber",
                            "suppress_public_part_number",
                        )
                        if key in embedded
                    },
                }),
            ) != source:
                inquiry_updated += 1
            if result != source:
                path.write_text(result, encoding="utf-8")
                updated += 1

    print(
        "Product-detail actions and inquiry references synchronized from the final PDP records: "
        f"{updated} pages updated; {checked} checked; "
        f"{inquiry_updated} inquiry fields refreshed across en/hi/bn."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
