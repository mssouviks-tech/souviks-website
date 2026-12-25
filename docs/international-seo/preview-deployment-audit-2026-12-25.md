# Export preview deployment audit — 25 December 2026

## Finding

## Root cause confirmed — 26 December 2026

A detailed Cloudflare build log supplied for PR #309 commit `d379a6f20fa602401bea4dc09dd4009a289f5af6` confirms the precise failure:

```
Executing user command: npm run build:pages
...
> souviks-static-site@1.0.0 build:pages
> npm run build:js
...
Static asset cache versions refreshed: 23 HTML files changed.
...
Found Functions directory at /functions. Uploading.
...
✨ Compiled Worker successfully
Validating asset output directory
Error: Output directory "dist" not found.
Failed: build output directory not found.
```

Dependency installation succeeded, the JavaScript minification/cache refresh completed, the Pages Worker compiled, and the root `functions/` directory was detected. The failure occurred only when Cloudflare validated the configured static output directory. The existing `build:pages` script generated assets in place but never created `dist/`, while the Pages project is configured to upload `dist`.

This is a project-level build/output mismatch, not an RFQ, SEO markup or category-link regression. The shared Pages configuration makes it the leading common explanation for the failed PR previews; the detailed log supplied here is specifically from PR #309.

## Remediation PR — #311

[PR #311 — generate Cloudflare Pages dist output](https://github.com/mssouviks-tech/souviks-website/pull/311) adds a dedicated build-output assembler:

- `npm run build:pages` now refreshes JS/CSS cache versions and then creates `dist/`.
- It copies an explicit allowlist of public files and directories: root entry/routing/header files, `assets/`, the `en/`, `hi/`, and `bn/` locale trees, `sitemaps/`, `.well-known/`, and `openapi/`.
- It excludes repository documentation, build scripts, dependencies and Supabase migrations from static assets.
- It leaves `functions/` at repository root for Cloudflare Pages Functions discovery.
- It validates required website paths and verifies that repository-only paths do not leak into `dist/`.
- It adds `dist/` to `.gitignore` and documents the expected Pages configuration.

PR #311 was merged on 26 December 2026 after its GitHub validation and repository/history security scan passed and its Cloudflare Pages preview reported **Deploy successful**. Its generated preview was then smoke-tested: root page, English/Hindi/Bengali export pages, product catalogue JSON, sitemap and OpenAPI catalogue all returned HTTP 200. The preview was created at `https://51b91c9e.souviks-website.pages.dev`. The deployment fix is now on `main`.

The 25 December preview failures were a shared deployment blocker across documentation-only, database-migration/specification and localized front-end changes. The root cause is now confirmed from the PR #309 Cloudflare log supplied by the user: the Pages project expected `dist/`, but `npm run build:pages` only ran the JavaScript build/cache-version refresh and never created that directory. Cloudflare completed dependency installation, JavaScript processing and Worker compilation, then failed during static output-directory validation. This was a repository build/output mismatch, not an RFQ or export-page code regression.

## Latest PR heads and checks

| PR | Head SHA | GitHub/source checks | Cloudflare Pages | Additional gate |
|---|---|---|---|---|
| #308 — evidence/docs refresh | `728606d5e2c238d7c2c1b59457d9850b9bf11bb1` | `validate` passed; repository/history secret scan passed | Failed | Documentation-oriented regression/architecture checks were skipped by workflow path filters |
| #309 — RFQ migration history alignment | `d379a6f20fa602401bea4dc09dd4009a289f5af6` | `validate`, export pages/RFQ contract, cache-policy check, Cashfree sandbox preflight and repository/history secret scan passed | Failed | Lighthouse was skipped by workflow path filters |
| #310 — localized category links | `595bd90aab946386b23150722fd57e08430e0331` | Catalogue validation, export pages/RFQ contract, business/accessibility contract, JavaScript refactor, cache-policy check, Cashfree sandbox preflight, repository/history secret scan and change classification passed | Failed | Local three-run mobile Lighthouse A/B completed. Deployed-preview measurement is still waiting for a matching Cloudflare preview and cannot complete until that preview exists. |

The historical PR heads in the table above pre-date the deployment fix. On 26 December, the four deployment changes from merged PR #311 were brought into PRs #308, #309 and #310 using merge commits. All three branches now have zero commits behind `main`; GitHub reports them as mergeable and new validation/security/Cloudflare checks have started. Their current heads are `bc176cff5f45392e89dff358dccc5a973516b096` (#308), `5f661f466251fb653a1d17893797b4f0be63f1a8` (#309) and `6d8a5850725f9c869cd83c5904dc9dc8db5d3c7c` (#310).

## Cloudflare deployment records

- PR #308, commit `728606d`: [Cloudflare deployment logs](https://dash.cloudflare.com/?to=/d88f7d40c65eb68eea794b8e6cee7379/pages/view/souviks-website/1946c5fd-5560-4329-bd1a-d8ab27ac2a4f)
- PR #309, commit `d379a6f`: [Cloudflare deployment logs](https://dash.cloudflare.com/?to=/d88f7d40c65eb68eea794b8e6cee7379/pages/view/souviks-website/4ade22b1-709f-425e-b9b7-971262d0d8ed)
- PR #310, commit `595bd90`: [Cloudflare deployment logs](https://dash.cloudflare.com/?to=/d88f7d40c65eb68eea794b8e6cee7379/pages/view/souviks-website/da45fd6c-2f30-4387-a8ff-3524b4ca215d)

## Interpretation

1. Source-level checks are green on the three latest PR heads for the checks applicable to each change set.
2. Preview deployment is not green. A failed Cloudflare Pages preview is a real release gate even when GitHub validation passes.
3. PR #310's Lighthouse run is not stalled in its local A/B work. Its remaining steps explicitly wait for a matching Cloudflare preview, then intend to verify preview cache headers, run deployed mobile Lighthouse, capture browser LCP checkpoints and enforce the performance gate.
4. Because even the docs-only PR #308 fails the same Cloudflare Pages integration, do not change product code or weaken validation to treat this as a category-specific front-end regression.
5. PR #311 fixes the confirmed output-directory mismatch. The fix is merged, and its preview output has been smoke-tested. The updated previews for #308–#310 are now the next deployment acceptance gate.
6. Do not bypass the preview requirement or merge on the strength of GitHub's `mergeable=true` metadata alone.

## Required next technical action

Complete the new Cloudflare previews for PRs #308–#310. Confirm the root export paths, route/headers files, localized content and functions on each deployed preview. Ensure PR #310 completes its deployed-preview cache and mobile Lighthouse stages. Resolve any newly surfaced failures before merging the remaining export PRs.

## Release boundary

This audit records check results only. It does not change production pages, RFQ behavior, Supabase configuration, catalogue data, export claims, shipping promises or SEO indexing policy.
