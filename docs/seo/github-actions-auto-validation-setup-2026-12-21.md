# Automatic GitHub Actions validation for PR #291 — 21 December 2026

## Why the repeated approvals occurred

GitHub suppresses new workflow runs when a repository workflow pushes commits using the default `GITHUB_TOKEN`. This prevents recursive workflow execution. The repeated `action_required` entries on generated bot pushes were not failed tests; no jobs had started.

The connected GitHub integration does not expose the repository Actions approval-setting or workflow-dispatch APIs, so I cannot change that setting directly.

## Permanent automation

A separate infrastructure pull request has been opened: [PR #297](https://github.com/mssouviks-tech/souviks-website/pull/297), from branch `ops/seo-pr291-validation-poller-2026-12-21`.

It adds a scheduled workflow to the repository's default branch. Once that small infrastructure PR is merged:

- Every 15 minutes, GitHub reads the latest open PR #291 head SHA and base SHA.
- If that exact head has not already completed the aggregate validation, it checks out that commit and runs the Final Regression Matrix, Secret Scan, JavaScript Architecture, Business/Accessibility and draft SEO/performance checks.
- A single aggregate check named **SEO PR 291 Automated Validation** is attached to the exact PR head SHA.
- A completed result is not rerun repeatedly for the same commit. A new PR commit is picked up automatically. A manual `workflow_dispatch` with `force_run=true` is available for a retry of the same SHA.
- The poller does not modify the PR branch, merge the PR, activate the Catalogue PR Release Gate while PR #291 is Draft, or deploy to production.

GitHub's scheduled jobs can start later than their nominal cron time under load; the 15-minute schedule is a polling interval, not a hard execution-time guarantee.

## One-time owner action

Review and merge the separate scheduled-validator infrastructure PR once. After that, no recurring approval, token paste, or workflow button press is required for each PR #291 code update. PR #291 itself remains Draft and SEO-only.

The poller is a small, separate operational PR so these automation changes do not get mixed into the SEO deliverables or cause a merge of the 6,700-file SEO branch.

## Validation caveat

The poller code is committed to its infrastructure branch but cannot run on a schedule until the infrastructure PR is merged into `main`. The Cloudflare Pages preview is not evidence that GitHub Actions regression jobs passed. The first scheduled run after merge must complete successfully before this automation is considered verified.
