# Tata Intra Vehicle Page — Evidence Brief

**Programme:** Souviks SEO Growth Programme 2027  
**Working PR:** #291 (Draft; consolidated merge only)  
**Evidence snapshot:** 18 December 2026  
**URL:** https://www.souviks.co.in/en/vehicles/tata-intra

## Search Console evidence

Authenticated Google Search Console reporting for the `sc-domain:souviks.co.in` property, Search type Web, requested window `last_28_days`:

| Metric | Result |
|---|---:|
| Clicks | 3 |
| Impressions | 182 |
| CTR | 1.65% |
| Average position | 7.76 |

The page-filtered query report placed 179 of 182 impressions (98.4%) in the `(unknown)` query bucket. The remaining visible examples were isolated one-impression rows (`spar name`, `v 30`, `v30`). These are not sufficient evidence for a new keyword target or a title/H1 rewrite. The query-level connector response was cached on 18 December 2026; reporting data can lag the most recent days.

**Interpretation:** the page already appears around the first page on average, but its CTR is modest. Since almost all query impressions are unclassified, the work should improve the usefulness and accuracy of the current snippet and first-screen copy. Do not claim an identified query theme or guaranteed CTR gain.

## Active catalogue evidence

The current vehicle master references 14 unique product IDs. Cross-checking those IDs against the active catalogue projection confirms:

- **14 active listings across four categories.**
- **14 of 14 listings have a positive selling price.**
- Category coverage: Suspension & Steering (7), Clutch Parts (4), Brakes (2), Filters (1).
- Subcategory coverage: Leaf Spring (5), Clutch Assembly (2), Clutch Disc (1), Clutch Cover (1), Brake Disc (1), Brake Pad (1), Filter Element (1), Tie Rod End (1), Spring Pin (1).
- Brands represented: Tata Genuine Parts (6), JAI (6), TVS Girling (1), KFL (1).

The mapped products do not constitute a universal Tata Intra fitment kit. Individual records distinguish V10, V20 and V30 applications, while other records retain a broader Tata Intra label. Engine, emission phase, product dimensions, spring position and supplier cross-reference evidence differ by item.

## Material fitment limits

- The 190 mm Tata Genuine Parts clutch set is recorded for Intra V10 800 cc; the 215 mm clutch set, disc and cover have manufacturer-reference evidence for Intra V30 1.5 L diesel.
- The front brake disc is recorded for Intra V10/V20 in its source evidence. The TVS Girling pad kit is listed for Intra V30; caliper and pad profile still require matching.
- The BS6 fuel-filter element has a cross-reference that names Intra V30 BS6, alongside other vehicle applications. Confirm engine, emission phase, filter housing and seal configuration.
- JAI leaf-spring records identify the Intra V30 front/rear spring group, but the source evidence does not conclusively assign every Souviks main/AUX replacement-leaf suffix or axle position. Match the spring stack, layer and section.
- One JAI spring-pin listing remains explicitly flagged for supplier/OE fitment confirmation. Its size alone does not prove vehicle compatibility.
- KFL tie-rod end records name Tata Intra, but fitment must still be matched to the exact steering assembly.

The page summary therefore asks buyers to verify each product's recorded application, engine, emission version and component dimensions. It does not claim every listing fits every Intra variant.

## Staged page treatment

- **Title retained:** Tata Intra Spare Parts | Souviks.
- **H1 retained:** Tata Intra.
- **URL, canonical and India-targeted hreflang retained:** no routing or indexation change.
- **English first-screen summary:** exposes the 14 priced listings, four real categories, specifically recorded V10/V20/V30 applications, the broader generic mapping caveat and the pending spring-pin confirmation.
- **Hindi and Bengali first-screen summaries:** communicate the same catalogue counts, named-variant limits and confirmation caution.
- **Meta descriptions:** localized in EN/HI/BN and kept within 158 characters. They describe the current priced catalogue and the variant/spring-pin caveat.

No product record, part reference, vehicle mapping, price, title, H1, URL or canonical is being changed as part of this page treatment.

## Validation and release boundary

The new generated-output regression checks:

1. The 14 unique vehicle-master IDs all resolve to active catalogue records.
2. Exact category counts and positive price coverage.
3. Explicit V10/V20/V30 product mappings, a broader Tata Intra mapping and the one supplier-confirmation-pending spring-pin record.
4. EN/HI/BN titles, H1s, meta and social descriptions, first-screen summaries, canonicals, hreflang alternates and indexability.
5. English browse-navigation anchors and visible product count.

The SEO Draft Category Preview Build regenerates the page from canonical catalogue data before running the regression. Its generated output must pass before the page change is treated as validated.

**Release boundary:** staged only in PR #291. A successful preview is not approval to merge or publish. Keep the PR Draft until the programme's consolidated release gate, remaining technical evidence and owner approvals are complete.
