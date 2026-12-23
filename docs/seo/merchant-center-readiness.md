# Merchant Center and Product Rich-Result Readiness — SEO 2027

**Status:** Generated Product/Offer structured-data audit completed 23 December 2026; no dedicated Merchant Center feed exporter is present in this branch; live Merchant Center account/feed diagnostics remain unverified because the GMC connection is unauthenticated.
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

## Historical owner confirmation — 19 December 2026 (snapshot only)

On 19 December the owner confirmed **In Stock** availability and **New** condition for a catalogue snapshot of 2,083 records (2,068 active and 15 inactive). That dated confirmation was scoped to that snapshot. The same snapshot had 41 records without a positive selling price.

This must not be represented as proof that the same facts are currently populated or applied across the present catalogue. The 23 December generated-candidate audit found only 111 of 2,280 active products with an explicit recognised availability value and no explicit item condition on any active product. The approval manifest previously referenced as `assets/data/product-offer-facts-approval-2026-12-19.json` is not present in the current PR branch tree. The previous approval therefore is not implemented as a current machine-readable rule in this branch, and it must not be silently extended to the expanded 2,280-product snapshot.

**Action:** reconcile the old 2,083-record approval to the current product IDs, then obtain owner confirmation for any products added since that snapshot. Populate only those verified product records. Until then, do not infer availability or condition from an active flag, a positive price, or a cart button.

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


## Generated-candidate Merchant Center audit — 23 December 2026

**Source:** GitHub Actions run `51251804120`, exact candidate `057982a72f7088a94cc3f0c43aa63b990e8be510`; generated SEO/merchant-readiness report produced after catalogue build. This audit inspects generated product HTML, Product/Offer JSON-LD and the canonical catalogue. It is **not** a Merchant Center account or uploaded-feed test.

| Generated-candidate measure | Result |
|---|---:|
| Active catalogue products | 2,280 |
| Localised generated product pages | 6,840 |
| Pages matched to active catalogue products | 6,840 / 6,840 |
| Indexable matched product pages | 6,840 / 6,840 |
| Product JSON-LD pages | 6,840 |
| Priced Offer pages | 6,417 |
| Catalogue/Offer price parity | 6,417 / 6,417 |
| Visible price parity | 6,417 / 6,417 |
| Product primary-image parity | 6,840 / 6,840 |
| Offer pages with explicit recognised availability | 333 |
| Offer pages with item condition | 0 |
| Product pages with a GTIN | 0 |
| Product pages with an MPN | 6,387 |
| Offer pages with shipping details markup | 0 |
| Offer pages with return-policy markup | 0 |
| Pages with audit errors | 0 |
| Unmatched generated pages / duplicate-slug pages | 0 / 0 |

**Unique-product gaps:** 141 products have no positive selling price; 2,169 lack explicit recognised availability; all 2,280 lack an explicit item condition; all 2,280 lack a recorded GTIN; 151 lack an explicit MPN; and no product has offer-level shipping or return-policy markup. Organization-level shipping and merchant return-policy markup are also absent.

The MPN review queue contains 151 products. Of these, 125 have a supplier-invoice reconciliation match and a unique consistent stock-reference record, but none has a supported MPN candidate in this report. The remaining 26 are not supported by a unique consistent HSN stock-reference record. Such invoice/stock matches are audit provenance only; they are not manufacturer part-number evidence. In particular, `SVKS000770` is in the MPN review queue and must not receive an MPN derived from its internal SKU, HSN reference or invoice description.

### Interpretation and corrective order

1. **Keep the 141 unpriced products enquiry-only.** They must not receive a placeholder price or a priced Offer to increase feed coverage.
2. **Resolve the availability mismatch and qualify condition correctly.** The 19 December owner confirmation applies to the earlier 2,083-record snapshot; the current generated output does not encode it across the current catalogue. Reconcile product IDs and get the current owner-approved scope before writing `InStock`. Google's current product specification says `condition` is required for used/refurbished products but optional for new products; the missing `itemCondition` count is therefore a structured-data completeness gap, not a blanket new-product disapproval reason.
3. **Complete identifier reconciliation per product.** The absence of GTIN alone is not proof that a product is ineligible: Google recognises manufacturer-assigned MPN plus brand as a product-identifier combination where a GTIN is unavailable. Use only a manufacturer-assigned MPN that is verified. Google warns that an incorrect MPN can cause disapproval. Use `identifier_exists=no` only where it is established that the product genuinely has no assigned unique product identifier; do not use it as a blanket workaround.
4. **Confirm actual freight and return rules.** India is among the countries where Google requires shipping costs for Shopping ads and free listings. These can be configured in Merchant Center shipping settings or provided through the product data `shipping` attribute. No shipping or return values are invented in markup. Confirm a weight/destination/carrier-based rule that reflects Souviks' real quotation before enabling free listings; do not substitute a fictitious flat freight value. Confirm the return policy separately.
5. **Do not report feed approval.** The current repository tree has no dedicated Merchant Center feed exporter or feed file. The report validates Product/Offer page markup and catalogue parity only.

### Live account/feed blocker

The connected Supermetrics Google Merchant Center data source (`GMC`) returned `NOT_AUTHENTICATED` on 23 December 2026. Consequently, these items remain unverified: account health and website claim, data-source upload/fetch status, target country/language/feed label, diagnostics and policy issues, item-level approved/limited/disapproved states, shipping services, return policy settings, and Merchant listings / Organic Shopping performance. No Merchant Center setting was changed and no feed was uploaded.

Official Google references:
- Product data specification: https://support.google.com/merchants/answer/7052112
- MPN requirements: https://support.google.com/merchants/answer/6324482
- `identifier_exists`: https://support.google.com/merchants/answer/6324478
- Merchant listing structured data, including shipping/returns markup: https://developers.google.com/search/docs/appearance/structured-data/merchant-listing

**Release decision:** repository-side price/image/route parity passed, but this is not Merchant Center readiness. Keep feed activation and public Merchant Center settings on hold until account diagnostics are refreshed, identifier gaps are resolved or correctly qualified, the current stock/condition scope is confirmed, and shipping/returns are approved.


**Google policy clarification (23 December 2026):** Google's current data specification says condition is optional for new products and required for used/refurbished products: https://support.google.com/merchants/answer/7052112. Google's free-listings guidance explicitly requires shipping settings or the `shipping` attribute in India: https://support.google.com/merchants/answer/13889434. The zero `itemCondition` structured-data count should not be described as a universal feed blocker; the missing India shipping configuration/data is the more material unresolved requirement.


## Proposed India shipping configuration — 23 December 2026

Google's current account-level shipping documentation provides a potentially suitable model for Souviks' existing packed-weight and destination-based freight process:

- Use account-level shipping services as the baseline.
- Provide each feed item's `shipping_weight` using the validated packed/billable weight (not an estimated bare-part weight).
- Build rate tables using **weight + destination**. Google supports Indian state/region and postal-code destination rates, and its advanced cost table supports two dimensions such as weight and destination.
- Use internal `shipping_label` groups for products that need a different rate treatment (for example, oversized, heavy or special freight), provided the relevant product group and rate are backed by carrier quotations and packaging evidence.
- Keep shipping speed/handling time consistent with the actual dispatch and carrier service; use business-day attributes where appropriate.

Google's carrier-calculated common-carrier rates are listed only for Australia, Germany, the United Kingdom and the United States, not India. Do not assume the Souviks Delhivery API or other carrier accounts can be connected as a carrier-calculated Merchant Center service for India.

**Proposed approach, not yet approved or configured:** create standard India rate bands by packed weight and destination zone/postcode using current carrier quote data. Define separate labels/rates for exceptional loads. Any product for which a realistic cost and delivery promise cannot be represented should remain out of the feed/free-listing destination until a truthful rule is available. Do not invent a flat charge or promise freight will be confirmed later while omitting the required India shipping cost.

Google references:
- Account shipping settings, advanced cost tables, weight/destination and region coverage: https://support.google.com/merchants/answer/12577710
- Shipping weight attribute: https://support.google.com/merchants/answer/6324503
- Shipping labels: https://support.google.com/merchants/answer/6324504
- Carrier/shipping scope and required cost rules: https://support.google.com/merchants/answer/6324484

**Owner approval required:** approve the rate-table approach, destination coverage, any postcode exclusions, oversize/freight grouping, quote buffer policy and published delivery speeds after current carrier rates and packed weights/dimensions are reconciled. No Merchant Center settings or website shipping prices were changed.
