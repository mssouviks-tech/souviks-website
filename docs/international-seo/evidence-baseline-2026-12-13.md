# International SEO — Evidence Baseline (13 December 2026)

## 1. Search Console archive

**Source:** `souviks.co.in-Performance-on-Search-2026-12-13.xlsx`, archived Library workbook.  
**Scope actually represented:** 13 June–11 December 2026 (182 daily rows). The Filters tab label says “Last 12 months”; the chart's actual dates do not support a 12-month claim.

| Market | Clicks | Impressions | Reported CTR | Average position |
|---|---:|---:|---:|---:|
| India | 1,141 | 47,988 | 2.38% | 8.62 |
| Bangladesh | 11 | 477 | 2.31% | 8.24 |
| Sri Lanka | 11 | 268 | 4.10% | 8.07 |
| Nepal | 6 | 290 | 2.07% | 6.08 |
| UAE | 4 | 112 | 3.57% | 5.46 |
| United States | 3 | 250 | 1.20% | 9.25 |

Daily total: 1,208 clicks and 51,392 impressions. The workbook's overall calculated CTR is approximately 2.35%.

### Interpretation limits

- Bangladesh and Sri Lanka are the strongest combined non-India pilot signals in this workbook; this is not proof of importing demand or Souviks fulfilment ability.
- The Query and Pages tabs are separate top-1,000 tables, not a query-by-page matrix. They do not prove which exact query produced which URL unless separately matched.
- No Bangladesh/Sri Lanka-specific query was present in the visible top-1,000 query rows. This is not evidence of zero demand: query privacy, long-tail omissions and row limits apply.
- GSC country metrics are search visibility, not buyer identity, RFQs, orders, market share or margin.

## 2. Search/page opportunities visible in the archive

| Page | Clicks | Impressions | CTR | Average position | Initial reading |
|---|---:|---:|---:|---:|---|
| `/en/categories/filters` | 5 | 1,166 | 0.43% | 7.93 | High impressions, weak CTR; potential content/snippet review |
| `/en/categories/brakes` | 3 | 221 | 1.36% | 9.06 | Existing category visibility |
| `/en/categories/bearings` | 2 | 141 | 1.42% | 18.47 | Weak position; product-family fit to investigate |
| `/en/categories/suspension-steering` | 1 | 393 | 0.25% | 15.92 | Impression opportunity; relevance/intent needs review |
| `/en/categories/clutch-parts` | 1 | 311 | 0.32% | 18.80 | Impression opportunity; relevance/intent needs review |
| `/en/brands/tvs-girling` | 10 | 779 | 1.28% | 6.90 | Stronger existing brand-page signal |
| `/en/brands/fleetguard` | 0 | 42 | 0.00% | 28.83 | Low current visibility |

Selected visible query examples:
- `truck filters india aftermarket`: 77 impressions, 0 clicks, average position 38.91.
- `clutch components supplier`: 14 impressions, 0 clicks, average position 46.50.
- `tata intra spare parts`: 10 impressions, 1 click, average position 10.10.
- `texspin bearings distributors`: 4 impressions, 1 click, average position 7.25.
- `ashok leyland truck parts`: 2 impressions, 0 clicks, average position 55.00.

These are hypotheses for keyword expansion, not verified demand or destination-country phrases.

## 3. Live website crawler audit

| URL | Live result | Robots | Finding |
|---|---:|---|---|
| `/en/exports/` | 404 | noindex,follow | Proposed export hub does not exist |
| `/en/exports/bangladesh/` | 404 | noindex,follow | Proposed Bangladesh page does not exist |
| `/en/exports/sri-lanka/` | 404 | noindex,follow | Proposed Sri Lanka page does not exist |
| `/en/request-part` | 200 | noindex,follow | Existing form is not an export RFQ |
| `/en/business-buyers` | 200 | index,follow | Existing domestic B2B page |
| `/en/global-sourcing` | 200 | index,follow | Import/procurement into India, not export from India |

### Current form gap

The domestic Request a Part form has name, company, phone, email, vehicle model, part number, urgency and requirement. The strategy's export RFQ additionally needs business email, destination country and city/port, product/link, quantity, preferred brand, vehicle/technical details where relevant, preferred transport and privacy consent. It also needs an optional part-label/photo upload and an auditable RFQ ID/CRM outcome path.

### Intent separation

`/en/global-sourcing` explains sourcing/importing specialised parts for eligible Indian businesses. Do not repurpose it as the export hub. The export hub and country pages must clearly speak to overseas importers/wholesalers buying from India.

## 4. Canonical catalogue audit (main branch)

Source: `assets/data/catalogue-index.json` (main snapshot fetched 13 December 2026).

| Metric | Count |
|---|---:|
| Total catalogue records | 2,083 |
| Active records | 2,068 |
| Active records with an image path | 2,068 |
| Active records with a selling price | 2,028 |
| Active records with an HSN field | 2,068 |
| Active records with populated vehicle applications | 1,026 |
| Active records with `manufacturer_part_number` | 142 |
| Active records with `manufacturer_part_numbers` | 141 |
| Active records with `approx_weight_g` | 122 |
| Active records with `dimensions_mm` | 64 |
| Active records with country-of-origin field | 0 |
| Active records with supplier field | 0 |
| Active records with stock field | 0 |

**Important:** catalogue HSN values are internal candidates, not customs-approved export classifications. A published price is a domestic website price, not an export quotation. An image or active flag is not proof of current stock, genuine provenance, export eligibility or country-of-origin evidence.

The 30 entries in `sku-candidate-pool.csv` are a screening pool only. They are not approved pilot products. The shortlist intentionally exposes the data gaps that must be filled before SKU-level sign-off.

### 30-candidate pool screening (internal-only)

The provisional pool has 30 unique active catalogue IDs across the four specified families. Its current source-field completeness is:

| Field | Candidates with data |
|---|---:|
| Internal part reference | 30 / 30 |
| Catalogue vehicle application | 28 / 30 |
| HSN candidate field | 30 / 30 |
| Domestic selling-price field | 30 / 30 |
| Approximate unit weight | 8 / 30 |
| Product dimensions | 1 / 30 |
| Image path | 30 / 30 |
| Supplier/stock-route evidence | 0 / 30 in the canonical catalogue |
| Country-of-origin evidence | 0 / 30 in the canonical catalogue |
| Packed weight and carton dimensions | 0 / 30 recorded in the candidate register |

This confirms that the candidate pool is not yet a pilot-ready SKU register. Before any product is called export-ready, verify exact fitment, supplier availability, brand provenance, origin, customs tariff line, packed weight/carton dimensions and export economics. Do not use website prices as export quote prices.

## 5. Repository / deployment boundaries

- Repository: `mssouviks-tech/souviks-website`, default branch `main`.
- Separate work branch created: `feat/international-export-seo-2027-12-13`.
- PR 291 remains Draft and domestic-only. Its own description explicitly prohibits merging export work into that PR.
- Existing shipping policy states domestic checkout is currently for eligible India addresses; international requests must be assessed separately before acceptance.
- No export route has been implemented, submitted to GSC or deployed as part of this programme.

## 6. Evidence still required

1. Current live GSC export or approved Search Console URL Inspection access (optional for initial build, required before calling the baseline current).
2. Country-specific keyword volumes/trends and actual SERP capture for Bangladesh and Sri Lanka.
3. Supplier availability, product provenance, manufacturing country/origin, SKU technical evidence and packed dimensions for candidate products.
4. SKU-level HS classification and destination-side tariff/restriction review with a qualified broker/adviser.
5. IEC, AD Code/bank registration, GST/LUT or tax route, and export-document readiness.
6. Freight/forwarder coverage and lane pricing to target ports/cities.
7. Approved export pricing, MOQ, currency, payment method, quote validity, Incoterms and named place.
8. Named RFQ owner, response SLA and CRM/register location.
