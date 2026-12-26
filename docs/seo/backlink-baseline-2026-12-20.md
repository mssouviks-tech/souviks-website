# Backlink and external citation baseline — 20 December 2026

**Programme:** Souviks SEO Growth Programme 2027
**Property:** `sc-domain:souviks.co.in`
**Pull request:** #291 (Draft)
**Status:** Partial evidence review; a complete referring-domain baseline is **not established**. This is a point-in-time baseline dated 20 December 2026; no outreach or paid activity had been initiated by that date. The owner-approved no-cost outreach pass began on 26 December 2026 and is logged in `authority-outreach-register-2026-12-26.md`. No paid activity has been authorised or initiated.

## 1. Executive finding

The evidence currently available does not support a clean count of live, independent, valuable referring domains.

| Evidence source | What it currently shows | What it does not prove |
|---|---|---|
| Google Search Console, `Latest links`, exported 15 Dec 2026 | Four linking-page rows across three source hostnames; two are on the Souviks-labelled Cloudflare Pages preview hostname, one on Sunaam, and one on Facebook. | Complete referring-domain count, destination URLs, link attributes, anchors, link equity or current page availability. |
| DataForSEO Live Backlinks, fetched 13 Dec 2026 | 10 backlink rows, one referring domain, five referring pages, all five marked nofollow. The only referring domain was `agenttru.st`. | A healthy editorial backlink; the sampled source and target URLs were returning 404 at that time. |
| Ahrefs free Domain Rating lookup, 20 Dec 2026 | DR 0.0 for both `souviks.co.in` and `www.souviks.co.in`. | Referring-domain or backlink count. DR 0 does not mean there are no links. |
| Ahrefs Site Explorer / project data | Both connected Ahrefs account links returned `Insufficient plan` for referring-domain and project endpoints. | No current link inventory or history can be fetched from this account. |
| Public directory and business-profile checks | Souviks has external directory/profile references, but several have missing or inconsistent business data. | A followed link, independent editorial endorsement or verified website citation unless the target link and listing data are inspected. |

**Conservative assessment:** zero verified valuable editorial/followed referring domains in the evidence reviewed. This is an evidence-quality assessment, not a claim that Souviks has zero backlinks. The historical DataForSEO result found one referring domain, but all five returned rows were nofollow and the inspected source/target URLs were stale 404s.

## 2. First-party Google Search Console evidence

### 2.1 Populated 15 December export

Source file: `souviks.co.in-Latest links-2026-12-15.csv` (owner-uploaded Library export).

The file contains only two fields: `Linking page` and `Last crawled`.

| Source hostname | Linking page | Last crawled | Classification |
|---|---|---:|---|
| `fix-price-history-and-monito.souviks-website.pages.dev` | `/en/forgot-password` | 25 Nov 2026 | Souviks-labelled Cloudflare Pages preview hostname. Treat as a likely self-generated/controlled preview source until ownership and project mapping are confirmed; not earned authority. |
| Same preview hostname | `/en/products/886720000004-water-pump-2518-e3-mod-high-flow` | 25 Nov 2026 | Second source page on the same hostname; not a second referring domain. |
| `sunaam.io` | `/directory/bahula/car_parts/souviks-ondal` | 21 Nov 2026 | Local-business directory page. GSC records it as a linking page, but the export omits the destination URL and link attribute. The page could not be fetched during this review. Verify the business data and actual website target before quality classification. |
| `www.facebook.com` | `/souviksandal/` | 17 Nov 2026 | Souviks-branded social profile. Useful owned-profile/entity presence; not an independent editorial endorsement. The export does not show which target URL is linked or its attribute. |

**Observed sample:** four linking-page rows, three source hostnames, two non-preview hostnames. Do not call this “three referring domains” or “two earned referring domains”; the export is page-level, the Cloudflare host is likely controlled, and the Facebook profile is a Souviks-owned social property.

### 2.2 Older exports

The two archived 16 November files — `souviks.co.in-Latest links-2026-11-16.csv` and `souviks.co.in-More sample links-2026-11-16.csv` — contain headers only. They are empty exports, not evidence that there were no backlinks.

### 2.3 Missing first-party evidence

The full GSC Links report export is still required:
- **Top linking sites** — export all available rows and preserve the property/date.
- **Top linked pages** — export all available rows and preserve the property/date.

The current connector access used for GSC performance does not return the complete Links report or per-link destination/attribute fields. The uploaded `Latest links` sample is not a substitute.

## 3. Third-party index reconciliation

### 3.1 DataForSEO historical snapshot — 13 December 2026

The existing technical SEO register records:

| Metric | DataForSEO result |
|---|---:|
| Backlinks in summary | 10 |
| Referring domains | 1 |
| Referring pages | 5 |
| Referring pages marked nofollow | 5 |
| Referring-domain spam score | 5 |
| First seen | 21 Sep 2026 |

The only returned referring domain was `agenttru.st`. The five rows pointed to Souviks `/.well-known/agent-card.json` at the root or malformed host variants (`ww`, `wwww`, `qqq`, `wwe`). The five rows were all nofollow and rank 0. The sampled source pages and root/www card targets returned HTTP 404 on the 13 December fetch.

This is a dated third-party index observation, not a current live link inventory. It provides no basis for disavowing links or claiming an active authority signal.

### 3.2 AgentTru.st recheck — 20 December 2026

The public AgentTru.st directory currently has a “Souviks Catalogue Agent” page that advertises an A2A card at `https://wwe.souviks.co.in/.well-known/agent-card.json`. The directory states that it checked control of the hostname, but does not verify who operates it; the catalogue entries are publisher-declared. During this review, direct retrieval of the `wwe.souviks.co.in` host and card URL was unavailable.

Treat this as an **unverified machine-readable discovery reference**, not a confirmed corporate backlink or editorial endorsement. Before counting or promoting it:
1. Confirm whether `wwe.souviks.co.in` is an intended Souviks-controlled hostname or a typo/legacy variant.
2. Verify DNS, TLS, HTTP response, card contents and canonical links.
3. Verify that any canonical website references use the production `https://www.souviks.co.in/` domain and that the advertised owner/provider claims are accurate.
4. Check whether the directory link is live and inspect its rel attribute.

Do not create additional host variants or publish a second agent card just to gain a directory link.

### 3.3 Ahrefs snapshot and access limitation — 20 December 2026

The connected free Domain Rating endpoint returned:
- `souviks.co.in`: DR 0.0
- `www.souviks.co.in`: DR 0.0

This is a vendor metric snapshot, not a Google metric and not a referring-domain count. Both linked Ahrefs account connections returned `Insufficient plan` for Site Explorer referring-domain data and management-project data. No Ahrefs link count, new/lost-link history, anchor report or competitor link intersect is claimed.

The 13 December DataForSEO competitor comparison remains in `competitor-response-register.md` as a historical snapshot. Its values must not be presented as a fresh December 20 collection.

## 4. Public citations and business-profile accuracy

These are citation/entity checks, not confirmed backlink counts.

| Source | Current public evidence | Finding / next action |
|---|---|---|
| [Sunaam listing](https://sunaam.io/directory/bahula/car_parts/souviks-ondal) | The 15 December GSC export records the listing as a linking page. The exact listing URL was not retrievable in this review. | Check ownership/claim access, exact website target, NAP, category and hours before classifying it. Do not count it as a quality followed link yet. |
| [Facebook profile](https://www.facebook.com/souviksandal/) | Listed in the 15 December GSC export. | Confirm that the website button points to the production canonical domain and that business details are current. This is an owned profile, not an independent earned link. |
| [BharatiBiz profile](https://www.bharatibiz.com/en/souviks-094342-16018) | Shows Souviks at beside NH-2, Andal; phone `094342 16018`; email `mssouvik@gmail.com`; hours 6 AM–9 PM every day; and says no website URL is listed. | The public details differ from the current Souviks contact page. Verify control of the profile and correct/claim it only after business-owner confirmation. It currently provides no visible website backlink. |
| [Justdial Wheel Spare Parts results](https://m.justdial.com/jdmart/Asansol/Wheel-Spare-Parts/jdm-1005725-ent-6-13349118) | The result associates Souviks with a “Rear Hatchback Hinge Kit” for hatchback vehicles, while using an Andal More address. | This product/application association appears inconsistent with Souviks’ commercial-vehicle positioning. Check the owner’s Justdial account and correct inaccurate product/category associations. Do not count this product page as an earned website link. |
| [Justdial Drive Assy results](https://m.justdial.com/jdmart/Asansol/Drive-Assy/jdm-1005725-ent-6-22434407) | Search result snippets also show Souviks among hinge-related results; the opened page associates the Souviks seller row with the hatchback hinge kit. | Verify the business listing and whether the product mapping is under Souviks’ control before requesting corrections. |
| [AgentTru.st Souviks Catalogue Agent](https://agenttru.st/agent/wwe.souviks.co.in) | Machine-readable directory profile; current card target is the `wwe.` subdomain. | Verify the hostname and card before treating it as a corporate citation. Hostname control is not proof of business identity. |

### 4.1 NAP consistency gate

The current official [Souviks Contact page](https://www.souviks.co.in/en/contact) displays:
- Phone: `+91 94343 31896` and `+91 79082 15701`
- Location: Andal More, Andal, West Bengal
- Monday–Saturday: 07:00–19:30
- Sunday: 08:00–19:00

BharatiBiz displays a different phone, email and opening-hours schedule. The profile should not be bulk-copied into more directories. First confirm the legal business name, postal address/door number, public phone/email, Sunday hours, map pin and permitted service-area wording against the owner’s current business records and Google Business Profile.

## 5. Qualified acquisition opportunities

Prioritise **accurate citations and real industry references**, not directory volume.

| Priority | Opportunity | Why it fits | Qualification required | Current state |
|---|---|---|---|---|
| P1 | Correct existing Sunaam, Facebook, BharatiBiz and Justdial data | Existing local/entity references can be made accurate and consistent. | Listing ownership, exact production website URL, NAP, categories, product links and link attributes. | Research only; no edits made. |
| P2 | [The Bengal Chamber MSME Business Directory](https://msme.bengalchamber.com/index.html) | The official directory is intended for businesses in Kolkata/West Bengal and advertises member/stakeholder visibility and verified profiles. | Confirm eligibility for a Durgapur proprietorship, current fees, listing fields, website-link policy and whether the profile is publicly indexable. A listing or followed link is not guaranteed. | Candidate only; no form submitted or contact made. |
| P2 | Durgapur Chamber of Commerce & Industry | Local business network and member directory may offer genuine business discovery. | Confirm current membership eligibility, directory details and fees; its publicly available member material appears dated. | Candidate only. |
| P3 | Indian Chamber of Commerce | National network with SME/logistics/trade activities. | Compare membership categories, total fees, practical benefit and public directory profile requirements. Do not join solely to obtain a backlink. | Candidate only; no spend approved. |
| P2 | Documented suppliers / brand channel partners | Manufacturer/distributor stockist listings can be relevant to buyers. | Written evidence of the actual supplier/channel relationship and the listing’s permitted wording. No “authorised dealer” claim without documents. | Relationship-by-relationship review required. |
| P2 | Workshops, fleets, technical institutes and trade publications | Real audience overlap; technical resources can earn editorial links and referral visits. | Named reviewer, original useful resource, permissions and a genuine collaboration. Do not ask for a guaranteed followed link. | No contact made. |

The Bengal Chamber’s official MSME directory describes business visibility and verified profiles, but the fee and whether the listing includes a live external website link still need confirmation. See its [directory](https://msme.bengalchamber.com/index.html) and the published [registration form](https://forms.gle/t6vSm2SiHWRcJgMM7). Do not submit the form or represent Souviks as a member before eligibility and fee approval.

## 6. Corrective action register

| ID | Action | Acceptance evidence | Priority |
|---|---|---|---|
| BL-01 | Obtain complete GSC Top linking sites and Top linked pages exports for `sc-domain:souviks.co.in`. | Dated original exports saved in the project; linking sites and linked pages reconcile; no claims beyond exported columns. | P0 |
| BL-02 | Verify the Cloudflare Pages preview hostname. | Host/project mapping, response headers, robots/access controls and preview indexability documented; prevent preview copies competing with production if they are controlled deployments. | P0 |
| BL-03 | Verify Sunaam and Facebook links. | Live page capture, actual target URL, link attribute, business details and owner/control status. | P1 |
| BL-04 | Reconcile BharatiBiz and Justdial business listings. | Owner confirms correct NAP; inaccurate phone/email/hours/category/product mappings are corrected through owned listing accounts or platform support. | P1 |
| BL-05 | Verify the AgentTru.st `wwe.` host/card. | DNS/TLS/HTTP, card content, operator identity and canonical production-domain references confirmed. | P1 |
| BL-06 | Qualify Bengal Chamber MSME Directory. | Written current eligibility, fees, website-link policy and profile terms recorded; owner approval before submission/spend. | P2 |
| BL-07 | Obtain one usable third-party referring-domain index snapshot. | Provider, date, scope, unique root-domain list, source URLs, live status, follow/nofollow, target URLs and link quality fields retained. | P0 |
| BL-08 | Earn useful industry references after the measurement baseline. | Relevant independent websites publish genuinely useful supplier/partner/editorial/resource references; links and referral visits recorded. | P2 |

## 7. Counting rules and guardrails

- Count unique **root referring domains**, not linking-page rows, subdomains, backlinks or social profiles as separate domains.
- Separate owned properties, controlled preview environments, social profiles, directories, AI discovery indexes and independent editorial/partner references.
- A GSC “linking page” row is evidence of a discovered source page; it does not reveal link attribute, anchor, destination URL or current availability in the supplied export.
- A directory listing is not a useful backlink merely because it exists. Check link target, rel attribute, indexability, business accuracy and buyer relevance.
- Domain Rating / Domain Authority and provider spam scores are third-party comparative diagnostics, not Google ranking factors or disavow instructions.
- Do not buy ranking links, use PBNs, automate bulk link creation, participate in manipulative reciprocal exchanges or condition partnership work on followed links.
- Do not submit a disavow file based on the old five nofollow 404 records alone.
- Do not contact organisations, submit membership forms, publish partner claims or spend money without explicit business-owner approval.

## 8. Next review

Re-run this audit only after the GSC Links exports and an entitled third-party link inventory are available. Preserve the same property, subdomain scope, country/language database, provider and collection date for comparisons. The six-month proposal of 12–20 new relevant referring domains remains a planning hypothesis; reassess it after the defensible starting baseline is established.


## 9. Supermetrics Google Search Console capability check — 20 December 2026

The connected Supermetrics Google Search Console source is authenticated for `sc-domain:souviks.co.in`. A fresh 90-day Search Analytics query completed successfully for 21 September–19 December 2026. However, the connector's 64-field discovery returns Search Analytics and Sitemaps fields only; it has no `Top linking sites`, `Top linked pages`, linking-page, destination-URL, link-text or referring-domain fields. The GSC data source exposes only the report types Default, Error Counts, Error Samples, Search Appearance, Sitemaps and Standard. This is not an authentication failure; the requested Links tables are not in the connector's supported schema.

The official Search Console API reference lists Search Analytics, Sitemaps, Sites and URL Inspection services, but no Links report API service: https://developers.google.com/webmaster-tools/v1/api_reference_index. The Links report itself is available in the authenticated Search Console UI: https://support.google.com/webmasters/answer/9049606?hl=en.

For the actual GSC link inventory, export from the Links UI:
- External links → Top linking sites → MORE → export the full table.
- External links → Top linked pages → MORE → export the full table.
- Top linking text → export the table.
- Drill into valuable or suspicious sites/pages to retain source linking-page and target-URL detail.

Direct entry point for the connected property:
`https://search.google.com/search-console/links?resource_id=sc-domain%3Asouviks.co.in`

Google's own documentation says its Links report is a sample rather than a complete inventory, groups sites by root domain, may include links that are no longer live, and does not state whether a link is nofollow. The output must therefore be reconciled against a third-party live link index and direct source-page checks.

The live Search Analytics snapshot is recorded in [Supermetrics GSC capability check — 20 December 2026](supermetrics-gsc-capability-check-2026-12-20.md). It identified the Tata Signa vehicle page as a useful link-worthy resource opportunity (861 impressions / 12 clicks in the 90-day period; identifiable queries include “tata signa parts”, “tata signa parts catalogue” and “tata signa spare parts price list”). This supports preparing an identification/RFQ checklist, not publishing a static price list.

**Current decision:** GSC authentication is confirmed and Search Analytics data has been retrieved. The complete GSC Links export remains outstanding because the current Supermetrics connector does not expose it; no backlink count is inferred from the Search Analytics rows.

## 10. OpenSEO live backlink recheck — 20 December 2026

A refreshed OpenSEO / DataForSEO Backlinks API collection was completed on 20 December 2026 for `souviks.co.in`, scope `subdomains`. The individual backlink profile returned five source-page rows grouped under one referring domain. The overview summary reports 10 backlinks, five referring pages and one referring domain; each displayed source-page row has `linksCount: 2`, explaining the 10-link total.

| Metric | OpenSEO result, fetched 20 Dec 2026 |
|---|---:|
| Backlinks | 10 |
| Referring domains | 1 |
| Referring pages | 5 |
| Dofollow rows | 0 |
| Nofollow rows | 5 |
| Broken backlinks / pages in summary | 0 / 0 |
| Referring-domain spam score | 5 |
| Referring domain | `agenttru.st` |

All five returned rows have `rel=nofollow noopener`, rank 0 and spam score 5. Their source pages are:
- `https://agenttru.st/agent/souviks.co.in` → `https://souviks.co.in/.well-known/agent-card.json`
- `https://agenttru.st/agent/ww.souviks.co.in` → `https://ww.souviks.co.in/.well-known/agent-card.json`
- `https://agenttru.st/agent/wwww.souviks.co.in` → `https://wwww.souviks.co.in/.well-known/agent-card.json`
- `https://agenttru.st/agent/qqq.souviks.co.in` → `https://qqq.souviks.co.in/.well-known/agent-card.json`
- `https://agenttru.st/agent/wwe.souviks.co.in` → `https://wwe.souviks.co.in/.well-known/agent-card.json`

The provider overview's spam-filtered and unfiltered totals are identical (10 backlinks / one referring domain). This does not validate the HTTP status of each target URL: the API's `isBroken=false` is a provider status field, not a fresh browser fetch in this audit. The public AgentTru.st profile currently describes the Souviks Catalogue Agent and says that it checked hostname control, not operator identity. Keep this in the machine-discovery category, not editorial authority or an independent partner endorsement.

**Reconciliation with the earlier 13 December snapshot:** the 20 December result repeats the same one-domain/five-page/10-link profile and same five hostname variants. It strengthens confidence that the provider's index is stable; it does not create new referring-domain growth. No link acquisition, listing submission, disavowal or outreach has been performed.

### BL-07 status

The third-party provider inventory requirement is now partially satisfied: a dated 20 December provider export is recorded with source/target URLs, link attributes, first/last seen, spam score and root-domain grouping. It does **not** constitute a multi-provider or independently verified full-link inventory. The remaining P0 work is the complete GSC UI export (Top linking sites, Top linked pages, Top linking text) and direct live checks of source/target URLs.

### Next backlink work

1. Obtain the GSC Links UI exports for the property and retain the original files.
2. Directly test production and non-production agent-card hosts; confirm which hostnames are actually controlled and intended, and redirect/retire accidental variants only after DNS and service ownership are confirmed.
3. Correct existing directory NAP/product errors through owner-controlled accounts after business details are confirmed.
4. Only then qualify relevant industry citations, supplier listings and trade references; do not buy links or treat nofollow machine listings as authority acquisition.

## 11. Legacy-host, preview and public-citation reconciliation — 20 December 2026

### 11.1 AgentTru.st aliases are present in the website's redirect contract

Repository review of the active PR branch confirms that functions/_middleware.js defines the following legacy hostnames: souviks.co.in, w.souviks.co.in, ww.souviks.co.in, ww2.souviks.co.in, wwe.souviks.co.in, wwww.souviks.co.in and qqq.souviks.co.in. Requests on these hosts are redirected with HTTP 301 to the canonical www.souviks.co.in host, retaining the normalized page path. This means the five AgentTru.st card destinations are aliases already acknowledged by the repository, not evidence by themselves of an attacker-created hostname.

The 23 November GSC coverage reconciliation also recorded four historical redirect-error URLs on wwe.souviks.co.in and explicitly noted that the alias must be configured as a Cloudflare Pages custom domain/DNS alias; repository code cannot create or prove that DNS binding. The code review therefore closes the question of intended application routing, but not the live DNS/TLS state of each alias.

The PR also adds X-Robots-Tag: noindex, nofollow to Cloudflare Pages preview hosts ending in .pages.dev, with a regression contract. That addresses the separate preview-host duplication risk; it does not change the legacy production alias redirects.

### 11.2 AgentTru.st listing recheck

The current public AgentTru.st listing for wwe.souviks.co.in describes a Souviks Catalogue Agent and enumerates the site's public catalogue/search resources. It records that hostname control was checked but explicitly says this does not establish who operates the hostname. It also reports a Google Trust Services certificate valid until 12 December 2026 while simultaneously showing a check approximately 16 hours ago on the page retrieved 20 December. That timestamp/certificate combination is inconsistent or stale and must not be treated as a verified current TLS observation.

The listing is therefore classified as a machine-discovery reference with unverified operator identity and stale/inconsistent freshness metadata. The provider's DataForSEO record reports no broken backlinks, but this is not a live HTTPS fetch. Direct card and alias-host fetches were not completed in this environment: the public fetch provider had exhausted its available credits, and the direct endpoint was not retrievable through the available web fetch path. No DNS changes, certificate changes, or card edits were made.

**Corrective decision:** keep the existing 301 legacy-host handling; do not create additional alias hosts. Complete an owner-side Cloudflare DNS/custom-domain and TLS check for wwe, qqq, wwww, ww and ww2; confirm all intended aliases resolve and redirect directly to www.souviks.co.in. If a hostname is no longer intentionally owned, remove its DNS/custom-domain binding only after confirming it is not used by another business system.

### 11.3 Current public business-citation recheck

| Listing | Current public evidence | Assessment / action |
|---|---|---|
| Justdial — Asansol Wheel Spare Parts | The Souviks seller row is attached to “Rear Hatchback Hinge Kit”, with “Suitable For: Hatchback Vehicles” and “Hinge Kit Model X”. Another category result attaches a “Universal Hood Hinge Assembly” to Souviks and describes universal application. | Product/category mapping is inconsistent with the commercial-vehicle parts positioning presented on Souviks' website. This is a high-priority listing correction. No Justdial owner account is connected here, so no listing was edited. Use owner-side Justdial account/support to remove or correct the wrong product associations and verify category, seller address and official website URL. |
| BharatiBiz | Shows phone 094342 16018, mssouvik@gmail.com and 06:00–21:00 daily; the profile says no website URL is listed. | These details differ from Souviks' official contact page, which shows +91 94343 31896 and +91 79082 15701, and Monday–Saturday 07:00–19:30 / Sunday 08:00–19:00. Owner must confirm canonical NAP and email before any edit. No profile ownership or edit access is connected. |
| Sunaam | The 15 December GSC sample records the Sunaam directory page as a linking page; direct re-fetch still did not produce a readable listing. | Existing discovery evidence only; actual target URL, link attribute, current listing fields and page availability remain unverified. |
| Facebook | The 15 December GSC sample records the Souviks Facebook profile page. | Treat as an owned social profile, not an independent editorial reference. Verify the profile's website button points to the canonical production domain through the owner account. |

Google Business Profile is not connected to the available publishing profile (the location-list action returned no connected Google Business account). The current Google Business Profile could therefore not be inspected or edited. No directory profile, Facebook profile or Google Business Profile has been changed.

### 11.4 Remaining hard gates

- **GSC Links export:** still not retrievable in this environment. Supermetrics is authenticated but does not provide Links report fields; the new OpenSEO project has no Google account connected; the browser session has no Search Console tab; the Search Console Links report is a UI export and the official API has no Links endpoint. Top linking sites, Top linked pages and Top linking text must be exported from the connected property UI and saved to the project. Direct entry point: https://search.google.com/search-console/links?resource_id=sc-domain%3Asouviks.co.in.
- **Live hostname/DNS/TLS:** code-level alias behavior is confirmed; Cloudflare DNS/custom-domain bindings and certificate validity require the connected Cloudflare account or owner-side dashboard. Do not guess or change DNS from the repository.
- **Third-party listing corrections:** Justdial and BharatiBiz are actionable, but no authenticated owner account or verified business-data approval is available in this session. No public edit has been submitted.
- **External outreach and paid membership:** no chamber, publication, supplier or directory has been contacted; no form, membership, sponsorship or link placement has been purchased or submitted. The revised prospect qualification is in authority-outreach-pack.md.
- **Competitor link baseline:** a dated three-domain provider comparison is now recorded in competitor-backlink-benchmark-2026-12-20.md. CV Spares remains unbenchmarked because the provider returned null fields, not zero.

**Updated conclusion:** Souviks has one machine-discovery referring domain in the current third-party index, with five nofollow source-page rows. The repository has an explicit redirect contract for the agent hostname variants. The most concrete existing citation issue is the wrong Justdial product/application mapping; the main acquisition opportunity is a properly qualified local BCC&I MSME directory profile and relevant CV-industry editorial/technical contributions. The full first-party GSC Links export and live Cloudflare DNS/TLS verification remain open.

## 12. Google Search Console “More sample links” export — 20 December 2026

**Source file:** owner-uploaded `docs/seo/source-evidence/gsc-more-sample-links-2026-12-20.csv` (original export preserved in this PR)\
**Export date:** 20 December 2026\
**Property:** `sc-domain:souviks.co.in` (as named by the export)\
**CSV shape:** one column (`Linking page`), four data rows.

| Linking page | Source-host classification |
|---|---|
| `https://fix-price-history-and-monito.souviks-website.pages.dev/en/forgot-password` | Souviks-labelled Cloudflare Pages preview hostname; likely controlled preview source, not earned external authority. |
| `https://fix-price-history-and-monito.souviks-website.pages.dev/en/products/886720000004-water-pump-2518-e3-mod-high-flow` | Same preview hostname; second source page, not a separate referring domain. |
| `https://sunaam.io/directory/bahula/car_parts/souviks-ondal` | Local business directory listing; actual destination URL, live state and link attribute not shown. |
| `https://www.facebook.com/souviksandal/` | Branded/owned social profile; not an independent editorial endorsement. |

### Reconciliation with the 15 December “Latest links” sample

All four source-page URLs in this 20 December More sample links export exactly match the four rows already recorded from the 15 December Latest links export. The file adds a new export date and confirms those sample pages are still present in a second GSC export, but it does **not** add a new source page, source hostname or referring root domain relative to the existing sample.

The CSV does not contain a destination URL, anchor text, link attribute, link count, last-crawled date or source-page status. It therefore cannot establish that any of these links is followed, currently live, or points to the canonical production host. In particular, the two preview rows should not be counted as external links and the Facebook profile should remain separately classified as an owned social profile.

**Updated first-party sample position:** the 15 December Latest links export (four source-page rows) and the 20 December More sample links export (the same four source-page rows) currently provide four distinct linking pages across three hostnames in the examined samples: one likely controlled Cloudflare Pages preview hostname, Sunaam and Facebook. This remains a sample-level observation, not a complete referring-domain inventory. Do not sum the two exports to eight rows or three earned referring domains.

### Next step

Continue to require the authenticated GSC Links report exports for Top linking sites, Top linked pages and Top linking text, plus direct source/target checks. The More sample links CSV alone does not close BL-01.

## 3.4 Fresh free Ahrefs Domain Rating lookup — 21 December 2026

A fresh Domain Rating v4 lookup was run for the same four competitors plus Souviks. The free endpoint returned:

| Domain | Ahrefs DR4 |
|---|---:|
| souviks.co.in | 0.0 |
| www.souviks.co.in | 0.0 |
| partsdeal.com | 0.0 |
| trucksparepart.in | 3.7 |
| cvspares.in | 0.0 |

This is a current free Ahrefs Domain Rating snapshot only. It is not a Google metric, not a referring-domain or backlink count, and a DR of 0.0 does not prove that a site has no backlinks. The two connected Ahrefs account links are both on the Free monthly plan with zero workspace API units; the paid Site Explorer referring-domain/backlink endpoints remain plan-restricted. No new/lost-link history, anchors, followed/nofollow inventory or competitor backlink comparison is claimed from this DR-only lookup.

Retain the 20 December snapshot and its original DR values as a dated historical entry; use this 21 December DR4 lookup as the latest free metric. The first-party GSC link exports and a usable full referring-domain provider snapshot remain outstanding.


## 3.5 Connected Google Search Console connector capability check — 26 December 2026

A fresh capability check was made through the authenticated Supermetrics Google Search Console data source on 26 December 2026:

- The connected property is `sc-domain:souviks.co.in`.
- The field catalogue exposes Search Analytics and sitemap/search-appearance fields (44 total), but it does not expose a dedicated Top linking sites, Top linked pages or full Links-report export dataset.
- The connected data source therefore remains useful for search-performance queries and sitemap reporting, but cannot close the full referring-domain/link-inventory requirement from this connector.
- No paid endpoint, subscription upgrade or additional Ahrefs entitlement was purchased or requested. The owner-approved cash budget remains ₹0.

**Next required evidence:** export the available `Top linking sites`, `Top linked pages` and (where available) `Top linking text` tables directly from the Google Search Console Links report, preserving the property and export date. Then inspect each source and target URL, ownership, destination and link attribute before classifying it. Do not treat Search Analytics' `anchor` dimension as a replacement for the Links report or as proof of a live backlink.
