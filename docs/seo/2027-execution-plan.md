# Souviks SEO Growth Programme — Execution Control

**Strategy source:** Souviks Consolidated SEO Growth Strategy, prepared 12 December 2026
**Strategy window:** January–June 2027
**Working branch:** `seo/priority-category-titles-2026-12-12`
**Pull request:** #291 — Draft; consolidated merge only

This file converts the strategy into a controlled delivery backlog. It is not a substitute for the source PDF, and it does not mark recommendations complete merely because relevant code already exists. Existing foundations are recorded separately from validation still required.


## Draft PR implementation snapshot — 12 December 2026

| Workstream | Work now staged in PR #291 | Still open |
|---|---|---|
| Measurement | Archived GSC baselines reconciled; authenticated live page-filtered and device-filtered GSC query samples, initial GA4 baseline and 80-resource public crawl recorded on 14 December. | Reconcile full device metrics (most page/device rows unclassified), URL Inspection/index coverage, GA4 lead/order event validation and first-party reconciliation, CrUX/CWV and a complete backlink baseline. |
| Category landing pages | Five approved English category title overrides and query-informed Filters/Suspension & Steering hero/snippet copy plus a clearer Tata Genuine Parts title are generated and verified in the branch preview. | Complete fitment/content approval, visual mobile QA and post-release CTR measurement. |
| Product snippets | Product query mapping for 16 high-impression PDPs added; exact word-boundary title truncation fix and regressions staged; priority PDP generated-output audit extended to Crown Wheel & Pinion and Tata water pump. | Verify the latest generated PDP titles in preview/CI; reconcile duplicate part identities, then audit price, stock, image, schema and feed eligibility. |
| Part identification | Acceptance specification and exact-reference regression contract added to the draft gate. | Live behaviour/zero-result measurement and decision whether a guided finder is needed. |
| Knowledge Centre | Four business-owner-approved guides (approval reconfirmed 26 December 2026) use publicly accessible manufacturer sources; Souvik Sadhu, Procurement Head, is assigned as the named internal source/procurement reviewer. | Complete his claim-by-claim source review, verify exact applications where stated, obtain rights for any third-party assets, and finish publication QA. |
| Authority | Source-checked prospect register and approved first no-cost outreach pass completed: 11 organisations, 12 enquiry topics and 13 outgoing messages; the Workstream C editorial article is owner-approved (26 December). | Handle replies, complete DSIA/ITI contact verification, source review and byline confirmation, confirm written no-fee publisher terms before submitting, and obtain the full GSC Links and current third-party referring-domain inventories before setting a link target. |
| Technical SEO | Repository audit register created; production robots.txt and five sitemap groups fetched on 12 December; staged hreflang synchronizer and contracts added. | Google URL Inspection, index coverage, reciprocal hreflang generated-output verification, mobile field CWV and full release validation. |

**Workstream C status — 26 December 2026:** The source-checked prospect register is maintained in `docs/seo/authority-outreach-register-2026-12-26.md`, with the prospect strategy and safeguards in `docs/seo/authority-outreach-pack.md`. The first owner-approved no-cost outreach pass now covers 11 distinct organisations across 12 enquiry topics and 13 outgoing email messages. This includes Bengal Chamber MSME Directory and a separate Bengal Chamber Expert Committee/industry-engagement enquiry, DCCI, three trade publications, ZF Aftermarket East, Fleetguard, Knorr-Bremse, SKF, Government ITI Durgapur and Bosch Mobility Aftermarket India. The inbox reconciliation on 26 December found no substantive prospect reply; the only inbound outreach event was the Knorr-Bremse Pune 550 5.4.1 delivery rejection, after which the official general-contact route was used for a reroute. No recipient has yet confirmed a partnership, editorial acceptance, directory listing or no-cost collaboration.

The seven-detail commercial-vehicle parts-enquiry editorial at `docs/seo/content-drafts/commercial-vehicle-parts-enquiry-editorial.md` (approximately 1,232 article-body words, suitable for the published 800–1,500-word Coach Builders India range) is approved by the business owner as of 26 December 2026. It remains on submission hold pending Souvik Sadhu's source/terminology review, final byline/company-attribution confirmation and written confirmation of unpaid publisher terms. No full article has been submitted or published. DSIA remains phone-verification first because its public officer phone/email fields appear to be placeholders. The PBSSD IMC address for Government ITI Durgapur has been emailed; the separate West Bengal government institute directory lists `itidgp@rediffmail.com` and +91-343-255-7371, which still require direct department/recipient confirmation. Bosch was contacted at `Mailbox.service2@in.bosch.com`, the address published in the official Bosch Mobility Aftermarket India imprint.

No listing has been edited, no membership or event application has been submitted, no paid placement or cash commitment has been made, and no third-party identity or creative asset has been used. BharatiBiz correction remains gated on successful production release/verification of the canonical Souviks business hours and confirmation of owner control of the listing. Justdial, Sunaam and Facebook corrections require first-party account access and source-level verification. The referring-domain target remains provisional until a complete GSC Links export and usable third-party backlink inventory exist; connected Ahrefs history endpoints remain plan-restricted and no upgrade is approved. Cash budget remains ₹0. Workstream C is complete through the initial research and authorised no-cost dispatch stage, but not closed as an outcome workstream until replies, reviews, permissions and owner-controlled listing actions are resolved.
## Operating principles

1. Improve the catalogue and pages with demonstrated demand before creating new landing pages.
2. Approve a keyword-to-URL map before publishing content or creating an indexable route.
3. Use only verified catalogue/manufacturer evidence for product identity, fitment, OEM equivalence, specifications, stock and availability.
4. No URL, routing, robots, canonical or hreflang changes without evidence, regression tests and production validation.
5. Technical content must have traceable sources and a named subject-matter reviewer. Brake and steering material must not present general information as a substitute for qualified inspection.
6. Do not buy ranking links, use PBNs, automate bulk links, condition partner work on followed links, or publish unsupported authorisation/endorsement claims.
7. Review actual enquiries and orders alongside search traffic; clicks alone are not the business outcome.

## Evidence baseline and limitations

### Search Console baseline recorded in the strategy
- Reporting window: 11 September–10 December 2026 (91 days).
- Clicks: 1,050.
- Impressions: 43,322.
- Weighted CTR: 2.42%.
- Impression-weighted average position: 8.34.
- Latest 30-day clicks: 665; first 30-day clicks: 110.
- Latest 30-day impressions: 28,469; first 30-day impressions: 5,100.

These are historical baseline values, not live performance. The underlying Queries and Pages exports are capped and incomplete; query totals must not be treated as the complete search-demand inventory, and separate Query/Page tables do not prove exclusive query-to-URL attribution.

### Baselines still required
- Authenticated, page-filtered Search Console query exports and page-level performance for all seven priority URLs are now recorded in `docs/seo/gsc-live-page-query-baseline-2026-12-14.md`. Fresh URL Inspection samples for indexation, fetch state and Google-selected canonicals are still required.
- Live GA4 organic-session and available event baseline captured on 14 December; submitted-lead/purchase key-event reporting and sales reconciliation remain open.
- Fresh mobile CrUX and repeatable Lighthouse/Web Vitals baseline by page template.
- Current referring-domain baseline from Search Console Links and one third-party backlink index.
- Merchant Center diagnostics and free-listing eligibility for products that satisfy its requirements.

The initial audit lacked a connected Search Console reporting permission. The owner authenticated the GSC property on 14 December and the page-filtered query snapshot is now recorded; historical workbook exports remain separately dated and are not treated as live account evidence.

## Performance measurement update — 12 December 2026

- [x] Retrieved the latest successful Production Performance Monitor job from 12 December: homepage median LCP 1.56s, product listing 1.66s, product detail 1.52s in three CDP 3G/4× CPU browser runs; each below 4.0s.
- [x] Added a detailed baseline record at docs/seo/production-performance-baseline-2026-12-12.md.
- [x] Extended the scheduled production monitor and hard gate to cover Filters, Suspension & Steering, TVS Girling, Tata Genuine Parts, Tata Signa, Tata LPT and Tata Ace; added route/element classification tests.
- [ ] Expanded production monitor will execute after release. Fresh CrUX field LCP/INP/CLS data remains required; synthetic LCP is not field CWV.

## Product-reference audit additions — 12 December 2026

- [x] Checked mapped PDP identity/MPN against generated Product JSON-LD and visible title/description for FF5551, WABCO DDU, Tata DEF, Tata 2518 water pump, Fenner 4PK-986SPV, LF9028 and Tata 278618999994.
- [x] Narrowed the Fenner 4PK-986SPV fitment wording to the recorded Bolero PIK UP and Bolero Maxx PIK UP applications.
- [x] Resolved the LF0902800/LF9028 field semantics on 16 December: Fleetguard LF9028 remains the branded Part Number and Product.mpn; Tata/Tata Hispano 252718130145 remains a separate OEM / Manufacturer Reference. The public PDP already renders both correctly. Bosch's 2023 filter chart and a procurement specification corroborate this relationship. A regression now protects the distinct visible label.
- [x] Confirmed the Texspin 5 kg product families with the user: SVKS000556 is Superior Grease and SVKS000770 is Premium Grease. These are distinct products, not duplicate stock identities. The repeated TXL3-5SG+ catalogue reference is a reference collision; historical Narayan Motors/Texspin dockets distinguish TXL1-…IP+ Premium from TXL3-…SG+ Superior. Current pack-label/invoice proof is still required before correcting the Premium 5 kg reference. SKU SVKS000769 has a separate 10 kg Premium/TXL1-name versus TXL3-reference mismatch. Details are in [Texspin grease product-family and reference-collision audit](texspin-grease-identity-audit-2026-12-21.md).

## Competitor and landing-page response registers

- Competitor observations and the response backlog are recorded in docs/seo/competitor-response-register.md. The three competitors from the PDF remain a qualitative set; no market-share, backlink or ranking-cause claim is inferred.
- Seven page-specific briefs based on the Search Console workbook and current catalogue relationships are recorded in docs/seo/priority-landing-page-briefs.md.
- The 60 keyword targets are mapped in docs/seo/2027-keyword-to-url-map.md; proposed knowledge routes remain unapproved until the content and URL assignment is reviewed.
- Existing homepage Organization/LocalBusiness markup is present in index.html. Name, address, contacts, hours, service area and profile consistency still require business-owner/Google Business Profile verification before local citation expansion.

## Live technical validation — 12 December 2026

- [x] Fetched the published robots.txt in HTML mode. The wildcard is valid `User-agent: *`; a text-only extraction escape was not a served backslash. Cloudflare's content signals and named crawler restrictions are intact; no robots change is indicated.
- [x] Fetched the sitemap index and all five child groups successfully: pages 39, products 6,204, brands 186, categories 39, vehicles 66 URLs. Product count here means sitemap URLs, not unique catalogue products.
- [x] Rechecked the Bengali Filters and Tata Signa pages with a cache-bypassed production fetch. Their current product counts (113 and 96) match the repository; the earlier 80/106 extraction was stale.
- [ ] Fresh Google Search Console URL Inspection and CWV field-data access remain unavailable. Do not use the historical workbook as current performance data.

## Additional implementation staged — 12 December 2026

- [x] Improve entity page discovery: quick navigation above category/brand/vehicle product galleries now links to the largest real catalogue groups and shows current group counts.
- [x] Correct category and brand page content order: actual product galleries come before supporting context cards and FAQs; vehicle pages retain product-first ordering and gain the same quick navigation.
- [x] Add localized, bounded and idempotent navigation regression tests.
- [x] Align staged hreflang codes with the PDF's India-targeted `en-IN`, `bn-IN`, `hi-IN` values while preserving existing URLs and `x-default`. The shared synchronizer is wired into both candidate build and publication workflow paths; final generated candidate reciprocity check remains pending.
- [x] Draft validation passed on commit `91bb2c953190aacfb53f5836bc6711c9f9bf6473`: category title tests, entity navigation tests, hreflang synchronizer tests, LocalBusiness NAP, product SEO snippets, product title truncation, part identification, analytics privacy, lead attribution, contact intent, ecommerce analytics, whitespace check.
- [x] Final Regression Matrix passed on the same candidate; Business/Accessibility contract passed on the immediately preceding validation candidate.
- [ ] Full Catalogue PR Release Gate and Lighthouse A/B remain deliberately deferred while PR #291 is Draft.

## Additional content assets staged — 12 December 2026

- [x] Draft the Commercial Vehicle Parts Identification Centre for internal review; it reuses existing catalogue search and Request a Part rather than creating a second search index.
- [x] Draft the Vehicle Fitment Reference Centre as an index into existing vehicle/product pages; it explicitly avoids unsupported variant-wide fitment claims and new duplicate routes.
- [x] Add docs/seo/fitment-evidence-template.md so product-to-vehicle claims can be tied to a source, exact variant, limitations, reviewer and public-disclosure approval.
- [ ] Both Centre drafts remain internal pending source/claim review by Souvik Sadhu, asset permissions and publication QA. The keyword-to-URL strategy and public use of verified part numbers were approved on 25 December 2026.

## P0 evidence audit from the archive — 13 December 2026

### Search Console performance export
- [x] Reconciled the six-month Search Console workbook (Web; 13 June–10 December 2026), the separate 91-day report (11 September–10 December 2026), and the 13 December 2026 aggregate export. The latest workbook filter is Last 12 months, but its daily Chart contains 182 dates only (13 June–11 December); latest totals are 1,208 clicks / 51,392 impressions / 2.35% CTR / position 8.81. It adds only 11 December (24 clicks / 1,195 impressions) to the earlier six-month series. The 91-day baseline remains 1,050 / 43,322 / 2.42% / 8.34. Updated priority-page, device, country, search-appearance and visible-query evidence is in docs/seo/search-console-priority-page-baseline-2026-12-12.md.
- [x] Exported Queries with an individual page filter for each of the seven priority URLs (Web search; 14 November–13 December 2026) and page-level metrics for 15 September–13 December plus the same recent 30-day window. Exact query/page relationships and anonymised-query limitations are documented in `docs/seo/gsc-live-page-query-baseline-2026-12-14.md`.
- [x] Retrieve device-filtered query lists (MOBILE and DESKTOP) for all seven priority URLs on 14 November–13 December; device-specific intent examples are added to `gsc-live-page-query-baseline-2026-12-14.md`.
- [ ] Reconcile full page-level mobile/desktop totals: the connector's `(unknown),(unknown)` row accounts for most page impressions/clicks, so the explicit device rows are only a partial subset. Do not publish a mobile-vs-desktop CTR or share comparison from these incomplete rows.
- [ ] Run representative URL Inspection checks for product, category, brand and vehicle URLs; page-filtered performance queries do not confirm index verdicts or Google's selected canonical.
- [x] Record export limitations: the 13 December visible top-1,000 query rows total 74 clicks / 5,862 impressions, substantially below property totals; the visible Pages rows sum to 1,251 clicks / 48,043 impressions and are not additive to Chart totals. Use daily Chart totals for property-level reporting and individual Pages rows for page ranking.

### Historical index coverage / canonical evidence
- [x] Re-read the archived 23–24 November coverage classifications. The 306 discovered-not-indexed set contains 298 products, 4 brands and 4 static pages; all are marked with a 1970-01-01 no-crawl sentinel, not an actual crawl date.
- [x] Re-read the archived 351 Google-selected-canonical-difference set. It contains 324 product, 16 brand, 8 vehicle, 1 category and 2 other URLs; 268 are `.html` aliases and 83 are clean extensionless URLs. The classification file records 249 existing clean-route redirects, 79 clean URLs requiring Google-selected-canonical comparison, 22 routes that were awaiting PR #268 at export time, and 1 existing Pages redirect. PR #268 merged on 24 November; its middleware normalization and representative production smoke checks passed. Those 22 are code-level remediated, while Google's current canonical selection remains unverified.
- [ ] Run fresh URL Inspection on representative product, category, brand and vehicle pages. The archived coverage exports are historical and do not provide current indexing verdicts, fetch state, last crawl or Google-selected canonical.

### GA4, backlinks and field performance — updated 14 December 2026
- [x] Captured an initial live GA4 baseline through the authenticated read-only Supermetrics connector for 11 September–10 December 2026, filtered to `www.souviks.co.in`. The richer of two identically named Souviks properties returned 1,050 Organic Search sessions and 607 engaged sessions (57.81% engagement rate); it also returned product, search, cart and contact-intent event counts. Full evidence: [ga4-live-measurement-baseline-2026-12-14.md](ga4-live-measurement-baseline-2026-12-14.md).
- [x] Confirmed the production GA4 property and web stream by matching `G-FDLYP5QB8V` in repository `main` and live production `site-core.js` to property `556058033`, stream `15850488562`. Do not combine the second property `545011344` / `G-1JKLCL794E`; retain the exact production hostname filter.
- [ ] DebugView/Realtime and first-party lead/order reconciliation remain open. The live event report did not return `request_part_start`, `request_part_submit`, `generate_lead` or `purchase`; configured lead/purchase key-event and ecommerce purchase queries returned no rows. Do not report zero business enquiries or orders from this observation.
- [ ] Backlinks: the 15 December GSC `Latest links` export contains four source-page rows across three hostnames (two Cloudflare preview rows, one Sunaam directory row and one Facebook profile row); the two 16 November exports are header-only. The 13 December DataForSEO sample found one nofollow referring domain with five stale 404 source/target rows, while Ahrefs referring-domain data remains plan-restricted. No complete current baseline is established. Obtain GSC Top linking sites/Top linked pages and one usable current third-party referring-domain dataset. See `docs/seo/backlink-baseline-2026-12-20.md`.
- [ ] Core Web Vitals: the 12 December synthetic CDP LCP baseline is already recorded, but it is not CrUX field data. Fresh mobile and desktop field LCP/INP/CLS remains open.

## Live public crawl and PR preview verification — 14 December 2026

- [x] Completed a focused Firecrawl crawl of 80 resources: 74 HTML pages and the sitemap index plus five sitemap groups; all returned HTTP 200. The 74-page HTML sample had titles, descriptions and H1s, with no duplicate titles/descriptions in that sample.
- [x] Checked production raw HTML on representative category/product pages: self-referencing canonicals and reciprocal `en`, `bn`, `hi`, `x-default` links are present. PR preview retains production canonical and language-alternate URLs. This does not prove Google's selected canonical or inspect all generated URLs.
- [x] Verified all five staged category title outputs in the PR preview: Filters, Brakes, Bearings, Clutch Parts and Suspension & Steering. Production still serves the prior short titles while PR 291 is Draft.
- [x] Rechecked two high-intent Tata Ace clutch product snippets. The PR preview improves the clipped title for reference 885425102829; its meta description still omits the final “Bush” qualifier. Reference 885425092829 remains in the generated-output verification set.
- [x] Identified a metadata-label ambiguity for KFL KF3738/KF3748: the product record intentionally distinguishes catalogue and manufacturer references, but the description labels the latter simply “Part No.”. Preserve both source values and resolve the metadata label; do not overwrite product data.
- [x] Live page-filtered GSC query evidence for all seven priority URLs has been captured; see `gsc-live-page-query-baseline-2026-12-14.md`.
- [ ] Live GSC URL Inspection, Google-selected canonical and current index verdicts remain open. The public crawl and performance query export are not substitutes.
- [ ] Fresh CrUX and mobile/desktop field LCP/INP/CLS remain open; Firecrawl did not measure Core Web Vitals.
- [x] Full crawl details: [live-site-crawl-audit-2026-12-14.md](live-site-crawl-audit-2026-12-14.md).

## Analytics privacy remediation — 14 December 2026

A live GA4 page-path breakdown showed that the product-detail enquiry form was using native GET submission and placing customer-entered fields in the URL. This is a P0 privacy defect, not a routine analytics-tagging improvement.

- [x] Implement draft-side PDP form interception; hand off user fields through ten-minute same-tab session storage to the existing Request-a-Part workflow.
- [x] Restrict GA4 page-location/referrer query parameters to a validated campaign/ad allowlist; strip filter, search, form and unknown parameters.
- [x] Extend the analytics privacy regression to simulate PDP submission and check that customer fields do not enter the destination URL or GA4 payload.
- [x] Confirm the analytics privacy, lead attribution, contact-intent and ecommerce contracts plus whitespace validation pass in PR Preview Performance run `49237877447` on commit `31011e357572923de52d4818cf968c924bd2a4e3` (14 December). The updated URL-scrubbing assertion was also corrected to preserve in-page fragments; rerun on the current head is in progress.
- [ ] Verify generated PDP markup, the PR preview and one complete Request-a-Part journey before release.
- [ ] Keep PR #291 Draft. The change is not deployed; historical GA4 collection is not retroactively erased by this code fix.

Evidence and implementation detail: [GA4 live baseline and privacy finding](ga4-live-measurement-baseline-2026-12-14.md).

## Existing foundations to preserve and verify

| Area | Existing implementation found | Remaining verification |
|---|---|---|
| SEO contracts | `scripts/audit/seo_contract.py` checks title/snippet issues, canonicals, hreflang contracts, internal links and sitemap discovery diagnostics. | Run on the final generated candidate; triage warnings rather than blindly rewriting pages. |
| Structured data | `scripts/audit/structured_data.py` validates Product and BreadcrumbList data against catalogue projections. | Review Organization/LocalBusiness and offer/availability consistency; inspect live rich-result and Merchant Center diagnostics. |
| Sitemap system | Sitemap index separates pages, products, brands, categories and vehicles; entity/product generators create language routes. | Reconcile current submitted URLs, GSC index state and live responses. |
| Internal links | Product-to-brand/category/vehicle relationships and entity product galleries are generated from catalogue mappings. | Use the SEO report's zero/low inbound-link lists to prioritise real crawl paths. |
| Image/performance controls | `performance_guard.py`, mobile hero preparation and image optimisation already exist. | Re-test current LCP/INP/CLS on mobile and desktop; fix measured bottlenecks, not historical Lighthouse scores. |
| GA4 ecommerce | Regression contract covers view_item, view_item_list, select_item, add_to_cart, remove_from_cart, view_cart, begin_checkout, add_shipping_info and server-verified purchase. | Verify live GA4 receipt and deduplication; reconcile event counts with orders. |
| Contact intent | Email/phone clicks are recorded as privacy-minimised contact-intent touchpoints; WhatsApp CTA clicks now emit `whatsapp_click` with type only. Actual WhatsApp enquiries remain staff-recorded leads. | Verify live GA4 receipt and lead linkage in production; do not count a click as a confirmed enquiry. |
| Lead attribution | First/last-touch attribution and CRM lead capture have regression coverage. | Verify reporting in GA4 and the sales funnel; never treat a phone/WhatsApp click as a confirmed enquiry. |

## Consolidated backlog

### P0 — Measurement and evidence baseline
- [x] Reconcile the archived six-month GSC workbook (13 June–10 December 2026), the separate 91-day workbook/report (11 September–10 December 2026), and the 13 December aggregate export (daily chart 13 June–11 December). Detailed historical property, device, country, page, visible-query and search-appearance evidence is recorded in `docs/seo/search-console-priority-page-baseline-2026-12-12.md`.
- [x] Complete page-filtered Web query exports for all seven priority URLs after GSC authentication on 14 December. Keep them separate from the archived, unpaired Queries/Pages workbook; full page-level figures, identifiable terms and limitations are in `docs/seo/gsc-live-page-query-baseline-2026-12-14.md`.
- [x] Review archived index coverage classifications: 306 discovered-not-indexed URLs and 351 historical Google-selected-canonical-difference rows. Their route/language composition and staleness limitations are recorded in docs/seo/technical-seo-audit-register-2026-12-12.md.
- [ ] Run fresh URL Inspection on representative product, category, brand and vehicle URLs; compare verdict, fetch state, last crawl, user canonical and Google-selected canonical. Historical coverage CSVs are not a current substitute.
- [x] Add privacy-minimised `whatsapp_click` event tracking for WhatsApp CTAs; preserve distinction between click and received enquiry.
- [x] Record a live GA4 organic-session, landing-page and available-event snapshot for 11 September–10 December 2026 on the production hostname; the production Measurement ID is matched to property `556058033` / stream `15850488562`.
- [x] Capture a fresh seven-day production event pulse for 7–13 December 2026 on the same property and hostname. The observed events and missing enquiry/purchase rows are recorded in the GA4 baseline; missing rows are not interpreted as zero actual business activity.
- [ ] Debug `request_part_start`/`request_part_submit` and `purchase` in the deployed form/checkout journeys, then reconcile successful form delivery to first-party leads and verified paid orders. See [GA4 baseline](ga4-live-measurement-baseline-2026-12-14.md).
- [ ] Complete a reproducible third-party referring-domain baseline and assess detected link quality/relevance. The 13 December DataForSEO snapshot found one referring domain and five nofollow rows; its sampled source/target paths were stale 404s. The 15 December GSC export adds a four-row linking-page sample, not a complete domain inventory. On 20 December, Ahrefs free Domain Rating returned 0 for both Souviks host variants, while full referring-domain/project endpoints remained plan-restricted. DR is not a referring-domain count or Google metric. The complete baseline remains open; see `docs/seo/backlink-baseline-2026-12-20.md`.
- [x] Capture a synthetic browser LCP baseline for homepage, listing and product templates (12 December 2026); it is recorded separately from field Core Web Vitals.
- [ ] Complete mobile and desktop CrUX field LCP/INP/CLS data and extend page-template coverage. A phone-only origin dataset is now available for 14 November–11 December: p75 LCP 2.049 s, INP 128 ms and CLS 0; FCP 1.870 s and TTFB 1.185 s need improvement. Desktop has no CrUX data; synthetic Lighthouse/CDP results are not field CWV.
- [x] Save the archive findings and evidence limitations in the dated Search Console priority-page and technical SEO audit registers.

### P1 — Existing landing pages and technical SEO
### Local business identity
- [x] Align the visible contact-page address in English, Hindi and Bengali with the existing homepage LocalBusiness structured data; add a regression contract for address, phones, email, hours and map presence.
- [ ] Confirm the same NAP, map pin and hours against the current Google Business Profile and legal business records. No GBP edits were made.

- [x] Apply the five approved English category title overrides for Filters, Brakes, Bearings, Clutch Parts and Suspension & Steering in the live category records consumed by the entity generator; add a regression test against those repository records. On 25 December 2026, the owner also approved the five English H1 rewrites; the apply_h1_to_page flags are enabled in the canonical category records. Hindi/Bengali H1s remain unchanged; exact rendered-output checks are part of the current preview gate.
- [x] Reviewed TVS Girling and Tata Genuine Parts against fresh page-only and page/query GSC results and exact product references. TVS Girling quick-link order is now Clutch Parts → Air System → Brakes; unmapped passenger-car-oriented reference `29933457` was not added. Tata Genuine Parts category and vehicle links remain limited to verified catalogue groups and indexed vehicle applications.
- [x] Reviewed Tata Signa, Tata LPT and Tata Ace using page-only and page/query GSC plus the current product catalogue. Tata Ace title/snippet refined; Tata Signa title/snippet retained; Tata LPT copy retains exact-series/variant checks. The 23 December evidence snapshot showed no vehicle mapping for 29068161; on 25 December the owner separately approved adding both TVS Girling records to the Tata LPT family page, with no exact-variant compatibility inferred.
- [ ] Audit high-impression products (exact references, Texspin grease, WABCO DDU and other product targets) for title/snippet, product data, image, price/availability and Product schema parity.
- [x] Verify the raw published robots.txt response; the wildcard is valid and no robots.txt change is indicated.
- [ ] Audit reciprocal hreflang targets and locale-page content. The PDF-aligned candidate uses India-targeted `en-IN`, `bn-IN` and `hi-IN` annotations on the existing language URLs; verify complete reciprocal sets, target existence, self-canonicals and visible language on the final generated output. Do not create new regional URLs or change canonicals/routes as part of this annotation.
- [ ] Reconcile sitemap URLs, canonicals, redirect variants, indexability and parameter URLs.
- [ ] Verify Product, BreadcrumbList, Organization/LocalBusiness, Offer/availability and image markup.
- [ ] Re-test current image priority, dimensions, compression, alt text and loading boundaries.
- [ ] Fix verified mobile CWV bottlenecks and add regression thresholds only when they reflect stable measurements.

### P1 — Part identification and commercial discovery
- [x] Document acceptance criteria for exact part number, manufacturer reference, cross-reference and vehicle-model lookup in docs/seo/part-identification-spec.md.
- [x] Include `manufacturer_part_numbers` in the product listing's searchable field allowlist, matching the existing browse-index projection and shared search engine.
- [x] Add privacy-minimised catalogue-search analytics for query-present state, result count (including zero) and source. Search text itself is not sent to GA4.
- [x] Add Request a Part funnel events for first user interaction and successful submission. Events contain form type and standard page metadata only; no customer or part-request field values are sent.
- [ ] Validate live GA4 receipt and use observed event counts to quantify zero-result searches and Request a Part start-to-success abandonment. The live page-path report also identified a PDP GET-form privacy defect; draft-side remediation is recorded in the analytics privacy section and must pass CI/preview verification before release.
- [x] Add a blocking draft/release regression contract for exact part number, manufacturer reference, alternate/OEM/cross-reference, punctuation normalisation, strict long identifiers and Indic numerals. The current implementation is retained; CI result is pending.
- [x] Capture page-level and individually page-filtered GSC query evidence for 16 high-impression product pages for 14 November–13 December 2026. Record anonymised-query limitations, duplicate-reference cases and query/fitment guardrails in `docs/seo/gsc-live-product-query-audit-2026-12-14.md`.
- [x] Fix exact-word-boundary truncation in the product SEO title generator and add regressions for the 170 mm clutch-cover/disc set and Crown Wheel & Pinion title phrase.
- [ ] Verify the regenerated product title/metadata outputs for the clutch set, Crown Wheel & Pinion and water pump pages in the latest PR preview and green CI.
- [x] Historical supplier-source reconciliation (19 December): the exact 29068117 code was directly listed for Tata 2515/3515. On 25 December, the owner approved adding Tata LPT as an additional family-level catalogue application to SVKS000482 while preserving both exact model labels. The two stock records remain separate because their active selling prices differ and inventory identity must be reconciled before any URL consolidation.
- [ ] Review anomalous page-filtered GSC query associations for references absent from the corresponding product records; verify any possible cross-reference with supplier evidence before adding it.
- [x] Complete the focused product snippet/CTR review for 4PK-986SPV, 886399000003, 886720000003 and 29068161 using the 21 December 90-day GSC sample. Findings and evidence-based next edits: `docs/seo/product-snippet-ctr-review-2026-12-21.md`. No public data was changed by the review.
- [x] Verify and protect the path from homepage search matches to typed product/brand/category/vehicle routes, catalogue no-result Request-a-Part recovery, PDP compatible-vehicle evidence and Request Quote/Request a Part actions. The extended `scripts/regression/part-identification-contract.cjs` blocks regressions.
- [ ] Do not expose private or unapproved reference data in public marketing formats.

### P2 — Knowledge Centre
Initial clusters from the strategy have internal draft articles and source registers in docs/seo/content-drafts/knowledge-centre-drafts.md:
- [x] Air-brake systems — internal draft prepared; reviewer and publication approval pending.
- [x] Filtration — internal draft prepared; reviewer and publication approval pending.
- [x] Clutch systems — internal draft prepared; reviewer and publication approval pending.
- [x] Suspension and steering — internal draft prepared; reviewer and publication approval pending.

Each resource needs a genuine user need, current public source references, source/claim review recorded by Souvik Sadhu (Procurement Head), approved target URL, appropriate internal links and a visible review/update method. Prefer original text and licensed/permissioned assets; public access does not grant reuse rights. The safety note applies to brake and steering content: cite manufacturer documentation and do not provide repair/adjustment advice or replace qualified inspection.

### P2 — Link-worthy assets
- [ ] Commercial Vehicle Parts Identification Centre.
- [ ] Vehicle Fitment Reference Centre.
- [ ] Technical Resource Library (illustrated PDFs, maintenance checklists and system glossaries).
- [ ] India Commercial Vehicle Parts Insights Report, based on permissioned original interviews/survey data.

Each asset must add original, verifiable value. Obtain permission for partner names, logos, photos, client identities and testimonials.

### P2 — Partnerships, local authority and digital PR
Prospect categories from the strategy:
- [ ] The Bengal Chamber of Commerce & Industry.
- [ ] Durgapur Chamber of Commerce & Industry.
- [ ] Indian Chamber of Commerce.
- [ ] Existing suppliers/brand channel partners (only where the claimed relationship is documented).
- [ ] Workshops, fleets and transport businesses.
- [ ] ITIs and technical institutes.
- [ ] Relevant trade publications.

For each prospect, validate current eligibility, contact, relationship context and a specific collaboration. No membership, sponsorship, paid placement or outreach is initiated by this backlog without business-owner approval. Directory and editorial links must be editorially justified; paid links must be qualified.

### P3 — Original research and iteration
- [ ] Conduct permission-based interviews/survey on parts sourcing, identification and fitment-verification friction.
- [ ] Publish the Insights Report only when the sample, methodology and findings are supportable.
- [ ] Measure new/lost relevant domains, referrals, content use and assisted conversions.
- [ ] Refresh, expand or stop each content/outreach workstream based on monthly evidence.

## Product-level snippet and reference audit

A dated reconciliation worklist is staged in `docs/seo/product-snippet-reference-reconciliation.md`. It records exact catalogue identities for the high-intent references and specific source-review gates:
- FF5551 is a direct Fleetguard `part_number` match.
- LF9028 is a direct Fleetguard `part_number` match, while the current `manufacturer_part_number` field contains a Tata Genuine Parts reference; field semantics require source confirmation.
- WABCO DDU kit carries part number 300003086 and manufacturer reference 885444202516.
- Tata Genuine Parts clutch references 885425092829 and 885425102829 have verified, distinct catalogue product IDs.
- Texspin has separate 5 kg Premium and Superior Grease products (SVKS000770 and SVKS000556). Both currently share the same catalogue reference, but are not duplicates and must not be merged or redirected. Current pack-label/invoice evidence is required to correct the Premium reference; the 10 kg Premium record also needs independent code reconciliation.

These are catalogue-data reconciliation items; do not silently rewrite manufacturer references, application or pack-size details to improve search snippets.

## Six-month delivery sequence

| Period | Strategy phase | Expected outputs |
|---|---|---|
| January 2027 | Baseline and quick wins | Baseline pack; technical validation log; priority landing-page updates; competitor SERP sample; outreach prospect database. |
| February 2027 | Discovery and partnerships | Part-finder specification; outreach pack; 2–3 expert-reviewed resources drafted; initial qualified partnership conversations after approval. |
| March 2027 | Core content launch | Parts Identification Centre foundation; first vehicle fitment reference coverage; first technical PDF; internal-link map. |
| April 2027 | Industry participation | Permission-based knowledge session; trade-publication pitches; workshop/fleet engagement; clutch and filtration guides. |
| May 2027 | Original research / digital PR | Interview/survey; Insights Report; media pitch kit; documented partner case study. |
| June 2027 | Audit and consolidate | Six-month authority report; link register; content/performance review; next roadmap. |

## Effort allocation (not an approved cash budget)

| Workstream | Share of effort |
|---|---:|
| Industry partnerships | 30% |
| Link-worthy content | 30% |
| Digital PR and outreach | 25% |
| Local business authority | 15% |

Memberships, event costs, design, software and backlink-tool expenditure require separate costing and approval.

## Approval gates still open

- [x] Cash budget set at ₹0 until the business gains traction; obtain a new explicit approval before any cash commitment.
- [x] Named internal public-source/procurement reviewer assigned: Souvik Sadhu, Procurement Head. Claim-by-claim review remains pending; this is not engineering certification.
- [x] Public use of verified manufacturer/OEM/alternate/cross-reference part numbers approved without a numerical cap, subject to correct identifier labels and evidence.
- [x] Global export-market SEO horizon approved; country sequencing remains subject to operational readiness and market evidence.
- [x] Five priority category H1 rewrites, seven priority landing-page content and four Knowledge Centre drafts approved by the owner on 25 December 2026.
- [x] Non-paid initial partnership/outreach conversations approved for qualified prospects; no fee, travel or other cash spend is authorised.

## Final consolidated merge gate

PR #291 remains Draft until source/claim review, exact fitment evidence where applicable, any required asset permissions, generated website validation, and the final full release/regression/performance checks pass. The 25 December owner decisions close the business-direction gates listed above; they do not constitute technical sign-off or production approval. Non-paid outreach may proceed under the authority outreach pack; any cash cost requires a new owner approval.


## Production content crawl — 13 December 2026

- [x] Confirmed Firecrawl can reach the public site and its sitemaps. URL mapping returned 1,000 entries at the configured cap; this is not a complete URL census.
- [x] Completed a cache-bypassed targeted crawl of 16 selected English/Bengali/Hindi category, brand and vehicle pages. All 16 returned HTTP 200 and `index,follow,max-image-preview:large`; sampled pages exposed product galleries and page-specific title/description metadata.
- [x] Recorded rendered product-link counts: Filters 113; Suspension & Steering 571; Brakes 412; Bearings 161; Clutch Parts 83; TVS Girling 129; Tata Genuine Parts 101; Tata Signa 96; Tata LPT 262; Tata Ace 74.
- [ ] Reconcile live rendered Tata LPT (262) and Tata Ace (74) counts against the production catalogue projection. Earlier URL-map snippets reported 330 and 80 respectively; do not change copy or counts until the source-of-truth comparison is complete.
- [ ] Fetch Bengali and Hindi Suspension & Steering directly; those two requested locale paths were not returned in this crawl.
- [ ] Re-run selected pages with HTML preserved to verify canonical, reciprocal hreflang and JSON-LD. PII-redacted markdown crawl did not expose raw HTML or those tags.
- [ ] Keep Google URL Inspection, page-filtered queries, GA4 lead/order reconciliation, backlink baseline and CrUX field CWV as separate P0 requirements. Public crawlability does not verify those data sources.

The targeted crawl used 80 Firecrawl credits. Full details and limits are in `docs/seo/technical-seo-audit-register-2026-12-12.md`.



## Category title source-data correction — 13 December 2026

A fresh fetch of the five PR preview pages showed that the category-title generator and mock-based unit tests passed, but the generated pages still served generic titles. The category records did not contain the five approval flags/titles, so the code path had nothing to apply. Added the approved title values and `apply_title_to_page` flags to the five canonical category records, and added a regression test that reads `assets/data/categories.json` rather than relying only on fixture objects. H1 changes remain disabled (`apply_h1_to_page: false`) pending separate content approval. The draft-safe preview build completed and generated HTML was verified at Cloudflare preview `https://e65b4de2.souviks-website.pages.dev` on 13 December 2026: all five pages return HTTP 200; document, Open Graph and Twitter titles match; canonicals retain their production URLs; robots remain indexable; and the existing H1s are unchanged. Production is not updated because PR #291 remains a draft.


## Priority landing-page evidence and copy refresh — 14 December 2026

- [x] Updated `docs/seo/priority-landing-page-briefs.md` with the 13 December Search Console export. All seven per-page metrics are refreshed in both the summary and individual briefs; the export's 182-day daily range and capped, unpaired Query/Pages tables are documented.
- [x] Rechecked the PR branch preview for Filters, Suspension & Steering, TVS Girling, Tata Genuine Parts, Tata Signa, Tata LPT and Tata Ace. All seven returned HTTP 200 and indexable robots metadata. Their candidate title metadata and product-group sections were present; section counts are recorded in the landing-page brief.
- [x] Verified the five approved category title overrides through candidate title metadata; H1 values remain unchanged because `apply_h1_to_page` is intentionally disabled pending content approval.
- [x] Obtain page-filtered query exports for the seven URLs before making query-informed copy decisions; the completed evidence is recorded in `gsc-live-page-query-baseline-2026-12-14.md`.
- [x] Stage query-informed English first-screen copy for Filters and Suspension & Steering plus a clearer Tata Genuine Parts title through `scripts/catalogue/enrich_entities.py`. Tests cover catalogue-backed product-group wording and bounded snippets. H1s remain unchanged.
- [ ] Verify the regenerated pages and social snippets in the latest preview, complete visual mobile review and obtain content/fitment approval. A preview HTML check is not a substitute for URL Inspection, Google-selected canonical checks or production monitoring.
- [ ] Re-run the full candidate checks and inspect the regenerated preview after all remaining work is complete. Keep PR #291 Draft and do not merge or publish the candidate.


## Source-level HTML and product-sitemap audit — 13 December 2026

- [x] Read the live product sitemap: 6,204 language-specific URLs, split evenly across English, Bengali and Hindi (2,068 per locale). This is not a count of distinct products.
- [x] Crawl a stratified 15-URL product sample (five product records across three locales). Sampled pages returned HTTP 200, self-canonicals, indexable robots directives, reciprocal `en`/`bn`/`hi`/`x-default` alternates and consistent Product JSON-LD identity and INR price across language variants.
- [x] Verify category, brand, vehicle and product structured-data types in raw source HTML. Entity pages use CollectionPage/ItemList/BreadcrumbList with Brand or Vehicle where appropriate; Product JSON-LD is confined to PDPs in the inspected sample. The crawler's initial AI summary was a false positive; it is not used as defect evidence.
- [x] Confirm Offer availability is intentionally emitted only from explicit recognized stock-state fields. Do not infer `InStock` or another status from price or an “availability subject to confirmation” message.
- [x] Identify and correct GS SBAM 495 stale PDP markup in the PR branch: H1/image alt now say 10-inch and the visible fitment row/embedded vehicles now say Ashok Leyland U-Truck across English, Hindi and Bengali. The generator synchronizes those fields on every build; regression tests cover stale identity, English/Bengali vehicle rows and no-fitment fallback. Latest SEO draft validation passed all 16 Product SEO tests. Production deployment and post-release three-locale re-crawl remain pending.
- [x] Check the Bosch F002-H27-738-4AR legacy URL and current catalogue destination. The declared canonical target `...0-5-litre-diesel-filter-kit-cloth-coil` returns 200 and is in the product sitemap; the unused intermediate 404 is not the canonical.
- [ ] Re-crawl the generated candidate after its final build, including the corrected SBAM 495 PDPs in en/bn/hi.
- [x] Reconciled Tata LPT and Tata Ace generated output across EN/HI/BN: full catalogue/group totals match 262 and 74 respectively. The smaller rendered card totals (70 and 49) are intentional eight-card-per-group previews with View All routes, not missing products. Directly verified localized Hindi/Bengali Suspension & Steering first-screen copy, navigation and catalogue context (571 products) on 16 December.
- [ ] Keep Google URL Inspection, GA4 lead/order reconciliation and the complete backlink baseline open. Site-level mobile CrUX field CWV is now recorded; per-URL/template field segmentation remains unavailable because the seven priority URLs return insufficient Chrome traffic.

Full sample scope, evidence boundaries and the SBAM 495 repair are recorded in `docs/seo/technical-seo-audit-register-2026-12-12.md`.


## Programme progress estimate — 14 December 2026

This estimate counts the explicit checked/unchecked action items in the Consolidated backlog above once each. Draft preparation or code changes are not counted as publication, and a technical implementation is not treated as a measured SEO result.

| Strategy phase | Completed | Total | Progress |
|---|---:|---:|---:|
| P0 — Measurement and evidence | 9 | 12 | 75.0% |
| P1 — Existing pages, technical SEO and part discovery | 11 | 26 | 42.3% |
| P2 — Knowledge Centre and authority assets | 4 | 15 | 26.7% |
| P3 — Original research and iteration | 0 | 4 | 0% |
| **Total tracked backlog** | **24** | **57** | **42.1%** |

This is a transparent checklist count across the four phases and all seven backlog headings, not a weighted assessment of SEO outcomes. It does not measure rankings, organic traffic, submitted leads or sales uplift. Counts are 9/12 for P0; 11/26 across both P1 headings; 4/15 across the Knowledge Centre and link-worthy/authority P2 headings; and 0/4 for P3. PR #291 remains Draft and unmerged; no programme outcome improvement is attributed to these staged changes.
## Authenticated live Search Console page-query refresh — 14 December 2026

- [x] Owner completed Google Search Console authentication for `sc-domain:souviks.co.in` through the read-only Supermetrics connector.
- [x] Captured page-level performance for all seven strategy priority URLs for 15 September–13 December 2026 and 14 November–13 December 2026.
- [x] Retrieved individually page-filtered Web search query reports for all seven URLs for 14 November–13 December 2026. This resolves the previous query-to-page evidence gap; anonymised `(unknown)` query rows are not keyword targets.
- [x] Added the dated report `docs/seo/gsc-live-page-query-baseline-2026-12-14.md`, including query intent, page-level metrics, limitations and priority actions.
- [x] Retrieved device-filtered query samples for every priority URL for 14 November–13 December; see the device-filtered section of `gsc-live-page-query-baseline-2026-12-14.md`.
- [ ] Resolve the unclassified page/device totals before drawing full mobile-versus-desktop performance conclusions; run non-overlapping period comparisons before trend claims.
- [ ] Complete Google URL Inspection and verify index status, last crawl and Google-selected canonical for representative and priority URLs.
- [x] Implement query-informed first-screen descriptions/snippets for Filters and Suspension & Steering and a non-redundant Tata Genuine Parts title in the canonical generator; retain catalogue-backed group names and leave H1s unchanged.
- [x] Verify the generated hero/meta/Open Graph/Twitter outputs for all seven priority landing pages in the Cloudflare branch preview on 14 December; all pages returned HTTP 200 with indexable robots, production self-canonicals and `en`/`bn`/`hi`/`x-default` alternates. See `priority-landing-page-briefs.md`.
- [ ] Complete visual mobile QA and obtain fitment/content approval before release.

The new live GSC baseline is distinct from the historical 13 December workbook. The two reporting sources must retain their own date windows and aggregation scope.

## Product-query audit and title-output follow-up — 14 December 2026

- [x] Captured the 500-row GSC page performance export for 14 November–13 December and individually filtered 16 selected high-impression product PDPs for query evidence.
- [x] Recorded the product-page mapping, anonymised-query limitations, 29068117 duplicate-identity review and anomalous reference/query cases in `gsc-live-product-query-audit-2026-12-14.md`.
- [x] Identified and fixed a product-title truncation edge case where a complete final word was dropped if the character limit ended exactly at its boundary. Regression coverage now protects `170 mm Clutch Cover & Disc` and a complete `Crown Wheel & Pinion` phrase.
- [x] Added Crown Wheel & Pinion 886335000005 and water pump 886720000003 to the SEO draft preview build's generated-output test/staging scope.
- [ ] Confirm new product HTML, metadata and social title output from the latest generator run; review CI and Cloudflare preview before closing the product-title work.
- [ ] Supplier-reconcile same-reference TVS Girling 29068117 records; do not merge the distinct vehicle rows without documentary evidence.
- [ ] Verify suspicious page/query reference mappings with supplier records before updating product data or cross-references.

## GA4 recent event pulse — 14 December 2026

- [x] Captured a second seven-day GA4 event query for 7–13 December 2026 on the production-configured property `556058033` / Measurement ID `G-FDLYP5QB8V` and the exact `www.souviks.co.in` hostname filter.
- [x] Recorded available events and the continued absence of Request-a-Part start/submit, generate_lead, purchase and key-event rows in the GA4 baseline. Missing analytics rows are not interpreted as zero actual leads/orders.
- [ ] Debug the deployed form and purchase flows, then reconcile GA4 receipt against first-party enquiries and payment-confirmed orders.

## Live production metadata audit — 15 December 2026

- [x] Retrieved current page title, H1, meta description, canonical and robots tag fields for all seven priority landing pages using the authenticated Search Console reporting connector.
- [x] Retrieved the same production tag fields for seven high-intent PDPs: 885425092829, 885425102829, 554629100109, 278618999994, 886720000004, LF9028 and WABCO 300003086.
- [x] Confirmed all 14 sampled URLs report self-referencing canonicals and `index,follow,max-image-preview:large` in the page-tag output. This is an HTML-tag observation, not Google URL Inspection or proof of indexation.
- [x] Confirmed the production category titles for Filters and Suspension & Steering remain generic; the staged PR titles are not yet live.
- [x] Confirmed the five sampled Tata PDPs still expose clipped production title tags. The 885425102829 meta description also leaves “Bearing and” before the Part No. label.
- [x] Captured the LF9028 and WABCO production meta-description reference-label mismatch: the current snippets label the separate reference field as “Part No.”. PR #291 changes the SEO/schema helper to prefer the branded `part_number`; the new rendered-output contract also checks that the secondary reference remains visible.
- [x] Manually verified all 20 exact target PDP routes in `scripts/audit/test_priority_product_page_seo_output.py` against the deployed PR preview raw HTML: title, meta description, H1, production canonical, Product JSON-LD brand/SKU/MPN and visible primary part number. LF9028, WABCO, LF19662 and TVS reference fields remain separate; the two 29068117 entries remain distinct SKUs/routes. The regression still requires an actual GitHub Actions run.
- [ ] Complete mobile visual QA and the final candidate build/release checks.

Full page-by-page values and evidence boundaries: [production metadata baseline — 15 December 2026](production-metadata-baseline-2026-12-15.md).

## GA4 one-day production pulse — 15 December 2026

- [x] Queried 14 December event counts on the verified production property `556058033`, filtered to `www.souviks.co.in`. The report returned 99 `session_start`, 118 `page_view`, 36 `view_item`, 23 `search` and 2 `whatsapp_click` events, among the 11 event types recorded.
- [x] Confirmed the report still returned no `request_part_start`, `request_part_submit`, `generate_lead` or `purchase` rows; the conversion metric was null across the returned rows. This is an analytics observation, not evidence of zero real enquiries/orders.
- [ ] Debug the live form and checkout journeys and reconcile successful submissions and verified paid orders to first-party records. Keep PR #291 Draft until the privacy fix has passed candidate validation and the final release gates.

Detailed single-day counts: [GA4 live measurement baseline](ga4-live-measurement-baseline-2026-12-14.md).

## Expanded production PDP metadata audit and preview-output fix — 15 December 2026

- [x] Extended the production tag audit beyond the initial seven-PDP sample: 886335000005, 554629100110, 886720000003, SVKS000001 / Fleetguard LF19662, and both separate TVS Girling 29068117 listings.
- [x] Recorded additional production title truncations and three incorrect secondary-reference labels in meta descriptions. The catalogue master confirms LF19662 and 29068117 as primary branded part numbers; 278609113002 and 278229100111 remain separate manufacturer references.
- [x] Preserved the two 29068117 catalogue records as separate SKUs/applications. Do not merge or change fitment based on their shared reference number; supplier reconciliation remains open.
- [x] Traced the missed PDP output to the SEO preview workflow's fixed `git add` allowlist: the generator could update all pages in its temporary runner, but the three pages were not committed to the PR branch.
- [x] Expanded `.github/workflows/seo-draft-category-preview.yml` staging to include SVKS000001 and both 29068117 PDPs.
- [x] Added these three PDPs to `test_priority_product_page_seo_output.py` and corrected the double-escaped forbidden-reference regex. The check must reject a secondary manufacturer reference labelled as the primary “Part No.”
- [ ] Obtain GitHub Actions approval/maintainer action for the current PR head; its runs are presently `action_required` with no jobs executed. This is a workflow gate, not a code-pass or code-failure result.
- [ ] Re-run the generator/test workflow on the updated head. Confirm the three regenerated HTML pages and their Product JSON-LD MPNs before considering this defect closed.
- [ ] Inspect the full new candidate diff and run the appropriate release gates. Keep PR #291 Draft; no production release has been made.

Evidence and detailed tag values: [production metadata baseline — 15 December 2026](production-metadata-baseline-2026-12-15.md).


## SEO preview generation correction — 15 December 2026

A generated-output inspection found that the five English priority category pages could show correct "Browse by" subcategory counts while the corresponding product-gallery headings retained the full category total. For example, Filters had 31 Air Filter products in the catalogue but the rendered gallery label showed 113.

The entity gallery generator groups product records by subcategory and calculates each gallery count from that subgroup. The draft preview workflow was missing the final entity-page refresh used by the full catalogue publishing sequence: it ran entity enrichment before the product projection build, but did not refresh the entity pages after that build.

- [x] Added a final `enrich_entities.py` pass after the product projection build in the SEO preview workflow.
- [x] Extended the generated-category regression to compare every rendered priority category gallery count against active `catalogue-index.json` records grouped by `subcategory_id`.
- [x] Kept the title/H1 and canonical/robots assertions in the same generated-output contract.
- [ ] Current-head GitHub Actions execution and regenerated HTML remain pending; the workflow has not yet been approved/run on the latest PR head. Do not mark the count correction validated until the test passes and the regenerated preview HTML is inspected.


### Locale-output correction — 15 December 2026

A fresh source inspection of the five priority category templates found language-only alternates (`en`, `bn`, `hi`) even though the strategy and synchronizer specify India-targeted codes. The synchronizer existed in the full publishing workflow but was absent from the draft SEO preview sequence.

- [x] Added `sync_hreflang.py` after the final entity refresh in the preview workflow.
- [x] Added the synchronizer contract test to the preview workflow.
- [x] Extended generated-output tests to require reciprocal `en-IN`, `bn-IN`, `hi-IN` and `x-default` targets on the English, Hindi and Bengali versions of all five priority categories.
- [x] Included those 15 localized category HTML files in the preview-generated commit scope.
- [ ] Current-head execution and preview output verification are pending; the codes have not yet been counted as corrected in the deployed preview.


## Supplementary P0 evidence — owner uploads reviewed 15 December 2026

- [x] Reviewed the production Tag Assistant export for tag initialization and event sequence. The capture records `request_part_click`, `view_cart` and two `begin_checkout` submit attempts. It contains no `generate_lead` or `purchase`; a successful Request-a-Part EmailJS response is not proven. See `ga4-live-measurement-baseline-2026-12-14.md`.
- [x] Reviewed the populated four-row Search Console `Latest links` export and classified the three linking hostnames. See `gsc-links-review-2026-12-15.md`.
- [ ] Confirm a successful Request-a-Part test in GA4 DebugView, then reconcile it to the first-party lead record. Do not count the cancelled GTM form-submit event as a delivered enquiry.
- [ ] Export the Search Console Links UI tables (Top linking sites, Top linked pages, Top linking text) for `sc-domain:souviks.co.in`; Supermetrics GSC is authenticated but its 64-field connector schema does not expose the Links report. Then verify Cloudflare Pages preview-host ownership/indexability, live source/target URLs and inaccurate public directory/product associations. The 15 December four-row sample and 13 December third-party snapshot do not close the complete backlink baseline. See `docs/seo/backlink-baseline-2026-12-20.md` and `docs/seo/supermetrics-gsc-capability-check-2026-12-20.md`.

These are supplementary evidence checks; they do not change the dated 14 December phase checklist ratio (24/57) or close the outstanding P0 blockers.


## Live measurement refresh — 16 December 2026

- [x] Refreshed page-level GSC performance for all seven priority landing pages for 17 November–14 December 2026 (uncached Web-search queries); kept page totals distinct from earlier date windows.
- [x] Retrieved individually page-filtered query examples for all seven URLs. Tata Signa intent includes "tata signa parts", "tata signa parts catalogue" and "tata signa spare parts price list"; this supports a browsable catalogue and quotation journey, not a downloadable PDF or complete static price list.
- [x] Re-ran combined `page,device` GSC queries for all seven priority URLs. The known device rows plus `(unknown),(unknown)` residuals now reconcile exactly to the page-level totals. Between 67.7% and 98.3% of page impressions remain unclassified, so complete mobile/desktop shares and CTR comparisons are still not reportable.
- [x] Captured an uncached 9–15 December production GA4 event pulse from property `556058033` with `hostName == www.souviks.co.in`. No `generate_lead`, `purchase`, submitted Request-a-Part event or configured key-event row was returned. This is missing analytics evidence, not proof of zero actual enquiries/orders.
- [x] Re-ran mobile and desktop PageSpeed checks for all seven priority URLs. Mobile scores were 93–100 with lab LCP 1.1–1.5 s; desktop scores were 90–98 with lab LCP 0.3–0.4 s.
- [x] Queried six-month mobile p75 real-user Web Vitals for all seven priority URLs; each URL returned `no_data` due to insufficient Chrome traffic. A separate site-level bare-domain query returned 27 June–12 December p75: LCP 2.1 s Good, INP 129 ms Good, CLS 0.00 Good, FCP 1.9 s Needs improvement, TTFB 1.2 s Needs improvement (TTFB increased from 1.1 s; INP from 116 ms). Domain-level field CWV baseline is complete; page/template and desktop field segmentation remain open.
- [x] Compared live production HTML with the PR-generated routes for Tata LPT, Tata Signa and TVS Girling: product cards/images reduce respectively from 262 to 70 (73.3%), 96 to 46 (52.1%) and 129 to 40 (69.0%). All product-group totals and filtered View All routes remain; 107 of 156 candidate images use WebP card-thumbnail derivatives. This is a source-output comparison only, not a deployed or PSI result.
- [x] Extended the vehicle-page regression to verify exact catalogue totals, the eight-card preview cap and the filtered View All destination for every generated vehicle route in EN/HI/BN. Test execution remains pending GitHub Actions approval.
- [x] Prioritised above-the-fold hero images on Tata Signa, Tata LPT and Tata Ace across EN/HI/BN (nine pages): eager loading, high fetch priority and corrected 400×300 intrinsic dimensions; product-gallery images remain lazy. The current deployment-specific preview (74654d2) confirms all nine HTML outputs carry those attributes. Preview PSI was run on all seven priority landing pages; hero and image metadata are now deployed in preview, not production.
- [x] Traced and fixed entity-page thumbnail overwrite: `vehicle.js`, `brand.js` and `category.js` now prefer a safely validated `card_image_url` and fall back to the original image only when no valid card derivative exists.
- [x] Added regression coverage for products.json/catalogue-index.json thumbnail parity, safe thumbnail paths, all three bundle implementations, and SHA-256 cache tokens on EN/HI/BN entity HTML. The Draft preview workflow now refreshes immutable asset versions and runs this regression before its generated-page commit.
- [x] Verified latest Cloudflare preview deployment (`74654d2`, `e8e3c1e8.souviks-website.pages.dev`) serves the corrected vehicle, brand and category bundles with `card_image_url` validation, safe thumbnail-path checks and original-image fallback; the previous unconditional full-image overwrite is absent. Current page HTML uses deployment-specific bundle tokens `274b4bed43f3`, `9c9f992c7cb9` and `16708db1b584` respectively.
- [x] Re-ran mobile/desktop PSI on all seven preview priority landing pages plus the LF9028 PDP. Mobile scores are 91–100 with lab LCP 1.1–1.2 s on landing pages (1.5 s on LF9028); desktop scores are 90–98 with lab LCP 0.3–0.4 s on landing pages. LF9028 desktop returned no performance score. Tata Genuine Parts mobile CLS 0.142 repeated on a second fresh run and remains open for layout-shift attribution. Image-delivery and JS opportunities remain flagged; actual bytes saved and a consistent user-visible gain are not proven. Preview SEO score 69/is-crawlable warning reflects the deployment preview and is not a production SEO score.
- [ ] Obtain an actual GitHub Actions run for the Draft PR. Current head 74654d2 has a successful Cloudflare deployment but no Actions workflow run records; the generated-copy, entity-layout, thumbnail-parity/cache-token and priority-PDP tests remain unexecuted. Then verify the generated output and resolve the reproduced Tata Genuine Parts mobile CLS before release.
- [ ] Obtain authenticated Google URL Inspection responses for index verdict, last crawl and Google-selected canonical.
- [ ] Run a controlled GA4 DebugView test after the production Request-a-Part repair is merged and reconcile delivered enquiries/paid orders to first-party records.
- [ ] Obtain Search Console Top linking sites and Top linked pages exports; the connected Ahrefs backlink-statistics endpoint remains plan-restricted.

- [x] Staged and deployed the query-informed Tata Signa first-screen and meta/social descriptions. The 74654d2 preview confirms the title, description, product count (96), 10 categories and exact-variant/year/engine/axle quotation prompt in raw HTML.
- [x] Confirmed LF9028 preview Product JSON-LD (`mpn=LF9028`), separate identifier `252718130145`, visible Part Number and OEM / Manufacturer Reference rows. Also verified current priority metadata/canonicals/hreflang for Tata Genuine Parts and Filters.
- [ ] Complete a browser visual QA of the mobile first screen and investigate Tata Genuine Parts CLS 0.142. GitHub Actions tests remain unexecuted.

Full results and source limitations are recorded in [Live SEO Measurement Pulse — 16 December 2026](live-measurement-pulse-2026-12-16.md). These refreshes do not change the earlier programme percentage baseline or close the P0 access/attribution gaps.


## Live GA4 measurement refresh — 17 December 2026

- [x] Re-ran the production GA4 event report using property `556058033` / stream `15850488562` / Measurement ID `G-FDLYP5QB8V`, exact hostname `www.souviks.co.in`, and a fixed 17 November–16 December 2026 window. The uncached event query is recorded in `docs/seo/ga4-live-measurement-baseline-2026-12-14.md`.
- [x] Recorded 5,277 page views, 4,356 sessions, 1,036 product views, 339 internal searches, 33 cart additions, 17 checkout starts, 13 WhatsApp clicks, 11 Request-a-Part CTA clicks and 8 generic form-submit events.
- [x] Ran separate uncached checks for `request_part_start`, `request_part_submit`, `generate_lead` and `purchase`; no event rows were returned. The ecommerce query also returned no transaction/purchase/revenue rows.
- [ ] Keep DebugView/Realtime, EmailJS-success validation and first-party lead/order reconciliation open. Generic `form_submit`, `request_part_click`, `whatsapp_click`, `add_to_cart` and `begin_checkout` are not submitted leads or paid orders.
- [ ] The request-start/submit instrumentation is staged in PR #291, not live production code. Validate it after a controlled, approved deployment; do not count its absence from production as a failed live test before release.

This is a measurement refresh, not a conversion result or a programme-completion claim. Use the exact property and hostname filter and keep this 30-day window separate from earlier dated baselines.

## 19 December 2026 — current PR branch and validation refresh

This entry supersedes older statements in this working plan that say GitHub Actions has not executed on the current SEO branch. It records the exact branch/check state observed before this documentation commit.

### Branch integrity

- Active working branch: `seo/priority-category-titles-2026-12-12`.
- Compared with `main` at `33f116c48c504d3a3245782a890cc0da920fcdea`, the active branch was **90 commits ahead and 0 behind**. Continue work on this branch.
- The backup `seo/priority-category-titles-2026-12-12-pre-refresh-2026-12-17` was **567 commits ahead and 30 behind** and remains divergent. Do not use it for new work or overwrite the refreshed branch from it.
- PR #291 remains open and Draft. This status is intentional; do not mark ready or merge as part of this update.

### Latest candidate validation

Candidate before this documentation update: `06b9e89a8e14f49d8b3e199266a1cdfe80531774`.

- [x] **SEO Draft Category Preview Build** — run `50381779253` completed successfully. The workflow regenerated the canonical entity/product projections, refreshed EN/HI/BN entity outputs, synchronized India-targeted hreflang, refreshed immutable asset versions and passed its generated-output checks. It specifically passed the five priority category output checks, Tata Signa, Tata LPT, Tata Ace, Ashok Leyland 2516 and Tata Intra vehicle output checks, Tata Genuine DEF and priority PDP output checks, slug/redirect/sitemap checks, and generated-diff validation.
- [x] **Final Regression Matrix** — successful on the candidate.
- [x] **Secret Scan** — successful on the candidate.
- [x] **Business and Accessibility Contract (A45–A50)** — successful on the candidate.
- [x] **Refactor Static JavaScript** — successful on the candidate.
- [x] **PR Preview Performance draft validation** — run `50381779116` completed successfully. Its SEO/privacy/attribution/contact/ecommerce contracts, whitespace check and LCP diagnostic route/syntax checks passed.
- [ ] **Fresh Lighthouse / browser performance measurement** — not produced by run `50381779116`: the workflow's change classifier marked the revision as not containing browser-visible runtime changes, so its Lighthouse and browser diagnostic job was skipped. A successful workflow conclusion is not a fresh LCP/CLS measurement.
- [ ] **Full Catalogue PR Release Gate** — skipped because PR #291 remains Draft. This is not a pass.
- [ ] **Final mobile visual QA** — still outstanding. In particular, Tata Genuine Parts previously reproduced mobile lab CLS 0.142 on the 16 December preview. The saved PageSpeed report did not identify a definitive shifting source element; do not apply speculative shared CSS changes. Capture a browser layout-shift source trace and verify the correction with repeat runs.

### Remaining programme work not closed by this run

1. Complete visual mobile QA and resolve any identified layout shift with repeatable browser evidence.
2. Obtain named technical/content review and fitment approval for public-facing vehicle and technical-resource claims. Passing generated-page tests does not constitute subject-matter approval.
3. Complete Merchant Center account/feed diagnostics and reconcile shipping, price, availability and returns data before activating any feed or free-listing configuration.
4. Keep Google URL Inspection, full device attribution and GA4/first-party lead and order reconciliation as separate evidence tasks; no new Google account inspection or GA4 conversion validation is claimed in this refresh.
5. Run the full catalogue release gate, final regression, preview deployment and performance checks on the final candidate only after the remaining review and visual QA work is complete.

The prior **24/57 (42.1%)** phase checklist figure is the dated 14 December baseline. It is not recalculated here because the newer page-specific tasks and their approval/measurement gates have not yet been reconciled into a revised denominator. Do not present that historical ratio as a current weighted measure of programme completion.

## 19 December 2026 — Tata Genuine Parts layout-shift correction: final candidate

The 16 December PageSpeed report recorded a Tata Genuine Parts mobile CLS of **0.142** but did not identify a shifting element. A controlled Playwright comparison isolated the reproducible cause: late Google Font swaps changed the widths of the entity intro, breadcrumb and quick-navigation links. An initial preload-plus-`display=swap` attempt was not robust: it produced CLS 0 in two repetitions but **0.117669 in the third** when Inter arrived late. That approach has been superseded.

### Final font policy and browser evidence

- [x] Updated `scripts/catalogue/enrich_entities.py` so Google Fonts links on EN/HI/BN entity pages use `display=optional`. English pages also preload the critical Inter and Poppins Latin WOFF2 files; Hindi and Bengali do not preload Latin-only font files.
- [x] Updated `scripts/audit/test_entity_font_display_policy.py` to verify the no-late-swap policy, English font preloads, no Latin preloads on HI/BN pages, idempotence and generated HTML.
- [x] Verified generated English Tata Genuine Parts HTML contains two `display=optional` Google Fonts links, zero `display=swap` links and both expected font preloads.
- [x] Completed the mobile Playwright A/B diagnostic on code revision `33e575883458491373113e96e58a80da1efbf0be`, run `50471682730`. At 412×823 with the workflow's mobile network/CPU throttle, the base branch recorded CLS **0.002821** in each of three repetitions; the revised PR candidate recorded CLS **0.000000** in all three. The candidate emitted no layout-shift entries. The no-font-files control also remained at CLS 0.
- [x] Compared the 5-second candidate screenshot with the baseline and no-font-files control. The candidate retains the intended Poppins heading and body text appearance; the no-font-files control visibly differs. The optional policy prevents the delayed face from replacing the text after initial render.
- [x] **Final Regression Matrix** — run `50471682581` passed **494 checks with 0 failures**.
- [x] **PR Preview Performance** — run `50471682730` completed successfully; SEO draft validation passed **27/27**, and the dedicated mobile layout-shift diagnostic passed.
- [x] **SEO Draft Category Preview Build** — run `50471682548` completed successfully. Generated localized entity/product output checks passed and committed 309 rendered HTML files as `5be25afcb932ff71d874982ca4babc09cb1063ce`.
- [x] **Secret Scan** — run `50471682550` passed.
- [x] **Business and Accessibility Contract (A45–A50)** — run `50471682597` passed.
- [x] **Refactor Static JavaScript** — run `50471682549` passed.

### Remaining release and field-measurement boundaries

- [ ] **Historical PageSpeed score confirmation** — the original PSI result of 0.142 is a separate measurement from the controlled Playwright CLS metric. No branch preview deployment URL was available for a new PSI run, and no deployment was made. Do not claim the historical PSI figure has been independently remeasured.
- [ ] **Current generated-head approval** — after the Actions bot committed generated HTML as `5be25af`, GitHub placed its follow-on runs in `action_required`. They are approval-gated, not failures, and not passes. Re-run checks on a human-authored follow-up commit if needed; do not mistake the parent-code results above for direct checks on this generated commit.
- [ ] **Full Catalogue PR Release Gate / Lighthouse release validation** — skipped because PR #291 remains Draft. Do not mark the PR ready, merge it or deploy it as part of this update.

The code-level layout-shift correction is verified by the final three-run mobile comparison and the full regression matrix. The older PSI 0.142 result remains an unverified historical value pending a separately accessible preview deployment; production was not changed.


## 19 December 2026 — Product structured-data and Merchant listing readiness audit

The next P1 technical task is now implemented as a repeatable, generated-output audit. This is a **readiness and data-parity diagnostic**, not a Merchant Center account approval, feed activation or Google indexing verdict.

### Audit implementation and validation

- [x] Added `scripts/audit/merchant_readiness.py` to compare the canonical active catalogue, generated EN/HI/BN product pages, visible PDP prices and Product/Offer JSON-LD.
- [x] Added `scripts/audit/test_merchant_readiness.py` for price parity, INR handling, explicit availability, quote-only products, single-Offer enforcement, MPN whitespace normalization and per-product locale deduplication.
- [x] Wired the generated-output audit into `.github/workflows/seo-draft-category-preview.yml` after catalogue generation and the existing Product/BreadcrumbList structured-data validator. The JSON report is uploaded as a workflow artifact.
- [x] **SEO Draft Category Preview Build** — run `50477570385` completed successfully (**34/34 steps**). The new unit test, full Product/BreadcrumbList structured-data audit and Merchant readiness audit all passed.
- [x] **Merchant readiness report** — artifact `merchant-readiness-report-pr-291-50477570385` produced from the generated catalogue. It reports **0 hard price/schema parity errors**.

### Measured generated-catalogue coverage

The active catalogue has **2,068 unique products** and the generated EN/HI/BN output has **6,204 indexable PDPs**.

| Check | Result | Interpretation |
|---|---:|---|
| Product JSON-LD | 6,204 / 6,204 pages | Product schema present on every audited PDP |
| Product image and primary-image parity | 6,204 / 6,204 pages | Schema image present and first image agrees with catalogue primary image |
| Positive catalogue selling price | 2,028 / 2,068 unique products | 40 active products have no positive selling price and must remain quote-only until priced |
| Offer coverage | 6,084 / 6,204 pages | One Offer on every priced PDP; no Offer is invented for unpriced catalogue items |
| Offer price vs catalogue and visible PDP | 6,084 / 6,084 priced pages | All audited prices agree and use INR |
| Manufacturer part number | 1,900 / 2,068 unique products | 168 products have no explicit MPN in the catalogue |
| Explicit GTIN | 0 / 2,068 unique products | No GTIN was supplied to the schema audit |
| Explicit stock availability | 0 / 6,084 Offer pages | No recognized stock-state value is recorded; price, active status and Add to Cart UI are not stock evidence |
| Item condition | 0 / 6,084 Offer pages | No condition field is sourced |
| Offer shipping details | 0 / 6,084 Offer pages | No product-level structured shipping details are emitted |
| Offer MerchantReturnPolicy | 0 / 6,084 Offer pages | No product-level return policy is emitted |
| Organization shipping / return policy | Missing / missing | Organization JSON-LD does not yet publish these Merchant policy nodes |

### Decisions and remaining dependencies

- [x] Keep the 40 unpriced products without fabricated Offer prices. They require commercial price confirmation before they can be included as priced listings.
- [x] Keep stock availability, condition and GTIN absent where source data is absent. Do not map “active”, catalogue presence, price or an Add to Cart button to `InStock`.
- [x] Keep Offer price, visible price, catalogue price and primary-image parity as blocking generated-output checks.
- [x] Build a SKU-level, audit-only queue for the 168-product baseline; group by brand/category and record existing supplier-invoice/HSN-source indicators without treating them as MPN evidence.
- [x] Recover and approve one manufacturer part number for UnoMinda Tail Lamp Signa 24V (SVKS000558): TL-67027AML. Exact-side matching is supported by the manufacturer catalogue and visual comparison with the opposite-hand TL-67028AML.
- [ ] Reconcile the remaining 167 MPN gaps against manufacturer catalogues, supplier product masters or readable product/pack labels. Populate Product.mpn only from an exact manufacturer-assigned code; do not substitute internal SKUs, HSN codes, OEM aliases or cross-references.
- [ ] Obtain supplier-backed GTINs where available. Do not derive GTIN from Souviks internal IDs or other part references.
- [ ] Establish a reliable stock-status source and its update process before adding `Offer.availability`.
- [ ] Obtain approved structured shipping and return-policy data before adding Offer or Organization policy markup. The current shipping price varies with destination, packed/chargeable weight, dimensions, serviceability and carrier tariff; the refund policy is case-specific and subject to statutory rights. Do not encode a blanket return window or shipping promise.
- [ ] Inspect Merchant Center account diagnostics, feed matching, free-listing status and item disapprovals after the account/feed data source is available. The repository audit does not inspect those account-level results or Google URL Inspection.

The audit does not change catalogue prices, product status, stock, identifiers, shipping charges, legal terms, feed settings or production output. PR #291 remains Draft; no production deployment or Merchant Center feed activation was made. The full regression matrix and the separate mobile browser diagnostic remain distinct CI checks and are not represented by the 34/34 generated SEO build result.

## 19 December 2026 — Tata Genuine Parts landing-page discovery refinement

- [x] Rechecked the 17 December GSC priority-page pulse: Tata Genuine Parts recorded 6 clicks / 449 impressions / 1.34% CTR / average position 17.02. Broad brand phrases remain weak in the identifiable query sample, while several exact-reference queries appear at stronger positions. Query rows are incomplete and must not be treated as total demand.
- [x] Reconciled the active catalogue source: 101 Tata Genuine Parts products across 11 categories; all 101 have a positive selling price. The largest groups are Engine Components (27), Filters (19), Clutch Parts (11) and Brakes (9).
- [x] Updated the canonical entity generator to focus the English hero and meta description on verified catalogue breadth, category counts, displayed price coverage and the leading recorded vehicle applications.
- [x] Prioritised the category quick navigation as Clutch Parts, Engine Components, Filters and Brakes, followed by other live groups ranked by current catalogue count.
- [x] Added a second localized Applications navigation row linking only to existing indexable Tata Ace, Tata Magic and Tata LPT vehicle pages. Counts use recorded application labels and accepted page aliases; they are navigation counts, not evidence of universal variant fitment.
- [x] Added regression coverage for the exact navigation order, indexed vehicle destinations, locale labels, alias handling, generated hero copy and bounded meta description.
- [ ] Verify the regenerated EN/HI/BN preview output and the latest SEO Draft Preview / regression checks on the current head. Keep PR #291 Draft. Do not claim a CTR gain before an approved production release and an equivalent post-release GSC window.

No title, H1, URL, canonical, hreflang, product identifier, price, fitment, stock status or brand-authorisation claim is changed by this landing-page task.


## 19 December 2026 — Manufacturer part-number gap triage and first verified recovery

- [x] Baseline audit: 2,068 active products; 1,900 had an explicit product part identifier and 168 did not.
- [x] Added an audit-only queue grouped by brand/category, with supplier-invoice and HSN-reference provenance indicators.
- [x] Reconciled one missing UnoMinda identifier against the manufacturer catalogue and exact visual variant: SVKS000558 — Tail Lamp Signa 24V — manufacturer part number TL-67027AML (RH, 24V). The opposite-hand counterpart TL-67028AML is explicitly excluded.
- [x] Applied the source-backed MPN using a dated manifest during catalogue build. It is retained for Product.mpn structured data; the visible Part Number row, title and meta description remain suppressed for this SKU.
- [x] Added tests for manifest validation, source domain/brand identity, no-conflict handling, generated Product JSON-LD and non-disclosure in public copy.
- [x] Current build baseline after this one recovery: **1,901 products with an MPN and 167 remaining without one**.
- [ ] Obtain source evidence for the remaining 167. Generic fasteners and fittings remain blank if no manufacturer-assigned number exists.

The 167 remaining gaps consist of TVS Girling (83), Harish (30), Rider (29), HP (7), Bapi (4), Nirmal (3), Phoenix (2), CI (2), and one each for Comet, GS, BGL, JMP, Everest, AutoPly and Gulf. Source-invoice and HSN counts below reflect the original 168-item audit minus the recovered UnoMinda SKU. No guessed identifiers were added.


## 19 December 2026 — SFL catalogue MPN recovery for TVS Girling fasteners

- [x] Reviewed the user-provided SFL.pdf fastener catalogue pages for commercial vehicles, passenger vehicles and tractors.
- [x] Matched two TVS Girling SKUs to exact M16 thread diameter, 1.5 mm pitch and bolt length entries on SFL printed page 15:
  - SVKS000067 — M16×1.5×143 — Third Arm Bolt (Small), Tata 1312 only — **M19560-0200**.
  - SVKS000069 — M16×1.5×174 — Third Arm Bolt (Big), Tata 1312 only — **M19570-0200**.
- [x] Verified the matching Grade 10 M16×1.5 Tata third-arm castle nut entry on printed page 20 (M91710-0200), already recorded on SVKS001009.
- [x] Added the two MPNs through the dated source-evidence manifest. Both remain suppressed from the visible PDP part-number row, title and meta description; Product JSON-LD carries the manufacturer identifiers.
- [x] Extended build validation and regression coverage to verify source-file checksum, catalogue page reference, exact SKU identity and dimension equality before applying either MPN.
- [x] Updated measured MPN coverage to **1,903 / 2,068 products (92.0%)**, with **165 remaining gaps**.
- [ ] Continue the remaining 165 only from exact manufacturer/supplier evidence. SFL size-only overlaps are not automatically assigned where the catalogue distinguishes A/F, locking, head-profile, grade or vehicle-specific variants.
- [ ] Keep PR #291 Draft. The catalogue release gate remains separate from draft preview, regression and performance checks.

Source provenance: uploaded `SFL.pdf`, SHA-256 `f6af4ba895402db31f748770b9a83f40a4742aa3eb6a9b6a44a4370a9bbfd55d`, printed pages 15 and 20.


## 19 December 2026 — compose TVS wheel-kit MPNs from bolt and nut component numbers

- [x] Identified three SFL wheel-bolt-and-nut SKUs with separate component references.
- [x] Set `manufacturer_part_number` to `{bolt part number} + {nut part number}`:
  - SVKS000811 — `M23090-0200 + M01510-0200`.
  - SVKS000812 — `M15970-0200 + M85900-0200`.
  - SVKS000813 — `M22470-0200 + M85900-0200`.
- [x] Preserve existing Souviks/SFL assembly references in `part_number`.
- [x] Mark composite MPN records so Product JSON-LD uses the composite value, without changing visible Part Number text.
- [x] Add manifest, dimension, component-pair, locale and structured-data regression coverage.
- [ ] Keep SVKS000814 and SVKS000815 as assembly-only references until separate component MPNs are explicitly documented.
- [ ] Continue to keep PR #291 Draft and do not release while the GitHub approval gate remains active.


## Product-fitment accuracy correction — 19 December 2026 (historical source finding; owner decision superseded the mapping removal on 25 December)

- [x] Reconcile the TVS Girling 29068161 part-number evidence. Supplier/invoice evidence identifies a Tata TML / LPO-series assembly but does not specify the exact LPT chassis/model or clutch-actuation configuration.
- [x] Stage a bounded product description that preserves the TML/LPO source and exact-variant caveat.
- [x] On 25 December 2026, the owner instructed that SVKS000484 remain a separate product and receive Tata LPT as an additional family-level catalogue application. The supplier qualification remains in the description; the family label must not be treated as proof of fitment to every LPT series/variant.
- [ ] Verify the regenerated English, Hindi and Bengali PDPs and Tata LPT page after the new compatibility overlay runs.


## TVS Girling 29068117 fitment reconciliation — 19 December 2026 (historical source finding; owner family-level addition approved 25 December)

- [x] The supplier part-number index identified TVS Girling 29068117 as a clutch master-cylinder assembly for Tata 2515 / Tata 3515. The 19 December correction preserved those exact model labels.
- [x] On 25 December 2026, the owner approved Tata LPT as an additional family-level application while retaining Tata 2515 and Tata 3515. The product remains a separate stock record; the broader family label does not replace its precise existing model applications.
- [ ] Do not merge or canonicalize the two product URLs until the separate internal inventory records and different selling prices (₹1,249.00 and ₹1,334.75) are reconciled.


## Supermetrics GSC connector verification — 20 December 2026

- [x] Verified the Google Search Console source `GW` is authenticated for `sc-domain:souviks.co.in` through Supermetrics.
- [x] Retrieved 90-day English landing-page performance and page-filtered query samples for Tata Signa, TVS Girling, Tata Genuine Parts and TVS Girling 29068161; evidence and query limitations are recorded in `docs/seo/supermetrics-gsc-capability-check-2026-12-20.md`.
- [x] Inspected the complete connector field inventory (64 fields). It exposes Search Analytics and Sitemaps data, but no Links-report dimensions or report type. The absence is connector/API scope, not a connection failure.
- [ ] Export GSC UI Links tables (Top linking sites / Top linked pages / Top linking text) using the property link recorded in the backlink baseline. Then reconcile root domains and live source/target URLs against a current third-party backlink dataset.
- [ ] Prepare a reviewed Tata Signa Parts Identification & RFQ Checklist as a link-worthy asset. GSC query demand informs its topic; it must not become a downloadable live price list or reveal private/internal SKUs.

## Backlink and external authority work — 20 December 2026

### Completed in this working phase

- [x] Created a Souviks project in OpenSEO and ran a current DataForSEO backlink overview/profile for souviks.co.in. The provider reports 10 backlinks across five source pages on one referring domain; all five displayed rows are nofollow and lead to the AgentTru.st machine-discovery listing.
- [x] Reconciled the agent-card host variants against the repository redirect contract: apex, w, ww, ww2, wwe, wwww and qqq aliases are routed to the canonical www host. The DNS/custom-domain/TLS bindings remain infrastructure-side checks.
- [x] Added a same-provider 20 December competitor backlink comparison for Souviks, PartsDeal and Trendy. CV Spares returned no usable profile data and is marked unbenchmarked, not zero.
- [x] Audited public citation inconsistencies on Justdial and BharatiBiz. Justdial attaches Souviks to a Rear Hatchback Hinge Kit/Hatchback Vehicles; BharatiBiz displays a phone, email and hours different from the official contact page.
- [x] Requalified local and industry prospects. The BCC&I MSME Business Directory is the top local citation prospect, subject to written eligibility/fee/website-link confirmation. DCCI's public member page is visibly stale (2015–16); ICC fees and terms must be confirmed; MotorIndia is a relevant technical/editorial target, but its advertised contact route is for paid advertising.
- [x] Created or refreshed backlink, competitor benchmark, authority-outreach, GSC link review and index documents. No directory edits, external outreach, membership application, spend or paid link placement has been initiated.

### Remaining owner-side / connected-account gates

- [ ] Export GSC Links UI tables for Top linking sites, Top linked pages and Top linking text from property sc-domain:souviks.co.in. Supermetrics Search Analytics is authenticated but does not expose Links fields; OpenSEO's newly created project currently has no Google account connected; the authenticated browser session does not have Search Console open.
- [ ] Verify Cloudflare DNS/custom-domain and TLS bindings for the documented legacy aliases. The code's 301 routing is verified; DNS control-plane state is not available in the current connected tools.
- [ ] Correct the Justdial product/category mapping and BharatiBiz NAP only after the owner confirms canonical business data and provides owner-level listing access. Google Business Profile is not connected to the publishing profile.
- [ ] After the directory terms are documented, decide whether BCC&I MSME listing has genuine business value and whether the profile should be submitted. Do not submit before eligibility, fee, data fields and owner approval.
- [ ] Obtain a reconciled referring-domain export. The OpenSEO competitor comparison has provider total-count mismatches: PartsDeal headline 72 vs referring-domain table 66; Trendy headline 237 vs table 206. Treat both as vendor estimates pending a full data export or second provider.

**Status:** the third-party backlink snapshot and prospect research are now substantially complete. The first-party GSC Links export, live DNS/TLS verification and owner-controlled profile corrections remain blocked by missing connected account access—not by a lack of research or code changes. Keep PR #291 Draft.

## GSC Links sample reconciliation — 20 December 2026

- [x] Inspected the owner-uploaded `souviks.co.in-More sample links-2026-12-20.csv` export.
- [x] Confirmed it contains four `Linking page` values, exactly matching all four rows in the 15 December `Latest links` sample: two pages on the Souviks-labelled Cloudflare Pages preview host, one Sunaam directory page and one Facebook profile.
- [x] Recorded the second export in `docs/seo/backlink-baseline-2026-12-20.md` and `docs/seo/gsc-links-review-2026-12-15.md`.
- [ ] Still obtain Top linking sites, Top linked pages and Top linking text UI exports. The new More sample links file does not contain destination URLs, anchors, link attributes or crawl dates, and adds no new source page/hostname to the previously examined sample.

**Counting rule:** do not add the two CSVs together as eight unique linking pages. The 20 December file is a second export of the same four source pages; it is evidence of repeated sample presence, not backlink growth.

## 20 December 2026 — SFL residual MPN sweep and manifest reconciliation

- [x] Rechecked the full uploaded SFL catalogue's remaining HCV, Tata LCV, passenger-car and tractor fastener references against the current active catalogue index.
- [x] Recomputed the no-identifier queue from the PR branch using the correct definition (both `part_number` and `manufacturer_part_number` blank): **165 / 2,068 active products**, including 81 TVS Girling and 82 Fasteners & Hardware products.
- [x] Reconciled all six records in `assets/data/product-mpn-evidence-2026-12-19.json` against source product records and the generated catalogue index. The three composite bolt-and-nut MPNs retain their original assembly part numbers and use bolt-plus-nut order.
- [x] Recorded the additional exact-dimension but variant-ambiguous SFL overlaps in `docs/seo/mpn-gap-review-2026-12-19.md`. These remain blank: generic M10 joint bolts (A/F and nut variants unresolved), generic M14 hanger bolts/nut (application/locking type unresolved), M16 generic nut (castle profile/grade unresolved), M16x1.5x100 generic bolt (Eicher rim application unproven), and M16x1.5x50 generic bolt (Spicer crown-bolt identity unproven).
- [x] Reviewed Tata LCV, Tata Ace, passenger-car and tractor sections; no further exact product identity + dimension + application match was supported.
- [ ] Continue the remaining 165 only from exact manufacturer/supplier evidence. Do not assign the closest same-size catalogue reference or infer manufacturer numbers from HSN/stock references.
- [ ] Keep PR #291 Draft; the latest docs-only change is not a generated catalogue build or a CI verification.

## 20 December 2026 — Tata Signa identification resource and route audit

- [x] Revalidated the active Tata Signa catalogue cohort in the generated index: **96 product records across 10 categories**. Category counts: Suspension & Steering 55, Bearings 11, Electricals 7, Filters 6, Clutch Parts 6, Brakes 4, Engine Components 3, Air System 2, Cooling System 1 and Fasteners & Hardware 1.
- [x] Checked price completeness in that cohort: 94 records have a positive catalogue `selling_price`; two do not. Treat this as an internal 20 December snapshot, not a static public price assertion.
- [x] Confirmed the current PR tree contains the Tata Signa vehicle page, all ten relevant category HTML routes and all 96 matching English product-detail HTML files. The contact page links to the Request a Part route `/en/request-part`.
- [x] Updated `docs/seo/content-drafts/tata-signa-parts-identification-checklist.md` with the complete supported category destinations and dated internal coverage snapshot. The copy keeps chassis/VIN information in a private enquiry channel and avoids static prices, internal SKU disclosure, universal fitment and manufacturer-authorisation claims.
- [ ] Obtain a named qualified commercial-vehicle parts reviewer for the fitment and vehicle-identification wording.
- [ ] Confirm the private enquiry flow does not send chassis/VIN values to analytics or public-facing logs.
- [ ] Obtain owner approval for placement on the existing `/en/vehicles/tata-signa` page; no new route or public content has been created.
- [ ] After approval, run live mobile/accessibility/link QA and verify the RFQ submission journey. Do not treat repository HTML existence as proof of live form success.

**Publication status:** internal draft only. No live page, metadata, sitemap, analytics or public downloadable asset was changed.

## 20 December 2026 — Owner-confirmed bolt grade and A/F variant

- [x] Recorded the owner's clarification that the held bolt SKUs are property class **10.9**, hexagonal A/F head and **old A/F**.
- [x] Rechecked the SFL M10 old-A/F entries: B00941020-0200 and B10303520-0200 are bolt-and-nut assemblies; they must not be copied into the M10 bolt-only product records as standalone MPNs.
- [x] Identified M09412-0200 as a separate M10 × 1.5 × 30 propeller-shaft bolt in the TVS Auto Hex List, but left it unassigned because the Souviks record does not identify that application.
- [x] Rechecked the M14 × 1.5 × 50/60/75 hanger-bolt alternatives. The 202-series version found in a supplier listing is Grade 8.8, so it is not selected for the owner-confirmed Grade 10.9 items. The 212-series remains a candidate only; the available SFL catalogue does not document the grade-to-series mapping clearly enough to promote it.
- [x] Removed the M16 × 1.5 × 100 Eicher rim-bolt candidate because its SFL illustration shows a rounded rim-bolt head rather than the confirmed hexagonal A/F type.
- [x] Retained the M16 × 1.5 × 50 Spicer crown-bolt candidate as unassigned because exact dimension and head style do not independently establish the Souviks product's crown-bolt application.
- [ ] Obtain the manufacturer's/authorized supplier's component-level reference for the M10 bolt-only items and direct grade confirmation for the M14 212-series hanger bolts before populating any further MPN.
- [ ] Keep bolt-only and bolt-and-nut assembly identities separate; when an assembly's two component MPNs are documented, compose the manufacturer MPN as bolt number + nut number, while retaining the assembly reference in `part_number`.

**Catalogue effect:** no product records or MPN manifest entries were changed by this clarification. The no-identifier queue remains 165 / 2,068 active products.

## 20 December 2026 — Apply owner grade-priority rule to standard hex bolts

The owner set the selection order to **8.8 → 10.9 → 12.9** (interpreting “12 grade” as property class 12.9) for exact-match fasteners, retaining the previously confirmed **hexagonal old-A/F** requirement. This supersedes the earlier 10.9-only candidate hold recorded immediately above.

- [x] Checked SFL's Standard Hexagonal Head Bolt - 21 range: 8.8, 10.9 and 12.9 grades are supported; the documented M10/M14 old-A/F dimensions are 17 mm and 22 mm respectively; M16 is 24 mm A/F.
- [x] Verified the 212-series standard hex-bolt code as Grade 8.8 and the `0` A/F code marker as revised A/F. The matching old-A/F 212-series MPNs therefore meet the user's preference for the 8.8 grade and old-A/F geometry.
- [x] Added six exact size/code matches to the MPN evidence manifest:
  - SVKS000008 — M10 × 1.5 × 35 — `212103035-0201` — 8.8 — old A/F 17 mm.
  - SVKS000044 — M14 × 1.5 × 50 — `212143050-0201` — 8.8 — old A/F 22 mm.
  - SVKS000045 — M14 × 1.5 × 60 — `212143060-0201` — 8.8 — old A/F 22 mm.
  - SVKS000046 — M14 × 1.5 × 75 — `212143075-0200` — 8.8 — old A/F 22 mm.
  - SVKS000059 — M16 × 1.5 × 100 — `212163100-0200` — 8.8 — 24 mm A/F.
  - SVKS000070 — M16 × 1.5 × 50 — `212163050-0201` — 8.8 — 24 mm A/F.
- [x] Added a dedicated guarded validation path in `scripts/catalogue/build.py` for the six allowed SKUs, including exact MPN, product identity, brand, grade, head style, A/F, dimensions, code family and permitted evidence hosts. The identifiers remain in manufacturer_part_number and are suppressed from visible part-number/title/meta fields.
- [x] Kept SVKS000007 (M10 × 1.5 × 30) blank. The standard hex-bolt range begins at 35 mm for M10; the other 30 mm entries found are a bolt-and-nut assembly or a propeller-shaft-specific bolt and are not safe bolt-only matches.
- [x] Kept bolt-and-nut assemblies separate from bolt-only products. Where both constituent component numbers are documented, use `bolt MPN + nut MPN` and preserve the assembly reference in `part_number`.
- [ ] Confirm generated catalogue output, Product JSON-LD MPN values and visible Part Number suppression on the current CI build.
- [ ] Obtain the exact M10 × 1.5 × 30 standalone old-A/F hex-bolt code if SFL or the supplier has a component-level record; otherwise keep it blank.

**Updated audit baseline:** six additional manufacturer MPNs reduce the no-identifier queue from **165 to 159 / 2,068 active products**. TVS Girling reduces from 81 to **75**; Fasteners & Hardware reduces from 82 to **76**. This count uses both `part_number` and `manufacturer_part_number` blank as the gap definition. Existing assembly-reference products remain outside this 159-item queue.

## 20 December 2026 — Nine additional SFL standard-hex 8.8 MPN matches

- [x] Re-audited the remaining blank TVS Girling fastener SKUs against the SFL standard hexagonal-head bolt schedule and 25 June 2025 supplier stock list.
- [x] Applied nine further exact size/code matches under the owner's 8.8 → 10.9 → 12.9 grade priority, retaining old A/F where the SFL table distinguishes old/revised dimensions:
  - SVKS000009 — M10 × 1.5 × 45 — `212103045-0201` — 8.8 — old A/F 17 mm.
  - SVKS000010 — M10 × 1.5 × 50 — `212103050-0200` — 8.8 — old A/F 17 mm.
  - SVKS000011 — M10 × 1.5 × 60 — `212103060-0201` — 8.8 — old A/F 17 mm.
  - SVKS000027 — M12 × 1.5 × 45 — `212123045-0201` — 8.8 — old A/F 19 mm.
  - SVKS000029 — M12 × 1.5 × 50 — `212123050-0200` — 8.8 — old A/F 19 mm.
  - SVKS000032 — M12 × 1.5 × 60 — `212123060-0201` — 8.8 — old A/F 19 mm.
  - SVKS000066 — M16 × 1.5 × 125 — `212163125-0200` — 8.8 — 24 mm A/F.
  - SVKS000071 — M16 × 1.5 × 60 — `212163060-0201` — 8.8 — 24 mm A/F.
  - SVKS000072 — M16 × 1.5 × 75 — `212163075-0200` — 8.8 — 24 mm A/F.
- [x] For SVKS000029, used the SFL Parts Catalogue's exact M12 × 1.5 × 50 rear-hanger-bolt reference. Recorded it as component-code provenance only; did not add a Tata vehicle application to the generic Souviks product.
- [x] Extended the guarded `sfl_standard_hex_bolt_grade_match` build map with exact SKU, product name, MPN, grade, head, A/F, dimensions and source-host checks for all nine new items.
- [x] Extended Merchant Center readiness tests to cover all 15 standard-hex recoveries, their generated Product JSON-LD MPN values, source properties, and suppression from visible Part Number/title/meta copy.
- [x] Kept SVKS000007 (M10 × 1.5 × 30), SVKS000026 (M12 × 1.5 × 35), SVKS000028 (crown-bolt variant), SVKS000068 (M16 × 1.5 × 150 without an exact full part number), SVKS000015 and SVKS000078 unresolved.
- [ ] Verify the full catalogue generation and Merchant Center readiness test on the latest head. The previous six-record generation passed; this nine-record extension requires its own completed build.

**Expected post-build MPN baseline:** **1,918 / 2,068 active products** with a part number or source-backed manufacturer MPN; **150 expected to remain without either**. TVS Girling's blank-MPN queue is expected to be 66 and Fasteners & Hardware 67. The evidence manifest contains 21 records, including 15 standard hex-bolt MPNs. The last completed generated index still shows 159 gaps (the first six standard-hex additions); the latest nine-record extension is awaiting generated-output and Merchant Center CI confirmation. PR #291 remains Draft and unmerged.


## Product snippet CTR review — 21 December 2026

- [x] Queried the authenticated GSC property through the read-only Supermetrics connector for 18 selected high-impression product URLs over the last 90 days, using finalized Search Analytics results. The page-level result was served from the connector cache at 10:49:47 UTC on 21 December.
- [x] Recorded page-level clicks, impressions, CTR and average position plus visible query samples for the priority clutch sets, filter products, 29068117/29068161 cylinders, Leyparts clutch disc, TVS air spring, WABCO relay-valve kit, Bosch filter kit, Tata crown-wheel/pinion, DEF, Fenner V-belt, Tata water pump and Fleetguard LF19662.
- [x] Confirmed the new priorities: Tata water pump 886720000003 (0.30% CTR; position 8.04), Tata crown wheel 886335000005 (0% CTR; position 6.03), Fenner 4PK-986SPV (0.72%; position 8.99), Tata DEF 886399000003 (1.13%; position 7.98) and Tata fuel-filter spin-on 278609990141 (2.20%; position 6.12).
- [x] Confirmed the branch-side source corrections for DEF 886399000003 (DEF/SCR description; no unsupported Universal fitment) and TVS Girling 29068161 (TML/LPO-series description). The supplier source still does not identify an exact Tata LPT chassis/variant; the 25 December owner-approved Tata LPT label is a family-level catalogue application only.
- [x] Implement seven guarded, per-SKU English meta-description overrides: 886720000003, 4PK-986SPV, 886399000003, 885425102829, 886335000005, 278609990141 and TVS Girling 29068161. The generator validates SKU, brand, exact part number and 70–158 character length; generator tests and rendered-output assertions cover their key identity/fitment terms. The 29068161 snippet now names the clutch hydraulic system and retains the TML/LPO variant check without reintroducing Tata LPT fitment. Added an eighth, for WABCO 300003079, after reconciling the exact supplier invoice name with WABCO's “Kit: Valve” repair-kit description and Ashok Leyland 704 cc flange-mounted compressor listing. Added a ninth, for TVS Girling SIAS7705, after aligning the product description with the RLM48-30 Main Air Spring listing for Tata Motors HDT (16 Wheel). Added a tenth, for Fleetguard LF19662, using a fluid-neutral matching-housing description and preserving the separate OEM/manufacturer references without implying fuel/oil classification or FS19662 interchangeability. The stale braking-system description is removed; the four existing vehicle labels, product price, HSN and GST are not changed. The exact supplier-backed Relay Valve Kit title is retained; the description and snippet now carry the documented compressor-family context and require kit-content/configuration confirmation. No HSN, price or vehicle mapping was changed. Added an eleventh override for Tata Genuine Parts 278803990113 after GSC showed 25 impressions for “Tata Ace piston ring price”, 13 for “Tata Ace rings price” and 17 for “Tata Ace ring price”. The 144-character snippet places “Tata Ace piston ring” beside the exact reference, retains BS3/BS4 and confirms engine code/ring grade; recorded vehicle mapping remains unchanged.
- [x] Documented the expanded 18-page cohort, query anomalies and scope guardrails in [product-snippet-ctr-review-2026-12-21.md](product-snippet-ctr-review-2026-12-21.md). Search Console's anonymised `(unknown)` rows prevent complete query attribution; they are not search terms.
- [x] Added exact WABCO 300003079 generated-output assertions for title, part number, Open Graph/Twitter descriptions and source-bounded visible technical context.
- [x] Added exact SIAS7705 snippet and generated-output assertions for the RLM48-30 main air-spring application; test rejects the stale braking-system copy. Exact model/vehicle mappings remain unchanged pending separate fitment evidence.
- [x] Added Fleetguard LF19662 meta-description and rendered-output assertions; the 158-character snippet preserves the branded part number and matching-housing requirement without inferring fuel/oil circuit or interchangeability.
- [x] Added Tata Genuine Parts 278803990113 search-snippet and generated-output assertions for the exact Tata Ace piston-ring query intent and BS3/BS4 scope. No vehicle, HSN or price data changed.
- [x] Added the twelfth guarded snippet for Tata Genuine Parts 885418032516, identifying the exact set references 9902/9904/9916 and requiring engine/housing checks. Long PDP copy is source-bounded to Tata e-Dukaan and Bosch data; it deliberately does not guess individual filter media. Documented the separate Fleetguard 826107400 record that carries 885418032516 only as an MPN/OE reference; no merge or redirect was made.
- [x] Added a guarded Premium Grease 5 kg snippet and long description for SVKS000770 after the user confirmed that this product is distinct from SVKS000556 Superior Grease. Copy states only the confirmed Premium family and 5 kg pack size; it asks buyers to verify code and grade on the current pack label and does not assert chemistry, NLGI grade or performance claims. The catalogue reference collision remains open for supplier evidence; generated output and CI remain pending.
- [ ] Verify current-head generated EN/HI/BN output, Product JSON-LD, Open Graph/Twitter metadata, visible vehicle rows and regression after the automatic validation chain runs. This includes the new 885418032516 Tata filter-set long description and snippet; its separate Fleetguard product identity must remain intact. No PR #291 product title, catalogue part number, MPN, price, HSN or vehicle mapping has been changed by these SEO snippet updates; public PDPs and production remain unchanged.


## Priority category and entity landing-page CTR review — 21 December 2026

- [x] Refreshed page-level GSC metrics for the five approved English categories, TVS Girling and Tata Genuine Parts brand pages, and Tata Signa, Tata LPT and Tata Ace vehicle pages using the last-90-day finalized Search Analytics snapshot.
- [x] Recorded the visible query sample and anonymisation limits in [priority-landing-page-ctr-review-2026-12-21.md](priority-landing-page-ctr-review-2026-12-21.md).
- [x] Found and corrected the Clutch Parts meta-description truncation defect: the generic generator fell back to only its top subcategory when three/two subcategory phrases exceeded the character limit, despite the canonical category containing 83 items across multiple groups.
- [x] Added localized Clutch Parts category descriptions in English, Hindi and Bengali, covering assemblies, boosters, covers, discs and kits; added unit and generated-HTML regression assertions.
- [x] Corrected the Clutch Parts meta-description locale dispatch so Hindi and Bengali use their intended copy branches instead of falling through to generic category text. The three-locale exact-output test is present; execution remains pending.
- [ ] Verify generated EN/HI/BN category metadata, Open Graph/Twitter description and rendered output on the scheduled candidate validation.
- [x] Added query-supported category quick-navigation priorities: Clutch Assembly and Clutch Kit for Clutch Parts; Slip Yoke, Cross Joint and Drag Link for Suspension & Steering. The code links only to groups already present in the catalogue galleries, with regression tests checking order and target existence. Generated EN/HI/BN output and automated validation remain pending. The Filters English meta description was also aligned to the observed “truck filters india aftermarket” query by using “truck filter parts in India”, without applying an unverified blanket aftermarket label.
- [x] Refreshed Tata Genuine Parts page queries and matched the strongest visible part-number searches to the exact catalogue records. Retained category links for Clutch Parts, Engine Components, Filters and Brakes and application links only to indexed Tata Ace, Tata Magic and Tata LPT pages; did not infer unsupported vehicle fitment or Tata authorisation.
- [x] Reviewed direct Tata Ace page/query data: `KF5110` resolves to the KFL I.J. Cross recorded for Tata Ace under Cross Joint; `885425092829` resolves to a Tata Genuine Parts Clutch Assembly recorded for Tata Ace and Tata Magic. Existing category order remains appropriate; accessories queries were not treated as spare-parts fitment.
- [x] Updated the Tata Ace English title to `Tata Ace Spare Parts Catalogue | Souviks` and refined its bounded meta description to identify active catalogue listings, part numbers and exact variant/year/engine checks. Added title and snippet regression assertions; automated execution remains pending.
- [ ] Publish the Tata Signa identification checklist only after a qualified reviewer, enquiry-data privacy check and owner approval.

**Evidence limits:** the page-level snapshot is a relative 90-day report and several pages have large anonymised `(unknown)` query rows. The report does not claim that visible query samples fully explain page-level clicks/impressions or establish a causal CTR change.


- [x] Reviewed TVS Girling 29066426 page against GSC and exact-reference supplier data. Identified product-name/description family (Tata 407/608/609/709) versus generic `Tata LPT` vehicle-field mismatch and documented the 2025 MRP-list / reseller evidence.
- [ ] Resolve 29066426 product-level fitment and existing LCV page-indexing policy together in a dedicated product-data PR; do not mix it into PR #291 or create/index LCV pages as a side effect.

## GitHub Actions automatic validation — 21 December 2026

- [x] Confirmed that the repeated `action_required` states were created by generated PR updates authenticated with the default `GITHUB_TOKEN`; the affected runs contained no jobs and were not test passes or failures.
- [x] Converted Final Regression Matrix, Secret Scan, JavaScript Architecture, Business/Accessibility and PR Preview Performance into reusable `workflow_call` workflows that accept an exact candidate SHA.
- [x] Updated SEO Draft Category Preview to capture the generated candidate SHA and run the reusable draft validations in the same parent workflow run; it does not require a personal access token.
- [x] Opened separate infrastructure PR #297 from branch `ops/seo-pr291-validation-poller-2026-12-21`. It polls PR #291 every 5 minutes, runs the reusable validations against the newest commit, and posts one aggregate check on the exact PR head.
- [x] Added a guard so a completed candidate is not repeatedly re-run; a new commit is picked up automatically. A manual `workflow_dispatch` with `force_run=true` is available for a same-SHA retry.
- [x] Reviewed and squash-merged infrastructure PR #297 into `main` on 21 December 2026 (merge commit `618a6174f3f30a62271cdab827314f5d2ab7536f`).
- [x] Verified GitHub lists the scheduled workflow as active (`.github/workflows/seo-pr291-auto-validation.yml`, workflow ID `462495541`, cron `*/5 * * * *`).
- [ ] Verify the first scheduled execution and the aggregate `SEO PR 291 Automated Validation` check on the exact current PR head. No first scheduled run had appeared at the latest check; end-to-end operation is not yet claimed.

**Release control:** PR #291 remains Draft. The Catalogue PR Release Gate stays separate and does not run while this SEO PR is Draft. The scheduled validator does not push to the PR branch, change product data, merge the PR, or deploy to production.


## PR #291 branch reconciliation — 21 December 2026

The SEO branch remains materially divergent from `main` (latest comparison before the WABCO documentation/code additions: 338 commits ahead and 42 behind), with the common ancestor at `0023d9ebb036f2652659d1aa63128e1baa691056`. This is a material divergence across generated catalogue, product and entity-page files. Keep PR #291 Draft. Do not merge `main` into it by a broad automatic merge or deploy the branch until the candidate diff is reviewed and branch-specific changes are reconciled without overwriting newer catalogue data. The scheduled poller validates the exact current head; it does not resolve branch divergence.


## Brakes and Bearings category review — 21 December 2026

- [x] Refreshed page-only and page/query GSC results for Brakes (484 impressions; 1.03% CTR; average position 12.90) and Bearings (196 impressions; 1.02% CTR; average position 20.01). Visible query samples are partial because GSC anonymises some rows.
- [x] Matched the category descriptions to the live catalogue: Brakes has 412 active items across Brake Lining, Brake Valve, Brake Chamber and other groups; Bearings has 161 across Kingpin, Taper Roller, Center and Clutch Release Bearing groups.
- [x] Added bounded EN/HI/BN meta descriptions for both categories and exact unit/rendered-output assertions for standard, Open Graph and Twitter metadata. No title or gallery order change was justified by the current query sample. Added catalogue-count-backed EN/HI/BN hero copy for their highest-coverage real product groups, with regression checks for the generated introductions.
- [ ] Verify regenerated EN/HI/BN category HTML and the new unit/rendered-output tests on the current PR #291 head. The descriptions are staged in source; no generated pass is claimed.


## Generated-output regression repair — 21 December 2026

- [x] Inspected exact-head automated run `50855978304` at pre-fix candidate `b331be9f77b74d1c9ecb125380beb6cc9082c9a6`. The generator built 2,068 active catalogue products across three language page sets (6,204 PDPs). Category title/description, Brakes/Bearings hero/meta, localized entity descriptions, vehicle SEO output, and the full regression matrix passed.
- [x] Isolated the only failure in the generated priority-PDP metadata suite to two test/metadata mismatches: the Fenner `4PK-986SPV` fixture omitted `required_title_terms`, while the Texspin grease fixture expected full long-description claims to appear in the 158-character meta description.
- [x] Added the Fenner `V Belt` title assertion and corrected the Texspin test boundary. After the user confirmed the two separate grease families, the Premium 5 kg snippet was updated to identify Premium Grease without claiming an unverified product code, chemistry, NLGI grade or performance interval. Current generated output and CI for the latest candidate remain pending.
- [x] Committed the snippet correction as `74362ecdd20f88b0f8c593bb913edfb54d7a84eb` and test correction as `b1138667b87ddcd133b2c277bd06a3f838d1d1e5`.
- [ ] Validate the updated candidate and inspect generated EN/HI/BN PDP output, Product JSON-LD, social metadata and Merchant Center readiness. Run `50855978304` validates the prior SHA only; no pass is claimed for the updated head yet.

**Current release state:** PR #291 remains Draft and unmerged. The corrected metadata/test commits do not alter product identity, price, HSN, GST, availability or vehicle mapping. The scheduled validator is configured for a five-minute polling interval; the latest commit still needs its own aggregate check.



## Texspin grease product-family and reference-collision audit — 22 December 2026

- [x] Compared the Souviks product import and price list against dated Narayan Motors/Texspin dockets. Historical nomenclature distinguishes TXL1-…IP+ Premium Grease from TXL3-…SG+ Superior Grease.
- [x] User confirmed that `SVKS000556` is 5 kg Superior Grease and `SVKS000770` is 5 kg Premium Grease. They are distinct products and must not be merged or redirected.
- [x] Identified the repeated TXL3 5 kg catalogue reference as a reference collision, not a duplicate-product signal. SKU `SVKS000769` has a separate TXL3 10 kg reference paired with a TXL1-style Premium name.
- [ ] Obtain current pack-label photos and supplier invoice confirmation to correct the Premium 5 kg and 10 kg catalogue references. Preserve both product records, current URLs, prices and stock.
- [ ] After reference confirmation, coordinate title, metadata, Product JSON-LD and Merchant Center/feed identifiers while keeping the Premium and Superior 5 kg pages separately indexable with self-canonicals.

**Decision:** source review completed; physical-stock and supplier confirmation remain a release gate. Keep the two 5 kg records separate until that evidence is available.


## Live measurement and category implementation refresh — 23 December 2026

- [x] Refreshed Search Console Web performance for ten priority category, brand and vehicle URLs using exact page filters. The current 28-day request returned finalized daily coverage through 20 December. The weakest category CTRs in this set are Clutch Parts (0.20%; 1/509), Suspension & Steering (0.00%; 0/524) and Filters (0.36%; 3/827). Page totals, query samples and suppression/cache caveats are recorded in [the refreshed live measurement pulse](live-measurement-pulse-2026-12-16.md).
- [x] Refreshed the production GA4 event pulse for the last 30 days. This records interactions and ecommerce funnel activity but no `purchase` rows or transaction/purchase-revenue values in the returned report. Clicks, form starts, submissions and cart activity are not treated as confirmed leads or sales.
- [x] Ran privacy-minimised aggregate queries on the first-party sales funnel. The database currently contains two received RFQ/lead records (latest 5 October 2026) and eight orders (three paid/processing, five failed/cancelled; latest 22 October 2026 04:52 IST). No new rows were recorded in the two checked December windows. This is not evidence that there were no offline enquiries or sales.
- [ ] First-party/GA4 event reconciliation is not closed: after the code is deployed, a controlled owner-approved RFQ test must verify successful persistence, email result and the agreed GA4 lead event. A controlled payment test must verify `purchase` only after server-confirmed paid status. No production test enquiry or payment was submitted for this refresh.
- [x] Added catalogue-count-guarded Clutch Parts category hero copy in English, Hindi and Bengali (83 active listings) and updated all three meta descriptions to reflect the actual highest-count groups: master cylinders, release bearings, plates, covers, kits and assemblies. The regression fixture now matches the current 18-subcategory distribution rather than an outdated synthetic mix.
- [ ] The updated Clutch Parts output and localized-copy tests are awaiting the current generated-candidate workflow. The code change is staged only; no production publication is claimed.
- [ ] URL Inspection/Google-selected canonical evidence, complete mobile/desktop page-level CWV, Merchant Center account/item diagnostics and a full current referring-domain baseline remain open. See the measurement and audit registers rather than inferring completion from the fresh Search Console export.

**Release boundary:** PR #291 remains Draft. The category update and refreshed measurement do not approve H1/public content changes, new Knowledge Centre routes, outreach/spend, Merchant Center activation, production deployment or merge.


## Fresh evidence and validator correction — 24 December 2026

- [x] Refreshed page-filtered Google Search Console Web data for 26 November–23 December (28 days). The five priority category CTRs are Filters 0.36%, Brakes 0.88%, Bearings 0.68%, Clutch Parts 0.19% and Suspension & Steering 0.00%. Tata Genuine Parts is 0.88%, TVS Girling 1.37%, Tata Signa 1.60%, Tata LPT 1.13% and Tata Ace 0.96%. Full page totals and query caveats are in [the live measurement pulse](live-measurement-pulse-2026-12-16.md).
- [x] Refreshed the production-host GA4 event view for 17–23 December. It returned 823 page views, 343 item views, 107 searches, 34 form starts, 9 add-to-cart events, 6 Request-a-Part clicks, 5 generic form_submit events, 4 WhatsApp clicks and 2 phone clicks. No request_part_submit, generate_lead or purchase event rows were returned; transactions and purchase revenue were zero. This is a measurement gap, not proof of zero enquiries or orders.
- [x] Rechecked Merchant Center account 5847229759 through the authenticated read-only Supermetrics connection. Its 2,053 item records comprise 699 IN_STOCK, 632 OUT_OF_STOCK and 722 with no availability. The Hindi IN feed still has 631 OUT_OF_STOCK rows; the English IN feed has 722 missing availability values. Diagnostics show 3,575 missing-availability products per affected destination and 235 landing-page-pending-crawl products per destination. These are destination-specific issue counts, not unique-product totals. The feed/account cannot be changed through this reporting connection; see [the live audit](merchant-center-live-audit-2026-12-23.md).
- [x] Fixed the structured-data audit's hard-coded 22 December manifest date. It now accepts a valid ISO date while rejecting malformed dates; this preserves the 23 December review evidence in the identity-suppression manifest. Commit: 7cdd9c35e3f06b292e9511c349f2d84a1a5111e1.
- [ ] Run and pass the generated Product/BreadcrumbList audit and the complete exact-head preview/automated validation after that fix. Passing checks on an earlier SHA are not evidence for the new head.
- [ ] Finish the feed-side availability reconciliation and feed refresh through the actual Merchant Center source; confirm shipping/returns/account health directly in Merchant Center.
- [ ] Finish URL Inspection and Google-selected canonical checks, post-deployment GA4 RFQ/email verification and server-confirmed purchase instrumentation, complete backlink inventory, and mobile/desktop field Core Web Vitals.
- [x] Record the 25 December owner decisions: priority content and H1s, keyword-to-URL strategy, four guide drafts, unrestricted use of verified public part references, global export horizon, non-paid partnership outreach, ₹0 cash budget and confirmed business identity.
- [ ] Complete Souvik Sadhu's assigned source/claim review for the four guides and remaining source-led assets; verify exact fitment evidence and asset rights. This procurement/source review is not engineering certification.
- [ ] Keep all paid activity on hold until a separate cash budget is approved.

**PR #291 branch integrity — 24 December:** the last exact compare against main, taken immediately before this ledger update, reported 513 commits ahead and 37 behind, with a 9,229-file PR diff (1,335,250 additions and 97,346 deletions). These are dated snapshot figures, not a live counter; subsequent ledger commits add further commits to the head. GitHub reports the PR as not mergeable. This is broader than the SEO-only work and contains catalogue/generated output; keep the PR Draft and do not merge or broadly rebase until a controlled branch reconciliation preserves newer main/catalogue state. The latest validator fix does not resolve this divergence.

**Release boundary:** PR #291 remains Draft and unmerged. The measurement refresh and audit repair do not authorize publication, external outreach, paid activity, Merchant Center changes or production deployment.

## Validation follow-up — 24 December 2026

- [x] Corrected a second false failure in `scripts/audit/structured_data.py`: a suppression record may legitimately have no identified conflicting SKU when the reference is unverified rather than proven duplicated. A conflicting SKU remains mandatory evidence when the manifest supplies one; its catalogue identity, name, brand and part reference are validated. Both Texspin suppression records were checked against the branch catalogue.
- [x] Removed all five trailing-whitespace lines identified by the exact-head `git diff --check` failure in `docs/seo/live-measurement-pulse-2026-12-16.md`.
- [x] Rechecked both corrections in the committed source and manifest. Code commit: `c77ded1e12a15b1f11fe84836810595dede91b67`; whitespace cleanup commit: `8e0671c5fbbeec1d9f49d39fe181d1810e9ceab8`.
- [ ] Run the exact-head generated-candidate validation, structured-data/Product/BreadcrumbList audit, full regression and preview checks. The latest scheduled validator on 24 December skipped its downstream jobs because the prior aggregate result for an older PR head was already completed; it is not a pass for these fixes.
- [ ] Diagnose the separate preview-performance failure recorded on the earlier candidate: its diff-validation job failed on trailing whitespace in the measurement report, while the generated-candidate job failed at Product/BreadcrumbList structured-data validation. The first failure is corrected above; the preview must be rerun to confirm the second correction resolves the schema issue.

**Branch safety:** no rebase, force-push or merge has been performed. The last exact comparison against `main`, before this ledger update, showed the SEO branch 517 commits ahead and 37 behind, with 9,229 files in the PR diff. This broad generated/catalogue divergence remains a release blocker; refresh must preserve current `main` catalogue, checkout, price-history and workflow changes.

**Current release state:** PR #291 remains Draft, unmerged and not mergeable. A green result from another SHA or a scheduled run that skips its validation jobs must not be treated as completion.

## Cloudflare Pages build parity — 25 December 2026

- [x] Compared the failed PR branch deployment for `5711d98` (24 December 08:22 UTC) with the current deployment configuration on `main`. Main contains the 23 December fix `5442826`: it adds `.nvmrc` pinned to Node 24 and changes the `build:pages` script to `npm run build:js`. PR #291 still lacked `.nvmrc` and invoked the older `scripts/deployment/prepare_pages_output.mjs` staging script.
- [x] Applied the same Node/runtime and build-command settings to the PR branch. The existing `.node-version` pin (24.22.1) and older staging script are retained; the package no longer invokes the staging script.
- [x] Confirmed Cloudflare Pages deployed current `main` head `ce79c01` successfully on 25 December 2026 at 06:43 UTC. The previous failed PR branch check is therefore not evidence of a current Cloudflare-wide outage.
- [ ] Confirm the new PR branch deployment on this updated head. The old `5711d98` failure predates this branch's configuration parity and is not the result of this fix.
- [ ] If the new preview still fails, inspect the Cloudflare build log; GitHub's check summary does not include the failure reason.

**Deployment boundary:** This update targets the PR branch only. No merge, rebase, force-push, production deployment or Cloudflare dashboard setting change was made.


## Cloudflare Pages file-limit remediation — 25 December 2026

- [x] Read the Cloudflare deployment log for `f041d73`: no Build command was configured, so Pages skipped the build and attempted to upload the repository root.
- [x] Reconciled the repository file tree against the Pages Free-plan 20,000-file cap. PR #291 has 21,274 tracked files; after the 1,252 `node_modules` files Cloudflare excludes, the root still has 20,022 files. Current `main` has 21,217 tracked files and 19,965 after the same exclusion, which explains why main deploys while the PR preview exceeds the cap by 22 files.
- [x] Changed the PR `build:pages` command to run the JavaScript build and then stage the allowlisted public payload. Its `--in-place` mode restores only public site files/directories in the configured root output workspace, removes repository-only files (docs, scripts, dependencies and config), and preserves `/functions` for separate Pages Functions compilation. It also verifies the final root file count against the Pages limit.
- [ ] Cloudflare project setting still requires a Build command: set **Build command** to `npm run build:pages`. Keep the existing repository-root build output directory and root directory unchanged; this implementation sanitizes that root during the build and does not require a dashboard output-path change.
- [ ] Retry the latest preview after the Cloudflare Build command is saved. Confirm the log shows the build command executing and the sanitized file count below 20,000, then verify the generated preview and Functions.

**Production safety:** no Cloudflare dashboard setting was changed from this session. Setting the project-level Build command applies to production and preview builds: current `main` already exposes `build:pages` as the JavaScript build, and its root file count is below 20,000. After PR #291 is eventually integrated, the in-place allowlist staging logic becomes available on main as well. No production deploy, merge or branch reconciliation was performed.

Cloudflare references: [Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [Pages limits](https://developers.cloudflare.com/pages/platform/limits/).


## Cloudflare Pages output-directory correction — 25 December 2026

- [x] Rechecked the repeated Cloudflare log for `8d503f4`: Pages still reports `No build command specified. Skipping build step.`; the repository script was never executed. The 20,000-file error is still the unfiltered repository-root upload.
- [x] Corrected the deployment design to use the standard staged output instead of modifying the build workspace in place. `build:pages` now runs `npm run build:js && node scripts/deployment/prepare_pages_output.mjs`, which creates `dist/` containing only the explicitly allowlisted public site payload and checks its file count. The original repository files remain intact during the build.
- [ ] Cloudflare Pages project settings must be saved as **Build command** = `npm run build:pages` and **Build output directory** = `dist`. Keep **Root directory** at the repository root. Both project-level fields apply to preview and production builds.
- [ ] Retry the branch deployment and confirm the log shows the build command, the staged file count below 20,000, and separate Functions compilation. Review the preview before any release decision.

**Correction to the previous in-place approach:** do not use the `--in-place` mode or leave the output directory set to repository root. The script has been restored to its non-destructive staging behaviour; the Pages output directory must point to `dist`.

No Cloudflare dashboard settings were changed in this session; the connected repository tools do not provide Pages project build-settings write access. No production deploy, merge, rebase or force-push was performed.

## Owner approvals recorded — 25 December 2026

The business owner has approved the seven priority landing-page content changes, the five English category H1 rewrites, the keyword-to-URL strategy, all four technical guide drafts, public use of verified manufacturer/OEM/alternate/cross-reference part numbers without a count cap, global export-market priority, all proposed no-cost partnership outreach, and the accuracy of Souviks' public business identity.

The owner has also instructed that TVS Girling SKUs SVKS000482 (29068117) and SVKS000484 (29068161) remain separate products and receive Tata LPT as an additional family-level application. SVKS000482 retains Tata 2515 and Tata 3515. The compatibility manifest and build overlay record the decision and require exact variant confirmation before supply.

Implementation added to PR #291: scripts/catalogue/apply_vehicle_compatibility_overrides.py validates the dated owner decision, product identities, source-bounded product descriptions and existing vehicle mappings before adding Tata LPT to the two records. scripts/catalogue/build.py invokes the idempotent overlay before product projections; both the Draft SEO preview and normal Build Static Catalogue workflow explicitly apply the description and compatibility manifests before entity generation. The main catalogue publisher now runs scripts/audit/test_tvs_girling_29068161_fitment_guard.py against canonical data, products.json and English/Hindi/Bengali product and vehicle pages. The expected Tata LPT count of 262 was confirmed in the generated preview and exact-head tests on 25 December 2026 (candidate head `d1ad734f768b8ad8fb06b73d6ea16d80993ec9f8`).

Cash budget remains ₹0. Do not incur membership, event, sponsorship, paid placement, tool, design, research or travel costs without new approval. Owner approval does not replace named technical review, source/asset permissions, final generated-output checks, mobile visual QA or the complete Catalogue PR Release Gate.


## Exact-head generated validation and preview performance closeout — 25 December 2026

**Validated candidate:** `d1ad734f768b8ad8fb06b73d6ea16d80993ec9f8`

**PR:** [#291](https://github.com/mssouviks-tech/souviks-website/pull/291) — remains Draft/open

**Generated preview:** https://d3528fa7.souviks-website.pages.dev

### Catalogue, fitment and SEO generation

- [x] Confirmed 2,295 canonical catalogue records and 2,280 active public product projections after the build; the generated Tata LPT family page contains **262 active products**.
- [x] Confirmed SVKS000482 / TVS Girling 29068117 retains Tata 2515 and Tata 3515 and adds Tata LPT as an additional family-level catalogue application; SVKS000484 / 29068161 remains a separate product with the owner-approved Tata LPT family label. No universal LPT-variant fitment is claimed.
- [x] Verified both records in canonical catalogue data, `products.json`, `search.json`, and English/Hindi/Bengali PDP embedded data and customer-visible compatibility areas. The 29068161 English Description card and embedded record carry the source-bounded TML/LPO description and exact-variant confirmation caveat.
- [x] Generated the seven priority English landing pages and their 14 Hindi/Bengali counterparts. The category H1, title/description, page-route, gallery-order, vehicle-page SEO and localized-copy assertions passed.
- [x] Product SEO helper tests, Product/BreadcrumbList structured-data audit, Merchant Center readiness audit, product slug/redirect/sitemap checks and generated-diff checks passed.
- [x] The Fleetguard accountant-approved GST/HSN preparation step and GST invoice-readiness regression now run in the correct order. The full regression matrix passed without weakening its approved GST assertions.

### Exact-head automated validation

- [x] SEO Draft Category Preview Build run [51828804104](https://github.com/mssouviks-tech/souviks-website/actions/runs/51828804104) completed successfully, including all generated-candidate checks and its nested final regression matrix.
- [x] Aggregate PR validation run [51828804055](https://github.com/mssouviks-tech/souviks-website/actions/runs/51828804055) completed successfully. Final Regression Matrix, full-history secret scan, JavaScript architecture, business/accessibility, export/RFQ contract, cache-control and Cashfree sandbox preflight all passed.
- [x] Mobile layout diagnostics captured screenshots for the five priority category pages in English, Hindi and Bengali. Manual review of the supplied captures found no obvious clipping or horizontal overflow in the tested layouts. The Tata Genuine Parts synthetic layout-shift trace showed CLS 0 across three PR repeats versus 0.002821 on `main`; that trace did not record FCP/LCP entries and is not field Core Web Vitals.
- [x] Cloudflare Pages deployed the branch preview successfully at the URL above. This is a preview deployment only; no production deployment or Cloudflare production setting change was made.
- [ ] Lighthouse remains skipped by the GitHub release workflow while PR #291 is Draft. Do not interpret a skipped job as a pass.

### PageSpeed measurements — 25 December 2026

PageSpeed Insights was run on all seven exact priority URLs on both the deployed preview and current production pages.

**Generated PR preview (lab data):**
- Mobile Performance scores: 96–100; LCP 1.1–1.2 s; CLS 0–0.004.
- Desktop Performance scores: 93–100; LCP 0.3 s; CLS 0.
- Preview SEO scores of 61–69 are expected because the preview hostname is intentionally blocked from indexing. The preview's `is-crawlable` warnings are not production SEO defects and must not be “fixed” by making the preview indexable.
- The preview has no CrUX field data. These are synthetic lab results.

**Current production baseline (not the unreleased PR):**
- Mobile Performance scores: 89–97; LCP 1.1–1.5 s. Mobile field classification was Overall Average, LCP Fast, CLS Fast and FCP Average; INP was unavailable.
- Desktop Performance scores: 88–100; LCP 0.3–0.4 s. Desktop field data was unavailable.
- The largest observed opportunities remain image delivery and payload reduction on Tata LPT and Signa, along with main-thread/unused JavaScript, cache lifetime, contrast, label-name and touch-target findings. These are recorded as follow-up site-wide performance/accessibility opportunities, not all introduced by this SEO PR.
- All tested PageSpeed results were warnings rather than critical failures. A warning is not a release blocker by itself; triage each finding against scope and user impact.

### Release and programme status

- [x] Business direction approved on 25 December: seven priority-page content changes, five English category H1 rewrites, the four technical-guide drafts, the keyword-to-URL strategy, public use of verified manufacturer/OEM/alternate/cross-reference identifiers, global export-market horizon and qualified no-cost initial outreach.
- [x] Cash budget remains ₹0; no paid membership, sponsorship, promotion, tools, design, research, travel or other cash commitment is authorised without new approval.
- [ ] Souvik Sadhu's claim-by-claim review of the four Knowledge Centre drafts and exact application references remains pending. The public-source desk review is documented in `docs/seo/public-source-review-2026-12-25.md`; it is not engineering certification and does not grant third-party asset reuse rights.
- [ ] Fresh Google URL Inspection/current Google-selected canonicals and index verdicts remain pending. GSC and GA4 are authenticated through Supermetrics (GSC property `sc-domain:souviks.co.in`; the production GA4 property is the one whose hostname report contains only `www.souviks.co.in`). The OpenSEO project's own Google integration status is disconnected, but that does not block Supermetrics reporting; the available GSC Search Analytics API does not expose URL Inspection.
- [ ] Repair/verify production GA4 conversion instrumentation and reconcile successful Request-a-Part submissions and paid orders with first-party enquiry/order records. The production-only last-30-day report recorded 5,806 sessions, 7,055 page views and 20,825 events, but only `page_view`, `session_start`, `first_visit` and `user_engagement` were observed; no `generate_lead`, `add_to_cart` or `purchase` event appeared. Contract tests are green, but they do not prove live event receipt or business-event reconciliation.
- [ ] Complete a current referring-domain/backlink baseline, including source quality and relevant links. The connected Ahrefs Site Explorer history/metrics endpoint returned `Insufficient plan` for both linked Ahrefs accounts; do not buy an add-on under the ₹0 cash budget. Existing GSC/Ahrefs/DataForSEO evidence remains partial until a usable no-cost or already-entitled data source is available.
- [ ] Desktop CrUX field LCP/INP/CLS remains unavailable. The current live PageSpeed snapshot does not replace the six-month field-CWV baseline in the strategy.
- [ ] Complete Merchant Center account/feed diagnostics and a controlled production eligibility review; the preview readiness audit is not proof of an approved live product feed.
- [ ] Conduct a live Request-a-Part journey and a controlled low-value sandbox checkout as required by the operational release checklist. The Cashfree sandbox preflight contract passed, but this is not proof of an end-to-end user order.
- [ ] Asset permissions, guide publication QA, partner confirmations, permission-based interviews/survey responses, case studies and the original India Commercial Vehicle Parts Insights Report remain future or human-dependent work. They cannot be marked complete by repository CI.

**Final boundary:** PR #291 is technically validated on the exact head above and its Cloudflare branch preview is deployed. It remains Draft/open, has no requested reviewers or submitted PR reviews, and is not merged or deployed to production. The consolidated strategy runs January–June 2027; technical closeout of this PR does not mean the six-month programme is complete.


## Live evidence and validation refresh — 26 December 2026

This dated addendum supersedes the 25 December measurement snapshots where the date windows differ. It does not convert the remaining external, account-owner or qualified-review gates into completed tasks.

### Search Console — seven priority landing pages

- [x] Refreshed the seven exact-URL page totals through the authenticated `sc-domain:souviks.co.in` GSC Search Analytics source for 27 November–24 December 2026.
- [x] Added `docs/seo/gsc-priority-page-pulse-2026-12-26.md`. The pages recorded 40 clicks from 4,271 impressions in aggregate (0.94% weighted CTR). Exact page totals are preserved in that report; average positions are not averaged across different URLs.
- [x] Added exact-URL query diagnostics for all seven pages. Filters surfaced `truck filters india aftermarket` (30 impressions, 0 clicks); Tata Ace surfaced two commercial-intent clicks for its body-parts/price-list and Ace HT price-list queries; TVS Girling's named click was on a part reference. Several pages' clicks are in the anonymised `(unknown)` query bucket. The 28-day whole-site page/device report has 738 clicks and 33,979 impressions in `(unknown),(unknown)`, so device CTR/share remains incomplete. Do not claim hidden queries or the unknown device bucket as a known keyword/device.
- [ ] Google URL Inspection remains unavailable through the connected Supermetrics GSC reporting dataset. Current index verdict, last crawl and Google-selected canonical still require a Google-authorized URL Inspection/API or Search Console UI session.
- [ ] Full Links-report exports (Top linking sites, Top linked pages and Top linking text) still require direct Search Console UI export. Search Analytics page/query data and its `anchor` field are not substitutes.

### GA4 — production-host measurement

- [x] Refreshed the 30-day production-host event report for 26 November–25 December 2026 on GA4 property `556058033`, filtering `www.souviks.co.in`. Added `docs/seo/ga4-live-measurement-pulse-2026-12-26.md`.
- [x] Recorded the observed event counts and reporting limitations. The returned rows do not include `request_part_start`, `request_part_submit`, `generate_lead` or `purchase`; transactions and total revenue report zero while conversion/ecommerce-purchase fields are blank/null.
- [ ] This is not evidence of zero business enquiries or sales. EmailJS acceptance, first-party lead records, payment-confirmed orders, invoices and GA4 DebugView/Realtime remain to be reconciled after the relevant production deployment and controlled test.

### Merchant Center — live feed and diagnostics

- [x] Refreshed product rows by language/feed-label/availability and destination diagnostics on Merchant Center account `5847229759`. Added `docs/seo/merchant-center-live-audit-2026-12-26.md`.
- [x] The latest product report returned 2,101 language/feed item rows: 1,424 IN_STOCK, 313 OUT_OF_STOCK and 364 with missing availability. They are not unique catalogue SKUs. Diagnostics report missing availability (1,820 per affected destination), image-too-small warnings (2,530 per destination), 60 price-update records per destination, 20 inappropriate-image records per destination, 10 low-image-quality records per destination and five pending-crawl records per destination. Destination counts must not be summed as unique products; the diagnostics query was cached at 26 December 10:11:22 UTC.
- [ ] The connector is read-only. Item-level ID reconciliation, feed refresh, shipping-service validation, return-policy check and account-health review must be performed in the owner-controlled Merchant Center feed/account path. No product or account setting was changed.

### Draft CI correction and validation state

- [x] Diagnosed the LocalBusiness NAP contract failure: the draft SEO validation job tested the checked-in homepage JSON-LD before calling the existing deterministic business-hours normalizer. Added the normalizer immediately before the NAP contract in `.github/workflows/pr-preview-performance.yml`; the first rerun on commit `f17dbaa095b5ce63fa513f24ae7054c8935c3ba6` passed the normalizer and NAP check.
- [x] The same rerun then reached `git diff --check` and failed only because two newly added Markdown files contained intentional trailing-space hard-breaks. Removed trailing whitespace from `authority-outreach-register-2026-12-26.md` and `commercial-vehicle-parts-enquiry-editorial.md`.
- [ ] A fresh all-checks result on the final post-documentation head is still required. Do not treat the NAP-step pass on `f17dbaa` or earlier-head green checks as proof that the final head passes.
- [ ] The Catalogue PR Release Gate and Lighthouse remain skipped while PR #291 is Draft. These are deferred release gates, not passes.

### Workstream C — article/outreach status

- [x] Business-owner approval of the commercial-vehicle parts-enquiry editorial and four Knowledge Centre drafts is recorded on 26 December. This approves the copy, not its technical/source review, publication permissions or external submission.
- [x] The first approved no-cost outreach pass is recorded: 11 distinct organisations, 12 enquiry topics and 13 outgoing messages. The Knorr-Bremse Pune mailbox returned 550 5.4.1 and a separate official general-contact reroute was sent. The most recent inbox reconciliation found no substantive prospect response; only repository workflow notifications and the previously logged delivery failure. The messages are too recent for a no-response conclusion.
- [ ] Keep the editorial on submission hold pending source/terminology review, final byline/company attribution, written no-fee publisher terms, and asset permissions/publication QA. Publisher guidelines describe editorial formats and content requirements but do not establish that placement is free; silence on fees is not a no-fee confirmation.
- [ ] Souvik Sadhu's claim-by-claim source review remains required within the assigned procurement/source-verification scope. Any brake, steering or suspension repair, adjustment, diagnostic or safety-performance claim that cannot be supported by exact manufacturer documentation must be removed or reviewed by a suitably qualified specialist. Procurement review is not engineering certification.
- [ ] DSIA office/recipient verification, Government ITI Durgapur recipient/department verification, ownership of external directory listings and the first-party business-hours rollout remain external/owner-controlled gates. Do not edit BharatiBiz or other listings before account ownership is established and the corrected first-party hours are live.
- [x] Cash budget remains ₹0. No fee, subscription, membership, sponsored placement, travel, event, tool upgrade or other cash commitment is authorised.

### Release boundary

PR #291 must remain open and Draft until the consolidated code checks, generated output, production journey tests, reviewer/permission decisions and release workflow are complete. No merge, production release, public article submission, Merchant Center write or paid commitment is authorised by this update. The January–June 2027 SEO programme continues beyond this PR's technical closeout.

## Live crawl and first-party blocker reconciliation — 26 December 2026

See the full evidence and limits in [Live crawl, first-party reconciliation and blocker analysis — 26 December 2026](live-crawl-and-blocker-analysis-2026-12-26.md). This addendum supersedes earlier statements that first-party order reconciliation and the Merchant API write-path discovery had not yet been performed.

### Technical crawl and category-title correction
- [x] OpenSEO domain crawl of production completed 50 pages and discovered 8,148 URLs; 8,098 were left beyond its page limit. It returned 39 duplicate-title warnings covering 13 category groups across English, Hindi and Bengali, plus the crawl-limit warning. No other issue category was found in the 50-page sample.
- [x] Added reviewed Hindi/Bengali category document and social-preview titles for all 13 category groups in `scripts/catalogue/enrich_entities.py`. The change only updates document title, OGP, Twitter and CollectionPage name. It does not alter the previously approved five English category H1s or any buyer-facing category copy.
- [x] Added regression coverage for all 13 categories, three distinct locale titles and the 70-character cap in `scripts/audit/test_entity_titles.py`.
- [ ] The generated preview and current-head CI must pass. Re-run the production crawl after a production release to confirm that the 39 live duplicate-title findings have cleared. The live crawl findings are not cleared just because a branch contains the generator fix.
- [x] Spot-checked canonical, robots, hreflang and JSON-LD on the homepage, contact page, priority category/vehicle pages and representative PDPs. Sitemap and robots directives were crawlable. These spot checks are not a substitute for authenticated Google URL Inspection or selected-canonical results.
- [ ] Production hours still show Mon–Sat 07:00–19:30 and Sunday 08:00–19:00. The approved branch standard is 07:00–19:30 every day; verify after deployment before changing external business citations.

### First-party orders and GA4
- [x] Queried production Supabase operational tables using aggregate-only SQL. Eight order rows are present: three marked paid/processing/Cashfree PAID and five failed/cancelled/Cashfree EXPIRED. Three matching payment events are marked SUCCESS; all such rows are dated 21 October 2026 UTC. The deployed `CASHFREE_MODE` value was not available for verification, so the three rows are not classified as production revenue until sandbox/production mode is confirmed.
- [x] Two RFQs and two sales-lead rows are present (both RFQ type; one in the last 90 days). All eight phone/email contact-intent events have no linked lead ID. GST invoice and freight quote tables currently contain zero rows.
- [x] Compared with the 90-day production-host GA4 report: it contains zero transactions/revenue and no `purchase` event. The period overlaps order rows marked paid, but the Cashfree sandbox/production mode for those 21 October rows remains unverified. Treat this as an open payment-environment/analytics reconciliation, not a confirmed production purchase-tracking failure or proof of zero completed orders.
- [ ] Implement and verify the live purchase event after server-confirmed PAID status, including transaction ID, deduplication and the approved GST-excluded item value/tax split. Verify a real test path through GA4 DebugView/Realtime and reconcile with Supabase.
- [ ] Reconcile successful Request-a-Part/email delivery to a first-party lead record; contact clicks are not leads. Validate first-party invoice/freight record creation or document where those records are maintained if separate systems are authoritative.

### Merchant Center — exact item and API-path findings
- [x] The public product JSON contains 2,280 active products, with all three website availability fields set to `In Stock`. This satisfies the Google Merchant API Edge Function's website stock-readiness guard, but does not independently prove physical stock.
- [x] Merchant Center reporting returns 2,101 language/feed rows: English AUTOPARTS 531 in stock; English IN 408 in stock and 364 with availability missing; Hindi IN 485 in stock and 313 out of stock. Cross-matching all 677 affected rows to the current product master found every ID present, active, positively priced and marked `In Stock` in the website availability fields; 115 IDs overlap, leaving 562 distinct products. The issue is feed/catalogue parity, not missing website products. This does not prove physical stock.
- [x] Production Supabase has an active owner-authenticated `google-merchant-api` Edge Function with read actions, a read-only `previewExistingAvailability` action and a separate guarded bulk `syncExistingAvailability` action. The sync affects all active unique feed/language/offer variants in its plan, not only the 364 offers missing availability.
- [ ] Obtain owner-authenticated `inspect`, `auditProducts` and `previewExistingAvailability` results. Reconcile primary/supplemental data sources and active feed/language variants before considering any sync. The connected tools expose the function source but not an Edge Function invoke action or owner JWT, so the preview was not run in this pass.
- [ ] The item-level diagnostics query returned 3 product IDs for inappropriate image while the aggregate diagnostics count reports 8 per destination; small-image item-level results also differ from the aggregate count. Resolve these report differences with a fresh owner-authorized Merchant Center item-level export.
- [ ] Review the pending-crawl product and the disapproved image-policy items one by one. Reconcile 12 price-updated product IDs; those notices currently show `NOT_IMPACTED`.
- [ ] Confirm feed processing, account health, shipping services and return policy directly in Merchant Center. Supermetrics reporting is read-only and does not expose those account-level settings.

### Google indexing, links and external dependencies
- [ ] OpenSEO GSC is disconnected. Supermetrics supplies Search Analytics, but not URL Inspection verdicts or the dedicated Links report tables. Connect Google Search Console in an authorised session or use the corresponding owner-authorised API; export Top linking sites/pages/text directly from Search Console.
- [ ] Keep the editorial on hold pending source/claim review, final author/byline and company attribution, written zero-fee publisher terms and rights-cleared assets. Public editorial rules alone do not establish free placement.
- [ ] DSIA office verification remains phone-first; the Government ITI IMC enquiry has been sent and the alternate official institutional contact should only be used after allowing the existing enquiry to be answered. Directory edits remain owner-account gated.
- [x] Cash spend remains ₹0. No paid tool upgrade, link placement, membership, travel or listing fee has been incurred.


### Supabase runtime health and access review — 26 December
- [x] Traced the `cashfree-create-order` 503 health alert to the deliberate `checkout_not_enabled` guard. In the two-hour log window all 129 POSTs used `curl/8.18.0` from US-based Microsoft/AWS infrastructure and received that same 503; there was no browser user-agent in the window. The Cashfree API was not reached. Keep checkout disabled; do not change the payment flag to clear a health alert.
- [x] Reviewed public/staff SECURITY DEFINER function definitions, `is_sales_staff()` and underlying table privileges. Staff reports use JWT `app_metadata` role checks; anon cannot execute staff functions or read/insert the underlying lead/order/click tables. Three public SECURITY DEFINER functions are guest lead/contact-click write paths with validation and rate limits; no table grants or policies were changed.
- [ ] Enable Supabase Auth leaked-password protection through an owner/admin-controlled setting change and verify the authentication/reset paths. No setting toggle is exposed in the connected tool set.
- [ ] Treat the `souviks_stage` RLS initialization-plan and duplicate permissive `product_reviews` SELECT findings as a separate staging performance task; do not change production RLS for these staging advisories.
- [x] Opened separate source-only Draft PR [#320](https://github.com/mssouviks-tech/souviks-website/pull/320): changes only the intentional `checkout_not_enabled` response from HTTP 503 to HTTP 409, preserves the guard/message, and updates the source contract. Its live preflight accepts the legacy deployed 503 with a warning until a separate Edge Function release. No payment setting changed and no function was deployed.
- [ ] Review PR #320 checks, merge only after validation, then deploy the Edge Function through the approved release path. Confirm the live preflight returns 409 and the health alert clears without enabling checkout.

### Further evidence update — Merchant diagnostics, lead attribution and field CWV — 26 December
- [x] Refreshed item-level image and pending-crawl diagnostics. Image issue extraction returns 4 offer variants across 3 unique products, repeated across five destinations (including Free listings); aggregate diagnostics report 8 products per destination, so the two report levels do not reconcile. Pending-crawl extraction returns one Hindi/IN offer (SVKS000910) repeated across five destinations; the aggregate again reports five products per destination. Do not call either item list complete until direct Merchant Center issue export resolves the discrepancy.
- [x] Confirmed the exact image-flagged products: SVKS000830, SVKS001325 and SVKS002098. The 11 referenced WebP gallery images have not been visually inspected because the actual binaries and Google's image-specific policy feedback were not available; no image change has been made.
- [x] Reconciled RFQ/lead linkage: both RFQs link to one sales_lead each (2 of 2); there are no orphan leads/RFQs in this snapshot. All 8 contact-intent events have visitor IDs but no lead ID; 7 distinct visitors; zero lead records match those visitor IDs. Both RFQ leads have unknown source/medium and first-/last-touch channels.
- [x] PageSpeed Insights exposes origin-level mobile field data only for 26 Nov–23 Dec: p75 LCP 2.1s, CLS 0.00, FCP 1.9s, TTFB 1.2s, INP unavailable. It supplies no URL-specific field data for the sampled Souviks pages. The attempted desktop PSI/API route is not evidence of desktop CWV; the connected API project has zero daily quota. Desktop field data remains open.
- [ ] Fix and verify the shared product-meta snippet builder issue that duplicates the part number and splits the abbreviation “Part No.” before appending application context. The live Current Sensor page is one confirmed example; repo search found multiple similar English PDPs. The EN/HI/BN regression must pass on the final generated candidate, followed by production recrawl after release.


### Search Console and category metadata validation — 27 December 2026
- [x] Queried the connected Supermetrics Google Search Console property `sc-domain:souviks.co.in` for 27 November–24 December 2026, using landing-page and page/query reports. The five approved English category URLs returned 9 clicks from 2,549 impressions (0.35% combined CTR): Brakes 4/486 (0.82%, average position 14.31); Filters 3/831 (0.36%, position 12.92); Bearings 1/147 (0.68%, position 20.16); Clutch Parts 1/560 (0.18%, position 22.30); Suspension & Steering 0/525 (0%, position 19.19).
- [x] The query-by-page report returned 155 rows. Most page impressions are assigned to `(unknown)` in the query breakdown (Brakes 458/486; Filters 750/831; Bearings 114/147; Clutch Parts 363/560; Suspension & Steering 473/525). Do not treat these unknown rows as a named search term. Observable examples include “truck filters india aftermarket” (30 impressions, average position 15.07, no clicks), “clutch assembly kit” (16 impressions, average position 1.13, no clicks) and “vehicle clutch parts” (24 impressions, average position 41.29, no clicks). These are low-volume observations; validate the query intent and SERP before changing page copy.
- [x] Direct preview audits verified all five approved English priority category pages (Filters, Brakes, Bearings, Clutch Parts, Suspension & Steering): unique page titles, updated meta descriptions, HTTP 200, one H1 and no missing title. Separate direct preview audits of the same five Hindi and five Bengali category URLs returned localized, distinct title tags, HTTP 200 and one H1. The preview host is non-indexable by design; these results do not establish production indexability or deployment.
- [x] Production spot-checks of `/en/categories/filters`, `/hi/categories/filters` and `/bn/categories/filters` still return the identical title `Filters | Souviks`. The 26 December production crawl had identified 39 duplicate-title rows across 13 category slugs. That issue remains open until the approved preview output is released and a production recrawl confirms all affected language variants are distinct. The 27 December homepage crawl covered 50 URLs but missed the category directories (2,750 URLs not crawled); its lack of duplicate-title alerts is not evidence that the category issue cleared.
- [x] The 27 December OpenSEO Lighthouse sample returned no measurements: all 20 desktop/mobile attempts failed because the account had 4 credits remaining while each request required about 7. No credit top-up or paid upgrade was made. Use the GitHub PR preview-performance gate for the performance comparison; do not use the failed OpenSEO run as a score or CWV result.
- [x] Supermetrics reported that the connected trial expires on 28 December 2026. Capture any remaining required exports before expiry. No subscription purchase or paid upgrade is authorised by this workstream.


### Execution checkpoint — 27 December 2026 (afternoon)

- [x] Refreshed the connected Google Search Console page/query cut for the five approved English category URLs (27 November–24 December 2026): 9 clicks / 2,549 impressions (0.35% CTR). Page-level figures and query-coverage limitations are recorded above. The approved five category templates have distinct localized EN/HI/BN title tags in the Cloudflare preview. Production Filters still has a shared generic title across EN/HI/BN; the 13-slug duplicate-title issue is not cleared until the full affected production set is recrawled after release.
- [x] Rechecked the four internal Knowledge Centre drafts against current public manufacturer sources. On 27 December, two source-conformance edits were committed: (1) the air-brake guide now describes an automatic slack-adjuster as a documented example, rather than asserting both automatic and manual variants from the ZF source; (2) the filter guide now includes a Donaldson lube-filtration explanation and source link. The exact new wording was not separately re-approved by the business owner and remains pending Souvik Sadhu's procurement/source review. The revised guides remain internal and unpublished.
- [ ] Product meta-description defect remains open. The helper and regression test for Current Sensor SKU `SVKS001325` exist in the PR branch, but the generated EN/HI/BN PDP HTML remains identical to production on the Cloudflare preview. The category-only draft preview does not rebuild product detail pages. Run the full catalogue candidate build and recrawl the affected PDPs before marking this fix complete.
- [ ] PR #291 remains open Draft. At the latest refresh its branch `seo/priority-category-titles-2026-12-12` was 732 commits ahead and 9 behind current `main` (`c5d12162fb6fafc6eb74d45fa191212831a0a926`); GitHub reports the PR as dirty/non-mergeable. The nine intervening main commits include WebP gallery conversion, catalogue publication, required-check workflow changes, price-history automation and export/Workstream C evidence. Their changes overlap the large generated catalogue/workflow diff. No blind rebase, forced update, branch-protection change or merge has been made. The latest documentation-only branch commits have only Cloudflare Pages preview build activity; no current-head full validation result is recorded.
- [x] PR #322 (`automation/catalogue-publication`) completed its Preview Performance workflow successfully, including the three-run mobile Lighthouse A/B and deployed-preview mobile Lighthouse gate (run `52091710859`, success). It remains behind current `main` and has not been merged.
- [ ] PR #324 (`fix/align-vehicle-sitemap-validation-2026-12-27`) contains the isolated correction aligning the vehicle sitemap validator with the generator's active/indexable/non-compatibility, more-than-10-product filter. Its Catalogue PR Release Gate remains in progress at the browser regression matrix (run `52095590952`); it is also behind current `main`. Do not merge until the gate completes and the branch is current.
- [ ] The scheduled price-history recorder successfully captures the public catalogue and validates its generated candidate, but the final publication step fails because GitHub Actions is not permitted to create pull requests in repository settings. The attempted candidate used a broad `git add -A` and touched 300 files in the first compare page, including generated catalogue/brand output. Do not enable bot PR creation or auto-merge without an owner setting change and a narrowed file allowlist. No setting was changed and no price-history candidate was merged.
- No production deployment, PR #291 merge, paid SEO purchase, publisher submission, Merchant Center bulk update or owner-only account setting change was made during this checkpoint.


## Finalized Search Console refresh — 27 December 2026

- [x] Refreshed seven approved priority landing pages using finalized GSC data for 28 November–25 December 2026; compared with the adjacent finalized 31 October–27 November window.
- [x] Recorded 44 clicks / 4,272 impressions / 1.03% combined CTR in the current window versus 20 / 2,371 / 0.84% in the prior window. Page positions remain unaggregated. The 232-row page/query export retains anonymized `(unknown)` buckets; named queries are a sample only.
- [x] Updated intent implications: Tata Signa and TVS Girling supplied the largest click gains; Tata Ace also improved. Filters remains low CTR with its category title fix still staged; Suspension & Steering had 514 impressions and no clicks. Do not claim manufacturer status from “manufacturer” queries.
- [x] Confirmed the live vehicle/brand pages already carry relevant title framing; the highest-return actions are exact-reference navigation, variant-accurate internal links and post-release category CTR measurement, not wholesale title rewrites.
- [ ] Fresh URL Inspection, Google-selected canonicals, complete GSC Links exports and CrUX field CWV remain separate open P0 tasks.
- Evidence: `docs/seo/gsc-priority-page-pulse-2026-12-27.md`.
