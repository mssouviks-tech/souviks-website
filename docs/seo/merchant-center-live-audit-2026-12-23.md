# Google Merchant Center live audit — 23 December 2026

## Connection and scope

- Merchant Center account: **Souviks**, ID **5847229759**.
- Supermetrics source GMC is now **AUTHENTICATED** (reconnected on 23 December). One account is visible to the connected login.
- The available source is a reporting connection. It exposes Merchant performance, diagnostics, product and pricing reports; it does not expose product/feed writes, feed refresh, account settings, shipping-service settings, return-policy settings or account-health management. No Merchant Center item was edited or feed refreshed through this connection.
- The live report is cached for product/diagnostic data. Product/feed breakdown cache timestamp: 23 December 2026, 12:31 IST. Performance report: last 30 days, retrieved without cache.

## Product availability in Merchant Center

The Product report returned **2,053 product records across feed-label/language/availability groups**. These rows are not a unique catalogue-SKU count; the same SKU can appear in more than one language or feed label.

| Feed label | Language | Merchant Center availability | Product records |
|---|---|---|---:|
| AUTOPARTS | en | IN_STOCK | 539 |
| IN | en | Missing | 668 |
| IN | en | IN_STOCK | 58 |
| IN | en | OUT_OF_STOCK | 2 |
| IN | hi | OUT_OF_STOCK | 622 |
| IN | hi | IN_STOCK | 164 |
| | | **Total** | **2,053** |

The same SKU can have conflicting statuses between records. Example: SVKS000002 is IN_STOCK for the English AUTOPARTS item and OUT_OF_STOCK for the Hindi IN item. The live English product page currently says **“Availability subject to confirmation”**, so it does not agree with the English Merchant Center IN_STOCK value.

### Unique-SKU coverage reconciliation (23 December 2026)

The 2,053 Merchant Center rows normalize to **1,370 unique SKU IDs** after case-normalizing the item IDs. Every one of those IDs matches an active website catalogue SKU. Conversely, **910 of the 2,280 active website SKUs do not appear in the Merchant Center product report**.

Unique SKU availability combinations:

| Status combination across feed records | Unique SKUs |
|---|---:|
| IN_STOCK only | 482 |
| OUT_OF_STOCK only | 87 |
| Availability missing only | 201 |
| IN_STOCK + OUT_OF_STOCK | 133 |
| Missing + OUT_OF_STOCK | 403 |
| Missing + IN_STOCK | 64 |
| **Total unique Merchant Center SKUs** | **1,370** |

Thus **600 unique SKUs have inconsistent values across their Merchant Center entries**, while 201 have no availability on any returned entry. Feed rows are not unique products: language and feed-label records can differ for the same SKU. The 910 website SKUs absent from this report are a feed-coverage gap; changing website availability alone cannot create those missing Merchant Center items.

The 910 absent SKUs are not all explained by missing website prices: **769 have a positive catalogue selling price and a product image**, while 141 are the catalogue's unpriced enquiry-only products. The feed report also returned 2,051 of 2,053 rows with INR prices and 2 without a price/currency. This points to an additional feed-coverage/sync gap for priced website products, not only a missing-price filter.

## Product diagnostics

| Merchant Center issue | Product count reported | State / destination |
|---|---:|---|
| Missing required availability | 3,310 | Disapproved across Demand Gen, Discover, Free listings, Shopping ads and Video ads |
| Landing page pending crawl | 345 | Disapproved while processing |
| Image too small for high-resolution enforcement | 2,395 | Not currently impacted; reported for Shopping and Video ads |
| Attribute pending review | 55 | Disapproved / pending processing |
| Discovery ads policy attribute violation | 20 | Disapproved for Demand Gen / Discover surfaces |
| Price updated | 60 | Not impacted |
| Image-link internal error fallback | 10 | Not impacted |
| Low image quality | 10 | Not impacted |

Counts are issue-level diagnostics, not additive unique-product totals. A single item can have multiple issues and an issue can repeat across serving destinations.

## Merchant performance

Last 30 days:
- Impressions: **25,018**
- Clicks: **361**
- Conversions: **0**

This is the Merchant performance report from the connected source; it should not be conflated with GA4 purchases or organic Search Console clicks.

## Owner availability instruction applied to the catalogue source

On 23 December 2026, the owner instructed that all products be marked **In Stock**. The current canonical catalogue snapshot contains **2,280 active products**. A dated approval manifest now records the exact 2,280 product IDs; the catalogue build applies In Stock to availability, availability_status and stock_status for that exact set. The build fails rather than silently extending the declaration to newly added products.

This is an owner-declared availability state, not a quantity-on-hand reconciliation. Google's definition of in_stock requires that the seller accept orders and be able to fulfil them in a timely manner. For items that are not currently available but can be ordered for later dispatch, Google's supported value is backorder, with an accurate availability_date shown on the landing page. Any such items must be corrected before they are represented as immediately in stock.

## Current blockers and next steps

1. **Deploy and regenerate product pages.** The new catalogue approval updates canonical product data, localized product pages and Product/Offer structured data in the PR build. This does not directly edit Merchant Center.
2. **Refresh the underlying Merchant Center data source.** The current reporting connection cannot write product data or trigger a feed refresh. The source/feed behind the IN and AUTOPARTS labels must be identified and refreshed in Merchant Center or through its actual feed/API integration. Recheck language variants so an obsolete Hindi row cannot continue to say OUT_OF_STOCK.
3. **Resolve India shipping configuration.** The reporting source does not expose account settings. Confirm an account-level weight/destination shipping service or complete product shipping attributes using validated packed weights, destination zones and current carrier rates. Do not invent a flat shipping rate.
4. **Confirm return policy, website claim and account health** directly in Merchant Center; these are not available through the current report connection.
5. **Work the remaining diagnostic queues.** Prioritise missing availability, landing-page crawl, and high-resolution image warnings. Retest prices and page/schema parity after the feed refresh.

## Google policy references

- Availability and consistency requirements: https://support.google.com/merchants/answer/6324448
- Product data specification: https://support.google.com/merchants/answer/7052112
- Missing availability: https://support.google.com/merchants/answer/12157545
- Mismatched availability: https://support.google.com/merchants/answer/12470049
- Landing-page requirements: https://support.google.com/merchants/answer/4752265
- Shipping settings and advanced cost tables: https://support.google.com/merchants/answer/12577710


## Refreshed read-only feed and diagnostics snapshot — 24 December 2026

**Source:** authenticated Supermetrics Google Merchant Center reporting connection, account 5847229759. The product and diagnostics responses were cached at 24 December 2026, 00:39 IST. The reporting connection exposes data only; it does not edit products, refresh feeds or change shipping, returns or account settings.

### Product rows by feed label and language

The report returned 2,053 item records. These are language/feed-label rows, not unique catalogue SKUs.

| Feed label | Language | Availability | Item records |
|---|---|---|---:|
| IN | en | Missing | 722 |
| IN | en | IN_STOCK | 3 |
| IN | en | OUT_OF_STOCK | 1 |
| AUTOPARTS | en | IN_STOCK | 537 |
| IN | hi | IN_STOCK | 159 |
| IN | hi | OUT_OF_STOCK | 631 |
| **Total** |  |  | **2,053** |

Across the 2,053 feed rows, 699 say IN_STOCK, 632 say OUT_OF_STOCK and 722 have no availability value. The English IN feed accounts for 722 missing values; the Hindi IN feed still has 631 OUT_OF_STOCK rows. The separate AUTOPARTS English label has 537 IN_STOCK rows. The owner-approved website catalogue availability state does not automatically propagate to these Merchant Center feed records, and language/feed-label variants for the same SKU can disagree.

The previous 23 December 12:31 IST snapshot had the same total row count but a different availability distribution. The new snapshot does not recompute unique-SKU coverage or prove that any individual catalogue SKU now has a consistent feed state. Keep the 1,370 unique-SKU and 910 missing-feed-SKU reconciliation as the earlier dated reconciliation until it is rerun against item IDs.

### Product diagnostics

| Issue | Reported products per affected destination | Destinations / state |
|---|---:|---|
| Missing required availability | 3,575 | Demand Gen, Discover, Free listings, Shopping ads and Video ads; disapproved |
| Landing page pending crawl | 235 | Demand Gen, Discover, Free listings, Shopping ads and Video ads; disapproved pending processing |
| Image too small for high-resolution enforcement | 2,340 | Shopping ads and Video ads; not currently impacted |
| Price updated | 60 | Five destinations; not currently impacted |
| Image pending review | 55 | Demand Gen and Discover; disapproved pending review |
| Discovery ads image-policy violation | 20 | Demand Gen and Discover; disapproved |
| Image-link internal error fallback | 10 | Five destinations; not currently impacted |
| Low image quality | 10 | Five destinations; not currently impacted |

These diagnostics are destination-specific issue counts, not additive unique-product totals. For example, the 3,575 missing-availability count repeats across five destinations; it must not be reported as 17,875 unique products.

### Actions still required

1. Identify the source/feed owners for the IN and AUTOPARTS labels and refresh the feed through the actual Merchant Center feed/API mechanism. This Supermetrics connection is read-only.
2. Reconcile each feed item ID against the owner-approved website catalogue state, including EN/HI variants, before changing availability. In-stock must mean the seller accepts the order and can fulfil it; backorder and availability dates must be used where that is the real offer.
3. Resolve missing availability and pending-crawl disapprovals first. Then improve image source dimensions and quality, and recheck price parity against rendered product pages.
4. Confirm shipping services, returns policy and account health directly in Merchant Center. Do not invent a flat freight rate or promise dispatch timing that the weight/destination carrier calculation cannot support.

**No Merchant Center product, feed or account setting was changed by this refresh.**