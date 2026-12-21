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
- Six service-kit records use the existing Filters → Filter Repair Kit taxonomy; five universal-joint crosses use the existing Suspension & Steering → Cross Joint taxonomy. No parallel taxonomy branch is introduced.
- The product addition manifest is imported by the current `scripts/catalogue/apply_fleetguard_additions.py` workflow, alongside the original 147-record import.

## Catalogue projections

The importer rebuilds the product ID arrays and counts for affected categories from the active catalogue, and refreshes Fleetguard brand membership, counts, categories, subcategories and vehicle list. Existing featured-product flags are preserved; affected category brand and vehicle facets are refreshed.

## Pricing, stock, GST and HSN

- Availability is set to `In Stock`, following Souviks' instruction.
- No base MRP source was available for these 65 part numbers. MRP and selling price remain blank; the 20% uplift and 5% discount cannot be computed without a base MRP. These items therefore use Request a Part instead of a placeholder price.
- The 5% discount field is retained to match the current Fleetguard importer validation.
- GST is 18% (9% CGST + 9% SGST / 18% IGST) and is accountant-approved for all 212 in-scope Fleetguard SKUs, based on Souviks' confirmation received on 21 December 2026. The build emits a separate dated approval addendum; this approval covers the GST rate only, not HSN classification or missing source prices.
- The 15 formerly blank existing HSN records now have owner-supplied mappings: 14 brake-lining SKUs to `87083000` and the Water-in-Fuel Indicator to `90328990`; these are recorded as classified/high. The four new drain valves have the supplied `84213920` candidate populated but remain `review_required`: the current tariff description for that code is 'Air purifiers or cleaners', which does not obviously describe a standalone diesel-filter drain valve. Do not treat those four HSN values as final until the accountant confirms their applicability.
- OEM references are retained only where the source research attributes them to a maker. Other numbers remain cross-references and are not promoted to OEM references.

## Fitment and image identity

Application notes are captured from the supplied Fleetguard 2021/22 catalogue. Vehicle tags are deliberately limited to explicit, narrow applications; other application statements remain in application notes and must not be generalized to additional model/engine variants. The 5005043 kit source conflict is preserved, not silently resolved.

AI-generated images are explicitly labelled illustrative, not official Fleetguard photography. Physical construction, media, end caps, fittings, drain-valve configuration, dimensions and kit contents still require sample-level confirmation.

## Validation findings and remaining release gates

- The current importer successfully inserts 65 records, reconciles 147 existing records, applies the 19-SKU HSN mapping overlay, and emits a separate 212-SKU accountant-approved GST addendum.
- The full Catalogue PR Release Gate then failed in `test_hsn_verification_worklist.py` because its test incorrectly required every unresolved SKU to have an HSN candidate, even if the source says no code can be established. The test is being corrected to allow a blank candidate only when HSN status is `review_required` and a source-backed review note exists.
- Static Catalogue validation, remaining regression contracts, browser regression, and release-gate completion must pass after that fix.
- Keep this PR unmerged until all checks pass and the remaining source-price, exact fitment, four drain-valve HSN and image-identity reviews are resolved.


## Taxonomy label normalization

The Filters subcategory `fuel-water-separator` now uses the established public label `Fuel-Water Separator` in `categories.json`. The 13 new records assigned to this subcategory use the same canonical label. This resolves the existing product-page/category-master mismatch without relaxing the critical-build audit.