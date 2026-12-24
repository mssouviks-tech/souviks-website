# Worldwide Export RFQ — Implementation and Release Specification

**Status:** Implemented in PR #299 staging branch; not yet production-approved.  
**Scope:** Worldwide B2B export enquiries, separate from domestic cart/checkout and inbound Global Sourcing enquiries.

## Current staging implementation

The public export hub and enquiry form are available in the English, Hindi and Bengali page variants:

- `/en/exports` — global English.
- `/hi/exports` — Hindi.
- `/bn/exports` — Bengali.

All three variants use one shared export RFQ runtime and the same commercial and validation rules.

### Buyer and destination fields

The form currently captures contact name, company, buyer type, business email, phone/WhatsApp, destination country, city, postal code/port, quote currency, freight preference, Incoterm preference, supply preference, vehicle/application, optional required-by date, free-text parts/quantities, additional notes and privacy consent.

The country field remains free text so buyers are not blocked by country-list coverage. It provides ISO 3166-1 alpha-2 country/territory-name suggestions from browser `Intl.DisplayNames` data for all 249 assigned entries, including dependent territories where the code is assigned. A buyer can still type a destination name that is not in the suggestion list.

Parts and quantities are captured as a multiline text list. This is not yet a structured line-item builder; the sales team must confirm each requested description, reference and quantity. The parts list and notes are stored in the sales-lead `TEXT` field without the former 4,000-character truncation. A live character counter helps buyers track the submitted text, but the form does not reject a complete RFQ at an arbitrary summary threshold. EmailJS sends a compact notification containing the RFQ reference and directs staff to the full CRM record, avoiding provider payload duplication while retaining every requested line and note.

The Incoterm control deliberately offers only:
- **Please advise based on the shipment**, or
- **I have a preferred term — see additional notes**.

It does not display a broad list of selectable Incoterms until Souviks confirms which terms it can fulfil. If a buyer has a preference, they can state the requested rule and named place/port in additional notes. Any request, including DDP, remains subject to operational review and is not a commitment.

### Submission and lead handling

1. Browser validation checks required fields and consent; a honeypot field provides basic bot filtering.
2. The page generates an `RFQ-<timestamp>` reference and attempts to persist the enquiry and acquisition attribution through the existing rate-limited `record_website_lead_details` RPC as lead type `rfq_guest`. The database path applies its public lead rate limit and rejects duplicate references.
3. Only after the lead record is confirmed does the page send the notification through the existing EmailJS service/template to the Souviks enquiry mailbox. The RFQ details are therefore in the sales-lead register before an email notification is attempted.
4. If lead persistence fails or the public rate limit is reached, the page does not invoke EmailJS. It retains the RFQ reference, locks the original values, and shows a compact WhatsApp handoff with the buyer contact, destination and parts-line count; the buyer is directed to email the complete parts list, notes and drawings with the reference. If the lead record succeeds but EmailJS delivery fails, the same reference remains visible; the buyer can retry the compact notification without creating a duplicate lead.
5. After successful EmailJS delivery, the visitor sees a confirmation state with the reference and can share the reference by WhatsApp or send the full technical list and files by email.
6. Drawings, product photos and spreadsheet lists are not uploaded through this form. Buyers are instructed to email attachments separately and quote the RFQ reference.

The GA4 conversion call uses the existing `generate_lead` event with lead type `export_rfq` immediately after the lead record is confirmed, whether or not the separate EmailJS notification succeeds. It is guarded to run once per pending RFQ reference, including notification retries. Personal contact details, parts notes and destinations are not sent as analytics event parameters.

### Enquiry ownership, acknowledgement and access

- **Monitoring owner:** Souvik monitors export quotation enquiries and owns follow-up.
- **Initial acknowledgement:** Every new enquiry receives an initial acknowledgement within 2 hours. This is an acknowledgement commitment, not a quotation-delivery promise.
- **Quotation timing:** Preparing the quotation may take longer depending on the requested items, technical/fitment checks, supplier availability, backorder sourcing and shipment-specific freight/compliance review. No fixed end-to-end quotation turnaround is promised.
- **Authorised access only:** The live Supabase project was checked on 24 December 2026. `public.sales_leads` has RLS enabled; direct SELECT is not granted to `anon` or `authenticated`; anonymous callers cannot execute the staff lead-list RPC. Authenticated callers can reach that RPC, but it checks the trusted `app_metadata` role/roles claims and accepts only `admin`, `sales` or `owner`. Do not use user-editable `user_metadata` for authorisation.
- **Privacy:** Contact details, destinations and parts requirements must be accessed and handled strictly under the current Souviks Privacy Policy. Access is limited to authorised staff; do not introduce a separate or conflicting retention promise.
- **Deployment dependency:** The production migration list does not yet include `20261223150000_export_rfq_unbounded_details`. Apply and verify that migration through the release process before relying on uncapped long-RFQ storage in production. The PR branch contains the migration; the production RPC still has the earlier 4,000-character limit until it is applied.

The EmailJS browser integration still exposes a public client key by design. The lead-record-before-send sequence reduces normal form spam and ensures recorded enquiries precede notification attempts, but it does not constitute a server-only email API or a challenge-response CAPTCHA. A stronger server-side submission/anti-abuse endpoint remains a future security enhancement if provider-side domain restrictions and current rate limiting are insufficient.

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

- Run an end-to-end submission from each language variant and confirm delivery to `info@souviks.co.in`, correct template rendering, reference visibility and successful lead recording. A browser success state alone is not proof that the sales team received the message.
- Run real end-to-end RFQs in all three locales and verify Souvik receives the email notification and can find the full lead record. The two-hour initial acknowledgement is an owner-confirmed manual operating SLA; no automatic SLA timer or escalation alert is implemented.
- Complete manual assistive-technology review (at least one desktop and one mobile screen-reader pass) of all three page variants and the RFQ confirmation/error/retry states after the automated axe and keyboard checks pass.
- Re-verify the production staff roles and least-privilege CRM access at release; continue to apply the published Souviks Privacy Policy to enquiry data and retention.
- Approve the operational Incoterm list and exact quotation template/required named-place fields before exposing any fixed terms as selectable choices.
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
- Only the “advise” and “other preference” Incoterm choices are selectable until operational approval.
- The email notification contains the destination, buyer, selected currency, requested freight/Incoterm preference, vehicle/application, parts list, notes and RFQ reference.
- Duplicate lead references do not overwrite existing lead details; lead tracking is rate-limited.
- The confirmation does not represent an enquiry as an order, stock reservation, freight booking or dispatch confirmation.
- Domestic Request-a-Part, cart and checkout behaviour remains unchanged.
