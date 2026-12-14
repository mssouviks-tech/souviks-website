# Part Identification — Requirements and Acceptance Specification

**Source:** Souviks Consolidated SEO Growth Strategy, pages 7–10, 13 and 20.
**Purpose:** Improve the path from manufacturer/part reference or vehicle model to a verified product or RFQ.
**Status:** Core exact-reference search, typed result routing, catalogue zero-result recovery, PDP fitment presentation and Request Quote/Request a Part paths are implemented and now protected by the part-identification regression contract. Live lead attribution and source reconciliation remain open.

## Existing capability found in the repository

The current product catalogue search is not a blank slate:

- The product listing supports a `q` query parameter and keeps query/filter state bookmarkable.
- Search scans product name, title/name aliases, part number, brand, manufacturer part number(s), applications, vehicles, alternate references, OEM numbers and cross-references.
- Search normalises punctuation and compact alphanumeric references.
- Long alphanumeric identifiers use strict matching rather than prose typo tolerance.
- The shared search engine gives exact and compact part-reference matches strong relevance scores.
- Hindi and Bengali digit characters are normalised to ASCII digits; common automotive terms have local Hindi/Bengali query aliases.
- Search-result events report result count and a boolean indicating whether a query was present. The privacy regression contract prevents transmitting the raw `search_term` value.

Relevant source:
- `assets/js/products/products-page.js`
- `assets/js/products/search-engine.js`
- `scripts/catalogue/build_browse_index.py`
- `assets/data/search.json`
- `scripts/regression/analytics-privacy-contract.cjs`

The listing is currently a general catalogue search with brand/category/subcategory/vehicle filters. A separate guided identification workflow is not assumed to exist merely because the catalogue search is capable.

## User journeys to support

1. **Exact reference:** enter an exact Souviks/manufacturer/OEM/alternate/cross-reference and reach the correct product.
2. **Punctuation variation:** the same reference with spaces, hyphens, slashes or other punctuation should resolve to the same record when normalised identifiers are equal.
3. **Product description:** search a component name or common name and narrow by category/brand.
4. **Vehicle discovery:** select or search a vehicle model, then narrow by category/system and inspect products mapped to that vehicle.
5. **Uncertain identification:** when no verified match exists, guide the user to Request a Part/RFQ with the reference, vehicle details and photo-support route; never silently substitute a similar-looking part.
6. **No-result recovery:** show useful next steps and preserve the original query without creating an indexable query URL.

## Acceptance criteria

### Identity and ranking
- Exact part number ranks above descriptive/fuzzy matches.
- Manufacturer references, alternates, OEM references and cross-references are searchable.
- Punctuation-insensitive matching works for known equivalent identifier strings.
- Long pasted identifiers do not produce unrelated fuzzy matches.
- Hindi/Bengali numeral input is normalised correctly.
- Search results preserve the source product ID, brand, reference and canonical product route.
- Compatibility claims remain sourced from catalogue/manufacturer evidence; search ranking never creates fitment.

### UX and accessibility
- Search is usable by keyboard and screen reader.
- Loading/deferred hydration never discards text entered before the catalogue is ready.
- Empty results explain how to request identification.
- Vehicle/category filters remain composable with text search.
- Result counts and selected filters remain understandable on mobile and desktop.

### Analytics and privacy
- Record query presence, result count and source in analytics.
- Do not send raw search text to GA4 or persist personal data typed into the search box.
- Measure zero-result frequency by safe, approved aggregation or query categories, not by exposing customer PII.
- Distinguish a search click from a received enquiry and a confirmed order.

## Regression coverage added by this PR

`scripts/regression/part-identification-contract.cjs` validates:
- searchable-field coverage;
- exact part number;
- manufacturer reference with punctuation;
- alternate reference;
- OEM reference;
- cross-reference;
- strict long-identifier no-match;
- Bengali/Hindi numeral normalisation.

The test is added to the blocking Catalogue PR Release Gate.

## Product/query examples already mapped

| Query / reference | Verified destination |
|---|---|
| 885425092829 | `/en/products/885425092829-set-of-3-cp-pr-crb-190-dia` |
| 885425102829 | `/en/products/885425102829-kit-clpr-plate-tata-ace-wbrg` |
| 554629100109 | `/en/products/554629100109-concentric-slave-cylinder-assy-bs6` |
| 300003086 / 885444202516 | `/en/products/wabco-300003086-ddu-repair-kit` |
| FF5551 | `/en/products/fuel-filter-2515-to-4018-bs-6-isbe-bs-iv-filter` |
| LF9028 | `/en/products/lf0902800-lf9028` |
| 278618999994 | `/en/products/278618999994-oil-filter-element-spinon-bs4` |
| 886720000004 | `/en/products/886720000004-water-pump-2518-e3-mod-high-flow` |
| 4PK-986SPV | `/en/products/4pk-986spv-v-belt-mahindra-bolero` |

## Work remaining before a guided finder is considered complete

- [ ] Compare page-filtered Search Console queries with internal site-search queries.
- [ ] Measure zero-result and no-click-to-enquiry rates without collecting raw personal data.
- [ ] Review whether users need a dedicated step-by-step finder beyond the existing catalogue search.
- [ ] Approve interface requirements and mobile interaction design before implementation.
- [ ] Validate all manufacturer and cross-reference mappings against source evidence.
- [ ] Run browser tests across English, Hindi and Bengali on mobile and desktop.
- [ ] Confirm request-part submission, RFQ attribution and successful enquiry reporting end-to-end.

The current search-match journey is implemented without a new public route: homepage matches route to typed entity pages; product listing no-results offers Request a Part and Reset Filters; PDPs expose recorded compatible vehicles, Request Quote and Request a Part. The regression contract checks these connections while prohibiting raw search-query propagation into recovery URLs.

No new public route or external reference database is introduced by this specification.
