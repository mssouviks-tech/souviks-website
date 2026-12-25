# Priority landing-page pulse — 25 December 2026

**Working PR:** #291 — Draft
**Source:** Authenticated Google Search Console Search Analytics via Supermetrics; property `sc-domain:souviks.co.in`.
**Scope:** Web search, exact-URL page filters, finalized data, 30 daily rows from 24 November to 23 December 2026, PAGE_LEVEL discrepancy correction.

This is a measurement snapshot and implementation brief. It is not evidence that unreleased PR changes have improved rankings or CTR.

## 1. Exact-URL page totals

| Landing page | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Filters | 3 | 896 | 0.33% | 12.38 |
| Tata Genuine Parts | 5 | 485 | 1.03% | 17.24 |
| TVS Girling | 11 | 866 | 1.27% | 6.92 |
| Tata Signa | 13 | 742 | 1.75% | 12.29 |
| Tata LPT | 4 | 385 | 1.04% | 12.03 |
| Tata Ace | 6 | 579 | 1.04% | 19.69 |
| Suspension & Steering | 0 | 562 | 0.00% | 19.35 |
| **Combined** | **42** | **4,515** | **0.93%** | — |

Combined CTR is calculated from summed page clicks and impressions. Average position is not combined across unrelated URLs. Query rows below are partial samples: Google suppresses some queries into `(unknown)`. Those rows are not keywords and visible query rows do not reproduce the page totals.

## 2. Page-specific query evidence and decisions

### Filters — `/en/categories/filters`
- Identifiable query: `truck filters india aftermarket` — 30 impressions, average position 15.07.
- `filter gasket kit` — 16 impressions, position 35.44, but the active catalogue does not establish a separate filter-gasket product line. Do not add that claim.
- Existing candidate copy covers catalogue-supported air, coolant, fuel, hydraulic and oil filters; filter elements, heads, housings and fuel-water separators.
- Candidate title: **Truck Filters for Commercial Vehicles in India | Souviks**. Keep the existing H1 pending approval. Do not add universal micron, efficiency or replacement-interval claims.

### Suspension & Steering — `/en/categories/suspension-steering`
- Identifiable queries: `steering yoke & teeth manufacturer` (13 impressions; position 35.00), `steering yoke & teeth supplier` (12; position 30.50), and `drag link manufacturer in india` (10; position 42.40).
- Existing candidate copy is limited to recorded leaf springs, spring pins, tie-rod ends, drag links, king-pin kits, U-bolts, cross-joint components including cross holders/half-yokes, slip yokes and drive-flange teeth.
- Candidate title: **Truck Suspension & Steering Parts | Souviks**.
- Do not claim Souviks manufactures parts or describe a separate steering-yoke line. Steering/suspension claims require qualified review; no generic torque, adjustment or safety instructions should be added.

### TVS Girling — `/en/brands/tvs-girling`
- Page total: 11 clicks / 866 impressions; 1.27% CTR; average position 6.92.
- Identifiable queries include `tvs girling` (33 impressions; position 6.82), `29067792` (12; position 5.42), `29933457` (10; position 4.00), and `29932596` (9; position 2.56).
- Existing candidate hero describes 129 active listings, including 16 clutch master cylinders, 3 brake-pad kits and 14 air-repair kits.
- Candidate title: **TVS Girling Parts Catalogue | Souviks**. Existing query-priority groups are Clutch Parts, Air System and Brakes. Exact-reference searches should resolve to their matching PDPs. Do not claim authorisation or endorsement.

### Tata Genuine Parts — `/en/brands/tata-genuine-parts`
- Page total: 5 clicks / 485 impressions; 1.03% CTR; average position 17.24.
- Identifiable exact-reference queries include `885425092829` (1 click / 12 impressions; position 6.92), `554629100109` (4; position 4.50), and `571005116302` (5; position 7.20).
- Broad brand queries remain weak in this sample: `tata genuine parts` (10 impressions; position 68.00), `tata motors genuine parts` (7; position 59.14).
- Candidate title: **Tata Genuine Parts for Commercial Vehicles | Souviks**. Maintain category entry points, but route exact-reference queries to their product pages. Do not imply authorised-stockist status without documentary evidence.

### Tata Signa — `/en/vehicles/tata-signa`
- Page total: 13 clicks / 742 impressions; 1.75% CTR; average position 12.29.
- Identifiable queries include `tata signa parts` (14 impressions; position 15.07), `tata signa spare parts price list` (13; position 10.46), `tata signa parts catalogue` (10; position 19.70), and `tata signa parts catalogue pdf` (6; position 7.00).
- Existing candidate content states 96 listings across 10 categories; 94 show prices and two require quotation. It requests exact variant, model year, engine and axle/mounting position.
- Candidate title: **Tata Signa Spare Parts Catalogue | Souviks**. Do not imply a complete downloadable PDF or a static comprehensive price list.

### Tata LPT — `/en/vehicles/tata-lpt`
- Page total: 4 clicks / 385 impressions; 1.04% CTR; average position 12.03.
- Identifiable query data is sparse: `544597504003c7` (2 impressions; position 4.50), `master cyl` (1; position 4.00), and `tata prima 2825.k` (1; position 87.00). This does not support broad speculative copy changes.
- Retain exact LPT series/model, year, engine and axle/mounting confirmation language.
- **Count discrepancy:** production/main lists 262 Tata LPT products; the PR candidate lists 260. The two excluded records are SVKS000482 (TVS Girling 29068117) and SVKS000484 (TVS Girling 29068161). In main both list Tata LPT; in the PR candidate, 29068117 is mapped to Tata 2515 and Tata 3515, while 29068161 has no exact vehicle application and carries a supplier-confirmation caveat. The 260 count is deliberate evidence-bounded treatment, not a missing-product build error. Keep it only after qualified review accepts the source evidence. Do not silently restore 262 or generalise fitment across all LPT variants.
- Candidate title: **Tata LPT Spare Parts | Souviks**.

### Tata Ace — `/en/vehicles/tata-ace`
- Page total: 6 clicks / 579 impressions; 1.04% CTR; average position 19.69.
- Identifiable queries include `885425092829` (1 click / 7 impressions; position 7.86), `KF5110` (32 impressions; position 6.22), `tata ace spare parts list` (21; position 36.38), `tata ace accessories online` (26; position 42.88), and `tata super ace accessories` (27; position 50.26).
- Existing candidate copy describes 74 active listings across 10 categories and distinguishes recorded Ace-family variants. It mentions KFL I.J. Cross KF5110 for Tata Ace and Tata Genuine Parts clutch set 885425092829 for Tata Ace and Tata Magic only where catalogue records support those applications.
- Candidate title: **Tata Ace Spare Parts Catalogue | Souviks**. Do not imply every product fits every Ace generation or variant, and do not claim an unsupported accessories range.

## 3. Generator improvement staged in PR 291

The existing “Browse by” navigation used query-priority ordering, but the full product galleries remained alphabetical. This could place small product groups ahead of larger groups on important vehicle pages.

The canonical gallery generator now:
1. Places a query-priority group first when that group is present.
2. Orders remaining groups by descending active catalogue-product count.
3. Uses group name and ID as deterministic tie-breakers.

This changes presentation order only. It does not alter URLs, product IDs, vehicle applications, reference values, product counts or fitment claims. A regression test now covers TVS Girling query priorities, Suspension & Steering query priorities, and Tata Ace count-based group ordering.

## 4. QA, approvals and release status

- [x] Owner approved the five English category H1 overrides on 25 December 2026. The candidate H1s are Filters → **Commercial Vehicle Filters**; Suspension & Steering → **Truck Suspension & Steering Parts**; Brakes → **Truck & Bus Brake Components**; Bearings → **Commercial Vehicle Bearings**; Clutch Parts → **Truck Clutch Parts & Components**. Generated-output tests pass. Hindi and Bengali localized headings remain separately authored.
- [x] First-screen content, gallery order, card destinations, counts and localized entity output were verified in the generated English, Hindi and Bengali preview.
- [x] Owner approved the Tata LPT 260 → 262 family-page count decision. The generated candidate confirms 262 active Tata LPT listings, with the two TVS Girling additions retained as separate records and exact-variant caveats.
- [x] Owner approved the priority category copy and fitment caveats on 25 December. The public-source desk review is recorded in `docs/seo/public-source-review-2026-12-25.md`; Souvik Sadhu's procurement/source review and any specialist safety-critical technical review remain pending.
- [x] Mobile visual screenshots for five priority categories across English, Hindi and Bengali were captured and inspected for obvious clipping/overflow. PageSpeed was run against all seven preview and production priority URLs on 25 December.
- [x] Generated-candidate validation, full regression matrix, SEO contracts, secret scan, JavaScript architecture, accessibility/business and export/RFQ contracts passed on exact head `d1ad734f768b8ad8fb06b73d6ea16d80993ec9f8`. The documentation-only execution-plan update to head `9236f36e3a32f4ea327108e925821ef677838ecc` triggered a fresh validation cycle; check the current PR run before release.
- [ ] Lighthouse remains skipped while PR #291 is Draft. The generated candidate has PageSpeed lab checks via Supermetrics, but GitHub's Lighthouse release job has not run.
- [ ] After reviewed approval, merge and production deployment, record an equivalent finalized Search Console period and compare clicks/CTR/position. Do not claim uplift from draft or preview data.

**Interpretation limits:** average position is query-mix dependent. Query samples are incomplete because Google suppresses some query data. These metrics are dated GSC reporting baselines, not evidence that unreleased copy changes caused ranking or CTR gains.

## 5. Device-attribution check — 25 December 2026

A second exact-URL Search Console pull used the `page,device` dimensions with the same 24 November–23 December finalized Web-search window and PAGE_LEVEL discrepancy correction.

| Landing page | Unknown page/device impressions | Share of page impressions | Identifiable device impressions |
|---|---:|---:|---|
| Filters | 811 / 896 | 90.5% | Desktop 38; Mobile 47 |
| Tata Genuine Parts | 391 / 485 | 80.6% | Mobile 37; Desktop 56; Tablet 1 |
| TVS Girling | 661 / 866 | 76.3% | Mobile 152; Desktop 53 |
| Tata Signa | 687 / 742 | 92.6% | Desktop 3; Mobile 52 |
| Tata LPT | 381 / 385 | 99.0% | Desktop 3; Mobile 1 |
| Tata Ace | 386 / 579 | 66.7% | Mobile 123; Desktop 59; Tablet 11 |
| Suspension & Steering | 501 / 562 | 89.1% | Desktop 44; Mobile 17 |

The returned unknown row also contains many of the clicks: Filters 3, Tata Genuine Parts 4, TVS Girling 10, Tata Signa 13, Tata LPT 4, Tata Ace 3 and Suspension & Steering 0. The identifiable device rows add 1 mobile click for Tata Genuine Parts, 1 mobile click for TVS Girling and 3 mobile clicks for Tata Ace.

**Interpretation:** the device report does not account for 66.7%–99.0% of page impressions at identifiable page/device level. Do not calculate complete mobile-versus-desktop CTR, device share or device ranking from these partial rows. The page-level totals in section 1 remain the reporting baseline; URL Inspection and Google's selected canonical remain separate open technical checks.

## 6. Production metadata versus PR candidate

A 25 December Supermetrics GSC page-tag query (cached connector result at 14:35 UTC) returned the following production title tags. These are source-reported production metadata values, not a substitute for a browser crawl or Google's selected-canonical verdict.

| Page | Production title tag reported | PR candidate title |
|---|---|---|
| Filters | Filters \| Souviks | Truck Filters for Commercial Vehicles in India \| Souviks |
| Suspension & Steering | Suspension & Steering \| Souviks | Truck Suspension & Steering Parts \| Souviks |
| TVS Girling | TVS Girling Commercial Vehicle Parts \| Souviks | TVS Girling Parts Catalogue \| Souviks |
| Tata Genuine Parts | Tata Genuine Parts Commercial Vehicle Parts \| Souviks | Tata Genuine Parts for Commercial Vehicles \| Souviks |
| Tata Signa | Tata Signa Spare Parts \| Souviks | Tata Signa Spare Parts Catalogue \| Souviks |
| Tata LPT | Tata LPT Spare Parts \| Souviks | Tata LPT Spare Parts \| Souviks |
| Tata Ace | Tata Ace Spare Parts \| Souviks | Tata Ace Spare Parts Catalogue \| Souviks |

The generated candidate applies the five owner-approved English category H1s listed in section 4. The vehicle and brand page H1s remain their existing clear page/entity labels. Hindi and Bengali keep their localized heading text; their generated routes and localized copy were checked separately.

The PR candidate also replaces generic category/brand descriptions with query-informed catalogue copy and keeps vehicle descriptions aligned to active catalogue coverage, visible price status and variant/fitment caveats. Tata LPT candidate metadata uses 260 listings; see the explicit two-record evidence note in section 2 and the 25 December count decision in the landing-page brief.

**Release comparison:** the candidate title and description fields are code/branch output only. They have not been deployed to production. Do not infer a live CTR improvement from the draft title changes.


## 7. Fresh production measurement update — 25 December 2026

### Google Search Console — finalized Web data

An exact-URL page-only pull was refreshed through the authenticated Supermetrics Google Search Console source for property `sc-domain:souviks.co.in`, Web search, finalized results, 27 November–24 December 2026 inclusive. These figures supersede section 1 for the newer 28-day reporting window; section 1 is retained as the earlier 24 November–23 December comparison.

| Landing page | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Tata Signa | 13 | 701 | 1.85% | 12.38 |
| TVS Girling | 11 | 844 | 1.30% | 6.95 |
| Tata Ace | 5 | 547 | 0.91% | 19.73 |
| Tata Genuine Parts | 4 | 466 | 0.86% | 17.31 |
| Tata LPT | 4 | 357 | 1.12% | 12.14 |
| Filters | 3 | 831 | 0.36% | 12.92 |
| Suspension & Steering | 0 | 525 | 0.00% | 19.19 |
| **Combined** | **40** | **4,271** | **0.94%** | — |

The page/device query returned only a partial attribution set for these URLs; it does not reconcile the page-level impressions/clicks. Do not derive complete mobile/desktop CTR or share from those rows. Search Console page totals above remain the authoritative comparison measure for this snapshot.

### Google Analytics 4 — production property only

Supermetrics authentication discovery confirms Google Analytics 4 is authenticated. Two properties are connected: property `545011344` records only `www.souviks.co.in` in the 30-day hostname check and is used as the production source; property `556058033` also contains localhost and multiple `souviks-website.pages.dev` preview hostnames and is excluded from production reporting.

For the rolling last 30 days as checked on 25 December 2026, the production hostname recorded **5,806 sessions, 7,055 page views and 20,825 events**. The event-name report returned only:
- `page_view`: 7,055 events
- `session_start`: 5,718 events
- `first_visit`: 5,513 events
- `user_engagement`: 2,539 events

No `generate_lead`, `add_to_cart` or `purchase` event appeared in the production event-name report during this period. This means the current GA4 configuration does not yet provide a usable production conversion trail for Request-a-Part or checkout. A passing analytics contract is not evidence of successful production event capture.

The same production property reports these priority-page landing sessions (sessions / screen views): Filters 9 / 54; Suspension & Steering 8 / 38; TVS Girling 26 / 74; Tata Genuine Parts 12 / 61; Tata Signa 19 / 33; Tata LPT 10 / 16; Tata Ace 12 / 29. These are small samples; do not interpret them as ranking or conversion uplift.

### Field-data availability

The Supermetrics Web Vitals Trend request for `souviks.co.in` returned `no_data`: not enough Chrome traffic for the six-month real-user time series. Per-page live PageSpeed returned mobile field classification on the canonical URLs (overall Average; LCP and CLS Fast; FCP Average; INP unavailable); desktop field data was unavailable. The branch preview has no CrUX field data. Continue collecting first-party analytics and real-user metrics rather than inferring field CWV from synthetic tests.

### Measurement implementation

GSC and GA4 are authenticated through **Supermetrics**. The OpenSEO project's own GSC/GA4 integration fields report disconnected; that does not mean the Supermetrics connections are unavailable. Current exact GSC URL Inspection / Google's selected-canonical verdicts remain unverified because the available Supermetrics Search Analytics interface does not expose the URL Inspection API.
