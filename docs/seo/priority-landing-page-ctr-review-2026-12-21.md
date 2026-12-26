# Priority landing-page CTR review — 21 December 2026

## Scope and method

Authenticated Google Search Console property `sc-domain:souviks.co.in`, read through Supermetrics source `GW`. The report used Web Search Analytics, finalized results, the relative `last_90_days` window and page-level grouping.

The page-level snapshot was served from the connector cache at **21 December 2026 10:56:07 UTC**. Visible page/query samples were retrieved separately through page filters; their cache timestamps were 10:56:18 and 10:59:10 UTC. The returned relative range did not include explicit inclusive start/end dates, so none are inferred here.

Page-level CTR is the source-returned metric. It is not calculated from visible query rows. GSC anonymised `(unknown)` rows account for most impressions on several URLs, and the visible query sample is therefore incomplete.

## Page-level performance — last 90 days

| Priority page | Clicks | Impressions | CTR | Avg. position |
|---|---:|---:|---:|---:|
| Filters category | 5 | 1,456 | 0.34% | 11.22 |
| Clutch Parts category | 1 | 502 | 0.20% | 22.06 |
| Suspension & Steering category | 1 | 682 | 0.15% | 19.99 |
| Brakes category | 5 | 484 | 1.03% | 12.90 |
| Bearings category | 2 | 196 | 1.02% | 20.01 |
| TVS Girling brand | 15 | 1,145 | 1.31% | 7.15 |
| Tata Genuine Parts brand | 14 | 1,194 | 1.17% | 27.79 |
| Tata Signa vehicle | 12 | 883 | 1.36% | 11.73 |
| Tata LPT vehicle | 5 | 555 | 0.90% | 11.73 |
| Tata Ace vehicle | 7 | 673 | 1.04% | 22.88 |

These are English landing-page URLs only. Locale variants are not added to these totals. Category and entity-page traffic should not be added to product-page totals; the same search can result in multiple page impressions.

## Findings and decisions

### 1. Clutch Parts category — metadata defect corrected in source

The current generated page used the description:

`Clutch Parts commercial vehicle parts at Souviks: 83 active items across Clutch Master Cylinder. Check part numbers and vehicle fitment.`

This is misleadingly narrow. The category's verified 83 active items span Clutch Assembly, Clutch Booster, Clutch Cover, Clutch Disc, Clutch Kit, Clutch Lever and Clutch Master Cylinder. The generated page's first-screen paragraph already described the wider range; only the search metadata had collapsed to the top subcategory because the generic three-subcategory candidate exceeded the 158-character limit.

**Implemented source fix:** `entity_meta_description()` now returns a concise, localized category-specific description for Clutch Parts. English metadata now reads:

`Commercial vehicle clutch parts at Souviks: 83 listings for assemblies, boosters, covers, discs and kits. Check part reference and vehicle fitment.`

Hindi and Bengali versions carry the same factual range. The page title and H1 remain unchanged. Added a unit test for all three locales and a generated-HTML assertion for the exact English description.

This fixes a demonstrable snippet mismatch; it does not claim that the low average position or CTR has already improved.

### 2. Filters category — high visibility, low CTR; no unsupported rewrite

The page has 1,456 impressions, 5 clicks and 0.34% CTR at average position 11.22. The current title is `Truck Filters for Commercial Vehicles in India | Souviks`, and the description lists 113 products and the Fleetguard, Leyparts, Tata Genuine Parts, Bosch and Mahle ranges. The first-screen copy describes air, coolant, fuel, hydraulic and oil filters, elements, heads, housings and fuel-water separators.

Visible queries include `truck filters india aftermarket` (67 impressions, average position 30.93) and `filter gasket kit` (23 impressions, position 36.30). The broad aftermarket phrase ranks poorly; the evidence does not justify adding “aftermarket supplier” to copy or implying an authorised relationship. Priority should be accurate product-group discovery, internal links and page authority, not a speculative title change.

### 3. Suspension & Steering category — ranking/relevance problem more than snippet length

The page has 682 impressions, one click and 0.15% CTR at average position 19.99. Current title and meta description accurately identify truck suspension and steering products and include examples such as leaf springs, spring pins, tie-rod ends and drag links. The first-screen copy lists a wider set of components, including cross-joint components. No new snippet rewrite was made because the current wording is already descriptive and the visible query sample is not sufficient to support a precise replacement phrase.

Next work should map the highest-value product groups to internal category navigation and vehicle-specific evidence; do not expand universal or variant-wide fitment.

### 4. Tata Genuine Parts brand page — broad query visibility but weak ranking

The page has 1,194 impressions, 14 clicks and 1.17% CTR at average position 27.79. Its generated title and description identify Tata Genuine Parts, 101 listings, 11 categories and price coverage. The hero copy names Engine Components, Filters, Clutch Parts and Brakes as the largest groups.

Visible generic queries include `tata genuine parts` (23 impressions, average position 69.26), `tata genuine parts online` (13 impressions, position 65.85) and `tata ace spare parts` (7 impressions, position 71.00). The page-level average is therefore primarily a visibility/relevance problem for broad queries, not a reason to claim manufacturer authorisation or rewrite the page as an official Tata store. Continue with internal links to verified vehicle/category groups, an accurate product catalogue and documented relationship wording only.

### 5. Tata Signa vehicle page — query intent points to a parts catalogue

The page has 883 impressions, 12 clicks and 1.36% CTR at average position 11.73. Visible queries include `tata signa parts` (19 impressions, position 11.63), `tata signa spare parts price list` (17, position 14.47), `tata signa parts catalogue` (9, position 20.78) and `tata signa parts catalogue pdf` (5, position 7.80).

The current page describes 96 active parts across 10 categories and directs buyers to verify variant, year, engine and axle. The internal Tata Signa Parts Identification & RFQ Checklist is already prepared, but it remains unpublished pending a named qualified reviewer, enquiry-data privacy verification and owner approval. Do not publish a static price list or disclose internal SKUs to answer a query phrase.

### 6. Tata Ace and Tata LPT vehicle pages — price-list intent with variant guardrails

Tata Ace has 673 impressions, 7 clicks, 1.04% CTR and average position 22.88. Visible queries include `tata ace body parts price list` (7 impressions, position 26.71) and `tata ace ht spare parts price list` (4, position 11.25). The current page presents 74 active products across 10 categories, with explicit Ace-family variant checks.

Tata LPT has 555 impressions, 5 clicks, 0.90% CTR and average position 11.73. Visible query examples include `tata 1512 spare parts price list` and `tata 2518 spare parts list`; these do not prove that every model in those query phrases has exact fitment to every Tata LPT product. Keep the page's model/application verification and do not publish a blanket price list.

### 7. TVS Girling, Brakes and Bearings — query intent is mixed

TVS Girling has 1,145 impressions, 15 clicks, 1.31% CTR and average position 7.15. Visible query `tvs girling` has 48 impressions at average position 7.23; `tvs girling catalogue` has 7 impressions at position 22.00; `tvs girling part number search` has 2 impressions at position 13.50. This supports the existing focus on accurate product identification and searchable references; it does not justify publishing a full private supplier catalogue.

Brakes has 484 impressions, 5 clicks and 1.03% CTR at average position 12.90. Bearings has 196 impressions, 2 clicks and 1.02% CTR at average position 20.01. The visible query samples include mostly low-volume reference/specification terms, so no new generic copy or vehicle-compatibility claim was added.

## Implemented code change

- `scripts/catalogue/enrich_entities.py`: added concise English/Hindi/Bengali Clutch Parts category meta descriptions, using the verified category count and real representative subcategory groups. A follow-up source review found that the Hindi/Bengali branches were nested under an English-only condition; that control-flow defect has now been corrected. The Filters English meta description also now includes the evidenced “truck filter parts in India” phrasing without asserting a blanket aftermarket status.
- `scripts/audit/test_entity_localized_copy.py`: added an exact-output regression for the 83-item Clutch Parts category in all three locales, with the 70–158 character bounds.
- `scripts/audit/test_entity_category_rendered_output.py`: checks the generated English category snippet and now also asserts that the English, Hindi and Bengali Clutch Parts descriptions reach the standard, Open Graph and Twitter metadata tags.
- `scripts/catalogue/enrich_entities.py` and `scripts/audit/test_entity_group_navigation.py`: added query-supported quick-navigation ordering for existing Clutch Assembly/Clutch Kit, Slip Yoke/Cross Joint/Drag Link groups; new tests assert order and confirm the links correspond to generated gallery IDs.
- Scheduled candidate validation in the separate automation PR runs the entity/product generator before the draft SEO assertions. The first scheduled execution has not yet been observed, so none of these tests is reported as passed.

## Follow-on internal-navigation priority — uncached GSC refresh, 21 December 2026

The page-only Search Console queries (without the search-query dimension) returned these finalized last-90-day page totals:

| Page | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Filters | 5 | 1,456 | 0.34% | 11.22 |
| Clutch Parts | 1 | 502 | 0.20% | 22.06 |
| Suspension & Steering | 1 | 682 | 0.15% | 19.99 |

Clutch Parts was returned uncached; the Filters and Suspension & Steering page-only results were served from the Supermetrics result cache as of 21 December 2026 13:11 UTC. In separate query-dimension exports, `(unknown)` is an anonymised-query bucket, not the full page total. The visible query rows are therefore incomplete and are not added to or substituted for these page-only totals.

### Evidence-backed group ordering added to the candidate

- **Clutch Parts:** `clutch assembly kit` (16 impressions, average position 1.13) and `clutch kit assembly` (13 impressions, position 5.23) support showing the existing **Clutch Assembly** and **Clutch Kit** galleries first. Both groups exist in the product catalogue. The category's other groups remain ranked by catalogue count.
- **Suspension & Steering:** `steering yoke & teeth manufacturer` (27 impressions, position 55.07), `steering yoke & teeth supplier` (21 impressions, position 34.86) and `drag link manufacturer in india` (12 impressions, position 42.75) support surfacing existing **Slip Yoke**, **Cross Joint** and **Drag Link** groups first. The catalogue contains a `Yoke & Teeth` product under Slip Yoke, half-yokes under Cross Joint, and drag-link records under Drag Link.
- **Filters:** the visible query `truck filters india aftermarket` has 67 impressions, no clicks and average position 30.93. The English meta description now says “truck filter parts in India”, retains the five brands already present in the category and asks buyers to confirm the part and engine fitment. It does not claim that every item is aftermarket. The current brand-navigation treatment is retained, and existing subcategory ordering remains based on catalogue counts. The separate query `filter gasket kit` has 23 impressions at position 36.30; the catalogue evidence does not justify creating a filter-gasket group.

**Implementation:** `scripts/catalogue/enrich_entities.py` now prioritises only those existing group IDs for the two category pages. `scripts/audit/test_entity_group_navigation.py` adds regression cases for the order and verifies every generated quick-navigation target exists in the page's product-gallery output. These tests have been added to the candidate but have not yet been confirmed by the first scheduled PR #291 validation run.

The search phrases, including “manufacturer”, are evidence of searcher wording only. They do not establish that Souviks manufactures any product, and they do not establish new vehicle fitment. No product record, application, part number, page title, price or production page was changed by this navigation update.

## Tata Genuine Parts query review — uncached GSC refresh, 21 December 2026

A separate page-only Search Console query for `/en/brands/tata-genuine-parts` returned 14 clicks, 1,194 impressions, 1.17% CTR and average position 27.79 (served from the result cache as of 21 December 2026 13:11 UTC). The uncached page/query export returned a separate `(unknown)` anonymised-query bucket of 13 clicks and 736 impressions; that bucket is not the full page total.

The strongest visible product-reference queries align with catalogue records:

| Search query | GSC evidence | Catalogue match |
|---|---:|---|
| `885425092829` | 1 click, 25 impressions, position 7.52 | Tata Genuine Parts clutch assembly; recorded for Tata Ace and Tata Magic |
| `554629100109` | 28 impressions, position 7.79 | Tata Genuine Parts concentric slave cylinder; no vehicle application is recorded |
| `571005116302` | 16 impressions, position 7.00 | Tata Genuine Parts timing belt; recorded for Tata Magic Mantra |

The broader visible sample contains vehicle searches such as `tata ace spare parts` (21 impressions, position 67.19), `tata magic parts` (12, position 54.75), and several passenger-car/light-vehicle terms. Query text is not fitment proof. The catalogue includes 101 active Tata Genuine Parts products, but only the Tata Ace (49 product applications), Tata Magic (29) and Tata LPT (19) application clusters currently meet the 11-product vehicle-page threshold used by this navigation system. The exact product-level application remains authoritative; the Tata Magic Mantra timing belt is not generalized to every Tata Magic variant.

**Decision:** keep the current brand-page category priorities (Clutch Parts, Engine Components, Filters, Brakes) and the existing vehicle navigation to verified/indexable Tata Ace, Tata Magic and Tata LPT pages. Do not add Tata Aria, Manza, Harrier, Telcoline, Venture, Winger or other pages based only on the brand-page query sample. The catalogue has thin or no coverage for several of these models, and the current review does not justify creating new fitment or indexable pages.

No new vehicle application, product cross-reference, price, manufacturer-authorisation statement or public-page content was added as a result of this review.

## Tata Ace vehicle-page query review — 21 December 2026

The page-only Search Console query for `/en/vehicles/tata-ace` returned 7 clicks, 673 impressions, 1.04% CTR and average position 22.88 (served from the result cache as of 21 December 2026 13:11 UTC). The separate uncached page/query extraction returned visible intent clusters:

- `KF5110`: 38 impressions, average position 6.21. The catalogue record is KFL I.J. Cross, subcategory Cross Joint, recorded for Tata Ace.
- `885425092829`: 1 click, 11 impressions, position 9.00. The catalogue record is Tata Genuine Parts Clutch Assembly, recorded for Tata Ace and Tata Magic.
- `tata ace spare parts list`: 23 impressions, position 38.87; `tata ace spare parts`: 10 impressions, position 48.90.
- `tata ace accessories online`: 41 impressions, position 42.51; `tata super ace accessories`: 38 impressions, position 51.29. These searches do not establish that the current catalogue offers accessories.

The current GSC-observed title is `Tata Ace Spare Parts | Souviks`; its cached description says there are 74 active listings and reminds users to verify exact variant, year, engine and recorded application. The query `tata ace spare parts list` (23 impressions) and the smaller `tata ace spare parts catalogue` query support adding the word “Catalogue” to the title. The candidate now generates `Tata Ace Spare Parts Catalogue | Souviks` and a bounded description that identifies the page as a catalogue of active listings, mentions part numbers and retains exact variant/year/engine checks.

The evidence does not justify adding an accessories claim, promoting unverified vehicle fitments or changing the current product-category order: Suspension & Steering remains the largest recorded group (21 products), followed by Engine Components (15) and Filters (12). The two exact product-reference rows already resolve to displayed catalogue categories.

## TVS Girling brand-page review — 21 December 2026

The uncached page-only Search Console result for `/en/brands/tvs-girling` is 15 clicks, 1,145 impressions, 1.31% CTR and average position 7.15.

The current generated page already has the approved intent match:
- Title: `TVS Girling Parts Catalogue | Souviks`
- Description: `TVS Girling at Souviks: 129 active parts, including 16 clutch master cylinders, 3 brake-pad kits and 14 air repair kits. Check reference and fitment.`

The exact-reference queries support the existing Clutch Parts group:
| Query | Impressions | Average position | Exact active catalogue record |
|---|---:|---:|---|
| `29067792` | 12 | 5.17 | Clutch Master Cylinder; applications recorded for Tata 1109, Tata 1210 and Tata 1312 |
| `29068161` | 4 | 3.00 | Clutch Master Cylinder; no vehicle application recorded |
| `29066296` | 3 | 9.00 | Concentric Slave Cylinder; application recorded for Tata LPT 1613 |
| `29932629` | 1 | 2.00 | Brake Pad Kit; applications recorded for Tata Ace and Tata Magic |

The candidate's TVS Girling quick-link order is now **Clutch Parts → Air System → Brakes**. Clutch Parts is promoted because the three exact clutch-cylinder queries total 19 impressions; Air System remains second because its catalogue coverage is substantial (14 Air Repair Kit and 9 Air Line Fitting listings); Brakes is third. The change reorders links only and does not alter product records, fitments or page copy.

A further query, `29933457`, produced 1 click from 10 impressions. It has no exact active Souviks catalogue match. Two third-party retail pages describe it as a TVS Girling brake-pad reference for passenger-car applications (Ford Aspire / Maruti models), not a commercial-vehicle application: [Mark-1 listing](https://mark1india.com/products/29932220-tvsbrakepad) and [Ashvin Auto Parts TVS Girling list](https://ashvinautoparts.com/tvs-girling/). These are reseller references, not manufacturer confirmation. The item has not been added to the commercial-vehicle catalogue and no Souviks product fitment has been inferred.

Other visible queries include `tvs girling` (48 impressions, position 7.23), `tvs girling catalogue` (7, position 22) and `tvs girling parts catalogue` (2, position 17.5). This supports retaining the current title and metadata rather than adding unsupported brake/vehicle claims. The generated page and quick-link order still require the scheduled candidate build and regression run.

## Tata LPT and Tata Signa vehicle-page review — 21 December 2026

Page-only, last-90-day Search Console results:
| Page | Clicks | Impressions | CTR | Average position | Result source |
|---|---:|---:|---:|---:|---|
| Tata LPT | 5 | 555 | 0.90% | 11.73 | Uncached |
| Tata Signa | 12 | 881 | 1.36% | 11.74 | Uncached |

The LPT page's visible query rows are sparse. They include `29068161` (1 click, 2 impressions) and isolated queries for Tata 1512 / 2518 parts lists. The exact catalogue record for `29068161` is a TVS Girling Clutch Master Cylinder with **no vehicle application recorded**; its product description identifies a TML LPO-series supplier reference but not an exact chassis/model or actuation configuration. The page-level query does not justify re-adding Tata LPT fitment. The page's current title and fitment-qualified 260-listing description are retained.

Signa queries include `tata signa parts` (19 impressions), `tata signa spare parts price list` (17) and `tata signa parts catalogue` (9). Its existing title `Tata Signa Spare Parts Catalogue | Souviks` and description (96 active listings; prices on 94; exact variant/model-year/engine/axle check) already address this intent. No additional copy or category-order change is warranted from the current query sample.

## Remaining priorities

1. Verify the Clutch Parts metadata and the two new navigation orders in regenerated EN/HI/BN HTML and the candidate preview after automated validation.
2. Continue measured internal-link work on Filters and the vehicle pages; the current update deliberately changes neither their fitment records nor the Filters subcategory ranking.
3. Review the Tata Genuine Parts broad-query landing-page intent and strengthen accurate internal links without implying Tata authorisation.
4. Obtain qualified review and owner approval for the unpublished Tata Signa identification checklist before adding it to the public page.
5. Re-measure after release over a comparable observation window. CTR and average position are affected by query mix, SERP layout, device and ranking; this report does not claim a causal uplift.

No production page, canonical, sitemap, vehicle fitment, product price or catalogue part identifier was changed by this landing-page review.


## Brakes and Bearings category-page review — 21 December 2026

Fresh finalized last-90-day Search Console page-only results:

| Category | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Brakes | 5 | 484 | 1.03% | 12.90 |
| Bearings | 2 | 196 | 1.02% | 20.01 |

Query-dimension results are partial because anonymised queries are returned separately:
- **Brakes:** the anonymised `(unknown)` bucket has 5 clicks / 458 impressions. Visible terms are mostly isolated references. `9954kl01` is the largest visible part-reference row (9 impressions, average position 24.33); `air brake chamber` has one impression at position 6. The page's ranking and predominance of part-reference queries mean the low overall CTR cannot be attributed to the snippet alone.
- **Bearings:** the anonymised `(unknown)` bucket has 2 clicks / 141 impressions. The visible query `internal bearings` has 27 impressions at average position 22.85; `plain bearings for seat frames` has 8 impressions at position 50.25; `bearing assembly parts` has 3 at position 23. These rankings are too weak to infer a meta-only CTR problem, and “internal bearings” is not an existing verified subcategory.

The canonical catalogue confirms:
- **Brakes:** 412 active items. Largest groups are Brake Lining (118), Brake Valve (98), Brake Chamber (33), Brake Hardware (20), Brake Assembly (18), Brake Drum (16), Brake Hose (15), Brake Slack Adjuster (14) and Brake Actuator (13).
- **Bearings:** 161 active items. Largest groups are Kingpin Bearings (67), Taper Roller Bearing (37), Center Bearing (24) and Clutch Release Bearing (23), followed by Ball Bearings (6) and Hub Units & Wheel Bearings (4).

**Changes staged in PR #291:**
- Keep the approved titles unchanged: `Truck & Bus Brake Components | Souviks` and `Commercial Vehicle Bearings | Souviks`.
- Add English, Hindi and Bengali meta descriptions that identify each category's active count and the real high-coverage subcategory families. The English Bearings description deliberately does not target “internal bearings” as a product group because that phrase has no verified matching subcategory in the catalogue.
- Replace the generic English category hero fallback with count-backed descriptions for both pages; add Hindi and Bengali category intros that identify the same verified dominant product families and require part-reference/fitment checks.
- Preserve the existing count-based gallery order. No new category, product, part reference, vehicle fitment or brand claim is introduced.
- Add unit tests for the exact snippets, character limits and body-copy group terms, plus generated-HTML assertions for standard, Open Graph and Twitter metadata and the visible category introduction in all three locales.

These updates are staged only. The pages have not been regenerated and the tests have not been executed against the current candidate. No public metadata or production page has been changed by this review.
