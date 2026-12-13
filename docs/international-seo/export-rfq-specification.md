# International Export RFQ — Workflow Specification

**Status:** Design specification only; no production form or submission route has been implemented.  
**Basis:** International SEO Strategy, Section 9.

## Purpose

Capture qualified B2B enquiries from Bangladesh and Sri Lanka without sending buyers into the domestic INR checkout or the domestic Request a Part flow.

## Required buyer fields

| Field | Requirement | Validation / use |
|---|---|---|
| Buyer / company name | Required | Business identity and CRM record |
| Business email | Required | Prefer business address; capture for reply and audit trail |
| Destination country | Required | Bangladesh or Sri Lanka during this pilot; do not expose Nepal as active offer |
| Delivery city / port | Required | Route/freight and destination clearance |
| Product name or Souviks product URL | Required | Tie enquiry to a known catalogue record |
| Quantity | Required | Positive numeric value and unit |
| Preferred brand | Required | Allow “no preference / identify for me” where applicable |
| Vehicle make/model/year/engine/axle/gearbox | Required where fitment matters | Prevent broad or incorrect application quoting |
| Preferred transport | Required | Air / courier / sea |
| Privacy and enquiry consent | Required | Explicit acknowledgement before submission |

## Optional / conditional fields

- Part-label or product-photo upload: strongly encouraged for identification.
- Approved public part reference: optional; do not expose restricted internal IDs or supplier-only mappings.
- Destination port and special instructions: optional in the first contact where city is not enough.
- Requested Incoterm: optional; allow buyer preference but do not promise DDP by default.
- Target delivery date: optional; must not become a promise.

## Submission and CRM workflow

1. Validate required fields and consent server-side.
2. Apply spam protection and file-upload safeguards.
3. Create a unique, auditable RFQ ID at the server, not only in the browser.
4. Store the RFQ and its attachments in a private, access-controlled location.
5. Send an acknowledgement to the buyer and route the record to the named Souviks export enquiry owner.
6. Sales checks buyer identity, destination, product list, quantity, brand and urgency.
7. Product reviewer confirms identity, fitment, brand/provenance, availability, origin and SKU-level HS classification.
8. Export/compliance owner or broker checks restrictions, documentation and destination-side assumptions.
9. Freight forwarder checks packed gross/volumetric weight, dimensions, mode, lane, insurance and chargeable-weight assumptions.
10. Send an itemised quotation with currency, MOQ, validity, product pricing, freight/insurance treatment, Incoterms 2020 named place/port, payment terms, dispatch estimate and exclusions.
11. Record outcomes: qualified / not qualified, quote issued, follow-up, won/lost and reason, order value and gross contribution.

## Analytics events

- `export_rfq_start`
- `export_rfq_submit`
- `export_whatsapp_click`
- `export_email_click`
- `export_catalogue_download`
- `export_quote_issued` (CRM/offline import where feasible)
- `export_order_won`

Capture market page, source/medium, campaign, landing URL, product/category interest, buyer type and RFQ ID. **Do not send personal data in analytics event parameters.** Use GSC for search performance, GA4 for site interaction and the sales/quotation register for commercial outcomes.

## Acceptance tests

- Valid Bangladesh RFQ creates one RFQ ID and reaches the assigned sales owner.
- Valid Sri Lanka RFQ creates one RFQ ID and reaches the assigned sales owner.
- Missing required fields or consent block submission.
- Invalid/oversized/disallowed uploads are rejected; attachments are not publicly accessible.
- Duplicate submissions are prevented or clearly reconciled.
- Acknowledgement does not promise price, stock, delivery time or customs outcome.
- Mobile form is readable and can be completed.
- Events are recorded without PII.
- Domestic `/en/request-part`, cart and checkout behaviour remain unchanged.

## Decisions required before implementation

- Receiving mailbox / CRM or private storage system.
- Named RFQ owner and human response SLA.
- Approved enquiry acknowledgement wording.
- Allowed upload formats and maximum file size.
- Privacy wording, retention period and authorised internal access.
- Export terms and quotation template.
