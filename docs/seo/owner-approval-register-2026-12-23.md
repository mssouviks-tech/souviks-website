# SEO 2027 — owner approval register

**Updated:** 25 December 2026
**Working PR:** #291 — Draft
**Purpose:** record business-owner decisions, named internal source-review responsibility and technical/release evidence gates. The owner decisions dated 25 December 2026 supersede earlier `Awaiting owner approval` statuses; Souvik Sadhu's assigned claim-by-claim source review and the automated release gates remain outstanding.

## 1. Named reviewer and public-source standard

**Owner instruction — 25 December 2026:** Use publicly available manufacturer and recognised technical-source information for the four Knowledge Centre guides and the remaining source-led content reviews. The named Souviks reviewer for these resources is **Souvik Sadhu, Procurement Head**.

**Assigned review scope:** source traceability and currency; accurate use of publicly documented component terminology; part-number and identifier labels; procurement/buyer identification steps; and relevance of links to Souviks catalogue records. Each factual technical statement must be traceable to a cited public source or be removed/qualified.

This is an internal procurement and evidence review assignment. It does **not** represent Souvik Sadhu as a mechanical engineer, workshop technician, manufacturer representative or independent engineering certifier. The current guides are limited to high-level component education and buyer part-identification guidance. They must not include repair instructions, torque/pressure settings, adjustment procedures, diagnostic thresholds or a vehicle-specific fitment conclusion unless the exact vehicle/component manufacturer's public documentation explicitly supports it. Where that evidence is not publicly available, state the limitation and direct the reader to the relevant manufacturer or qualified service provider.

| Resource | Named Souviks reviewer | Public-source basis | Current status |
|---|---|---|---|
| Commercial-vehicle air-brake systems | Souvik Sadhu, Procurement Head | ZF Commercial Vehicle Solutions air-dryer and brake-chamber product literature; ZF CV literature/download centre | Assigned; claim-by-claim source review pending |
| Truck and bus filtration | Souvik Sadhu, Procurement Head | Cummins/Fleetguard product-family information; Donaldson public filtration technical material | Assigned; claim-by-claim source review pending |
| Clutch systems | Souvik Sadhu, Procurement Head | Valeo commercial-vehicle clutch literature; ZF Aftermarket truck clutch portfolio | Assigned; claim-by-claim source review pending |
| Suspension and steering | Souvik Sadhu, Procurement Head | ZF Aftermarket commercial-vehicle steering and chassis portfolio and public service information | Assigned; claim-by-claim source review pending |

Public availability does not grant permission to reproduce manufacturer diagrams, photographs, tables or substantial text. Link to the source and write an original summary; use third-party assets only with explicit permission or an appropriate licence. If a future draft expands into safety-critical repair or installation procedures, obtain a suitably qualified specialist review before publication.

## 2. Public part-number and reference disclosure

**Owner decision — approved 25 December 2026:** Any verified customer-facing part number may be used in public Souviks content, with no numerical cap on how many references appear. This includes manufacturer part numbers, OEM references, alternate references and cross-references across product pages, search metadata, catalogues and technical guides.

Accuracy controls remain mandatory:
- Use the correct label for each identifier. Do not present an OEM/alternate/cross-reference as the manufacturer MPN unless the source establishes that relationship.
- Verify the exact identifier against a current manufacturer catalogue, supplier product master, physical label or invoice.
- Keep internal Souviks stock IDs distinct from manufacturer part numbers; never place an internal SKU in Product JSON-LD `mpn`.
- Existing format-specific design instructions remain in force where they deliberately omit part numbers (for example, the currently approved product-flyer layout).

| Format | Owner decision |
|---|---|
| Website product detail pages | Approved: use verified relevant part numbers and references without a count cap. |
| Search snippets / social metadata | Approved: use verified relevant references where they improve identification and intent. |
| Downloadable product catalogues / PDFs | Approved: use verified relevant part numbers and cross-references without a count cap. |
| Product flyers / social graphics | General disclosure is approved; retain the existing approved flyer format's no-part-number design unless the flyer format is separately changed. |
| Technical guides | Approved: use verified relevant references where useful; retain source and identity labels. |

## 3. Priority commercial landing-page content

**Owner decision — approved 25 December 2026:** The proposed page content for the seven priority landing pages is approved. The five priority category H1 rewrites are also approved for the English pages.

| Category page | Approved English H1 |
|---|---|
| Filters | Commercial Vehicle Filters |
| Brakes | Truck & Bus Brake Components |
| Bearings | Commercial Vehicle Bearings |
| Clutch Parts | Truck Clutch Parts & Components |
| Suspension & Steering | Truck Suspension & Steering Parts |

The five category H1 overrides are enabled through `assets/data/categories.json`; Hindi and Bengali H1s remain unchanged. The title/meta/first-screen content approvals cover Filters, Suspension & Steering, TVS Girling, Tata Genuine Parts, Tata Signa, Tata LPT and Tata Ace.

| Page | Owner content approval | Remaining technical review |
|---|---|---|
| Filters | Approved | Verify only source-specific filter-type/application claims. |
| Brakes | Approved | Safety-related claims require exact source and qualified review. |
| Bearings | Approved | Verify component groups and application claims. |
| Clutch Parts | Approved | Verify component groups and application claims. |
| Suspension & Steering | Approved | Safety-related fitment claims require exact source and qualified review; no unsupported manufacturing/yoke claims. |
| TVS Girling | Approved | Verify product-level application claims. |
| Tata Genuine Parts | Approved | Preserve exact product identity; no unsupported authorisation wording. |
| Tata Signa | Approved | Retain variant/year/engine/axle confirmation. |
| Tata LPT | Approved | Owner-approved family-level additions for SVKS000482 and SVKS000484; exact variant confirmation remains required. |
| Tata Ace | Approved | Preserve exact model/variant-level application caveats. |

**Tata LPT decision — 25 December 2026:** Keep SVKS000482 (TVS Girling 29068117) and SVKS000484 (TVS Girling 29068161) as separate products and add Tata LPT as an additional family-level catalogue application for both. Preserve SVKS000482's existing Tata 2515 and Tata 3515 applications. This owner-approved page mapping is not a blanket fitment statement for every LPT series or variant; exact series/model, year, engine and installation position must still be checked before supply.

**Implementation in PR #291:** The canonical overlay script now validates the approval manifest, exact SKU/brand/part-number identity and source-bounded descriptions before applying the two family-level labels. It is invoked by the product builder and by both the Draft preview and main catalogue publication workflows. The main publisher also runs the three-locale TVS Girling 29068161/29068117 fitment guard and approved category rendered-output regression. The expected Tata LPT candidate count is **262**, compared with the pre-overlay count of **260**. This implementation is committed; generated-output validation on the latest head remains pending.

## 4. Knowledge Centre technical content

**Owner decision — approved 25 December 2026:** The four technical guide drafts are approved by the business owner for continued publication preparation:

- Commercial Vehicle Air-Brake Systems: Components and Part Identification
- Truck and Bus Filters: Air, Fuel, Oil and Water Separation
- Commercial Vehicle Clutch Systems: Components and Part Identification
- Commercial Vehicle Suspension and Steering: Components and Fitment

The named internal reviewer is Souvik Sadhu, Procurement Head. The guides must be based on publicly accessible manufacturer/recognised technical sources, with each factual claim checked against the cited material. The review scope is procurement/source traceability, terminology, identifier handling, buyer guidance and catalogue-link relevance; it is not engineering certification. Keep the guides educational and non-procedural. Exact vehicle fitment, repair, installation, adjustment or safety-performance claims must be supported by the exact manufacturer documentation and, where the claim requires professional judgement, a suitably qualified specialist. Do not reproduce third-party diagrams or photos without permission. Source review and publication QA remain pending; the owner approval itself does not mean those reviews have been completed.

## 5. Outreach and external spend

**Current committed cash budget: ₹0.** The owner has accepted all partnership avenues and the prospects in the existing outreach pack in principle and approved non-paid initial outreach.

- Non-paid conversations, editorial submissions, technical collaborations and no-cost directory/partner enquiries may be pursued with all qualified prospects in the outreach pack.
- No membership fee, event fee, sponsorship, paid placement, paid tool, travel, design supplier, research spend or other cash commitment is authorised.
- If a prospect requires payment, pause and obtain a separate budget decision before proceeding.
- Do not promise or imply a followed backlink, endorsement, stockist status or formal manufacturer authorisation. Counterparty consent is required before using its name, logo, diagrams, quotes, photos or testimonials.
- No purchased ranking links, PBNs, bulk link schemes or pay-for-followed-link activity.

## 6. Export-market SEO priority

**Owner decision — approved 25 December 2026:** The proposed export-market priority is approved with a global horizon. Do not restrict the SEO or partnership programme to Kenya, the Caribbean or any other example market; those are examples, not an exhaustive country list.

Market sequencing and public content must continue to reflect actual product compatibility, export quotation capability, freight, customs/duties, payment collection, returns, warranty and support readiness. This SEO approval does not create an export-service promise or bypass operational controls.

## 7. Business identity and decision close-out

**Business identity — owner confirmed correct on 25 December 2026:** Current public business identity details, including address, contact information and opening hours, are confirmed as accurate. This is owner confirmation; it does not represent a Google Business Profile edit.

The owner approvals recorded on 25 December 2026 close the owner-decision gates for priority page content, English category H1s, the keyword-to-URL strategy, four guide drafts, public part-number disclosure, export-market priority, no-cost partnership outreach and public business identity.

Still open:
- Souvik Sadhu's assigned public-source and claim-by-claim review of the four guides and remaining source-led content.
- Exact manufacturer/supplier evidence for product-level fitment wherever a customer-facing application is stated; do not infer missing applications.
- A suitably qualified specialist review only if content expands beyond non-procedural buyer education into technical repair, installation, adjustment or safety-performance advice.
- Rights/permissions for third-party diagrams, photos and partner assets; public access alone is not reuse permission.
- All applicable catalogue generation, regression, accessibility, security, performance, preview and release-gate checks.
- Any paid activity, which remains unauthorised under the current ₹0 cash budget and requires a new budget approval.

Do not mark technical or CI gates complete based only on owner approval. No production release, merge, payment or external commitment is authorised by this register alone.

## 8. Merchant Center availability and India shipping approval

The generated audit finds only 111 of the current 2,280 active products with an explicit recognised availability value. The historical 19 December 2026 confirmation applied to a smaller 2,083-record snapshot and is not silently extended to the present catalogue.

Owner decision required:
- approve a product-ID-level reconciliation of the previous availability confirmation against the current 2,280 active records;
- confirm which records may be declared `InStock` and which must be enquiry-only/out of stock;
- approve an India shipping-rate approach based on validated packed weight plus state/region or postal-code destinations;
- approve postcode coverage/exclusions, oversized/freight shipping labels and any buffer where actual customer costs cannot be matched exactly;
- approve handling/transit business days and the policy for products whose freight cannot be represented accurately;
- confirm Merchant Center's return-policy text/settings match the public returns policy.

**Proposed operational default:** do not activate a product in free listings unless both its offer price/availability and its India shipping coverage are truthful. Keep products with no positive selling price enquiry-only. Keep unusual/oversized products out of free listings until an accurate freight rule is documented. These are recommendations, not owner approvals.
