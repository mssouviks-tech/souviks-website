# Export pilot SKU readiness audit — 1 January 2027

**Source:** `docs/international-seo/export-sku-readiness-register-2026-12-27.csv` on `main`, SHA `cb15563f3baa58cb45cb6367d5598e9d65699496`.  
**Audit date:** 1 January 2027.  
**Scope:** Mechanical audit of the 30 rows and existing evidence fields. This note does not add supplier confirmations, inspect physical stock, approve technical fitment, issue a tariff opinion, or release any SKU.

## 1. Decision

<status>HOLD — 0/30 export-approved</status>

All 30 pilot candidates remain **HOLD — NOT EXPORT APPROVED**. The current CSV supports an evidence-completeness assessment, not a commercial export release. The fact that a row is active, has an image, has a domestic selling price, or carries an approved Indian HSN does not establish that the goods are physically available, new, correctly fitted, origin-documented, export-priced, export-classified or serviceable to a destination.

Souviks' supply policy remains **new products only**. Do not quote, sell, source or accept any pilot line unless the actual supplier can confirm the item is new and its identity/condition can be matched to the physical goods. Reject any unused-as-a-separate-condition, remanufactured, reconditioned, repaired, used, second-hand, mixed-condition or other non-new-condition stock.

## 2. Row audit

| Evidence field | Result | Operational meaning |
|---|---:|---|
| Candidate records | 30 | 8 clutch/transmission; 8 air-brake/braking; 7 filtration; 7 bearings/suspension/steering |
| Active catalogue status | 30/30 | Catalogue state only; not physical inventory confirmation |
| Product image present | 30/30 | Visual asset only; not condition or part-identity confirmation |
| Domestic selling price populated | 30/30 | Must not be reused as export price or landed-price basis |
| Owner/accountant-approved Indian HSN | 30/30 | Internal India-side classification approval recorded 27-Dec-2026; not a destination tariff determination |
| Manufacturer weight + source | 7/30 | Product/net specification only; not export packed weight or chargeable weight |
| Product specification/dimension fields | 7/30 | These are component/product specs, not shipping-carton dimensions |
| Supplier-confirmed new condition | 0/30 | Actual offered goods are not yet evidenced to satisfy Souviks' new-only condition |
| Dedicated fitment-source URL in readiness register | 0/30 | Existing technical-screening notes contain some application evidence; it still needs source normalization and reviewer approval in the register |
| Country-of-origin evidence | 0/30 | No origin declaration / manufacturer document retained in the register |
| Supplier / stock route confirmed | 0/30 | No dated confirmation of the actual source, location, stock owner or availability |
| Supplier stock confirmation date | 0/30 | No evidence of current stock |
| Export MOQ | 0/30 | Not commercially defined |
| Export selling price INR/USD | 0/30 | No export price |
| Packed weight | 0/30 | No defensible freight chargeable weight |
| Shipping carton dimensions | 0/30 | No parcel / carton / pallet measurements |
| Destination tariff / broker confirmation | 0/30 | No country-specific tariff line or buyer-broker acceptance |
| Freight mode / lane / written quote | 0/30 | No shipment-specific carrier acceptance or quote |
| Contribution margin validation | 0/30 | No export unit economics or margin sign-off |
| Export readiness status | 30 HOLD | No row may be released on current evidence |

### Supplier HSN reconciliation remains an audit trail

The previously recorded supplier-stock reference classification has 9 agreements, 15 differences, 3 absent references and 3 conflicts. Supplier-invoice matching has 22 matches, 3 conflicts and 5 missing values. These data points remain visible as reconciliation evidence. They do not silently override Souviks' recorded Indian HSN approval, and the approved Indian HSN does not determine any destination country's tariff suffix.

## 3. Existing technical work that should be preserved

The earlier technical-screening note contains useful manufacturer/catalogue application references for some products, including:
- TVS Girling clutch cylinder identity and application checks;
- Setco flywheel diameter / tooth-count and clutch configuration;
- WABCO product application and technical specifications;
- Timken bearing dimension and weight reference.

This evidence should not be discarded. The missing action is to normalize every claimed application into a structured source URL, exact document/page/reference, fitment statement and reviewer decision. A vehicle chip or catalogue description alone is not an approved fitment decision.

The seven current weight entries are:
- WABCO SVKS000939 — 5.5 kg;
- WABCO SVKS001020 — 0.9 kg;
- WABCO SVKS000869 — 0.124 kg;
- WABCO SVKS000870 — 0.122 kg;
- WABCO SVKS000874 — 0.112 kg;
- WABCO SVKS000875 — 0.803 kg;
- Timken SVKS000563 — 1.7 kg.

These are manufacturer product-weight references retained in the CSV. Do not relabel them as packed weights. The carrier charge is determined using the packed consignment's actual/dimensional weight and service rules.

## 4. Mandatory evidence packet for every candidate

A candidate can move from HOLD to a controlled quotation review only when its record contains all relevant evidence below:

1. **Identity and condition:** clear photographs of the physical manufacturer's label / packaging, exact brand/reference, batch or traceability details where available, invoice description, and written supplier confirmation that the goods supplied are new.
2. **Source and origin:** legal supplier name, actual supplier/stock location, source route, supplier invoice/stock evidence, country of origin and manufacturer/supplier origin document. Country dispatched from must not be substituted for country of origin.
3. **Technical fitment:** manufacturer's official catalogue or technical bulletin, exact model/engine/application, physical dimensions/ports/mounting comparison, and a reviewer decision. Unsupported model chips must remain removed.
4. **Commercial basis:** dated supplier stock confirmation, supplier cost, export MOQ, currency, export selling price, payment terms, quote validity and contribution-margin calculation.
5. **Packing and freight:** actual packed item/outer-carton measurements, gross packed weight, packaging type, number of cartons, palletisation where relevant, and lane-specific carrier/forwarder quote with accepted commodity and transit assumptions.
6. **Destination compliance:** destination HS code confirmed by buyer's licensed customs broker, applicable permits / conformity / certificate requirements, importer registration, valuation/duty assumptions and Incoterm responsibilities.
7. **Release approval:** owner/commercial approval plus accountant / Customs broker checks applicable to the shipment. Retain dated source evidence with the SKU record.

A domestic selling price cannot be converted into an export price with a simple multiplier. Export pricing must include the supplier cost and source-route cost, packing, inspection/certificates, freight, insurance, bank/forex cost, selling expense, destination-facing responsibilities under the chosen Incoterm, margin and an appropriate risk allowance.

## 5. Destination-specific application of this audit

- **Kenya:** obtain buyer's KEBS importer status and written KEBS / appointed contractor determination of the India-origin automotive-spares PVoC or destination-inspection pathway. Obtain any CoC/CoR, Free Sale Certificate and accepted testing. Provide the Kenyan importer the India export declaration/equivalent required for its post-1 September 2026 record file.
- **Bangladesh:** verify the buyer's valid commercial IRC, trade licence, e-TIN, BIN, AD bank and C&F agent. Obtain buyer-broker 8-digit tariff classification and import-policy/permit confirmation.
- **Sri Lanka:** verify buyer's TIN/VAT and Customs registration, registered CHA, exact national tariff line, origin/Rules of Origin and any permits. Do not assume India preferential duty solely from dispatch country.
- **Other destinations:** treat each enquiry as unqualified until the actual importer, tariff, permits, product conformity, lane and Incoterm are checked.

The destination-market source review is in [Destination-market import gates — 1 January 2027](destination-market-import-gates-2027-01-01.md). The bank gate is tracked separately in [ICICI Bank discussion checklist — 1 January 2027](icici-bank-discussion-checklist-2027-01-01.md).

## 6. Next work queue

| Priority | Work item | Owner / required evidence | Exit condition |
|---|---|---|---|
| P0 | Confirm new condition and traceable supplier route for each requested line | Supplier invoice, label/photo and signed/email stock/condition confirmation | No non-new-condition item remains in any proposed line |
| P0 | Confirm country of origin | Manufacturer or supplier origin evidence linked to SKU / batch | Origin field supported for each line |
| P0 | Normalize fitment evidence | Manufacturer references, physical configuration and technical reviewer decision | Each vehicle/application claim is supported or removed |
| P0 | Confirm actual stock and source | Supplier, location, quantity and dated availability | Stock is reserved/confirmable for quotation validity |
| P1 | Establish export price and MOQ | Supplier cost, margin model and owner approval | Valid quote with currency, MOQ and validity |
| P1 | Establish packed dimensions and weight | Physical packing test or supplier packing specification verified on sample | Chargeable-weight basis can be calculated |
| P1 | Obtain destination broker decisions | Buyer, licensed broker, exact tariff, permits and conformity | Destination import route accepted for SKU |
| P1 | Obtain named freight lane quote | Authorised carrier / forwarder written quote and commodity acceptance | Freight cost / mode / transit / insurance and terms evidenced |
| P1 | Complete combined release review | Commercial owner, accountant and broker as relevant | Export readiness status changed only with supporting evidence |

**Current result:** none of the 30 candidates passes the combined gates. Do not make a partial launch announcement, publish export-ready badges, promise supply, accept payment or dispatch any pilot SKU based only on this audit.

