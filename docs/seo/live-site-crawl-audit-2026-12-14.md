# Live Website Crawl and PR Preview Audit — 14 December 2026

**Programme:** Souviks SEO Growth Programme 2027  
**Production origin:** `https://www.souviks.co.in`  
**PR preview:** `https://seo-priority-category-titles.souviks-website.pages.dev`  
**Crawler:** Firecrawl, live fetch requested with cache bypass (`maxAge: 0`).  
**Status:** Focused public crawl and representative raw-HTML checks completed. This is not Google URL Inspection, a complete crawl of every catalogue URL, or a field Core Web Vitals test.

## 1. Crawl coverage

- Crawl completed: 80 resources.
- 74 HTML pages were returned with HTTP 200.
- The remaining six resources were the sitemap index and five sitemap groups; they also returned HTTP 200.
- In the 74-page HTML sample, every returned page had a title, meta description and H1; no duplicate titles or duplicate descriptions were found within this sample.
- The public sample included the homepage, commercial buyer page, Request-a-Part, categories, brands, vehicles and product detail pages.
- Public crawlability does not establish Google's selected canonical, current index coverage, or search visibility.

The Request-a-Part route was correctly observed with `noindex,follow`; the representative public landing pages were `index,follow,max-image-preview:large`.

## 2. Canonical and language-alternate checks

A separate raw-HTML fetch was used because the crawler's processed HTML body omitted the document head in its main crawl response. Raw HTML checks on production Filters, a Tata Ace clutch product and the KFL tie-rod repair product confirmed:

- a self-referencing production canonical on each sampled page;
- `en`, `bn`, `hi` and `x-default` alternate links;
- alternate URLs point to the matching language route.

Equivalent sampled PR preview pages retained production canonicals and the same production language-alternate destinations. This is a representative template check only; do not mark every product/brand/vehicle URL inspected or Google's selected canonical verified.

## 3. Category title work — production versus PR preview

The production site still serves the prior short titles. The PR preview serves the staged descriptive titles:

| Page | Production title | PR preview title |
|---|---|---|
| Filters | Filters | Souviks | Commercial Vehicle Filters in India | Souviks |
| Brakes | Brakes | Souviks | Truck & Bus Brake Components | Souviks |
| Bearings | Bearings | Souviks | Commercial Vehicle Bearings | Souviks |
| Clutch Parts | Clutch Parts | Souviks | Truck Clutch Parts & Components | Souviks |
| Suspension & Steering | Suspension & Steering | Souviks | Truck Suspension & Steering Parts | Souviks |

All five preview category URLs returned HTTP 200. Their H1s remain the existing category labels. This verifies generated preview metadata, not post-deployment CTR improvement. The production site will retain the old metadata while PR 291 remains Draft.

## 4. Product snippet and reference findings

### Tata Ace clutch product — reference 885425102829

Production still exposes the clipped title:

`Tata Genuine Parts - 885425102829 - 170 mm Clutch Cover & | Souviks`

The production meta description ends the product name at “Bearing and” before the part-reference text. The H1 is complete: “170 mm Clutch Cover & Disc Set with Bearing and Bush - Tata Ace/Magic”.

The PR preview title is materially cleaner and no longer ends in a dangling ampersand. Its meta description is shorter and ends the product-name segment at “Bearing”; it avoids the dangling “and” but still does not carry the full “and Bush” qualifier. Decide whether the full distinctive product name should be preserved in the meta description, rather than treating the title fix as proof that all snippet wording is final.

### Tata Ace clutch product — reference 885425092829

The production title is clipped after “Set of 3 (CP + PR +”; the H1 and meta description retain the fuller “Set of 3 (CP + PR + CRB) 190 Dia” identity. Keep this URL in the post-fix generated-output verification set.

### KFL tie-rod repair kit — KF3738 / KF3748

The live title uses catalogue reference `KF3738`, while the generated meta description labels `KF3748` as “Part No.”. The catalogue record stores `KF3738` as `part_number` and `KF3748` as `manufacturer_part_number`; the source-qualified description treats KF3748 as a cross-reference. These are intentionally distinct references, not evidence that either value should be overwritten. The metadata wording should distinguish “catalogue reference” from “manufacturer reference/cross-reference” so a search snippet does not imply that the two identifiers are the same field.

## 5. Description-length observations

The repository SEO contract currently reviews meta descriptions against a 50–170 character range. Sample static directory descriptions of 53–66 characters remain within that range. The sampled `/en/global-sourcing` description is 173 characters, three above the upper review limit. This is a low-priority, separate-scope text adjustment; do not fold export-page changes into the domestic SEO PR without confirming campaign ownership.

## 6. Next actions

- Keep PR 291 Draft until the existing release gate and approvals are satisfied.
- Preserve the validated canonical and language-alternate implementation; do not make speculative URL or hreflang changes.
- Complete post-fix generated metadata checks for all five category titles and the two high-intent Tata Ace clutch product pages.
- Resolve the KFL reference-label wording at the SEO metadata layer without changing the source identifiers.
- Obtain live GSC page-filtered query exports and representative URL Inspection results; the public crawl cannot substitute for either.
- Continue separate mobile/desktop CrUX and repeatable Lighthouse testing. The crawler did not measure LCP, INP or CLS.

