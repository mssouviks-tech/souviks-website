# Merchant Center live data refresh — 26 December 2026

**PR:** #291 — Draft; no feed/account changes made.
**Source:** Authenticated, read-only Supermetrics Google Merchant Center reporting connection.
**Account:** `5847229759`.
**Retrieved:** 26 December 2026. Product query was uncached; diagnostics query was served from cache timestamped 26 December 2026 10:11:22 UTC.

## Product rows by language, feed label and availability

The product-status report retrieved on 26 December returned 2,101 item records across these groups. Product-status counts are treated as a snapshot; the date-range selector does not turn these inventory rows into time-series measurements:

| Language | Feed label | Availability | Item records |
|---|---|---|---:|
| English | AUTOPARTS | IN_STOCK | 531 |
| Hindi | IN | IN_STOCK | 485 |
| English | IN | IN_STOCK | 408 |
| English | IN | Missing | 364 |
| Hindi | IN | OUT_OF_STOCK | 313 |
| **Total** |  |  | **2,101** |

These are language/feed-label item rows, not unique catalogue SKUs. The Hindi IN feed has 313 rows marked OUT_OF_STOCK; the English IN feed has 364 rows with no availability value. English IN and AUTOPARTS are separate labels, and these rows must not be collapsed or assumed to represent the same set of products.

## Merchant diagnostics snapshot

| Issue | Products per reported destination | Destination(s) | Reported state |
|---|---:|---|---|
| Missing required `availability` | 1,820 per destination | Demand Gen, Discover, Free listings, Shopping ads, Video ads | DISAPPROVED |
| Image too small for high-resolution enforcement | 1,012 per destination | Shopping ads, Video ads | NOT_IMPACTED |
| Price updated / mismatched product price | 60 per destination | Five destinations | NOT_IMPACTED |
| Inappropriate image | 8 per destination | Demand Gen, Discover | DISAPPROVED |
| Low image quality | 10 per destination | Five destinations | NOT_IMPACTED |
| Landing page pending crawl | 5 per destination | Five destinations | DISAPPROVED |

Counts repeat across destinations. For example, the missing-availability figure must not be multiplied by five and reported as 9,100 unique affected products. The empty diagnostic row returned 6,354 records without an issue code or description; it is not classified as an issue.

An uncached product-status report and the item-level diagnostics query establish **364 unique product IDs** missing availability; they appear as 1,820 repeated destination rows (364 × five destinations). The item-level query also found 12 unique products with the price-updated notice (60 destination rows) and one pending-crawl product (five destination rows). For image-related groups, the item-level extraction returned fewer unique product IDs than the aggregate diagnostic metric: three unique IDs for inappropriate image (versus eight in the aggregate count), one for low image quality (versus ten), and 422 unique IDs for the small-image group (versus 1,012). These latter differences are unresolved source/report discrepancies. Treat the aggregate status as the alert and obtain a fresh Merchant Center item-level download/API response before finalising affected-image counts or marking items cleared.

## Additional source-of-truth and API-path audit — 26 December 2026

### Public website catalogue stock fields

The live public `/assets/data/products.json` was retrieved and parsed after the feed snapshot. It contains **2,280 active product records**. All 2,280 have each of these fields set to `In Stock`:

- `availability`
- `availability_status`
- `stock_status`

This satisfies the exact three-field website stock-readiness assertion in the existing Google Merchant API Edge Function. It confirms the website's machine-readable state; it does not independently prove physical warehouse quantities or ability to fulfil every order.

### Item-level Merchant diagnostics sampled

Fresh item-level diagnostic queries confirmed the types of rejected offers and sample landing URLs:

- **Inappropriate image policy:** fresh item-level extraction returned four offer variants across three unique products (`SVKS000830`, `SVKS001325`, `SVKS002098`), each repeated across Demand Gen, Demand Gen on Discover, Free listings, Shopping ads and Video ads. Every returned row was `DISAPPROVED`. The aggregate diagnostics query reports eight products per destination, which does not reconcile with the four returned variants. Treat the item-level list as incomplete until a direct Merchant Center export resolves the difference. The 11 referenced product-gallery WebP files have not yet been visually inspected.
- **Landing page pending crawl:** the latest item-level extraction returned one Hindi/IN variant (`SVKS000910` — K276 Cross Holder Flange Yoke – RSB 325) repeated across five destinations, with “Pending online store check” / `DISAPPROVED`. The aggregate query says five products per destination. The public Hindi URL fetches successfully, but that does not prove Google has crawled or approved it.
- **Price updated:** 60 items per destination, but source status is `NOT_IMPACTED`. The item-level sample previously returned 12 unique product IDs. Treat this as a price/feed parity reconciliation queue, not an active disapproval.
- Small-image aggregate warnings report 1,012 per destination for Shopping/Video, but the item-level query returned 422 unique IDs. Low-image-quality aggregate warnings report 10 per destination while the item-level extraction returned one ID. Both issue groups are `NOT_IMPACTED`; reconcile their item counts before claiming the queues are complete.

### Existing owner-authenticated Google Merchant API function

The production Supabase project contains an active Edge Function, `google-merchant-api`, version 7, with JWT verification enabled. Its source supports:
- `inspect` and `auditProducts` for read-only Merchant Center data-source/product inspection.
- `previewExistingAvailability` for a read-only count of unique active `offerId + contentLanguage + feedLabel` variants, current availability states and variant counts by feed/language.
- `syncExistingAvailability` for the separate bulk supplemental-input write, which sets every active variant returned by that plan to `IN_STOCK`.
- `previewMissingProducts` and `syncMissingProducts` for a separate English/IN feed workflow.

The bulk sync is protected by an authenticated owner/admin JWT, a specific owner-email check and an explicit confirmation field. The Edge Function requires the existing API supplemental source to be present before the availability overlay is prepared. The sync will process all active variants returned by the Merchant Center product list, not merely the 364 English rows with missing availability. It may therefore affect currently in-stock, out-of-stock and unset offers across feeds/languages. **Do not run it on the strength of the aggregate report alone.**

The connected Supabase tools expose function source and database access but do not expose an Edge Function invocation action or an authenticated owner JWT. The live `previewExistingAvailability` action was not run. This is the remaining access step before any availability write—not an absence of Merchant API code.

### Corrective sequence

1. Run the owner-authenticated `inspect` and `auditProducts` read actions, recording active/archived variants, primary and supplemental data sources, feed labels, content languages and current availability.
2. Run `previewExistingAvailability`; compare its unique variant counts/current availability distribution with the Supermetrics feed report. Confirm the supplemental source belongs to the intended India offer scope before authorising a bulk write.
3. If preview demonstrates that the existing offers are intended to be represented as `IN_STOCK` under the approved website policy, the owner can explicitly approve the guarded sync. Otherwise, prepare an offer-level correction list and use accurate status per variant. Do not bulk-set OOS products to In Stock when Souviks cannot fulfil them.
4. After any approved sync, rerun `auditProducts` and Merchant diagnostics after processing. Verify the missing-availability disapprovals clear and that Hindi/English/other feed variants do not conflict.
5. Review the eight image-policy items and five pending-crawl items individually. Correct only the image or landing URL that is actually wrong.
6. Reconcile the 60 non-impacting price-update items with the rendered selling price, GST treatment and feed currency.
7. Confirm account-level shipping service, return policy and account health directly in Merchant Center. These settings are not exposed by the current Supermetrics data model or the source portions inspected here.

## Item-level catalogue reconciliation — 26 December 2026

The 364 English/IN blank-availability item IDs and 313 Hindi/IN out-of-stock item IDs were cross-matched to the current PR-branch website catalogue. All 677 rows matched current product IDs; all matched products are active, have positive selling prices and carry `In Stock` in all three website availability fields. There are 115 IDs in both groups, leaving 562 distinct affected products. This is an actual Merchant Center feed/catalogue parity discrepancy, not an orphan-ID or missing-product problem. Website state is not a physical stock count.

The current product-status connection is read-only. The Supabase Edge Function has an owner-authenticated `previewExistingAvailability` and separately guarded `syncExistingAvailability` action, but no authenticated Edge Function invocation tool is exposed here. The preview and sync were not executed; no feed change was made.

## Generated-candidate structured-data audit

The generated candidate covers 2,280 active products and 6,840 EN/HI/BN product pages. It has 2,139 products with positive prices and explicit offer availability; 141 without positive prices/explicit offer availability; 152 products without MPN (126 have invoice and unique HSN stock-reference evidence, not manufacturer MPNs); zero GTINs; zero explicit item-condition values; and zero shipping-details or return-policy markup. The audit found zero hard structured-data errors. These are eligibility/coverage gaps, not Google disapprovals. Do not infer GTIN, item condition, MPN, freight rates or return-policy terms.


### Demand Gen image disapprovals — 26 December follow-up

The refreshed item-level diagnostic contained four `Inappropriate image` disapprovals, all on **Demand Gen** (none on Free listings):
- `SVKS000830` — Tata Genuine Parts 886733000041 Oil Seal Frt Hub BS3/4/6 (EN).
- `SVKS001325` — Leyparts X7826200 Current Sensor (EN).
- `SVKS002098` — Leyparts FMA03200 Load Sensing Valve for 10x4 (EN and HI).

The live PDPs load their product galleries from:
- `/assets/images/products/SVKS000830/1.webp` through `4.webp`;
- `/assets/images/products/SVKS001325/1.webp` through `3.webp`;
- `/assets/images/products/SVKS002098/1.webp` through `4.webp`.

The page crawl confirms the gallery paths are present, but this research session could not retrieve the actual image binaries for visual inspection or inspect Google's image-specific policy feedback. Therefore, it is not yet possible to distinguish a disallowed overlay/mark, a mismatched image, a generated/illustrative asset issue or a false-positive classification. Do not replace all galleries or remove valid product assets based only on the generic issue code. These 11 actual WebP files remain a manual Merchant Center asset-review queue; inspect each image and Google's issue detail before changing them.

The Hindi item `SVKS000910` still shows `landing_page_pending_crawl` / “Pending online store check” in Free listings. Firecrawl could retrieve its public Hindi product page successfully, but that does not prove Google completed its review. Recheck after Google's next crawl; do not duplicate the product or change its availability to clear this status.

## Required corrective work

1. Identify the actual owners and update paths for the English IN, Hindi IN and AUTOPARTS feeds. Reconcile by Merchant Center item ID against the website source of truth before changing availability.
2. Resolve missing availability first. Only mark an offer in stock when Souviks can accept and fulfil it; keep backorder/unavailable states accurate.
3. Inspect the 20 inappropriate-image items and resolve image-policy violations. Treat small-image, low-quality and pending-crawl groups separately.
4. Reconcile the 60 price-update records against the rendered product pages and approved price source.
5. Confirm shipping service, return policy, account health and feed refresh directly in Merchant Center. The connected reporting tool is read-only and does not expose account-level shipping/returns settings.
6. Do not invent a flat shipping amount. Use validated packed weight, destination and the actual carrier/service configuration.

**Release status:** This refresh did not edit a feed, product, shipping service, return policy or Merchant Center setting. A feed/API write must be performed through the account's actual owner-controlled mechanism after item-level reconciliation; no unsupported bulk availability change is authorised by this report.


## Item-level feed diagnostics and product-snippet follow-up — 26 December 2026

A separate contact/metadata audit discovered a malformed English Current Sensor meta description for `SVKS001325`, with the same pattern in at least nine product snippets. The canonical product record contains the correct single `part_number` and `Haulage BSIII` application; the problem is caused by the snippet-generation logic, not missing or wrong catalogue fields. A shared builder fix and EN/HI/BN regression are in progress in PR #291. Check the generated output and production recrawl after release before closing the defect.

