# Competitor Response Register — Souviks SEO 2027

**Source:** Souviks Consolidated SEO Growth Strategy 2027, pages 11–12.
**Scope:** Three competitors selected for overlap with commercial-vehicle parts sourcing, catalogue discovery, fitment and B2B buying. This is a qualitative comparison, not a market-share, domain-authority or backlink ranking.

## 1. Competitor observations from the strategy

| Competitor | Publicly visible strength reported in the PDF | Evidential limitation |
|---|---|---|
| PartsDeal | Detailed component taxonomy; navigation across air-brake valves, repair kits, axles, clutch/pressure plate, driveshaft, engine, filters and transmission; parts finder supporting category, subcategory, brand and SKU/OEM/cross-reference input. | Website homepage advertises 15,000+ products, 30+ OEM brands, 24-hour average dispatch and 2,000+ customers. These are PartsDeal's own marketing claims, not independently audited figures. |
| Trendy Automobile Components | Broad commercial-vehicle assortment, detailed component taxonomy and downloadable catalogue resources; website also markets dispatch assurance, stock availability, packaging and retailer support. | Website advertises 6,500+ products. Counts and service promises are published claims, not independent audit results. |
| CV Spares | Quick part lookup by OE number, part name or vehicle model; visible wholesale/B2B messaging; public OE part-number index with replacement references, descriptions and vehicle component applications. | Public site content demonstrates the feature set; it does not establish their internal data accuracy, search traffic or conversion performance. |

**Additional watchlist:** SSPine Tec is mentioned in the PDF as a site promoting truck-parts e-commerce, vehicle discovery, pricing and fitment help. It is not part of the core three-competitor comparison.

## 1A. Live public-page recheck — 12 December 2026

The three competitors named in the source PDF were rechecked through public page fetches. These are observed page features and website-published claims, not independently audited operating metrics.

| Competitor | Current public-page evidence observed | Verification limitation |
|---|---|---|
| PartsDeal | Homepage still presents a “Parts Finder” fast lookup and a four-step journey: intelligent search, expert verification, wholesale order and active tracking. It states 15,000+ products and 30+ OEM brands, and separately refers to “8,000+ available SKUs” in its search copy. | These are PartsDeal's own claims. The two inventory figures may describe different measures; no independent count was performed. The page also advertises 24-hour average dispatch and 2,000+ customers; not audited. |
| Trendy Automobile Components | The URL named in the PDF, https://www.trucksparepart.in/, returned HTTP 403 to the public fetcher during this recheck. | Its PDF observations (6,500+ assortment claim, catalogue downloads and service claims) remain historical public-crawl findings, not revalidated on 12 December. Do not assume the current site has not changed. |
| CV Spares | Homepage currently exposes filters for vehicle maker and category, a product catalogue with OE/reference and application details, and a “Commercial Applications” area. The public /parts-index page is titled “Commercial Vehicle OE Part Number Index” and lists OE values, product descriptions and replacement/SKU references. | Public-page feature evidence only. It does not prove data completeness, fitment accuracy, search traffic, sales or backlink strength. |

Live URLs:
- https://www.partsdeal.com/
- https://www.trucksparepart.in/ (403 on this fetch)
- https://cvspares.in/
- https://cvspares.in/parts-index

**Decision:** PartsDeal and CV Spares continue to demonstrate the specific discovery features highlighted in the PDF. Trendy's download/catalogue capability should remain in the competitor hypothesis set until a human/browser-accessible check can revalidate the 403-blocked page. None of these observations proves why a competitor ranks above a Souviks URL.

## 2. Strategic lessons translated into Souviks actions

### PartsDeal — component taxonomy and reference finder
**Observed lesson:** A buyer can move from system/category to subcategory/brand, or start with an SKU/OEM/cross-reference.

**Souviks response**
- [x] Preserve and regression-test exact part, manufacturer part number, alternate, OEM and cross-reference lookup.
- [x] Add acceptance criteria for no-result recovery and exact fitment (see docs/seo/part-identification-spec.md).
- [ ] Improve search filters and result ordering from measured internal-search and Search Console data.
- [ ] Measure zero-result searches, search-to-product clicks, RFQ starts and completed enquiries without sending raw search strings or personal details to analytics.
- [ ] Review whether a guided Parts Identification Centre adds meaningful value beyond the current catalogue search before building a new interface.

### Trendy Automobile Components — broad taxonomy and downloadable resources
**Observed lesson:** Downloadable catalogues can be useful to workshops, parts retailers and B2B buyers when they make the range easier to navigate.

**Souviks response**
- [ ] Create curated, permissioned brand/category PDFs rather than republishing an entire supplier catalogue.
- [ ] Prepare the Technical Resource Library with reviewed air-brake, filtration, clutch and suspension/steering resources.
- [ ] Create useful system/category entry points that link to actual Souviks catalogue records.
- [ ] Make no public claim about dispatch time, stock depth or retailer support unless the current Souviks operation can substantiate it.

### CV Spares — OE lookup and B2B clarity
**Observed lesson:** Buyers who already know an OE reference value a fast path from reference to description, application and quotation.

**Souviks response**
- [x] Retain product-level OEM/manufacturer-reference data and add regression coverage for exact lookups.
- [ ] Reconcile uncertain cross-references before using them as aliases or public fitment evidence.
- [ ] Make the commercial route clearer: verify product → confirm fitment/availability → request a quote or proceed to checkout.
- [ ] Make the B2B page explain the genuine buying workflow, freight quotation, invoice and enquiry process without unsupported service promises.
- [ ] Create downloadable reference indexes only for approved public fields and after part-number-disclosure review.

## 3. What competitor data must be collected before claiming why they outrank Souviks

The strategy notes that comparable Domain Rating/Authority, referring-domain counts, organic traffic and competitor Search Console data were not available. The current page-feature comparison suggests hypotheses, not confirmed ranking causes.

- [ ] For the 60 target queries, record current India SERP page types, top ranking URLs, intent and observed snippets.
- [ ] Record competitor page-level content, product taxonomy, internal paths and exact-reference handling for each comparable search intent.
- [ ] Complete Souviks' referring-domain baseline and obtain a comparable current third-party index snapshot for the three named competitors. The 13 December DataForSEO comparison is a dated historical sample (10 links from one nofollow referring domain, with stale 404 source/target rows); the 15 December GSC export is a four-row linking-page sample; Ahrefs referring-domain endpoints are plan-restricted. See `docs/seo/backlink-baseline-2026-12-20.md`. Search Console Links remains a separate first-party evidence source.
- [ ] Collect the same third-party referring-domain and link-quality indicators for the three competitor domains, annotating tool and date.
- [ ] Separate link relevance/editorial context from third-party authority scores.
- [ ] Re-run the comparison quarterly and after major catalogue/content releases.

## 4. Strategic position for Souviks

The PDF's proposed position is an **independent commercial-vehicle parts identification and sourcing partner**, combining:
- A multi-brand parts catalogue.
- Evidence-based vehicle applications.
- OEM/manufacturer reference handling.
- Practical assistance for workshops, retailers and fleet buyers.

This position must be demonstrated by the actual catalogue and buyer journey. Do not imply manufacturer endorsement, formal authorisation, exact OE equivalence or vehicle fitment without documentary evidence.

## 5. Approval and measurement controls

- [ ] Approve the final 60-keyword-to-URL mapping before assigning new page targets.
- [ ] Approve public reference disclosure per content format.
- [ ] Approve downloadable catalogue/reference scope and brand-asset permissions.
- [ ] Track clicks/impressions/CTR/position by query group and landing-page type.
- [ ] Track catalogue-search result count, product-page entry, RFQ/Request-a-Part and orders.
- [ ] Measure relevant referring domains, referral visits and assisted enquiries; do not use DR/DA as a Google ranking KPI.

## 6. Guardrail

Do not rebuild the website simply to copy competitor features. Implement only the parts-finder, catalogue-resource, B2B and content features that solve a measured Souviks buyer problem and can be supported with verified product data.
## 7. Third-party domain and backlink comparison — 13 December 2026

**Provider and scope:** DataForSEO Live Backlinks summary and DataForSEO Labs Google India / English Domain Rank Overview, fetched on 13 December 2026. These are third-party index counts and estimates, not verified Search Console clicks, actual sessions, conversions or a Google ranking-factor score.

| Domain | Live backlinks | Referring domains | Provider backlink spam score | Tracked India organic keywords | Estimated traffic value | Keywords in Google top 10 |
|---|---:|---:|---:|---:|---:|---:|
| Souviks (souviks.co.in) | 10 | 1 | 5 | 9 | 16.65 | 0 |
| PartsDeal (partsdeal.com) | 89 | 70 | 47 | 44 | 279.76 | 0 |
| Trendy (trucksparepart.in) | 2,494 | 235 | 18 | 202 | 849.78 | 26 |
| CV Spares (cvspares.in) | No summary record | No summary record | — | 2 | 1.73 | 1 |

The backlink spam-score field is a provider signal, not a Google penalty or evidence of manipulative links. PartsDeal's target-level spam score was 0 despite a backlink spam score of 47; Trendy's target-level spam score was also 0. Trendy also had 2,223 provider-detected broken backlinks and 30 broken pages. Those are index diagnostics to inspect, not evidence that every broken link is valuable or recoverable.

### What this comparison supports

1. **Trendy is the strongest of the three strategy competitors in this snapshot.** Its indexed authority footprint (235 referring domains) and Google India keyword coverage (202) materially exceed the other two, with 26 tracked keywords in positions 1–10.
2. **PartsDeal has a meaningful referring-domain footprint but a smaller India ranking footprint.** It has 70 referring domains and 44 tracked keywords, but none in the provider's top 10 for the India/English database at the time of capture.
3. **CV Spares is underrepresented in this third-party keyword index.** It returned two tracked keywords; the backlink summary returned no record. Neither observation proves there are no backlinks, no search visibility or no business traction.
4. **Souviks' sampled gap is material.** The provider detected one referring domain and nine India/English keywords. The single Souviks referring domain was independently reviewed in the technical audit and its sampled source/target paths returned HTTP 404; it is not a useful editorial link.

### Decision and next actions

- Prioritise legitimate, contextually relevant referring domains from suppliers with documented relationships, trade bodies, workshops, fleets, ITIs and technical publications. Do not pursue volume-only directories or bulk low-quality link packages.
- Investigate Trendy's strongest ranking URLs and keyword themes before selecting content gaps; do not copy its product catalogue or assume its backlink count alone causes rankings.
- Review PartsDeal's category/reference-finder pages against Souviks' own buyer journey, then test only improvements supported by internal-search and GSC data.
- Recheck the same provider/database after a comparable period and use Search Console for first-party click/impression movement. Do not use ETV as traffic or revenue and do not use the provider spam score as a disavow instruction.

## 3. Ahrefs Domain Rating snapshot — 15 December 2026

A current free Ahrefs Domain Rating lookup was run for Souviks and the three competitors. The values are a third-party backlink-profile comparison on a logarithmic 0–100 scale; they are not Google metrics and do not establish why a competitor ranks above a Souviks page.

| Domain | Ahrefs Domain Rating | Interpretation |
|---|---:|---|
| www.souviks.co.in | 0 | Very limited third-party authority signal in this index snapshot. |
| www.partsdeal.com | 1 | Also very low; only marginally above the Souviks reading. |
| www.trucksparepart.in | 6 | Highest of this four-domain comparison, but still a low absolute DR value. |
| cvspares.in | 0 | Same reported DR as Souviks in this snapshot. |

**Limitations and decisions**
- This is a current vendor metric snapshot, not a time-series trend or a Google ranking factor.
- The free endpoint does not return referring-domain counts, link status, link attributes, source-page quality, or lost/new link history.
- The full Ahrefs Site Explorer referring-domain/backlink endpoints returned an insufficient-plan error on the connected account. Do not infer that any domain has zero backlinks from this limitation.
- The earlier DataForSEO review found one nofollow referring domain and five stale 404 source/target link records. That evidence remains weak and should not be presented as a complete backlink baseline.
- The PDF's authority baseline requirement remains open until a usable Search Console Links export and a third-party referring-domain dataset can be reconciled. Domain Rating may be tracked separately as a comparative indicator only.

## 8. Current backlink index comparison — 20 December 2026

A fresh OpenSEO/DataForSEO Backlinks API comparison was fetched for Souviks, PartsDeal and Trendy using the same subdomain-inclusive scope. The full table and cautions are recorded in [Competitor backlink benchmark — 20 December 2026](competitor-backlink-benchmark-2026-12-20.md).

| Domain | Backlinks | Referring domains | Backlink spam score | Broken backlinks | Interpretation |
|---|---:|---:|---:|---:|---|
| Souviks | 10 | 1 | 5 | 0 | Five source rows on agenttru.st, all nofollow; machine discovery, not editorial authority. |
| PartsDeal | 91 | 72 | 47 | 0 | Larger domain count, but sample contains low-quality/automated sources; quality review required. |
| Trendy | 2,496 | 237 | 18 | 2,226 | About 89.2% provider-flagged broken; 1,898 broken rows aggregate under one directory domain. Do not imitate raw volume. |
| CV Spares | Not returned | Not returned | — | — | Provider response was null/empty, not a zero-backlink finding. |

**Date correction:** section 7 is the earlier 13 December historical snapshot and must remain labelled historical. The 20 December results above supersede it for the current provider snapshot; the two dates are not combined into one trend because the 13 December snapshot used a different provider run and some returned counts have shifted.

**Strategic response:** do not use a raw competitor backlink count as a ranking cause. Investigate the strongest relevant supplier, chamber, technical-publication and buyer-community references only. Trendy's enormous broken-link count and PartsDeal's high spam score reinforce the decision not to replicate volume-driven directory/automated link tactics. CV Spares needs another provider before any comparison.