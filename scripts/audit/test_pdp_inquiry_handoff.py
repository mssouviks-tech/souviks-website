#!/usr/bin/env python3
"""Regression contract for the single, privacy-safe PDP inquiry handoff."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def read(relative_path: str) -> str:
    return (ROOT / relative_path).read_text(encoding="utf-8")


def require(condition: bool, message: str) -> None:
    if not condition:
        raise SystemExit(f"FAIL: {message}")


def main() -> int:
    site_core = read("assets/js/site-core.js")
    product_page = read("assets/js/product/product-page.js")
    pdp_markup = read("en/products/lf0902800-lf9028.html")
    request_part = read("assets/js/bundles/request-part.js")

    require(
        "PDP_INQUIRY_HANDOFF_KEY" not in site_core
        and "bindPdpInquiryHandoff" not in site_core,
        "site-core must not register a second PDP inquiry submit handler",
    )
    require(
        product_page.count("bindProductDetailInquiryForm();") == 1
        and product_page.count('form.addEventListener("submit"') == 1,
        "the product page must register exactly one PDP inquiry submit handler",
    )

    validation = product_page.find(
        "if (!fields.name || !fields.phone || !fields.requirement)"
    )
    storage = product_page.find("window.sessionStorage.setItem(HANDOFF_KEY")
    redirect = product_page.find('window.location.assign(`/${language}/request-part`)')
    product_context = product_page.find("const productContext = {")
    require(
        validation >= 0
        and product_context > validation
        and storage > product_context
        and redirect > storage,
        "required-field validation and product-context capture must precede the session write and navigation",
    )

    require(
        "product: productContext" in product_page
        and all(
            field in product_page
            for field in (
                "productAction?.dataset?.id",
                "productAction?.dataset?.part",
                "productAction?.dataset?.name",
                "productAction?.dataset?.brand",
            )
        ),
        "public product identity must travel in the short-lived session handoff",
    )
    require(
        "URLSearchParams" not in product_page
        and 'window.location.assign(`/${language}/request-part`)' in product_page,
        "PDP handoff must keep the Request-a-Part URL clean",
    )
    require(
        "pdpProduct = candidate.product" in request_part
        and "cleanProductContext(pdpProduct.partNumber, 120)" in request_part
        and "cleanProductContext(pdpProduct.name, 180)" in request_part,
        "Request a Part must consume the product context from the same-tab handoff",
    )

    require(
        all(
            field in pdp_markup
            for field in (
                'id="pdpInquiryName"',
                'id="pdpInquiryPhone"',
                'id="pdpInquiryVehicle"',
                'id="pdpInquiryPartNumber"',
                'id="pdpInquiryRequirement"',
            )
        ),
        "the rendered product-detail page must expose every inquiry field consumed by the handler",
    )
    require(
        'window.sessionStorage.getItem(PDP_INQUIRY_HANDOFF_KEY)' in request_part
        and 'window.sessionStorage.removeItem(PDP_INQUIRY_HANDOFF_KEY)' in request_part,
        "Request a Part must consume and immediately remove the one-time handoff",
    )
    require(
        "10 * 60 * 1000" in product_page
        and "pending?.createdAt === createdAt" in product_page,
        "unconsumed customer details must expire after ten minutes",
    )

    print("PDP inquiry handoff contract passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
