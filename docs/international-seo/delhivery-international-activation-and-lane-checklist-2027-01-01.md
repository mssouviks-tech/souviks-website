# Delhivery Cross-Border Activation and Lane Readiness — 1 January 2027

**Purpose:** Convert Delhivery's published onboarding and international-shipment requirements into an operational checklist for Souviks.  
**Status:** Desk research only. No Delhivery Cross Border activation, KYC submission, service agreement, wallet recharge, lane booking or carrier commitment has been verified by this note.

## 1. Decision

Do not treat Souviks' existing Delhivery domestic API credentials, domestic pickup location or domestic shipment tracking integration as proof that **Delhivery One Cross Border** is activated.

Delhivery's Cross Border service has a separate activation process. Its published onboarding instructions require verified IEC and TAN documents, execution of the Cross Border Service Agreement, then an international pickup location, a seller profile with completed KYC, and a funded International Wallet before international orders can be created/shipped.

For commercial seller profiles, Delhivery's seller guide lists PAN, GST number, bank account number, IFSC, **bank Authorised Dealer (AD) code**, and IEC as mandatory details. This creates a direct dependency on Souviks completing the ICICI / AD Code workstream before the commercial seller profile can be treated as complete.

**Current project status:** Delhivery Cross Border activation, seller KYC, international pickup registration, wallet funding, service agreement and actual destination-lane acceptance remain unverified. Do not promise a Delhivery international service or rate until the specific lane, product and shipment are accepted and priced.

## 2. Separate onboarding from shipment creation

### 2.1 One-time Cross Border activation

- [ ] Log into Delhivery One and check Services > Cross Border / International.
- [ ] Confirm whether Cross Border is already activated for Souviks. Retain a screenshot/status or written confirmation.
- [ ] Upload the verified IEC document and TAN document as requested by Delhivery.
- [ ] Obtain and review the current Cross Border Service Agreement, including liability, claim limits, prohibited/restricted goods, duties/taxes, billing, wallet, returns, surcharge, service exclusions and termination terms.
- [ ] Sign the agreement through the authorised business representative only after the terms are reviewed and approved.
- [ ] Obtain confirmation of activation and the account's enabled international services.

### 2.2 Pre-shipment account configuration

- [ ] Register the correct international pickup location at the actual Souviks dispatch premises.
- [ ] Create the commercial seller profile with exact legal/business details and complete seller KYC.
- [ ] Provide the commercial seller fields required by Delhivery: PAN, GST number, bank account number, IFSC, bank AD code and IEC. Validate spelling/name/number consistency against the IEC, PAN, GST registration and bank documents.
- [ ] Confirm whether the platform requires any additional bank certificate, AD Code letter, ICEGATE registration proof, customs-location information, TAN, or authorised signatory proof.
- [ ] Confirm the International Wallet currency, prefunding method, balance threshold, recharge process, refunds/adjustments, GST treatment of Delhivery invoices and reconciliation statement.
- [ ] Obtain written confirmation of who owns wallet funding and the process for monitoring low balance before a shipment is booked.

Do not enter guessed or placeholder banking information in the commercial seller profile. The ICICI-issued AD Code letter and the bank/account data must be checked before the carrier profile is submitted.

## 3. International shipment declaration requirements

Delhivery's order-creation guide lists five shipment types:
- Document;
- Sample;
- Gifts;
- Commercial Cargo; and
- Commercial (Non-document / CSB5).

The shipment type determines the declaration and compliance path. Souviks must use the correct **commercial shipment** category for a genuine sale of spare parts; do not select Sample, Gift or Document to bypass commercial export requirements.

For commercial shipments, Delhivery's public order guide lists these item-level fields:
- clear item description;
- category;
- HSN code;
- quantity;
- price; and
- IGST rate.

The commercial invoice section requests:
- Incoterm;
- invoice number and invoice date; and
- IGST payment status.

Shipment-level fields include:
- complete consignee name, phone, email and destination address/postal code;
- box length, breadth and height in centimetres;
- dead weight in kilograms; and
- selected shipping mode.

The Delhivery guide describes Express and Deferred Express for the parcel workflow. Confirm any additional service options and the carrier's accepted shipment type in the live account before quoting.

### Data-quality rules for Souviks

- Use a specific, customs-meaningful product description; avoid generic descriptions such as “auto parts”.
- Use the approved Indian HSN as the India-side invoice/declaration starting point, but have the buyer's destination broker confirm the destination tariff extension. Do not reuse India's 8-digit HSN as a destination tariff ruling.
- Country of origin must be supported by supplier/manufacturer evidence; dispatch country does not prove origin.
- Declared value must match the true transaction value and the commercial invoice / payment records.
- Use the actual IGST treatment selected by Souviks' accountant for that transaction. The current owner-intended IGST-paid/refund route must be confirmed for the shipment before invoice creation; do not hardcode 0% or LUT as a substitute.
- Use actual packed weight and carton dimensions. Manufacturer component weight or catalogue dimensions are not a freight-ready packing measurement.
- The selected Incoterm and named place/port must be confirmed in the written quotation. A buyer's RFQ preference is not carrier acceptance or an agreed delivery term.

## 4. Service scope — parcel versus freight

Delhivery's sources describe more than one cross-border service:

1. **Delhivery One Cross Border parcel workflow:** activated through Delhivery One with seller KYC, pickup locations and International Wallet; it creates parcel shipments and offers shipping modes in the order workflow. The published service pages describe cross-border reach, but the destinations, commodity acceptance, service type and live rate must be confirmed in the account for each consignment.
2. **Delhivery International Economy Air Parcel:** Delhivery announced this product in December 2025, in addition to existing Express Air Parcel services. It is an air-parcel offering, not a blanket statement that every commodity or destination is accepted.
3. **Ocean freight / LCL / FCL:** Delhivery's FY2024–25 Annual Report describes partner-supported door-to-door and port-to-port parcel/freight services and ocean FCL/LCL on key trade routes. This corporate capability does not prove that a particular Souviks shipment, destination, port pair or shipment size is currently quotable through the Delhivery One parcel account. Obtain a separate named-route freight quotation and written service scope.

**No generic sea-freight assumption:** do not display “Delhivery sea freight available” as a customer promise until Delhivery or its authorised freight partner confirms the exact origin/destination ports, LCL/FCL option, minimum charge, cargo acceptance, export/import clearance scope and local charges in writing.

## 5. Priority lanes to validate

Obtain a written quote / no-service answer for each actual proposed route. Initial markets for this validation are Bangladesh and Sri Lanka; Kenya is also a live retrospective reconciliation market because of the prior Tata 407 shipment.

| Destination | Service question | Evidence required |
|---|---|---|
| Bangladesh | Does Delhivery accept the exact commercial automotive spare part from the Souviks pickup pincode to the buyer's postcode/port under Express, Deferred Express or Economy Air Parcel? | Live serviceability check; item/HSN acceptance; chargeable weight; transit estimate; duties/taxes treatment; export and destination clearance scope; quote reference |
| Sri Lanka | Same check for the exact consignee address/postcode and item, with destination tariff/origin documents confirmed by the buyer's broker | Live route acceptance; item/HSN and origin data; weight/dimensions; transit and rate; named service; clearance and last-mile scope |
| Kenya | Confirm whether the intended new aftermarket motor-vehicle spare part is accepted and what PVoC / CoC / Free Sale Certificate / destination-inspection documents must accompany it | Written carrier and broker acceptance; written KEBS / PVoC route; item data; exact quote; documents and importer responsibilities |
| Other markets | No route is pre-approved from published “220+ countries” coverage alone | Buyer address, SKU, customs classification, restricted-goods check, serviceability, rate and named-place quote |

Country coverage count is not a serviceability guarantee for a specific commodity, consignee postcode, carrier partner, customs pathway or Incoterm.

## 6. Restricted-commodity and condition gate

Before booking, ask Delhivery to confirm the acceptance rules for the exact automotive spare parts and associated materials. Check whether any component contains regulated, restricted or carrier-sensitive materials (for example, oils/fluids, pressurised items, batteries, aerosols, magnets or chemical residues). This is a verification gate, not a statement that any particular Souviks SKU contains such materials.

Souviks supplies **new products only**. Reject any item offered as unused-as-a-separate-condition, remanufactured, reconditioned, repaired, used, second-hand, mixed-condition or otherwise not new. A carrier's commodity acceptance does not override Souviks' condition policy.

## 7. First-shipment checklist

Do not create a commercial shipment until every relevant item is complete:

- [ ] Cross Border activation and service agreement status evidenced.
- [ ] IEC and TAN verified by Delhivery.
- [ ] Correct international pickup location registered.
- [ ] Commercial seller profile and KYC approved.
- [ ] AD Code / bank details match the bank-issued letter and ICEGATE registration; no placeholders.
- [ ] International Wallet funded under an approved spending/reconciliation process.
- [ ] SKU identity, new condition, brand provenance, supplier route, country of origin and stock availability verified.
- [ ] Buyer/consignee identity and full address confirmed.
- [ ] Destination tariff line, permits, product conformity and importer requirements confirmed by the buyer's licensed broker.
- [ ] Commercial invoice, packing list, correct shipment type and export declaration information reconciled.
- [ ] Actual packed gross weight and outer-carton dimensions measured.
- [ ] Exact carrier service, destination, commodity acceptance, charges, transit estimate, insurance and clearance responsibilities confirmed in writing.
- [ ] Incoterm and named place/port agreed in the written quotation.
- [ ] Accountant / Customs broker review completed for the chosen export-tax and remittance route.
- [ ] Owner approves the quote and shipment release.

After the first approved booking, capture the AWB, manifest, pickup proof, India-side customs declaration/clearance evidence, transit scans, destination clearance, delivery proof, carrier invoice and bank-remittance evidence in one shipment file. Use these as the baseline for later service-level and cost comparisons.

## 8. Delhivery shipment lifecycle and website tracking

Delhivery's public International Orders guide describes these statuses:

| Delhivery status | Meaning |
|---|---|
| Ready to Ship | Manifested; AWB generated |
| Ready for Pickup | Pickup request created |
| In Transit | Picked up from the client warehouse and travelling to the customer |
| Delivered | Delivered successfully |
| Cancelled | Cancelled before pickup |

Souviks' account tracking should retain the raw carrier status, AWB, timestamp and latest carrier event, while displaying a safe customer-facing status. Do not mark a shipment delivered on label creation or “Ready to Ship”. The carrier's international status mapping should be tested separately from domestic Delhivery tracking.

## 9. Evidence sources

1. Delhivery Help Centre — Cross Border activation; updated 1 November 2023: https://help.delhivery.com/home/docs/cross-border
2. Delhivery Help Centre — Sellers and commercial seller KYC fields; updated 8 January 2024: https://help.delhivery.com/home/docs/sellers
3. Delhivery Help Centre — International Order Creation; updated 31 October 2023: https://help.delhivery.com/docs/create-international-order
4. Delhivery Help Centre — International Orders and shipment lifecycle: https://help.delhivery.com/home/docs/international-orders
5. Delhivery Help Centre — Logistics Services; updated 13 October 2026: https://help.delhivery.com/docs/logisitics-services
6. Delhivery Research — Your First Export Order, Step by Step; dated 19 November 2026: https://www.delhivery.com/blog/your-first-export-order-step-by-step
7. Delhivery — Delhivery International launch for Indian MSMEs, 9 December 2025: https://www.delhivery.com/press-release/delhivery-launches-delhivery-international-for-indian-msmes
8. Delhivery Limited — Annual Report FY2024–25, Cross Border Services (pages 12–13): https://www.delhivery.com/uploads/2025/08/Annual_Report_FY25.pdf

