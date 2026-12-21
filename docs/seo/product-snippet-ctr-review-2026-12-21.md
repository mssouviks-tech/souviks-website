# Priority product snippet and CTR review — 21 December 2026

## Scope and method

Read-only review of four priority English product detail pages using the authenticated Google Search Console property `sc-domain:souviks.co.in` through Supermetrics source `GW`.

- Search Analytics window: `last_90_days`; finalized results requested (`final_data=true`).
- Page-level report: landing page, clicks, impressions, CTR and average position.
- Query report: page + visible search query + clicks + impressions + CTR + average position, with page-level discrepancy correction.
- The connector returns anonymised `(unknown)` query rows. Page-level totals and query-level rows must not be treated as a complete visible-query inventory; do not derive device shares or attribute the anonymised demand to a particular phrase.
- This is a four-page prioritisation sample, not a sitewide CTR benchmark. The returned connector response did not expose explicit start/end dates for the relative 90-day window.

## Page-level results

| Product / SKU | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| TVS Girling 29068161 — Clutch Master Cylinder (SVKS000484) | 16 | 537 | 2.98% | 13.22 |
| Tata Genuine DEF 20 L — 886399000003 (SVKS000981) | 6 | 530 | 1.13% | 7.98 |
| Fenner 4PK-986SPV — V Belt Mahindra Bolero (SVKS000286) | 5 | 693 | 0.72% | 8.99 |
| Tata Genuine Parts 886720000003 — Water Pump Assembly (SVKS000188) | 2 | 656 | 0.30% | 8.04 |

The water pump has the lowest observed CTR despite an average position near 8. The Fenner belt is also a clear snippet candidate. Position is a confounder: the clutch master cylinder averages 13.22 and cannot be compared as though it had the same visibility as the other three pages.

## Query evidence and recommended treatment

### SVKS000188 — Tata Genuine Parts 886720000003 water pump

**Priority: highest snippet review.**

Visible relevant queries include:

- `tata ace water pump price`: 0 clicks / 28 impressions; average position 11.96.
- `tata ace water pump`: 0 / 15; average position 10.27.
- `water pump tata ace`: 0 / 14; average position 9.21.
- `tata ace ht water pump price`: 0 / 6; average position 8.67.
- `tata ace water pump price tvs`: 0 / 6; average position 8.33.

The page title is currently `Tata Genuine Parts - 886720000003 Water Pump ACE/Magic | Souviks`. Its meta description uses the longer catalogue name, but leads with the generic brand/product identity rather than a concise, query-aligned water-pump phrase.

**Recommended next edit:** test a concise snippet that clearly says “Tata Ace water pump assembly” and retains the exact catalogue part number. Keep the supported vehicle/application scope and pre-order variant checks. Do not imply that every Ace HT / Gold / CNG / emission variant is confirmed solely because an alternate-reference listing covers those variants. The catalogue records the four supported vehicle references as Tata Ace, Tata Magic, Tata Super Ace and Tata Venture; the alternate reference remains separate evidence and should not be silently converted into this SKU's branded part number.

### SVKS000286 — Fenner 4PK-986SPV V Belt Mahindra Bolero

**Priority: second snippet review.**

Visible query evidence:

- `4pk 986 belt price`: 2 clicks / 20 impressions; CTR 10%; average position 7.80.
- `4pk 986 belt`: 0 / 30; average position 8.50.
- `4pk 986`: 0 / 7; average position 8.71.
- `bolero pickup fan belt number`: 0 / 7; average position 12.57.
- `mahindra pickup fan belt number`: 0 / 3; average position 10.67.

The existing title is `Fenner - 4PK-986SPV V Belt Mahindra Bolero | Souviks`. The generated meta description names only Mahindra Bolero Pik-Up, while the canonical catalogue record supports both Mahindra Bolero Pik-Up and Mahindra Bolero MaXX Pik-Up.

**Recommended next edit:** make the snippet accurately include both recorded vehicle variants while preserving “4PK-986SPV” and the product type. Do not add further Bolero generations or accessory-drive claims without separate fitment evidence.

### SVKS000981 — Tata Genuine DEF 20 L bucket, 886399000003

**Priority: content/snippet refinement after the staged correction is verified.**

Visible query evidence:

- `tata genuine def 20 l (bucket)`: 1 click / 88 impressions; average position 4.94.
- `886399000003`: 0 / 47; average position 8.94.
- `tata def`: 0 / 15; average position 25.87.
- `tata def bucket`: 0 / 8; average position 12.00.

The branch's canonical catalogue data and guarded build step already correct the earlier erroneous lubrication-system description. The branch now describes the item as Diesel Exhaust Fluid for SCR-equipped diesel vehicles and removes the unsupported “Universal” vehicle label. This is staged source data; it has not been certified by a successful current-head release-gate run.

The current generated meta description remains generic: `Tata Genuine Parts Tata Genuine DEF 20L bucket (Part No. 886399000003). Check part fitment, current price and availability with Souviks.`

**Recommended next edit:** test a concise description that identifies the product as 20 L diesel exhaust fluid for SCR-equipped diesel vehicles. Preserve the exact part number. Do not restore a universal/all-vehicle fitment claim and do not make a static price promise. Keep the current description/fitment correction in the source data.

### SVKS000484 — TVS Girling 29068161 clutch master cylinder

**Priority: maintain factual fitment correction; snippet is secondary.**

Visible query evidence:

- `tvs girling clutch master cylinder`: 2 clicks / 43 impressions; CTR 4.65%; average position 19.23.
- `tvs girling master cylinder price`: 0 / 18; average position 25.67.
- The largest query row is anonymised `(unknown)`; it cannot support a specific keyword rewrite.

The branch already removes the broad Tata LPT vehicle mapping and describes the item as a Tata TML LPO-series assembly without asserting a specific chassis/model or clutch actuation configuration. The generated title retains brand, part number and component identity. The generated meta description currently names only “Brake Hydraulic System”, although the canonical source also records “Clutch Hydraulic System”.

**Recommended next edit:** consider exposing both recorded hydraulic-system applications in the snippet, while preserving the explicit LPO variant verification note in visible product copy. Do not re-add Tata LPT as a confirmed vehicle fitment.

## Implementation decisions

1. No product title, meta description, part number, vehicle mapping, price or stock value was changed by this review.
2. The existing DEF correction and 29068161 fitment downgrade remain staged in the branch's canonical catalogue pipeline; their full current-head generated-output and regression verification is still pending.
3. Implement snippet refinements only through the deterministic catalogue SEO generator or an explicitly validated per-SKU override, not by editing generated HTML.
4. After implementation, compare the generated EN/HI/BN PDPs, Product JSON-LD and visible fitment rows. Re-run the preview/draft regression suite and the full catalogue release gate only after GitHub approves the bot-triggered workflow runs.
5. Recheck clicks, impressions, CTR and position after a meaningful post-release observation window. Do not interpret a short-term fluctuation as a causal result.

## Limitations

- Search queries are anonymised when Google withholds them; the visible query rows are not the complete demand set.
- Average position is an average, not a fixed rank. CTR is affected by query mix, device, SERP features, brand familiarity and position.
- Search Console performance data does not establish conversion, product availability, commercial value or correct fitment.
- No live page edits, external outreach, Google account changes or production deployment were made during this review.
