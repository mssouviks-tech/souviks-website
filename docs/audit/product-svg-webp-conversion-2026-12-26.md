# Product gallery SVG-to-WebP conversion

**Date:** 26 December 2026  
**Pull request:** #312  
**Scope:** Reviewed product image galleries represented in `catalogue-sku-audit-overrides-2026-12-05.json`.

## Conversion result

- 72 product image folders processed.
- 282 SVG gallery source files rasterized to lossless WebP.
- 286 sequential WebP gallery views are now available across the 72 folders, including existing WebP views retained from the mixed galleries.
- Two pixel-identical gallery views were removed during deduplication.
- Original SVG files were retained as source assets; public catalogue gallery references now point to WebP files only.
- The reviewed SKU manifest was updated with sequential `1.webp` through `N.webp` gallery references and aligned primary-image metadata.

## Conversion validation

The conversion job decoded and verified every output with Pillow, confirmed the WebP format and dimensions, and completed `git diff --check`. The generated files and manifest changes were committed to PR #312.

The full catalogue test for manifest-to-catalogue parity and image-folder validation is intentionally run after the standard catalogue builder applies the manifest and rebuilds `catalogue-index.json`. It remains a required release-gate check before merge.
