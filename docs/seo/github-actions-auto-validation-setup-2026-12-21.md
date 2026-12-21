# One-time GitHub Actions automation setup — 21 December 2026

## Purpose

The SEO draft preview workflow regenerates category, vehicle and product outputs and then commits the generated candidate back to the PR branch. A push made with the default repository `GITHUB_TOKEN` does not start a new `pull_request` workflow run. GitHub suppresses those token-triggered workflow events to prevent recursive workflow execution.

The workflow now supports a dedicated secret named:

`SOUVIKS_GITHUB_ACTIONS_TOKEN`

When this secret is present, the SEO preview workflow uses it for the checkout's Git credentials and for the generated `git push`. That push is authenticated separately from `GITHUB_TOKEN`, so it can trigger the normal branch validation workflows. The five reusable validation workflows remain as an automatic fallback when the secret is absent.

## One-time owner setup

1. In GitHub, open **mssouviks-tech/souviks-website → Settings → Secrets and variables → Actions**.
2. Choose **New repository secret**.
3. Set the name to exactly `SOUVIKS_GITHUB_ACTIONS_TOKEN`.
4. Set its value to a fine-grained personal access token limited to the `mssouviks-tech/souviks-website` repository, with **Contents: Read and write**. The token must be allowed to push to the SEO working branch. Use an expiry/rotation period permitted by GitHub's account policy.
5. Save the secret. Do not paste the token into ChatGPT, a PR comment, a commit, or a workflow file.

A GitHub App installation token can be used instead, but it requires a separately created/installed App and securely stored App ID/private key credentials; the ChatGPT GitHub App credentials are not available to this repository workflow.

## What happens after setup

- A user-authored PR update starts the SEO draft preview workflow.
- The generator builds and commits the candidate.
- The generated push uses `SOUVIKS_GITHUB_ACTIONS_TOKEN`, so the normal pull-request checks can start without the GITHUB_TOKEN approval gate.
- The normal checks include the catalogue release gate (still skipped while the PR is Draft), Secret Scan, JavaScript architecture, Final Regression Matrix, business/accessibility, and PR preview validation.
- The release gate remains separate. Adding the secret does not make the PR ready, merge it, or deploy it to production.

If the secret is missing, the preview workflow runs the five reusable validation workflows in the same parent run as a fallback and emits a warning. These checks validate the candidate commit passed to them; a missing secret does not enable the usual separate `pull_request` workflows for later bot pushes.

## Current integration limitation

The connected GitHub integration can read repository settings and write repository files, but it does not expose Actions-secret creation or workflow-dispatch/approval operations. Therefore it cannot save this secret on the owner's behalf. This is a one-time GitHub Settings action; the token value must remain private.

## Validation status

The workflow and reusable-call changes are committed to the PR branch. The latest branch Actions event has not yet completed an end-to-end run of the new reusable chain. Confirm it after the secret is saved and a new owner-authored update triggers the preview workflow. Do not interpret a Cloudflare Pages preview build as proof that the GitHub regression jobs passed.
