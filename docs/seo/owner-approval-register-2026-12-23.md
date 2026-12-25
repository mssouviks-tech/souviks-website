# SEO 2027 — owner approval register

**Updated:** 25 December 2026
**Working PR:** #291 — Draft
**Purpose:** record decisions that require business-owner or qualified technical sign-off. The owner decisions dated 25 December 2026 below supersede earlier `Awaiting owner approval` statuses; separate technical-evidence, named-reviewer and automated release gates remain.

## 1. Technical reviewers

No named subject-matter reviewers are recorded yet. A reviewer must be qualified in the subject being checked, review the cited source material and sign off the exact claims and diagrams before publication.

| Resource | Required reviewer expertise | Current status |
|---|---|---|
| Commercial-vehicle air-brake systems | Heavy commercial-vehicle pneumatic braking / brake-system technician or engineer | Awaiting name and sign-off |
| Truck and bus filtration | Commercial-vehicle engine / filtration specialist able to validate filter family, media and exact application evidence | Awaiting name and sign-off |
| Clutch systems | Heavy-vehicle clutch / driveline technician or engineer | Awaiting name and sign-off |
| Suspension and steering | Commercial-vehicle chassis, steering and suspension specialist | Awaiting name and sign-off |

The same person may cover more than one resource only where their experience genuinely covers it. Do not invent reviewer credentials or publish reviewer names without permission.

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

## 4. Knowledge Centre technical content

**Owner decision — approved 25 December 2026:** The four technical guide drafts are approved by the business owner for continued publication preparation:

- Commercial Vehicle Air-Brake Systems: Components and Part Identification
- Truck and Bus Filters: Air, Fuel, Oil and Water Separation
- Commercial Vehicle Clutch Systems: Components and Part Identification
- Commercial Vehicle Suspension and Steering: Components and Fitment

The approval is not a substitute for independent technical review. Each guide still requires a named qualified reviewer, manufacturer/source verification, rights/permission for diagrams and assets, application/fitment checks, internal-link and publication QA. Do not publish technical claims or index the guides until those checks are complete.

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
- Named qualified technical reviewers for the four guides and safety/fitment claims.
- Exact source verification and product-level fitment checks where required.
- Rights/permissions for diagrams, photos and partner assets.
- All applicable catalogue generation, regression, accessibility, security, performance, preview and release-gate checks.
- Any paid activity, which requires a new budget approval.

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
