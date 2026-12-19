# Manufacturer part-number gap review — 19 December 2026

## Result

The active catalogue contains **2,068 unique products**. The current structured-data audit can emit an explicit catalogue MPN for **1,900** of them. **168 active products (8.1%)** have no value in any of the current MPN source fields: part_number, partNumber or manufacturer_part_number.

These 168 are not being assigned placeholder values. Their Product JSON-LD continues to omit mpn until a manufacturer-assigned part number is evidenced.

## Gap distribution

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
| UnoMinda | 1 |
| JMP | 1 |
| Everest | 1 |
| AutoPly | 1 |
| Gulf | 1 |
| **Total** | **168** |

### By category

| Category | Products missing MPN |
|---|---:|
| Fasteners & Hardware | 84 |
| Air System | 49 |
| Suspension & Steering | 11 |
| Electricals | 9 |
| Lubricants | 8 |
| Clutch Parts | 3 |
| Rubber Parts | 2 |
| Cooling System | 1 |
| Brakes | 1 |
| **Total** | **168** |

## Source evidence checked

The current data has supplier-invoice and HSN stock-reference reconciliation indicators for some of the same products. They identify records to inspect, but they do not supply an MPN:

| Supplier-invoice match status | HSN stock-reference status | Products |
|---|---|---:|
| matched | unique_consistent | 135 |
| not recorded | unique_consistent | 4 |
| matched | not_in_source | 1 |
| not recorded | not_in_source | 28 |
| **Total** | | **168** |

- **136** records have a matched supplier-invoice reconciliation status. The stored source descriptions identify the product by brand and product name; they do not contain a manufacturer part number.
- **139** records have a unique_consistent HSN stock-reference status. This status comes from HSN/source reconciliation and is not an MPN value.
- **29** records are marked not_in_source in that HSN stock-reference dataset.
- The 168 unresolved products have no populated oem_numbers, alternate_part_numbers or cross_references values that would provide a valid substitute identifier.

The supplier-invoice and HSN counts overlap; they must not be added together.

## Required resolution method

For each SKU, request and retain one of the following:

1. Manufacturer catalogue or official product master that shows the brand's assigned part number.
2. Supplier product master or invoice line that explicitly identifies the manufacturer-assigned part number, not just the product description or Souviks SKU.
3. Legible product, carton or label photograph showing the manufacturer's code.

Record the evidence source, document/page or image location, evidence date and reviewer with the SKU-level reconciliation. Enter only the confirmed manufacturer-assigned identifier in the appropriate catalogue field. Keep OEM vehicle references, HSN codes, GTINs, Souviks internal SKUs and unrelated cross-references separate.

For generic products with no manufacturer-assigned number (for example, dimension-described nuts, bolts, washers or fittings), retain a blank MPN. A missing optional identifier is preferable to a fabricated or mislabelled value.

## Implementation boundary

The Merchant-readiness workflow now produces an internal mpn_review_queue in its JSON report artifact. It lists the affected SKUs, product identity, existing supplier-invoice/HSN status indicators, brand/category counts and mpn_candidate: null. Regression tests protect against using internal IDs, GTIN, HSN data, invoice descriptions, OEM lists, alternate numbers or cross-references as MPN.

**No catalogue records were changed to fill these 168 gaps.** Prices, availability, condition, brand, fitment, URLs and public product presentation are unchanged by this audit-only task.
