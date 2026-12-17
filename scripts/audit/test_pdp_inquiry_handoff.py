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
    product_renderer = read("assets/js/product/products.js")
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
    redirect = product_page.find("window.location.assign(destination)")
    require(
        validation >= 0 and storage > validation and redirect > storage,
        "required-field validation must precede storage and navigation",
    )

    require(
        "const productParams = new URLSearchParams();" in product_page
        and all(
            f'"{key}"' in product_page
            for key in ("product_id", "part_number", "product_name", "brand")
        ),
        "the handoff must preserve public product identity in URL parameters",
    )
    require(
        all(
            field in product_page
            for field in (
                "productAction?.dataset?.id",
                "productAction?.dataset?.part",
                "productAction?.dataset?.name",
                "productAction?.dataset?.brand",
            )
        ),
        "product identity must be sourced from the current PDP action",
    )

    require(
        all(
            field in product_renderer
            for field in (
                'id="pdpInquiryName"',
                'id="pdpInquiryPhone"',
                'id="pdpInquiryVehicle"',
                'id="pdpInquiryPartNumber"',
                'id="pdpInquiryRequirement"',
            )
        ),
        "the rendered inquiry form must expose the fields consumed by the handler",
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
