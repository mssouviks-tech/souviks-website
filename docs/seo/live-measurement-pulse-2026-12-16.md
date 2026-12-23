# Live SEO Measurement Pulse — 16 December 2026

**Programme:** Souviks SEO Growth Programme 2027\
**Working PR:** #291 — Draft; this report does not authorise a production SEO release\
**GSC property:** `sc-domain:souviks.co.in`\
**GA4 production property:** `556058033` / stream `15850488562` / Measurement ID `G-FDLYP5QB8V`\
**GA4 scope filter:** `hostName == www.souviks.co.in`

## 1. Google Search Console — priority landing pages

**Search type:** Web\
**Date range:** 17 November–14 December 2026, inclusive (28 days)\
**Retrieved:** 16 December 2026; connector responses were uncached; page-level discrepancy correction was applied.

| Priority URL | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Filters | 4 | 935 | 0.43% | 11.05 |
| Tata Genuine Parts | 6 | 452 | 1.33% | 16.57 |
| TVS Girling | 7 | 645 | 1.09% | 8.27 |
| Tata Signa | 7 | 638 | 1.10% | 11.88 |
| Tata LPT | 4 | 360 | 1.11% | 11.53 |
| Tata Ace | 6 | 473 | 1.27% | 20.34 |
| Suspension & Steering | 1 | 526 | 0.19% | 19.82 |

These are individually filtered page-level aggregates. Keep the 28-day window distinct from the previous 14 November–13 December report and the older 90/91-day baselines. The date windows overlap; do not describe the difference as sequential growth or decline.

### Identifiable query signals

The connector returns anonymised `(unknown)` rows for many impressions. Those rows are not keyword phrases and are excluded below.

| Page | Returned query evidence | Interpretation / action |
|---|---|---|
| Filters | `truck filters india aftermarket`: 41 impressions, position 16.54; `filter gasket kit`: 22 impressions, position 36.05 | Keep the verified filter-family introduction. The catalogue does not currently evidence a filter-gasket line; do not add that claim. |
| Tata Genuine Parts | `885425092829`: 1 click / 11 impressions, position 7.09; `tata genuine parts`: 7 impressions, position 45.14; `tata motors genuine parts`: 7 impressions, position 59.14 | Exact-reference intent is stronger than broad brand phrases in this sample. Preserve the supported catalogue identity; do not add authorisation claims. |
| TVS Girling | `29933457`: 1 click / 9 impressions, position 4.00; further `29933...` references each received impressions | Preserve exact product identity and card routing; no broad title rewrite is justified by this small sample. |
| Tata Signa | `tata signa parts`: 15 impressions, position 12.53; `tata signa parts catalogue`: 8, position 22.13; `tata signa parts catalogue pdf`: 4, position 9.25; `tata signa spare parts price list`: 12, position 11.50 | Strengthen the browsable catalogue and quotation path. Do not promise a downloadable PDF or a complete static price list. |
| Tata LPT | Sparse named terms, including `tata 1512 spare parts price list` (1 impression) and `tata 2518 spare parts list` (1 impression) | Hold broad copy changes until stronger page-specific evidence exists. |
| Tata Ace | `tata ace accessories online`: 23 impressions, position 43.52; `tata super ace accessories`: 24, position 51.42; `tata ace spare parts list`: 17, position 43.47; `kf5110`: 31, position 6.19 | Make verified product groups easier to reach; retain exact-reference mappings and model-variant qualifications. |
| Suspension & Steering | `steering yoke & teeth manufacturer`: 16 impressions, position 34.94; `steering yoke & teeth supplier`: 16, position 32.31; `drag link manufacturer in india`: 11, position 42.82 | The catalogue's yoke records are half-yokes/cross holders under Cross Joint. Do not claim a separate steering-yoke line or that Souviks manufactures parts. |

Query results were capped at 40 rows on pages where the connector reported additional rows may exist. This is a page-specific sample, not a complete keyword inventory.

### Combined page/device reconciliation

A combined `page,device` Web report was run separately for each exact priority URL over the same 17 November–14 December window, with `PAGE_LEVEL` discrepancy correction. Each result returned a page/device `(unknown),(unknown)` row plus the identifiable device rows. The unknown row accounts for the residual against the individually filtered page-level total.

| Page | Unknown clicks / impressions | Known-device clicks / impressions | Page total clicks / impressions | Unknown share of impressions |
|---|---:|---:|---:|---:|
| Filters | 4 / 840 | 0 / 95 | 4 / 935 | 89.8% |
| Tata Genuine Parts | 5 / 354 | 1 / 98 | 6 / 452 | 78.3% |
| TVS Girling | 6 / 502 | 1 / 143 | 7 / 645 | 77.8% |
| Tata Signa | 7 / 589 | 0 / 49 | 7 / 638 | 92.3% |
| Tata LPT | 4 / 354 | 0 / 6 | 4 / 360 | 98.3% |
| Tata Ace | 3 / 320 | 3 / 153 | 6 / 473 | 67.7% |
| Suspension & Steering | 1 / 463 | 0 / 63 | 1 / 526 | 88.0% |

Known-device rows are split as follows: Filters 42 desktop / 53 mobile impressions; Tata Genuine Parts 60 desktop / 37 mobile / 1 tablet; TVS Girling 47 desktop / 96 mobile; Tata Signa 3 desktop / 46 mobile; Tata LPT 4 desktop / 2 mobile; Tata Ace 43 desktop / 99 mobile / 11 tablet; Suspension & Steering 52 desktop / 11 mobile.

**Interpretation:** the earlier apparent mismatch is now reconciled at the aggregate level: the classified device rows plus the unknown row equal each page’s page-level clicks and impressions. However, 67.7%–98.3% of impressions remain in the unknown row. Since both the page and device dimensions are unknown for that residual, it cannot be allocated to a URL/device combination. Do not calculate complete mobile/desktop CTR, device share or device ranking from the classified subset alone. The page/device aggregate reconciliation is complete; device attribution is still incomplete.

## 2. Google Analytics 4 — production event pulse

**Date range:** 9–15 December 2026, inclusive\
**Retrieved:** 16 December 2026; uncached query; blanks in conversion/key-event metrics normalised to zero\
**Scope:** property `556058033`; exact production hostname filter above.

| Event | Event count |
|---|---:|
| `page_view` | 1,161 |
| `session_start` | 939 |
| `first_visit` | 910 |
| `user_engagement` | 366 |
| `view_item` | 306 |
| `search` | 82 |
| `scroll` | 56 |
| `view_item_list` | 44 |
| `select_item` | 30 |
| `click` | 7 |
| `form_start` | 7 |
| `whatsapp_click` | 7 |
| `add_to_cart` | 5 |
| `view_search_results` | 4 |
| `request_part_click` | 3 |
| `begin_checkout` | 2 |
| `view_cart` | 1 |

No event rows were returned for `form_submit`, `request_part_start`, `request_part_submit`, `generate_lead`, `purchase`, `phone_click`, `rfq_click` or `email_click`. The query returned zero for conversions, transactions, ecommerce purchases, purchase revenue and the configured `qualify_lead`, `purchase` and `close_convert_lead` key-event metrics.

**Interpretation:** this is no usable measured lead or purchase event evidence for the selected period, not proof that the business received zero enquiries or orders. `request_part_start` and `request_part_submit` are draft-branch additions and are not expected on production before PR #291 is released. `generate_lead` exists in current `main` source but was not observed in this report; a successful EmailJS test and GA4 DebugView are still required. Purchase must be reconciled to server-confirmed paid orders and invoices.

## 3. PageSpeed and Core Web Vitals

**Retrieved:** 16 December 2026; fresh PageSpeed Insights checks for all seven English priority URLs on MOBILE and DESKTOP.

| Page | Mobile score | Mobile lab LCP | Mobile lab CLS | Mobile lab TBT | Desktop score | Desktop lab LCP | Desktop lab CLS | Desktop lab TBT |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Filters | 99 | 1.2 s | 0.013 | 130 ms | 90 | 0.3 s | 0.080 | 240 ms |
| Tata Genuine Parts | 100 | 1.1 s | 0.007 | 70 ms | 92 | 0.3 s | 0.004 | 230 ms |
| TVS Girling | 93 | 1.1 s | 0.009 | 330 ms | 90 | 0.3 s | 0.021 | 270 ms |
| Tata Signa | 100 | 1.2 s | 0.013 | 90 ms | 95 | 0.3 s | 0.003 | 180 ms |
| Tata LPT | 94 | 1.4 s | 0.001 | 300 ms | 95 | 0.4 s | 0.002 | 180 ms |
| Tata Ace | 100 | 1.2 s | 0.013 | 30 ms | 98 | 0.3 s | 0.003 | 140 ms |
| Suspension & Steering | 93 | 1.5 s | 0.041 | 290 ms | 91 | 0.4 s | 0.058 | 240 ms |

All seven checks returned warnings, including varying combinations of long main-thread tasks, JavaScript execution/unused JavaScript, image delivery, cache lifetime, render-blocking resources, console errors and accessibility findings. The lab payload was largest on Tata LPT (about 3.4 MB mobile / 5.3 MB desktop); the tool estimated up to 1.9 MB mobile / 3.8 MB desktop image-delivery savings on that page. Tata Signa was about 2.8 MB mobile / 3.4 MB desktop, with estimated image-delivery savings of about 1.4 MB / 2.0 MB.

PageSpeed's mobile output contained only coarse field labels (overall AVERAGE; LCP, CLS and INP FAST; FCP AVERAGE), without numeric percentile values. Desktop field data was not returned. The separate six-month mobile p75 real-user Web Vitals call returned `no_data: not enough Chrome traffic for real-user data` for each of the seven priority URLs, so per-URL/template field segmentation is unavailable.

A separate bare-domain query for `www.souviks.co.in` did return a site-level mobile p75 baseline for **27 June–12 December 2026**:

| Field metric | Current p75 | Rating | Six-month trend |
|---|---:|---|---|
| LCP | 2.1 s | Good | Stable at 2.1 s |
| INP | 129 ms | Good | Increased from 116 ms; still Good |
| CLS | 0.00 | Good | Stable |
| FCP | 1.9 s | Needs improvement | Stable |
| TTFB | 1.2 s | Needs improvement | Increased from 1.1 s |

This closes the **domain-level mobile field CWV baseline**. It does not establish a field metric for any one template or URL, and it contains no desktop field segmentation. FCP and TTFB remain the site-level field priorities; the TTFB movement is adverse and should be investigated separately from lab image-delivery savings.

## 4. Source-level product-gallery payload audit — priority pages

Fresh production HTML scrapes were compared with the corresponding generated HTML files on the PR #291 branch on 16 December 2026.

| Page | Production product cards/images | PR #291 generated cards/images | PR thumbnail derivatives | Original-image fallbacks | Groups retained | Full product totals retained | Filtered View All routes |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tata LPT | 262 | 70 | 53 | 17 | 11 | 262 | 11 |
| Tata Signa | 96 | 46 | 29 | 17 | 10 | 96 | 10 |
| TVS Girling | 129 | 40 | 25 | 15 | 7 | 129 | 7 |

The candidate HTML renders **73.3% fewer product cards/images on Tata LPT**, **52.1% fewer on Tata Signa** and **69.0% fewer on TVS Girling** than the current production HTML. Across the three page samples, 487 production card images are reduced to 156 candidate preview images. The maximum product group is 156 items on Tata LPT's Suspension & Steering group and 69 items on TVS Girling's largest group.

The current production HTML renders all product-card images from the full `/assets/images/products/` paths. On PR #291, the shared entity gallery generator renders up to eight preview cards per group, keeps each group's full product total visible, and retains the group-specific View All path. It uses a generated product-thumbnail derivative when present; 107 of the 156 candidate card images use thumbnails and 49 fall back to the original. The thumbnail generator removes any derivative that fails to reduce the source file by at least 2%.

A runtime inspection of the first successful preview identified why the static thumbnail URLs were not surviving in the browser: `assets/js/bundles/vehicle.js`, `assets/js/bundles/brand.js` and `assets/js/bundles/category.js` fetched `catalogue-index.json` and then unconditionally replaced the rendered card image with `product.image_url`. The source pages initially contained thumbnail URLs, and the thumbnail files returned HTTP 200, but the bundles reset them to the full-resolution images.

All three affected bundles now use `card_image_url` only when it matches the safe `/assets/images/product-thumbnails/{product}/{view}.webp` path; otherwise they retain the original `image_url` fallback. The catalogue-index audit confirms all 2,068 product records match their indexed `card_image_url` value; all 156 candidate cards across the three sampled pages resolve to the expected index entry. The regression now checks source/index parity, safe thumbnail paths, bundle preference and exact SHA-256 cache tokens on relevant EN/HI/BN entity pages. The Draft SEO preview workflow now runs `scripts/js/refresh_versions.py` and this regression before committing generated HTML. These workflow checks have not executed because GitHub Actions has not started on the current Draft PR head.

This is a **source-level comparison, not a preview deployment or PSI comparison**. Production HTML is confirmed by fresh live scrapes; candidate HTML is the generated file stored on the PR branch. Production images already use lazy loading and explicit width/height attributes, but the audited product-card images all use full original product-image URLs. Candidate actual bytes transferred, image quality at rendered size, LCP/INP/CLS impact and any user-visible change remain unverified until the current Cloudflare preview is deployed and PSI/visual checks are run.

The vehicle-page regression now checks every generated vehicle route in English, Hindi and Bengali for catalogue-derived group totals, the eight-card preview bound, and the corresponding `vehicles={id}` plus `category_id={id}` View All destination. All product IDs in vehicle records were checked against active `products.json` entries; the joins reconcile. The new test has not yet been executed by GitHub Actions.

## 5. Latest PR preview validation — 16 December 2026

**Candidate commit:** `c5a50562ce998ea69353bd5c595f05c21b3fa647`\
**Preview:** `https://186dc437.souviks-website.pages.dev`\
**Cloudflare deployment:** successful. This is a non-production preview.

| Page | Cards rendered | Thumbnail paths | Original fallbacks | Mobile PSI | Mobile lab LCP / CLS / TBT | Desktop PSI | Desktop lab LCP / CLS / TBT |
|---|---:|---:|---:|---:|---|---:|---|
| Tata LPT | 70 | 53 | 17 | 90 | 1.2 s / 0.009 / 420 ms | 96 | 0.4 s / 0.006 / 170 ms |
| Tata Signa | 46 | 29 | 17 | 97 | 1.2 s / 0.004 / 200 ms | 99 | 0.3 s / 0.005 / 100 ms |
| TVS Girling | 40 | 25 | 15 | 100 | 1.1 s / 0.011 / 20 ms | 89 | 0.4 s / 0.006 / 280 ms |

The latest preview page responses return HTTP 200. The current cache-busted `vehicle.js`, `brand.js` and `category.js` assets also return HTTP 200 and contain the validated `card_image_url` preference, thumbnail path guard and original-image fallback; the prior unconditional `image_url` assignment is absent. Three representative `product-thumbnails/*.webp` assets return HTTP 200 with `image/webp`. The page HTML itself renders the expected candidate card mix shown above, with all product group totals and View All routes retained.

This validates the deployed code and asset availability, but PageSpeed still reports image-delivery opportunities (mobile estimated savings: 288 KiB LPT, 231 KiB Signa, 128 KiB TVS Girling; desktop: 614 KiB, 379 KiB, 319 KiB). Therefore the actual bytes transferred and user-visible savings are not yet proven. Mobile and desktop lab scores are mixed; do not claim a consistent performance gain from this run. Field data remains unavailable.

All three preview URLs score 69 for SEO and are flagged `is-crawlable` because the preview is deliberately blocked from indexing. This is expected for a deployment preview and must not be reported as the production site's SEO score.

**Cache-version blocker:** the latest preview still references the pre-change query tokens in its page HTML. The versioned asset fetches on the unique deployment return the updated bundle bytes, but the one-year immutable cache contract requires those HTML tokens to be refreshed. The updated Draft preview workflow now runs `scripts/js/refresh_versions.py` and checks SHA-256 tokens before committing generated HTML. GitHub Actions has not started for the current Draft head, so this hash refresh and regression have not yet executed.


## 7. Latest deployment-specific preview verification — 16 December 2026

**Candidate:** PR #291 head `74654d2a9d52d22ff35b61cd54f0b61b58b8b96f`\
**Preview deployment:** [e8e3c1e8.souviks-website.pages.dev](https://e8e3c1e8.souviks-website.pages.dev)\
**Cloudflare Pages check:** successful for this exact commit. This is a non-production preview.

### Raw HTML and metadata verification

Fresh raw-HTML fetches of the deployed preview verified:
- **Tata Signa:** title `Tata Signa Spare Parts | Souviks`; meta, Open Graph and Twitter descriptions match the new catalogue/quotation copy; the hero text states 96 active listings across 10 catalogue categories and asks for exact variant, year, engine and axle/mounting position.
- **Tata Genuine Parts:** title `Tata Genuine Parts for Commercial Vehicles | Souviks`; matching description fields; current generated catalogue count 101.
- **Filters:** title `Commercial Vehicle Filters in India | Souviks`; matching meta/social descriptions; current generated count 113.
- **Tata Signa, Tata Genuine Parts, Filters and LF9028:** production self-canonical targets, `index,follow,max-image-preview:large` HTML robots directive and reciprocal `en-IN`, `bn-IN`, `hi-IN`, `x-default` alternates were present in the preview HTML.
- **LF9028 PDP:** title and metadata identify Fleetguard LF0902800 (LF9028); Product JSON-LD `mpn=LF9028`; identifier array contains LF9028 and separate reference 252718130145. Visible rows retain `Part Number: LF9028` and `OEM / Manufacturer Reference: 252718130145`.

### Deployed entity bundle verification

The latest deployed HTML uses the following deployment-specific bundle URLs:

| Bundle | Preview URL cache token | Verified deployed logic |
|---|---|---|
| vehicle.js | `274b4bed43f3` | Validated `card_image_url`, safe product-thumbnail path guard and original-image fallback |
| brand.js | `9c9f992c7cb9` | Same |
| category.js | `16708db1b584` | Same |

All three served bundle responses contained the `card_image_url` preference and safe `/assets/images/product-thumbnails/` path check. Each retained `image_url` as fallback. None contained the previous unconditional `img.src = product.image_url` overwrite. This confirms that the old runtime replacement defect is absent from the latest deployed preview. It does not by itself prove byte savings or better user experience.

The Tata Signa, LPT and Ace hero images in English, Hindi and Bengali are served with `loading="eager"`, `fetchpriority="high"`, and explicit 400×300 dimensions. Product gallery images remain lazy-loaded.

### Latest preview PageSpeed checks

Fresh mobile and desktop PageSpeed runs were taken against the deployment-specific preview on 16 December 2026. Values below are lab results, not field CWV.

| Page | Mobile score | Mobile LCP | Mobile CLS | Mobile TBT | Desktop score | Desktop LCP | Desktop CLS | Desktop TBT |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Tata Signa | 98 | 1.2 s | 0.003 | 140 ms | 96 | 0.3 s | 0.005 | 160 ms |
| Tata LPT | 91 | 1.2 s | 0.000 | 390 ms | 90 | 0.3 s | 0.006 | 270 ms |
| Tata Ace | 99 | 1.2 s | 0.013 | 120 ms | 96 | 0.3 s | 0.005 | 170 ms |
| Filters | 100 | 1.2 s | 0.006 | 20 ms | 98 | 0.3 s | 0.004 | 130 ms |
| Suspension & Steering | 97 | 1.2 s | 0.042 | 200 ms | 93 | 0.4 s | 0.007 | 220 ms |
| Tata Genuine Parts | 95 | 1.1 s | 0.142 | 40 ms | 96 | 0.3 s | 0.007 | 160 ms |
| TVS Girling | 96 | 1.1 s | 0.011 | 240 ms | 94 | 0.3 s | 0.006 | 200 ms |
| LF9028 product detail | 93 | 1.5 s | 0.001 | 320 ms | No score | — | 0.003 | — |

**Tata Genuine Parts CLS follow-up:** a second fresh mobile PSI check reproduced CLS 0.142 and reported one layout shift. The hero brand logo and sampled product-card images have explicit 400×400 dimensions in the HTML. The current tool response does not identify a definitive source element, so the issue remains open for browser-level layout-shift attribution and visual review; no speculative CSS change has been made.

All eight page types were scored SEO 69 and flagged `is-crawlable` on the preview host. This is the known preview crawl-protection signal, not the production SEO score. The HTML checks above show production canonicals and intended indexable robots metadata; no production robots or canonical change is proposed.

### Priority PDP rendered-output verification

The 20 exact route slugs in `scripts/audit/test_priority_product_page_seo_output.py` were fetched from the current generated preview and checked for title, meta description, H1, production canonical, Product JSON-LD brand/SKU/MPN and visible primary part-number row. All 20 returned the expected primary manufacturer/brand part identity and a canonical pointing to the intended production product route.

| Verified target group | Count | Result |
|---|---:|---|
| Tata Genuine Parts PDPs (including clutch, filters, accelerator cable, water pumps, DEF) | 14 | Title/H1/meta and Product.mpn aligned to the listed Tata reference |
| Fleetguard PDPs (LF19662 and LF9028) | 2 | Product.mpn remains the Fleetguard part number; separate Tata/OE references remain identifiers and are visibly labelled |
| WABCO DDU repair kit | 1 | Product.mpn remains 300003086; OEM reference 885444202516 remains separate |
| TVS Girling 29068117 PDPs | 2 | Both Product.mpn values are 29068117, but SKUs remain distinct (SVKS000482 and SVKS000119), with separate H1s/canonicals/applications; no merge or fitment change |
| Texspin TX 6396SC clutch release bearing | 1 | Product.mpn remains the branded reference `TX 6396SC`; title/description retain component and BS6 context |
| **Total** | **20** | **All 20 checked in raw preview HTML** |

This is manual rendered-output verification for the test fixture's current target set. It is not a substitute for the Python regression being run in GitHub Actions: no PR Actions workflow run exists for the current Draft head. No product, price, fitment or identifier source records were changed by this check.

### Validation boundary

Cloudflare deployment succeeded and the deployed outputs were inspected. GitHub Actions still has no PR workflow run records for this Draft head. The localized-copy, vehicle-layout, thumbnail-parity/cache-token and priority-PDP reference-label test steps are therefore **not yet CI-verified**. The full Catalogue PR Release Gate is intentionally skipped while the PR remains Draft. Manual visual mobile QA is also not complete.

**Next preview work:** attribute and resolve the repeat Tata Genuine Parts mobile CLS 0.142; then run the draft-specific regression workflow and verify its generated output. Do not merge or publish on the basis of a successful Cloudflare deployment alone.

## 8. Work queued from this refresh

1. Validate the staged Tata Signa query-informed hero/meta copy in the latest Cloudflare preview and mobile first-screen QA; generator, generated English page and regression assertions are now staged.
2. Prioritise image-payload review on Tata LPT first, then Tata Signa and TVS Girling; inspect image dimensions, responsive sources and lazy-loading before altering shared delivery rules.
3. Resolve GSC page/device reconciliation and obtain authenticated URL Inspection responses for verdict, last crawl and Google-selected canonical.
4. Run a controlled Tag Assistant → GA4 DebugView Request-a-Part journey after the production EmailJS fix is merged, then reconcile the delivered lead to a first-party record.
5. Obtain Search Console Top linking sites and Top linked pages exports. The earlier four-row Latest links CSV is only a sample; Ahrefs backlink statistics remain unavailable on the connected plan.

**Release boundary:** PR #291 remains Draft. No canonical, robots, routing, product fitment or price changes are approved by this measurement report.

## 9. GA4 and first-party enquiry/order reconciliation — 16 December 2026

**GA4 source:** authenticated Supermetrics GA4 property `556058033`, stream `15850488562`, Measurement ID `G-FDLYP5QB8V`. Query was uncached and retained the exact production host filter `hostName == www.souviks.co.in`.\
**GA4 reporting window:** 9–15 December 2026, inclusive (Asia/Kolkata).\
**First-party reporting window:** 9–16 December 2026, inclusive (Asia/Kolkata), using `public.sales_leads` and `public.orders`.

### GA4 event result

| Event | Events in 9–15 Dec | Interpretation |
|---|---:|---|
| `request_part_click` | 3 | Request-a-Part journey opened; not a submitted enquiry |
| `request_part_start` | 0 returned | The new start event is staged in PR #291 and not yet production-verified |
| `request_part_submit` | 0 returned | No confirmed submission event in this window |
| `generate_lead` | 0 returned | No GA4 lead event in this window |
| `whatsapp_click` | 7 | Contact-intent clicks only; not evidence of a sent message |
| `form_start` | 7 | Generic GA4 form starts; not specific to a confirmed Request-a-Part submission |
| `add_to_cart` | 5 | Cart interaction |
| `begin_checkout` | 2 | Checkout initiation; not an order |
| `view_cart` | 1 | Cart view |
| `purchase` | 0 returned | No purchase event in this reporting window |

The report also returned product views, searches, selections, page views and engagement events on the production hostname. The event-name report did not contain `request_part_start`, `request_part_submit`, `generate_lead` or `purchase`.

### First-party Supabase reconciliation

| Measure | Result |
|---|---:|
| All-time `sales_leads` rows | 2 |
| Lead types/statuses | 2 RFQ / received |
| Latest recorded lead | 5 Oct 2026 (23:34 IST) |
| All-time `orders` rows | 8 |
| Orders marked paid | 3 |
| Latest recorded order | 22 Oct 2026 (04:52 IST) |
| New leads, 9–16 Dec | 0 |
| New orders, 9–16 Dec | 0 |

The two lead rows have `source_channel=unknown`. The first-party tables contain no lead or order rows in the current reporting window. These aggregate queries did not retrieve customer names, telephone numbers, email addresses, addresses or order-level identifiers.

### Interpretation and next action

- The absence of `request_part_start` in production is expected while the PR #291 instrumentation remains staged and undeployed.
- The absence of submitted-lead events must not be interpreted as proof that no offline contact occurred. The first-party system has no newly recorded enquiries in this window, which is a separate and important operational data gap.
- The absence of `purchase` during 9–15 December is consistent with the order table containing no new orders in 9–16 December. The three paid orders in Supabase are historical; this query does not establish whether their original payment returns emitted GA4 events at the time.
- Do not mark `whatsapp_click`, `request_part_click`, `form_start`, `begin_checkout` or `add_to_cart` as submitted leads or sales.
- The Request-a-Part reliability fix has been merged to `main` in PRs #294 and #295. PR #291 now carries the same CRM-first/email-fallback behaviour alongside the PDP privacy handoff and anonymous start event so a future consolidated SEO merge will not roll the fix back.
- Still required: after the current production deployment is confirmed, perform an owner-approved controlled Request-a-Part test and confirm the Supabase row, EmailJS notification, `request_part_start` / `request_part_submit` / `generate_lead` in GA4 DebugView, and then reconcile them to the same lead reference. A paid sandbox purchase test must separately verify the server-confirmed `purchase` event; no payment test was run for this report.

**Evidence limitation:** GA4 reporting queries are not DebugView. Zero rows in the selected report do not prove that the browser never dispatched an event; confirm the actual event stream in DebugView/Realtime before changing event definitions. The first-party aggregate counts are database evidence, but do not include offline leads recorded outside this database.


---

## 23 December 2026 — refreshed Search Console, GA4 and first-party measurement reconciliation

**Retrieved:** 23 December 2026 (Asia/Kolkata).
**Purpose:** Refresh the live measurement baseline before the next PR #291 release decision. This is a reporting-only update; no analytics definitions, database records, or production settings were changed.

### 1. Google Search Console — priority page pulse

**Property:** `sc-domain:souviks.co.in`
**Search type:** Web
**Request:** `last_28_days`, Standard report, finalized data.
**Observed finalized daily coverage:** 24 November–20 December 2026 (27 returned daily rows). Google had not yet supplied a 28th finalized daily row at retrieval time. The page-filtered table below uses each exact URL as its own filter and the page-level totals returned by GSC; it is not reconstructed from the visible query rows.

| Exact landing page | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Filters | 3 | 827 | 0.36% | 12.23 |
| Brakes | 4 | 440 | 0.91% | 13.11 |
| Bearings | 2 | 156 | 1.28% | 20.90 |
| Clutch Parts | 1 | 509 | 0.20% | 21.98 |
| Suspension & Steering | 0 | 524 | 0.00% | 19.55 |
| TVS Girling | 11 | 775 | 1.42% | 6.93 |
| Tata Genuine Parts | 5 | 462 | 1.08% | 17.58 |
| Tata Signa | 11 | 685 | 1.61% | 12.56 |
| Tata LPT | 3 | 348 | 0.86% | 12.53 |
| Tata Ace | 6 | 521 | 1.15% | 19.85 |

**Interpretation and action order**

- **Clutch Parts** is the weakest category by CTR in this sample (0.20%, 1 click from 509 impressions) and has average position 21.98. Improve discoverability of existing category and product groups; do not infer that a broad category-title change alone will solve the ranking gap.
- **Filters** has 827 impressions but a 0.36% CTR and average position 12.23. The identifiable query `truck filters india aftermarket` has 30 impressions and no clicks (average position 15.07). `filter gasket kit` has 16 impressions and no clicks (position 35.44), but the current catalogue does not establish a filter-gasket product line. Keep copy tied to the actual recorded filter categories; do not promise filter-gasket stock.
- **Suspension & Steering** has no clicks from 524 impressions and average position 19.55. Visible queries include `drag link manufacturer in india` (10 impressions, position 42.40), `steering yoke & teeth manufacturer` (13, position 35.00) and `steering yoke & teeth supplier` (12, position 30.50). This wording is search demand, not proof that Souviks manufactures parts or stocks a separate steering-yoke line. The catalogue's related yoke records are half-yokes/cross holders under Cross Joint; retain that distinction.
- **TVS Girling** remains the strongest-ranked target in this group (average position 6.93; 1.42% CTR). The visible exact-reference query `29933457` earned 1 click from 10 impressions at position 4.00, but this reference is not present in the current catalogue's reference fields. Treat it as a discovery/reconciliation item only; do not publish it as stocked inventory or a fitment claim.
- **Tata Genuine Parts** has 5 clicks from 462 impressions (1.08% CTR; position 17.58). The exact reference `885425092829` has 1 click from 11 impressions (position 7.00). Preserve the existing exact product identity and do not add an authorisation/official-dealer claim.
- **Tata Signa** has 11 clicks from 685 impressions (1.61% CTR; position 12.56). Visible catalogue/price-list terms include `tata signa parts` (12 impressions), `tata signa parts catalogue` (9), and `tata signa spare parts price list` (11). These examples do not establish a downloadable PDF or complete static price list; retain the quotation route and exact model/variant checks.
- **Tata Ace** has 6 clicks from 521 impressions (1.15% CTR; position 19.85). The visible query `885425092829` earned 1 click from 7 impressions; `tata ace body parts price list` earned 1 from 7; and `tata ace ht spare parts price list` earned 1 from 4. Preserve the existing Ace / Ace HT / Super Ace variant qualifications and product-level fitment evidence.
- **Tata LPT** remains sparse in identifiable query rows (for example, `544597504003c7` has 2 impressions at position 4.50). Do not create a SKU or rewrite broad copy from this isolated, unmatched query string.
- **Brakes and Bearings** have small identifiable query samples and modest page-level CTR. Keep the existing product evidence and avoid general claims inferred from ambiguous one- or two-impression searches.

Query rows were filtered to each exact page. They are examples, not a complete query inventory; Google suppresses or aggregates some query data into `(unknown)` rows. The Filters query response was returned from the connector's recent stored result (the connector noted it could be up to one hour old); its unsegmented page-level total above was a separate exact-URL result. Do not sum query samples to reproduce page totals or calculate device CTR from unknown residuals.

### 2. GA4 — event activity is not lead/order attribution

**Property:** Souviks GA4 property `556058033`
**Request:** `last_30_days`, retrieved 23 December 2026, timezone Asia/Kolkata. Counts below are event counts, not unique users, leads or transactions.

| Event | Count |
|---|---:|
| `page_view` | 8,621 |
| `session_start` | 7,253 |
| `first_visit` | 7,099 |
| `view_item` | 2,378 |
| `view_item_list` | 1,381 |
| `search` | 383 |
| `form_start` | 63 |
| `add_to_cart` | 34 |
| `begin_checkout` | 17 |
| `whatsapp_click` | 14 |
| `request_part_click` | 12 |
| `form_submit` | 10 |
| `phone_click` | 2 |
| `view_cart` | 4 |
| `remove_from_cart` | 1 |

The report returned no `request_part_submit`, `generate_lead` or `purchase` event rows in this request. The transaction and purchase-revenue metrics were zero across the returned event rows. The `conversions` metric was null, so it is not evidence of a zero key-event total. No customer-level GA4 data was retrieved.

**Do not treat** `whatsapp_click`, `request_part_click`, `form_start`, `form_submit`, `add_to_cart` or `begin_checkout` as a confirmed sales lead or completed sale. A click is not a successful enquiry, and a generic form-submit event does not identify a successfully persisted RFQ.

### 3. First-party reconciliation — database records only

A read-only aggregate query was run against the live Supabase project. No names, contact details, order identifiers or customer-level fields were selected.

| First-party table | Total records | Latest record | Status breakdown |
|---|---:|---|---|
| `sales_leads` | 2 | 5 October 2026 | 2 RFQ / received |
| `rfqs` | 2 | 5 October 2026 | 2 submitted |
| `orders` | 8 | 22 October 2026 (04:52 IST) | 3 paid / processing; 5 failed / cancelled |

No new rows were recorded in `sales_leads`, `rfqs` or `orders` during either 9–16 December or 17–23 December 2026. The two lead records have not advanced beyond received in this aggregate view.

This is a first-party website-database result. It does not capture offline enquiries, phone conversations or WhatsApp messages that were not entered into the system, and it must not be reported as proof that the business had no sales or enquiries during those periods.

### 4. Implementation review and release boundary

The PR branch's existing regression contracts already assert that:

- `request_part_start` is recorded only after a real form-field interaction and excludes the honeypot;
- `request_part_submit` is emitted only after the RFQ persistence and email-delivery attempt path;
- analytics event payloads exclude customer name, phone, email, vehicle details, part reference and requirement text;
- the GA4 `purchase` event is emitted only after the Cashfree/payment state is server-verified as paid and is protected against duplicate returns.

The latest GA4 reporting snapshot does not prove that the above browser/server event paths were exercised in production. It also does not justify marking click events as key events or changing the purchase trigger. Do not loosen the regression contracts to make the observed counts look complete.

**Next verification required:** after the current production code is confirmed deployed, run an owner-approved controlled Request-a-Part test and verify (1) a single first-party RFQ/lead record, (2) the email notification result, and (3) `request_part_start`, `request_part_submit` and the agreed lead event in GA4 DebugView/Realtime without customer fields in the payload. Separately, use a controlled payment test and verify `purchase` only after the server-confirmed paid response, matching the first-party order. These production tests were not performed for this report.

**Release boundary:** This measurement update is evidence for PR #291 only. It does not approve public content, production deployment, a paid-order test, or merging the Draft PR.


## Fresh measurement refresh — 24 December 2026

This section supersedes the earlier 23 December pulse for the periods below. It is a separate 28-day GSC window and a separate seven-day GA4 window; do not compare overlapping windows as sequential growth.

### Google Search Console — page-level Web performance

**Property:** sc-domain:souviks.co.in  
**Window:** 26 November–23 December 2026, inclusive (28 days)  
**Retrieved:** 24 December 2026; uncached page-filtered queries; finalized daily data; PAGE_LEVEL discrepancy correction.

| Priority page | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Filters | 3 | 823 | 0.36% | 12.54 |
| Brakes | 4 | 453 | 0.88% | 13.29 |
| Bearings | 1 | 146 | 0.68% | 20.18 |
| Clutch Parts | 1 | 520 | 0.19% | 22.07 |
| Suspension & Steering | 0 | 515 | 0.00% | 19.67 |
| Tata Genuine Parts | 4 | 452 | 0.88% | 17.65 |
| TVS Girling | 11 | 802 | 1.37% | 7.00 |
| Tata Signa | 11 | 689 | 1.60% | 12.67 |
| Tata LPT | 4 | 355 | 1.13% | 12.43 |
| Tata Ace | 5 | 522 | 0.96% | 19.63 |
| 4PK 986SPV V Belt — Mahindra Bolero | 2 | 302 | 0.66% | 9.00 |

**Interpretation:** the highest-priority CTR opportunities remain Clutch Parts, Suspension & Steering and Filters. Bearings and Tata Ace have weak CTR with average positions around 20, so the snippet alone may not explain the visibility gap. Tata Signa and TVS Girling have the strongest click-through rates in this selected set. These are page-level aggregates, not proof that any one visible query caused the page result.

### Current visible query samples

GSC anonymises a substantial share of query impressions as (unknown); the following named terms are a partial sample, not a complete query inventory.

| Page | Named query evidence | Guardrail / next action |
|---|---|---|
| Filters | filter gasket kit: 15 impressions, average position 35.20 | The catalogue does not establish a separate filter-gasket product line. Do not add that claim to page copy. |
| Suspension & Steering | steering yoke & teeth manufacturer: 11 impressions, position 34.73; supplier: 11 impressions, position 30.73; drag link manufacturer in India: 9 impressions, position 42.00 | The catalogue does not support a manufacturing claim or a distinct steering-yoke line. Retain factual supplier language and existing Cross Joint / half-yoke classification. |
| Tata Ace | tata ace accessories online: 23 impressions, position 42.91; KF5110: 30 impressions, position 6.17; tata ace body parts price list: 8 impressions / 1 click | Make verified product groups and exact-reference lookup easier to reach; do not imply unsupported accessories fitment or a downloadable complete price list. |
| Tata Genuine Parts | 885425092829: 11 impressions / 1 click, position 7.00; tata genuine parts: 9 impressions, position 68.22 | Preserve exact reference mapping and avoid unsupported manufacturer-authorisation claims. |
| TVS Girling | 29933457: 10 impressions / 1 click, position 4.00; 29067792: 9 impressions, position 5.22 | Exact part-number discovery remains the stronger intent signal. Retain canonical product identity and card routing. |

### Google Analytics 4 — current production-host event pulse

**Property:** 556058033 / stream 15850488562 / Measurement ID G-FDLYP5QB8V  
**Scope:** hostName equals www.souviks.co.in  
**Window:** 17–23 December 2026, inclusive  
**Snapshot:** cached response produced 24 December 2026 at 00:38 IST.

| Event | Event count |
|---|---:|
| page_view | 823 |
| session_start | 521 |
| first_visit | 473 |
| user_engagement | 402 |
| view_item | 343 |
| search | 107 |
| view_item_list | 106 |
| scroll | 77 |
| select_item | 60 |
| form_start | 34 |
| add_to_cart | 9 |
| view_search_results | 9 |
| request_part_click | 6 |
| click | 5 |
| form_submit | 5 |
| whatsapp_click | 4 |
| phone_click | 2 |

No rows were returned for request_part_submit, generate_lead or purchase. The same query returned zero transactions and zero purchase revenue. A generic form_submit and CTA clicks do not prove a successfully delivered enquiry or an order; this is not evidence that offline enquiries or sales were zero. After deployment, a controlled owner-approved RFQ test must verify database persistence, email delivery and the intended GA4 lead event. Purchase must fire only after server-confirmed paid status.

**Device attribution, URL Inspection, Google-selected canonical checks and full first-party/GA4 lead and order reconciliation remain open.**