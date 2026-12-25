# Souviks International Export SEO — Working Programme

**Foundation period:** 14 December 2026 – 14 March 2027 (90-day build)  
**Observation:** 15 March – 13 May 2027 (approximately 60 days)  
**Strategy source:** International SEO.pdf, prepared 13 December 2026.  
**Repository:** `mssouviks-tech/souviks-website`  
**Work branch:** `feat/international-export-seo-2027-12-13`

## Scope lock

- Strategic ambition: make Souviks an international commercial-vehicle parts sourcing and supply business serving qualified buyers around the world. No continent or country is excluded from enquiry intake by default.
- Kenya and Caribbean shipments are examples of existing international activity, not geographic boundaries or the complete target-market list. Bangladesh and Sri Lanka are also research cases, not the only target countries.
- Customer-facing RFQ intake should accept destination countries globally. Every order remains subject to SKU eligibility, supplier availability, export/import compliance, payment, freight serviceability and commercial approval.
- Website: one global export hub and global RFQ journey. Add country or language pages only where unique buyer demand, product fitment, local context and operational evidence justify them.
**Export-page language targeting:** retain the current `/en/`, `/hi/` and `/bn/` URL prefixes; do not create `/en-IN/`, `/hi-IN/` or `/bn-IN/` paths merely to express a regional hreflang target. The export hub is intended for buyers worldwide, so its English version uses `hreflang="en"` and is the `x-default`. Its Hindi and Bengali alternatives use `hreflang="hi-IN"` and `hreflang="bn-IN"` because those translations target Indian-language audiences. Keep these alternate links reciprocal and self-referential. The domestic India-targeted SEO cluster in PR #291 is a separate content/intent cluster; do not force the export English page to `en-IN` or mix alternate URLs between clusters.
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

## Expanded market discovery (23 December 2026)

Initial public-company research has been completed for Kenya and selected Caribbean markets as illustrative examples only. A global trade-signal scan now adds candidate markets across Africa, the Middle East, Asia-Pacific, Europe and the Americas. Neither export statistics nor competitor presence prove Souviks-specific demand; every market will be scored before dedicated SEO investment. See `global-market-prioritisation-2026-12-23.md` and `expanded-market-research-2026-12-23.md`.

## First audit findings (13 December 2026)

1. The proposed `/en/exports/` hub and the initial Bangladesh/Sri Lanka country-page paths return HTTP 404 in the live-site crawler. They are not published today.
2. `/en/request-part` returns HTTP 200 but is marked `noindex,follow`; its current fields are a domestic request form and do not collect destination country/city/port or preferred transport.
3. `/en/business-buyers` is an indexable, domestic-focused B2B page. Reuse its factual business-buyer explanation as source material, not as an export landing page.
4. `/en/global-sourcing` is an existing indexable page for international procurement/import coordination for eligible Indian businesses. It is not an export-to-Bangladesh/Sri-Lanka service. Preserve it and prevent export intent from being conflated with import intent.
5. The shipping policy says online checkout is currently intended for eligible Indian delivery addresses. International requests require destination/product eligibility, documentation, freight, duties and terms to be confirmed separately.
6. The available GSC source is an archived workbook dated 13 December 2026, not live Search Console account access. Its daily chart contains 182 dates (13 June–11 December 2026) despite a filter label saying “Last 12 months”. Country rows and query/page exports are evidence samples, not a complete demand inventory.
7. Repository product source is `assets/data/catalogue-index.json`. The current `main` snapshot contains 2,083 records, 2,068 active. It has HSN candidates and price/image coverage, but has no populated supplier, stock-route or country-of-origin fields. Weights/dimensions are sparse. A 30-row candidate pool is provided in `sku-candidate-pool.csv`; none is yet export-ready.

## Tooling and evidence sources

- Use the archived GSC workbook for the baseline until the owner provides a current export or approves Search Console access. Do not assume a GSC wizard exists.
- Use the connected website crawler (Firecrawl) for sitemap/URL inventory, live HTTP/status/robots/meta checks, content capture and page-by-page verification. Do not assume TinyFish exists.
- Use the canonical repository catalogue for internal product selection. Public pages must not expose internal stock IDs or restricted supplier/reference mappings.
- Use country-specific keyword/SERP research across a global candidate-market universe. Do not represent keyword seeds or national trade statistics as confirmed demand for Souviks.

## Release principles

- Candidate SKU does not mean stock-confirmed, exportable, tariff-approved or fitment-approved.
- A broad HS 8708 heading is not a SKU classification. Customs classification and country-of-origin evidence require review for each selected item.
- Do not promise shipping, fixed transit times or DDP without a confirmed lane, importer-side responsibilities and written forwarder/broker assumptions.
- Do not change the existing domestic request-part path or domestic checkout to make the export journey work.
- Non-paid partnership conversations are owner-approved as of 25 December 2026; retain counterparty verification, relevance and consent controls. No paid placements, memberships, fee-bearing event registrations or other cash commitments are authorised (budget ₹0). Export shipment promises remain subject to lane, product, customs, payment and serviceability verification.
- Every checkpoint must pass its acceptance criteria and retain test/evidence links.

## Current execution state

- Branch created from `main`.
- Initial read-only GSC, repository and live-site audits performed.
- Initial 30-SKU candidate pool drafted from active catalogue records; requires owner and product/compliance validation.
- No export pages have been created or deployed; no export PR has been opened; no external outreach or spend has started.

See:
- [Checkpoint register](checkpoint-register.md)
- [Evidence baseline](evidence-baseline-2026-12-13.md)
- [Open decisions](open-decisions.md)
- [SKU candidate pool](sku-candidate-pool.csv)
- [Initial market research](market-research-initial.md)
- [Keyword seed bank](keyword-seed-bank.csv)
- [Global market prioritisation and worldwide export strategy](global-market-prioritisation-2026-12-23.md)
- [Global country market ledger template](global-market-ledger-template-2026-12-23.csv)
- [Worldwide keyword seed bank](global-keyword-seeds-2026-12-23.csv)
- [Expanded Kenya and selected Caribbean competitor research](expanded-market-research-2026-12-23.md)
- [Expanded keyword seed bank](expanded-keyword-seeds-2026-12-23.csv)
- [Page content briefs](page-content-briefs.md)
- [Export RFQ specification](export-rfq-specification.md)
