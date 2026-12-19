# Manufacturer part-number gap review — 19 December 2026

## Current result

The baseline contained 2,068 active products: 1,900 with an explicit part identifier and 168 without one. One exact, manufacturer-backed recovery has now been applied. The current catalogue build is expected to report **1,901 products with an MPN and 167 remaining without an MPN**.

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

## Remaining gap distribution

### By brand

| Brand | Products missing MPN |
|---|---:|
| TVS Girling | 83 |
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
| **Total** | **167** |

### By category

| Category | Products missing MPN |
|---|---:|
| Fasteners & Hardware | 84 |
| Air System | 49 |
| Suspension & Steering | 11 |
| Electricals | 8 |
| Lubricants | 8 |
| Clutch Parts | 3 |
| Rubber Parts | 2 |
| Cooling System | 1 |
| Brakes | 1 |
| **Total** | **167** |

## Supplier-invoice and HSN provenance

| Supplier-invoice match status | HSN stock-reference status | Products remaining |
|---|---|---:|
| matched | unique_consistent | 134 |
| not recorded | unique_consistent | 4 |
| matched | not_in_source | 1 |
| not recorded | not_in_source | 28 |
| **Total** | | **167** |

These are provenance indicators, not manufacturer part numbers. The original 168-item cohort had 136 supplier-invoice matched records and 139 unique-consistent HSN stock references. The recovered UnoMinda item belonged to the matched/unique-consistent intersection; the remaining figures above are reduced by one. Invoice product descriptions did not carry a manufacturer-assigned number.

## Remaining resolution method

For each remaining SKU, require a manufacturer catalogue/product master, a supplier document that explicitly names the manufacturer-assigned number, or a legible product/carton label. Record the evidence URL/document, date, exact variant and reviewer before changing catalogue data. Keep internal SKUs, HSNs, GTINs, OEM references and cross-references separate. Generic nuts, bolts, washers and fittings without an assigned code remain blank.

The generated Merchant-readiness report carries the SKU-level queue. The 167 remaining records are data-quality follow-ups, not price/schema parity errors. PR #291 remains Draft; no production release or Merchant Center feed activation is included.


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
