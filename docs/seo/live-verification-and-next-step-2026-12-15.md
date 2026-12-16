# Live SEO Verification and Next Actions — 15 December 2026

**Programme:** Souviks SEO Growth Programme 2027
**Working PR:** #291 — Draft; no merge or production release
**Branch:** `seo/priority-category-titles-2026-12-12`
**Hreflang workflow-fix commit:** `8d57ad8bef9bb280b041d58c64ed77ce9f840a0e`
**README index commit at last status check:** `28727e5f3d7d50e781bf7c94b43107dffc7f51b0`

## 1. Current programme completion

The last explicit checklist count in `2027-execution-plan.md` is dated 14 December 2026:

| Strategy phase | Completed | Total | Progress |
|---|---:|---:|---:|
| P0 — Measurement and evidence | 9 | 12 | 75.0% |
| P1 — Existing pages, technical SEO and part discovery | 11 | 26 | 42.3% |
| P2 — Knowledge Centre and authority assets | 4 | 15 | 26.7% |
| P3 — Original research and iteration | 0 | 4 | 0% |
| **Total tracked backlog** | **24** | **57** | **42.1%** |

This is a checklist-completion ratio, not an SEO outcome metric. It does not mean 42.1% of ranking, traffic, enquiry or revenue targets have been achieved. The 15 December work below adds fresh evidence and fixes to the draft branch, but those items are not counted as completed until their generated output and checks are verified.

## 2. Fresh PageSpeed run — production URLs

**Checked:** 15 December 2026, approximately 06:47 UTC
**Source:** PageSpeed Insights via the connected marketing-data utility
**Scope:** Eight high-priority English production URLs; mobile and desktop strategies tested separately.

### Mobile results

| Page | Performance | Accessibility | SEO | Lab LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|
| Homepage (/en/) | 96 | 96 | 92 | 1.6 s | 0.003 | 200 ms |
| Filters | 100 | 92 | 100 | 1.2 s | 0.013 | 70 ms |
| Tata Genuine Parts | 96 | 96 | 100 | 1.1 s | 0.007 | 220 ms |
| TVS Girling | 95 | 96 | 100 | 1.1 s | 0.009 | 250 ms |
| Tata Signa | 95 | 96 | 100 | 1.2 s | 0.013 | 270 ms |
| Tata LPT | 97 | 92 | 100 | 1.4 s | 0.001 | 200 ms |
| Tata Ace | 98 | 96 | 100 | 1.2 s | 0.013 | 150 ms |
| Suspension & Steering | 86 | 96 | 100 | 1.5 s | 0.041 | 520 ms |

**Interpretation**
- Mobile lab LCP is 1.1–1.6 seconds across the eight sampled pages.
- Suspension & Steering is the clear outlier: performance 86 and TBT 520 ms. Its long main-thread tasks and image-delivery findings should be prioritised in the next performance pass.
- Repeated warnings include JavaScript/main-thread work, render-blocking requests, unused JS/CSS, image delivery, cache lifetimes, console/DevTools issues and accessibility labels/contrast.
- All eight reports returned at least one warning; none returned a critical status. A warning does not mean every finding is a release blocker.

### Desktop results

| Page | Performance | SEO | Lab LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|
| Homepage (/en/) | 98 | 92 | 0.8 s | 0.004 | 130 ms |
| Filters | 93 | 100 | 0.3 s | 0.080 | 180 ms |
| Tata Genuine Parts | 95 | 100 | 0.3 s | 0.004 | 190 ms |
| TVS Girling | 98 | 100 | 0.3 s | 0.021 | 130 ms |
| Tata Signa | 96 | 100 | 0.3 s | 0.003 | 160 ms |
| Tata LPT | 100 | 100 | 0.4 s | 0.002 | 70 ms |
| Tata Ace | 99 | 100 | 0.3 s | 0.001 | 100 ms |
| Suspension & Steering | 94 | 100 | 0.4 s | 0.058 | 190 ms |

Desktop field values were not returned for these URLs. The desktop table is lab data and is not a substitute for field Core Web Vitals.

### Field-data limitation

The separate six-month domain-level real-user Web Vitals request returned `no_data`: insufficient Chrome traffic for a site-level trend. The mobile PageSpeed responses labelled LCP/CLS/INP as Fast and FCP as Average; those labels are preserved as returned, but they do not replace a complete field-data baseline by page/template. Desktop field values were null.

**Status:** Synthetic/mobile lab baseline refreshed; field CWV baseline remains open.

## 3. Homepage canonical and hreflang inspection

Cache-bypassed production HTML fetches on 15 December returned HTTP 200 for `/`, `/en/`, `/bn/` and `/hi/`.

- `/` has a self-referencing canonical to `https://www.souviks.co.in/`.
- `/en/` is an English alias whose canonical also points to `https://www.souviks.co.in/`; the canonical target returns 200. Do not change this to a self-canonical without a separate routing/content decision.
- `/bn/` and `/hi/` each have self-referencing canonicals.
- The four homepage outputs still use language-only `en`, `bn`, `hi` hreflang codes. The strategy's India-targeted convention is `en-IN`, `bn-IN`, `hi-IN`, while `x-default` should remain unchanged.

The PageSpeed canonical warning on `/en/` is consistent with this non-self-canonical alias. It is not sufficient evidence of a broken canonical. The live HTML contains a syntactically valid absolute canonical to the root English URL; no canonical URL change is proposed.

## 4. Draft-branch correction started

A review of the current `sync_hreflang.py` and `.github/workflows/seo-draft-category-preview.yml` found that the synchronizer includes the root homepage and all localized HTML pages, but the preview workflow's explicit `git add` allowlist omitted the four homepage outputs.

The following changes were committed to the existing PR #291 branch:

- Added a homepage integration-style test proving that `index.html`, `en/index.html`, `bn/index.html` and `hi/index.html` are discovered and receive the three India-targeted alternates while preserving URLs and `x-default`.
- Added those four homepage paths to the preview workflow trigger and generated-file commit allowlist.

**Commits**
- Test coverage: `017615157e680cd2596b3ef52bb32ee28cd914e9`
- Workflow allowlist: `8d57ad8bef9bb280b041d58c64ed77ce9f840a0e`

**Verification boundary:** GitHub Actions has not supplied a fresh executed test result for the current PR head. A subsequent check of the branch preview alias returned HTTP 200, but its homepage still served the old `en`, `bn`, `hi` hreflang values. The four homepage outputs therefore have not yet been regenerated and committed by the corrected workflow. Do not mark this correction as passed or production-ready.

## 5. Remaining P0 evidence baseline

| Requirement | Current evidence | Status |
|---|---|---|
| Search Console baseline | Authenticated property `sc-domain:souviks.co.in`; page-level results and individually page-filtered query examples for all seven priority URLs recorded on 14 December. | Captured; device totals still incomplete because much of the connector output is `(unknown)`. |
| GA4 baseline | Correct production property `556058033`, stream `15850488562`, Measurement ID `G-FDLYP5QB8V`; production-host-filtered baseline and 7-day/one-day pulses recorded. | Captured; lead/purchase event debugging and first-party reconciliation open. |
| Indexation and Google-selected canonicals | Historical November exports and current HTML tag fetches exist. | Current URL Inspection verdicts, last crawl and Google-selected canonicals remain unverified. The reporting connector does not expose URL Inspection. |
| Referring-domain/backlink baseline | Archived GSC Links exports contain headers only and no data rows. | Not captured. Ahrefs connector calls returned `Insufficient plan`; do not interpret the empty export as zero backlinks. |
| Field Core Web Vitals | Mobile PageSpeed per-page labels returned; site-level trend returned insufficient Chrome traffic; desktop field values unavailable. | Incomplete. |

### Required next inputs/access to close P0

1. GSC URL Inspection access or owner-provided inspection exports for representative product, category, brand and vehicle pages.
2. A usable backlink source: a complete GSC Links export with rows, or an Ahrefs plan/account permission that returns referring domains.
3. Controlled GA4 DebugView/Realtime tests for successful Request-a-Part submission and server-confirmed purchase, reconciled to first-party enquiry and paid-order records.
4. A reconciled mobile/desktop device report; do not derive device shares from the current unclassified rows.

## 6. Latest CI state — 15 December 2026

| Workflow | Latest observed state | Meaning |
|---|---|---|
| Final Regression Matrix | Completed successfully | Workflow-level result is green; this does not replace the still-running SEO preview generation job. |
| A45–A50 Business and Accessibility Contract | Completed successfully | The business/accessibility contract passed on the current PR head. |
| Catalogue PR Release Gate | Skipped | Expected while PR #291 remains Draft; it is not a release pass. |
| SEO Draft Category Preview Build | In progress | The `generate` job had only completed setup and was still checking out the PR head. Hreflang synchronization and generated-output assertions had not run at the last check. |
| PR Preview Performance, Secret Scan, Refactor Static JavaScript | In progress | No final conclusions available yet. |

These CI observations are attached to PR revision `8f7a9e6da2a2811ceeba32d6122e55508a6d39be`; the status-document update is a later documentation-only commit. A running workflow is not a pass. Re-check the completed result and the branch preview before closing the homepage hreflang correction.

## 7. Release state

- PR #291 remains **Draft** and unmerged by design.
- The latest homepage hreflang workflow/test correction is committed but has no fresh executed GitHub Actions result.
- The branch preview is reachable (HTTP 200) but still serves the old homepage hreflang values; corrected generated output is not yet present in the preview.
- No public Knowledge Centre article, Identification Centre route, Merchant Center feed change, paid link placement or external outreach is being reported as completed.
- No ranking, organic lead or revenue uplift is attributed to draft-only work.


## 8. Afternoon P0 measurement refresh — 15 December 2026

**Source:** Authenticated Google Search Console and Google Analytics 4 reporting connectors, queried on 15 December. GSC latest available date is 14 December. These are reporting API results, not URL Inspection or DebugView evidence.

### Search Console — current and previous non-overlapping 30-day windows

| Metric | Previous: 16 Oct–14 Nov | Current: 15 Nov–14 Dec | Change |
|---|---:|---:|---:|
| Clicks | 324 | 708 | +118.5% |
| Impressions | 12,444 | 34,840 | +180.0% |
| CTR | 2.60% | 2.03% | -0.57 percentage points |
| Average position | 11.14 | 10.21 | Improved by 0.93 positions |

**Interpretation:** Search visibility and clicks increased substantially, but CTR fell. Average position improved modestly at site level. This is not evidence that the draft PR caused the change: PR #291 remains unmerged and these are property-level totals. More impressions are not automatically better traffic quality; the priority-page and enquiry funnel work remains necessary.

### Device totals — reconciled at property level

| Device | Previous clicks / impressions | Previous CTR / position | Current clicks / impressions | Current CTR / position |
|---|---:|---:|---:|---:|
| Mobile | 272 / 9,284 | 2.93% / 8.01 | 578 / 26,272 | 2.20% / 9.43 |
| Desktop | 52 / 3,126 | 1.66% / 20.42 | 130 / 8,498 | 1.53% / 12.58 |
| Tablet | 0 / 34 | 0.00% / 13.56 | 0 / 70 | 0.00% / 15.31 |

The device rows reconcile exactly to property totals in both periods: current 708 clicks / 34,840 impressions and previous 324 / 12,444. This closes the **site-wide** device-total reconciliation for these windows. It does not resolve the separate page-by-device matrix where the reporting connector has returned unclassified rows; do not claim page-specific mobile/desktop CTR from those rows.

### Seven priority landing pages — sequential 30-day comparison

| Page | Previous clicks / impressions | Current clicks / impressions | Current CTR | Current avg. position |
|---|---:|---:|---:|---:|
| Filters | 1 / 353 | 4 / 982 | 0.41% | 10.60 |
| Tata Genuine Parts | 7 / 581 | 6 / 474 | 1.27% | 18.46 |
| TVS Girling | 3 / 257 | 7 / 664 | 1.05% | 8.30 |
| Tata Signa | 0 / 79 | 8 / 659 | 1.21% | 11.85 |
| Tata LPT | 1 / 95 | 4 / 395 | 1.01% | 11.29 |
| Tata Ace | 0 / 78 | 6 / 490 | 1.22% | 21.57 |
| Suspension & Steering | 0 / 56 | 1 / 532 | 0.19% | 19.76 |

The strongest click gains in this comparison are Tata Signa, Tata Ace, TVS Girling and Filters. Filters and Suspension & Steering still have very low CTR; Tata Ace and Tata Genuine Parts remain well below page-one average positions. TVS Girling and Tata LPT gained impressions/clicks but their average position moved slightly down. These observations support continued page-specific first-screen and snippet work rather than a generic sitewide rewrite. The windows are 16 October–14 November and 15 November–14 December; do not compare them with the earlier overlapping 14 November–13 December report as though they were sequential.

### GA4 — production event coverage check

The production GA4 property was previously identified as property `556058033`, stream `15850488562`, Measurement ID `G-FDLYP5QB8V`. A second connected property, `545011344`, is also named “Souviks”; do not combine the two properties.

For the latest 30 days, filtered to exact production hostname `www.souviks.co.in`:

| Event | Property 556058033 count |
|---|---:|
| page_view | 5,195 |
| view_item | 947 |
| search | 350 |
| view_item_list | 175 |
| form_start | 34 |
| add_to_cart | 31 |
| request_part_click | 12 |
| whatsapp_click | 10 |
| form_submit | 8 |
| phone_click | 2 |
| email_click | 1 |
| purchase | No row returned |
| transactions | 0 |

The second property `545011344` returned only `page_view`, `session_start`, `first_visit` and `user_engagement` for the same hostname in the same reporting window. In the richer production property, the queried `isConversionEvent` field was `(not set)`, the conversion metric was null, and the custom key-event count fields for `qualify_lead`, `purchase` and `close_convert_lead` returned null. This does **not** prove zero real enquiries or orders. The events shown are interaction signals, not confirmed leads; `form_submit` is not evidence of successful server-side delivery. A `purchase` event and transaction ID were not observed.

**Next GA4 action:** run controlled production tests in GA4 DebugView/Realtime for a successfully delivered Request-a-Part form and a payment-confirmed order; verify one event per successful outcome; then reconcile event IDs against first-party enquiry and paid-order records. Do not mark this item complete based on click counts.

### Referring-domain and indexation blockers

- A fresh Ahrefs `site_explorer_backlinks_stats` request on 15 December returned `Insufficient plan`. No new referring-domain or live-backlink count was obtained. The previously recorded one-domain DataForSEO result (nofollow links to stale 404 targets) is not a sufficient current authority baseline. Do not interpret unavailable API data as zero backlinks.
- The authenticated Search Console reporting connector still does not expose Google's `urlInspection.index.inspect` method. Current index verdict, last crawl and Google-selected canonical remain unverified. The 15-page live HTML crawl is only a public-source check and cannot substitute for URL Inspection.
- The 15 December PageSpeed run is lab/synthetic evidence. Site-level desktop field CWV remains unavailable; the existing phone-only CrUX sample does not close mobile/desktop field coverage.

### Current PR head and CI gate recheck

At the time of this refresh, PR #291 head was `41965cf0d10930fdb3f3e19729af8b28f305cfe0`, open and Draft. GitHub reported 379 commits, 6,653 changed files, approximately 74,016 additions and 59,357 deletions. The changed-filename listing returned 3,000 paths, so it was not a complete file-by-file review. The breadth of this diff is a release-risk item: inspect the full generated and source diff before any merge; do not assume the entire change set is SEO-only.

The seven workflow runs queried on this head (Secret Scan, Refactor Static JavaScript, A45–A50 Business and Accessibility Contract, Final Regression Matrix, PR Preview Performance, SEO Draft Category Preview Build and Catalogue PR Release Gate) all returned `completed` with conclusion `action_required`; the jobs endpoint returned no job rows and the combined commit status returned no statuses. This is **not** a test pass or test failure. It indicates that the current-head checks have not provided an executed result and require the GitHub approval/action path to be resolved. Older successful workflow results recorded above belong to earlier commit SHAs and must not be reused as current-head validation.

## 9. Updated next-action order

1. **P0 — GA4 outcome validation:** resolve the production event discrepancy with controlled DebugView/Realtime form and payment tests, then reconcile to first-party leads/orders. This is the next testable measurement action; do not change production tracking settings or call click events confirmed leads.
2. **P0 — URL Inspection:** obtain an authenticated route to Google's URL Inspection API with `webmasters.readonly` scope; inspect representative homepage, category, brand, vehicle and product URLs and record Google verdict/canonical/last crawl.
3. **P0 — backlinks:** obtain a complete GSC Links export with rows or a referring-domain API/account entitlement that actually returns data; then qualify the domains and links.
4. **P1 — priority pages:** continue the page-specific review of the five commercial pages and two strategy priority pages. Focus first on Filters and Suspension & Steering CTR, while maintaining TVS Girling and Tata Signa relevance.
5. **Release integrity:** resolve current-head GitHub `action_required` approvals and review the complete PR diff before treating any staged code as validated.

The programme's previously recorded 24/57 (42.1%) checklist ratio remains a **14 December checklist snapshot**, not a recalculated 15 December completion percentage. This refresh improves the evidence baseline but does not by itself complete a new strategy workstream or demonstrate organic lead/revenue uplift.


## 10. Later P0 evidence refresh and access route — 15 December 2026

### Search Console reconciliation

The later uncached 91-day daily report (11 September–10 December) summed to 1,073 clicks / 48,239 impressions, and the device rows reconciled to the same totals. The current non-overlapping 30-day window (15 November–14 December) returned 683 clicks / 33,525 impressions, compared with 324 / 12,444 in the previous window. CTR moved from 2.60% to 2.04%; average position improved from 11.14 to 10.21. The seven priority pages recorded 34 clicks / 3,871 impressions in the latest 28-day sample. Full figures and page-filtered query signals are appended to the GSC baseline document.

The earlier same-session totals 1,049 / 46,929 and cached 30-day total 708 / 34,840 are marked superseded in the GSC register; do not average them with the reconciled uncached results.

### GA4 cross-check

The production GA4 property is still `556058033` / stream `15850488562` / Measurement ID `G-FDLYP5QB8V`. The 8–14 December production-host query returned 181 Organic Search sessions / 103 engaged sessions, 4 form starts, 3 Request-a-Part CTA clicks and 3 WhatsApp clicks. It returned no form-submit, lead or purchase events. Code review confirms that `generate_lead` and the verified-paid purchase event exist on `main`; the new `request_part_start` and `request_part_submit` events are in PR #291 only. Full counts and code references are appended to the GA4 baseline document.

### Access that remains outstanding

- **GSC reporting:** already connected and returning `sc-domain:souviks.co.in`. No new reporting permission is needed. The blocker is the absence of the URL Inspection method in the reporting connector.
- **GSC URL Inspection:** use a Google Cloud project with the Search Console API enabled and an OAuth grant for `webmasters.readonly`, authenticated as a Search Console Owner (Verified or Delegated). Google's method inspects the indexed version, not a live fetch. Step-by-step instructions and the sample request body are in `gsc-ga4-access-guide-2026-12-15.md`.
- **GA4 reporting:** already connected; use property `556058033` only. The connector is read-only and does not expose DebugView.
- **GA4 DebugView:** owner-side Tag Assistant test is required. Viewer-level access is enough for reporting; use Editor/Administrator only for actual property configuration changes. Do not submit live test orders without explicit approval.
- **Backlinks:** Ahrefs returns `Insufficient plan`; a Search Console Links export is the practical no-upgrade alternative.

### Revised immediate next actions

1. Obtain URL Inspection responses for the 15 representative URLs listed in the access guide.
2. Run one controlled Tag Assistant / DebugView Request-a-Part test and report whether `generate_lead` arrives once after EmailJS success.
3. Export the Search Console Links report to establish a first-party referring-domain sample.
4. Keep PR #291 Draft until the updated evidence, owner approvals and current-head release checks are complete.

## 11. Owner-uploaded Tag Assistant and GSC Links evidence — 15 December 2026

Two owner-provided exports were reviewed:

- The Tag Assistant trace confirms the production Google tag loads and captures `request_part_click`, `view_cart` and `begin_checkout`. It does not contain `generate_lead` or `purchase`. The Request-a-Part `gtm.formSubmit` is cancelled by the JavaScript handler; successful EmailJS delivery is not proven by the export. Full event-by-event interpretation and the two `begin_checkout` attempts are recorded in the GA4 baseline.
- The Search Console `Latest links` CSV contains four rows across three hostnames. Two rows are from a Souviks-labelled Cloudflare Pages preview host; the other hosts are Sunaam directory and Facebook. The export has no target URL, anchor text or link attribute, so it is a sample only and does not close the complete backlink baseline.

**New next actions:**
1. Confirm whether the captured Request-a-Part form showed success or error. If success, repeat with DebugView and verify `generate_lead` after EmailJS accepts the submission.
2. Review the `begin_checkout` double attempt and consent-mode defaults/updates; do not infer a duplicate code bug from the trace alone.
3. Export Search Console Top linking sites/Top linked pages and verify the preview-host crawler controls.
4. Keep PR #291 Draft pending current-head CI, generated preview verification and remaining P0 evidence.


### Same-day GA4 cross-check — 15 December

An uncached production-host GA4 API query for 15 December returned 76 `page_view` events, 66 `session_start`, 34 `view_item`, 31 `user_engagement` and one `whatsapp_click`. It did not yet return the three app-level events seen in Tag Assistant (`request_part_click`, `view_cart`, `begin_checkout`), nor `generate_lead` or `purchase`.

Because this is an intraday query, treat it as a processing/ingestion discrepancy, not a final event failure. DebugView is the next decisive test: confirm whether the events appear there at the time they are fired. Full figures and the decision rule are in the GA4 baseline document.


## 12. Owner-confirmed conversion test failures and production checkout drift — 15 December 2026

The owner confirmed that neither the Request-a-Part form nor the checkout attempt produced a success confirmation or a usable next step. Treat both conversion journeys as **failed in production**, not as pending successful tests.

### Checkout — observed server response

Supabase production logs show four distinct POST requests to `cashfree-create-order` during the two checkout attempts. Each returned HTTP 503 with `EDGE_FUNCTION_ERROR` and a 135-byte response; the function deployment was version 29.

| Local time (IST) | Supabase response |
|---|---:|
| 15 Dec 2026, 20:15:40 | HTTP 503 |
| 15 Dec 2026, 20:15:49 | HTTP 503 |
| 15 Dec 2026, 20:19:44 | HTTP 503 |
| 15 Dec 2026, 20:20:05 | HTTP 503 |

The related CORS preflights returned HTTP 200. Tag Assistant recorded two `begin_checkout` events, not four. The reason for the four-to-two request/event mismatch is not established. The repository's cart source has one `cashfree-create-order` invocation inside the submit handler and an `isPreparing` guard, so this is not enough evidence to declare duplicate event handlers or automatic retries.

A read-only query of `public.orders` for 15 December 2026 14:44–14:52 UTC returned no rows. The failed requests therefore did not create an order record in that interval. There was no successful payment hand-off, no `add_shipping_info`, and no `purchase` conversion.

The logs do not retain request/response bodies. The active function's `errorPayload()` returns known `CheckoutError` codes without logging them, and its fallback logs only generic text. Therefore the exact 503 trigger cannot be recovered from these logs. A 503 with an execution ID and function ID is an application-level failure under Supabase's published diagnostic method, but the precise branch remains unknown. The PR now adds safe logging of 5xx error codes and execution IDs for the next controlled test.
### Confirmed deployment drift

A direct source comparison found that the active Supabase `cashfree-create-order` deployment is version 29 and still contains the legacy home-delivery path that calculates Delhivery freight during order creation. The current repository version on `main` and this PR instead sets product-only shipping to zero and records that delivery freight is quoted separately after packing. The active Supabase function list also does not contain the repository-documented `freight-quote` function.

This is a confirmed repository-to-production deployment mismatch. The legacy freight path is a plausible cause of a delivery checkout 503, but the missing application error code means it is not proven to be the specific cause of these two requests. Do not enable live checkout or deploy only one half of the revised order/freight workflow. Reconcile and deploy the matching migrations and Edge Functions together, then verify the runtime configuration with a controlled sandbox test.

### Request-a-Part — client-side hardening

The Request-a-Part bundle previously called `emailjs.init()` before registering its submit listener and outside the submit error handler. If the EmailJS CDN global was unavailable, initialization could throw before the page registered a working listener. The PR now resolves and initializes EmailJS inside the submit try/catch, after the listener is registered, so an unavailable client becomes a visible form error rather than a silent page-level failure.

This is a defensive code fix, not proof that EmailJS was the exact production failure: the browser trace does not contain the CDN network result or JavaScript exception. The fix is on the Draft PR branch only and is not yet in production.

### Next release gate

1. Run the RFP regression and current-head CI; after merge/deployment, make one owner-controlled submission and verify an actual EmailJS success response plus the post-success lead event.
2. Deploy the repository-matching `cashfree-create-order`, `freight-quote` and required migrations/configuration as one release. Keep the live-payment gate closed until production credentials, webhook and tax/freight approvals are verified.
3. Perform one controlled sandbox checkout and confirm the product payment session, order state and later freight-quote workflow end to end. Do not repeat customer checkout attempts against the current 503 deployment.


### Root-cause refinement — EmailJS initialization ordering

The Request-a-Part page loads `@emailjs/browser@4`. EmailJS v4 documents the options-object initializer (`init({ publicKey: ... })`), while its v4.0.0 release notes state that compatibility with the previous bare-public-key string is retained, though outdated. Therefore, the legacy string argument is not by itself proof of the failure. <https://www.emailjs.com/docs/sdk/init/> <https://github.com/emailjs-com/emailjs-sdk/releases>

The concrete defect is initialization order: the old bundle called `emailjs.init(...)` unconditionally before registering the form submit listener and outside its try/catch. If the CDN global was unavailable, the call could throw and leave the form without a listener. The uploaded trace contains no script-load result or browser exception, so this is a plausible failure mechanism, not a runtime-confirmed root cause.

The PR now registers the listener first, then resolves `window.emailjs`, checks `init` and `send`, and initializes with `client.init({ publicKey: "HYXrRpK5XSEAGf5s2" })` inside the guarded submit flow. SDK absence/init errors are routed to the existing visible form-error state. The asset hash is refreshed on English, Hindi and Bengali pages, and the regression contract checks both the guarded ordering and v4 options-object form.


## 13. Production checkout deployment reconciliation — 16 December 2026

**Database migration applied:** `20261216053438_two_stage_delivery_freight` (repository source: `20261216053438_two_stage_delivery_freight.sql`). It added `product_paid_at`, `product_paid_amount` and `freight_paid_at` to `public.orders`, expanded the order-status constraint for the two-stage delivery workflow, and created `public.freight_quotes`.

Post-migration verification confirms:
- `public.freight_quotes` exists, has RLS enabled, and has no SELECT grants for `anon` or `authenticated`; `service_role` can access it.
- Existing orders remain compatible with the expanded order-status constraint.
- No production orders or quote rows were created by this migration or the deployment preflight.

**Production Edge Function deployments completed and source-verified against this branch:**

| Function | Active version |
|---|---:|
| `cashfree-create-order` | 30 |
| `freight-quote` | 1 |
| `cashfree-verify-order` | 25 |
| `cashfree-webhook` | 25 |
| `gst-invoice` | 2 |

All five deployed entrypoints and their bundled `_shared/cashfree.ts` helper match the repository files byte-for-byte. The new `cashfree-create-order` code charges only the goods subtotal and defers delivery freight to the separate post-packing quotation workflow. The webhook can now reconcile both goods and freight payments.

**No-order production preflight:** GitHub's PR #292 preflight sent an intentionally invalid empty-cart request to the deployed create-order function. It returned the expected `live_checkout_not_approved` response. The function passed its mode/credential and checkout-policy checks before reaching this guard. The current mode is therefore production and `CASHFREE_ENABLE_LIVE_CHECKOUT` is not true; checkout-enabled and GST-inclusive-price policy checks are passing. No order, payment session or charge was created.

This is a successful guard/preflight check, **not a sandbox payment test**. Live payments remain disabled. A genuine sandbox end-to-end checkout still requires a sandbox-mode deployment/configuration with sandbox credentials, then a controlled test order and payment verification. No production payment was attempted.

**RFP hotfix:** the focused client-side fix is isolated in PR #292 (five files, based on `main`). It moves EmailJS resolution/initialization inside the guarded submit path, after listener registration; it uses the documented v4 options-object call and refreshes the three localized asset hashes. The full SEO PR #291 remains Draft and is not required for this RFP hotfix to ship.

**Remaining production acceptance tests:** merge/deploy PR #292 after all its checks pass; submit one owner-controlled Request-a-Part enquiry and verify EmailJS acceptance plus `generate_lead`; then run a sandbox checkout and confirm order creation, payment reconciliation, freight quote creation/payment and final invoice issuance. Do not enable live checkout until separate business/tax/payment approvals are complete.
