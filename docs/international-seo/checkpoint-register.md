# International Export SEO — Checkpoint Register

Statuses: **In Progress**, **Blocked**, **Pending Review**, **Passed**, **Failed**, **Not Started**. A task is not complete on code creation alone; the exit gate must be evidenced.

| Checkpoint | Target window | Current status | Acceptance / exit gate |
|---|---|---|---|
| CP-00 Scope and baseline lock | 13–23 Dec 2026 | In Progress — worldwide scope and separate workstream confirmed; shipment-level baseline still incomplete | Global supply ambition and open worldwide enquiry intake; phased SEO investment; product/backorder and compliance rules documented; actual country shipment baseline captured |
| CP-01 Product and export readiness | 14–27 Dec | In Progress — 27 Dec recheck confirms all 30 candidates active/image/priced; PR #328 records owner/accountant approval of the existing Indian eight-digit HSNs on 30/30, including FF5544 / SVKS000290 = 84212300. Supplier/reference HSN differences and source conflicts remain visible audit items; destination tariff lines, origin, supplier route, export economics and packing data remain open | Main catalogue primary; import-source backorders separately evidenced up to 45 days; supplier, provenance, origin, fitment, HS line, packing, quote price and margin verified per item |
| CP-02 Global market and keyword validation | 28 Dec–10 Jan | In Progress — adds 2025 WITS/UN Comtrade trade proxies for India-origin clutch/brake parts to Bangladesh, Sri Lanka and Kenya plus official destination import checks on 27 Dec; Souviks shipment ledger, exact vehicle/product fitment and full competitor/keyword evidence still incomplete | Screen markets across all regions using Souviks shipment/enquiry evidence, India-origin trade data, vehicle/product fitment, import demand, freight feasibility, compliance and keyword/SERP evidence; no fixed country cap; do not score from HS trade totals alone |
| CP-03 Global export architecture and RFQ | 11–24 Jan | In Progress — multilingual hub deployed; long-RFQ persistence fixed; PR #310 category links and PR #316 cache-version correction merged; end-to-end email/analytics and manual accessibility tests remain | English/Hindi/Bengali export pages; worldwide destination intake with 249 ISO suggestions; request-only Incoterm preference; rate-limited lead record before EmailJS; same-reference retry; 3,800-character lead-summary guard; translated privacy disclosures and explicit error/pending UI states; responsive, mailbox-delivery and staff privacy/accessibility evidence |
| CP-04 Product/content rollout | 25 Jan–7 Feb | In Progress — two internal buyer-guide drafts prepared; internal technical review and publication approval pending | Only approved SKU/product data published; two expert-reviewed technical guides; unique destination context; internal links; no unsupported technical or authorisation claims |
| CP-05 Technical SEO QA | 8–21 Feb | In Progress — live export-page crawl/metadata/sitemap checks passed; Google index and manual device/assistive QA still open | HTTP 200, indexable, self-canonical, correct sitemap, valid reciprocal hreflang only for genuinely equivalent language/region variants; avoid creating thin country clones, accurate schema, mobile RFQ, privacy/security, analytics and performance evidence |
| CP-06 Launch readiness | Before 22 Feb | Blocked — Union Bank route fell through; ICICI discussions are planned for the week beginning 4 Jan 2027. No AD Code issuance / ICEGATE registration evidence yet. | Commercial, product, compliance, fulfilment, digital and claims gates approved; bank-issued AD Code and active ICEGATE Foreign Remittance Account evidenced |
| CP-07 Controlled launch | 22 Feb–14 Mar | Not Started | Launch only after CP-06; baseline scorecard by market; end-to-end RFQ traceability |
| CP-08 Observation | 15 Mar–13 May | Not Started | Hold scope steady for ~60 days; weekly technical/indexing/RFQ failure review; monthly country, lead-quality, quotation, order and margin review |
| CP-09 Expansion decision | After observation | Not Started | Separate Continue / Scale / Hold / Stop decision for each market using qualified enquiries, quote-to-order, contribution margin and compliance/fulfilment evidence |

## CP-00 tasks

- [x] Confirm repository and default branch.
- [x] Create separate international work branch.
- [x] Retrieve and analyse archived 13 December GSC workbook.
- [x] Use connected website crawler to check proposed export URLs and existing B2B/import/Request a Part pages.
- [x] Identify canonical catalogue source and quantify missing export-readiness fields.
- [x] Capture initial Bangladesh/Sri Lanka competitor discovery and record evidence limits.
- [x] Confirm global scope, export commercial defaults and the separation from domestic PR #291.
- [x] Use authenticated Google Search Console and GA4 through Supermetrics for current reporting.
- [ ] Connect the same GSC/GA4 sources to OpenSEO only if its native SEO workflows are required.
- [x] Query production website CRM in aggregate: two older generic RFQs and eight domestic India/INR orders; no export shipment ledger exists in the website database tables reviewed.
- [ ] Reconcile source shipment/enquiry history by exact country, buyer type, product family, order value, freight mode and outcome.

## CP-03 tasks

- [x] Draft global export hub and reusable country-page architecture; first country briefs remain test cases, not a country restriction.
- [x] Specify export RFQ fields, workflow, analytics and acceptance tests.
- [x] Implement the multilingual export hub and separate worldwide RFQ form on PR #299; production availability verified on 25 December.
- [x] Add homepage export discovery and the 11 Incoterms® 2020 selector on PR #305.
- [x] Verify live export pages return HTTP 200, index/follow, self-canonical, emit reciprocal language alternatives and appear in the pages sitemap.
- [x] Apply production migration 20261225172118_export_rfq_unbounded_details and verify 5,001-character RFQ details are stored in full (25 December).
- [x] Merge PR #310 and verify contextual product-family links on the three localized export hubs.
- [x] Merge PR #316 to correct export JavaScript cache-version tokens.
- [ ] Complete approved end-to-end email delivery and lead-recording tests for all language variants, with receipt verified at info@souviks.co.in.
- [ ] Verify the GA4 generate_lead event in the correct production property after the approved RFQ test; it has not yet appeared in the last-28-day production-host event report.
- [ ] Complete mobile visual, keyboard and screen-reader review of all three language variants and RFQ success, pending, error and retry states.
- [ ] Confirm mailbox ownership, response SLA, staff privacy/access control and retention handling against the published Privacy Policy.
- [ ] Keep export fulfilment blocked on AD Code, SKU evidence and destination-level freight/compliance checks.

## CP-02 tasks

- [x] Add initial country-specific keyword hypotheses and global market research universe.
- [x] Complete first-pass competitor discovery for Kenya and selected Caribbean markets; the Caribbean examples are not confirmed Souviks shipment countries.
- [x] Capture 12 desktop Google SERP queries on 25 December across Bangladesh, Sri Lanka, Kenya and Trinidad & Tobago; record failed Trinidad queries and result limitations in live-technical-and-market-audit-2026-12-25.md.
- [x] Capture four mobile SERP samples across Bangladesh, Sri Lanka and Kenya; full reproducible first-two-page competitor reviews remain open.
- [x] Capture 3 additional page-one desktop SERP snapshots on 26 December for Kenya, Sri Lanka and Bangladesh; see live-serp-and-first-party-update-2026-12-26.md.
- [x] Capture initial national keyword-volume estimates for six candidate terms in Kenya and Sri Lanka; keyword difficulty/CPC and broader-country coverage remain incomplete.
- [x] Query GSC for country-specific product/vehicle search examples and record the low-volume query/page samples; do not misstate them as search volumes.
- [ ] Identify exact Caribbean destination countries/islands from Souviks shipment records.
- [ ] Complete full reproducible first-two-page SERP/competitor reviews for validated priority markets.
- [ ] Obtain country-specific keyword search volumes, trends, CPC and difficulty where available; no volume figures are claimed from the 25 December SERP samples.
- [ ] Build the globally ranked country/market ledger using actual shipment evidence, local vehicle fitment, SKU readiness, freight, compliance and contribution margin.

## Owner confirmations received — 23 December 2026

- [x] Main catalogue primary; imported-source backorder items allowed up to 45 days.
- [x] IEC active; as of the 23 December owner confirmation, AD Code work was in progress through the then-current bank route; that Union Bank route subsequently fell through on 1 January 2027 and ICICI is now the next discussion track. IGST payment followed by refund remains the owner's intended tax route, subject to accountant / broker confirmation.
- [x] Delhivery intended freight provider for courier, air and sea quotes, subject to lane checks.
- [x] INR/USD, SKU-specific MOQ, advance payment, 15-day validity, buyer-selectable feasible Incoterms.
- [x] info@souviks.co.in receives enquiries; Souvik monitors export enquiries, initial acknowledgement target is within two hours, and internal team verifies fitment.
- [ ] Add shipment-level data for every known international destination (country, date, SKU family, order value, buyer type, freight mode and outcome) to improve global market scoring.
- [ ] Confirm AD Code once registration is complete.

## CP-01 tasks

- [x] Generate a 30-record candidate pool from active catalogue rows.
- [x] Quantify the main-branch catalogue export-readiness baseline (2,295 records; weights, dimensions, fitment, source provenance, HSN status and pricing coverage).
- [x] Revalidate the existing 30-row candidate pool against the current main catalogue on 27 December: 30/30 are active with image and domestic price fields.
- [x] PR #328 records owner/accountant approval of the existing Indian eight-digit HSNs for all 30 pilot SKUs, dated 27 December 2026; FF5544 / SVKS000290 is explicitly 84212300. This is an Indian HSN approval, not a Customs ruling or destination-country tariff confirmation.
- [x] Reconcile candidate-pool reference metadata at aggregate level: 15/30 have a supplier/reference HSN difference; 3 have conflicting source HSNs; 0/30 have a normalized country-of-origin, supplier route, export MOQ or export price; packed weight/carton dimensions remain absent.
- [x] Review the 30 pilot SKUs against exact-source product and vehicle-fitment evidence in PR #328; remove unsupported public vehicle chips and preserve unresolved applications as technical notes or physical/label confirmation holds.
- [ ] Close remaining product identity/physical-marking conflicts before quoting affected SKUs.
- [ ] Verify supplier/stock availability, brand provenance and country of origin.
- [x] Record owner/accountant approval of the existing Indian HSN for all 30 pilot SKUs in PR #328; [ ] obtain destination-country national tariff-line, duty and import-control confirmation from each buyer's customs broker.
- [ ] Populate packed weight, dimensions, packaging and export quote economics.
- [ ] Business owner and product reviewer approve the final maximum-30 pilot.

## CP-04 tasks

- [x] Draft a buyer guide for clutch master-cylinder part identification and export RFQs; technical review pending.
- [x] Draft a buyer guide for air-brake/pneumatic part identification and export RFQs; technical review pending.
- [ ] Obtain internal fitment reviewer sign-off on terminology, evidence requirements, safety wording and examples.
- [ ] Obtain business-owner content approval before publishing either guide.
- [ ] Convert approved content into locale-specific pages only after technical/SEO review; do not publish thin country clones.
- [ ] Add a SKU-level origin, supplier route, packing, export price/MOQ, freight and margin register; the current catalogue has no country-of-origin field and only 32 verified manufacturer-weight records.

## Evidence refresh — 27 December 2026

- [x] Add 2025 WITS/UN Comtrade India-export evidence for clutch-parts HS 870893 and brake-system-parts HS 870839 flows to Bangladesh, Sri Lanka and Kenya.
- [x] Add country import/clearance checks from Bangladesh's National Trade Portal/NBR, Sri Lanka Customs, Kenya Revenue Authority and KEBS PVoC Manual v14.
- [x] Clarify that the Delhivery One parcel order guide describes Express/Deferred Express, while Delhivery's FY2024–25 annual report separately describes partner-supported FCL/LCL ocean freight on key routes.
- [x] Record that these are national HS trade proxies; no Souviks country score, SKU eligibility or duty quote is inferred from them.
- [ ] Reconcile actual Souviks shipment history by exact country/island, buyer, vehicle/product family, value, mode and outcome; the website CRM tables reviewed still contain no export shipment ledger.
- [ ] Verify Bangladesh's currently effective FY2026–27 tariff and full tax stack with the buyer's customs broker; the FY2025–26 NBR schedule is historical reference only.
- [ ] Obtain buyer/broker confirmation of Bangladesh IRC and product-specific import controls, Sri Lanka TIN/VAT/Customs importer status and tariff/permits, and Kenya PVoC/CoC applicability for each proposed item.
- [ ] Verify Delhivery International account activation (IEC/TAN, service agreement, seller KYC, pickup location and wallet) and obtain separate written air/sea quotes for named lanes; public network reach is not a booking guarantee.
- [ ] Complete product-level origin, supplier route, fitment, exact HS classification, packed weight/dimensions, MOQ, export price and margin evidence before assigning export-ready status.
- [ ] Keep CP-06 blocked until the India AD Code, product, payment/tax, carrier, buyer-importer and destination compliance gates pass.

## Export readiness register and post-launch measurement — 27 December 2026

- [x] Create the controlled 30-SKU export readiness register: [export-sku-readiness-register-2026-12-27.csv](export-sku-readiness-register-2026-12-27.csv). Every row remains HOLD until its product-level requirements are evidenced.
- [x] Record 27 December GA4 evidence from configured property 556058033 / G-FDLYP5QB8V: /en/exports has 2 sessions, 3 page views, 2 engaged sessions and form_start activity in 21–27 December; no generate_lead event or conversions were returned.
- [x] Check /hi/exports and /bn/exports in GA4: no pagePath rows were returned for the same window.
- [x] Query GSC performance for 25–27 December; no export page rows were returned, but the response was cached and is not URL Inspection evidence.
- [ ] Run owner-authorised production RFQ validation with CRM, mailbox and GA4 event checks; do not send a real buyer quotation or take payment.
- [ ] Obtain GSC URL Inspection results for all three locale pages through a connected inspection source.
- [ ] Renew/replace Supermetrics access before the trial-expiry notice interrupts ongoing reporting.

## Kenya buyer evidence — 27 December 2026

- [x] Recover a Kenya-linked Tata 407 buyer thread: buyer drawings for a brake booster received 16 December; Souviks' dispatch notice for booster and master cylinder sent 21 December; delivery expected by 28 December; additional parts list promised.
- [x] Inspect both customer-supplied hand drawings: booster Ø240 mm, 71.5 × 71.5 mm cabin-side mounting centres, 62 mm master-cylinder-side centre spacing and a 133 mm side-view dimension. This is not an OEM/tolerance-controlled drawing.
- [ ] Confirm delivery, actual consignee country/address, carrier and tracking evidence; obtain the promised additional Tata 407 parts list.
- [ ] Obtain installation feedback on booster and master cylinder before using the drawing as fitment or technical evidence.
- [ ] Reconcile the dispatch to invoice, packing list, transport document, export declaration/shipping bill or courier-export record, payment, Incoterm, declared value and AD Code/customs evidence. The email alone does not prove export clearance.
- [x] Record the 5 December Union Bank AD Code exception request; the connected mailbox search through 27 December found no written bank response. Owner confirmed on 1 January 2027 that discussions with Union Bank fell through; this route is closed for planning.
- [x] Record owner update on 27 December: AD Code work was expected to be resolved soon at that time. Superseded by the 1 January owner update that the Union Bank discussions fell through and ICICI is the next route.
- [ ] Confirm AD Code issuance / ICEGATE Foreign Remittance Account registration with bank or ICEGATE evidence; until confirmed, retain the AD Code gate as pending.

## Historical India AD Code / ICEGATE research — 27 December 2026

- [x] Historical check: ICEGATE's 13 October 2026 active INC/ADC bank list includes Union Bank. This does not keep Union Bank as an active Souviks route; the owner closed that route on 1 January 2027.
- [x] Check CBIC Circular 51/2026-Customs dated 1 December 2026: integrated banks can complete API-based account/IEC/PAN/AD Code verification; successful applications are auto-approved by ICEGATE. This does not override the bank's own policy or create an AD Code without bank-side issuance/mapping.
- [x] Confirm DGoS/ICES Advisory 10/2022: multiple AD Codes and associated accounts may be registered against one IEC, with each code registered at one Customs port and made available across Customs locations.
- [x] Confirm ECCS requires authorised couriers to enter a valid ICEGATE-registered AD Code for CBE/CSB filing; AD Code is not avoided simply by sending a parcel by courier.
- [x] Close the Union Bank escalation after the owner confirmed on 1 January 2027 that the discussion route fell through; no written response was found in the prior mailbox review.
- [x] Select ICICI Bank as the next bank discussion route for the week beginning 4 January 2027.
- [ ] Obtain ICICI's written decision on existing current-account eligibility, account-age restrictions / exception path, AD Code letter issuance, Trade One View activation, fees and service SLA.
- [ ] Confirm ICICI's active bank-integration workflow and obtain the bank-issued AD Code letter plus correct account / branch / IFSC / IEC / PAN mapping.
- [ ] Register the Foreign Remittance Account (AD Code) in ICEGATE and retain evidence of Customs status; keep Refund/Incentive Account as a separate check.
- [ ] Confirm separate ICEGATE Foreign Remittance Account (AD Code) and Refund/Incentive Account requirements with the accountant for the intended IGST-paid route.
- [ ] Reconcile the Kenya Tata 407 dispatch to actual AWB, CBE/CSB or shipping bill, LEO / customs clearance, exporter IEC, AD Code, invoice, packing list, payment route and proof of delivery before recording a compliant export.

## ICICI Bank discussion preparation — 1 January 2027

- [x] Record owner decision: Union Bank discussions fell through; ICICI is the next bank route, with talks expected during the week beginning 4 January 2027.
- [x] Verify ICEGATE's Active INC and ADC Bank List dated 13 October 2026 includes ICICI Bank Limited. Active-list inclusion is bank-integration evidence only; it is not approval for Souviks.
- [x] Verify ICICI's public Trade One View material says its dashboard can generate an AD Code letter, show trade status / due dates, track pending compliance and display inward remittances.
- [x] Verify ICICI's public trade-remittance material documents inward export proceeds, BIRC requests and an indicative export-document set (invoice, shipping bill, transport document and purpose code).
- [x] Prepare [ICICI Bank discussion checklist](icici-bank-discussion-checklist-2027-01-01.md).
- [ ] Confirm existing account eligibility, any minimum age / exception, balance requirement, fees and whether a new account is needed.
- [ ] Confirm bank-side issuance and ICEGATE Foreign Remittance Account registration; verify Customs status and selected port/location.
- [ ] Confirm separate Refund/Incentive Account requirements for the accountant-approved IGST-paid/refund route.
- [ ] Obtain written export-remittance, BIRC, EDPMS, advance-payment, courier / air / sea support and service-SLA details.
- [ ] Do not mark CP-06 complete or dispatch a new export until AD Code and Customs registration evidence, product readiness, destination compliance and lane-specific carrier confirmation pass.

## FEMA 2026 export proceeds — 27 December 2026

- [x] Recheck RBI's new FEMA 23(R)/2026-RB Regulations (effective 1 October 2026; amended 2 November 2026): EDF at export; nine-month goods realisation window; twelve months where invoiced and/or settled in INR; reasoned extension may be granted by AD.
- [x] Confirm export advance and proceeds must route through the same AD unless the exporter intimates both the existing and new AD banks of the change.
- [x] Review Union Bank's published Gist of SOP: the available six-month current-account control relates to import remittances, and the six-month customer relationship provision relates to a separate shipping-document regularisation case; neither establishes a blanket one-year AD Code issuance rule.
- [x] Archive Union Bank's reported one-year restriction as historical only; do not treat it as a government rule or assume it applies to ICICI.
- [ ] Ask ICICI for its current published trade-export SOP and written account-tenure / AD Code issuance criteria.
- [ ] Apply the correct realisation deadline (nine months or INR case twelve months) and designated AD monitoring to every export quotation and receivable tracker, with accountant validation.

## Product-condition policy — 28 December 2026

- [x] Confirm Souviks supplies new products only; unused-labelled, remanufactured, reconditioned, repaired, used, second-hand, mixed-condition and all other non-new products are not offered, quoted or accepted.
- [x] Remove buyer-selected condition capture from all three export RFQ locales, CRM lead details, staff email and WhatsApp recovery.
- [x] Add a fixed new-product-only notice to all three export RFQ locales and include the new-only declaration in staff-facing RFQ records and notifications.
- [ ] Verify supplier/manufacturer evidence that each candidate SKU is new; catalogue stock labels alone do not prove physical stock or condition.
- [ ] Keep all 30 SKU candidates on HOLD until origin, fitment, supplier route, customs classification and named-lane evidence is complete.


## Global no-go rule

No page copy, schema or sales response may claim product availability, origin, vehicle compatibility, authorisation, shipping coverage, delivery time, landed duty or DDP service unless the claim is supported by current evidence and approved. The live launch also depends on the compliance and fulfilment checks; a website being technically ready cannot override them.

## Global scope rule

- [x] No continent or country is excluded from initial export enquiry intake by default.
- [x] Kenya and Caribbean are examples of international business, not a market cap.
- [ ] Global country ranking and launch sequence must be evidence-led.
- [ ] Never equate Delhivery's advertised country/territory reach with guaranteed availability for every product, mode or Incoterm.
- [ ] Do not mass-generate country, vehicle or product pages. Each indexable country page requires unique local buyer context and a validated fulfilment proposition.

## Evidence refresh — 26 December 2026

- [x] Record new Kenya, Sri Lanka and Bangladesh page-one SERP samples and limited Kenya/Sri Lanka keyword metrics in [Live SERP and first-party evidence update — 26 December 2026](live-serp-and-first-party-update-2026-12-26.md).
- [x] Confirm reporting cutoff: finalized GSC/GA4 data through 23 December predates the 25 December export-page launch; the missing export URL rows are not post-launch performance evidence.
- [x] Confirm website CRM evidence: two historical generic RFQs and eight domestic orders, with no export shipment ledger in the queried tables.
- [ ] Run an approved post-launch RFQ and verify the database lead, notification inbox and GA4 event before declaring the export conversion loop operational.
- [ ] Re-run GSC/GA4 landing-page reporting after crawl/indexation and a sufficient post-launch observation period.
