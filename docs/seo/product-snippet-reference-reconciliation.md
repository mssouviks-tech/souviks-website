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
