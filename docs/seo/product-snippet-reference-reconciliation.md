# Product Snippet and Reference Reconciliation Worklist

**Source:** Six-month Search Console workbook, current catalogue-index.json and generated English product pages.
**Status:** Review queue. Product page metadata and structured data must be generated from reconciled catalogue data; do not hand-edit generated HTML.

## 1. Exact-reference products with visible search demand

| Reference | Current product record | Current identity | Required SEO/product checks |
|---|---|---|---|
| FF5551 | SVKS000689 — `fuel-filter-2515-to-4018-bs-6-isbe-bs-iv-filter` | Fleetguard fuel filter; catalogue `part_number=FF5551`; recorded vehicle Tata LPT. | Verify manufacturer source, supported engine/variant, title/snippet, gallery, INR price/availability and Product JSON-LD. |
| LF9028 | SVKS000347 — `lf0902800-lf9028` | Fleetguard `part_number=LF9028`; `manufacturer_part_number=252718130145`; recorded vehicle Tata LPT. Description says it is cross-referenced to Tata Genuine Parts 252718130145. | Confirm source evidence and semantic field: 252718130145 may be an OE/Tata cross-reference rather than Fleetguard MPN. Align visible product data and Product schema only after confirmation. |
| 885425092829 | SVKS000180 — `885425092829-set-of-3-cp-pr-crb-190-dia` | Tata Genuine Parts, 3-piece CP + PR + CRB, 190 Dia. | Keep MPN/reference exact, preserve diameter in title where possible, verify package contents and Ace application from supplier catalogue. |
| 885425102829 | SVKS000181 — `885425102829-kit-clpr-plate-tata-ace-wbrg` | Tata Genuine Parts, 170 mm clutch cover/disc set with bearing and bush; Tata Ace/Magic label. | Verify the product kit's exact package contents and variant application; generated title/snippet truncation regression added. |
| 554629100109 | SVKS000145 — `554629100109-concentric-slave-cylinder-assy-bs6` | Tata Genuine Parts Concentric Slave Cylinder Assy. BS6; exact catalogue `part_number=554629100109`; vehicle list is empty. | Verify dimensions/application evidence, image and structured data parity. |
| 300003086 / 885444202516 | SVKS001020 — `wabco-300003086-ddu-repair-kit` | WABCO DDU Repair Kit; catalogue part number 300003086 and manufacturer reference 885444202516. | Keep both identifiers in correct fields; exact reference page and compatibility claims require WABCO source evidence. |
| 278618999994 | SVKS000459 — `278618999994-oil-filter-element-spinon-bs4` | Tata Genuine Parts Oil Filter Element Spinon BS4; Tata Ace recorded application. | Verify title/snippet, product gallery, price/availability and Product JSON-LD. |
| 886720000004 | SVKS000189 — `886720000004-water-pump-2518-e3-mod-high-flow` | Tata Genuine Parts Water Pump 2518 E3 Mod High Flow; recorded application Tata 2518 E-III. | Keep destination as product page; no dedicated indexable Tata 2518 vehicle page is established by this record alone. Confirm exact engine/pump assembly before claiming wider fitment. |
| TMGOEOCI14P05C | SVKS000469 — `tmgoeoci14p05c-tmgo-diesel-engine-oil-ci4-15w40-15l` | Tata Genuine Parts TMGO Diesel Engine Oil CI4 15W40 15L. | Verify pack/grade/price/availability and avoid duplicate oil-grade variants. |
| 4PK 986 SPV | Existing `4pk-986spv-v-belt-mahindra-bolero` product | V-ribbed belt candidate for Mahindra Bolero. | Confirm exact product record and variant before changing metadata or fitment. |

The workbook's Queries and Pages tables are separate capped tables. These product/page checks establish that the part reference exists in the catalogue; they do not establish exclusive query-to-URL attribution or prove why a page received/no longer receives a click.

## 2. Texspin TXL 3 grease record reconciliation

Current active Texspin catalogue records include:

| ID | Part reference | Name | Recorded application | Slug |
|---|---|---|---|---|
| SVKS000554 | TXL 3 - 2SG + 2KG | Superior Grease | Universal | txl-3-2sg-2kg-txl-3-2sg-2kg |
| SVKS000555 | TXL 3 - 3SG + 3KG | Superior Grease | Universal | txl-3-3sg-3kg-txl-3-3sg-3kg |
| SVKS000556 | TXL 3 - 5SG + 5KG | Superior Grease | Universal | txl-3-5sg-5kg-txl-3-5sg-5kg |
| SVKS000557 | TXL 3 - 7SG + 7KG | Superior Grease | Universal | txl-3-7sg-7kg-txl-3-7sg-7kg |
| SVKS000769 | TXL 3 - 10SG + 10KG | Premium Grease 10KG TXL1-10LP | Ashok Leyland 2516 | premium-grease-10kg-txl1-10lp |
| SVKS000770 | TXL 3 - 5SG + 5KG | Premium Grease 5KG Texspin | Ashok Leyland 2516 | premium-grease-5kg-texspin |
| SVKS000840 | TXL 3 - 1SG + 1KG | Superior Grease | Ashok Leyland 2516 | texspin-txl-3-1sg-1-kg-superior-grease |

### Issues
- SVKS000556 and SVKS000770 share the exact same part reference TXL 3 - 5SG + 5KG but have different product names, descriptive quality and fitment labels (Universal vs Ashok Leyland 2516).
- SVKS000769 carries reference TXL 3 - 10SG + 10KG but the product name says TXL1-10LP; verify whether the reference/name mismatch is valid.
- SVKS000840 is a 1 kg variant; do not mix its price, fitment or package contents with larger pack sizes.
- The GSC query examples include Tex-Lube-style titles with impressions and no clicks, but the exact mapping to these catalogue SKUs is not proven by the separate Query and Pages tabs.

### Required supplier/manufacturer evidence
- [ ] Obtain current Texspin source catalogue/technical sheet identifying the TXL 3 family, pack variants and product naming.
- [ ] Confirm whether SVKS000556 and SVKS000770 are duplicates or distinct commercial/application records.
- [ ] Verify whether SVKS000769 name and reference are consistent.
- [ ] Confirm whether the term “Tex-Lube” is an approved/accurate product family name for these exact references.
- [ ] Confirm pack size, grade/specification and price for each SKU before public price claims.
- [ ] Retain separate URLs for genuinely distinct pack variants; if records are duplicates, resolve catalogue identity and URL/canonical/redirect policy through a separate reviewed change.

## 3. General product snippet acceptance

- [ ] Product title preserves brand, meaningful product name and public-approved reference within the site's title limit without ending mid-phrase.
- [ ] Meta description is complete, within the generator's 70–158 character contract, and does not mislabel OEM reference as manufacturer part number.
- [ ] H1, embedded product data, Product JSON-LD, search index and catalogue master agree.
- [ ] Price and availability match the customer-visible state; unpriced/quote-only products do not get fabricated Offer prices or stock.
- [ ] Images and gallery assets load and are identical to the catalogue's curated set.
- [ ] Vehicle applications are evidence-backed and precise to variant/position where necessary.
- [ ] No public flyer/PDF/social graphic exposes restricted part numbers unless format-specific disclosure is approved.

## 4. Regression already added to PR #291

- Product title truncation avoids dangling conjunctions and incomplete parentheses.
- Diameter/size suffixes such as “190 Dia” are preserved where possible.
- The 885425102829 meta-description fixture protects the full product identity and reference.
- Full structured data and catalogue parity tests remain part of the full Catalogue PR Release Gate.


## 5. SVKS000142 — washer title, dimensions and legacy URL correction

The SKU's canonical catalogue name and dimension manifest identify a **50 mm bell-crank washer with 6 mm thickness**, but its prior public slug used `45-mm`. The product record has no manufacturer part number or chassis-specific OE cross-reference, and its canonical vehicle list is empty; do not assert Tata Signa or another vehicle-specific fitment from the old static page.

Staged correction in PR #291:
- [x] Add a canonical slug override to `50-mm-bell-crank-washer-6mm-thickness`.
- [x] Correct the SKU-audit description to retain the 50 mm size and 6 mm thickness, remove empty dimension placeholders, and state fitment verification requirements.
- [x] Keep vehicle applications empty and retain the explicit no-vehicle-specific-fitment qualification.
- [x] Add direct 301 rules for the former root, English, Hindi and Bengali routes (clean and `.html` forms).
- [x] Add a full release-gate redirect contract for catalogue regeneration, dimensions, localized PDP files and redirect-chain prevention.
- [x] Add a lightweight Draft Validation source contract for the slug override, dimensions, fitment guardrail and all eight redirect paths.

**Release verification still required:** the full Catalogue PR Release Gate is intentionally skipped while PR #291 is Draft. Once the PR is marked ready, its generated catalogue must prove the three localized `50-mm-bell-crank-washer-6mm-thickness.html` pages exist, contain the corrected product data, and pass the legacy redirect contract. Do not treat the source correction as production-published before that gate and deployment.


## 6. Production SEO metadata audit — 13 December 2026

**Scope:** Eight exact-reference product pages and two additional commercial product pages were fetched from production on 13 December. The pages returned HTTP 200, declared index/follow, self-canonicalized and exposed Product plus BreadcrumbList JSON-LD with four image URLs in the sampled records. This is a targeted sample, not a complete catalogue crawl or a Google rich-result validation.

### Confirmed metadata defects

| Reference | Production defect observed | PR #291 correction staged |
|---|---|---|
| 885425092829 | Title ends in a partial parenthetical component list: `Set of 3 (CP + PR +`. | Product-title truncation guard keeps the recorded 190 Dia terminal qualifier and removes incomplete parentheses. |
| 885425102829 | Title ends with a dangling ampersand; meta description ends `Bearing and (Part No. ...)`. | Title truncation guard plus meta-description finalizer; regression now checks case-insensitively for the exact broken phrase and a dangling connector before the part-number label. |
| 554629100109 | Title truncates after “Concentric Slave”, omitting “Cylinder”. | Title-budget adjustment and rendered output assertion require “Concentric Slave Cylinder”. |
| 278618999994 | Title omits the distinguishing “Spinon BS4” variant. | Terminal variant handling and rendered output assertion require “Spinon BS4”. |
| 886720000004 | Title omits the distinguishing “High Flow” variant. | Terminal variant handling and rendered output assertion require “High Flow”. |

The product-name generator change preserves the recorded brand and public catalogue reference while leaving more of the product identity in the 70-character title budget. No product name, MPN, vehicle fitment, price or availability was edited by this SEO-only correction.

### Structured-data parity sample

For the eight exact-reference records (FF5551, LF9028, 885425092829, 885425102829, 554629100109, WABCO DDU repair kit, 278618999994 and 886720000004), the live Product JSON-LD exposed the expected catalogue SKU, brand, recorded MPN field and INR offer price. Four image URLs were present per sampled product. The offer did not expose an explicit `availability` value in this sample; do not infer stock from the existence of an Offer or price.

**Unresolved identity review:** LF9028 remains a data-governance question: the product title identifies Fleetguard LF0902800 (LF9028), while `mpn` is currently 252718130145. The worklist already flags that value as a possible Tata OE cross-reference rather than a Fleetguard manufacturer part number. Do not change the field without the manufacturer's cross-reference evidence.

### Regression and rendered-output gate

- [x] Add the three terminal-variant title cases to `scripts/audit/test_product_title.py`.
- [x] Make the 885425102829 snippet assertion case-insensitive so it catches the actual lowercase production defect.
- [x] Add `scripts/audit/test_priority_product_page_seo_output.py` to compare generated title, description, social metadata, canonical, Product JSON-LD brand, MPN and SKU for the five corrected pages.
- [x] Wire that rendered-output check into the draft SEO category preview build and stage the five product HTML files only after generation and validation.
- [ ] Complete the current draft preview build, inspect its generated HTML and confirm all five corrections in the deployed PR preview. The production pages remain unchanged until the consolidated PR is released.
- [ ] Run the full Catalogue PR Release Gate after the PR is legitimately marked ready for review; do not treat this lightweight preview contract as a substitute for the full release gate.
## 7. Branded part number versus OEM/reference number — 13 December 2026

A schema/snippet audit found that the product SEO helper and JSON-LD generator preferred `manufacturer_part_number` over `part_number`. That is incorrect for records where the displayed brand part number is the manufacturer's product code and the other field is an OEM/vehicle reference. Two checked examples show the page's visible field semantics:

| Product | Branded Part Number | OEM / Manufacturer Reference | Previous `Product.mpn` | Correct `Product.mpn` |
|---|---|---|---|---|
| Fleetguard LF9028 (`SVKS000347`) | `LF9028` | `252718130145` (Tata reference) | `252718130145` | `LF9028` |
| WABCO DDU Repair Kit (`SVKS001020`) | `300003086` | `885444202516` | `885444202516` | `300003086` |

**Implementation in PR #291:** `product_part_number()` and the Product JSON-LD generator now select `part_number`/`partNumber` first, falling back to `manufacturer_part_number` only when the branded part number is absent. The schema auditor and SEO contract use the same order. Existing `manufacturer_part_number(s)`, `oem_numbers`, `alternate_part_numbers` and `cross_references` values are retained for exact-reference search and visible reference display. No product reference value was deleted or bulk-relabelled.

**Regression:** the product-snippet helper tests assert LF9028/WABCO product numbers take precedence over OEM references; the rendered-page output test checks `Product.mpn` and separately verifies that `252718130145` and `885444202516` remain visible in their OEM/reference rows.

**Data-quality scope:** 141 of 2,083 catalogue records (across 18 brands) have a non-empty `manufacturer_part_number` that differs from `part_number`. This is a review queue, not proof that all 141 records have the same field semantics. Do not bulk-convert them. Each supplier/brand family must be reconciled against its own source catalogue before changing source fields or field labels.

**Release gate:** generated LF9028 and WABCO pages are included in the PR preview's rendered SEO test and generated-file staging list. The full Catalogue PR Release Gate remains required before the consolidated release.


## 8. Evidence review — LF9028 and Texspin TXL 3 grease — 16 December 2026

### LF0902800 / LF9028 — cross-reference classification resolved

**Catalogue record:** SVKS000347 — Fleetguard `LF0902800 (LF9028)`.

The source review supports the field meanings already rendered by the PDP:

- `part_number=LF9028` is the Fleetguard branded part number.
- `252718130145` is a Tata/Tata Hispano OE reference associated with Fleetguard LF9028, not the Fleetguard branded MPN.
- The English PDP visibly renders the separate rows **Part Number: LF9028** and **OEM / Manufacturer Reference: 252718130145**. Product JSON-LD has `mpn=LF9028` and includes the reference separately as an identifier.
- The production page already uses this separation; no product value or generated HTML correction is required.

**External corroboration:**

1. Fleetguard's official product page identifies LF9028 as a lube filter: [Fleetguard LF9028](https://www.fleetguard.com/product/LF9028).
2. Bosch's 2023 Commercial Vehicle Filters catalogue lists Tata filter OE candidates including `252718130145` and the corresponding competitive reference `FLG-LF9028` in its Tata application chart: [Bosch Commercial Vehicle Filters 2023 PDF](https://www.boschaftermarket.com/xrm/media/images/country_specific/in/services_and_support_1/downloads_10/pdf_5/cv_filter_catalogue.pdf#page=61).
3. A public procurement technical specification lists `TATA HISPANO 252718130145` and `FLEETGUARD LF9028` as alternative/equivalent oil-filter references in the same lot. This is evidence of a procurement equivalence pair, not a universal fitment statement: [EMT oil-filter procurement specification](https://contrataciondelestado.es/wps/wcm/connect/PLACE_es/Site/area/docAccCmpnt?DocumentIdParam=ede18ac5-e747-4805-9bc9-b42959161379&cmpntname=GetDocumentsById&source=library&srv=cmpnt).

**Action:** retain the current product field values. Do not move `252718130145` into the branded `part_number` or Product.mpn. The reference already appears under the separate OEM / Manufacturer Reference label.

**Regression added:** the priority PDP rendered-output contract now checks both the visible reference value and its exact separate label for LF9028, in addition to ensuring Product.mpn and metadata continue to use LF9028.

### Texspin TXL 3 grease — pack/name/reference conflicts remain open

The August 2025 Texspin/Narayan Motors catalogue separates two product families:

| Family in source catalogue | Part reference | Source description |
|---|---|---|
| Premium Grease 100000 Kms | TXL1-10IP+ | Premium Grease 10 kg |
| Premium Grease 100000 Kms | TXL1-5IP+ | Premium Grease 5 kg |
| Superior Grease 75000 Kms | TXL3-10SG+ | Superior Grease 10 kg |
| Superior Grease 75000 Kms | TXL3-5SG+ | Superior Grease 5 kg |
| Superior Grease 75000 Kms | TXL3-1SG+ | Superior Grease 1 kg |

Source: [Texspin/Narayan Motors catalogue, Aug-25 PDF](https://img1.wsimg.com/blobby/go/d9b2b195-f65e-4aae-848f-9899d2a5231e/Texspin.pdf#page=2), sections "Premium Grease 100000 Kms" and "Superior Grease - 75000 Kms". The document is dated Aug-25 and is historical; its MRP values must not replace current Souviks prices.

Current Souviks records expose a clear identity conflict:

| SKU | Current Souviks part reference | Current product name | Supplier invoice source name | Conflict requiring review |
|---|---|---|---|---|
| SVKS000556 | TXL 3 - 5SG + 5KG | Superior Grease | Texspin - TXL 3 - 5SG + 5 KG Superior Grease | Aligns with the TXL3 Superior entry in the Aug-25 catalogue. |
| SVKS000770 | TXL 3 - 5SG + 5KG | Premium Grease 5KG Texspin | Premium Grease 5KG Texspin | Same part reference as SVKS000556 but a different product name/description, HSN source name and commercial record. The Aug-25 catalogue associates TXL3-5SG+ with Superior Grease, not Premium Grease. |
| SVKS000769 | TXL 3 - 10SG + 10KG | Premium Grease 10KG TXL1-10LP | Premium Grease 10KG TXL1-10LP | The Souviks part reference points to TXL3 Superior 10 kg, while the name points to TXL1 Premium; the Aug-25 sheet lists TXL1-10IP+ for Premium, not TXL1-10LP. |

The supplier invoice match/source-name metadata for SVKS000769 and SVKS000770 supports the stored **names**, while the part-reference values point to TXL3. The dated manufacturer/distributor sheet supports the TXL3 family naming but may not reflect a newer pack/reference revision. These sources therefore disagree; neither should be silently preferred for a destructive product correction.

**No product fields were changed.** Do not merge SVKS000556 and SVKS000770, change the 10 kg/5 kg names or part numbers, rewrite vehicle applications, or copy historical PDF prices into the catalogue until the supplier confirms the exact physical pack labels and current part references.

**Required evidence to close:**
- A current Texspin product/price sheet or written confirmation for TXL1-10LP versus TXL1-10IP+ and the TXL3 5 kg/10 kg codes.
- Supplier invoice and clear photos of the actual 5 kg and 10 kg pack labels mapped to SVKS000556, SVKS000770 and SVKS000769.
- Confirmation whether SVKS000556 and SVKS000770 are duplicate stock lines, distinct product variants with a different code missing from the catalogue, or an ERP import mapping error.
- Confirmation of the Ashok Leyland 2516 application for the named SKU records. The Aug-25 family table does not itself establish that fitment.

Until those records are reconciled, retain separate SKUs and current prices; mark the family/name/reference relationship for owner/supplier review rather than publishing a guessed correction.


## 9. TVS Girling 29068161 — remove broad Tata LPT fitment pending exact LPO evidence — 19 December 2026

**Catalogue SKU:** SVKS000484 — TVS Girling `29068161` Clutch Master Cylinder.

The source evidence is narrower than the prior public vehicle mapping:
- The supplier-invoice match identifies the item as a TVS Girling clutch master-cylinder assembly (6664) for Tata TML.
- The TVS part-number index recorded in the catalogue identifies a TML LPO-series assembly, but does not specify the chassis/model variant or clutch actuation configuration.
- The catalogue previously mapped the item to the generic `Tata LPT` vehicle label. The generated English, Hindi and Bengali PDPs repeated that label, and the Tata LPT vehicle page included the product card. That was broader than the available evidence supports.

**Correction staged in PR #291:**
- [x] Add a persistent empty vehicle-compatibility override for `SVKS000484` so it is not treated as a confirmed Tata LPT fitment.
- [x] Replace the public description with a source-bounded TML LPO-series description that asks buyers to confirm the exact chassis/model and clutch actuation configuration.
- [x] Add an idempotent catalogue-description correction step and a dedicated regression guard for source data, Product projections, all three localized PDPs and the Tata LPT entity page.
- [ ] Rebuild the PR preview and verify the regression guard passes on generated HTML. The latest Actions approval state must be checked; no pass is claimed until the workflow executes.

The part number, brand, product URL, price, category and brake/clutch hydraulic-system applications remain unchanged. The SKU remains available on its own product page; it is simply no longer promoted as a confirmed Tata LPT fitment. Re-add a specific vehicle association only when the exact LPO chassis/model or clutch actuation configuration is supplier-verified.


## 10. TVS Girling 29068117 — reconcile duplicate records and correct fitment — 19 December 2026

Two active catalogue records use the same TVS Girling part number `29068117` and the same recorded reference `278229100111`:

| SKU | Catalogue name | Selling price | Existing application |
|---|---|---:|---|
| SVKS000119 | CMC Assy 29066705 - TML 2515/3515 | ₹1,249.00 | Tata 2515 / Tata 3515 |
| SVKS000482 | Clutch Master Cylinder | ₹1,334.75 | Tata LPT |

The supplier reference listing identifies TVS Girling `29068117` as a CMC assembly for `2515/3515` (Ashvin Auto Parts, TVS Girling part-number list: https://ashvinautoparts.com/tvs-girling/). The existing source record for SVKS000119 also cites a Brakes India list with the same exact code and 2515/3515 application. The broad Tata LPT tag on SVKS000482 was not an acceptable substitute for those specific chassis models.

**Correction staged in PR #291:**
- [x] Add a persistent override mapping SVKS000482 to Tata 2515 and Tata 3515.
- [x] Replace its public description with a bounded 2515/3515 application statement and require confirmation of bore, port configuration and clutch actuation arrangement.
- [x] Extend the localized regression guard to confirm the 29068117 PDPs show Tata 2515 / Tata 3515 and the Tata LPT page no longer lists SVKS000482.
- [ ] Do not merge SVKS000119 and SVKS000482 or remove either URL yet. Although the part number and recorded reference match, their active catalogue selling prices differ (₹1,249.00 vs ₹1,334.75) and their separate inventory/stock-record identity has not been reconciled. Resolve pricing and product-master identity before consolidating their public URLs or catalogue records.

The part number and reference fields have not been rewritten. This correction addresses vehicle-fitment accuracy; it does not establish that the two internal stock records should be merged.
