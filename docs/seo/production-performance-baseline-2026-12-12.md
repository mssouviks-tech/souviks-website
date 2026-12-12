# Production Browser LCP Baseline — 12 December 2026

**Source:** GitHub Actions Production Performance Monitor, run 48951284271  
**Main revision measured:** 0b08326bef25e9d7cde1a99756a9c46ba21604dc  
**Completed:** 12 December 2026, 08:15–08:20 UTC  
**Environment:** Cloudflare Pages production hostname, Playwright Chromium, CDP simulated 3G and 4× CPU, three repetitions per route.  
**Important:** These are synthetic browser-observed LCP measurements, not CrUX field Core Web Vitals.

## Results

| Template | Three LCP measurements | Median | Maximum | Gate |
|---|---|---:|---:|---:|
| Homepage | 1.60s, 1.54s, 1.56s | 1.56s | 1.60s | Pass (<4.0s) |
| Product listing | 1.68s, 1.66s, 1.65s | 1.66s | 1.68s | Pass (<4.0s) |
| Product detail | 1.52s, 1.53s, 1.52s | 1.52s | 1.53s | Pass (<4.0s) |

### LCP element observations

- Homepage: mobile hero image, `index-hero-mobile-crop.avif`, loaded eagerly with `fetchpriority=high`.
- Product listing: mobile product hero image, `product-hero-mobile-crop.avif`, loaded eagerly with `fetchpriority=high`.
- Product detail: primary product image element `#pdpMainImage`, loaded eagerly. The diagnostic example was SKU SVKS000006; it was a template sample, not one of the high-impression target products.

### Interpretation

The current synthetic LCP measurements for the three tested templates are below the repository's 4.0-second production budget. The previously recorded October Lighthouse values should not be treated as the current lab baseline for these templates.

This does **not** establish that all Core Web Vitals are passing:
- The monitor records LCP; it does not provide an INP or CLS field-data result.
- No current CrUX/Search Console field-data report was available in this review.
- Three synthetic runs on the Pages deployment hostname do not represent every device, network, page or real user.

## Monitoring expansion staged in PR #291

The existing Production Performance Monitor is being extended to add:
- Category: Filters and Suspension & Steering.
- Brand: TVS Girling and Tata Genuine Parts.
- Vehicle: Tata Signa, Tata LPT and Tata Ace.

Each page template is sampled three times under the same CDP throttling, with a 4.0-second LCP budget. The monitor will continue to use the production Pages deployment after the deployment smoke check. The expanded monitor is code staged in PR #291 and has not run in production yet.

## Next evidence required

- [ ] Run the expanded Production Performance Monitor after the consolidated PR is deployed.
- [ ] Obtain fresh CrUX/Search Console field data for LCP, INP and CLS, segmented by device and page group.
- [ ] Compare desktop separately.
- [ ] Keep simulated-Lighthouse and CDP browser LCP results separate from CrUX field metrics.
