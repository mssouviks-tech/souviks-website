# Texspin grease product-family and reference-collision audit — 22 December 2026

## Decision

**SVKS000556 and SVKS000770 are two different products and must remain separate.** The user has confirmed:
- `SVKS000556` — **Superior Grease**, 5 kg.
- `SVKS000770` — **Premium Grease**, 5 kg.

This is not a duplicate-product case. The current catalogue assigns the same `TXL 3 - 5SG + 5KG` reference to both records, although historical Texspin/Narayan Motors nomenclature distinguishes TXL3 Superior from TXL1 Premium. Keep both product records, URLs, prices and stock identities. Do not merge, canonicalize or redirect either PDP.

The Premium 5 kg catalogue reference and the Premium 10 kg reference still require reconciliation to current pack-label/invoice evidence. Do not silently replace either value using historical distributor paperwork alone.

## 1. Manufacturer/distributor nomenclature evidence

Two dated Narayan Motors price dockets carrying Texspin branding use the same naming convention:

| Family | Part-number family | 5 kg | 10 kg |
|---|---|---|---|
| Premium Grease, 100,000 km heading | `TXL1-…IP+` | `TXL1-5IP+` — Premium Grease 5KG | `TXL1-10IP+` — Premium Grease 10kg |
| Superior Grease, 75,000 km heading | `TXL3-…SG+` | `TXL3-5SG+` — Superior Grease 5KG | `TXL3-10SG+` — Superior Grease 10KG |

The split appears in the Narayan Motors docket dated December 2024 and again in the August 2025 docket:
- [Narayan Motors / Texspin price docket — December 2024](https://img1.wsimg.com/blobby/go/d9b2b195-f65e-4aae-848f-9899d2a5231e/Narayan%20Motors%20Price%20Docket%20-%20Dec%2724%20%28-bb992eb.pdf)
- [Narayan Motors / Texspin price docket — August 2025](https://img1.wsimg.com/blobby/go/d9b2b195-f65e-4aae-848f-9899d2a5231e/Texspin.pdf)

These are dated distributor price documents, not a current manufacturer-issued SKU confirmation. They establish the historical nomenclature pattern; they do not conclusively establish which code is printed on the current stock held by Souviks.

Texspin's current [Texlube product page](https://www.texspin.com/texlube) describes TEXLUBE Gel Grease generally, but it does not map the `TXL1` and `TXL3` stock codes to the current product family. Do not infer lithium-complex chemistry or other detailed properties for either SKU from that general page.

## 2. Souviks catalogue evidence

The 11 November 2026 product-import source and the 5 November 2026 Ashok Leyland price list contain these rows:

| Souviks SKU | Catalogue part number | Product family/name | Pack | MRP | Selling price | Finding |
|---|---|---|---:|---:|---:|---|
| `SVKS000556` | `TXL 3 - 5SG + 5KG` | Superior Grease | 5 kg | ₹2,850 | ₹2,150 | Family/name agrees with the historical TXL3/SG+ listing. |
| `SVKS000770` | `TXL 3 - 5SG + 5KG` | Premium Grease 5KG Texspin | 5 kg | ₹2,850 | ₹2,489 | User confirms this is Premium, not the Superior product in SKU 556. Its catalogue reference conflicts with the historical TXL1/IP+ Premium nomenclature. |
| `SVKS000769` | `TXL 3 - 10SG + 10KG` | Premium Grease 10KG TXL1-10LP | 10 kg | ₹6,350 | ₹5,150 | Product name says Premium/TXL1-style, while the catalogue reference says TXL3/10SG+. Resolve independently. |

The source data has two discrepancies:
1. A **5 kg reference collision**: a confirmed Superior product and a confirmed Premium product share the same catalogue part-number field.
2. A **10 kg Premium code mismatch**: the product name and catalogue reference point to different historical code families.

Neither issue is a reason to merge product records.

## 3. Distinct product identities and live-page impact

The 10 November 2026 Odoo reconciliation flags the repeated default code `txl35sg5kg` across two distinct Odoo products:
- `SVKS000770` — Premium Grease 5KG Texspin.
- `SVKS000556` — Texspin TXL 3 - 5SG + 5 KG Superior Grease.

That duplicate-code flag is a **reference/data-quality collision**, not evidence that the products are interchangeable or duplicates. The different family names and selling prices are consistent with the user's confirmation that these are two different grease versions.

Both product pages are publicly reachable and must remain distinct:
- [SVKS000556 — Superior Grease](https://www.souviks.co.in/en/products/txl-3-5sg-5kg-txl-3-5sg-5kg)
- [SVKS000770 — Premium Grease 5KG Texspin](https://www.souviks.co.in/en/products/premium-grease-5kg-texspin)
- [SVKS000769 — Premium Grease 10KG TXL1-10LP](https://www.souviks.co.in/en/products/premium-grease-10kg-txl1-10lp)

**SEO consequence:** do not consolidate the two 5 kg URLs. They represent distinct product families. Keep their product names and Product JSON-LD names separate. The shared part number is unsafe as a distinguishing manufacturer identifier, so do not use it to claim that the two products are the same.

## 4. What is established and what remains open

**Established**
- The user confirms that `SVKS000556` is Superior Grease and `SVKS000770` is Premium Grease.
- The two records are separate products and must remain separate.
- Historical Narayan Motors/Texspin dockets distinguish TXL1/IP+ Premium Grease from TXL3/SG+ Superior Grease.
- The current catalogue assigns the same TXL3 5 kg reference to both products.
- The 10 kg Premium record also has a TXL3 catalogue reference alongside a TXL1-style product name.

**Not yet established**
- The exact current manufacturer/distributor part code printed on the physical 5 kg Premium pack.
- Whether the present Premium 10 kg code is `TXL1-10IP+`, `TXL1-10LP`, another current variant, or a revised nomenclature.
- Current family formulation, grade or performance claims beyond the product names confirmed by the user.
- Technical properties, grease grade, NLGI rating, operating-temperature range or vehicle-specific fitment not stated on a current product label or manufacturer datasheet.

No price, HSN/GST, stock balance, MPN, net-weight or fitment change is justified by this SEO audit.

## 5. Evidence required to correct the catalogue references

For the 5 kg Premium and 10 kg Premium products, obtain:
1. A clear current pack-label photograph showing product family, full code, net content, batch and manufacturer branding.
2. The supplier invoice line for each pack, with full description and part number.
3. Supplier/Texspin confirmation if the current codes differ from the TXL1/IP+ and TXL3/SG+ historical nomenclature.

Keep the existing stock/product records, prices and on-hand balances separate while this is pending.

## 6. Controlled resolution sequence

1. Keep `SVKS000556` as Superior Grease and `SVKS000770` as Premium Grease. Do not merge, deactivate, canonicalize or redirect either.
2. Preserve current prices and stock identity. Do not rewrite the part-number field until the current pack/invoice establishes the correct code for each family.
3. Resolve SKU 769's Premium 10 kg code independently.
4. Once the codes are verified, update catalogue references, visible part-reference labels, page titles, meta descriptions, Product JSON-LD and Merchant Center/feed identifiers as a coordinated correction. Keep both 5 kg URLs indexable with self-canonicals.

**Current status:** product families confirmed by the user; separate PDP identities retained; catalogue part-reference collision and 10 kg reference mismatch remain open for current supplier/pack evidence. No production data or URLs were modified by this audit.

## 7. SEO copy safeguard — 22 December 2026

The earlier neutral copy for `SVKS000770` treated the product family as unknown. That uncertainty is no longer correct: the user has confirmed that this SKU is Premium Grease and that `SVKS000556` is a separate Superior Grease product.

The staged Premium description now says only what is established: Texspin Premium Grease, 5 kg pack. It does not assert TXL1/TXL3 chemistry, NLGI grade, performance interval, application or vehicle-specific fitment. The buyer is asked to verify the current product code and grade against the pack label and supplier invoice.

The product title/part reference, stock IDs, prices, vehicle field and HSN/GST are not changed by this SEO copy update. The duplicate-code report is treated as a reference collision, not a duplicate-product instruction.


## Evidence re-check — 23 December 2026

A fresh search of the currently connected Gmail messages and the accessible Library was performed for `SVKS000770`, `SVKS000769`, `TXL1-5IP+`, `TXL1-10LP`, `TXL3-5SG+`, Texspin and Narayan Motors.

**No current supplier invoice line or physical pack-label photograph for the Premium 5 kg or Premium 10 kg stock was found in the searchable sources.** The matching Gmail results were Souviks-issued customer invoices, not inbound Texspin/Narayan supplier invoices. The available HSN reconciliation workbook records a supplier-invoice product-name match for `SVKS000770` (`Premium Grease 5KG Texspin`) and a consistent stock-reference record, but it provides no manufacturer MPN candidate. That is not enough to verify the printed manufacturer code.

The only relevant Library image found was `TEXLUBE Grease Pail Product Views.png`, a four-view product graphic. Its front panel visibly reads `TXL3-10SG+`, `SUPERIOR GREASE`, `10 kg`. It is not a dated physical-stock photograph, has no readable batch/lot evidence, and does not show either of the Premium packs requiring reconciliation. It cannot establish the current Premium 5 kg or Premium 10 kg reference.

### New Merchant Center consequence

The 23 December generated-candidate Merchant Center MPN review reports:

- `SVKS000770` (Premium Grease 5 kg) is among the 151 active products with no explicit MPN. The report records a supplier-invoice name match and a consistent HSN stock-reference trail, but no MPN candidate. Do not promote `SVKS000770`, `TXL 3 - 5SG + 5KG`, an HSN code or an internal SKU as its manufacturer MPN.
- `SVKS000769` (Premium Grease 10 kg) is not in the missing-MPN queue because the catalogue's part-number field is populated. That is **not** validation: its current catalogue reference is `TXL 3 - 10SG + 10KG` while its product name says `Premium Grease 10KG TXL1-10LP`. Treat the existing populated reference as unresolved and do not use it as a verified MPN in a Merchant Center feed until supported by current manufacturer/pack evidence.
- `SVKS000556` remains the separate Superior Grease 5 kg product confirmed by the owner. Keep the product and URL separate from `SVKS000770`; do not merge or redirect.

No product reference, MPN, HSN/GST, price, inventory quantity, vehicle field or URL was changed by this re-check.

### Exact evidence still required

For **each** of `SVKS000556`, `SVKS000770` and `SVKS000769`, capture the current sealed pack label clearly enough to read:
- Texspin/TEXLUBE branding and full product-family name;
- the complete printed code (including suffix/punctuation);
- net content (5 kg or 10 kg);
- batch/lot number and manufacturing/packing date, if printed.

For `SVKS000770` and `SVKS000769`, also provide the matching supplier invoice line with the supplier's full description and manufacturer/supplier part code. If the printed pack code and invoice line disagree, obtain written Texspin/distributor confirmation before changing the catalogue. Do not infer one pack's code from another weight or family.

**Current status:** product-family separation is owner-confirmed; current Premium manufacturer codes are still unresolved. This re-check found no evidence that justifies a part-number correction. Keep both Premium identifiers out of any Merchant Center MPN claim until resolved.


### Current public references — 23 December 2026

A current public crawl of Souviks' Lubricants page shows both **Superior Grease 5 kg** and **Premium Grease 5 kg** with the same displayed part reference, `TXL 3 - 5SG + 5KG`. The Premium 10 kg listing shows `TXL 3 - 10SG + 10KG` alongside the product name `Premium Grease 10KG TXL1-10LP`. These are the exact live-page mismatches that require pack/invoice resolution; their appearance on a public page is not manufacturer verification.

Current source pages:
- Souviks Lubricants category: https://www.souviks.co.in/en/categories/lubricants
- Souviks Ashok Leyland 2516 listing: https://www.souviks.co.in/en/vehicles/ashok-leyland-2516
- Texspin official Texlube page: https://www.texspin.com/texlube

The official Texspin Texlube page describes the Premium Grease family and broad applications but does not publish the TXL1/TXL3 codes or the 5 kg / 10 kg part-number mapping. It therefore does not resolve the present reference collision. The dated distributor docket continues to support the historical TXL3 Superior naming pattern, but it is not current stock evidence and does not establish a Premium code.

**Customer/feed risk:** the populated `SVKS000769` catalogue field must not be mistaken for a verified manufacturer MPN. The generated-page audit validates agreement between the catalogue and rendered markup; it does not independently validate the catalogue's source accuracy. Do not submit the current Premium 10 kg code as an MPN until the current pack and supplier invoice agree, and do not publish a Premium 5 kg MPN while the report identifies none.



## Owner-supplied grease price and reference update — 28 December 2026

The owner supplied a current Texspin Premium and Superior grease table on 28 December 2026. For Souviks' catalogue, this supersedes the unresolved TXL1/TXL3 reference assignments recorded above:

| Family | Pack | Owner-supplied part reference |
|---|---:|---|
| Premium Grease | 5 kg | `TXL1-5IP+` |
| Premium Grease | 10 kg | `TXL1-10IP+` |
| Superior Grease | 1 kg | `TXL3-1SG+` |
| Superior Grease | 2 kg | `TXL3-2SG+` |
| Superior Grease | 3 kg | `TXL3-3SG+` |
| Superior Grease | 5 kg | `TXL3-5SG+` |
| Superior Grease | 7 kg | `TXL3-7SG+` |

The seven active catalogue records remain separate. In particular, `SVKS000770` is Premium 5 kg and `SVKS000556` is Superior 5 kg; they must not be merged, canonicalized together or hidden. `SVKS000769` is Premium 10 kg. The public part references and Product MPN/identifier fields now use the family-specific codes above. Historical conflicting TXL3 references are removed from these records' public alternative-reference fields.

The uploaded table supplies MRPs and a selling-price column. Those table selling prices imply approximately 35% off MRP. The owner separately instructed Souviks to retain each SKU's existing website discount percentage, so the production selling prices are recalculated from the new MRPs using the previously displayed percentages (37%, 15%, 20%, 25%, 46%, 13% and 19%, respectively). The source table selling prices are retained in the dated override manifest for audit, but do not replace the website selling prices.

**Evidence status:** this is an owner-supplied price/reference list and an owner-approved catalogue instruction. It is sufficient to resolve Souviks' public catalogue identity and pricing fields for these SKUs. It is not represented as an independent Texspin-issued technical datasheet or physical pack-label verification. No grease chemistry, NLGI grade, performance interval or new vehicle fitment is inferred from the table.
