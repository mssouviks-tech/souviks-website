# International Export SEO — Live Technical and Market Audit

**Audit date:** 25 December 2026  
**Scope:** International export SEO only. Domestic SEO work in PR #291 is explicitly excluded.  
**Production domain:** https://www.souviks.co.in  
**Evidence types:** Live production page inspection, sitemap/robots inspection, desktop and mobile country-level Google SERP samples, Supermetrics-connected Google Search Console and GA4 reports, production Supabase migration/function verification, and 2025 UN Comtrade/WITS HS 8708 trade data.  
**Important:** This is a dated evidence snapshot, not a claim that Google has indexed every URL or that every destination is serviceable.

## Executive assessment

The international export foundation is live and its first-pass technical SEO signals are in place. The English, Hindi and Bengali export hubs return HTTP 200, are indexable, self-canonical, expose reciprocal language alternatives, carry WebPage and BreadcrumbList structured data, and appear in the live pages sitemap.

Country-level desktop and mobile SERP samples now exist for Bangladesh, Sri Lanka and Kenya, with a more limited Trinidad & Tobago sample. Search results show established OEM-aligned and independent parts channels in the first three markets. The exact “West Indies” countries in Souviks' shipment history are still unknown, and two Trinidad-specific SERP queries did not return usable result sets. Current GSC and GA4 are accessible through Supermetrics; the OpenSEO project's own Google integrations are not connected.

This does **not** justify publishing country pages yet. Search demand, the exact shipment destinations, SKU-level export readiness, destination freight/compliance and contribution margin must be reconciled first. No search-volume figures are asserted in this audit.

## 1. Live export-page technical verification

All checks below were performed against production on 25 December 2026.

| URL | HTTP | Robots | Canonical | Language |
|---|---:|---|---|---|
| https://www.souviks.co.in/en/exports | 200 | index,follow | Self | en |
| https://www.souviks.co.in/hi/exports | 200 | index,follow | Self | hi |
| https://www.souviks.co.in/bn/exports | 200 | index,follow | Self | bn |

### Hreflang and localized metadata

The three pages return the same reciprocal alternate set:

| Hreflang | Target |
|---|---|
| en | https://www.souviks.co.in/en/exports |
| hi-IN | https://www.souviks.co.in/hi/exports |
| bn-IN | https://www.souviks.co.in/bn/exports |
| x-default | https://www.souviks.co.in/en/exports |

**Keep this mapping.** The export hub is the worldwide English destination; the Hindi and Bengali translations target Indian-language audiences. Do not change the English export hub to en-IN, and do not change Bengali to bn-BD merely because Bangladesh is a pilot market. A Bangladesh-specific language/region variant should only be introduced if it is a genuinely distinct Bangladesh-targeted page with useful local content and a reciprocal hreflang set. Similarly, en-BD or en-LK should not be used for cloned English pages.

Google's localized-versions guidance requires every version to identify itself and its alternate versions reciprocally. Hreflang is a language/region signal, not a substitute for localized page content or proof of indexing: https://developers.google.com/search/docs/specialty/international/localized-versions

### Other technical findings

- The live pages sitemap at https://www.souviks.co.in/sitemaps/pages.xml includes all three export URLs.
- The sitemap index at https://www.souviks.co.in/sitemap.xml returns HTTP 200 and references the pages, products, brands, categories and vehicles sitemap groups.
- https://www.souviks.co.in/robots.txt returns HTTP 200, allows general crawling and references the sitemap index. Temporary assets and drafts remain disallowed.
- Each export page includes a localized title, description, H1, Open Graph metadata, a WebPage entity with the matching inLanguage, and a BreadcrumbList.
- The English page describes the worldwide B2B export offer, product families, two supply routes, quotation process, freight review and export RFQ. It makes clear that catalogue prices and domestic checkout are not an international quotation.
- The live language variants include localized page copy and the export RFQ. The selector offers all 11 Incoterms® 2020 rules grouped by transport mode, plus “Please advise”; the control is explicitly request-only. The selected full term is carried into CRM/email/WhatsApp summaries, but selection does not commit Souviks to fulfil it. The named place/port and responsibilities must be validated in the written quotation.

**Technical result:** the live export-page crawlability, canonical, hreflang, sitemap and page-schema checks passed in this inspection. This does not establish Google's current index verdict or Google-selected canonical. Those still need Google Search Console URL Inspection evidence.

## 2. Country-level Google SERP discovery

**Capture date:** 25 December 2026  
**Search device:** Desktop for the 12-query discovery set; mobile for four additional queries  
**Language:** English  
**Method:** Country-specific live Google organic/local result samples via the connected SEO research project. The samples are discovery evidence, not a complete two-page SERP audit. Some results were returned as Google redirect URLs; where available, the domain is recorded as the stable identifier.

### Bangladesh — location code 2050

**Queries tested**
- Tata truck spare parts
- Ashok Leyland spare parts Bangladesh
- truck parts wholesaler Dhaka

**Observed results**
- The Tata query showed Tata e-Dukaan, Nitol Tata e-Dukaan and Tata Motors' spares site among the first organic results. The local results included a Nitol Tata exclusive-parts shop and other Tata parts listings.
- The Ashok Leyland query showed IFAD Auto Services / IFAD Group prominently, with additional results for Kamal Motors and Ashok Leyland's own pages. The local results included an Ashok Leyland Bangladesh showroom and a Leyparts retailer.
- The Dhaka wholesale query surfaced Khan Automotive & Agri Products as a truck/tractor importer-wholesaler, plus Hajee Automobiles, directories and broad parts marketplaces. Some results are not proven heavy-commercial-vehicle specialists and should not be scored as direct competitors.

**Implication:** Bangladesh has visible OEM/OEM-aligned and local aftermarket competition. A generic Tata and Ashok Leyland parts supplier page would not be differentiated. Test the India-based multi-brand sourcing, evidence-led part identification and consolidated quotation proposition only where the actual catalogue and fulfilment process substantiate it.

### Sri Lanka — location code 2144

**Queries tested**
- Tata truck spare parts
- Ashok Leyland spare parts Sri Lanka
- truck parts wholesale Colombo

**Observed results**
- The Tata query returned Tata e-Dukaan and Tata Motors' spares site prominently; local results included Tata/Leyland parts stores and DIMO Spare Parts.
- The Ashok Leyland query was led by Lanka Ashok Leyland's Leyparts/genuine-parts pages and its official network. Other results included local parts-store listings and used/reconditioned-parts marketplaces.
- The Colombo wholesale query surfaced MDM Trading's truck-parts site, DIMO, GS Auto, general wholesale directories and other broad parts stores. MDM's displayed product focus includes European heavy-truck makes; this does not automatically make it a direct Tata/Ashok Leyland competitor.

**Implication:** Sri Lanka has an entrenched official Ashok Leyland channel and strong local import/distribution competition. A country page needs exact Souviks-supported vehicle/product applications and a clear reason to buy cross-brand sourcing from India rather than simply restating truck spare parts in Sri Lanka.

### Kenya — location code 2404

**Queries tested**
- Tata truck spare parts
- Ashok Leyland spare parts Kenya
- truck parts supplier Nairobi

**Observed results**
- The Tata query returned Tata e-Dukaan/Nitol pages, with local listings for Tata Africa, Dynamic Machinery & Parts and Anadi Mukta Auto Spares. India-origin pages such as TruckSparePart.in also appeared.
- The Ashok Leyland query showed Simba Corporation/Ashok Leyland Kenya and other OEM-aligned channels, plus Autoline, Truckmart Africa, Associated Warehouse, Asetra AutoHub, Creed Autospares, G-Max Motors, Sai Automobile and Far East Auto Spares.
- The Nairobi truck supplier query surfaced Truckmart Africa, Kenya Truck Parts, Alvi Trading, Jeffers Autospares, German Auto Parts and Metro Motor Spares, alongside local listings.

**Implication:** Kenya is the clearest first country for additional competitor and buyer-intent work because Souviks' prior shipment activity has been confirmed by the owner. However, the local market includes official Ashok Leyland parts/service channels and multiple specialist suppliers. Do not target authorised/genuine-parts intent in a way that implies Souviks has OEM authorisation.

### Trinidad & Tobago — location code 2780

**Queries tested**
- heavy duty truck parts
- truck parts supplier Trinidad
- commercial vehicle parts Trinidad and Tobago

The generic heavy-duty query returned a local pack including United Trucking Supplies and Sase Trucks & Accessories. The two more specific Trinidad queries returned no usable result set from the search provider in this run.

**Implication:** this is not a completed Trinidad SERP audit. The existing competitor discovery for Trinidad & Tobago, Guyana and Jamaica remains an initial company-page sample only. Do not present Trinidad & Tobago as the confirmed destination of a Souviks shipment until the shipment records identify it.

## 3. Trade/import context — broad HS 8708 only

The following 2025 figures are from World Bank WITS / UN Comtrade. HS 8708 is “motor vehicle parts and accessories” for headings 8701–8705. It is broader than Souviks' commercial-vehicle replacement-parts range and must not be treated as Souviks-specific demand, truck-only demand, addressable sales or a market ranking.

| Country / reporter | 2025 HS 8708 trade signal | Interpretation |
|---|---:|---|
| Bangladesh | India reported USD 100.35m of HS 8708 exports to Bangladesh | India-to-Bangladesh trade signal, not a Souviks market forecast |
| Sri Lanka | USD 88.50m total HS 8708 imports; USD 32.62m from India | Established India-origin parts trade, not truck-only demand |
| Kenya | USD 139.53m total HS 8708 imports; USD 8.89m from India | Broad import market; India-origin supply is present |
| Trinidad & Tobago | USD 35.58m total HS 8708 imports; USD 0.60m from India | Broad import context; does not validate the exact Souviks shipment destination |

Sources:
- Bangladesh, India-reported exports: https://wits.worldbank.org/trade/comtrade/en/country/All/year/2025/tradeflow/Exports/partner/BGD/product/8708
- Sri Lanka imports: https://wits.worldbank.org/trade/comtrade/en/country/LKA/year/2025/tradeflow/Imports/partner/ALL/product/8708
- Kenya imports: https://wits.worldbank.org/trade/comtrade/en/country/KEN/year/2025/tradeflow/Imports/partner/ALL/product/8708
- Trinidad & Tobago imports: https://wits.worldbank.org/trade/comtrade/en/country/TTO/year/2025/tradeflow/Imports/partner/ALL/product/8708

These are context signals only. The next analysis must use product-level tariff lines, actual vehicle fitment, shipment/enquiry records, supplier evidence and landed economics before country scoring.

## 4. Market sequencing recommendation

Do not publish country pages or assign numerical scores from these SERPs alone.

1. **Kenya — first market for deeper validation.** The owner has confirmed prior Souviks shipments. Reconcile shipment dates, buyer types, product families, values, freight modes and outcomes; then map the exact applications and competitor gaps.
2. **Caribbean — first market for destination clarification.** The owner has confirmed “West Indies” shipments, but exact countries/islands remain unknown. Identify the country from shipment records before treating Trinidad & Tobago, Guyana or Jamaica as a Souviks target.
3. **Bangladesh and Sri Lanka — controlled pilot markets.** Retain the original research focus and historical GSC signals, but complete local buyer/keyword validation and SKU/freight readiness before making country-specific content.
4. **Other markets — research pool only.** Continue the global ledger; do not create country URLs simply because a country appears in general vehicle-parts trade data.

The documented scoring weights remain: actual Souviks shipment/qualified enquiry evidence 25%; vehicle and Indian-brand fitment 20%; import and India-origin trade signals 15%; product/supplier readiness 15%; freight and landed economics 15%; compliance and market access 10%. Do not calculate a score while the owner shipment data, SKU readiness and destination freight/compliance evidence are missing.

## 5. Measurement and evidence gaps

- The Souviks OpenSEO project currently reports Search Console and Google Analytics as **not connected**. The archived December 13 GSC workbook is a historical baseline, not a current international page/query report.
- Current Google URL Inspection results and Google's selected canonicals are not verified in this audit.
- The SERP capture is desktop only. Mobile SERP comparison is not complete.
- No country-level Keyword Planner / monthly search-volume, trend, CPC or difficulty values were captured in this run. Search phrases above are tested query samples, not measured volumes.
- The two Trinidad-specific searches did not return usable result sets; another country-specific capture is required.
- A complete referring-domain/backlink baseline is not available in the current research pack.
- No live production RFQ was submitted as a test. A controlled test must confirm lead recording and receipt at info@souviks.co.in for each language without treating an unapproved live enquiry as a test.
- No manual mobile, keyboard, screen-reader or real-device review is claimed here. Automated accessibility contracts do not replace that review.

## 6. Work required before country-page publication or a scale decision

### Business and fulfilment blockers
- Reconcile actual shipment and qualified enquiry history by exact country, date, buyer type, SKU family, order value, freight mode, quote outcome and repeat order.
- Identify the exact Caribbean country/island names from the shipment records.
- Confirm AD Code registration. The last owner-confirmed status is **in process**.
- Produce an approved export-ready SKU register with supplier/stock route, brand provenance, country of origin, exact fitment, SKU-level HS classification, price/cost, MOQ, packed weight/dimensions and contribution margin.
- Verify Delhivery/forwarder serviceability, product acceptance, mode, rate, transit estimate, insurance and customs/importer responsibilities for each destination/postcode/port.
- Confirm the actual Incoterms that Souviks can fulfil; a buyer selection remains a preference until the named place and shipment responsibilities are validated.

### Digital and SEO evidence
- Connect the correct Search Console property and GA4 stream to the Souviks SEO project, or supply approved current exports.
- Complete Google URL Inspection/current index and selected-canonical checks for the three export URLs.
- Capture mobile SERPs and country-specific keyword volumes/trends for the validated keyword clusters.
- Complete a reproducible competitor/first-two-pages review for the approved first-wave countries.
- Complete mobile visual, keyboard and screen-reader review of the English, Hindi and Bengali export pages and all RFQ states.
- Conduct an approved end-to-end RFQ test for lead record, notification delivery, retry/recovery and staff-only access.
- Complete a referring-domain and relevant-authority assessment before proposing outreach.

### Publishing rule
Keep the one worldwide English export hub and the two Indian-language translations as the current public architecture. Add country/region pages only when each proposed page has unique local buyer intent, country-specific SERP evidence, relevant verified catalogue applications, a viable freight/compliance proposition and owner-approved commercial claims. Do not create near-duplicate country pages or country-specific copies of product pages.
