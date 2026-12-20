# Supermetrics Google Search Console capability check — 20 December 2026

**Property:** `sc-domain:souviks.co.in`  
**Source connector:** Supermetrics Google Search Console (`GW`)  
**Authorised connection:** `souviksadhu98@gmail.com`  
**Status:** Search Analytics access verified; GSC Links report not exposed by this connector.

## 1. Connection test

Supermetrics data-source discovery returned:
- Data source `GW`, name Google Search Console.
- Authentication status: `AUTHENTICATED`.
- Connected property: `sc-domain:souviks.co.in`.
- The account was able to return fresh Search Analytics rows for the property.

The Google Search Console field discovery returned 64 total fields. Its report-type legend is `Default`, `ERRORCOUNTS`, `ERRORSAMPLES`, `SEARCHAPPEARANCE`, `SITEMAPS` and `STANDARD`. Available Search Analytics fields include clicks, impressions, CTR, position, date, query, page, country, device and search appearance. Sitemap-specific fields include submitted/indexed counts, warnings, errors and sitemap path/state fields.

**What is missing:** no fields or report types for Top linking sites, Top linked pages, Top linking text, linking pages, target URLs, backlink anchors, or referring domains were returned by field discovery. The connector therefore cannot return the GSC Links report tables in its current configuration. This is a connector/report-scope limitation, not a GSC authentication failure.

## 2. Current Search Analytics snapshot — 21 September to 19 December 2026

A 90-day query was run on 20 December with:
- Property: `sc-domain:souviks.co.in`
- Date range: 2026-09-21 to 2026-12-19 (90 days)
- Search type: Standard web search
- Filter: English URL paths under `https://www.souviks.co.in/en/`
- Dimensions/metrics: page, clicks, impressions, CTR, average position
- Finalized data only; page-level discrepancy correction

Top 25 returned landing pages:

| Landing page | Clicks | Impressions | CTR | Avg. position |
|---|---:|---:|---:|---:|
| Tata Ace clutch plate kit 885425102829 | 38 | 837 | 4.54% | 10.33 |
| Tata filter element 886409000006 | 32 | 310 | 10.32% | 5.95 |
| Tata Ace clutch set 885425092829 | 24 | 158 | 15.19% | 5.73 |
| TVS Girling 29068161 clutch master cylinder | 16 | 529 | 3.02% | 13.11 |
| TVS Girling brand page | 15 | 1,126 | 1.33% | 7.21 |
| Clutch master cylinder with hose 554629100110 | 15 | 513 | 2.92% | 7.14 |
| Leyparts FAT02000 clutch disc | 15 | 105 | 14.29% | 3.90 |
| Tata Genuine Parts brand page | 14 | 1,182 | 1.18% | 27.87 |
| Eicher 1110 vehicle page | 14 | 140 | 10.00% | 6.00 |
| Tata Signa vehicle page | 12 | 861 | 1.39% | 11.57 |
| TVS Girling 29066426 concentric slave cylinder | 11 | 161 | 6.83% | 6.38 |
| WABCO 300003079 relay valve kit | 11 | 174 | 6.32% | 11.48 |
| TVS Girling 29068117 CMC assembly | 10 | 115 | 8.70% | 4.51 |
| Bosch F002-H27-738-4AR diesel filter kit | 10 | 330 | 3.03% | 8.43 |
| Mahindra Bolero Maxx Pik-Up vehicle page | 9 | 365 | 2.47% | 12.31 |
| Fuel filter 278609990141 | 8 | 359 | 2.23% | 6.12 |
| Tata Magic front parabolic leaf spring | 8 | 173 | 4.62% | 6.23 |
| Tata Ace oil/fuel filter kit | 8 | 159 | 5.03% | 5.63 |
| SIAS7705 Tata 16-wheel air spring | 8 | 123 | 6.50% | 11.93 |
| Texspin 62211 WOS MOD | 7 | 81 | 8.64% | 8.10 |
| Manu MP 45 bell crank bush | 7 | 105 | 6.67% | 11.89 |
| Tata Genuine top cover assembly 285126700171 | 7 | 70 | 10.00% | 4.90 |
| WABCO 8971200154 diaphragm | 7 | 128 | 5.47% | 3.35 |
| Ashok Leyland 2516 vehicle page | 7 | 816 | 0.86% | 17.28 |
| Tata Ace vehicle page | 7 | 661 | 1.06% | 22.87 |

These are search-performance observations, not backlink counts. They are useful for choosing topics and target pages for original resources that may earn relevant industry references.

## 3. Query-level signals for resource planning

The following page-filtered Search Analytics queries were retrieved from the same 90-day window. Query rows are subject to Google's privacy aggregation; `(unknown)` is retained as such and must not be treated as a known phrase.

### Tata Signa page

| Search query | Clicks | Impressions | Avg. position |
|---|---:|---:|---:|
| `tata signa parts` | 0 | 19 | 11.63 |
| `tata signa parts catalogue` | 0 | 9 | 20.78 |
| `tata signa parts catalogue pdf` | 0 | 4 | 9.25 |
| `tata signa spare parts price list` | 0 | 15 | 15.73 |
| `(unknown)` | 12 | 803 | 11.40 |

### TVS Girling brand page

The page returned 918 impressions and 14 clicks against the `(unknown)` query row. Exact part-reference queries appeared in the remaining rows, including 29067792 (12 impressions, average position 5.17), 29933457 (10 impressions, 1 click, average position 4.0), and 29068161 (4 impressions, average position 3.0).

### TVS Girling 29068161 PDP

| Search query | Clicks | Impressions | Avg. position |
|---|---:|---:|---:|
| `tvs girling clutch master cylinder` | 2 | 42 | 19.26 |
| `tvs girling brake master cylinder` | 0 | 3 | 34.00 |
| `tvs girling master cylinder` | 0 | 2 | 42.50 |
| `tvs girling master cylinder catalogue pdf free download` | 0 | 4 | 28.00 |
| `(unknown)` | 14 | 445 | 11.13 |

### Tata Genuine Parts brand page

The page returned 727 impressions and 13 clicks in the `(unknown)` query row; 885425092829 received 23 impressions and one click. Other exact reference rows were low volume and spread across product references. The result does not establish that a downloadable list or public price list should be produced.

## 4. Link-worthy asset priority

**Priority resource to prepare:** *Tata Signa Parts Identification & RFQ Checklist* (internal draft only).

Reason: the Tata Signa page received 861 impressions and 12 clicks in this 90-day window. Identifiable queries include “tata signa parts”, “tata signa parts catalogue”, “tata signa parts catalogue pdf”, and “tata signa spare parts price list”. These signal a buyer's need for identification and organised sourcing information, but do not justify publishing a static or potentially stale price list.

The resource should:
- Explain which vehicle details buyers should provide for a reliable parts search: exact Signa variant, model year, chassis/VIN, engine/emissions version, axle/wheel configuration and installed component reference.
- Explain how to send clear photos of the existing part, labels and markings, plus dimensions only as secondary evidence.
- Distinguish a verified manufacturer/OE reference from an internal Souviks SKU and from an unverified cross-reference.
- Explain the quotation workflow, including fitment confirmation, current availability and freight quotation.
- Include links to verified Tata Signa vehicle groups and the relevant active product catalogue pages.
- Avoid publishing private/internal SKU references, unsupported fitment, authorisation claims, or a downloadable live price list.
- Have a named technical reviewer before publication.

**Secondary resource:** *TVS Girling Clutch Master Cylinder Identification Note*. Use the 29068161 query signal to explain the evidence needed to identify the correct clutch master cylinder (existing maker/reference, chassis/model variant, cylinder configuration and connection details). Do not imply that 29068161 fits all Tata LPT variants; the exact LPO model/configuration remains a supplier confirmation point.

These resources are proposed linkable assets, not published content. No outreach or publication has been initiated.

## 5. How to retrieve the actual GSC Links report

The official Search Console Links report is available in the GSC UI. Google's public Search Console API reference lists Search Analytics, Sitemaps, Sites and URL Inspection services; it does not expose a Links report service. The Supermetrics connector currently mirrors a subset of Search Analytics and Sitemaps fields, so it cannot fill this gap.

Use the verified property and export the following tables from **Links > External links**:
1. **Top linking sites** — open the full table via “MORE” and export.
2. **Top linked pages** — open the full table via “MORE” and export.
3. **Top linking text** — export to help classify anchor patterns.
4. For important linking sites/pages, drill down to **Top linking pages** and export source URL and target URL details.

Direct GSC entry point for the verified property:
`https://search.google.com/search-console/links?resource_id=sc-domain%3Asouviks.co.in`

Preserve the original exports and date. Google notes that Links report data is a sample rather than a comprehensive inventory, may include pages/links no longer live, groups by root domain and does not specify whether a link is nofollow. Therefore reconcile it with a third-party live backlink index and direct source-page checks.

## 6. Connector and API evidence

- Supermetrics source discovery: authenticated Google Search Console source `GW`, account `sc-domain:souviks.co.in`.
- Supermetrics field discovery: 64 fields; no Links-report data dimensions.
- Successful Search Analytics pull: 25 English landing-page rows for 21 Sep–19 Dec 2026.
- Google Search Console API reference: https://developers.google.com/webmaster-tools/v1/api_reference_index — lists Search Analytics, Sitemaps, Sites and URL Inspection services.
- Google Search Console Links report help: https://support.google.com/webmasters/answer/9049606?hl=en — describes the Links report and its table/export behaviour.

**Decision:** the Supermetrics GSC connection is functioning. The requested Top linking sites/Top linked pages exports are not accessible through the current connector schema. Do not retry this query as a Search Analytics report or present its results as backlink evidence.


## 7. Link-worthy asset created

The GSC query signal has been turned into an internal draft: [Tata Signa Parts Identification & RFQ Checklist](content-drafts/tata-signa-parts-identification-checklist.md). It proposes using the existing Tata Signa vehicle page as the destination, avoiding a duplicate route or static price list. It is not published and requires a qualified technical review and owner approval.
