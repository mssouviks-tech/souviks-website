# Souviks International Export SEO — Working Programme

**Foundation period:** 14 December 2026 – 14 March 2027 (90-day build)  
**Observation:** 15 March – 13 May 2027 (approximately 60 days)  
**Strategy source:** International SEO.pdf, prepared 13 December 2026.  
**Repository:** mssouviks-tech/souviks-website  
**Current documentation branch:** docs/international-seo-live-audit-2026-12-25

## Scope lock

- Strategic ambition: make Souviks an international commercial-vehicle parts sourcing and supply business serving qualified buyers around the world. No continent or country is excluded from enquiry intake by default.
- Kenya and Caribbean shipments are examples of existing international activity, not geographic boundaries or the complete target-market list. Bangladesh and Sri Lanka are also research cases, not the only target countries.
- Customer-facing RFQ intake should accept destination countries globally. Every order remains subject to SKU eligibility, supplier availability, export/import compliance, payment, freight serviceability and commercial approval.
- Website: one global export hub and global RFQ journey. Add country or language pages only where unique buyer demand, product fitment, local context and operational evidence justify them.
- **Export-page language targeting:** retain the current /en/, /hi/ and /bn/ URL prefixes; do not create /en-IN/, /hi-IN/ or /bn-IN/ paths merely to express a regional hreflang target. The export hub is intended for buyers worldwide, so its English version uses hreflang="en" and is the x-default. Its Hindi and Bengali alternatives use hreflang="hi-IN" and hreflang="bn-IN" because those translations target Indian-language audiences. Keep these alternate links reciprocal and self-referential. The domestic India-targeted SEO cluster in PR #291 is a separate content/intent cluster; do not force the export English page to en-IN or mix alternate URLs between clusters.
- The source strategy's Bangladesh/Sri Lanka-only restriction applies to its initial 90-day controlled SEO pilot, not to the long-term company ambition. Preserve its quality gates and staged execution; use the current phase to build global readiness and a global market-prioritisation pipeline.
- Product scope: main active catalogue is primary source; eligible imported-source engine and other parts may be offered on backorder with a maximum stated sourcing lead time of up to 45 days, subject to confirmation per item.
- Commercial model: RFQ and written quotation in INR or USD; SKU-specific MOQ; advance payment; 15-day quote validity; buyer-selectable Incoterms subject to Souviks' ability to fulfil the selected term and a named place.
- Freight: Delhivery is the intended freight partner. Explore courier, air and sea quotations globally, but verify destination, service, product acceptance, mode, transit estimate, customs handling and rate for each shipment before promising fulfilment. Public Delhivery materials describe international parcel coverage across 220+ countries/territories; this does not prove every product/mode is available to every destination.
- Export compliance: IEC active; AD Code registration in process; GST route is payment of IGST followed by refund. Do not imply AD Code readiness until registration is complete.
- Fitment: Souviks internal team owns fitment verification.
- RFQ receiving owner: info@souviks.co.in.
- This workstream is separate from PR 291 (domestic SEO). Do not move export changes into PR 291.

## Owner confirmations received (23 December 2026)

- Main catalogue is the primary product source.
- Imported-source engine and other parts may be backordered with a lead time up to 45 days; quote and page wording must clearly distinguish this from stocked items.
- IEC active; AD Code in process.
- GST export treatment: IGST payment followed by refund.
- Delhivery handles freight quotes across courier, air and sea, with broad port/city coverage; verify each lane.
- Quote currency INR/USD; SKU-specific MOQ; advance payment; 15-day validity; Incoterms selected by buyer from the terms Souviks can actually fulfil.
- info@souviks.co.in receives enquiries; internal Souviks team verifies fitment.
- Keyword prioritisation delegated to the SEO workstream.

## Current status — 25 December 2026

The first export-facing release is now live; the historical 13 December baseline below records what existed before implementation and is not the current website state.

- PR #299 merged the worldwide export landing page and RFQ for English, Hindi and Bengali: /en/exports, /hi/exports, /bn/exports.
- PR #305 added homepage discovery for all three languages, corrected RFQ privacy-checkbox sizing and supplied the complete Incoterms® 2020 selector with request-only guidance.
- A live production smoke test on 25 December confirmed that the English, Hindi and Bengali homepages each link to their matching export hub. All three export pages return HTTP 200, are index/follow and self-canonical, expose the localized RFQ and destination/parts/notes/consent fields, and present all 11 Incoterms® 2020 rules plus a “Please advise” option. This was a non-submitting HTML/mobile-user-agent check; it does not count as keyboard, screen-reader, email-delivery or visual layout approval.
- Live production checks on 25 December confirm all three export pages return HTTP 200, are indexable, self-canonical, use reciprocal hreflang alternates, have localized WebPage/BreadcrumbList schema and appear in the live pages sitemap.
- The current hreflang mapping is intentional: global English (en and x-default), Indian Hindi (hi-IN) and Indian Bengali (bn-IN). Do not change this to bn-BD or en-IN without a genuinely localized regional page and an approved architecture decision.
- Live country-level desktop and mobile SERP samples were captured for Bangladesh, Sri Lanka and Kenya, plus an initial Trinidad & Tobago sample. The research is a discovery sample, not a full first-two-page competitor audit or search-volume study. See [Live technical and market audit — 25 December 2026](live-technical-and-market-audit-2026-12-25.md).
- Current GSC and GA4 are authenticated through Supermetrics. The correct GA4 property is 556058033, measurement ID G-FDLYP5QB8V (the ID configured in the site runtime). The GSC country totals and production-host GA4 findings are all-site signals, not export page performance. Export URLs have no measurable landing-page rows in the last 28 days; no generate_lead event has yet been observed in the production-host event list.
- Production RFQ persistence was fixed on 25 December: Supabase migration 20261225172118_export_rfq_unbounded_details removes the stale 4,000-character truncation. A 5,001-character test payload was stored and verified, then removed. The repository migration filename/specification are synchronized in PR #309.
- The current 25 December main catalogue snapshot contains 2,295 records (2,280 active). HSN/GST coverage exists, but source verification, origin, fitment approval, packing, export price and freight fields remain incomplete. See [SKU export-readiness baseline — 25 December 2026](sku-export-readiness-baseline-2026-12-25.md).
- PR #311 fixed the Cloudflare Pages output-directory mismatch and was merged on 26 December 2026. Its Cloudflare preview succeeded, and the root page, all three export hubs, product catalogue JSON, sitemap and OpenAPI catalogue returned HTTP 200 in the deployed preview. The build now generates `dist/` from an explicit public-file allowlist while keeping Cloudflare Functions at repository root.
- PRs #308, #309 and #310 are merged. PR #310's localized product-family links are live; PR #316 subsequently corrected the export JavaScript cache tokens. See [Preview deployment audit — 25 December 2026](preview-deployment-audit-2026-12-25.md).
- Two buyer-guide drafts (clutch master-cylinder identification and air-brake/pneumatic parts identification) are prepared for internal technical review only. They are not public pages; see [Content rollout drafts — 25 December 2026](content-rollout-drafts-2026-12-25.md).
- Kenya and Caribbean remain the first markets for deeper validation because Souviks' prior shipments have been owner-confirmed; the exact Caribbean country/island names are not yet in the research record. Bangladesh and Sri Lanka remain the controlled pilot markets.
- This is not final market validation. Mobile SERP samples exist, but full competitor reviews and country search volumes remain open. Exact shipment history, destination serviceability, approved SKU evidence, Google URL Inspection, live RFQ/email and GA4 event testing, and manual accessibility review also remain open.
- PR #291 is domestic SEO and is not part of this international workstream.
- No country-specific landing pages have been published. No external outreach, paid placement or new market promise has been initiated.

## Evidence refresh — 26 December 2026

- PR #310 is merged: all three localized export hubs now include contextual product-family links. PR #316 is merged: the export JavaScript cache-version tokens are corrected. PRs #299, #305 and #309 remain the deployed foundation for localized export RFQ intake, homepage discovery/Incoterms selection and long RFQ-detail persistence.
- A further three page-one desktop SERPs were sampled on 26 December for Kenya, Sri Lanka and Bangladesh. Limited national keyword-volume metrics were obtained for six terms in Kenya and Sri Lanka only. These are discovery evidence, not a complete competitor audit or validated market ranking. See [Live SERP and first-party evidence update — 26 December 2026](live-serp-and-first-party-update-2026-12-26.md).
- On 27 December, the live Bangladesh NBR operative tariff portal was checked for 87083000 (brakes) and 87089300 (clutches); both currently display a 64.25% TTI. This is a dated tariff-portal observation, not a customer landed-cost quote; the destination broker must confirm exact HS scope and assessable value.
- The existing 30-SKU screening pool was rechecked against main catalogue: all 30 remain active with image and domestic price fields, but all 30 still have non-final HSN status (17 provisional, 13 review_required). Fifteen have a supplier/reference HSN difference and three have conflicting source codes. Country of origin, supplier route, export MOQ/price and packed weights/dimensions remain absent; no candidate is approved for export. See [Market trade evidence and fulfilment gates — 27 December 2026](market-trade-and-fulfilment-gates-2026-12-27.md).
- Finalized GSC and GA4 reporting for 26 November–23 December contains no export-hub landing rows. This date window ends before the export hubs went live on 25 December, so it cannot establish post-launch performance. Begin launch measurement after crawling/indexing and a controlled RFQ test.
- The production website CRM has two older generic RFQ records and eight domestic India/INR orders in the tables reviewed; it has no export shipment ledger. Exact Caribbean destination names and export conversion rates must come from the source shipment records, not inference.
- Supermetrics remains authenticated for GSC and GA4, but its trial-expiry notice says access ends in two days as of this snapshot. The separate OpenSEO project's native GSC and GA4 integrations are disconnected. Preserve/export the required reporting data or renew/connect the integrations before the current reporting access lapses.

## Evidence refresh — 27 December 2026

- Added 2025 WITS/UN Comtrade product-line evidence for India-origin exports of clutch parts (870893) and brake-system parts (870839) to Bangladesh, Sri Lanka and Kenya, plus Kenya's reported import baseline. These data are broad HS-level trade proxies, not Souviks sales, truck-only demand or SKU approvals.
- The trade signals support deeper product-family validation in Bangladesh and Sri Lanka and reinforce the need to reconcile the owner's Kenya shipment history. No country score is assigned and Caribbean remains unranked until exact island/country shipment records are recovered.
- Added destination-side import gates: Bangladesh importer/IRC and current tariff confirmation; Sri Lanka TIN/VAT/Customs registration and item-level tariff/permit check; Kenya clearing-agent documentation and SKU-level KEBS PVoC applicability.
- Clarified Delhivery's account activation checklist and the distinction between its documented in-platform parcel workflow (Express / Deferred Express) and its broader partner-supported FCL/LCL ocean-freight capability. Souviks' actual account activation and each lane still require written verification.
- Confirmed that the latest website CRM evidence still contains no export shipment ledger. The owner-confirmed prior international activity must be reconciled from source shipment records; country and product performance must not be inferred from national trade totals.
- No public export-page claims, country pages, delivery promises or DDP terms were changed by this research. See [Market trade evidence and fulfilment gates — 27 December 2026](market-trade-and-fulfilment-gates-2026-12-27.md).

- Post-launch GA4 query (21–27 Dec, property 556058033 / G-FDLYP5QB8V): /en/exports recorded 2 sessions, 3 page views and 2 engaged sessions, with form_start activity; no generate_lead or conversion event was returned. /hi/exports and /bn/exports returned no pagePath rows. GSC 25–27 Dec returned no export page rows from cached data; this is not an indexing verdict. See [Market trade evidence and fulfilment gates — 27 December 2026](market-trade-and-fulfilment-gates-2026-12-27.md).

## Evidence refresh — Kenya buyer activity, 27 December 2026

- A 16–21 December connected-mailbox thread documents one Kenya-linked buyer case for a Tata 407 brake booster and master cylinder: customer drawings received 16 December, dispatch notification sent 21 December, ETA by 28 December, and a further parts list promised. The drawings are customer fitment references, not controlled OEM specifications.
- This is evidence of an active buyer relationship and a dispatch notice, not yet a verified Kenya customs export or delivery: destination address, carrier, invoice, export declaration, Incoterm, value and post-installation fitment confirmation were not present in the email thread reviewed.
- Kenya should therefore be treated as the most actionable account follow-up market. The promised additional Tata 407 parts list and installation feedback should be used for the first customer-backed pilot, subject to SKU-level export holds. See [Market trade evidence and fulfilment gates — 27 December 2026](market-trade-and-fulfilment-gates-2026-12-27.md).

## India-side AD Code resolution update — 27 December 2026

- ICEGATE's 13 October 2026 active INC/ADC bank list includes Union Bank; the bank is listed as integrated, but this does not mean it has approved Souviks' account or AD Code.
- CBIC Circular 51/2026-Customs dated 1 December 2026 sets out API-based verification of bank account, account-holder, IFSC, AD Code (where applicable) and IEC/PAN linkage for integrated banks. Union Bank should be asked to verify the existing account through this route and state the exact bank-side reason for the one-year tenure restriction.
- CBIC/DGoS Advisory 10/2022 allows multiple AD Codes / associated accounts against one IEC and confirms registration of each AD Code at one Customs port for use across Customs locations. A second AD bank is therefore a possible contingency, subject to bank KYC, account terms, owner approval and correct proceeds routing.
- Courier exports also have an AD Code requirement: ECCS requires an authorised courier to enter a valid ICEGATE-registered AD Code when filing CBE/CSB. The Kenya Tata 407 dispatch must therefore be reconciled to the actual courier filing and bank code before it is treated as a compliant export shipment.
- See [AD Code bank resolution and courier gate — 27 December 2026](ad-code-bank-resolution-2026-12-27.md). No bank account, public export claim or customer shipment has been changed by this research.

- RBI FEMA 23(R)/2026-RB (effective 1 October 2026; amended through 2 November): goods-export proceeds normally have a nine-month realisation/repatriation window, or twelve months where invoiced and/or settled in INR; an AD may extend on a reasoned request. Export advances and proceeds route through the same AD unless both banks are notified of a change.
- Union Bank's published export/import SOP search did not identify a blanket one-year account-age rule for AD Code registration. It does contain a six-month current-account control in a separate import-remittance section and a six-month regular-customer condition for a distinct export-document regularisation scenario. Neither proves the Souviks AD Code issue is resolved; request the exact bank policy clause and API validation result.

## Souviks new-product-only condition policy — 28 December 2026

- Souviks supplies new products only. Products described as unused, remanufactured, reconditioned, repaired, used, second-hand, mixed-condition or any other non-new condition are not offered, quoted or accepted.
- International export RFQs must be for new products. Destination-specific exceptions that may permit imports of used parts do not create a Souviks supply route.


## First audit findings (13 December 2026 — historical baseline)

1. The proposed /en/exports/ hub and the initial Bangladesh/Sri Lanka country-page paths returned HTTP 404 in the original live-site crawler. They had not yet been published at that date.
2. /en/request-part returned HTTP 200 but was marked noindex,follow; its current fields were a domestic request form and did not collect destination country/city/port or preferred transport.
3. /en/business-buyers was an indexable, domestic-focused B2B page. Reuse its factual business-buyer explanation as source material, not as an export landing page.
4. /en/global-sourcing was an existing indexable page for international procurement/import coordination for eligible Indian businesses. It is not an export-to-Bangladesh/Sri-Lanka service. Preserve it and prevent export intent from being conflated with import intent.
5. The shipping policy said online checkout was intended for eligible Indian delivery addresses. International requests required destination/product eligibility, documentation, freight, duties and terms to be confirmed separately.
6. The available GSC source was an archived workbook dated 13 December 2026, not live Search Console account access. Its daily chart contained 182 dates (13 June–11 December 2026) despite a filter label saying “Last 12 months”. Country rows and query/page exports were evidence samples, not a complete demand inventory.
7. Repository product source was assets/data/catalogue-index.json. The 13 December main snapshot contained 2,083 records, 2,068 active. It had HSN candidates and price/image coverage, but no populated supplier, stock-route or country-of-origin fields. Weights/dimensions were sparse. A 30-row candidate pool was provided in sku-candidate-pool.csv; none was export-ready on that evidence.

## Tooling and evidence sources

- Use the authenticated GSC property through Supermetrics for current organic performance; the archived 13 December workbook remains the historical baseline. The OpenSEO project's native GSC connection is not connected, but the Supermetrics reporting connection is authenticated.
- Use the connected website crawler (Firecrawl) for sitemap/URL inventory, live HTTP/status/robots/meta checks, content capture and page-by-page verification. Use the GA4 property that matches the website's configured measurement ID and filter to the production hostname; the property also receives local and Cloudflare preview traffic.
- Use the canonical repository catalogue for internal product selection. Public pages must not expose internal stock IDs or restricted supplier/reference mappings.
- Use country-specific keyword/SERP research across a global candidate-market universe. Do not represent keyword seeds or national trade statistics as confirmed demand for Souviks.

## Release principles

- Candidate SKU does not mean stock-confirmed, exportable, tariff-approved or fitment-approved.
- A broad HS 8708 heading is not a SKU classification. Customs classification and country-of-origin evidence require review for each selected item.
- Do not promise shipping, fixed transit times or DDP without a confirmed lane, importer-side responsibilities and written forwarder/broker assumptions.
- Do not change the existing domestic request-part path or domestic checkout to make the export journey work.
- No external outreach, paid placements, memberships, budget commitments or export shipment promises without owner approval.
- Every checkpoint must pass its acceptance criteria and retain test/evidence links.

## India-side bank route update — 1 January 2027

- The owner confirmed that discussions with Union Bank fell through. ICICI Bank is the selected next route, with talks planned for the week beginning 4 January 2027.
- ICEGATE's 13 October 2026 Active INC and ADC Bank List includes ICICI Bank Limited. ICICI's public Trade One View documentation describes AD Code-letter generation and trade-compliance tracking; its remittance page describes export inward-remittance processing and BIRC availability.
- These public capabilities make ICICI a suitable next bank to approach, but do not prove account eligibility, an account-age waiver, AD Code issuance or ICEGATE Customs registration for Souviks.
- The AD Code gate remains open. Do not release an export shipment or describe Souviks as export-bank ready until the bank-issued letter, ICEGATE Foreign Remittance Account and Customs status are evidenced, and the accountant / broker confirm the selected remittance and refund route.
- The agenda and evidence checklist are in [ICICI Bank discussion checklist — 1 January 2027](icici-bank-discussion-checklist-2027-01-01.md). Detailed bank-route research is in [AD Code bank resolution and courier gate](ad-code-bank-resolution-2026-12-27.md).

## Current execution state

- Export hub and worldwide RFQ: implemented in PR #299 and live.
- Homepage export discovery and the complete Incoterms selector: implemented in PR #305 and live.
- Current production technical checks: English, Hindi and Bengali page status, indexing directives, canonicals, hreflang, localized schema and sitemap inclusion verified on 25 December.
- Current reporting: GSC and GA4 are accessed through Supermetrics. The finalized 26 November–23 December reporting window predates the 25 December export-page launch, so its lack of export-page rows is a pre-launch baseline, not a post-launch performance result. New 26 December SERP and CRM evidence is recorded in [the 26 December evidence update](live-serp-and-first-party-update-2026-12-26.md).
- Production RFQ long-text persistence: fixed and tested. Remaining analytics gate is an approved end-to-end RFQ whose GA4 generate_lead event appears in the correct production property.
- Initial 30-SKU candidate pool: still screening-only. The newer catalogue-wide baseline quantifies weight, dimensions, fitment and source-evidence coverage, but supplier/stock route, provenance/origin, packed weights/dimensions and export economics require validation.
- No country page or public product/export-readiness claim is approved by this documentation update.
- No external outreach or spend has been started.

See:
- [Checkpoint register](checkpoint-register.md)
- [Evidence baseline](evidence-baseline-2026-12-13.md)
- [Live technical and market audit — 25 December 2026](live-technical-and-market-audit-2026-12-25.md)
- [Analytics and product query addendum — 25 December 2026](analytics-and-product-query-addendum-2026-12-25.md)
- [SKU export-readiness baseline — 25 December 2026](sku-export-readiness-baseline-2026-12-25.md)
- [Content rollout drafts — 25 December 2026](content-rollout-drafts-2026-12-25.md)
- [Open decisions](open-decisions.md)
- [SKU candidate pool](sku-candidate-pool.csv)
- [Initial market research](market-research-initial.md)
- [Keyword seed bank](keyword-seed-bank.csv)
- [Global market prioritisation and worldwide export strategy](global-market-prioritisation-2026-12-23.md)
- [Global country market ledger template](global-market-ledger-template-2026-12-23.csv)
- [Worldwide keyword seed bank](global-keyword-seeds-2026-12-23.csv)
- [Expanded Kenya and selected Caribbean competitor research](expanded-market-research-2026-12-23.md)
- [Market trade evidence and fulfilment gates — 27 December 2026](market-trade-and-fulfilment-gates-2026-12-27.md)
- [Export SKU readiness register — 27 December 2026](export-sku-readiness-register-2026-12-27.csv)
- [Expanded keyword seed bank](expanded-keyword-seeds-2026-12-23.csv)
- [Page content briefs](page-content-briefs.md)
- [Export RFQ specification](export-rfq-specification.md)
