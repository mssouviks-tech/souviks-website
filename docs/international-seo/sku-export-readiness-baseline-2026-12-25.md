# SKU Export-Readiness Baseline — 25 December 2026

**Source:** main-branch assets/data/catalogue-index.json at commit f907e66b5448fabddcb919522f6352c55c765942  
**Scope:** Internal readiness audit only. This is not an approved export catalogue or an instruction to publish product-level export claims.

## 1. Catalogue snapshot

| Measure | Records |
|---|---:|
| Total catalogue records | 2,295 |
| Active catalogue records | 2,280 |
| Records with a partNumber value | 2,126 |
| Records with selling_price | 2,153 |
| Records with MRP | 2,153 |
| Records with an HSN code | 2,295 |
| Distinct HSN codes | 131 |
| Records with GST rate metadata | 2,295 |
| Active records carrying website stock_status | 2,280 |
| Records with an image field | 2,280 |

The website stock_status field is not proof of warehouse count, supplier availability, reserved stock, export eligibility or stock at the time of quotation. The existing "In Stock" label is the website catalogue state only.

## 2. HSN and tax evidence

The current HSN classification status distribution across all 2,295 records is:

| HSN classification status | Records |
|---|---:|
| classified | 1,019 |
| provisional | 685 |
| review_required | 591 |

Every record having an HSN code does not mean that the code is final for export. HSN classification must be confirmed at SKU and transaction level by the customs adviser/broker, with country-specific import tariff treatment checked separately. GST rate metadata is domestic tax context and does not establish destination-country tax, customs duty or landed cost.

## 3. Export-critical data gaps

| Evidence field | Current coverage | What is still missing |
|---|---:|---|
| Manufacturer weight marked verified | 32 | Net/packed/chargeable weight and packaging |
| Approximate weight field | 122 | Verification, packed weight and package count |
| Calculated weight | 93 | Source, tolerance, packaging and carrier acceptance |
| dimensions_mm populated | 64 | Complete package dimensions |
| dimension_specs_mm populated | 420 | Confirm whether product dimensions can be used for packing; package measurements remain required |
| dimensions_source present | 491 | Confirm source validity and latest verification |
| vehicle_fitment_status = source_listed | 146 | Technical reviewer acceptance per exact application |
| vehicle_fitment_status = no_vehicle_fitment_found | 1 | Research/clarification required |
| fitment_review_status = pending_source_page_validation | 54 | Complete and approve source-page review |
| fitment_source_url present | 147 | Check source relevance, variant, year and engine applicability |
| source_system present | 883 | Complete remaining product provenance trail |
| source_url and source_last_verified present | 818 | Ensure evidence supports the current item data |

The catalogue schema has no country-of-origin field. It also has no dedicated, reliably populated per-SKU supplier/stock-route, supplier stock confirmation, approved backorder lead-time, packed dimensions, export MOQ, export selling price/cost, freight acceptance or contribution-margin fields. supplier_technical_details and import_metadata occur on only 90 records each and are not a substitute for a complete export-readiness register.

## 4. Commercial pricing status

- 2,153 records have both a website selling price and MRP.
- Only 147 records have an explicit pricing_status value: 111 marked priced_2024_source_plus_20pct, and 36 marked not_listed_in_referenced_2024_prices.
- Domestic list/selling price is not an export quotation. It excludes SKU-specific MOQ, sourcing/backorder cost, export packaging, freight, insurance, payment/FX exposure, bank/forwarder fees, taxes and contribution margin.

Do not derive export price simply by applying a currency conversion or markup to the domestic selling price.

## 5. What can be used now

The main active catalogue can be used as the primary product-identification source in export enquiries. Product families, brand, visible reference, images and existing vehicle/category associations can guide the initial technical review.

Catalogue presence, image presence, an "In Stock" label, an HSN code, or a vehicle string in the application field does not itself establish:
- a confirmed supplier and saleable stock/backorder route;
- verified brand provenance or country of origin;
- exact vehicle/engine/year fitment;
- export customs classification or destination import compliance;
- packing/chargeable weight or carrier acceptance;
- MOQ, export selling price, lead time or commercial margin.

## 6. Required per-SKU export approval fields

Before a catalogue product is presented as export-ready, record at least:

1. Catalogue ID, brand, exact reference and normalized product description.
2. Supplier/source route, supplier confirmation date and stock/backorder status.
3. Brand provenance, country of origin and evidence source.
4. Exact vehicle make/model/variant/year/engine/application and source evidence; internal technical reviewer and approval status.
5. India export HS classification, customs-broker decision, destination tariff line and any export/import restrictions.
6. Net item weight, packed/chargeable weight, package dimensions, packaging method and number of packages.
7. Supplier cost, export selling price in INR/USD, SKU-specific MOQ, quote validity, payment terms and margin after relevant costs.
8. Destination, freight mode/service, forwarder quote, product acceptance, transit estimate, insurance and named-place/port responsibilities.
9. Review owner, date, evidence references, expiry/revalidation date and approval state.

The existing 30-row sku-candidate-pool.csv remains a candidate list only; its previous status does not constitute an export approval.

## 7. CP-01 decision

**Status: In Progress — do not label the catalogue export-ready.**

The data gap is measurable and can be managed through a controlled per-SKU register. Prioritise no more than the owner-approved pilot set for full verification, but do not treat the existing 30 candidates as approved or publish their internal identifiers as a public export list. Preserve the main catalogue as product-identification entry point and quote only after supplier, origin, fitment, HS classification, packing, freight and margin checks are complete.

## 8. Revalidation

Re-run this coverage analysis after every material catalogue data import or migration. Compare against the main-branch catalogue at the exact commit and retain the count/date/source; do not reuse the 25 December 2026 counts as current indefinitely.
