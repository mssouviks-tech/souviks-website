# PR #285 — Fleetguard additions reconciled onto current main

Date: 21 December 2026

## Rebase and duplicate reconciliation

This branch is rebuilt directly on current `main` at `def4282f2cbe4d42a6c01d419207e53475402a4b`. The former draft branch was 39 commits ahead and 446 behind and had merge conflicts in shared catalogue files. Its obsolete build-script changes and direct catalogue JSON edits are not carried forward.

The current main catalogue already contains 147 of the 212 in-scope Fleetguard candidates. This PR adds only the 65 remaining SKUs, identified by both product ID and Fleetguard part number.

## New products and media

- New catalogue records: 65.
- All 65 records have all four canonical WebP views already present in current main.
- This PR does not copy, replace, rename or delete any product image assets.
- The importer validates that each gallery contains four readable WebP files in its per-SKU folder.
- The product addition manifest is imported by the current `scripts/catalogue/apply_fleetguard_additions.py` workflow, alongside the original 147-record import.

## Catalogue projections

The importer now rebuilds the product ID arrays and counts for the affected categories from the active catalogue, and refreshes the Fleetguard brand membership, counts, categories, subcategories and vehicle list. It preserves existing featured-product flags and refreshes the affected category brand and vehicle facets.

## Pricing, stock, GST and HSN

- Availability is set to `In Stock`, following Souviks' instruction.
- No base MRP source was available for these 65 part numbers. MRP and selling price remain blank; the 20% uplift and 5% discount cannot be computed without a base MRP. These items therefore use Request a Part instead of a placeholder price.
- The 5% discount field is retained to match the current Fleetguard importer validation.
- GST is 18% (9% CGST + 9% SGST / 18% IGST) as a candidate only. Accountant approval remains pending and the records are not invoice-ready.
- HSN candidates and confidence/status values come from the Fleetguard research enrichment. Review-required values remain review-required. In particular, brake-lining HSN treatment requires confirmation of non-asbestos composition, and some drain valves and filter kits have unresolved tariff classification.
- OEM references are retained only where the source research attributes them to a maker. Other numbers remain cross-references and are not promoted to OEM references.

## Fitment and image identity

Application notes are captured from the supplied Fleetguard 2021/22 catalogue. Vehicle tags are deliberately limited to explicit, narrow applications; other application statements remain in the application notes and must not be generalized to additional model/engine variants. The 5005043 kit source conflict is preserved, not silently resolved.

AI-generated images are explicitly labelled illustrative, not official Fleetguard photography. Physical construction, media, end caps, fittings, drain-valve configuration, dimensions and kit contents still require sample-level confirmation.

## Remaining release gates

Run Static Catalogue validation, Final Regression Matrix, Catalogue PR Release Gate and Cloudflare Pages against the rebased head. Keep this PR in draft until those checks pass and the remaining source-price, exact fitment, HSN and image identity reviews are resolved.