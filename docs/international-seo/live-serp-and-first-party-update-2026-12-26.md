# International Export — Live SERP and First-Party Evidence Update

**Evidence captured:** 26 December 2026  
**Purpose:** Update CP-00, CP-02, CP-03 and CP-06 with the latest available search, analytics and CRM evidence. This is a research record, not approval to publish country pages or export-readiness claims.

## 1. Market SERP sample

Three additional page-one Google desktop SERPs were captured on 26 December. Each request used a depth of 10 results. This is a discovery sample, not a complete first-two-page competitor audit.

| Market | Query | Observed results | Interpretation |
|---|---|---|---|
| Kenya | Tata truck spare parts supplier | Tata Motors' spares site ranked first organically. The local pack included Automaxx Impex Kenya, Truck Parts Trading and Service Company, and Dynamic Machinery & Parts. Other visible organic results included KB Truck Parts (South Africa). | Official and local supply options are visible. A Souviks proposition must be differentiated by verified multi-brand sourcing and quote handling, not by implying OEM authorisation. |
| Sri Lanka | Ashok Leyland spare parts | Leyparts / Lanka Ashok Leyland ranked first organically; Ashok Leyland's official spare-parts page ranked second. Lanka Ashok Leyland outlets also appeared in the local pack. | The OEM-aligned network is prominent. Generic "genuine Ashok Leyland parts" positioning would be misleading without authorisation. |
| Bangladesh | truck spare parts supplier (Bengali-language market setting) | Organic results included All Truck Parts, Go4WorldBusiness and TruckSparePart.com. Local results included Auto Parts Exim BD, Khan Automotive & Agri Products and Mollah Auto Parts. Some local results were Facebook listings. | The result set contains marketplaces, importers and broad parts sellers; it does not establish a direct heavy-commercial-vehicle competitor set. More precise Tata/Ashok Leyland and wholesale queries remain necessary. |

## 2. Limited country keyword metrics

The keyword-metrics service returned the following national estimates in this pass:

| Market | Keyword | Reported monthly search volume | Intent / competition |
|---|---|---:|---|
| Kenya | truck spare parts | 30 | Transactional / medium competition |
| Kenya | Ashok Leyland spare parts | 10 | Transactional / low competition |
| Kenya | Tata truck spare parts | 10 | Transactional; competition not returned |
| Sri Lanka | Ashok Leyland spare parts | 20 | Transactional / low competition |
| Sri Lanka | Tata truck spare parts | 10 | Transactional; competition not returned |
| Sri Lanka | truck parts wholesale | 10 | Commercial; competition not returned |

Keyword difficulty and CPC were not returned for these rows. The figures are directional search-demand estimates, not qualified enquiries, addressable market size or evidence of profitability. Bangladesh and Trinidad & Tobago did not receive usable volume metrics in this pass; absence of a result must not be read as zero demand. Do not score or rank countries on this small sample.

## 3. Export launch measurement — baseline window precedes launch

### Search Console

- Property: `sc-domain:souviks.co.in`
- Reporting window: **26 November–23 December 2026**, finalized data.
- No rows were returned for the three export URLs when filtered by `/en/exports`, `/hi/exports` and `/bn/exports`.

The three export hubs were deployed on 25 December. The reporting window therefore ends before launch and cannot measure their performance. This is a pre-launch baseline, not evidence that the new pages are failing to attract impressions.

### GA4

- Property: **556058033**, matching the production measurement ID documented for the website.
- Reporting window: **26 November–23 December 2026**, Organic Search landing pages and all-event inventory.
- No landing-page rows were returned for the three export URLs. This period also precedes their 25 December launch.
- The event inventory contained `form_submit` (11 events across 7 sessions), but no `generate_lead` event.

A controlled, approved export RFQ test is still required. Verify the CRM lead record, notification receipt at `info@souviks.co.in`, consent/privacy handling and the expected GA4 event. Do not infer that the event instrumentation is broken solely from a pre-launch reporting window.

## 4. CRM and order evidence

A read-only aggregate query of the production Souviks website database found:

- Two historical `rfq` lead records, both marked `received`, with unknown source channel and no landing-page attribution. They were created between 18 August and 5 October 2026; neither had a recorded quotation or won-order milestone.
- Eight website orders in total; all were domestic India / INR records. Three were paid and processing; five were failed/cancelled.
- No export shipment ledger or country-level export transaction history was present in the website CRM tables queried.

This database therefore cannot identify the exact Caribbean / West Indies islands or support export-market conversion rates. Reconcile the source shipment ledger separately; do not infer destinations from regional labels.

## 5. Connection and measurement limitations

- Supermetrics connections to Google Search Console and GA4 are authenticated and were used for the first-party reports above.
- The separate OpenSEO project currently has no native Search Console or GA4 connection. This does not invalidate the Supermetrics extracts, but native OpenSEO performance workflows remain unavailable until the integrations are connected.
- Supermetrics reports that the current trial expires in two days as of this 26 December capture. Export the necessary reports or renew access before the reporting connection lapses.

## 6. Current implementation and launch gates

The following website changes are already merged:

- PR #299 — worldwide export hub and localized RFQ for English, Hindi and Bengali.
- PR #305 — homepage export discovery and the full Incoterms® 2020 request selector.
- PR #309 — production migration / repository alignment for unbounded RFQ-detail persistence.
- PR #310 — localized product-family links on all three export hubs.
- PR #316 — corrected cache-version hashes for the export JavaScript bundle.

The global launch remains blocked by operational evidence, not by the existence of the export URLs:

1. Reconcile shipment and qualified-enquiry history to exact countries, including the named Caribbean destinations.
2. Complete the approved pilot-SKU register: supplier and stock/backorder route, brand provenance/origin, precise vehicle fitment, item-level HS classification, packed weight/dimensions, MOQ, price, freight and contribution margin.
3. Confirm AD Code registration and each destination/mode/serviceability lane with the carrier/forwarder.
4. Run approved end-to-end RFQ tests in all three locales and verify database, mailbox and analytics results.
5. Complete manual mobile, keyboard and screen-reader review of the export pages and all RFQ states.
6. Start a post-launch GSC/GA4 observation window only after Google has had time to crawl the new URLs and enough traffic has accumulated.

**Publishing rule remains unchanged:** keep the worldwide export hub and translated variants. Do not create country clones or state country-specific product availability, OEM authorisation, guaranteed shipping, transit time, duties or DDP capability without current item- and lane-level evidence.
