# Souviks SEO — First-Party Search Performance Review

**Captured:** 26 December 2026  
**Reporting window:** 26 November–23 December 2026  
**Sources:** Google Search Console through Supermetrics (`sc-domain:souviks.co.in`, finalized data) and GA4 through Supermetrics (property `556058033`, Organic Search landing pages; Asia/Kolkata timezone).

This is a pre-release measurement baseline. It does not measure the effect of the unmerged PR #291 candidate changes.

## 1. Priority page performance

| Live URL | GSC clicks | Impressions | CTR | Average position | GA4 organic sessions |
|---|---:|---:|---:|---:|---:|
| /en/categories/filters | 3 | 831 | 0.36% | 12.92 | 2 |
| /en/vehicles/tata-ace | 5 | 547 | 0.91% | 19.73 | 6 |
| /en/vehicles/ashok-leyland-2516 | 3 | 598 | 0.50% | 18.62 | Not in top 100 landing-page rows |
| /en/brands/tata-genuine-parts | 4 | 466 | 0.86% | 17.31 | 4 |
| /en/vehicles/tata-lpt | 4 | 357 | 1.12% | 12.14 | 4 |
| /en/vehicles/tata-signa | 13 | 701 | 1.85% | 12.38 | 12 |
| /en/categories/brakes | 4 | 486 | 0.82% | 14.31 | 4 |
| /en/brands/tvs-girling | 11 | 844 | 1.30% | 6.95 | 13 |

GA4 sessions are Organic Search sessions for the same reporting window. Search Console and GA4 use different measurement models; do not expect their clicks and sessions to match one-to-one.

## 2. Query-level evidence for priority pages

### Filters category

The page returned 35 query rows. Three clicks and 750 impressions were grouped as `(unknown)`. Among visible query rows:

- `truck filters india aftermarket`: 30 impressions, average position 15.07, no clicks.
- `filter gasket kit`: 13 impressions, average position 35.38, no clicks.
- `diesel filter assembly`: 2 impressions, average position 31.50, no clicks.

This page is the clearest category CTR opportunity: 831 impressions, 3 clicks and an average position near 13. The existing draft title and description in PR #291 are materially more descriptive than the live title:

- Live: `Filters | Souviks`
- PR #291 candidate: `Truck Filters for Commercial Vehicles in India | Souviks`
- Candidate H1: `Commercial Vehicle Filters`
- Candidate description: `Browse 280 truck filter parts in India at Souviks, including Fleetguard, Leyparts, Tata Genuine Parts, Bosch and Mahle. Confirm part and engine fitment.`

Keep the candidate's brand and catalogue-count claims tied to the generated catalogue snapshot; revalidate them at merge/build time.

### Tata Ace vehicle page

The page returned 38 query rows. Three clicks and 366 impressions were grouped as `(unknown)`. Visible terms included:

- `tata ace spare parts list`: 20 impressions, average position 34.80.
- `tata super ace accessories`: 25 impressions, average position 50.48.
- `tata ace accessories online`: 24 impressions, average position 42.75.
- `tata ace body parts price list`: 10 impressions, average position 29.20, one click.
- `kf5110`: 30 impressions, average position 6.07, no click.

The page has 547 impressions but an average position of 19.73. PR #291 changes the title from `Tata Ace Spare Parts | Souviks` to `Tata Ace Spare Parts Catalogue | Souviks` and describes 74 active listings with prices shown on 74. That is a better catalogue-intent match; do not add accessory or fitment claims beyond verified catalogue data.

### Ashok Leyland 2516 vehicle page

The page returned 23 query rows. Three clicks and 543 impressions were grouped as `(unknown)`. Visible terms included:

- `ashok leyland 2516`: 19 impressions, average position 25.05.
- `al 2516`: 9 impressions, average position 18.56.
- `leyland 2516`: 4 impressions, average position 7.25.

The current page has 598 impressions, 3 clicks and an average position of 18.62. PR #291 retains the title `Ashok Leyland 2516 Spare Parts | Souviks` but makes the description more explicit: 193 mapped listings, 191 with prices shown, and a fitment verification reminder. Keep the word **mapped** rather than upgrading it to **confirmed fitment**.

## 3. PR #291 candidate metadata check

The following was checked directly in the generated HTML on branch `seo/priority-category-titles-2026-12-12`. The branch is not live production.

| Page | Live main title | PR #291 candidate title | Review |
|---|---|---|---|
| Filters | Filters | Souviks | Truck Filters for Commercial Vehicles in India | Souviks | Clear improvement in category and commercial-vehicle intent. |
| Tata Genuine Parts | Tata Genuine Parts Commercial Vehicle Parts | Souviks | Tata Genuine Parts for Commercial Vehicles | Souviks | More natural wording; description adds listing/category and fitment context. |
| Tata Ace | Tata Ace Spare Parts | Souviks | Tata Ace Spare Parts Catalogue | Souviks | Better match to catalogue intent and the measured query set. |
| Tata LPT | Tata LPT Spare Parts | Souviks | Tata LPT Spare Parts | Souviks | Title retained; candidate description adds active-part count and category context. |
| Tata Signa | Tata Signa Spare Parts | Souviks | Tata Signa Spare Parts Catalogue | Souviks | Clear catalogue positioning; monitor CTR after release. |
| Ashok Leyland 2516 | Ashok Leyland 2516 Spare Parts | Souviks | Ashok Leyland 2516 Spare Parts | Souviks | Title retained; candidate description distinguishes mapped listings from price coverage. |

Do not attribute any ranking or CTR improvement to these candidate edits until they are merged, deployed, re-crawled and observed over a comparable period.

## 4. Recommended measurement-led priorities

1. **Filters category — first priority.** It has 831 impressions but only 3 clicks. The PR #291 candidate metadata addresses the generic title problem. Preserve the exact fitment and price qualifications and re-check the listing count after catalogue rebuild.
2. **Tata Ace — second priority.** The position is weak and the search terms mix part-list, price-list and accessory intent. Keep the page catalogue-led; only add content for product families and applications that the current catalogue supports.
3. **Ashok Leyland 2516 — second priority.** Improve the introductory model/application context using verified mapped products. Do not describe mapped entries as confirmed fitment. Position 18.62 indicates that a title rewrite alone is unlikely to solve the ranking gap.
4. **Tata Genuine Parts and Tata LPT — next.** Both have meaningful impressions with CTR below 1.2% and average positions beyond 12. Retain the approved metadata and strengthen relevant product/category links.
5. **TVS Girling — snippet test candidate.** It already averages position 6.95 but CTR is 1.30% across 844 impressions. Review query intent and search snippet before changing a page that is already on page one.

## 5. Analytics and release status

The GA4 event inventory for this window contained `form_submit` (11 events across 7 sessions), `request_part_click` (13 events across 9 sessions), and no `generate_lead` event. This warrants a controlled form-submission verification, not a conclusion that measurement is broken. The export hubs launched on 25 December, after the GSC/GA4 reporting cutoff in this review; this period is not their launch-performance baseline.

PR #291's latest automatic validation run (#51936358938) completed successfully. The current head also has successful Final Regression Matrix, PR Preview Performance, International Export Pages Contract, Business/Accessibility Contract, JavaScript Architecture and Secret Scan checks. The PR remains **Draft**; the catalogue release gate is skipped while Draft. The generated diff is large (7,385 changed files; 162,145 additions and 94,012 deletions), so passing automation is not a substitute for reviewing the complete generated candidate and release scope.

## 6. Next measurement cycle

After the owner-reviewed PR is merged and deployed:

- Re-run GSC page/query reports on the same date-window basis, with a fresh 28-day comparison.
- Inspect Google-selected canonicals and indexing for the priority URLs.
- Compare title/description changes against CTR and average position, separating seasonality and catalogue changes.
- Review GA4 Organic Search landing pages and key events by page.
- Confirm the export RFQ with one approved end-to-end submission and verify CRM, mailbox and the intended GA4 lead event.


## 7. Production metadata versus PR #291 candidate — forced live fetch

On **26 December 2026 at approximately 11:21 UTC**, the four priority pages were re-fetched from origin with cache bypass. All returned HTTP 200, index/follow directives and self-canonicals. The search-result changes below remain staged on PR #291, not production.

| Page | Live production title | Live description / catalogue claim | PR #291 candidate title / treatment |
|---|---|---|---|
| Filters | `Filters \| Souviks` | 280 active items; generic current title; current H1 is `Filters`. | `Truck Filters for Commercial Vehicles in India \| Souviks`; candidate H1 is `Commercial Vehicle Filters`. |
| Tata Ace | `Tata Ace Spare Parts \| Souviks` | 74 active parts; vehicle-specific catalogue context. | `Tata Ace Spare Parts Catalogue \| Souviks`; catalogue-intent wording. |
| Ashok Leyland 2516 | `Ashok Leyland 2516 Spare Parts \| Souviks` | 193 active parts; application language is still explicitly catalogue-based. | Title retained; expanded description distinguishes mapped listings and priced rows. Keep “mapped” separate from independently confirmed exact-variant fitment. |
| Tata Genuine Parts | `Tata Genuine Parts Commercial Vehicle Parts \| Souviks` | 101 active products; current title is less natural than the candidate. | `Tata Genuine Parts for Commercial Vehicles \| Souviks`. |

The live metadata and exact URL fetches match the pre-release GSC baseline in this report. The approved draft changes are not live and cannot explain or receive credit for the reporting-window rankings. Re-check the generated candidate and the same four production URLs after PR #291 is merged and deployed; then begin a fresh comparable GSC/GA4 observation window.

