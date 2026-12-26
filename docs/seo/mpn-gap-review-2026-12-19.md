# Manufacturer part-number gap review — 19 December 2026

## Current result

The last completed generated catalogue build contains **2,068 active products with 159 still missing both part_number and manufacturer_part_number**; that build includes the first six of the 15 standard-hex recoveries. The current evidence manifest now has **21 records**: one UnoMinda recovery, two TVS third-arm bolts, three bolt-and-nut wheel kits and 15 standard TVS Girling hex-bolt matches selected under the owner's **8.8 → 10.9 → 12.9** grade priority. Nine of those standard-hex records were added after the last successful generated build. The current PR head's catalogue generation and readiness tests are running; the expected post-build result is **1,918 / 2,068 identified and 150 remaining gaps**, subject to CI confirmation. All 15 MPNs remain suppressed from visible Part Number rows, titles and meta descriptions.

## First verified recovery

| SKU | Product | Manufacturer part number | Variant confirmation |
|---|---|---|---|
| SVKS000558 | UnoMinda Tail Lamp Signa 24V | TL-67027AML | RH, 24V |

Uno Minda's catalogue page and brochure identify TL-67027AML as a Tail Light for Tata Signa. The manufacturer image marks the rear housing **RH - 24VOLT**. The counterpart TL-67028AML is separately listed for Tata Signa, but the manufacturer image marks it **LH - 24VOLT**. The Souviks four-view gallery matches the TL-67027AML lens layout, not the mirrored counterpart.

Manufacturer sources:
- https://unomindakart.com/product/uno-minda-tl-67027aml-tail-light-for-tata-signa
- https://unomindakart.com//brochure/uno-minda-tl-67027aml-tail-light-for-tata-signa#page=1
- https://unomindakart.com/product/uno-minda-tl-67028aml-tail-light-for-tata-signa
- https://unomindakart.com//brochure/uno-minda-tl-67028aml-tail-light-for-tata-signa#page=1

Only the separate `manufacturer_part_number` field is populated. The brand part-number fields `part_number` and `partNumber` remain blank, and `suppress_public_part_number` keeps the code out of the visible Part Number row, title and meta description. Product JSON-LD may carry the manufacturer-assigned code in `Product.mpn` for matching; this is not a general approval to reveal part numbers in marketing flyers or public catalogue copy.

The recovery is stored in `assets/data/product-mpn-evidence-2026-12-19.json`. The catalogue build validates the source host, brand, SKU, product identity, RH/24V variant and no-conflict rule before applying it.

## Expected remaining gap distribution after the pending catalogue rebuild


**State distinction:** the 150-product table below is the target after the nine newly added manifest entries are applied by the current build. The last completed generated index still reports 159 missing; use the CI-generated projection before treating 150 as the final applied result.

### By brand

| Brand | Products missing MPN |
|---|---:|
| TVS Girling | 66 |
| Harish | 30 |
| Rider | 29 |
| HP | 7 |
| Bapi | 4 |
| Nirmal | 3 |
| Phoenix | 2 |
| CI | 2 |
| Comet | 1 |
| GS | 1 |
| BGL | 1 |
| JMP | 1 |
| Everest | 1 |
| AutoPly | 1 |
| Gulf | 1 |
| **Total** | **150** |

### By category

| Category | Products missing MPN |
|---|---:|
| Fasteners & Hardware | 67 |
| Air System | 49 |
| Suspension & Steering | 11 |
| Electricals | 8 |
| Lubricants | 8 |
| Clutch Parts | 3 |
| Rubber Parts | 2 |
| Cooling System | 1 |
| Brakes | 1 |
| **Total** | **150** |

## Supplier-invoice and HSN provenance

| Supplier-invoice match status | HSN stock-reference status | Products remaining |
|---|---|---:|
| matched | unique_consistent | 134 |
| not recorded | unique_consistent | 4 |
| matched | not_in_source | 1 |
| not recorded | not_in_source | 28 |
| **Total** | | **167** |

These are provenance indicators, not manufacturer part numbers. The original 168-item cohort had 136 supplier-invoice matched records and 139 unique-consistent HSN stock references. The UnoMinda recovery and TVS SKU SVKS000069 were in the matched/unique-consistent intersection. TVS SKU SVKS000067 had no supplier-invoice match and was not present in the HSN stock-reference source. The figures above reflect all three recoveries. Invoice product descriptions remain provenance only, not manufacturer-number evidence.

## Remaining resolution method

For each remaining SKU, require a manufacturer catalogue/product master, a supplier document that explicitly names the manufacturer-assigned number, or a legible product/carton label. Record the evidence URL/document, date, exact variant and reviewer before changing catalogue data. Keep internal SKUs, HSNs, GTINs, OEM references and cross-references separate. Generic nuts, bolts, washers and fittings without an assigned code remain blank.

The generated Merchant-readiness report carries the SKU-level queue. The remaining no-identifier records are data-quality follow-ups, not price/schema parity errors. The last completed build contains 159; this is expected to fall to 150 when the current nine-record extension is generated and validated. PR #291 remains Draft; no production release or Merchant Center feed activation is included.


## Additional candidate review — BGL Sonalika pressure plate (held, not populated)

SKU **SVKS000429 — BGL Pressure Plate 330 Dia Sonalika 4 Lever** is a plausible source-recovery target, but it is not yet safe to assign an MPN.

The Souviks product page records 330 mm, Sonalika, four lever and tractor application, and its gallery shows the corresponding physical cover assembly. However, reference lists distinguish two variants:

- **330CS4S** — 330 dia cover assembly for Sonalika, four lever, 8 holes.
- **330CS4S12** — 330 dia cover assembly for Sonalika, four lever, 12 holes.

The 2025 market list published under a Bharat Gears Limited heading includes the 12-hole code; a September 2025 clutch price-list result and an earlier trade listing distinguish the 8-hole and 12-hole variants. These are secondary trade/price-list references, not a current BGL technical approval document. BGL's public component catalogue does not expose a matching clutch-cover part-number record.

The current Souviks product record and text description do not specify the number of mounting holes or the bolt-circle measurement. The available product images are not sufficiently unambiguous to certify the 8-hole vs 12-hole variant. Therefore **neither 330CS4S nor 330CS4S12 has been added**. Obtain a supplier invoice, BGL product label, measured mounting-hole count and bolt-circle confirmation first.

Sources reviewed:
- BGL public component catalogue: https://www.bharatgears.com/component-catalog.php
- 2025 trade-market listing for BGL clutch parts: https://cdnc.heyzine.com/files/uploaded/v3/53020f8fe494ebf19e81c193d3a984fdc8d88319.pdf#page=56
- September 2025 clutch price-list result distinguishing the variants: https://www.scribd.com/document/968088171/03-Xdil-Revised-Mrp-List-w-e-f-22-09-2025
- Souviks SKU and image gallery: https://www.souviks.co.in/en/products/pressure-plate-330-dia-sonalika-4-lever

This is a documented unresolved candidate, not a recovered MPN.


## Second evidence sweep — additional unresolved candidates (19 December 2026)

No second-pass candidate met the exact-identity and manufacturer-assignment threshold. The following checks narrowed the next source requests and prevent cross-brand or size-only matches from being promoted.

### Everest UJ cross 48 × 135 — held because supplier mapping is ambiguous

SKU **SVKS000567 — Everest UJ Cross 48 × 135** remains without an MPN. The 11 November product-import source has both `part_number` and `manufacturer_part_number` empty; its description mentions a Spicer 0490-series cross-reference, which is not an Everest manufacturer number.

The HSN/stock reconciliation contains a supplier item named **KFL - KF5122 - UJ Cross 48 x 135**, but its candidate mapping is explicitly ambiguous across four website products: SVKS000345 (KFL KF5122), SVKS000841 (KFL KF5122), SVKS000437 (Sargun 4054CP) and SVKS000567 (Everest, blank). The stock row therefore does not uniquely identify the Everest SKU and does not support transferring KF5122 or 4054CP to it.

An external manufacturer catalogue from MMW lists its own **WC 10310 / WC 10310GL** as a 48 × 135 mm UJ cross and shows RSB 490 as a cross-reference. This is evidence that several manufacturer-specific codes exist for the same nominal size; it is not evidence that WC 10310, WC 10310GL or RSB 490 belongs to the Everest-branded item. No code has been assigned. Obtain the Everest box/part label or an Everest supplier product master that explicitly links the brand, item and number.

Sources:
- Souviks product-import record: `product_import_source-2026-11-11.jsonl`, SKU SVKS000567.
- Souviks supplier stock reconciliation: `Souviks_HSN_GST_Reconciliation_2026-11-10.xlsx`, ambiguous UJ Cross 48 × 135 mappings (including candidate SKUs SVKS000345, SVKS000841, SVKS000437 and SVKS000567).
- MMW manufacturer page: https://mmwshaft.in/parts/wc-10310-10310gl.html
- MMW UJ-cross manufacturer overview: https://mmwshaft.in/manufacturer/uj-cross-manufacturer-in-india.html

### JMP Trailer Double Pin Hanger — unique Odoo product, no manufacturer code

SKU **SVKS000566** maps uniquely to Odoo product template `__export__.product_template_5599_dccb1c3c`, but the source record has no default code/manufacturer reference. The stock reconciliation carries the product title and HSN only; neither is an MPN. The current Souviks PDP says **Part Number Available on request**.

The JMP brand page lists a **J952** code for the separately named **Trailer Hanger 952 (GS Auto Mach)**, plus other JMP hanger codes for specific sizes/models. That is not the same product title or proven variant as Trailer Double Pin Hanger, so J952 is not copied across. Obtain the exact JMP label or a supplier invoice line that explicitly assigns a code to SVKS000566.

Sources:
- Souviks PDP: https://www.souviks.co.in/en/products/trailer-double-pin-hanger
- Souviks JMP range: https://www.souviks.co.in/en/brands/jmp
- Internal HSN reconciliation: Odoo template `__export__.product_template_5599_dccb1c3c`, source row for JMP - Trailer Double Pin Hanger.

### Bapi lighting range — supplier codes absent

The four Bapi products still in the gap queue are SVKS000672 (Side Indicator 2214), SVKS000673 (Side Indicator 407/709/2416), SVKS000674 (Side Indicator Glass 2214) and SVKS000675 (Side Indicator Universal). The stock reconciliation rows for the Bapi indicator assemblies carry product names and brand but blank manufacturer/default-code fields. The public Bapi range page also displays **Part No. on request** for these products; the model/application text (2214, 407, 709, 2416 or Universal) is not an assigned manufacturer number.

No identifier has been added. Obtain Bapi carton labels or a Bapi supplier catalogue/product master with the exact lens/assembly variant.

Source: https://www.souviks.co.in/en/brands/bapi

### Harish suspension parts — fitment text is not a reference

Two identifiable Harish candidates were checked: **SVKS000329 — Bell Crank Set 50 mm** and **SVKS000330 — Spring Bush Front Prima N/M**. Their Souviks PDPs show Part Number Available on request. The listed diameter/application and vehicle labels do not identify a manufacturer-assigned number or the exact physical variant. For the Prima bush, the existing product record also requires supplier/OE confirmation of the dimensions and fitment.

No code has been added. Obtain the Harish label or supplier product master; for the spring bush, include inner/outer diameter, overall length, flange and sleeve dimensions.

Sources:
- https://www.souviks.co.in/en/products/bell-crank-set-50-mm
- https://www.souviks.co.in/en/products/spring-bush-front-prima-nm

These checks do not reduce the count: **167 products remain without an explicit catalogue part identifier**. HSN, internal SKU, dimensions, vehicle names, cross-references and a similar product from another brand remain excluded from MPN assignment.


## SFL catalogue fastener reconciliation — two additional verified MPNs (19 December 2026)

The user-provided **SFL.pdf** carries the TVS logo and explicit `PART No` labels. Its printed page 15 lists two Tata third-arm bolt variants with thread size, pitch, length and part number. The corresponding Souviks TVS Girling records match the exact numeric dimensions in their product specifications and the illustrated bolt form.

| Souviks SKU | Souviks listing | SFL catalogue entry | Manufacturer part number |
|---|---|---|---|
| SVKS000067 | 16 × 1.5 × 143 bolt | Third Arm Bolt (Small), 1312 only; M16×1.5×143 | **M19560-0200** |
| SVKS000069 | 16 × 1.5 × 174 bolt | Third Arm Bolt (Big), 1312 only; M16×1.5×174 | **M19570-0200** |

The same page prints the codes beside the exact dimensions and bolt illustrations. Page 20 separately lists the Tata third-arm castle nut, M16×1.5, Grade 10, as **M91710-0200**; this corroborates the existing Souviks SKU SVKS001009, which already carries that code. Source: SFL.pdf, printed pages 15 and 20.

Source file checksum (SHA-256): `f6af4ba895402db31f748770b9a83f40a4742aa3eb6a9b6a44a4370a9bbfd55d`.

Both recovered numbers are stored only in `manufacturer_part_number`; `part_number` and `partNumber` remain blank, and `suppress_public_part_number` keeps them out of the visible PDP Part Number row, title and meta description. Product JSON-LD receives the MPN for matching. The SFL listing's 1312-only note is preserved as catalogue context; this update does not add Tata 1312 fitment to the Souviks records.

### SFL matches held pending variant/application confirmation

The PDF contains more same-size fastener entries, but the following are not unique enough to assign to generic Souviks products:

- `SVKS000007` (M10×1.5×30) and `SVKS000008` (M10×1.5×35): SFL pages 19–20 show joint-bolt assemblies with standard or Sunloc nuts and new/old A/F variants. The generic Souviks records do not identify the A/F or nut variant.
- `SVKS000044`, `SVKS000045` and `SVKS000046` (M14×1.5×50/60/75): SFL page 7 lists these as hanger bolts with two part-number series. The Souviks records do not identify the hanger application or the Tata/Ashok Leyland variant.
- `SVKS000059` (M16×1.5×100): SFL page 43 lists a 100 mm Eicher rim bolt (M44520-0400), but the Souviks item is a generic bolt without rim/vehicle identification.
- `SVKS000070` (M16×1.5×50): SFL page 6 lists a Spicer crown bolt (M42680-5964); the Souviks record does not identify the crown-head/Spicer variant.
- `SVKS000043` (M14×1.5 nut): SFL page 10 distinguishes standard and Sunloc hanger nuts. The Souviks record does not specify either locking type.
- `SVKS000058` (M16×1.5 nut): SFL page 20 lists a castle nut and separate Grade 8/Grade 10 part numbers. The Souviks SKU does not specify the castle profile or grade.
- The SFL sections reviewed do not provide manufacturer part numbers for the generic benjo, flat, mounting or spring-washer listings.

These candidates remain in the review queue rather than receiving guessed codes. The updated remaining gap is **165 products**: TVS Girling 81, Harish 30, Rider 29, HP 7, Bapi 4, Nirmal 3, Phoenix 2, CI 2, and one each for Comet, GS, BGL, JMP, Everest, AutoPly and Gulf. By category, Fasteners & Hardware is now 82; the other category counts are unchanged.


## Bolt-and-nut MPN composition — three SFL wheel kits (19 December 2026)

The three TVS Girling wheel-bolt products whose SFL catalogue references identify both component numbers now store the manufacturer MPN in the requested **bolt part number + nut part number** format. The existing assembly reference remains unchanged in `Product.part_number`.

| Souviks SKU | Existing assembly reference | Bolt component | Nut component | Composite manufacturer MPN |
|---|---|---|---|---|
| SVKS000811 | A02309020-0200 | M23090-0200 | M01510-0200 | **M23090-0200 + M01510-0200** |
| SVKS000812 | A15979020-0200 | M15970-0200 | M85900-0200 | **M15970-0200 + M85900-0200** |
| SVKS000813 | A22479020-0200 | M22470-0200 | M85900-0200 | **M22470-0200 + M85900-0200** |

Evidence:
- SFL.pdf, printed pages 11, 13 and 14: exact bolt dimensions, knurling and bolt references.
- SFL 2022 automotive price list, printed page 31: full nut part numbers `M01510-0200` and `M85900-0200`, plus assembly listings confirming the M22 bolt-and-nut combinations with M85900.
- SFL 2022 source: https://pssao.com/catlog/sfl/SFL%20AUTO%202022%2019Oct22.pdf#page=31
- The manifest records both component references, the existing assembly reference, uploaded source checksum and the specific catalogue page.

The catalogue build marks these as composite manufacturer MPNs so Product JSON-LD uses the bolt-plus-nut string as `Product.mpn`, while the existing assembly reference remains in the visible Part Number row. This is a metadata precedence rule for these reviewed composite records only; other products retain their existing part-number/MPN precedence.

### Combinations not split

- **SVKS000814 — B00941020-0200:** SFL lists this as an M10 × 1.5 × 30 old-A/F shaft-bolt-and-nut assembly. A separate standard-nut part number is not identified alongside the assembly reference.
- **SVKS000815 — B14305020-0200:** SFL lists this as an M14 × 1.5 × 50 old-A/F bolt-and-nut assembly. The reviewed source identifies the complete assembly code, not both constituent component part numbers.

Their current assembly references remain intact. No guessed bolt/nut split has been written. These three composite MPN additions do not change the audit count of products with any explicit part identifier: these records already had assembly references, and the separate 165-product no-identifier gap remains unchanged.

## SFL catalogue residual fastener sweep — 20 December 2026

The full 50-page uploaded SFL catalogue was rechecked against the active catalogue records, including the HCV, Tata LCV, passenger-car and tractor sections. The review covered printed pages 5–21, 25–30, 33–38 and 41–47. The source file checksum remains `f6af4ba895402db31f748770b9a83f40a4742aa3eb6a9b6a44a4370a9bbfd55d`.

### Reconciled live catalogue baseline on the PR branch

The generated catalogue index at the current review head contains 2,068 active products. A product is counted as missing a part identifier only when both `part_number` and `manufacturer_part_number` are blank. On that definition, **165 active products remain unresolved**:

| Brand | Products |
|---|---:|
| TVS Girling | 81 |
| Harish | 30 |
| Rider | 29 |
| HP | 7 |
| Bapi | 4 |
| Nirmal | 3 |
| Phoenix | 2 |
| CI | 2 |
| Comet, GS, BGL, JMP, Everest, AutoPly, Gulf | 1 each |
| **Total** | **165** |

The category split is Fasteners & Hardware 82, Air System 49, Suspension & Steering 11, Electricals 8, Lubricants 8, Clutch Parts 3, Rubber Parts 2, and one each in Cooling System and Brakes.

All six entries in `assets/data/product-mpn-evidence-2026-12-19.json` were checked against both `assets/data/products.json` and the generated `assets/data/catalogue-index.json`. The applied single-component records (SVKS000067, SVKS000069 and SVKS000558) and the three composite wheel-kit records (SVKS000811–SVKS000813) agree across the manifest, source records and generated index. The three composite records retain their existing assembly references in `part_number`; their MPN is stored in bolt-plus-nut order.

### Additional SFL overlaps reviewed but not assigned

The SFL pages contain similar nominal dimensions, but these Souviks records still lack enough detail to establish the exact catalogue item. They remain blank:

| Souviks SKU | Current product specification | SFL candidate | Why it is not a safe match |
|---|---|---|---|
| SVKS000007–000008 | M10 × 1.5 × 30 / 35 generic bolts | Tata joint-bolt assemblies on pp. 19–20 | SFL distinguishes new/old A/F and standard/Sunloc nut variants. The generic Souviks records do not identify those variants or confirm an assembly. |
| SVKS000043 | M14 × 1.5 generic nut | Ashok Leyland hanger nuts on p. 10 | SFL distinguishes standard and Sunloc locking types; the Souviks record does not state either. |
| SVKS000044–000046 | M14 × 1.5 × 50 / 60 / 75 generic bolts | Hanger bolts on p. 7 | SFL identifies a hanger application and multiple part-number series. The Souviks records do not identify the hanger use or exact series. |
| SVKS000058 | M16 × 1.5 generic nut | Tata third-arm castle nut on p. 20 | SFL distinguishes castle profile and Grade 8 / Grade 10 numbers. Neither profile nor grade is specified in the Souviks record. |
| SVKS000059 | M16 × 1.5 × 100 generic bolt | Eicher rim bolt on p. 43 | The Souviks record does not identify a rim-bolt application or Eicher variant. |
| SVKS000070 | M16 × 1.5 × 50 generic bolt | Spicer crown bolt on p. 6 | The Souviks record does not identify the crown-bolt head/application or Spicer variant. |

The later Tata LCV, Tata Ace, passenger-car and tractor pages were also checked against the remaining blank TVS Girling fasteners. No additional row aligned on exact thread diameter, pitch, length, component type and the SFL application/variant description. Same-size washers, unions and generic fasteners are not assigned a manufacturer number from an unrelated item.

### Decision

**No additional MPN was assigned in this sweep.** This is an evidence-based non-match result, not a claim that the remaining products have no manufacturer numbers. Continue the 165-item queue only when a supplier/manufacturer product master, readable package label or invoice explicitly ties the manufacturer-assigned code to the exact Souviks item and variant. Keep generic nuts, bolts, washers and air fittings blank when that identification is absent.

## User-confirmed fastener specification — 20 December 2026

The owner clarified the physical specification for the held bolt candidates: **property class 10.9, hexagonal A/F head, old A/F**. This confirmation is recorded as product-side evidence; it is not a manufacturer catalogue reference and does not, by itself, identify a unique SFL number where the catalogue lists multiple applications or bolt-and-nut assemblies.

| Souviks SKU | Product dimensions | Reassessment using the confirmed specification | MPN decision |
|---|---|---|---|
| SVKS000007 | M10 × 1.5 × 30 bolt | SFL's old-A/F M10 × 1.5 × 30 entry is a bolt-and-standard-nut assembly (**B00941020-0200**). The 2022 TVS Auto Hex List also lists a separate M10 × 1.5 × 30 propeller-shaft bolt (**M09412-0200**), but the Souviks record does not establish that specific propeller-shaft application. | Keep blank. Do not copy an assembly MPN to the bolt-only record or infer propeller-shaft use from size alone. |
| SVKS000008 | M10 × 1.5 × 35 bolt | The SFL old-A/F reference **B10303520-0200** is described in the 2021/2022 TVS price lists as a bolt-and-nut assembly. The Souviks record is a bolt-only product. | Keep blank until a separate bolt component reference is evidenced. |
| SVKS000044 | M14 × 1.5 × 50 bolt | SFL p. 7 lists an exact-dimension hanger bolt, but prints two part-number series: 212143050 and 202143050. | 202-series is not selected: a supplier listing identifies 202143060-0200 as Grade 8.8, inconsistent with the owner-confirmed 10.9 specification. The 212-series remains a candidate, not yet promoted, because the SFL page does not explicitly state the grade-to-series mapping or prove the Souviks item is the hanger application. |
| SVKS000045 | M14 × 1.5 × 60 bolt | SFL p. 7 lists an exact-dimension hanger bolt, again with 212 and 202 part-number series. | Same decision as SVKS000044. 212143060 is a candidate only; no MPN is written pending direct confirmation of the 10.9 code series and hanger identity. |
| SVKS000046 | M14 × 1.5 × 75 bolt | SFL p. 7 lists an exact-dimension hanger bolt, again with 212 and 202 part-number series. | Same decision as SVKS000044. 212143075 is a candidate only; no MPN is written pending direct confirmation of the 10.9 code series and hanger identity. |
| SVKS000059 | M16 × 1.5 × 100 bolt | The SFL Eicher long rim bolt M44520-0400 on p. 43 has a broad rounded rim-bolt head in the catalogue illustration, not the owner-confirmed hexagonal A/F head. | Remove M44520-0400 as a match. Keep blank. |
| SVKS000070 | M16 × 1.5 × 50 bolt | SFL p. 6 lists M42680-5964 as a Spicer crown bolt at the exact dimensions. The product-side grade/head confirmation does not establish the Spicer crown-bolt application. | Keep blank pending exact crown-bolt/application confirmation. |

### Source cross-checks

- Uploaded SFL.pdf, printed pp. 6–7, 19–20 and 43.
- SFL 2021 TVS Automotive Products price list, pp. 24 and 32: the M10 × 1.5 × 35 B10303520-0200 line is explicitly a bolt-and-nut assembly; the M14 × 1.5 × 50/60 lines distinguish old-A/F bolt-and-nut assemblies. https://pssao.com/catlog/sfl/TVS%20AUTOMOTIVE%20PRODUCTS%20w.e.f.%201.9.2021.pdf
- SFL 2022 Auto Hex List, pp. 7 and 29: the standalone M10 × 1.5 × 30 M09412-0200 is described as a propeller-shaft bolt; this does not establish the Souviks item's application. https://pssao.com/catlog/sfl/TVS%20AUTO%20HEX%20LIST%2001-03-2022.pdf
- Supplier listing for 202143060-0200 states M14 × 1.5 × 60, Grade 8.8. This helps exclude that listed version from the owner-confirmed Grade 10.9 candidates; it does not prove the alternative 212-series grade. https://dhw.co.in/subcategories/product/1612

**Result:** no new MPN has been populated from this clarification alone. The specification narrows the candidate set and eliminates the rounded-head Eicher rim-bolt cross-match, but the remaining codes still require exact component/application or component-level evidence. The audit queue remains **165 products with both part_number and manufacturer_part_number blank**; assembly-only references are not counted as blank identifiers.

## Owner grade-priority instruction and six 8.8 MPN recoveries — 20 December 2026

The owner confirmed the preferred fastener selection order: **8.8 first, then 10.9, then 12.9** (interpreting “12 grade” as property class 12.9), while retaining the confirmed **hexagonal old-A/F** head requirement. The SFL standard-fastener schedule supports classes 8.8, 10.9 and 12.9 for its standard hex-head family. Its coding example associates the 212-series code with the 8.8 quality and identifies the revised-A/F code option separately. The dimensional table lists old/revised across-flats values for M10 and M14; M16 uses 24 mm A/F.

### Applied 8.8 old-A/F matches

The selected items are standard hexagonal bolts, not the separate application-specific rim, crown or propeller-shaft variants. The full manufacturer references below retain the finish suffix shown in the supplier stock list.

| Souviks SKU | Product | Manufacturer MPN | Grade | A/F |
|---|---|---|---:|---:|
| SVKS000008 | M10 × 1.5 × 35 bolt | **212103035-0201** | 8.8 | Old, 17 mm |
| SVKS000044 | M14 × 1.5 × 50 bolt | **212143050-0201** | 8.8 | Old, 22 mm |
| SVKS000045 | M14 × 1.5 × 60 bolt | **212143060-0201** | 8.8 | Old, 22 mm |
| SVKS000046 | M14 × 1.5 × 75 bolt | **212143075-0200** | 8.8 | Old, 22 mm |
| SVKS000059 | M16 × 1.5 × 100 bolt | **212163100-0200** | 8.8 | 24 mm |
| SVKS000070 | M16 × 1.5 × 50 bolt | **212163050-0201** | 8.8 | 24 mm |

**Selection logic:** all six have an exact diameter, pitch and length match in the standard hex-bolt schedule/stock listing. The M10 and M14 codes use the old-A/F selection; M16 is listed with a 24 mm across-flats dimension without a separate old/revised value. No 10.9 or 12.9 substitution was needed for these six because the 8.8 standard-hex match exists.

### M10 × 1.5 × 30 remains unassigned

**SVKS000007 — M10 × 1.5 × 30 bolt** remains without an MPN. The SFL standard hex-bolt range starts at 35 mm for M10 × 1.5, so the standard 8.8 code cannot be shortened to 30 mm. The separate SFL M09412-0200 reference is a propeller-shaft bolt; B00941020-0200 is an old-A/F bolt-and-standard-nut assembly. Neither proves the standalone, generic bolt-only SKU. The 10.9/12.9 fallback rule does not justify transferring an unrelated SFL code.

### Sources and controls

- SFL Fasteners Division, *Product Catalogue for Standard Fasteners*, printed page 10: standard hexagonal-head bolt - 21; manufacturing ranges, 8.8/10.9/12.9 grades, across-flats values and the 212-series grade/A/F coding example: https://www.dsons.net/wp-content/uploads/2023/07/Fasteners-Catalogue.pdf#page=13
- Distributor stock list dated 25 June 2025: exact full 212-series part references and dimensions for the six selected sizes: https://www.scribd.com/document/912641418/Stock-for-Customer-25-06-2025-2-edited
- Uploaded SFL Parts Catalogue, printed page 7: M14 × 1.5 × 50/55/60/65/70/75 hanger-bolt 212/202 code family: https://pssao.com/catlog/sfl/PARTS%20CATALOGUE.pdf#page=7
- SFL/DHW listing for 202143060-0200 identifies that alternate code as M14 × 1.5 × 60, Grade 8.8; it is not selected here because the owner's requested old-A/F variant is the 212-series code: https://dhw.co.in/subcategories/product/1612

The six recovered MPNs are written through the dated manifest and remain suppressed from the visible Part Number row, title and meta description. Product JSON-LD may carry the manufacturer identifiers. The original visible `part_number` remains blank for these six generic bolt-only products.

**Recomputed gap:** the six recoveries reduce the no-identifier queue from 165 to **159 / 2,068 active products**. TVS Girling falls from 81 to **75**; Fasteners & Hardware falls from 82 to **76**. The unresolved M10 × 1.5 × 30 product remains in the queue.

## Nine further standard-hex MPN recoveries — 20 December 2026

The wider TVS Girling blank-MPN fastener queue was checked against the SFL Standard Fasteners catalogue and the 25 June 2025 supplier stock list. The owner-confirmed geometry remains hexagonal A/F, with old A/F selected where the SFL table distinguishes old/revised dimensions. The user's grade priority is **8.8 → 10.9 → 12.9**; all nine items below have exact 8.8 code matches, so no higher-grade fallback was necessary.

| Souviks SKU | Product | Manufacturer MPN | Grade | A/F |
|---|---|---|---:|---:|
| SVKS000009 | M10 × 1.5 × 45 bolt | **212103045-0201** | 8.8 | Old, 17 mm |
| SVKS000010 | M10 × 1.5 × 50 bolt | **212103050-0200** | 8.8 | Old, 17 mm |
| SVKS000011 | M10 × 1.5 × 60 bolt | **212103060-0201** | 8.8 | Old, 17 mm |
| SVKS000027 | M12 × 1.5 × 45 bolt | **212123045-0201** | 8.8 | Old, 19 mm |
| SVKS000029 | M12 × 1.5 × 50 bolt | **212123050-0200** | 8.8 | Old, 19 mm |
| SVKS000032 | M12 × 1.5 × 60 bolt | **212123060-0201** | 8.8 | Old, 19 mm |
| SVKS000066 | M16 × 1.5 × 125 bolt | **212163125-0200** | 8.8 | 24 mm |
| SVKS000071 | M16 × 1.5 × 60 bolt | **212163060-0201** | 8.8 | 24 mm |
| SVKS000072 | M16 × 1.5 × 75 bolt | **212163075-0200** | 8.8 | 24 mm |

### Evidence and treatment

- The SFL Standard Fasteners catalogue, Hexagonal Head Bolt - 21, covers M10 × 1.5 from 35 mm, M12 × 1.5 from 40 mm and M16 × 1.5 from 50 mm; it lists 8.8, 10.9 and 12.9 grades. It gives old/revised A/F as 17/16 mm for M10 and 19/18 mm for M12; M16 uses 24 mm.
- The 25 June 2025 supplier stock list prints the full MPNs and exact dimensions for the M10 × 1.5 × 45/50/60, M12 × 1.5 × 45/60 and M16 × 1.5 × 60/75/125 bolts. The SFL standard catalogue's 212-series code structure distinguishes the old-A/F selection from the revised-A/F code marker.
- SVKS000029 is specifically listed on printed page 26 of the SFL Parts Catalogue as a rear hanger bolt, M12 × 1.5 × 50, part number 212123050-0200. This is recorded as component-code provenance only; no Tata 407 or other vehicle fitment has been added to the generic Souviks product.
- For all nine, only `manufacturer_part_number` is populated. Existing `part_number` and `partNumber` remain blank, and the build suppresses the MPN from the visible PDP Part Number row, title and meta description. Product JSON-LD `Product.mpn` carries the manufacturer code.

Sources:
- SFL Standard Fasteners Catalogue, printed page 1 (PDF page 10): https://www.dsons.net/wp-content/uploads/2023/07/Fasteners-Catalogue.pdf#page=13
- Supplier stock list, 25 June 2025: https://www.scribd.com/document/912641418/Stock-for-Customer-25-06-2025-2-edited
- SFL Parts Catalogue, printed page 26: https://pssao.com/catlog/sfl/PARTS%20CATALOGUE.pdf#page=26

### Remaining exact-size gaps not promoted

- SVKS000007 — M10 × 1.5 × 30: below the standard hex-bolt range; the 30 mm catalogue entries are a bolt-and-nut assembly or application-specific shaft bolt, not a proven standalone generic bolt.
- SVKS000026 — M12 × 1.5 × 35: below the standard hex-bolt range for M12 × 1.5.
- SVKS000028 — M12 × 1.5 × 45 crown bolt: crown-bolt application/head identity is distinct from the standard hex-bolt series.
- SVKS000068 — M16 × 1.5 × 150: no full SFL MPN for this exact size was found in the supplier stock list; do not extrapolate the numeric code sequence.
- SVKS000015 and SVKS000078 remain unresolved because the catalogue records omit the thread diameter/pitch needed for an exact match.

**Updated generated-catalogue baseline:** **1,918 / 2,068** active products now have a part number or source-backed MPN; **150 remain without either**. TVS Girling's blank-MPN queue is **66**, and Fasteners & Hardware is **67**. The manifest contains 21 evidence records, including 15 standard hex-bolt matches added under the owner's grade-priority rule.
