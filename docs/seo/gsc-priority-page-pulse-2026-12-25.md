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

## 4. Outstanding QA and approvals

- Review title, H1 and description together. Category H1 changes remain approval-gated.
- Verify first-screen content, gallery order, card destinations and counts in the generated English, Hindi and Bengali preview.
- Obtain qualified review and owner decision for the Tata LPT 260-versus-262 application mapping.
- Obtain owner approval for priority category copy and fitment caveats; safety-critical brake and steering claims need qualified review.
- Complete visual mobile QA and current mobile/desktop performance checks on the non-Draft candidate.
- Run generated-candidate validation, full regression, SEO contracts and the Catalogue PR Release Gate on the final head.
- After approved deployment, record a new Search Console baseline and compare equivalent finalized periods. Do not claim uplift from draft-only work.

**Interpretation limits:** average position is query-mix dependent. Query samples are incomplete because Google suppresses some query data. These metrics are the dated reporting baseline, not proof that unreleased copy changes caused a ranking or CTR improvement.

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

The reported production H1s are unchanged from the PR candidate: Filters; Suspension & Steering; TVS Girling; Tata Genuine Parts; Tata Signa; Tata LPT; Tata Ace. Candidate H1s are not being expanded in this workstream because the owner approval register keeps H1 changes separate from the approved title-metadata scope.

The PR candidate also replaces generic category/brand descriptions with query-informed catalogue copy and keeps vehicle descriptions aligned to active catalogue coverage, visible price status and variant/fitment caveats. Tata LPT candidate metadata uses 260 listings; see the explicit two-record evidence note in section 2 and the 25 December count decision in the landing-page brief.

**Release comparison:** the candidate title and description fields are code/branch output only. They have not been deployed to production. Do not infer a live CTR improvement from the draft title changes.
