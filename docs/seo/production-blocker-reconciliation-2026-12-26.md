# Production blocker research and reconciliation — 26 December 2026

**Scope:** Production crawl, category-title duplication, Google Merchant Center feed diagnostics, generated Product structured data, GA4 events, first-party lead/order aggregates, and public business-hours consistency.

**Evidence date:** 26 December 2026 (Asia/Kolkata). Merchant Center and Supermetrics snapshots were retrieved on 26 December 2026. This is a diagnostic record, not proof of Google approval, physical stock, revenue, or production release.

## 1. Organic crawl and duplicate category titles

The production OpenSEO audit completed a 50-page crawl and stopped at its configured page limit. It reported **8,098 URLs not crawled**. Its 40 warnings were:
- **39 duplicate-title findings** across the 13 English/Hindi/Bengali category groups;
- one crawl-page-limit warning.

The 50 crawled pages returned HTTP 200. No missing image alt text was reported in this sample. The homepage and contact page returned canonical URLs, index/follow directives and reciprocal EN/BN/HI hreflang references. The live homepage has Organization/LocalBusiness JSON-LD; its LocalBusiness hours are addressed separately below.

### Remediation applied in this PR

`scripts/catalogue/enrich_entities.py` now supplies reviewed, descriptive Hindi and Bengali document/social titles for all 13 category pages. The English title policy remains restricted to the five owner-approved English category titles. The generator synchronizes each changed title to:
- the HTML `<title>`;
- Open Graph title;
- Twitter title;
- `CollectionPage.name` JSON-LD.

No category H1 or approved category body copy was changed by this localized-title patch.

Regression coverage was added to `scripts/audit/test_entity_titles.py`:
- all 13 category IDs must have Hindi and Bengali title mappings;
- each localized title must be unique from its English counterpart and within 70 characters;
- generated-category output and structured title contracts are exercised by the existing preview build.

**Validation recorded for PR head `66d8f9b4bc05caeef8784c8e0e890ce4265f657a`:** the SEO Draft Category Preview Build generation job succeeded; `test_all_13_category_titles_are_reviewed_and_localized_for_hindi_and_bengali`, `test_every_category_has_unique_localized_document_titles`, and the category rendered-output checks passed. The secondary generated-candidate matrix was still running when this record was written. A production recrawl is required after deployment to close the live duplicate-title finding.

## 2. Merchant Center availability mismatch — item-level crosswalk

Read-only Supermetrics diagnostics for Merchant Center account `5847229759`, India feed label `IN`, showed:

| Feed status | Item rows |
|---|---:|
| English items with blank `availability` | 364 |
| Hindi items marked `OUT_OF_STOCK` | 313 |
| Item IDs present in both groups | 115 |
| Distinct affected catalogue products after de-duplication | 562 |

The 677 item rows were cross-matched, case-insensitively, to `assets/data/products.json` on the PR branch:
- all 364 English IDs exist in the current website catalogue;
- all 313 Hindi IDs exist in the current website catalogue;
- all 677 rows belong to active catalogue products with a positive selling price;
- all matched website records have `availability`, `availability_status`, and `stock_status` set to `In Stock`.

This is a feed/catalogue synchronization discrepancy. It is **not** a set of missing catalogue products. The website catalogue value is evidence of the owner's approved published availability state, not an independent physical stock count.

Other current diagnostics:
- 12 automatic price-update mismatch rows; all were reported as `NOT_IMPACTED` for Free listings;
- 4 inappropriate-image disapprovals for Demand Gen only;
- 1 Hindi Free-listing item pending the online-store check (`SVKS000910`).

### Safe remediation path and current execution boundary

The connected Supermetrics Merchant Center source is read-only. The Supabase `google-merchant-api` Edge Function contains `previewExistingAvailability` and `syncExistingAvailability` actions, with JWT authentication, an owner-identity check and an explicit confirmation guard. The available Supabase connector can inspect/deploy functions and query SQL, but does not expose an authenticated Edge Function invocation action in this session. **No Merchant Center write was executed.**

Next operational step: invoke the existing preview action through the authenticated owner session, review variant/feed/language counts, then invoke its guarded sync only after the preview is reconciled. After Google processes the overlay, rerun the Merchant Center item-status query and confirm the English availability gaps and Hindi out-of-stock states have cleared. Do not substitute a bulk inventory claim for that verification.

## 3. Generated Product structured-data readiness

The generated-candidate Merchant Center readiness report is diagnostic only; it is not a Merchant Center approval result.

| Measure | Result |
|---|---:|
| Active catalogue products | 2,280 |
| Generated product pages (EN/HI/BN) | 6,840 |
| Unique products with positive prices | 2,139 |
| Unique products with explicit availability | 2,139 |
| Unique products without positive price / explicit offer availability | 141 |
| Unique products with MPN | 2,128 |
| Unique products without MPN | 152 |
| Product pages with GTIN | 0 |
| Offer pages with item condition | 0 |
| Offer pages with shipping details | 0 |
| Offer pages with return-policy markup | 0 |
| Hard structured-data errors | 0 |

Of the 152 active products without an MPN, 126 have a supplier-invoice match and a unique consistent HSN stock-reference match, but those records do **not** establish a manufacturer part number. The other 26 do not appear in that HSN stock-reference source. No internal SKU, HSN, invoice description or unverified cross-reference has been promoted to `Product.mpn`.

Do not infer GTINs, item condition, shipping rates or return terms. The published commercial policies are conditional/destination-dependent and need approved machine-readable values before adding `shippingDetails` or `MerchantReturnPolicy` markup. Keep the 141 unpriced products out of offer markup until positive selling prices are confirmed.

## 4. GA4, lead and order reconciliation

GA4 production-host event query: 27 September–25 December 2026, Asia/Kolkata, host `www.souviks.co.in`.

| Event | Count |
|---|---:|
| `page_view` | 12,062 |
| `session_start` | 10,120 |
| `view_item` | 1,515 |
| `search` | 631 |
| `form_start` | 134 |
| `add_to_cart` | 54 |
| `form_submit` | 19 |
| `begin_checkout` | 17 |
| `whatsapp_click` | 28 |
| `request_part_click` | 26 |
| `phone_click` | 6 |
| `rfq_click` | 3 |
| `email_click` | 2 |
| `purchase` / transactions | 0 |

The live Supabase aggregates contained 2 recorded sales leads (one created in the last 90 days), 2 RFQ rows, and 8 phone/email contact-intent click events. The click events were not linked to a sales lead; clicks are intent signals, not confirmed enquiries.

The database also contains 3 orders marked paid/processing and 3 successful Cashfree payment-event rows, all dated 21 October 2026, alongside 5 failed/expired orders. The payment-event source is `provider_reconciliation`. The deployed Cashfree mode is selected by environment configuration; that configuration value was not exposed in a way that lets this investigation prove whether the 21 October records were sandbox or production. Therefore these rows are not being reported as verified live revenue.

**Finding:** GA4 currently provides no purchase/transaction attribution for the queried period. Reconcile the Cashfree environment and those October records first, then verify a real production paid-order journey and implement/confirm an idempotent server-side `purchase` event tied to confirmed payment success. Do not backfill a purchase event from an unverified or sandbox payment.

## 5. Public business-hours consistency

Production Contact content and the homepage LocalBusiness JSON-LD still show:
- Monday–Saturday: 07:00–19:30;
- Sunday: 08:00–19:00.

The approved PR source `assets/data/business-hours.json` specifies **all seven days, 07:00–19:30 Asia/Kolkata**. The current generated-candidate SEO validation passed the business-hours normalization and LocalBusiness NAP contract, but the public site remains unchanged until the PR is released. Recrawl both the Contact page and homepage JSON-LD after deployment.

## 6. Google Search Console access boundary

The OpenSEO project is not linked to a Search Console property, so its direct URL Inspection action cannot be used. Supermetrics Search Analytics data is available, but its connected field set does not expose the dedicated Search Console URL Inspection or Links report. The existing GSC performance evidence remains valid for its stated date range; direct indexed/canonical inspection and the Top linking sites/pages export remain outside this connector's current capability.

## 7. Release and closeout checklist

1. Complete the generated-candidate regression matrix, secret scan, JavaScript architecture and visual diagnostics for the current PR head.
2. Keep PR #291 Draft; do not merge or deploy until the consolidated release gate is approved.
3. After release, rerun a production crawl with a page limit high enough to cover the priority pages and recrawl all 39 former duplicate-title URLs.
4. Run the authenticated Merchant Center availability preview, review counts, execute the guarded overlay sync, and re-query the exact affected feed variants.
5. Verify which Cashfree environment produced the 21 October records; then test one genuine production purchase and confirm GA4 purchase deduplication.
6. Resolve the 141 unpriced catalogue records and the MPN/GTIN/condition/shipping/returns evidence gaps without guessing manufacturer or commercial data.
7. Recrawl public Contact and homepage LocalBusiness hours after deployment and verify the seven-day schedule.

No production settings, Merchant Center feed data, physical stock, public listing, article, paid placement or payment mode was changed in this investigation.
