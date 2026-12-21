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

**Priority: keep the source-backed fitment correction and remove the misleading application label from the snippet.**

Visible query evidence:

- `tvs girling clutch master cylinder`: 2 clicks / 43 impressions; CTR 4.65%; average position 19.23.
- `tvs girling master cylinder price`: 0 / 18; average position 25.67.
- The largest query row is anonymised `(unknown)`; it cannot support a specific keyword rewrite.

The branch removes the broad Tata LPT vehicle mapping and describes the item as a Tata TML LPO-series assembly without asserting a specific chassis/model or clutch actuation configuration. The prior generated meta description named only “Brake Hydraulic System”, despite the source-backed clutch-hydraulic purpose.

**Applied snippet correction:** `TVS Girling 29068161 clutch master cylinder for the clutch hydraulic system. Confirm Tata TML LPO-series vehicle and clutch actuation variant before ordering.` The exact reference is retained; the note does not restore Tata LPT fitment or imply a chassis-specific application.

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


## Expanded product-page refresh — 21 December 2026

A second, selected-page Search Console refresh covered the 18 PDPs from the 14 December high-impression product audit. It used the same authenticated GSC property, Web search, `last_90_days`, finalized Search Analytics data and the connector cache time **21 December 2026 10:49:47 UTC**. The connector returned all 18 exact URLs. This is a selected PDP cohort, not a sitewide inventory export.

### Page-level performance

| Product page | Clicks | Impressions | CTR | Avg. position |
|---|---:|---:|---:|---:|
| Tata Genuine 885425102829 — 170 mm clutch cover/disc set | 38 | 851 | 4.47% | 10.29 |
| Tata Genuine 886409000006 — fuel filter element kit | 32 | 335 | 9.55% | 6.36 |
| Tata Genuine 885425092829 — 190 Dia clutch set | 25 | 172 | 14.53% | 5.77 |
| TVS Girling 29068161 — clutch master cylinder | 16 | 537 | 2.98% | 13.22 |
| Tata Genuine 554629100110 — clutch master cylinder with hose | 15 | 537 | 2.79% | 7.20 |
| Leyparts FAT02000 — clutch disc | 15 | 110 | 13.64% | 3.97 |
| TVS Girling 29066426 — concentric slave cylinder | 11 | 161 | 6.83% | 6.38 |
| WABCO 300003079 — relay valve kit | 11 | 181 | 6.08% | 11.37 |
| TVS Girling 29068117 — SKU SVKS000119 | 10 | 117 | 8.55% | 4.54 |
| Tata Genuine 278609990141 — BS4 fuel-filter spin-on | 8 | 364 | 2.20% | 6.12 |
| TVS Girling SIAS7705 — air spring | 8 | 128 | 6.25% | 11.68 |
| Tata Genuine 886399000003 — DEF 20 L bucket | 6 | 530 | 1.13% | 7.98 |
| Fenner 4PK-986SPV — V-belt | 5 | 693 | 0.72% | 8.99 |
| Fleetguard LF19662 — filter assembly kit | 4 | 170 | 2.35% | 11.05 |
| Tata Genuine 886720000003 — water pump assembly | 2 | 656 | 0.30% | 8.04 |
| Bosch F002-H27-738-4AR — 0.5 L diesel-filter kit | 2 | 41 | 4.88% | 4.17 |
| TVS Girling 29068117 — second SKU SVKS000482 | 0 | 30 | 0.00% | 6.10 |
| Tata Genuine 886335000005 — ACE crown wheel & pinion 39x8 | 0 | 90 | 0.00% | 6.03 |

Page-level metrics are source-reported GSC results; CTR and position are not recalculated from visible query rows. The relative 90-day range is not assigned an inclusive calendar date here because the connector response supplied the relative window, not explicit start/end dates. The result was served from the platform cache at the timestamp above.

### Further query-level observations

**Tata 886335000005 — crown wheel and pinion (SVKS000184).** The page has 90 impressions, zero clicks and an average position of 6.03. Visible relevant queries include `tata ace crown pinion set price` (5 impressions, average position 15.00), `tata ace crown price` (2 impressions, position 4.00) and the `39x8` dimension (2 impressions, position 7.00). The catalogue confirms a 39-tooth crown wheel and 8-tooth pinion, with published applications Tata Ace BS1/BS3/BS4 and Tata Ace Gold BS6-PH1/PH2. The revised snippet identifies the exact 39x8 product and both recorded vehicle names and asks buyers to confirm axle ratio and variant. Do not broaden to Tata Magic or other 39x8 sets.

**Tata 278609990141 — BS4 fuel-filter spin-on (SVKS000458).** The page has 364 impressions, 8 clicks, 2.20% CTR and average position 6.12. Visible queries include `fuel filter spinon bs4` (24 impressions, position 6.63) and the exact reference `278609990141` (91 impressions, one click, position 6.26). The canonical catalogue supports Tata Ace and Tata Magic. The revised snippet calls it a BS4 diesel fuel filter spin-on and retains those two vehicle applications. It does not add other Tata models or engine variants.

**Tata 885425102829 — 170 mm clutch cover/disc kit (SVKS000181).** The page has 851 impressions and an average position of 10.29. The exact reference returned 14 clicks / 104 impressions (13.46% CTR; average position 2.13). Other visible demand includes `tata ace ht clutch plate price original` (29 impressions), `tata ace clutch plate price original` (13) and `tata ace clutch plate original` (9). The source catalogue lists the kit with a release bearing and bush for Tata Ace/Magic, but the query's Ace HT wording does not prove additional fitment. The revised snippet now includes the complete supplied configuration—170 mm cover/disc, release bearing and bush—and retains only Tata Ace/Magic.

**Tata 554629100110 — clutch master cylinder with hose (SVKS000146).** The most visible identifiable reference association is `554629100109` (40 impressions, average position 7.08), but 554629100109 is a separate Tata Genuine Parts concentric slave-cylinder product. It is not added as an alternate reference, cross-reference or synonym for 554629100110. The product record has no vehicle fitment; do not add Tata 1109, 1613, 407, Intra or Yodha solely from one- to three-impression query rows.

**TVS Girling 29068117 — second listing (SVKS000482).** The URL has 30 impressions, zero clicks and average position 6.10. This is a duplicate reference listing with a separate internal stock record and different price from SVKS000119. The record's confirmed Tata 2515/3515 mapping remains as already reconciled in the plan. Do not merge or canonicalize the two product URLs until stock identity and price reconciliation is completed.

### Additional implementation

Four additional guarded English snippets were added to the per-SKU override manifest, alongside the earlier water pump, Fenner belt and DEF changes:

| SKU | Part number | Change |
|---|---|---|
| SVKS000181 | 885425102829 | Explicitly names the 170 mm clutch cover/disc, release bearing and bush; Tata Ace/Magic only. |
| SVKS000184 | 886335000005 | Names the 39x8 crown wheel/pinion set; Tata Ace and Ace Gold only; includes axle-ratio/variant confirmation. |
| SVKS000458 | 278609990141 | Names the BS4 diesel fuel filter spin-on; Tata Ace/Magic only. |
| SVKS000484 | 29068161 | Identifies the clutch hydraulic system and retains the TML/LPO variant confirmation; no Tata LPT fitment claim. |

The generator verifies each override against SKU, brand and exact public part number, retains the 70–158 character range, and uses the standard generator for unprovided locales. Product-specific regression assertions now require the part-specific description terms in the generated PDP metadata. No part number, MPN, catalogue description, vehicle mapping, product title, product price or URL was rewritten by these snippet overrides.

### Further prioritisation

1. Verify generated English, Hindi and Bengali PDPs, Product JSON-LD, Open Graph and Twitter descriptions on the current candidate.
2. Review live page content and conversion evidence for the low-CTR 886335000005, 278609990141, 886720000003, 886399000003 and 4PK-986SPV pages after the generated output is released and has accumulated a comparable observation window.
3. Reconcile the 554629100109/554629100110 GSC association only if a manufacturer or supplier document establishes a direct relationship; the current source records treat them as different components.
4. Keep the two 29068117 URLs separate until the inventory/price discrepancy is resolved.
5. Do not use anonymised `(unknown)` query rows as search terms or treat query/page association as fitment or cross-reference evidence.


## WABCO 300003079 — Relay Valve Kit PDP reconciliation — 21 December 2026

The English PDP `/en/products/wabco-300003079-relay-valve-kit` has 11 clicks, 181 impressions, 6.08% CTR and average position 11.37 in the last-90-day page-only GSC result (uncached at the 21 December 2026 refresh). Visible query rows include `relay valve` (17 impressions, average position 31.82), `relay valve kit` (12, 11.67), `wabco relay valve` (4, 24.50) and `wabco relay valve repair kit` (7, 19.71). The anonymous query bucket is excluded from phrase-specific conclusions.

The supplier invoice workbook `hsn.xlsx` matches the exact material reference and calls it `WABCO - 300003079 - Relay Valve Kit` (supplier HSN 87083000). WABCO Customer Centre identifies material 300003079 as **“Kit: Valve”**, categorises it as a **repair kit**, and lists its India application as Ashok Leyland for a **twin-cylinder 704 cc flange-mounted compressor**. It does not identify a specific truck model or describe the kit contents. Manufacturer listing: https://www.wabco-customercentre.com/catalog/en/300003079.

**Decision and staged correction:**
- Keep the existing supplier-backed product name, slug and part number: **WABCO — 300003079 — Relay Valve Kit**.
- Replace the generic PDP description with source-bounded wording that explains the supplier invoice name and the manufacturer’s “Kit: Valve” description, states the documented Ashok Leyland compressor family and tells buyers to confirm kit contents and compressor configuration. It explicitly notes that the manufacturer does not list an exact truck model.
- Add the English meta description: `WABCO 300003079 Relay Valve Kit: WABCO lists a valve repair kit for the Ashok Leyland twin-cylinder 704 cc flange-mounted compressor. Verify fitment.` (149 characters).
- Add regression assertions for the exact SKU/brand/part-number snippet, generated standard/Open Graph/Twitter metadata, and the full visible PDP description.

**Not changed:** HSN values, GST, price, availability, part identity, title, vehicle mapping or category. The supplier invoice HSN and provisional catalogue HSN differ; this snippet/content task does not resolve tariff classification. No additional truck model is inferred from the compressor-family listing.

The changes are staged in PR #291. They have not yet been verified by a successful current-head scheduled run, merged, or deployed.


## TVS Girling 29066426 — vehicle-label consistency review — 21 December 2026

The page-only GSC result for `/en/products/29066426-concentric-slave-cylinder` is 11 clicks, 161 impressions, 6.83% CTR and average position 6.38 (cache timestamp 21 December 2026 13:42:54 UTC). Visible query rows include `tata 709 clutch cylinder price` (3 impressions, average position 11.00) and `554629100109` (1 click, 14 impressions, average position 8.14). The exact-reference query belongs to a different Tata Genuine Parts concentric-slave-cylinder SKU; it is not evidence that the two part numbers are interchangeable. The `(unknown)` row is an anonymised-query bucket, not the page total.

### Conflicting catalogue fields

- PDP/product name: `Concentric Slave Cylinder for Tata 407/608/609/709`.
- Current product vehicle field and public PDP compatible-vehicle row: `Tata LPT`.
- Current catalogue description says the cylinder is for the 407/608/609/709 family, but then says “Vehicle applications include Tata LPT”.
- The product's internal application evidence note already flags the mismatch and asks for reconciliation.

The exact reference is corroborated by several non-primary sources:
- A 2025 revised MRP list effective September 2025 hosted on Scribd lists `29066426 C S C ASSY TML 407/608/609/709` and classifies it as a clutch-actuation part: https://www.scribd.com/document/977579110/Circular-No-33-001-GST-MRP-Reduction-for-Parts.
- A TVS Girling 25th price list hosted on Scribd lists the same part number and model family, with a 25.4 mm bore / M10 inlet: https://www.scribd.com/document/440447931/25th-Price-List.
- Current reseller index Ashvin Auto Parts independently lists `29066426` as a concentric slave-cylinder assembly for TML 407/608/609/709: https://ashvinautoparts.com/tvs-girling/.

**Decision:** no vehicle mapping or product-description change is made in the SEO PR. These corroborating records support a narrower model-family candidate, but the available online sources are a reseller listing and hosted copies of price lists rather than a current primary manufacturer fitment document. In addition, the existing LCV indexing policy must be preserved: do not create or index new LCV pages as a side effect of product-fitment correction. A dedicated product-data PR should reconcile the precise product-level fitment and vehicle-page/indexing treatment together, without modifying the SEO-only PR #291. The existing title already contains the specific model family, and the page is performing at a 6.83% CTR, so no snippet rewrite is justified before this data issue is resolved.


## TVS Girling SIAS7705 — Air Spring PDP correction — 21 December 2026

The page-only last-90-day GSC result for `/en/products/sias7705-air-spring-for-tata-16wheels` is 8 clicks, 128 impressions, 6.25% CTR and average position 11.68 (cache timestamp 21 December 2026 13:46:12 UTC). Visible query rows include `tvs air springs` (10 impressions, position 24.90), `tvs airsprings` (6, position 40.17), and `tvs air springs price` (3, position 12.00). The `(unknown)` row is an anonymised-query bucket, not the page total.

The existing PDP description incorrectly called the item a generic commercial-vehicle **braking-system replacement**. The exact-reference TVS air-spring listing identifies `SIAS7705` as `RLM48-30`, application `Main`, for `TATA Motors — HDT (16 Wheel)`: https://www.rhinoautomobiles.in/pdf/tvs-air-springs.pdf#page=11. The same source row lists HSN 87088000 and MRP 11,448, but this SEO correction does not change the catalogue's accountant-approved GST, provisional HSN, MRP or selling price.

**Staged correction:** the public product description now identifies SIAS7705 as an RLM48-30 main air spring and correctly describes it as part of the air-suspension system. It asks customers to compare the original mounting plate, axle position, bellows dimensions and fittings. The English meta description is: `TVS Girling SIAS7705 RLM48-30 main air spring for Tata Motors HDT 16-wheel use. Verify mounting, axle position and fitment.` (123 characters). Rendered-page tests assert the part identity and source-bounded application and reject the old “braking system” wording.

**Not changed:** the four existing compatible-vehicle values (Ashok Leyland U-Truck, Tata Signa, Tata Prima and Tata Ultra), title, price, HSN, GST, stock or category. The source row does not individually verify those four model/variant mappings; a separate fitment review is needed before narrowing or expanding the list. These copy changes are staged in PR #291 and have not been verified by a completed current-head CI run, merged or deployed.


## Fleetguard LF19662 — fluid-neutral filter assembly snippet — 21 December 2026

The page-only GSC result for `/en/products/19606200-filter-assy-kit` is 4 clicks, 170 impressions, 2.35% CTR and average position 11.05 (cache timestamp 21 December 2026 15:21:25 UTC). The visible query export includes `assy filter` (3 impressions, position 12), `fleetguard diesel filter` (2, position 67), `278609110106` (2, position 46.5), `FS19674` (1, position 2) and `F002H24851 filter cross reference fleetguard` (1, position 1). The anonymised `(unknown)` bucket accounts for 4 clicks / 155 impressions; query text does not establish a fluid-circuit match or interchangeability.

The canonical record identifies **Fleetguard LF19662 — Filter Assy. Kit** and separate manufacturer references `278609113002` and `278609110106`. Its description explicitly states that available evidence does not establish whether LF19662 is a fuel or oil filter or interchangeable with FS19662. The GSC terms `FS19674` and `F002H24851` do not establish cross-references to this SKU.

**Staged English meta description (158 characters):** `Fleetguard LF19662 filter assembly kit is a replacement for the matching filter housing. Confirm fluid circuit, element and housing reference before ordering.`

The snippet includes the exact brand part number and the matching-housing context, without calling it a fuel or oil filter, adding a vehicle application, publishing the manufacturer part numbers as the primary part number, or asserting interchangeability. Unit tests enforce the exact text and character bound; generated-output tests enforce the title, meta and social metadata identity and reject the supplier/Mfr part reference from the search snippet. No source product description, HSN, price, GST, vehicle mapping or product title was changed.


## Tata Genuine Parts 278803990113 — Piston Ring ACE BS3/4 — 21 December 2026

The page-only last-90-day GSC result for `/en/products/278803990113-piston-ring-ace-bs34` is 3 clicks, 448 impressions, 0.67% CTR and average position 7.19. The visible query sample includes:
- `tata ace piston ring price`: 25 impressions, average position 9.28.
- `tata ace rings price`: 13 impressions, average position 11.08.
- `tata ace ring price`: 17 impressions, average position 8.59.
- `tata ace piston rings price list`: 8 impressions, average position 9.00.
- `tata ace piston price`: 4 impressions, average position 11.00; `tata ace piston`: 3, position 10.67.

The current catalogue record is SKU `SVKS000461`, Tata Genuine Parts, branded part number `278803990113`, product name `Piston Ring ACE BS3/4`, category Engine Components / Piston Ring. Its vehicle field currently lists **Tata Ace**. A separate application note cites a piston-ring application table that names ACE/MAGIC BS II/III/IV, but the product's current vehicle field is narrower. This SEO update does not expand that mapping or assert Ace Gold/CNG/other engine families. Buyers are asked to confirm engine code and ring grade.

**Staged English meta description (144 characters):** `Tata Ace piston ring 278803990113, Tata Genuine Parts, BS3/BS4 listing. Confirm engine code and ring grade; check current price before ordering.`

The copy moves the highest-volume visible phrase next to the exact public part number while preserving the recorded model/emission scope and price-verification cue. Unit tests validate the exact SKU, brand and part number plus the 70–158 character range; generated-output assertions require the exact snippet to reach standard, Open Graph and Twitter metadata. No product title, part number, MPN, price, HSN, GST, stock or vehicle mapping is changed by this snippet update.


## Tata Genuine Parts 885418032516 — Set of 3 Filters — 21 December 2026

The page-only last-90-day GSC result for `/en/products/tata-genuine-parts-885418032516-set-of-3-filter-9902-9904-9916` is 1 click, 182 impressions, 0.55% CTR and average position 7.75. Visible query rows include:
- `9902 filter`: 11 impressions, average position 5.91.
- Exact reference `885418032516`: 5 impressions, average position 4.20.
- `filter 9902`: 1 impression, average position 2.00.
- `tata fuel filter`: 1 impression, average position 86.00.
The anonymised `(unknown)` bucket is 1 click / 162 impressions and is not used for keyword attribution.

### Exact product identity and separate Fleetguard record

The Tata page is SKU `SVKS000822`, brand **Tata Genuine Parts**, primary part number **885418032516**, title “Set of 3 filter (9902+9904+9916)”, current vehicle tag Tata Ace. The exact supplier invoice row in `hsn.xlsx` identifies the same Tata Genuine Parts item and its set of three filter references.

A second, separate catalogue record exists:
- Fleetguard SKU `SVKS000287`, primary Fleetguard part number `826107400`, product `TC Kit (FF5052 + FS1275 + LF3959)`.
- `885418032516` is recorded on that Fleetguard record as a manufacturer/OE reference, not its primary part number.
- The supplier invoice workbook contains a separate Fleetguard invoice row for `826107400` and a distinct Tata Genuine Parts invoice row for `885418032516`.

These are separate supplier products and stock records. The shared reference field on the Fleetguard item is not grounds to merge, redirect or canonicalize the Tata page to the Fleetguard page. No such redirect or merge has been made. The two pages remain separate.

### Source-backed copy decision

The Tata e-Dukaan service-kit catalogue identifies `885418032516` as **Set of 3 Filter (9902+9904+9916)**. Bosch's Commercial Vehicle Filters catalogue identifies the same OE reference as filter kit **F 002 H24 504** for Tata Ace Magic, Ace XL 0.7D, Ace 0.7D and Ace Gold. Sources: [Tata e-Dukaan service-kit catalogue](https://edukaan.cv.tatamotors/service-kit) and [Bosch Commercial Vehicle Filters catalogue, page 9](https://www.boschaftermarket.com/xrm/media/images/country_specific/in/parts_11/filters_5/pdf_49/cv_filters.pdf#page=9).

Neither source names the individual filter medium for each of the 9902/9904/9916 elements. Therefore, neither the snippet nor the long description labels them as air, fuel or oil filters. They request confirmation of the filter housing, engine variant, and contents.

**Staged English meta description (148 characters):** `Tata Genuine Parts 885418032516: three-filter set 9902, 9904 and 9916 for Tata Ace. Verify engine variant, housing and each element before ordering.`

The long description now identifies the exact three references and gives the source-supported Ace-family cross-reference context, while telling buyers to confirm the exact engine, model year, filter medium and housing arrangement. Tests validate the primary SKU/brand/part number, all three set references, generated standard/Open Graph/Twitter descriptions, and reject the old broad “air, fuel, oil, hydraulic or coolant service” claim.

**Not changed:** product title, part number, MPN/reference fields, Tata Ace vehicle tag, price, HSN, GST, stock, or the separate Fleetguard 826107400 page. No public PDP has been deployed; generated-output verification is pending the current candidate validation run.


## Texspin TXL 3 - 5SG + 5KG — product-identity hold — 21 December 2026

The page-only last-90-day GSC result for `/en/products/premium-grease-5kg-texspin` is 2 clicks, 365 impressions, 0.55% CTR and average position 9.00. Visible query rows show:
- `texspin's tex-lube a premium gel grease for multi purpose applications`: 125 impressions, average position 6.45.
- `texspin's tex-lube a superior grease for multi purpose applications`: 46 impressions, average position 7.50.
- `texspin grease`: 47 impressions, average position 9.28.
- `texspin grease price`: 9 impressions, average position 4.00.

The current SKU is `SVKS000770`, Texspin, part reference `TXL 3 - 5SG + 5KG`, a 5 kg grease pack. Two dated Narayan Motors price dockets carrying Texspin branding (December 2024 and August 2025) distinguish `TXL1-5IP+` as Premium Grease from `TXL3-5SG+` as Superior Grease. Souviks' current 5 kg product name says Premium while the listed reference says TXL3; a second product record, `SVKS000556`, carries the same reference under the Superior Grease name. The dated dockets are distributor price documents, not current pack-label confirmation. The current [Texspin TEXLUBE product page](https://www.texspin.com/texlube) describes TEXLUBE Gel Grease generally, but does not map TXL1/TXL3 part-code families to that product page.

**Correction to the prior staged copy:** the earlier snippet and long description assigned generic TEXLUBE Premium/lithium-complex attributes to this exact TXL3 SKU without proof that this physical stock is the same product family. That was too specific. The claim has been removed from the staged product-description override and snippet; no generic TEXLUBE chemistry or applications are now assigned to TXL3-5SG+.

**Staged neutral English meta description (141 characters):** `Texspin TXL 3 - 5SG + 5KG, 5 kg grease pack. Confirm grease family, grade and equipment specification against the pack label before ordering.`

The visible product description now identifies only the reference and 5 kg pack content and directs the buyer to verify the exact grease family and grade from the current pack label and supplier invoice, then check the equipment maker's specification and compatibility. The existing catalogue product name, vehicle field, price, part number and HSN/GST have not been changed. No merge, canonical, redirect or product-identity change is made pending physical-stock and supplier confirmation.
