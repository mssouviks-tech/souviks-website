# Google Search Console Links Export Review — 15 December 2026

**Programme:** Souviks SEO Growth Programme 2027\
**Property:** `sc-domain:souviks.co.in`\
**Source:** Owner-uploaded Google Search Console `Latest links` CSV, exported 15 December 2026.\
**Status:** Initial populated sample; not a complete referring-domain or backlink inventory.

## 1. Export contents

The CSV contains four data rows and two columns: `Linking page` and `Last crawled`. It does not include destination URL, anchor text, link attribute (`follow`/`nofollow`), link count, first-seen date, or page-level authority metrics.

| Linking page host | Linking page path | Last crawled | Initial classification |
|---|---|---:|---|
| `fix-price-history-and-monito.souviks-website.pages.dev` | `/en/forgot-password` | 25 Nov 2026 | Souviks-labelled Cloudflare Pages preview/deployment host; likely controlled preview, not independent editorial authority. |
| `fix-price-history-and-monito.souviks-website.pages.dev` | `/en/products/886720000004-water-pump-2518-e3-mod-high-flow` | 25 Nov 2026 | Same preview host; second linking page, not a separate referring host. |
| `sunaam.io` | `/directory/bahula/car_parts/souviks-ondal` | 21 Nov 2026 | Local business/category directory listing; verify name, address, telephone, category and canonical website URL before treating as a quality citation. |
| `www.facebook.com` | `/souviksandal/` | 17 Nov 2026 | Branded social profile/page; useful as an entity-presence reference, but not equivalent to an independent editorial endorsement. |

**Observed count:** four linking-page rows across three distinct hostnames. Two rows come from the same Cloudflare Pages preview hostname. For a conservative external-citation sample, the CSV contains two non-preview hosts: `sunaam.io` and `www.facebook.com`.

## 2. Cloudflare Pages preview signal

Search Console lists two linking pages on `fix-price-history-and-monito.souviks-website.pages.dev`. The hostname is consistent with the Souviks website's Cloudflare Pages preview naming, but this CSV alone does not prove ownership, indexation, or the destination of each link.

The `Last crawled` values show Google crawled those source pages on 25 November 2026. They do **not** prove that the preview pages are indexed, that their links are followed, or that they contribute ranking authority.

**Required check:** confirm the hostname belongs to the Souviks Cloudflare Pages project, then inspect preview access controls and crawler directives. Preview deployments should not become independent, indexable copies of production. Prefer Cloudflare Access or an environment-specific `X-Robots-Tag: noindex`/robots policy for preview hosts while keeping the production host crawlable. Validate the actual response headers and HTML before changing any rules.

## 3. What can and cannot be concluded

- The export is now populated, unlike the archived 16 November CSVs that contained headers only.
- It provides four source-page examples and three hostnames, not a complete count of referring domains or backlinks.
- The directory and Facebook records are leads for citation/entity consistency checks, not proof of followed links or authority.
- No link quality, anchor relevance, spam, or dofollow/nofollow classification can be assigned from these two CSV columns.
- Do not report four independent referring domains, four followed backlinks, or a backlink growth figure from this file.
- The connected Ahrefs backlink-statistics endpoint still returns `Insufficient plan`; its free Domain Rating response is not a replacement for a referring-domain count.

## 4. Next evidence required

1. Export Search Console **Top linking sites** and **Top linked pages** reports, preserving the export date and property.
2. Inspect the two Cloudflare preview source URLs and ensure preview deployments cannot compete with production in search.
3. Verify the Sunaam directory NAP and website URL against the current approved business details.
4. Inspect the Facebook profile's website link and business identity; do not infer link attributes from the CSV.
5. If a complete competitor-grade link graph is required, use an entitled backlink index; do not upgrade or purchase a plan without approval.

**P0 status:** a first-party GSC Links sample has been reviewed. The programme's complete referring-domain/backlink baseline remains open.


## 5. Wider external-citation and directory-quality checks — 20 December 2026

The 15 December file remains a four-row source-page sample, not a complete link graph. The current follow-up is recorded in [Backlink and external citation baseline — 20 December 2026](backlink-baseline-2026-12-20.md).

Additional public checks found:
- **AgentTru.st:** the current public directory page is a machine-readable Souviks Catalogue Agent profile and advertises `wwe.souviks.co.in/.well-known/agent-card.json`. It says hostname control was checked, not the operator's business identity; direct access to the advertised host/card was unavailable in this review. Treat this as an unverified technical discovery reference, not a confirmed editorial link.
- **BharatiBiz:** the public Souviks listing shows phone `094342 16018`, email `mssouvik@gmail.com`, and hours 06:00–21:00 daily, and says no website URL is listed. These details differ from the current Souviks Contact page. Verify control and current business details before correcting or claiming the listing.
- **Justdial:** the currently crawled Asansol Wheel Spare Parts result associates Souviks with a “Rear Hatchback Hinge Kit” for hatchback vehicles, despite Souviks' public site describing a commercial-vehicle parts business. This is a data-quality correction lead, not a useful backlink. Verify the owner listing and product mapping before requesting an edit.
- **Bengal Chamber MSME Business Directory:** the official directory presents a possible West Bengal business-profile opportunity. Eligibility, costs, profile fields and website-link policy still need confirmation; no form has been submitted and no contact has been made.

The public Souviks Contact page currently displays +91 94343 31896 and +91 79082 15701, Andal More, Mon–Sat 07:00–19:30 and Sunday 08:00–19:00. Do not copy older directory data into new citations until the owner confirms the canonical NAP and map pin.

No listing has been edited, no organisation contacted and no paid link or membership activity initiated.


## 6. Supermetrics GSC connector test — 20 December 2026

The connected Supermetrics Google Search Console source `GW` is authenticated for `sc-domain:souviks.co.in`. A fresh page-filtered Search Analytics query succeeded for 21 September–19 December 2026. However, field discovery returned 64 fields and no Links-report fields (Top linking sites, Top linked pages, top linking text, linking page, target URL, anchor text or referring domain). Available report types are Default, Error Counts, Error Samples, Search Appearance, Sitemaps and Standard. The Supermetrics GSC connection is working, but this connector does not expose the GSC Links report.

The official Search Console API reference lists Search Analytics, Sitemaps, Sites and URL Inspection; it does not list a Links report API service: https://developers.google.com/webmaster-tools/v1/api_reference_index. Google's Links report is exported from the authenticated UI: https://support.google.com/webmasters/answer/9049606?hl=en.

Direct property entry point:
`https://search.google.com/search-console/links?resource_id=sc-domain%3Asouviks.co.in`

Fresh page-level and query-level Search Analytics evidence, plus the resource recommendation based on Tata Signa demand, is recorded in [Supermetrics GSC capability check — 20 December 2026](supermetrics-gsc-capability-check-2026-12-20.md). These search-performance data are not backlink data and do not close the complete referring-domain baseline.

## 7. Current owner-alias and listing correction findings — 20 December 2026

### Legacy alias routing

Repository review on the active PR branch shows that functions/_middleware.js already declares souviks.co.in, w.souviks.co.in, ww.souviks.co.in, ww2.souviks.co.in, wwe.souviks.co.in, wwww.souviks.co.in and qqq.souviks.co.in as legacy hosts, redirecting them to https://www.souviks.co.in with HTTP 301. The four historical GSC redirect-error rows on wwe.souviks.co.in were also recorded in the 23 November coverage reconciliation. Code-level routing is therefore intentional; live Cloudflare DNS/custom-domain bindings and TLS validity remain unverified.

The current AgentTru.st wwe listing describes Souviks' machine-readable catalogue and says hostname control was checked, but explicitly does not identify the operator. Its displayed certificate validity date is 12 December 2026 even though the same listing displays a recent check around 16 hours before the 20 December retrieval. Treat its freshness/TLS details as inconsistent or stale, not as a current verified certificate. No hostname or card edit was made.

### Current wrong Justdial product association

The public Asansol Wheel Spare Parts listing currently associates Souviks with “Rear Hatchback Hinge Kit”, “Suitable For: Hatchback Vehicles” and “Hinge Kit Model X”. This is inconsistent with Souviks' commercial-vehicle parts positioning. Another category result also surfaces a “Universal Hood Hinge Assembly” association. This is the most concrete current directory-data correction lead. No Justdial account is connected, so the listing could not be edited here.

### BharatiBiz mismatch

The current public listing shows 094342 16018, mssouvik@gmail.com and 06:00–21:00 daily, and states that no website is listed. These values differ from Souviks' current official contact page. Confirm canonical contact details with the owner before any listing edit; no profile access is connected.

### Action status

- Code-level alias redirects: verified in the active repository branch.
- Cloudflare DNS/custom-domain and TLS check: open; requires Cloudflare control-plane access.
- GSC Links export: open; the Search Console report needs the authenticated UI export because Supermetrics has no Links dimensions and OpenSEO's project has no Google account connected.
- Justdial/BharatiBiz/Sunaam/Facebook edits: open; owner-controlled profile/account access and confirmed NAP required.
- No outreach, listing changes, memberships or payments have been initiated.

## 8. Second GSC export — More sample links, 20 December 2026

Owner-uploaded file: `docs/seo/source-evidence/gsc-more-sample-links-2026-12-20.csv` (original export preserved in this PR).

The file contains one column, `Linking page`, and four data rows. They are:
- `https://fix-price-history-and-monito.souviks-website.pages.dev/en/forgot-password`
- `https://fix-price-history-and-monito.souviks-website.pages.dev/en/products/886720000004-water-pump-2518-e3-mod-high-flow`
- `https://sunaam.io/directory/bahula/car_parts/souviks-ondal`
- `https://www.facebook.com/souviksandal/`

All four rows exactly match the source pages in the 15 December Latest links sample. This adds a second export dated 20 December but no new source URL, source hostname or referring domain relative to that prior sample. Do not add the two CSVs together as eight separate links.

The file contains no target URL, anchor, link attribute, last-crawled date, link count or source status. The two Cloudflare Pages rows remain a likely controlled preview hostname; Sunaam remains a directory citation to verify; Facebook remains an owned social reference. None can be classified as a followed editorial backlink from this file.

**BL-01 remains open.** This is a second sample export, not the complete GSC Links tables. Top linking sites, Top linked pages and Top linking text are still required from the authenticated Search Console UI.