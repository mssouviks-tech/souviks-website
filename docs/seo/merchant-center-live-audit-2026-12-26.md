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
| Image too small for high-resolution enforcement | 2,530 per destination | Shopping ads, Video ads | NOT_IMPACTED |
| Price updated / mismatched product price | 60 per destination | Five destinations | NOT_IMPACTED |
| Inappropriate image | 20 per destination | Demand Gen, Discover | DISAPPROVED |
| Low image quality | 10 per destination | Five destinations | NOT_IMPACTED |
| Landing page pending crawl | 5 per destination | Five destinations | DISAPPROVED |

Counts repeat across destinations. For example, the missing-availability figure must not be multiplied by five and reported as 9,100 unique affected products. The empty diagnostic row returned 6,354 records without an issue code or description; it is not classified as an issue.

## Required corrective work

1. Identify the actual owners and update paths for the English IN, Hindi IN and AUTOPARTS feeds. Reconcile by Merchant Center item ID against the website source of truth before changing availability.
2. Resolve missing availability first. Only mark an offer in stock when Souviks can accept and fulfil it; keep backorder/unavailable states accurate.
3. Inspect the 20 inappropriate-image items and resolve image-policy violations. Treat small-image, low-quality and pending-crawl groups separately.
4. Reconcile the 60 price-update records against the rendered product pages and approved price source.
5. Confirm shipping service, return policy, account health and feed refresh directly in Merchant Center. The connected reporting tool is read-only and does not expose account-level shipping/returns settings.
6. Do not invent a flat shipping amount. Use validated packed weight, destination and the actual carrier/service configuration.

**Release status:** This refresh did not edit a feed, product, shipping service, return policy or Merchant Center setting. A feed/API write must be performed through the account's actual owner-controlled mechanism after item-level reconciliation; no unsupported bulk availability change is authorised by this report.
