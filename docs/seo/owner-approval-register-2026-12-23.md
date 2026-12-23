# SEO 2027 — owner approval register

**Updated:** 23 December 2026  
**Working PR:** #291 — Draft  
**Purpose:** record decisions that require business-owner or qualified technical sign-off. A CI pass, generated preview or editorial draft is not an approval.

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

**Proposed conservative default — not yet approved:**

- Keep Souviks internal stock codes (the `SVKS...` identifiers) out of visible website copy, downloadable catalogues, product flyers and social graphics unless the owner approves a specific use.
- Show a manufacturer part number or OEM reference only when the exact value is supported by a current manufacturer catalogue, supplier product master, physical label or invoice and the owner approves that public format.
- Do not label an alternate/cross-reference as an MPN or OE number unless the source establishes that relationship.
- Treat the feed's private item `id` separately from customer-visible part-number copy; never populate `mpn` with an internal SKU or an unverified cross-reference.

Owner decision required for each format:

| Format | Proposed treatment | Decision |
|---|---|---|
| Website product detail pages | Verified manufacturer/OEM reference only; no internal SVKS stock code in visible copy | Awaiting approval |
| Search snippets / social metadata | Do not add a part reference unless it is verified and the owner wants it indexed | Awaiting approval |
| Downloadable product catalogues / PDFs | Suppress internal SKUs; show verified manufacturer references only if explicitly approved | Awaiting approval |
| Product flyers / social graphics | Suppress internal SKUs and part references by default; make exceptions product-by-product | Awaiting approval |
| Technical guides | Use references only where required for explanation, sourced and approved for disclosure | Awaiting approval |

## 3. Priority commercial landing-page content

The first five category landing pages in the current SEO programme are:

1. Filters
2. Brakes
3. Bearings
4. Clutch Parts
5. Suspension & Steering

The staged work includes category-specific introductions, descriptions, metadata and gallery navigation. English/Hindi/Bengali output is generated, but generated content and passing regression tests do not equal business approval. Owner approval is required for the visible first-screen wording and the fitment/application caveats on each page. English title overrides remain limited to the previously approved scope; do not expand H1 changes without approval.

| Page | Content approval | Fitment/application review |
|---|---|---|
| Filters | Awaiting owner approval | Awaiting technical review of filter-type and application wording |
| Brakes | Awaiting owner approval | Awaiting technical review; safety-related claims require exact source |
| Bearings | Awaiting owner approval | Awaiting technical review of component groups and applications |
| Clutch Parts | Awaiting owner approval | Awaiting technical review of component groups and applications |
| Suspension & Steering | Awaiting owner approval | Awaiting technical review; do not imply Souviks manufactures parts or stocks a separate steering-yoke line |

## 4. Knowledge Centre technical content

Four internal editorial drafts are prepared but not approved for publication:

- Commercial Vehicle Air-Brake Systems: Components and Part Identification
- Truck and Bus Filters: Air, Fuel, Oil and Water Separation
- Commercial Vehicle Clutch Systems: Components and Part Identification
- Commercial Vehicle Suspension and Steering: Components and Part Identification

Each guide requires its named technical reviewer, source/diagram permissions, fact and fitment review, part-number disclosure decision, internal-link review and final owner publication approval. Keep all four drafts internal until the relevant sign-offs are recorded.

## 5. Outreach and external spend

**Current committed budget: ₹0.** No membership, event, sponsored placement, backlink tool, external research, design supplier or paid partnership spend is authorised by this register.

Owner approval required:
- One-time and monthly cap (INR), separately;
- permitted cost categories (memberships, events, research/backlink tools, design, sponsorship/partner co-marketing);
- any excluded channels or vendors;
- whether the cap includes taxes and foreign-currency charges.

No paid links, PBNs, bulk-link schemes or payment-for-followed-link arrangements are proposed. Prospect contact and spend remain approval-gated.

## 6. Export-market SEO priority

**Proposed default — keep export SEO secondary** until country-specific fulfilment, freight quotations, customs/duties, payment collection, returns, warranty/support, language and product-compatibility workflows are ready.

A dedicated export campaign needs owner approval of the target country/countries and confirmation that Souviks can quote and fulfil them consistently. A historical overseas enquiry by itself is not proof of market readiness.

## 7. Decision close-out rule

Do not mark any item above complete based on this register alone. Record the decision date, approver, exact scope, any conditions and supporting source. Technical claims additionally need the reviewer and source reference. No public content, outbound partnership contact, spending, Merchant Center activation or production release is authorised by creating this document.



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
