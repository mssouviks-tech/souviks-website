# Technical SEO Audit Register — 12 December 2026

**Scope:** Repository and historical audit review for the Souviks SEO Growth Programme.
**Evidence boundary:** Production robots.txt and the sitemap index plus five child sitemap groups were fetched and checked on 12 December 2026. This is not a full site crawl or Google index inspection. Live Search Console URL Inspection, current index coverage, field Core Web Vitals and GA4 conversion reconciliation remain unavailable.

## 1. Robots.txt

### Repository source checked
- User-agent: *
- Allow: /
- Disallow: /assets/temp/
- Disallow: /drafts/
- Sitemap: https://www.souviks.co.in/sitemap.xml

The repository source is syntactically normal and does not block public catalogue routes.

### Live production fetch checked — 12 December 2026
The raw published response was fetched from Cloudflare in HTML mode:
- Both Cloudflare-managed and manually maintained sections use the valid wildcard directive `User-agent: *`.
- The Cloudflare section declares `Content-Signal: search=yes,ai-train=no,use=reference` and `Allow: /`.
- Cloudflare's managed section explicitly disallows a set of named training/extended crawlers, including Google-Extended and GPTBot.
- The manual section retains `Allow: /`, disallows only `/assets/temp/` and `/drafts/`, and declares the public sitemap index.
- A prior text-only extraction rendered the asterisk as `\\*`; the HTML-mode fetch confirmed the actual served response contains `*` without a literal backslash. This was an extraction escaping artefact, not a robots.txt defect.

**Decision:** No robots.txt change is required by this audit. Do not remove Cloudflare's managed content signals or bot rules without a separate content-rights decision.


### LocalBusiness / NAP source review
The homepage static JSON-LD in the draft branch already declares an Organization + LocalBusiness node, website/logo, founding date, India service area, public email/telephone, PostalAddress, social profiles, sales/support ContactPoints and opening hours.

This is a repository-source check only. Before local authority work:
- [ ] Reconcile the business name, Andal More address, postal code, public phone numbers, opening hours and service-area statements against the current Google Business Profile and legal/business records.
- [ ] Confirm map pin and actual public-facing service location; do not infer coordinates.
- [ ] Confirm telephone/email availability and who handles enquiries.
- [ ] Ensure the same approved NAP appears consistently on website, Business Profile and selected legitimate directories.
- [ ] Do not add service-area or branch locations that are not real and supportable.

### Remaining checks
- [x] Fetch the live production robots.txt response in HTML mode; verify the wildcard directive and effective allow/disallow rules.
- [ ] Check HTTP status, content type, byte-for-byte body and cache header.
- [ ] Confirm no redirect or middleware response changes the content.
- [ ] Confirm all paths disallowed are genuinely private/temporary and not public assets required for rendering.

No robots rule has been changed in this PR.

## 2. Sitemap and canonical architecture

### Live sitemap fetch checked — 12 December 2026
The production sitemap index and all five child sitemaps were fetched successfully. Each returned the same final URL with no fetch errors:
- `/sitemap.xml` — sitemap index with five groups.
- `/sitemaps/pages.xml` — 39 URLs.
- `/sitemaps/products.xml` — 6,204 URLs (the fetcher's rendered list is capped at 5,000; its sitemap title reports 6,204).
- `/sitemaps/brands.xml` — 186 URLs.
- `/sitemaps/categories.xml` — 39 URLs.
- `/sitemaps/vehicles.xml` — 66 URLs.

The product sitemap count is URL count, not a count of unique products. The site uses three language routes. The exact unique-product count must be reconciled against the generated product catalogue, not inferred by dividing a sitemap URL count when exceptions may exist.


### Repository source checked
- sitemap.xml is a sitemap index.
- Child sitemap groups include pages, products, brands, categories and vehicles.
- The entity sitemap generator builds language-prefixed routes for en, bn and hi.
- Existing critical audits compare generated sitemap membership to active catalogue routes and reject sitemap entries that resolve to noindex pages.

### Historical 24 November 2026 review
The 23 November Search Console coverage export and repository audit recorded:
- 602 404 rows.
- 5 redirect-error rows.
- 351 “Google chose a different canonical” rows.
- 166 noindex rows.
- 65 alternate-page-with-proper-canonical rows.
- 2 unauthorized-request rows.
- 306 discovered-not-indexed rows.
- 213 crawled-not-indexed rows.
- 1,000 page-with-redirect rows (the export's reported cap).

The historical review documented 20 verified product slug migrations and direct redirect variants. It did not claim that all 404 or redirect issues were resolved. Ambiguous and unmatched legacy product URLs were left unmapped rather than redirected to similar-looking products.

Reference records in main:
- docs/audit/gsc-coverage-reconciliation-2026-11-23.md
- docs/audit/gsc-canonical-selection-review-2026-11-24.md
- docs/audit/gsc-crawled-not-indexed-review-2026-11-24.md

### Archived URL coverage classification detail — reviewed 13 December 2026

The archived classification files were re-read alongside the historical coverage summary:

- `gsc-discovered-306-classified.csv` contains 306 discovered-not-indexed URLs: 298 product routes, 4 brand routes and 4 static pages. All rows use `1970-01-01` as a no-crawl sentinel; this must not be interpreted as a real crawl date.
- `gsc-canonical-351-classified.csv` contains 351 historical “Google chose a different canonical” rows: 324 products, 16 brands, 8 vehicles, 1 category and 2 other URLs.
- Of those canonical rows, 268 use an `.html` alias and 83 use clean extensionless paths. The classification recorded 249 existing clean-route redirects, 79 clean URLs for which Google's selected canonical still needed comparison, 22 routes awaiting PR #268 host/path normalization at export time, and 1 existing Pages redirect.
- **PR #268 subsequently merged on 24 November 2026.** It folded root-level `products`, `brands`, `categories` and `vehicles` paths into the apex-host 301, preventing the two-hop host-then-language redirect for the 22 historical apex-host entity URLs. The merge commit's `Cloudflare Pages`, `Scan repository and history` and `production-smoke` checks all passed. The current `main` middleware still contains the root-entity normalization and the production smoke suite still contains representative product, brand and vehicle cases.
- These 22 rows should therefore be treated as **code-level remediated**, not an open PR #268 dependency. This does not establish Google's current canonical choice for each URL.
- The files are historical exports (coverage review dated 23–24 November; row-level crawls range through November). They are useful for triage and route-pattern classification, not a current count of Google index exclusions.

**No bulk canonical rewrite or blanket indexing request is justified by these archives.** Preserve the current clean routes and locale-specific canonicals unless fresh URL Inspection on the affected URL proves a specific mismatch. The 79 clean extensionless rows and the broader representative sample still need fresh URL Inspection comparison.

### Current decisions
- Do not mass-change canonical tags based on old “Google selected a different canonical” exports.
- Do not canonicalize all Bengali/Hindi pages to English.
- Keep localized self-canonicals and reciprocal alternates unless fresh URL Inspection proves a route-level defect.
- Do not request indexing for every historical exclusion. Classify genuine canonical/indexing candidates, legacy routes and intentional noindex URLs separately.

### Remaining checks
- [x] Fetch the production sitemap index and all five child sitemap groups; record the published URL counts.
- [ ] Fresh sitemap submitted/discovered/indexed reconciliation by type and locale.
- [ ] URL Inspection sample for recent clean English/Bengali/Hindi product/entity routes.
- [ ] Compare Google-selected and user-declared canonicals, last crawl, index verdict and page fetch result.
- [ ] Verify the 20 known product migration mappings and historical legacy redirects still resolve in one hop on production.

## 3. Hreflang and multilingual copy

### Repository evidence checked
- Sampled English, Hindi and Bengali category pages contained reciprocal alternate links and an `x-default` fallback, but used language-only values `en`, `bn` and `hi`.
- The PDF explicitly requests `en-IN`, `hi-IN`, `bn-IN` and `x-default`.
- The draft therefore adds a deterministic synchronization step to normalize only the alternate language codes. The existing localized URLs and `x-default` destination are preserved.
- The SEO contract now expects the India-targeted codes and verifies each alternate's target file and self-canonical.
- Generator paths for newly generated brand pages accept both old and new codes until the synchronization pass executes.
- Unit tests protect URL preservation, only-alternate scope, quote style, idempotence and route mapping.

**Live production state is not verified.** Production robots.txt and sitemap fetches are recorded above for 12 December 2026. Candidate hreflang output and full reciprocal coverage still require generated-preview and post-release verification; Google URL Inspection remains unavailable.


### Repository source checked
The SEO contract validates the India-targeted `en-IN`, `bn-IN`, `hi-IN` and `x-default` hreflang values, uniqueness, target existence and destination self-canonicalization. The URL prefixes remain `/en/`, `/bn/` and `/hi/`; hreflang values do not require changing those paths. Sampled generated pages carry language-specific canonicals and alternate destinations.

### Interpretation and decision
The strategy PDF explicitly targets the current language routes to India with `en-IN`, `hi-IN` and `bn-IN`. These are valid language-region values: Google defines the region as an optional second code and permits a language/region target such as `en-IN`. Language-only values (`en`, `hi`, `bn`) are also valid, but are geographically broader.

For this programme, retain the PDF-aligned India-targeted values in the candidate generator. This is a targeting annotation, not a claim that separate regional page content or separate country inventories exist. Do not create duplicate regional URLs or change canonicals, routes, sitemap membership or page language as part of this change.

The codes alone do not establish that the pages are correctly localized. Before release, verify that every alternate target exists, each page emits the same complete reciprocal set including itself and `x-default`, each target has its own self-canonical, and the visible page language is appropriate. If any generated route fails those checks, fix the generator/output rather than reverting to language-only values by default.

**Reference:** Google Search Central, [Tell Google about localized versions of your page](https://developers.google.com/search/docs/specialty/international/localized-versions) (language-region syntax, reciprocal annotations and supported codes).

### Fresh-crawl observation
A live first-pass content extraction initially returned stale counts for Bengali Filters and Tata Signa (80 and 106). A cache-bypassed HTML fetch (`ttl=0`) then confirmed:
- Bengali Filters: 113 products and all 113 catalogue cards.
- Tata Signa: 96 products.
These match the current `main` repository catalogue projection (Filters 113; Tata Signa 96). The first 80/106 figures were stale extraction results, not a site data discrepancy.

### Remaining checks
- [ ] Audit reciprocal hreflang completeness across every indexable product/brand/category/vehicle route.
- [ ] Measure translated body copy, not just metadata and navigation.
- [ ] Identify Bengali/Hindi pages where the explanatory text is still identical to English.
- [ ] Translate or rewrite only where a useful, accurate localized experience can be produced and reviewed.
- [ ] Re-test all locale versions after generator changes.

## 4. Structured data

### Repository source checked
- scripts/catalogue/build.py generates Product and BreadcrumbList markup.
- scripts/audit/structured_data.py validates product identity, SKU, brand, MPN, image, INR Offer price, availability rules and canonical alignment.
- scripts/audit/seo_contract.py checks SEO metadata, hreflang, sitemap discovery and related page contracts.

### Remaining checks
- [ ] Validate production Product results and merchant listing diagnostics in Search Console.
- [ ] Check Organization/LocalBusiness information against approved legal/business records.
- [ ] Check page-visible content and JSON-LD stay consistent for price, condition and stock state.
- [ ] Never invent reviews, ratings, GTINs, availability or shipping promises.
- [ ] Keep category pages as CollectionPage/ItemList pages, not Product pages.
- [ ] Check Product and Offer fields on one representative product page from each product template/availability state, then expand the sample if mismatches appear.

## 5. Core Web Vitals and performance

### Fresh production browser LCP baseline — 12 December 2026
A successful Production Performance Monitor run (main revision 0b08326b) measured homepage, product-listing and product-detail LCP three times each under CDP-simulated 3G and 4× CPU:
- Homepage median 1.56s, max 1.60s.
- Product listing median 1.66s, max 1.68s.
- Product detail median 1.52s, max 1.53s.
All passed the repository's 4.0s synthetic browser LCP budget. The homepage/listing LCP elements were eager mobile hero images with high fetch priority; the product page LCP element was the primary product image.

Full details: docs/seo/production-performance-baseline-2026-12-12.md.

This is synthetic browser-observed LCP, not CrUX field data. It provides no current INP/CLS field result and does not prove real-user CWV compliance.

### Monitoring expansion in PR #291
The Production Performance Monitor and LCP gate are being expanded to category (Filters, Suspension & Steering), brand (TVS Girling, Tata Genuine Parts) and vehicle (Tata Signa, Tata LPT, Tata Ace) pages. The new route-classification regression validates these page templates and the 4.0s gate. The expanded production monitor has not run yet; it will run after the consolidated PR is released.


### Repository source checked
- .lighthouserc.json currently runs one mobile-form-factor Lighthouse collection.
- Performance, CLS and TBT thresholds are warning-level; INP is not represented by that lab threshold.
- Performance guard, mobile LCP preparation and image optimisation scripts already exist.
- The production performance workflow and PR preview performance workflow exist.

Historical Lighthouse figures from 20 October 2026 are not current CrUX evidence.

### Google field targets
- LCP: 2.5 seconds or less.
- INP: below 200 milliseconds.
- CLS: below 0.1.

Google recommends evaluating Core Web Vitals using the Search Console report and field data. A Lighthouse run is useful for diagnosis but is not a substitute for field performance.

### Remaining checks
- [ ] Capture current CrUX/Search Console field data by device and page group.
- [ ] Run repeatable mobile lab tests for homepage, category, brand, vehicle, product and B2B templates.
- [ ] Test desktop separately; the Search Console workbook shows weaker desktop organic position and CTR, but does not prove a UX cause.
- [ ] Identify the largest LCP element and its request priority on each representative template.
- [ ] Measure image dimensions, encoding, responsive source, lazy-loading boundaries and alt-text quality.
- [ ] Add blocking thresholds only after selecting stable, representative metrics and run counts.

## 6. Internal linking and indexable page scope

The existing catalogue/entity generators link product pages to verified brand, category and vehicle records and render product galleries on entity pages. The SEO contract reports direct inbound links to sitemap URLs, including zero-/low-link candidates.

Remaining work:
- [ ] Run the latest SEO review report on the generated candidate.
- [ ] Fix internal link gaps for indexable product and entity pages with meaningful search intent.
- [ ] Ensure new knowledge articles link to one primary category, relevant brand/vehicle pages and a small set of real products.
- [ ] Avoid every possible vehicle × brand × category combination.
- [ ] Keep parameter/search pages non-indexable unless a specific, reviewed landing-page case exists.

## 7. Production validation boundary

This PR's current draft validation is separate from the full Catalogue PR Release Gate. The full release gate intentionally skips draft PRs. The final release gate must be run when the consolidated changes are ready for review; it has not been passed yet.

The Cloudflare preview comment confirms a successful preview deployment for an earlier branch commit, not necessarily the latest complete draft head. Verify the latest preview SHA before using it as evidence.

### Final technical completion checklist
- [ ] Published robots/sitemap responses checked.
- [ ] Fresh URL Inspection/index coverage evidence captured.
- [ ] Hreflang/canonical/site-map contracts pass.
- [ ] Structured data and price/availability parity pass.
- [ ] Mobile and desktop performance tests recorded.
- [ ] Browser regression and production smoke pass.
- [ ] Final catalogue release gate passes.
- [ ] Latest branch preview and generated HTML checked against intended changes.

No routing, robots, canonical, hreflang or public URL changes are proposed by this audit register.


## 8. Production content crawl — 13 December 2026

**Crawler:** Firecrawl live crawl, with cache disabled for the selected pages (`maxAge=0`).
**Scope:** 18 requested English/Bengali/Hindi category, brand and vehicle landing-page paths; 16 pages were returned as completed.
**URL discovery:** The site map returned 1,000 URLs at the configured result limit. This is a capped inventory, not proof that 1,000 is the full site URL count. The public sitemap index and category sitemap were reachable.
**Crawl usage:** 80 credits for the 16 returned pages.

### Crawl result

All 16 returned pages responded with HTTP 200 and page metadata reported `index,follow,max-image-preview:large`. Each returned page had a non-empty, page-specific title and meta description. English/Bengali/Hindi metadata descriptions were localized on the sampled locale versions. Entity H1 headings matched the page entity. The category and brand templates exposed their catalogue context, part-identification guidance, FAQs and product gallery; vehicle templates exposed grouped compatible-product galleries.

| Page group | English page | Rendered product links/cards |
|---|---|---:|
| Category | Filters | 113 |
| Category | Suspension & Steering | 571 |
| Category | Brakes | 412 |
| Category | Bearings | 161 |
| Category | Clutch Parts | 83 |
| Brand | TVS Girling | 129 |
| Brand | Tata Genuine Parts | 101 |
| Vehicle | Tata Signa | 96 |
| Vehicle | Tata LPT | 262 |
| Vehicle | Tata Ace | 74 |

The sampled Bengali and Hindi pages returned matching product-link counts for Filters (113), TVS Girling (129) and Tata Genuine Parts (101). Localized descriptions and supporting FAQ/part-identification text were present; official product, brand and component terms remained in catalogue form.

### Reconciliation flags and evidence boundary

- **Tata LPT:** the live crawl rendered 262 product links, while an earlier URL-map search snippet reported 330 active products.
- **Tata Ace:** the live crawl rendered 74 product links, while an earlier URL-map search snippet reported 80 active products.
- Treat the live crawl as the current rendered-page observation, not as the source of truth for the catalogue. Reconcile both counts against the production catalogue projection/build output and the actual card DOM before editing page copy or counts.
- The Bengali and Hindi Suspension & Steering paths were requested but were not returned in this crawl. Direct follow-up extraction was attempted, but the crawler aborted because the page exceeded its PII-redaction size limit. This does not establish a 404 or noindex condition; route availability remains unverified.
- HTML and raw HTML were omitted because the crawl was run with PII redaction. Consequently this run does **not** verify canonical tags, reciprocal hreflang tags, structured-data JSON-LD or exact HTML heading hierarchy. Those remain separate checks.
- A successful public crawl does not provide Google indexing verdicts, Google-selected canonicals, Search Console query-to-page data, GA4 events, Core Web Vitals field data or backlink coverage.

**Decision:** Public site crawl access is working. The crawl confirms that the selected page templates return indexable-looking content and real product galleries, but it does not close the outstanding Search Console/GA4/CrUX P0 evidence requirements or replace the full-site SEO audit.


## 9. Source-level HTML and product-sitemap audit — 13 December 2026

### Product sitemap and sample scope

The live `/sitemaps/products.xml` response returned HTTP 200 and exactly **6,204** `<loc>` entries:
- English: 2,068 URLs.
- Bengali: 2,068 URLs.
- Hindi: 2,068 URLs.

This is the count of language-specific product URLs, not 6,204 distinct product records.

A stratified, sitemap-derived sample of 15 URLs covered five product records across all three language routes (five English, five Bengali and five Hindi URLs). Each sampled URL returned HTTP 200, had a self-referencing canonical, an `index,follow,max-image-preview:large` robots directive and the four reciprocal alternates `en`, `bn`, `hi` and `x-default`. The Product JSON-LD identity fields (name, SKU, MPN, brand) and INR Offer prices were consistent across the language variants of the same record.

Additional direct source checks sampled product pages outside the sitemap-derived batch, including WABCO, Bosch, Setco, Fleetguard, GS, RKI, Leyparts, Timken, UnoMinda and other catalogue records. This remains a bounded sample, not a full crawl of all 6,204 URLs.

### Entity-template JSON-LD verification

Raw HTML—not an AI-generated crawl summary—was inspected on representative live production templates:
- Category page: `CollectionPage`, `ItemList` and `BreadcrumbList`.
- Brand page: `CollectionPage`, `Brand`, `ItemList` and `BreadcrumbList`.
- Vehicle page: `CollectionPage`, `Vehicle`, `ItemList` and `BreadcrumbList`.
- Product page: `Product`, `Brand`, `Offer` and `BreadcrumbList`.

No Product node was found on the sampled category, brand or vehicle listing pages. An initial crawler-generated JSON summary had incorrectly described a Product node on entity pages; direct source inspection disproved that result. Do not open a defect against those templates on the basis of the AI summary.

### Offer availability decision

The sampled priced Product Offers carry price and `INR` currency but omit `availability`. Source inspection of `scripts/catalogue/build.py` and `scripts/catalogue/product_seo.py` confirms this is deliberate: the builder adds Schema.org availability only when one of the catalogue's explicit stock fields contains a recognized stock state. A price or a generic message such as “availability subject to confirmation” is not converted into `InStock` or another stock assertion.

**Decision:** Treat the omission as a data-integrity safeguard, not a schema defect. Do not add availability values unless the catalogue contains an explicit, current and recognized stock state.

### Verified exception: GS SBAM 495 stale visible product identity

The current live English PDP for GS part SBAM 495 has inconsistent visible and embedded identity:
- Page title, description and Product JSON-LD identify **10-inch Center Bolt 5/8**.
- The visible H1 and primary-image alt still say **14-inch Center Bolt 5/8**.
- The visible Compatible Vehicles row still says **Tata LPT**.
- The canonical catalogue record `SVKS000047` identifies 10-inch / 250 mm × 16 mm (5/8 inch) and lists **Ashok Leyland U-Truck**. Its description and dimension specifications cite the GS Auto International price lists dated 5 May 2025 and 22 September 2025 and explicitly state that the earlier 14-inch / Tata LPT description was corrected.

This is a genuine generated-markup synchronization defect. PR #291 now:
- refreshes the PDP H1 and primary-image accessibility labels directly from the canonical catalogue name on every build, even when the embedded product name is already current;
- refreshes the embedded `vehicles` array and visible Compatible Vehicles summary from the canonical catalogue fitment;
- updates the English, Hindi and Bengali static SBAM 495 pages in the branch so the H1, image alt/aria-label, visible vehicle row, embedded vehicle array and Product JSON-LD all match the verified catalogue record;
- adds regression tests for stale H1/image alt, English and Bengali vehicle labels, and the no-fitment fallback.

The three branch HTML files were read back and checked: all show the 10-inch product name and Ashok Leyland U-Truck fitment; no stale 14-inch or Tata LPT value remains in the inspected fields. The latest SEO draft-validation job passed all 16 Product SEO tests, including the Bengali vehicle-label test, and `git diff --check` passed.

**Release boundary:** These corrections are staged in PR #291 only. They are not deployed to production. The Catalogue PR Release Gate and Lighthouse remain skipped because the PR is Draft; re-crawl the deployed English, Bengali and Hindi pages after the consolidated release before marking this item production-verified.

### Bosch F002-H27-738-4AR canonical route check

The live legacy English URL `/en/products/f002-h27-738-4ar-diesel-filter-kit` returns HTTP 200 and declares the current catalogue URL `/en/products/f002-h27-738-4ar-0-5-litre-diesel-filter-kit-cloth-coil` as canonical. That canonical target also returns HTTP 200, self-canonicalizes and is present in the product sitemap. The shorter intermediate slug `/en/products/f002-h27-738-4ar-0-5-litre-diesel-filter-kit` returns 404/noindex and is not in the sitemap; it is not the declared canonical and is not a valid route target.

**Decision:** No current canonical/sitemap defect was found for this Bosch SKU. Preserve the canonical catalogue slug ending in `-cloth-coil`.

### Remaining limits

- Production hreflang values in the sampled pages are currently `en`, `bn`, `hi` and `x-default`. The India-targeted `en-IN`, `bn-IN`, `hi-IN` values exist only in the PR #291 candidate until its release.
- This crawl does not provide Google URL Inspection verdicts or Google-selected canonicals, Search Console query-to-page rows, or GA4 lead/order reconciliation. A third-party backlink baseline and origin-level PHONE CrUX field data were added on 13 December 2026; desktop CrUX and page-template coverage remain unavailable.
- Tata LPT (262 rendered cards) and Tata Ace (74 rendered cards) still require reconciliation against the earlier crawler-map snippets (330 and 80 respectively).
- Bengali and Hindi Suspension & Steering pages remain unverified because PII-redacted extraction exceeded the crawler size limit.


## 10. Third-party organic visibility and competitor baseline — 13 December 2026

**Provider:** DataForSEO, Google India database, English language. These are third-party estimates, not Search Console observations, actual sessions or orders.

### Domain visibility

| Metric | Provider result |
|---|---:|
| Tracked organic keywords | 9 |
| Estimated traffic value (ETV) | 16.65 (provider estimate) |
| Keywords in positions 1–10 | 0 |
| Keywords in positions 11–20 | 1 |
| Keywords in positions 21–30 | 1 |
| Keywords in positions 31–50 | 3 |
| Keywords in positions 51–100 | 4 |
| Tracked paid keywords | 0 |

The nine tracked keywords were:

| Keyword | Search-volume estimate | Position | Ranking URL |
|---|---:|---:|---|
| Knorr-Bremse | 9,900 | 93 | Bengali Knorr-Bremse brand page |
| Tata Genuine Parts | 6,600 | 66 | English Tata Genuine Parts brand page |
| Texspin bearing | 2,900 | 27 | English Texspin brand page |
| Texspin bearings ltd | 2,900 | 45 | English Texspin brand page |
| Texspin | 1,600 | 34 | English Texspin brand page |
| TVS Girling | 1,600 | 18 | English TVS Girling brand page |
| Danblock brakes | 1,000 | 70 | English Brakes category |
| Jai Automotive Components Limited | 1,000 | 81 | English JAI brand page |
| Clutch assembly price | 880 | 40 | English Clutch Parts category |

**Interpretation:** TVS Girling is the clearest tracked ranking opportunity in positions 11–20. Texspin bearing is the next practical target at position 27. Tata Genuine Parts has a larger search-volume estimate but is much further back at position 66. The provider found only nine tracked keywords, so this is a limited market-index sample, not a complete keyword inventory. The apparent difference from Search Console's property-level average position of 8.81 is not a contradiction that can be resolved by averaging: the sources, keyword coverage and calculation methods differ. Continue to use GSC as the first-party performance source.

### Search competitors and benchmark domains

The DataForSEO competitor endpoint returned 198 domains with Google India keyword overlap. Several are broad marketplaces/directories rather than direct product-page competitors. The following are useful scale benchmarks only:

| Domain | Shared keywords | Tracked organic keywords on domain | Organic ETV estimate |
|---|---:|---:|---:|
| Boodmo | 7 | 20,504 | 289,190 |
| Moglix | 5 | 131,313 | 868,399 |
| IndiaMART | 4 | 1,132,123 | 15,160,019 |
| PartsBigBoss | 2 | 4,556 | 15,957 |

ETV is a provider-estimated traffic-value metric, not verified traffic or revenue. These figures do not replace the strategy's qualitative competitor shortlist (PartsDeal, Trendy Automobile Components and CV Spares); do not rename them as the definitive top three direct competitors without a separate intent and product-range comparison.

## 11. Referring-domain baseline and link verification — 13 December 2026

**Provider:** DataForSEO live backlinks endpoints, supplemented by live page fetches.

| Metric | DataForSEO result |
|---|---:|
| Backlinks in summary | 10 |
| Referring domains | 1 |
| Referring pages | 5 |
| Referring pages marked nofollow | 5 |
| Referring-domain spam score | 5 |
| First seen | 21 September 2026 |

The only returned referring domain was `agenttru.st`. Its five listed rows were all nofollow, rank 0, and pointed to Souviks' `/.well-known/agent-card.json` at the root or malformed host variants (`ww`, `wwww`, `qqq`, `wwe`). The listed last-seen dates were the same as their September first-seen dates.

A current fetch on 13 December returned HTTP 404 for the three sampled source pages (`/agent/souviks.co.in`, `/agent/ww.souviks.co.in` and `/agent/wwww.souviks.co.in`). Both the root and www `/.well-known/agent-card.json` targets also returned HTTP 404. These are not usable editorial links or evidence of meaningful authority. Do not submit a disavow file on this evidence alone; there is no verified manipulative followed link here to disavow.

**Working assessment:** one provider-detected referring domain, zero verified valuable editorial referring domains in this sample. Recheck the link index periodically and prioritise earning relevant followed links from suppliers, trade bodies, workshops, fleets and technical institutes. The archived 16 November GSC Links exports still contain headers only; that historical export is not evidence of zero links.

### Moz data-quality note

Moz's domain-metrics endpoint returned a nominal Domain Authority/Page Authority of 1, but also returned HTTP code 0, no crawl date, no title and zero link counts. Treat this as an unpopulated provider record, not a reliable authority score. No Moz-based DA claim is made in this register.

## 12. Chrome UX Report field Core Web Vitals — 13 December 2026

**Source:** Chrome UX Report (CrUX), Google, CC BY 4.0. **Collection period:** 14 November–11 December 2026 (trailing 28 days). This is field data from real Chrome users, distinct from the synthetic CDP/Lighthouse baseline.

The origin-level record contained phone traffic only (100% PHONE). The desktop-specific CrUX request returned no data, indicating insufficient data for that form factor.

| PHONE metric | p75 | Rating |
|---|---:|---|
| Largest Contentful Paint | 2,049 ms | Good |
| Interaction to Next Paint | 128 ms | Good |
| Cumulative Layout Shift | 0.00 | Good |
| First Contentful Paint | 1,870 ms | Needs improvement |
| Time to First Byte | 1,185 ms | Needs improvement |

The origin-level Core Web Vitals assessment passes because LCP, INP and CLS are all good at p75. However, FCP and TTFB remain above their good thresholds. Images accounted for 75.21% of LCP resource types in the returned distribution; the p75 LCP image resource load duration was 533 ms and element render delay was 288 ms.

**Weekly history:** The CrUX History API returned 12 overlapping weekly 28-day windows from 23 August–5 December 2026 (phone only). The first eight windows had no complete Core Web Vitals pass data; from the window ending 14 November onward, all assessed LCP/INP/CLS records pass. p75 LCP changed from 2,144 ms (10 October) to 2,582 ms (24 October, needs improvement), then recovered to 2,003 ms (5 December, good). p75 FCP fell from 2,423 ms (7 November) to 1,861 ms (5 December) but remained just above the 1,800 ms good threshold. p75 TTFB peaked at 1,659 ms (7 November) and improved to 1,181 ms (5 December), still above the 800 ms good threshold. p75 INP was 116 ms on 14 November and 127 ms on 5 December (good); CLS remained 0 from the window ending 10 October onward.

**Page-level coverage check:** CrUX URL-level PHONE lookups for homepage, product listing, Filters, TVS Girling, Tata LPT and a Tata Genuine Parts clutch PDP all returned no data on 13 December. This means there is not enough independently available CrUX traffic to report page-template metrics; the origin-level phone result remains the only field CWV measurement.

**Action:** retain the mobile template work already recorded, investigate origin response latency/TTFB and FCP, and recheck CrUX after release. Do not claim desktop field CWV or page-level template coverage from this origin-only, phone-only result.
## 13. Strategy competitor domain baseline — 13 December 2026

**Source:** DataForSEO Live Backlinks summary and DataForSEO Labs Google India / English Domain Rank Overview. The Souviks values are from the same provider/database and collection date. These are third-party index measurements, not Search Console outcomes, direct traffic, conversions, or a statement of causal ranking factors.

| Domain | Backlinks | Referring domains | Backlink spam score | India/English keywords | ETV estimate | Top-10 keyword count |
|---|---:|---:|---:|---:|---:|---:|
| souviks.co.in | 10 | 1 | 5 | 9 | 16.65 | 0 |
| partsdeal.com | 89 | 70 | 47 | 44 | 279.76 | 0 |
| trucksparepart.in | 2,494 | 235 | 18 | 202 | 849.78 | 26 |
| cvspares.in | No backlink-summary record | No backlink-summary record | — | 2 | 1.73 | 1 |

DataForSEO also returned a target-level spam score of 0 for PartsDeal and Trendy. Do not interpret the backlink spam score as a Google penalty or as an instruction to disavow. Trendy had 2,223 provider-detected broken backlinks and 30 broken pages; those counts require link-level quality review before considering reclamation.

**Interpretation:** Trendy currently has the largest measurable authority and keyword footprint among the strategy's three named competitors in this index; PartsDeal has a smaller but material link footprint; CV Spares is poorly represented in this index, which does not prove a lack of backlinks. Souviks' detected footprint is much smaller than Trendy's and PartsDeal's. This comparison supports building relevant authority and stronger category/brand/product intent coverage, but does not establish that backlink volume is the cause of any ranking gap.

**Limitations:** DataForSEO's keyword index is a sample of tracked India/English terms. Its ETV is an estimate, not actual traffic, and the keyword index can change. Search Console remains the source for Souviks' actual organic clicks/impressions. Competitor Search Console data is not available; no direct-traffic or conversion comparisons are made.
## 14. Product identifier semantics and schema audit — 13 December 2026

The catalogue contains 2,083 records; 141 have both `part_number` and `manufacturer_part_number` populated with different values, across 18 brands. This divergence is a review signal, not proof that every alternate value is an OEM reference. The current rendered product UI distinguishes **Part Number** from **OEM / Manufacturer Reference**.

Source-backed checks on Fleetguard LF9028 and WABCO DDU Repair Kit confirm that the branded product number should populate Schema.org `Product.mpn`, while the OEM/vehicle reference remains an additional identifier and visible reference. PR #291 corrects the helper, generator, SEO-contract checker and structured-data validator to use `part_number` first and retains all reference arrays. Targeted regressions verify the OEM values remain visible.

Do not bulk-relabel the remaining 139 divergent records. Reconcile each brand/supplier family against its official catalogue or invoice source before changing the source field or public label. The full catalogue audit remains open.


## 15. Search Console Links export review — 15 December 2026

An owner-uploaded `Latest links` CSV returned four linking-page rows across three distinct hostnames. Two rows are on `fix-price-history-and-monito.souviks-website.pages.dev` (Cloudflare Pages preview naming), crawled 25 November; the other rows are on `sunaam.io` (21 November) and `www.facebook.com` (17 November).

This is a populated first-party Search Console sample, unlike the archived 16 November exports that contained headers only. It is not a complete referring-domain inventory: the CSV contains only linking page and last-crawled date, with no target URL, anchor, link attribute or link count. Do not count the preview hostname as independent editorial authority or infer dofollow/nofollow status.

**Technical follow-up:** verify the preview hostname's ownership, response headers, robots and access controls. If it is a Souviks preview deployment, prevent preview copies from competing with production (for example, access restriction or environment-specific noindex) while preserving production crawlability. The CSV's last-crawled dates prove source-page crawl activity only, not indexation or link equity.

Full row-by-row classification and limitations: [GSC Links review — 15 December 2026](gsc-links-review-2026-12-15.md). Complete backlink baseline remains open.


## 16. Production lead and checkout completion failures — 15 December 2026

**Status: P0 / BLOCKED.** Owner-confirmed attempts to submit Request-a-Part and place an order did not produce a success confirmation. The measurement layer cannot be accepted as conversion-ready.

### Request-a-Part

The current bundle initialized EmailJS before registering the form submit handler and outside the handler's try/catch. A failed CDN load or initialization could abort bundle setup and prevent the form from binding. PR #291 now initializes EmailJS lazily inside the submit path after the listener is registered and converts an unavailable client into a visible error. The three localized Request-a-Part pages use the refreshed bundle hash. This fix has not been deployed; the exact production JavaScript exception/CDN result remains unobserved.

### Checkout

Four distinct production POSTs to the active Supabase `cashfree-create-order` function returned HTTP 503 with `EDGE_FUNCTION_ERROR` in two time clusters during the owner's two checkout attempts; their CORS preflights returned HTTP 200. Tag Assistant recorded `begin_checkout` twice, so the two-to-four request/event mismatch remains unexplained. A read-only query found no `public.orders` rows created in the corresponding time window, and there was no downstream payment hand-off or paid conversion. Supabase invocation logs do not retain bodies. The deployed `errorPayload()` omits known `CheckoutError` codes and logs only generic text for unexpected errors, so the exact 503 branch is unknown. PR #291 adds safe code/status/execution-ID logging for the next controlled test.

A source comparison confirms deployment drift:
- Repository `main` / PR source uses product-only checkout with `shippingPaise = 0`; delivery freight is to be quoted separately after packing.
- Active Supabase `cashfree-create-order` v29 still contains the legacy Delhivery freight-calculation path in order creation.
- The repository-documented `freight-quote` Edge Function is absent from the active Supabase function list.

Do not treat Delhivery credentials as the proven cause of the two 503s; checkout flags and Cashfree/backend configuration are also possible earlier failure points. Do not enable live payments or deploy the create-order function in isolation. First reconcile the migration/function inventory and runtime configuration, then deploy the goods-only create-order and freight-quote workflow together behind the existing live-payment gate.

### Acceptance criteria

1. Request-a-Part: submit listener binds even when the EmailJS CDN is unavailable; the page displays a readable error; a successful EmailJS response produces the lead event once.
2. Checkout: the deployed Edge Function source matches the repository, the freight-quote function and required migrations are active, and a controlled sandbox delivery/pickup test produces a valid payment session.
3. Analytics: `generate_lead` is counted only after EmailJS acceptance; `purchase` only after server-confirmed paid status. No form-interaction or checkout-attempt event is reclassified as a completed conversion.

No production deployment, live payment activation or paid transaction was performed in this review.


### RFP root-cause refinement — EmailJS initialization ordering

The page loads `@emailjs/browser@4`. Its current documented initializer uses an options object with `publicKey`, while the v4.0.0 release notes explicitly retain compatibility with the previous string argument (though they mark it outdated). The string signature alone is therefore not evidence that the form failed. <https://www.emailjs.com/docs/sdk/init/> <https://github.com/emailjs-com/emailjs-sdk/releases>

The stronger source-level defect is that the old bundle called `emailjs.init(...)` unguarded before registering the submit listener. If the CDN global was unavailable, that call could throw before the form became interactive. No browser exception or network result was captured, so this remains a plausible failure mechanism rather than a proven production exception. PR #291 now registers the listener first, then checks and initializes the SDK using the documented options object inside the submit try/catch. The user will see a visible error if the SDK is unavailable; success still requires a deployed EmailJS acceptance test.


## 17. Checkout backend reconciliation and payment guard — 16 December 2026

The previously missing two-stage delivery migration has now been applied to production as migration version `20261216053438`, name `two_stage_delivery_freight`. The migration created the private `freight_quotes` table, added goods/freight payment timestamps and amount fields to orders, and expanded allowed order states. Post-deployment schema inspection confirms RLS is enabled and neither anon nor authenticated roles can directly select freight quotes.

The following Edge Functions are now deployed and their source snapshots match the PR repository byte-for-byte: `cashfree-create-order` v30, `freight-quote` v1, `cashfree-verify-order` v25, `cashfree-webhook` v25 and `gst-invoice` v2. The updated webhook supports freight reconciliation; the create-order function no longer calls Delhivery to price freight during the goods payment stage.

A no-order preflight against production returned `live_checkout_not_approved` after configuration and checkout-policy checks passed. This confirms the production mode/credentials and checkout policy are readable, while the live-payment approval flag remains closed. The preflight intentionally used an empty cart and created no order. It is not a sandbox transaction; no live payment was activated or attempted.

**Remaining:** a sandbox-configured end-to-end order/payment test, staff-authenticated freight quote creation, freight payment reconciliation, and final GST invoice issuance. Do not enable production payments until the required operational, webhook and tax approvals are complete.


## 17. Backlink and external citation recheck — 20 December 2026

The 13 December DataForSEO observation in Section 11 remains a **historical partial index sample**, not a current live authority baseline. It found one referring domain (`agenttru.st`) and five nofollow link rows pointing to root/variant agent-card URLs; the sampled source pages and target cards returned 404 on 13 December. No disavow action is justified by those records.

A current 20 December Ahrefs free Domain Rating lookup returned DR 0 for both `souviks.co.in` and `www.souviks.co.in`. The connected Site Explorer referring-domain and project endpoints returned `Insufficient plan`; the DR value is not a referring-domain count and does not establish that the site has no links.

The 15 December Search Console `Latest links` sample is populated with four rows across three hostnames. Two rows are on the same Souviks-labelled Cloudflare Pages preview host; the other source pages are on Sunaam and Facebook. Destination URL, anchor and link attribute are absent. The 16 November exports remain header-only.

The current AgentTru.st directory page now advertises an A2A agent card on `wwe.souviks.co.in`, but the current host/card could not be retrieved in this review and the directory states that it verified hostname control, not operator identity. Treat it as an unresolved technical discovery reference, not a verified editorial backlink.

Public citation QA also found:
- BharatiBiz displays phone, email and hours that differ from the current Souviks Contact page and does not list a website URL.
- Justdial's Asansol Wheel Spare Parts result associates Souviks with a Rear Hatchback Hinge Kit for hatchback vehicles. Verify the owned business listing and correct any unrelated product/category associations before relying on it as a citation.

**Decision:** The full refdomain baseline remains open. Obtain GSC Top linking sites and Top linked pages, verify Cloudflare preview controls, and acquire an entitled current third-party refdomain export before reporting a domain count or link-growth trend. Full evidence, public-source links and corrective actions are consolidated in [Backlink and external citation baseline — 20 December 2026](backlink-baseline-2026-12-20.md).
