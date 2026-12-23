# Souviks International Export SEO — Working Programme

**Working period:** 14 December 2026 – 14 March 2027 (90-day build)  
**Observation:** 15 March – 13 May 2027 (approximately 60 days)  
**Strategy source:** International SEO.pdf, prepared 13 December 2026.  
**Repository:** `mssouviks-tech/souviks-website`  
**Work branch:** `feat/international-export-seo-2027-12-13`

## Scope lock

- Export market scope: existing/active destinations Kenya and Caribbean/West Indies, plus Bangladesh and Sri Lanka; expand through evidence-based country prioritisation rather than limiting the programme to two countries.
- Bangladesh and Sri Lanka remain priority research markets; Kenya and the confirmed Caribbean destinations must be included in the market architecture and keyword plan.
- Do not treat “West Indies” as one customs/shipping country. Identify the exact destination countries/islands from Souviks' shipment records before country-specific claims or URLs.
- Website: one global export hub, one RFQ route, and country pages only for markets with validated buyer intent and operational evidence.
- Product scope: main active catalogue is primary source; imported-source engine and other parts may be offered on backorder with a maximum lead time of up to 45 days, subject to confirmation per item.
- Commercial model: RFQ and written quotation in INR or USD; SKU-specific MOQ; advance payment; 15-day quote validity; buyer-selectable Incoterms subject to Souviks' ability to fulfil the selected term and a named place.
- Freight: Delhivery is the intended freight provider for courier, air and sea quotes to most ports/cities; verify lane and service availability for every RFQ.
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

Initial public-company research has been completed for Kenya and selected Caribbean markets. Evidence includes Kenya's Ashok Leyland-authorised channels and local multi-brand parts suppliers, plus heavy-duty parts businesses in Trinidad & Tobago, Guyana and Jamaica. These are competitor-discovery findings, not proof that these are all Souviks shipment destinations. Exact Caribbean countries must be matched to the user's shipment records before country pages are chosen. See `expanded-market-research-2026-12-23.md`.

## First audit findings (13 December 2026)

1. The proposed `/en/exports/`, `/en/exports/bangladesh/` and `/en/exports/sri-lanka/` paths return HTTP 404 in the live-site crawler. They are not published today.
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
- Use destination-country keyword/SERP research separately for Bangladesh and Sri Lanka. Do not represent keyword seeds as validated search volumes.

## Release principles

- Candidate SKU does not mean stock-confirmed, exportable, tariff-approved or fitment-approved.
- A broad HS 8708 heading is not a SKU classification. Customs classification and country-of-origin evidence require review for each selected item.
- Do not promise shipping, fixed transit times or DDP without a confirmed lane, importer-side responsibilities and written forwarder/broker assumptions.
- Do not change the existing domestic request-part path or domestic checkout to make the export journey work.
- No external outreach, paid placements, memberships, budget commitments or export shipment promises without owner approval.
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
- [Expanded Kenya and Caribbean market research](expanded-market-research-2026-12-23.md)
- [Expanded keyword seed bank](expanded-keyword-seeds-2026-12-23.csv)
- [Page content briefs](page-content-briefs.md)
- [Export RFQ specification](export-rfq-specification.md)
