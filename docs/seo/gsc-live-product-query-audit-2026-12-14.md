# Live GSC Product-Page Query Audit — 14 December 2026

**Programme:** Souviks SEO Growth Programme 2027
**Source:** Authenticated Google Search Console performance through the read-only Supermetrics connector.
**Property:** `sc-domain:souviks.co.in`
**Search type:** Web
**Window:** 14 November–13 December 2026 (30 days, inclusive).
**Scope:** High-impression English product-detail URLs surfaced in a 500-row page performance export, followed by exact page-filtered query reports. This is a selected product-page audit, not a complete catalogue export.

## 1. Product landing-page performance

Page-level metrics below are direct GSC results for the exact URL. CTR and average position are not recalculated from visible query rows.

| Product page | Clicks | Impressions | CTR | Avg. position |
|---|---:|---:|---:|---:|
| Tata Genuine Parts 885425102829 clutch cover/disc set | 21 | 593 | 3.54% | 12.29 |
| Tata Genuine Parts 886409000006 fuel filter element kit | 20 | 165 | 12.12% | 4.75 |
| Tata Genuine Parts 885425092829 clutch set 190 Dia | 18 | 120 | 15.00% | 6.15 |
| Tata Genuine Parts 554629100110 clutch master cylinder with hose | 13 | 362 | 3.59% | 7.13 |
| TVS Girling 29066426 concentric slave cylinder | 8 | 120 | 6.67% | 6.05 |
| TVS Girling 29068117 CMC assembly — record SVKS000119 | 8 | 75 | 10.67% | 4.36 |
| Leyparts FAT02000 clutch disc | 8 | 79 | 10.13% | 3.61 |
| TVS Girling SIAS7705 air spring | 8 | 82 | 9.76% | 11.54 |
| TVS Girling 29068161 clutch master cylinder | 7 | 378 | 1.85% | 12.46 |
| WABCO 300003079 relay valve kit | 7 | 96 | 7.29% | 11.81 |
| Bosch F002-H27-738-4AR 0.5 L diesel filter kit | 6 | 203 | 2.96% | 8.88 |
| Tata Genuine Parts 278609990141 fuel filter spin-on BS4 | 4 | 240 | 1.67% | 5.96 |
| Tata Genuine Parts 886335000005 ACE crown wheel & pinion | 4 | 328 | 1.22% | 8.06 |
| Tata Genuine Parts 886399000003 DEF 20 L bucket | 4 | 340 | 1.18% | 6.22 |
| Fenner 4PK-986SPV V-belt | 2 | 462 | 0.43% | 9.27 |
| Tata Genuine Parts 886720000003 water pump assembly | 0 | 413 | 0.00% | 8.34 |
| Fleetguard LF19662 filter assembly kit (URL slug begins 19606200) | 4 | 110 | 3.64% | 10.67 |

The GSC page export was capped at 500 rows and is therefore a high-intent sample, not a complete product inventory. The selected products were individually filtered for query evidence as recorded below.

## 2. Page-filtered query evidence

### Clutch set — 885425102829

- Exact query `885425102829`: **10 clicks / 49 impressions**, CTR 20.41%, average position 1.16.
- Broad query `tata ace clutch plate original`: 9 impressions, average position 10.56.
- `tata ace clutch plate price original`: 13 impressions, average position 20.69.
- `tata ace ht clutch plate price original`: 26 impressions, average position 10.62.
- The product-page total is 21 clicks / 593 impressions; the identifiable query list is only a subset because GSC anonymises some searches.

**Action staged:** The H1 remains the full catalogue name, “170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic”. The title generator previously cut the phrase after “170 mm Clutch Cover” even though the available title budget ended exactly after the complete word “Disc”. The title truncator now preserves a complete final word when the character limit lands exactly on a word boundary. The generated title is expected to retain “170 mm Clutch Cover & Disc” within the 70-character contract; the new build regression covers the exact phrase.

### Clutch set — 885425092829

- Exact query `885425092829`: **11 clicks / 24 impressions**, CTR 45.83%, average position 1.33.
- Related reference `885425102829`: 11 impressions, average position 9.45.
- The page H1 and meta description retain the full set composition and 190 mm diameter.

**Action:** No broad title rewrite. Preserve the high-performing exact-reference result and maintain a clear distinction from the 170 mm clutch cover/disc set.

### Fuel filter element kit — 886409000006

- Page total: 20 clicks / 165 impressions, 12.12% CTR, average position 4.75.
- The largest identifiable row is query `554629100109`: 7 impressions, average position 1.00; `kit filter element` has 1 impression.
- Catalogue record SVKS000186 identifies 886409000006 as a Tata Genuine Parts fuel filter element kit for selected 1.5 L / 2.2 L BS6 applications. It contains no alternate or cross-reference entry for 554629100109. The latter is a separate Tata Genuine Parts concentric slave-cylinder part.

**Action:** Do not add the unrelated clutch reference to the fuel-filter page. Treat this low-volume query/page association as an anomalous GSC row, not a verified cross-reference or keyword recommendation.

### Clutch master cylinder — 554629100110

- Page total: 13 clicks / 362 impressions, 3.59% CTR, average position 7.13.
- `554629100109`: 28 impressions, average position 6.79.
- Other identifiable terms include `clutch master cylinder`, `tata 1109 clutch cylinder price`, `tata 1613 clutch cylinder price`, `tata 407 clutch cylinder price`, `tata intra clutch cylinder price` and `tata yodha bs6 clutch cylinder price`.

**Catalogue limitation:** The product record has an empty vehicle list. These queries do not establish fitment. Keep the page's existing BS6 identity and do not add the named vehicles until the exact application is supported by supplier/OE documentation.

### Concentric slave cylinder — 29066426

- Page total: 8 clicks / 120 impressions, 6.67% CTR, average position 6.05.
- `554629100109`: 1 click / 9 impressions, average position 7.67.
- `tata 709 clutch cylinder price`: 2 impressions, average position 11.00.

**Catalogue limitation:** 29066426 is a TVS Girling record. 554629100109 is a different Tata Genuine Parts record. No cross-reference is recorded on the TVS product. Do not add it as an alternate or OEM equivalent without source verification.

### Same reference — 29068117

Two active catalogue records share the same brand, product reference `29068117` and manufacturer reference `278229100111`, but their descriptions and vehicle lists differ:

| Catalogue ID | URL slug | Recorded vehicle list | GSC page performance |
|---|---|---|---:|
| SVKS000119 | `29068117-cmc-assy-29066705-tml-25153515` | Tata 2515, Tata 3515 | 8 clicks / 75 impressions |
| SVKS000482 | `29068117-clutch-master-cylinder` | Tata LPT | 0 clicks / 19 impressions |

**Action / 19 December update:** A current TVS Girling part-number list identifies 29068117 as a CMC assembly for Tata 2515/3515 (https://ashvinautoparts.com/tvs-girling/); the matching Brakes India source recorded for SVKS000119 supports the same models. PR #291 now maps SVKS000482 to Tata 2515 and Tata 3515 and removes its broad Tata LPT tag. Both SKUs remain separate because their selling prices differ; do not merge or consolidate URLs before reconciling the two internal stock records.

### WABCO 300003079 relay valve kit

- Page total: 7 clicks / 96 impressions, 7.29% CTR, average position 11.81.
- `relay valve`: 12 impressions, average position 31.25.
- `relay valve kit`: 6 impressions, average position 9.67.
- `wabco relay valve repair kit`: 3 impressions, average position 14.33.

**Action:** Existing title and product description identify WABCO 300003079 as a relay valve kit. Search demand supports the existing terminology; do not add “repair kit” as a product-name synonym unless the supplied kit's contents/catalogue confirm that wording.

### Bosch F002-H27-738-4AR diesel filter kit

- Page total: 6 clicks / 203 impressions, 2.96% CTR, average position 8.88.
- `bosch diesel filter kit`: 15 impressions, average position 27.60.
- `F002`: 1 impression; `f002`: 1 impression.

**Action:** Current H1 and meta description retain the 0.5 L “Cloth + Coil” detail. The 70-character title currently keeps “0.5 L Diesel Filter Kit - Cloth” but not “+ Coil”; the product description continues to state the complete supplied configuration. Retain the exact capacity and kit composition in visible product copy.

### TVS Girling SIAS7705 air spring

- Page total: 8 clicks / 82 impressions, 9.76% CTR, average position 11.54.
- `tvs air springs`: 6 impressions, average position 27.67.
- `tvs airsprings`: 4 impressions, average position 45.25.
- `air spring`: 1 impression, average position 65.00.

**Action:** The product title already includes TVS Girling, SIAS7705 and Air Spring. Do not add a generic “all vehicles” claim; retain the catalogue's specific listed applications.

### Tata Genuine Parts DEF — 886399000003

- Page total: 4 clicks / 340 impressions, 1.18% CTR, average position 6.22.
- `tata genuine def 20 l (bucket)`: 57 impressions, average position 4.89.
- `886399000003`: 40 impressions, average position 8.78.
- `tata adblue bucket` and `tata adblue price 20 liter`: one impression each.

**Action:** Keep the documented Tata Genuine DEF 20 L identity. “AdBlue” appears only in very low-volume query rows and is not added to the product title without confirming the product label/trademark wording.

### Tata Genuine Parts fuel filter — 278609990141

- Page total: 4 clicks / 240 impressions, 1.67% CTR, average position 5.96.
- Exact query `278609990141`: 1 click / 66 impressions, average position 6.11.
- `fuel filter spinon bs4`: 17 impressions, average position 7.06.

**Action:** Existing title/H1 already includes the exact reference, Fuel Filter and BS4 qualifier. No rewrite required from this sample.

### Fenner 4PK-986SPV V-belt

- Page total: 2 clicks / 462 impressions, 0.43% CTR, average position 9.27.
- `4pk 986 belt price`: 2 clicks / 13 impressions, average position 7.69.
- `4pk 986 belt`: 16 impressions, average position 9.13.
- `mahindra bolero fan belt number`: 1 impression; `bolero pickup fan belt number`: 7 impressions, average position 12.57.

**Action:** The current title/H1 identify Fenner, 4PK-986SPV, V-belt and Mahindra Bolero. Do not change “V-belt” to “fan belt” as a technical product-name claim without supplier evidence. This page merits a later snippet/click-through review because its page-level impressions are high and CTR is low.

### Crown wheel and pinion — 886335000005

- Page total: 4 clicks / 328 impressions, 1.22% CTR, average position 8.06.
- `tata ace crown pinion set price`: 21 impressions, average position 14.48.
- `tata ace crown pinion set price in india`: 7 impressions, average position 9.57.
- The current generated title truncates the component pair after “Crown Wheel &”; the product H1 and description contain the full crown wheel and pinion identity and 39x8 ratio.

**Action staged:** Add this high-impression PDP to the draft's generated-output QA and extend the title test to require “Crown Wheel & Pinion”. The corrected title generator should preserve the complete component name. The H1, 39x8 specification and verified alternate reference remain unchanged.

### Water pump — 886720000003

- Page total: 0 clicks / 413 impressions, average position 8.34.
- `tata ace water pump`: 11 impressions, average position 9.09.
- `tata ace water pump price`: 18 impressions, average position 12.17.
- `water pump tata ace`: 12 impressions, average position 8.75.
- Other terms refer to Tata Magic and Tata Mega water pumps.

**Action staged:** Add the high-impression water-pump PDP to the generated-output QA. Its current H1 and description already identify the ACE/Magic/Super Ace/Venture range and part reference; no fitment change is proposed.

### Fleetguard LF19662 filter assembly kit (slug 19606200)

- Page total: 4 clicks / 110 impressions, average position 10.67.
- Identifiable rows include `FS19674` (1 impression), `F002H24851 filter cross reference Fleetguard` (1 impression) and `278609110106` (1 impression).

**Catalogue identity note:** The URL slug starts with `19606200`, the catalogue's Fleetguard product reference is `LF19662`, and the separately recorded manufacturer part number is `278609113002`. The product record explicitly says available evidence does not establish that LF19662 is a fuel or oil filter or interchangeable with FS19662. Preserve these separate identifiers and do not infer equivalence from query wording.

## 3. Prioritised work

1. **Complete product title output QA** for the two Tata Genuine Parts clutch-set pages and the high-impression Crown Wheel & Pinion page. The title truncation fix and regressions are staged in `scripts/catalogue/product_title.py` and `scripts/audit/test_product_title.py`.
2. **Retain source-backed identifiers and fitment.** Do not add unverified cross-references for 554629100109, broaden vehicle lists on 554629100110, merge 29068117 records, or reinterpret LF19662/FS19662.
3. **Review high-impression/low-CTR pages after generated output is stable:** 4PK-986SPV V-belt, water pump 886720000003, Tata DEF 886399000003, and clutch master cylinder 29068161. Use page-filtered query evidence to shape tests, not as proof of new fitment.
4. **Keep the strong exact-reference pages stable.** The two clutch-set exact-reference results and fuel-filter 278609990141 should not receive broad generic rewrites.

## 4. Reporting limitations

- The top-page export returned exactly 500 rows, matching the row cap; this is not the complete site's product-page universe.
- The page-filtered query reports include `(unknown)` rows. They are not search phrases, should not be used as keywords, and are not added into query totals.
- GSC average positions are source-reported averages; they are not exact fixed rank positions.
- A search query appearing against a page does not establish a technical cross-reference, product equivalence or vehicle fitment.
- No product record, URL, canonical or product fitment was merged or changed by this query audit.

## 5. Finalised 28-day PDP performance and query refresh — retrieved 15 December 2026

**Source:** Authenticated Google Search Console reporting connector, Web search. Exact dates: **17 November–14 December 2026**, inclusive. The query used `final_data=true`, Asia/Kolkata timezone. The page-performance result was served from the reporting cache at 10:31:53 UTC and the page-query result at 10:32:04 UTC on 15 December; treat this as the connector's cached finalised output, not a new uncached read.

| Product PDP | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Tata Genuine 885425102829 clutch cover/disc set | 21 | 595 | 3.53% | 12.32 |
| Tata Genuine 885425092829 clutch set 190 Dia | 17 | 112 | 15.18% | 6.33 |
| TVS Girling 29068161 clutch master cylinder | 7 | 381 | 1.84% | 13.06 |
| Tata Genuine 886399000003 DEF 20L bucket | 6 | 335 | 1.79% | 6.48 |
| Fenner 4PK-986SPV V-belt | 3 | 415 | 0.72% | 9.23 |
| Tata Genuine 886720000003 water pump assembly | 1 | 361 | 0.28% | 8.21 |
| Tata Genuine 886335000005 crown wheel & pinion | 0 | 1 | 0% | 16.00 |

### Specific query evidence

- **DEF 20L bucket — 886399000003:** `tata genuine def 20 l (bucket)` returned 1 click / 55 impressions / 1.82% CTR / average position 4.69; exact part reference `886399000003` returned 38 impressions / position 8.76; `tata def bucket` returned 3 impressions / position 10. The title-only projection `DEF 20L Bucket` therefore reflects observed wording. `AdBlue` appears only as a one-impression query and is not added to the title or product name without a source-backed synonym/label approval.
- **Water pump — 886720000003:** `tata ace water pump` returned 11 impressions / position 9.27; `tata ace water pump price` 7 / 12.43; `water pump tata ace` 9 / 8.89; `tata magic water pump price` 3 / 10.00. The title-only projection `Water Pump ACE/Magic` is restricted to verified catalogue applications; full name and Product JSON-LD remain unchanged.
- **Fenner 4PK-986SPV:** `4pk 986 belt` returned 17 impressions / position 9.06 and `4pk 986 belt price` 13 / 7.69. Additional searches use 'fan belt' wording, but the source catalogue identifies this as a V-belt. Preserve the product's V-belt terminology; do not rename it to fan belt based on query language alone.
- **TVS Girling 29068161:** `tvs girling clutch master cylinder` returned 2 clicks / 30 impressions / 6.67% CTR / position 19.13; `tvs girling master cylinder price` returned 15 impressions / position 20.87; `tvs girling master cylinder catalogue pdf free download` returned 4 / 28. Keep the exact product identity; do not create or imply a downloadable catalogue unless an approved file exists.

### Title projection and identity guardrails

Two title-only projections are staged in PR #291 based on this evidence:
- Catalogue SKU `SVKS000981`, part reference `886399000003`: `DEF 20L Bucket`.
- Catalogue SKU `SVKS000188`, part reference `886720000003`: `Water Pump ACE/Magic`.

The helper is used only when generating the HTML document title. It does not mutate the catalogue product name, PDP H1, description, fitment, part number, MPN, visible reference or Product JSON-LD `name`. Regression tests assert the compact title terms and the unchanged original Product schema names. The generator and rendered-output checks still need to pass and the generated preview HTML needs a fresh crawl before these staged changes can be called verified.

**Limitations:** Search Console queries are sampled/capped and the cache time is part of this evidence. Query wording does not establish part equivalence, fitment or manufacturer claims. A page-level query result is not Google URL Inspection, index verdict or Google-selected canonical.