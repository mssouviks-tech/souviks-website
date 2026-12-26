# Worldwide Export RFQ — Implementation and Release Specification

**Status:** Deployed to production through PR #299 and PR #305; operational end-to-end release checks remain open.  
**Last verified:** 25 December 2026.  
**Scope:** Worldwide B2B export enquiries, separate from domestic cart/checkout and inbound Global Sourcing enquiries.

## Production page variants

The public export hub and enquiry form are live in the English, Hindi and Bengali page variants:

- `/en/exports` — global English.
- `/hi/exports` — Hindi.
- `/bn/exports` — Bengali.

PR #305 added the export homepage discovery links in all three locales and the complete Incoterms® 2020 preference selector. The export selector treats the chosen term as a buyer preference only; a quote must still validate a named place/port and operational responsibilities.

## Buyer and destination fields

The form captures contact name, company, buyer type, business email, phone/WhatsApp, destination country, city, postal code/port, quote currency, freight preference, Incoterm preference, supply preference, vehicle/application, optional required-by date, free-text parts/quantities, additional notes and privacy consent.

The country field remains free text so buyers are not blocked by country-list coverage. It provides ISO 3166-1 alpha-2 country/territory-name suggestions from browser `Intl.DisplayNames` data for all 249 assigned entries, including dependent territories where the code is assigned. A buyer can still type a destination name that is not in the suggestion list.

Parts and quantities are captured as a multiline text list. This is not yet a structured line-item builder; the sales team must confirm each requested description, reference and quantity. The full parts list and notes are stored in the sales-lead `TEXT` field. A live character counter helps buyers track the submitted text. EmailJS sends a compact notification containing the RFQ reference and directs staff to the full CRM record, avoiding provider payload duplication while retaining the buyer's complete requirement.

The Incoterms® 2020 selector offers **Please advise based on the shipment** plus all 11 rules, grouped by transport mode:

- Any mode of transport: EXW, FCA, CPT, CIP, DAP, DPU and DDP.
- Sea and inland waterway transport: FAS, FOB, CFR and CIF.

The control is explicitly labelled **preference (request only)**. The chosen rule's full name is carried into the CRM lead details and EmailJS/WhatsApp notification summary, followed by a subject-to-confirmation qualifier. This preserves the buyer's request for quotation review; it does not mean Souviks has accepted the term or can fulfil it. The export team must validate the requested term, named place/port, carriage, insurance, export/import clearance and tax responsibilities before confirming the applicable Incoterm in the written quotation. In particular, selecting DDP does not promise DDP service.

## Submission and lead handling

1. Browser validation checks required fields and consent; a honeypot field provides basic bot filtering.
2. The page generates an `RFQ-<timestamp>` reference and attempts to persist the enquiry and acquisition attribution through the rate-limited `record_website_lead_details` RPC as lead type `rfq_guest`. The database path applies its public lead rate limit and rejects duplicate references.
3. Only after the lead record is confirmed does the page send the notification through the existing EmailJS service/template to the Souviks enquiry mailbox. The RFQ details are therefore in the sales-lead register before an email notification is attempted.
4. If lead persistence fails or the public rate limit is reached, the page does not invoke EmailJS. It retains the RFQ reference, locks the original values, and shows a compact WhatsApp handoff with the buyer contact, destination and parts-line count; the buyer is directed to email the complete parts list, notes and drawings with the reference. If the lead record succeeds but EmailJS delivery fails, the same reference remains visible; the buyer can retry the compact notification without creating a duplicate lead.
5. After successful EmailJS delivery, the visitor sees a confirmation state with the reference and can share the reference by WhatsApp or send the full technical list and files by email.
6. Drawings, product photos and spreadsheet lists are not uploaded through this form. Buyers are instructed to email attachments separately and quote the RFQ reference.

The GA4 conversion call uses the existing `generate_lead` event with lead type `export_rfq` immediately after the lead record is confirmed, whether or not the separate EmailJS notification succeeds. It is guarded to run once per pending RFQ reference, including notification retries. Personal contact details, parts notes and destinations are not sent as analytics event parameters.

## Production database migration — resolved 25 December 2026

The production Supabase database initially still used the old 4,000-character truncation in `record_website_lead_details`, even though the application and the migration file had already been updated. This was confirmed against the live function definition and applied migration history.

The fix is now deployed to production as migration **`20261225172118_export_rfq_unbounded_details`**. The migration:
- replaces `record_website_lead_details` so `lead_details` is stored in full, without `left(..., 4000)`;
- preserves the existing public lead rate-limit and duplicate-reference call path;
- retains the field-level limits on customer name, phone, email and company; and
- explicitly revokes execution from `PUBLIC` and grants the RPC to `anon`, `authenticated` and `service_role`, as required by the public enquiry flow.

**Verification passed:** a controlled test submitted a 5,001-character RFQ details string, asserted that the database stored exactly 5,001 characters, and deleted the temporary test lead. The function definition was then re-read from production and the new migration version was confirmed in the applied migration list.

The repository migration filename is synchronized with the production version in the companion migration-history PR. Do not restore the former `20261223150000_export_rfq_unbounded_details.sql` filename; that version was never applied to production.

## Enquiry ownership, acknowledgement and access

- **Monitoring owner:** Souvik monitors export quotation enquiries and owns follow-up.
- **Initial acknowledgement:** Every new enquiry receives an initial acknowledgement within 2 hours. This is an acknowledgement commitment, not a quotation-delivery promise.
- **Quotation timing:** Preparing the quotation may take longer depending on the requested items, technical/fitment checks, supplier availability, backorder sourcing and shipment-specific freight/compliance review. No fixed end-to-end quotation turnaround is promised.
- **Authorised access only:** `public.sales_leads` has RLS enabled; direct SELECT is not granted to `anon` or `authenticated`. The staff lead-list RPC checks trusted `app_metadata` role/roles claims and accepts only `admin`, `sales` or `owner`. Do not use user-editable `user_metadata` for authorisation.
- **Public RPC security:** The public guest RFQ RPC is intentionally executable by anonymous callers because it receives unauthenticated buyer submissions. Supabase security lint flags the exposed `SECURITY DEFINER` lead RPCs for review. The current design relies on strict lead-type/reference validation, rate limiting, duplicate-reference protection, limited input lengths and RLS-protected lead records. This remains a security-hardening review item; do not remove anonymous RFQ intake or broaden direct table access to silence the warning.
- **Privacy:** Contact details, destinations and parts requirements must be accessed and handled strictly under the current Souviks Privacy Policy. Access is limited to authorised staff; do not introduce a separate or conflicting retention promise.

The EmailJS browser integration still exposes a public client key by design. The lead-record-before-send sequence reduces normal form spam and ensures recorded enquiries precede notification attempts, but it does not constitute a server-only email API or a challenge-response CAPTCHA. A stronger server-side submission/anti-abuse endpoint remains a future security enhancement if provider-side domain restrictions and current rate limiting are insufficient.

## Analytics verification — 25 December 2026

- The Souviks Google Search Console property and two GA4 properties are authenticated through the connected Supermetrics account. The separate OpenSEO project settings still report those integrations as disconnected; that does not mean the Supermetrics connections are unavailable.
- In the last 28 days, the GSC country aggregate reported Bangladesh 7 clicks / 402 impressions; Sri Lanka 6 / 220; Kenya 0 / 60; Nepal 5 / 257; and Trinidad & Tobago 1 / 4. These are all-site organic search totals, not export-hub performance.
- The three export URLs returned no rows in the last-28-day GSC landing-page report.
- The GA4 property used for the event audit showed no export-page landing sessions in the last 28 days. The property-wide event list contained `page_view`, `session_start`, `first_visit` and `user_engagement`, but no observed `generate_lead` event. This is not proof the event code is missing: the runtime calls the existing analytics wrapper after a lead record is confirmed, but no export-RFQ conversion has yet been evidenced in live GA4.
- Do not claim conversion tracking is validated until an approved test RFQ has been recorded and the `generate_lead` event appears in the correct GA4 property without buyer PII.

## Commercial and fulfilment rules

- The active main catalogue is the primary product source; presence in the catalogue is not a stock guarantee.
- Selected imported-source engine and other products may be considered as backorders. The stated maximum of up to 45 days is a sourcing lead time for confirmed eligible items, not freight transit or customs clearance.
- Quote currency: INR or USD.
- MOQ: SKU-specific.
- Payment: advance payment; exact amount/instructions belong in the written quotation.
- Quote validity: 15 days unless the written quotation says otherwise.
- Courier, air and sea are preferences only. Serviceability, accepted goods, packed weight/dimensions, insurance, transit estimate and freight charge are checked per destination and shipment.
- IEC is active. AD Code registration remains in process and is a commercial export dispatch gate.
- GST/export tax treatment must be checked for the actual transaction; the current owner instruction is IGST payment followed by refund, subject to accountant/customs-broker verification.
- No product origin, fitment, stock, country coverage, shipping time, landed duty or DDP capability may be promised without current SKU- and destination-specific evidence.

## Launch gates still open

- Run an approved end-to-end submission from each language variant and confirm delivery to `info@souviks.co.in`, correct template rendering, reference visibility, successful lead recording and the GA4 conversion event. A browser success state alone is not proof that the sales team received the message.
- Complete manual assistive-technology review (at least one desktop and one mobile screen-reader pass) of all three page variants and the RFQ confirmation/error/retry states after the automated axe and keyboard checks pass.
- Re-verify the production staff roles and least-privilege CRM access at release; continue to apply the published Souviks Privacy Policy to enquiry data and retention.
- Confirm the operational Incoterm list and exact quotation template/required named-place fields before exposing any fixed terms as selectable choices.
- Complete AD Code registration and validate export documentation for each shipment.
- Verify SKU-level brand/provenance, country of origin, fitment, stock/backorder source, HS classification, packed dimensions/weight and commercial margin.
- Obtain destination- and product-specific freight/compliance checks before accepting a commercial order.

## Future enhancements — not represented as complete

- Structured multi-line product rows with per-line quantity, brand, reference and technical notes.
- Private file upload with content-type/size validation, malware scanning, private storage and controlled access. Do not attach uploads to a public URL.
- Buyer acknowledgement email and status tracking, once an approved acknowledgement workflow and owner are defined.
- Server-generated RFQ identifiers or an idempotent server-side submission endpoint, if the current rate-limited lead reference/RPC pattern is replaced.
- Staff-facing export enquiry queue, quotation status and export outcome reporting if the existing sales-lead workflow is insufficient.

## Acceptance checks

- English, Hindi and Bengali export pages load as indexable static pages with self-canonicals, reciprocal language alternates and sitemap entries.
- Any destination can be typed; the country suggestion list contains 249 unique ISO 3166-1 alpha-2 entries.
- Required fields and privacy consent block invalid submission.
- Only the buyer preference workflow is shown until operational approval.
- The email notification contains the destination, buyer, selected currency, requested freight/Incoterm preference, vehicle/application and RFQ reference, and points staff to the complete CRM record.
- Duplicate lead references do not overwrite existing lead details; lead tracking is rate-limited.
- The confirmation does not represent an enquiry as an order, stock reservation, freight booking or dispatch confirmation.
- Domestic Request-a-Part, cart and checkout behaviour remains unchanged.
