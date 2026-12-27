# Priority landing-page GSC pulse — 27 December 2026

**PR:** #291 — Draft; no production metadata release from this PR.
**Source:** Authenticated Google Search Console Search Analytics via Supermetrics.
**Property:** `sc-domain:souviks.co.in`.
**Search type:** Web.
**Current window:** 28 November–25 December 2026 inclusive (28 days; finalized results only).
**Comparison window:** 31 October–27 November 2026 inclusive (28 days; finalized results only).
**Method:** Exact-URL filters for the same seven approved priority URLs; page-level correction enabled. A separate query/page export returned 232 rows. Query rows marked `(unknown)` are anonymized Google aggregates and must not be attributed to any named search term.

## Page-level comparison

| Priority page | Previous clicks / impressions | Current clicks / impressions | Previous CTR | Current CTR | Previous avg. position | Current avg. position |
|---|---:|---:|---:|---:|---:|---:|
| Tata Signa | 2 / 263 | 14 / 697 | 0.76% | 2.01% | 9.38 | 12.30 |
| TVS Girling | 5 / 331 | 12 / 857 | 1.51% | 1.40% | 7.80 | 6.99 |
| Tata Ace | 2 / 216 | 6 / 555 | 0.93% | 1.08% | 28.74 | 19.73 |
| Tata LPT | 3 / 255 | 5 / 356 | 1.18% | 1.40% | 10.75 | 12.08 |
| Tata Genuine Parts | 5 / 381 | 4 / 473 | 1.31% | 0.85% | 34.36 | 17.14 |
| Filters | 2 / 701 | 3 / 820 | 0.29% | 0.37% | 9.68 | 13.06 |
| Suspension & Steering | 1 / 224 | 0 / 514 | 0.45% | 0.00% | 20.88 | 19.05 |
| **Combined** | **20 / 2,371** | **44 / 4,272** | **0.84%** | **1.03%** | Not aggregated | Not aggregated |

Across these seven URLs, clicks increased by 24 and impressions by 1,901 between the adjacent windows. Combined CTR improved by approximately 0.19 percentage points. These are GSC observations, not proof that PR #291 caused the change: its category changes remain unreleased, and the two windows include naturally changing query demand. Do not average the page-level positions across URLs.

## Query observations and implications

### Tata Signa
- `tata signa parts`: 12 impressions, average position 12.50.
- `tata signa spare parts price list`: 12 impressions, position 10.58.
- `tata signa parts catalogue`: 7 impressions, position 20.00.
- `tata signa parts catalogue pdf`: 6 impressions, position 7.00.
- The live title is already `Tata Signa Spare Parts | Souviks`; description says 96 active parts and asks users to check part numbers and exact vehicle fitment.
- **Action:** retain the title and accurate current copy. Prioritize in-page links to the actual Signa parts and category groups, plus clear quote/current-price pathways. Do not promise a downloadable PDF price list unless one exists and is maintained.

### TVS Girling
- `tvs girling`: 28 impressions, average position 7.04.
- Exact reference `29933457`: 1 click / 10 impressions, position 4.00.
- Several other returned queries are exact part-number searches; query rows are low-volume and must not be generalized into broad demand.
- The live title already targets “TVS Girling Commercial Vehicle Parts”.
- **Action:** keep the brand positioning and make exact part-reference discovery, category grouping and vehicle-application links easy to reach. Avoid rewriting the page around generic brake-part claims unsupported by the catalogue.

### Tata Ace
- `tata ace accessories online`: 24 impressions, position 42.71.
- `tata ace spare parts list`: 22 impressions, position 34.36.
- `tata super ace accessories`: 25 impressions, position 50.04.
- `kf5110`: 29 impressions, position 6.07.
- The live title already says “Tata Ace Spare Parts”; current description reports 74 active parts.
- **Action:** preserve variant-aware discovery for Tata Ace, Ace HT and Super Ace. Do not broaden compatibility or call every accessory a spare part. Review the product/query mapping behind KFL reference KF5110 before changing the landing-page copy.

### Tata Genuine Parts
- Exact reference `885425092829`: 1 click / 12 impressions, position 7.25.
- Broad `tata genuine parts`: 9 impressions, position 68.22.
- The current title is `Tata Genuine Parts Commercial Vehicle Parts | Souviks`.
- **Action:** prioritize exact-reference navigation and clearly distinguish Tata Genuine Parts from aftermarket products. Recheck the clicked reference's availability, application and canonical product destination before promoting it.

### Filters
- `truck filters india aftermarket`: 30 impressions, position 15.07.
- `filter gasket kit`: 11 impressions, position 35.00.
- Other visible named queries include `diesel filter assembly` (2 impressions, position 31.50) and `truck filter price` (1 impression, position 22.00).
- Production title is still the generic `Filters | Souviks`; the new category title is staged in PR #291.
- **Action:** keep the approved commercial-vehicle filter title/content change in PR #291. Keep the page centred on verified air, fuel and other stocked filter groups; do not overfit a 30-impression query or imply Souviks manufactures filters.

### Suspension & Steering
- `steering yoke & teeth manufacturer`: 9 impressions, position 34.33.
- `steering yoke & teeth supplier`: 9 impressions, position 30.44.
- `drag link manufacturer in india`: 7 impressions, position 41.43.
- **Action:** do not mirror “manufacturer” as a company claim. Souviks is a parts supplier. Retain only stocked, verified steering/suspension groups and prioritize clear part-number/application navigation. The URL generated 514 impressions and no clicks in the current window, so the snippet and product-intent match need post-release CTR review.

### Tata LPT
- Visible query volume remains sparse: `544597504003c7` (2 impressions), `master cyl` (1), and `tata prima 2825.k` (1).
- **Action:** preserve model-specific page structure and existing evidence; collect more data before changing its copy.

## Reporting cautions

- The 232 query rows include `(unknown)` buckets for anonymized search demand. The named terms are a visible sample, not the complete query set.
- The GSC page-level query extraction reports 649 unknown-query impressions for Tata Signa, 659 for TVS Girling, 352 for Tata LPT, 372 for Tata Ace, 383 for Tata Genuine Parts, 739 for Filters and 465 for Suspension & Steering. These figures are a query-report correction bucket, not identifiable search terms.
- No mobile-versus-desktop conclusions are drawn from this report.
- This pulse does not provide URL Inspection verdicts, Google-selected canonicals, CrUX field CWV or a backlink inventory.
- Production category titles are unchanged while #291 remains Draft. The preview is not a production release.

## Next measurement actions

1. After the category metadata release, recrawl all 13 affected category groups in EN/HI/BN and verify each title/description/H1 in production.
2. Compare the next finalized 28-day window with this exact baseline; watch Filters and Suspension & Steering CTR separately.
3. Recheck the Tata Signa and Tata Ace vehicle pages for exact product links and variant boundaries, not just keyword inclusion.
4. Obtain representative URL Inspection data and the full Search Console Links exports; these remain separate P0 evidence requirements.
