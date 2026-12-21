# Unattended PR #291 validation

## What this infrastructure PR adds

Implementation PR: [#297 — Add unattended scheduled validation for PR #291](https://github.com/mssouviks-tech/souviks-website/pull/297).

`.github/workflows/seo-pr291-auto-validation.yml` runs on a 15-minute schedule from the default branch and can also be started manually.

The scheduled job:

1. Reads the current open PR #291 from GitHub's API.
2. Captures its latest head SHA and base SHA.
3. Checks for a completed aggregate result on that exact head. It skips a SHA already processed, avoiding repeated test runs every 15 minutes.
4. Starts five reusable validation workflows against the exact candidate SHA:
   - Final Regression Matrix
   - Secret Scan
   - JavaScript Architecture
   - Business and Accessibility Contract
   - SEO Preview and Draft Layout Diagnostics
5. Updates a single aggregate check named **SEO PR 291 Automated Validation** on the PR's head commit with the combined result.

This makes validation independent of the event that produced a PR commit. It therefore covers updates made by GitHub integrations that do not emit a normal `pull_request` workflow event, as well as generated commits made with the default `GITHUB_TOKEN`.

## One-time activation

GitHub scheduled workflows run only from the repository's default branch. Review and merge this small infrastructure PR once. After it is on `main`, scheduled checks run automatically without a token secret, per-commit approval, or manual workflow dispatch.

The schedule is nominally every 15 minutes. GitHub may delay scheduled jobs during service load; this is not a hard real-time guarantee.

## Safety boundaries

- The workflow polls only PR #291 and verifies that its head branch is the expected Souviks SEO branch.
- It checks out a specific immutable commit SHA for every validation job; it does not test a moving branch ref mid-run.
- It does not push commits, change product data, modify the PR state, merge the PR, or deploy to production.
- The Catalogue PR Release Gate remains a separate final-release gate and is not included while PR #291 is Draft.
- Failed or completed validation for a SHA is not endlessly repeated. A new commit is automatically picked up. To retry the same SHA after a transient infrastructure failure, use **Actions → PR 291 Automatic SEO Validation → Run workflow** and set `force_run=true`.

## First-run verification

After this infrastructure PR is merged, verify that the next scheduled run creates the aggregate check on the current PR #291 head and that all five child workflows complete. A passing Cloudflare Pages preview alone is not sufficient evidence of a passing GitHub Actions validation.
