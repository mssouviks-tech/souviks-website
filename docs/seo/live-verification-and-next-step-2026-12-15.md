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
