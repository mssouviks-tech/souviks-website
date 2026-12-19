# Merchant Center and Product Rich-Result Readiness — SEO 2027

**Status:** Repository-side review complete; connected Merchant Center account diagnostics and feed status not accessed in this phase.
**Scope:** Google Search product snippets, Merchant listings structured data and free listings.

## Google requirements that affect Souviks

1. **Product markup belongs on individual product pages.** Google's merchant-listing documentation says the page must allow a shopper to purchase the product and focus on one product (or variants of the same product). Category/list pages are not the place for Product rich-result markup.
2. **Price and availability must reflect the customer-facing offer.** Do not mark an item InStock/OutOfStock when the catalogue does not contain a recognised, verified stock state. Do not publish a placeholder or stale price in the feed or structured data.
3. **Free listings require shipping configuration for India.** Google requires a shipping service in Merchant Center or shipping costs using the product shipping attribute for India. The exact configuration must reflect the business's real dispatch/weight/destination rules.
4. **Return-policy information affects free listings.** Google recommends adding return policy information in Merchant Center and provides structured-data options for return details.
5. **Eligibility is not a display guarantee.** A successful opt-in or valid markup only creates eligibility; Google decides whether a product is shown.
6. **Static product markup is preferred for merchant crawling.** Google's product snippet guidance recommends putting Product structured data in the initial HTML for merchants; Souviks' current product pages are statically generated, which is an architectural advantage to preserve.

Official documentation:
- Merchant listings structured data: https://developers.google.com/search/docs/appearance/structured-data/merchant-listing
- Product snippets structured data: https://developers.google.com/search/docs/appearance/structured-data/product-snippet
- Introduction to Product structured data: https://developers.google.com/search/docs/appearance/structured-data/product
- Merchant Center free listings: https://support.google.com/merchants/answer/13889434?hl=en

## Repository controls already found

- scripts/audit/structured_data.py validates Product schema against the active catalogue, including product name, SKU, brand, manufacturer part number, image, INR offer price and price parity.
- The validator rejects an Offer without a current selling price and rejects an availability declaration when the catalogue does not contain an explicitly recognised stock state.
- Product pages emit server-generated Product and BreadcrumbList JSON-LD; the audit checks the JSON-LD against the generated product HTML and source catalogue.
- The catalogue uses Request-a-Part for unpriced items; do not create a fake zero or ₹1 offer to make those products eligible for shopping results.

These controls should be retained and extended, not replaced with duplicate schema generation.

## Owner-confirmed stock and condition — 19 December 2026

The owner has confirmed the following values for every record in the current catalogue snapshot:

- **Availability:** In Stock (`availability=in_stock`)
- **Condition:** New (`condition=new`)
- **Catalogue scope at approval:** 2,083 records — 2,068 active and 15 inactive.
- **Approval record:** `assets/data/product-offer-facts-approval-2026-12-19.json`.

The catalogue build applies these values through the dated approval record and checks the exact catalogue-record count. A catalogue expansion therefore requires a refreshed approval rather than inheriting stock status silently. The public product projection carries the same fields. Product-page Offer JSON-LD uses `https://schema.org/InStock` and `https://schema.org/NewCondition`, and the rendered product page displays the stock badge and condition.

At this snapshot, 41 catalogue records have no positive selling price. They remain enquiry-only: no zero/placeholder price or Product Offer is generated for them. The stock/condition confirmation does not establish a selling price or make an unpriced item eligible for a Merchant listing.

This is an owner-confirmed catalogue data update, **not** confirmation that the connected Merchant Center account, feed, shipping services, return policy, or item-level listing diagnostics have passed. Those account-side checks and the freight configuration review below remain open.
## Shipping decision for the Merchant Center feed

Souviks' freight calculation may depend on packed dimensions/weight, destination and carrier quote. The business has also instructed that final delivery fees may be shared after order confirmation once a suitable quotation is calculated.

**Do not feed an invented flat shipping price or a false delivery promise.** Before enabling free listings:
- [ ] Confirm the current Merchant Center account and country/market configuration.
- [ ] Determine whether Merchant Center shipping services can represent the actual weight/destination-based freight rules.
- [ ] Where the shipping attribute is used, ensure product weights and destination/rate data are accurate and supported.
- [ ] Confirm the policy for cases where freight is quoted after order details are received; ensure the checkout/order path and Merchant Center shipping representation do not mislead customers.
- [ ] Verify the website's shipping/dispatch/returns policy matches the Merchant Center configuration.
- [ ] Keep products with incomplete price, identifier or shipping data out of feed publication until resolved.

## Live account checks still required

The following can only be completed using the connected Merchant Center account and owner-authorised access. The Search Console/Google connector permission was declined during the earlier audit, so these account diagnostics were not invoked here.

- [ ] Account health: website claim, business information, shipping services, return policies, policy warnings and free-listing programme state.
- [ ] Feed/data-source health: upload or scheduled-fetch state, processing errors, country, language, feed label and destination state.
- [ ] Item-level listing status: eligible, limited, pending or disapproved, with issue codes.
- [ ] Feed audit: title/description length, duplicate identifiers/titles/images/URLs, required attributes, page HTTP status, schema parity, price mismatch and missing feed images.
- [ ] Merchant listings performance for Web Search and Organic Shopping performance for broader Merchant Center surfaces. These are different reporting surfaces and must not be combined.
- [ ] Resolve any account-level policy issue before treating a low merchant-listing count as a page-level SEO problem.

## Release gate

The five category pages remain CollectionPage/ItemList pages. Product JSON-LD changes, if required, must target the actual product pages and pass the existing validator. Merchant Center feed activation or price/shipping changes require verified business data and explicit owner approval.
