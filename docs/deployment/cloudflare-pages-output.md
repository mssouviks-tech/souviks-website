# Cloudflare Pages deployment output

The repository root contains both public site content and development material. Do not deploy the repository root directly: Cloudflare Pages counts every uploaded asset and the root currently exceeds the Free-plan 20,000-file limit.

## Pages project build settings

Set these values in the Cloudflare Pages project:

| Setting | Value |
| --- | --- |
| Root directory | `/` (repository root) |
| Build command | `npm run build:pages` |
| Build output directory | `dist` |

The repository pins the build Node.js runtime in `.node-version` to match the `package.json` engine requirement.

## What the output contains

`scripts/deployment/prepare_pages_output.mjs` recreates `dist/` from an explicit public allowlist:

- `assets/`, `en/`, `bn/`, and `hi/`
- `.well-known/`, `openapi/`, and `sitemaps/`
- Root entry points, `404.html`, `robots.txt`, `ads.txt`, `sitemap.xml`, `_headers`, `_redirects`, and `_routes.json`

Development-only content such as `.github/`, `docs/`, `scripts/`, `supabase/`, `node_modules/`, and the Pages Functions source directory is not copied into the static asset output.

The `functions/` directory must remain at the repository root. Cloudflare Pages detects and compiles it separately from the configured static output directory; do not move it into `dist/`.

## File-count safety check

The output builder counts the actual copied files and stops before deployment if the configured limit is exceeded. It defaults to 20,000 files. Cloudflare documents a 100,000-file limit for qualifying paid Pages plans when `PAGES_WRANGLER_MAJOR_VERSION=4` is set in the Pages project environment.

The current PR source tree produces 19,658 public output files using this allowlist. That is below the Free-plan ceiling, but leaves limited headroom for future catalogue expansion. The regression workflow runs the same builder so an over-limit change is caught in CI before deployment.

## First deployment after changing settings

Save the Pages build settings and redeploy the PR branch. Check that the build log says it prepared `dist/` and that Wrangler validates `dist`, not the repository root. The deployment preview and public smoke tests must pass before any production release.
