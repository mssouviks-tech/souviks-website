# International Export SEO — Analytics and Product Query Addendum

**Date:** 25 December 2026  
**Companion report:** [Live technical and market audit — 25 December 2026](live-technical-and-market-audit-2026-12-25.md)  
**Scope:** Supplemental verification after the initial audit was drafted.

## 1. Correct analytics connection status

The initial audit distinguished the OpenSEO project's native integrations from the reporting account, but did not state the connected reporting status clearly enough.

- Google Search Console is authenticated in Supermetrics as source GW for sc-domain:souviks.co.in.
- Google Analytics is authenticated in Supermetrics as source GAWA.
- The production website code uses GA4 measurement ID G-FDLYP5QB8V, which maps to property ID 556058033. The second connected property 545011344 has a different measurement ID and is not the one configured by the live site.
- The OpenSEO project settings still show their own GSC and GA4 integrations as disconnected. This does not mean the Supermetrics connections are disconnected.

### Last-28-day GSC totals by country

These are all-site organic Search Console totals, not export hub-only metrics.

| Country | Clicks | Impressions |
|---|---:|---:|
| India | 724 | 36,445 |
| Bangladesh | 7 | 402 |
| Sri Lanka | 6 | 220 |
| Nepal | 5 | 257 |
| Kenya | 0 | 60 |
| Trinidad & Tobago | 1 | 4 |
| Guyana | 0 | 2 |

The three export URLs had no rows in the last-28-day GSC landing-page report. That is not sufficient to claim deindexing; current Google URL Inspection and Google's selected canonical remain unverified.

### GA4 — production hostname only

The correct property also receives localhost and Cloudflare preview traffic. Reports must filter hostName = www.souviks.co.in.

Last-28-day production-host report:
- 3,773 sessions / 3,610 users.
- page_view: 4,774; session_start: 3,747; first_visit: 3,594; user_engagement: 1,515.
- form_start: 70; form_submit: 11.
- No generate_lead event was returned in the production-host event report.
- The export routes had no GA4 landing-page sessions returned in the same 28-day window.
- A large Singapore Direct segment (2,520 sessions, zero engaged sessions) is not a credible buyer signal and must not be used to rank export markets.

The live RFQ runtime invokes the generate_lead wrapper with lead type export_rfq after the lead is stored. The missing event is an unverified conversion signal, not proof that the handler is absent. Do not claim export-RFQ conversion tracking is validated until an approved test RFQ is recorded and the event appears in this exact production property without sending buyer PII.

## 2. Country query examples from GSC

These are actual low-volume query/page samples, not monthly keyword-volume estimates.

- **Bangladesh:** terms included Ashok Leyland 2518 price, Tata Ace tie-rod end, air-pressure sensor, relay-valve kit, Texspin grease, TMGO engine-oil price and diesel filter references.
- **Sri Lanka:** Leyland/Ashok Leyland 2516, Bolero fan-belt number, brake liner and Tata Genuine Parts.
- **Kenya:** air-system and filters, bell-crank washer, Hand Brake Valve HOWO, JMP Auto Parts and Tata oil-filter part number.
- **Nepal:** Texspin grease, WABCO DDU, clutch-master-cylinder kit, brake lining and Tata Ace crown-wheel/pinion. Nepal remains a monitor market until actual shipment/enquiry evidence is supplied.

The country samples should guide product-identification content and catalogue review, not justify country landing pages or a market launch by themselves.

## 3. 29067792 query overlap — not a duplicate SKU finding

The query 29067792 appeared in GSC against the canonical product detail URL and, in very small one-impression samples, adjacent master-cylinder product URLs and the TVS Girling brand page.

Repository evidence confirms:
- The canonical product is TVS Girling 29067792 — Clutch Master Cylinder.
- Its published vehicle application lists Tata 1109, Tata 1210 and Tata 1312.
- The supplier-invoice reconciliation record SVKS000479 associates reference 29067792 with one consistent TVS Girling Clutch Master Cylinder supplier reference. The reconciliation labels it as a single consistent supplier code.
- The same product is intentionally linked from the corresponding Tata vehicle pages, TVS Girling brand page and Clutch Parts category page.

This is not evidence of duplicate catalogue SKUs. Keep the product records, canonical product URL and legitimate category/vehicle/brand links intact. Review only source-backed cross-reference text and query relevance. Do not merge product records, redirect neighbouring product pages or change fitment from these GSC rows alone.

## 4. Mobile SERP supplement

Four mobile SERP samples were also captured on 25 December:
- Bangladesh — Tata truck spare parts.
- Sri Lanka — Tata truck spare parts.
- Kenya — Tata truck spare parts.
- Kenya — Ashok Leyland truck parts.

Mobile results similarly show Tata Motors/Tata e-Dukaan and official Ashok Leyland/OEM-aligned pages in leading positions, alongside local parts channels. This is discovery evidence only; a full first-two-page mobile competitor review remains open.

## 5. Production RFQ persistence follow-up

The production Supabase migration 20261225172118_export_rfq_unbounded_details has been applied and verified. The lead-details function no longer truncates the lead_details field to 4,000 characters. A controlled 5,001-character value was stored at full length, verified and then removed with its temporary test record. PR #309 aligns the repository migration filename with that production migration version and updates the implementation specification.

Remaining operational tests are still required: approved RFQ submission for each locale, CRM lead confirmation, EmailJS notification receipt at info@souviks.co.in, recovery/retry, correct GA4 conversion event, and manual assistive-technology review.

## 6. Outstanding decisions and gates unchanged

No country page should be published and no commercial launch claim should be expanded until the exact Souviks shipment-country baseline, particularly Caribbean destinations, is reconciled with the approved export-ready SKU register, AD Code completion, and destination-specific product/freight/compliance evidence. The existing worldwide enquiry hub remains the appropriate current architecture.
