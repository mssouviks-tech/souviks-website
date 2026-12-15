# Google Search Console URL Inspection Access Gap and Live Technical Crawl

**Date:** 15 December 2026  
**Programme:** Souviks SEO Growth Programme 2027  
**Working PR:** #291 — Draft; consolidated release only  
**Property:** `sc-domain:souviks.co.in`  
**Production host:** `https://www.souviks.co.in`

## Executive result

A public production crawl was completed for 15 representative URLs covering the homepage, category, brand, vehicle and product templates across English, Bengali and Hindi, plus `robots.txt`, the sitemap index and all five child sitemaps.

- 15 of 15 sampled page URLs returned HTTP 200.
- `robots.txt`, the sitemap index and all five child sitemaps returned HTTP 200 (7 of 7).
- All 15 sampled pages declared `index,follow,max-image-preview:large`.
- All sampled pages had a canonical link. The `/en/` homepage alias points to the root homepage; the root, Bengali and Hindi homepages are self-canonical.
- All 15 sampled pages exposed four hreflang alternates, but the language codes are still `en`, `bn`, `hi`, and `x-default`, not the programme's requested `en-IN`, `bn-IN`, `hi-IN`, and `x-default`.
- The sampled category, brand, vehicle and PDP pages contained the expected broad structured-data types.
- The checked priority PDP's production title tag is still clipped after an incomplete component phrase.

**Critical evidence boundary:** these are HTTP/source and sitemap observations only. They are not Google's indexation verdicts. No Google URL Inspection API response was obtained in this run.

## 1. URL sample

All page URLs below were requested with cache bypass (live fetch) on 15 December 2026 and returned HTTP 200.

| Template | English | Bengali | Hindi |
|---|---|---|---|
| Homepage | `/en/` | `/bn/` | `/hi/` |
| Category | `/en/categories/filters` | `/bn/categories/filters` | `/hi/categories/filters` |
| Brand | `/en/brands/tata-genuine-parts` | `/bn/brands/tata-genuine-parts` | `/hi/brands/tata-genuine-parts` |
| Vehicle | `/en/vehicles/tata-signa` | `/bn/vehicles/tata-signa` | `/hi/vehicles/tata-signa` |
| Product | `/en/products/885425092829-set-of-3-cp-pr-crb-190-dia` | `/bn/products/885425092829-set-of-3-cp-pr-crb-190-dia` | `/hi/products/885425092829-set-of-3-cp-pr-crb-190-dia` |

## 2. Sampled metadata and structured-data findings

### Canonical and robots

- Root homepage `/`: self-canonical.
- English homepage `/en/`: canonical points to `https://www.souviks.co.in/`. This is an alias to the root English homepage. The root target returns HTTP 200 and is the homepage URL in the pages sitemap.
- Bengali and Hindi homepages: self-canonical.
- All 12 sampled category, brand, vehicle and product URLs: self-canonical.
- All 15 sample pages: `index,follow,max-image-preview:large`.
- No sampled page exposed a `noindex` directive.

The homepage PageSpeed canonical warning must not be interpreted as proof of a broken canonical: `/en/` intentionally resolves its canonical identity to the root URL. No canonical change is recommended from this crawl.

### Hreflang — production issue remains

Every sampled page returned four alternate codes: `en`, `bn`, `hi`, and `x-default`.

The SEO programme's intended India-targeted codes are `en-IN`, `bn-IN`, `hi-IN`, plus `x-default`. The source-level synchronizer and a homepage workflow-allowlist correction are staged in PR #291, but the production crawl confirms that the existing production tags have not yet changed. The draft correction must still be generated, tested and reviewed in preview before it is considered ready.

This crawl did not independently verify full reciprocal alternate-target equality for every URL pair.

### Structured-data type presence

| Sample template | Structured-data types observed in raw HTML |
|---|---|
| Homepage | Organization, LocalBusiness, WebSite |
| Category | CollectionPage, ItemList, BreadcrumbList |
| Brand | CollectionPage, Brand, ItemList, BreadcrumbList |
| Vehicle | CollectionPage, Vehicle, ItemList, BreadcrumbList |
| Product | Product, Offer, Brand, BreadcrumbList |

This confirms that the expected broad schema types appear in the sample HTML. It is not equivalent to Google's Rich Results Test, full schema semantic validation or a Search Console rich-result verdict.

### Product snippet defect

The sampled product `885425092829` still has this production title pattern:

`Tata Genuine Parts - 885425092829 - Set of 3 (CP + PR + | Souviks`

The title cuts off before the component description is complete. The issue appears in English, Bengali and Hindi page title tags in this sample. The PR's generator correction must be verified in the latest preview and after release.

## 3. robots.txt and sitemap verification

### robots.txt

Live `https://www.souviks.co.in/robots.txt` returned HTTP 200.

The general crawler section includes:

- `User-agent: *`
- `Allow: /`
- `Disallow: /assets/temp/`
- `Disallow: /drafts/`
- A sitemap declaration for `https://www.souviks.co.in/sitemap.xml`.

Cloudflare-managed named crawler restrictions are present for training-oriented bots. The general rule allows crawling of public site pages; no general Google Search crawl block was found in this inspection.

### Sitemap index and child groups

The sitemap index returned HTTP 200 and lists five child groups. Every child sitemap returned HTTP 200.

| Sitemap | URLs returned | Representative URL membership |
|---|---:|---|
| `/sitemaps/pages.xml` | 39 | Root homepage, Bengali/Hindi homepages |
| `/sitemaps/products.xml` | 6,204 | Sampled PDP in all three locales |
| `/sitemaps/brands.xml` | 186 | Tata Genuine Parts page in all three locales |
| `/sitemaps/categories.xml` | 39 | Filters page in all three locales |
| `/sitemaps/vehicles.xml` | 66 | Tata Signa page in all three locales |

The English homepage alias `/en/` is not separately listed in the pages sitemap; the canonical root homepage `/` is listed instead. This matches the page's canonical declaration.

Sitemap inclusion is not evidence that Google has crawled or indexed a URL. Google describes sitemaps as discovery signals, not an indexing guarantee.

## 4. Why this is not the requested Google URL Inspection

The connected Google Search Console reporting integration is authenticated for `sc-domain:souviks.co.in`, but the available integration exposes search-performance reporting, not Google's `urlInspection.index.inspect` method. The available GitHub, browser and Firecrawl tools in this work session do not expose a connected authenticated Google URL Inspection call either.

Google's official API method is:

`POST https://searchconsole.googleapis.com/v1/urlInspection/index:inspect`

It requires an `inspectionUrl` and `siteUrl` in the request body. The required read-only authorization scope is:

`https://www.googleapis.com/auth/webmasters.readonly`

For this property, the site URL value is:

`sc-domain:souviks.co.in`

The official API response contains the actual fields needed by the P0 indexation audit:

- `verdict` and `coverageState`
- `robotsTxtState` and `indexingState`
- `pageFetchState` and `lastCrawlTime`
- `googleCanonical` and `userCanonical`
- `sitemap[]` and `referringUrls[]`
- `crawledAs`

Important API limitation: Google documents this API as returning the version in Google's index. It does **not** test whether the live URL would be indexable right now. Live fetch/indexability testing is a separate capability in the Search Console UI.

Official references:
- URL Inspection API method: https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect
- URL Inspection response schema: https://developers.google.com/webmaster-tools/v1/urlInspection.index/UrlInspectionResult

No response values have been fabricated or inferred from the public crawl.

## 5. P0 follow-through

| P0 item | Evidence state |
|---|---|
| Public accessibility and HTTP response | Sampled — 15/15 page URLs HTTP 200 |
| robots.txt | Sampled live — HTTP 200; general crawl allowed |
| Sitemap availability and sample membership | Sampled live — index and 5/5 children HTTP 200; all sampled entity/PDP URLs found in their expected sitemap group |
| Page canonical and robots meta tags | Sampled live — all self-canonical except intentional `/en/` homepage alias; all index-follow |
| Google index verdict, last crawl, Google's selected canonical | **Not obtained — URL Inspection API connection/action unavailable** |
| Googlebot live-rendered view | Not obtained from URL Inspection live testing |
| Hreflang regional code deployment | Production remains on language-only codes; PR fix staged, preview verification still required |
| Product title correction | Production remains clipped in the sampled PDP; PR output requires preview verification |

### Exact remaining access requirement

A connected Google Search Console integration must expose the URL Inspection API call, or provide a credentialed route to it with the `webmasters.readonly` scope. The existing Supermetrics Search Console reporting connection alone is insufficient for this endpoint.

Once available, inspect at least:
1. Root homepage and Bengali/Hindi homepages.
2. Filters category, Tata Genuine Parts brand, Tata Signa vehicle.
3. The selected PDP in all three locales.
4. Additional high-impression / previously discovered-not-indexed / historically canonical-mismatch URLs from the archived audit queues.

Use the actual response fields above and retain one row per inspected URL. Do not infer Google canonical from the HTML canonical or indexation from sitemap membership.

## 6. Release boundary

PR #291 remains Draft and unmerged. This crawl does not authorise any canonical, robots, sitemap or public URL changes. The homepage `/en/` alias is not being changed. The India-region hreflang update and priority PDP snippet corrections remain draft-only until the latest generated preview, tests and consolidated release gate have passed.
