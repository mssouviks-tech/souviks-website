# Texspin grease product-identity and duplicate-URL audit — 21 December 2026

## Decision

**Do not change product names, manufacturer references, stock identity, pricing, HSN/GST, vehicle applications, canonical URLs or redirects yet.** The source record is inconsistent and the 5 kg item has two separate catalogue/Odoo identities using the same part reference. Resolve the physical product identity with the supplier invoice and pack-label photographs first.

This is now a documented data-quality issue with strong supporting evidence, but not a safe automatic merge.

## 1. Manufacturer/distributor nomenclature evidence

Two dated Narayan Motors price dockets carrying Texspin branding use the same naming convention:

| Family | Part-number family | 5 kg | 10 kg |
|---|---|---|---|
| Premium Grease, 100,000 km heading | `TXL1-…IP+` | `TXL1-5IP+` — Premium Grease 5KG | `TXL1-10IP+` — Premium Grease 10kg |
| Superior Grease, 75,000 km heading | `TXL3-…SG+` | `TXL3-5SG+` — Superior Grease 5KG | `TXL3-10SG+` — Superior Grease 10KG |

The split appears in the Narayan Motors docket dated December 2024 and again in the August 2025 docket:
- [Narayan Motors / Texspin price docket — December 2024](https://img1.wsimg.com/blobby/go/d9b2b195-f65e-4aae-848f-9899d2a5231e/Narayan%20Motors%20Price%20Docket%20-%20Dec%2724%20%28-bb992eb.pdf)
- [Narayan Motors / Texspin price docket — August 2025](https://img1.wsimg.com/blobby/go/d9b2b195-f65e-4aae-848f-9899d2a5231e/Texspin.pdf)

These are dated distributor price documents, not a current manufacturer-issued SKU confirmation. They establish a consistent historical nomenclature pattern, not the identity of the physical stock currently held by Souviks.

Texspin's current [Texlube product page](https://www.texspin.com/texlube) describes TEXLUBE Gel Grease as a lithium-complex grease and states automotive-bearing, passenger/commercial vehicle, off-road, agricultural and industrial applications. The page does not map the `TXL1` or `TXL3` stock codes to the current product family. It therefore does not resolve the SKU-level discrepancy.

## 2. Souviks catalogue evidence

The 11 November 2026 product-import source and the 5 November 2026 Ashok Leyland price list contain these conflicting rows:

| Souviks SKU | Catalogue part number | Current product name | Pack | MRP | Selling price | Finding |
|---|---|---|---:|---:|---:|---|
| `SVKS000556` | `TXL 3 - 5SG + 5KG` | Superior Grease | 5 kg | ₹2,850 | ₹2,150 | Name agrees with the dated TXL3 family listing. |
| `SVKS000769` | `TXL 3 - 10SG + 10KG` | Premium Grease 10KG TXL1-10LP | 10 kg | ₹6,350 | ₹5,150 | Product name embeds a TXL1-style label while the reference is TXL3. |
| `SVKS000770` | `TXL 3 - 5SG + 5KG` | Premium Grease 5KG Texspin | 5 kg | ₹2,850 | ₹2,489 | Product name says Premium while the reference is identical to the TXL3 Superior 5 kg item. |

The 5 November 2026 Souviks price list repeats the same Premium-name/TXL3-reference pairing for SKUs 769 and 770. It is a record of what Souviks currently lists, not independent confirmation that those combinations match the physical pack.

## 3. Duplicate identity and live-page impact

The 10 November 2026 Odoo reconciliation explicitly flags a repeated default code, `txl35sg5kg`, across two distinct Odoo products:
- `SVKS000770` — Premium Grease 5KG Texspin.
- `SVKS000556` — Texspin TXL 3 - 5SG + 5 KG Superior Grease.

The export labels this as a potential duplicate manufacturer/OEM reference and warns not to merge without checking the physical item. The two records also carry different selling prices (₹2,489 and ₹2,150), despite sharing the same catalogue reference and ₹2,850 MRP.

Both product pages are currently publicly reachable:
- [SVKS000556 — Superior Grease](https://www.souviks.co.in/en/products/txl-3-5sg-5kg-txl-3-5sg-5kg)
- [SVKS000770 — Premium Grease 5KG Texspin](https://www.souviks.co.in/en/products/premium-grease-5kg-texspin)
- [SVKS000769 — Premium Grease 10KG TXL1-10LP](https://www.souviks.co.in/en/products/premium-grease-10kg-txl1-10lp)

The two 5 kg pages display the same part number but different titles, product IDs and prices. This creates a product-identity conflict for buyers and splits organic-search signals across duplicate-looking PDPs. It is not safe to resolve the SEO duplication with a canonical or redirect until the stock records are reconciled.

## 4. What can and cannot be concluded

**Supported by the evidence**
- The historical Narayan Motors/Texspin price dockets distinguish TXL1/IP+ Premium Grease from TXL3/SG+ Superior Grease.
- Souviks' 769 and 770 records pair TXL3 references with Premium product names.
- Souviks' 556 and 770 records share the same 5 kg part reference but are separate stock/product records with different selling prices.
- The current public product pages expose that conflict.

**Not established**
- Whether the current physical 5 kg and 10 kg stock packs carry the TXL1 or TXL3 label.
- Whether SKUs 556 and 770 refer to the same physical item, separate stock lots, or differently sourced products.
- Which stock balance, purchase cost, selling price and SKU should survive if the 5 kg records are consolidated.
- Whether the current product family or packaging nomenclature has changed since the dated distributor dockets.
- Any vehicle-specific fitment beyond what can be independently verified for the supplied grease specification.

No HSN/GST, price, MPN, net weight, fitment or product-status change is justified from these records alone.

## 5. Supplier evidence required to close the issue

Obtain and match all of the following to the exact received stock:
1. A clear pack-label photograph for the 5 kg and 10 kg products, showing the full product name, part/code, net content, batch and manufacturer branding.
2. The supplier invoice line(s) for those exact packs, with the supplier's full description and part number.
3. Confirmation from the supplier/Texspin that `TXL3-5SG+` and `TXL3-10SG+` map to the stated Superior Grease family, and whether the current pack nomenclature has changed.
4. The on-hand quantity, purchase cost and intended selling price attached to `SVKS000556` and `SVKS000770`.

## 6. Resolution sequence after evidence arrives

- If 556 and 770 are the same physical product: select one canonical catalogue identity after reconciling stock, cost and pricing; preserve the inventory/audit trail; then plan a controlled redirect and update product references, structured data and internal links. Do not simply delete one record.
- If they are different products: obtain separate manufacturer part references and pack evidence, then differentiate the product titles and metadata using those exact verified identifiers.
- Resolve SKU 769's TXL1/TXL3 mismatch independently; do not infer its correct name from the 5 kg record.
- Only after the source product identity is fixed should the SEO title, meta description, Product JSON-LD, offers, canonical and Merchant Center data be changed together.

**Current status:** evidence review complete; supplier/physical-stock confirmation open. No production data or URLs were modified by this audit.


## 7. SEO copy safeguard — 21 December 2026

A previously staged product-description override and meta description for `SVKS000770` attributed the generic Texspin TEXLUBE Premium Gel Grease lithium-complex chemistry and application list to the exact `TXL 3 - 5SG + 5KG` reference. The generic manufacturer page does not map this part code to the Premium family, while the dated distributor dockets distinguish TXL3 Superior from TXL1 Premium. That mapping was not sufficiently established for a product-level claim.

The staged override has therefore been revised to a neutral 141-character snippet:

> Texspin TXL 3 - 5SG + 5KG, 5 kg grease pack. Confirm grease family, grade and equipment specification against the pack label before ordering.

The long description now asks buyers to confirm the family and grade against the current pack label and supplier invoice. The existing product title/name, stock IDs, price, part number, vehicle field and HSN/GST are untouched pending supplier confirmation. Tests have been updated to prevent the unsupported TEXLUBE Premium/lithium-complex wording from reappearing.
