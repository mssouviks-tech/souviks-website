# Fleetguard Tata / Ashok Leyland / Eicher catalogue reconciliation — 10 December 2026

## Scope
- Source: supplied `fleetguard.pdf` (48 pages).
- Included manufacturer sections: Tata HCV (printed pages 2–10), Ashok Leyland (11–17), Tata LCV (18–20), Eicher (21–23).
- Excluded: DEF products, filter housings / air-cleaner housings, centre bearings, AIS parts, and products exclusively assigned to other manufacturers.
- Shared Fleetguard P/Ns are represented once where identity is confirmed; make-specific OEM references remain separately attributed.

## OEM rules
- Tata: 12-digit numeric reference.
- Ashok Leyland: alphanumeric reference.
- Eicher: 8–9-character reference.
- These are validation heuristics, not permission to rewrite source data. Preserve the exact printed reference and flag conflicts.
- Fleetguard P/N and vehicle-manufacturer OEM reference are stored separately.

## Initial repository reconciliation
- Existing Fleetguard listings checked: 31.
- Source-listed OEM references added through the build-time overlay: 29 existing product records.
- Exact references and printed page pointers are in `fleetguard-tata-leyland-eicher-oem-reconciliation-2026-12-10.csv`.
- Potential duplicate: repository SKUs SVKS000283 (FF0554400) and SVKS000290 (FF5544) both point to Fleetguard catalogue P/N FF5544. Both are flagged for identity/variant deduplication.
- SVKS000686 / FA00167 is listed in Tata and Ashok Leyland sections. The existing Eicher application is not confirmed by those source entries.
- FS1003 appears in Tata and Eicher sections, but the Eicher-page reference is F7B02900. That reference is not being attributed to Eicher until maker ownership is verified.
- No price, stock, GST, HSN or activation fields are modified by this overlay.


- The printed cross-reference `5403508` beside FF5551 is retained as an unassigned catalogue cross-reference, not loaded as a Tata OEM: it is not a 12-digit Tata reference.

## Additional product-family exclusions — 11 December 2026

The user requested removal of these product families from the new-product candidate/image work queue:
- Air Pre-Cleaner Assembly — 17 catalogue entries.
- Cooling System Cleaner — 8 catalogue entries.
- Fleetguard Engine Coolant Concentrate — 7 catalogue entries.
- RTV Gasket Maker — 5 catalogue entries. The request said “RTC”; the source catalogue wording is “RTV”.

Total excluded: 37 of the 269 initial candidate entries. The image work register now contains 232 candidates. The two separately named Fleetguard Engine Coolant Premix entries remain included because the instruction specified Concentrate. Existing assigned SKU numbers are retained; gaps are not renumbered. Excluded source rows are preserved in `fleetguard-excluded-products-2026-12-11.csv`.

## Remaining work before merge
1. Extract all eligible Tata, Ashok Leyland and Eicher rows from the source PDF, excluding the requested product families.
2. Deduplicate common Fleetguard P/Ns and retain all verified maker-specific OEM references.
3. Research model/engine/application fitment using Fleetguard equipment search and manufacturer/trusted catalogue evidence.
4. Classify HSN per actual article form and construction; existing low-confidence HSN values are not treated as approved.
5. Retrieve current official Fleetguard product images and create the requested gallery views only from verified source photography.
6. Run catalogue build, OEM-format audit, duplicate checks, vehicle projection and full release validation.

## Image status
No product image was replaced in this tranche. Fleetguard India's online catalogue is a dynamic search application; indexed pages do not expose a stable downloadable image for every part number. PDF crops, reseller photos and generated illustrations are not represented as current official Fleetguard photography.

## Validation status
- The OEM overlay contains 29 existing Fleetguard product records and four scoped metadata/application updates.
- The reconciliation ledger contains 34 maker-attributed OEM rows. Tata, Ashok Leyland and Eicher reference-format checks pass; no duplicate SKU/maker/reference rows were found.
- The inserted Fleetguard product-update block passed a Python syntax check.
- No GitHub Actions workflow has run for this branch. The full catalogue build, product/category/search projection, static validator and release gates have not been executed.
- This remains a draft tranche, not a completed catalogue import or merge-ready release.

## Follow-up source reconciliation — 10 December 2026

- Added Eicher reference **ID301958** for Fleetguard **FF5479** (`SVKS000687`), printed page 22.
- Added Eicher reference **ID334686** for Fleetguard **LF9028** (`SVKS000347`), printed page 23. The existing Eicher reference for **FF5540** (`ID328305`) is retained.
- Corrected `SVKS000686` / **FA00167** from Filters → Filter Element to **Suspension & Steering → Cross Joint**. The source describes a 154.90 × 49.20 mm Spicer-transmission UJ cross, with Tata reference `886741000046` and Ashok Leyland reference `P4501251`.
- Updated its HSN to provisional candidate **84839000** (parts of heading 8483), low confidence / review required, because the source describes a UJ cross component. If the imported article is a complete universal-joint coupling, **84836090** may instead apply. Supplier invoice reference `87089900` remains a conflicting source and is not treated as approval.
- Added source-page application notes for the Eicher mappings. No exact chassis-level Eicher fitment has been inferred where the catalogue only names a product family / engine series.
- No new SKU IDs were allocated. The repository catalogue contains 2,083 records and the highest assigned SKU ID is `SVKS002758`; this tranche only reconciles existing records.
- Official current product photography remains pending. No PDF crop, reseller photo or generated render has been represented as an official Fleetguard photograph.
