# Competitor backlink benchmark — 20 December 2026

**Programme:** Souviks SEO Growth Programme 2027  
**Property:** souviks.co.in  
**Provider:** OpenSEO backlink tools using the DataForSEO Backlinks API  
**Collection date:** 20 December 2026  
**Scope:** Domain plus subdomains (subdomains)  
**Purpose:** directional link-index comparison against the three competitor domains named in the consolidated SEO strategy.

## 1. Provider summary

| Domain | Backlinks | Referring pages | Referring domains | Provider target rank | Backlink spam score | Broken backlinks | Broken pages |
|---|---:|---:|---:|---:|---:|---:|---:|
| Souviks — souviks.co.in | 10 | 5 | 1 | 0 | 5 | 0 | 0 |
| PartsDeal — partsdeal.com | 91 | 89 | 72 | 0 | 47 | 0 | 445 |
| Trendy — trucksparepart.in | 2,496 | 2,434 | 237 | 33 | 18 | 2,226 | 30 |
| CV Spares — cvspares.in | Not returned | Not returned | Not returned | Not returned | Not returned | Not returned | Not returned |

**Critical interpretation**
- Souviks' five rows are five agenttru.st source pages grouped under one referring domain; all five are nofollow. The ten-link total reflects two links on each returned source page. This is one machine-discovery listing, not ten earned endorsements.
- PartsDeal has the largest apparent referring-domain count among the three domains for which the provider returned usable totals, but the aggregate backlink spam score is 47. Its profile includes low-quality automated sharing/report sites and unrelated pages. The 72 referring domains must not be equated with 72 quality editorial references.
- Trendy has 237 reported referring domains, but 2,226 of 2,496 backlinks are flagged broken (about 89.2%). One root domain, seooptimizationdirectory.com, accounts for 1,898 rows and 1,898 broken backlinks. Those are repeated source-page links under one domain, not 1,898 independent citations. Other high-volume sources include low-value bookmarking and directory sites.
- CV Spares returned null summary fields and zero rows from this provider. This is an unavailable/empty provider result, **not proof of zero backlinks**.
- Provider rank, spam score and broken-status flags are third-party diagnostics. They are not Google metrics, not proof of ranking causes and not a substitute for live source-page verification.

## 2. Sample-level quality observations

### PartsDeal
The first returned one-per-domain sample contains some ordinary social/classified references, such as Internshala and Tuffclassified, but also repeated automated share/report pages and link-building spam. Examples returned by the provider included:
- internshala.com: 11 backlinks, spam score 0, all displayed link attributes nofollow.
- tuffclassified.com: 5 backlinks, spam score 0, displayed as nofollow/UGC.
- getwebsiteworth.com: 3 backlinks, spam score 60.
- merrigoldfinance.com, seonix.agency and rank-seo-now.shop: spam score 70 in the provider's referring-domain report.
- Several unrelated sites use anchors that explicitly advertise backlink-selling services.

These examples are a profile sample, not a complete manual review of all 72 referring domains. Do not replicate the unrelated directory/automated link footprint.

### Trendy
The overview shows 237 referring domains and 2,496 total backlinks, but a substantial share is reported broken. The largest single source is a directory archive with 1,898 broken backlinks under one root domain. Other visible sources include generic directories, social bookmarking sites and classified/listing domains. Some relevant business directories exist in the sample, but their listing accuracy, live URL, indexability and link attributes still need independent review.

The result is not evidence that mass directory submissions caused ranking performance. It is a warning against using backlink count as the goal.

### CV Spares
The provider returned null totals, no referring-domain rows and no individual backlink rows. Mark this competitor **unbenchmarked** for backlinks until a second provider or other verifiable evidence becomes available. Do not chart its result as zero.

## 3. Competitive implication for Souviks

The baseline is weak in quantity, but the appropriate response is **not** to imitate Trendy's directory-heavy footprint or PartsDeal's mixed quality profile. The acquisition strategy should prioritize:
1. accurate existing business citations and removal/correction of wrong product/category associations;
2. genuine local chamber and industry participation where there is a real business benefit;
3. verified supplier/stockist references only where the commercial relationship and permitted wording are documented;
4. useful technical resources that workshops, fleets, trade bodies and automotive publishers may cite naturally;
5. editorial contributions and educational collaborations with a real audience, with no guaranteed link requirement.

Six-month targets of 12–20 new relevant referring domains, 5+ industry references and 4–8 editorial mentions in the consolidated strategy remain planning targets only. Reassess after the full baseline is available; do not optimize for a raw count.

## 4. Measurement limitations and follow-up

- Same provider, date, root-domain/subdomain scope and API dataset were used for each domain; results are a directional apples-to-apples provider comparison, not a full market census.
- DataForSEO's index may omit links, retain stale source URLs, or classify broken pages differently from a live browser fetch.
- The provider result does not expose the Google Search Console Links report, and the current Supermetrics GSC connector does not expose that report's fields.
- Complete the GSC UI export for Top linking sites, Top linked pages and Top linking text, then reconcile against live source/target fetches.
- For Trendy, inspect the high-volume seooptimizationdirectory.com and other largest source groups before attributing the 2,226 broken links to genuine cleanup or acquisition work.
- For PartsDeal, manually review relevant domains separately from obvious low-quality/noise sources.
- For CV Spares, repeat with a distinct provider only when a suitable entitlement is available; do not use a zero placeholder.

**Decision:** The competitor benchmark is now populated for Souviks, PartsDeal and Trendy; CV Spares remains unbenchmarked. It supports a relevance-first, quality-controlled link strategy, not a volume race.

## 5. Reconciliation caveat: overview vs referring-domain table

The provider's headline summary and its separate referring-domain list are not perfectly reconciled in the returned payloads:

| Domain | Overview referring-domain summary | Referring-domain table totalCount |
|---|---:|---:|
| PartsDeal | 72 | 66 |
| Trendy | 237 | 206 |
| Souviks | 1 | 1 |

The discrepancy is 6 domains for PartsDeal and 31 for Trendy. It may reflect endpoint aggregation/filtering differences, but the payload does not explain the delta. Keep the overview values as vendor-reported headline estimates and retain the table counts separately; do not add or average them. A new provider or downloadable full export would be needed to reconcile the discrepancy. This reinforces that these are indicative comparisons, not audited backlink inventories.