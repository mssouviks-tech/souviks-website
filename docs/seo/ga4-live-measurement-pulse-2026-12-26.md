# GA4 live measurement pulse — 26 December 2026

**PR:** #291 — Draft; measurement changes not in production.
**Source:** Authenticated Google Analytics 4 reporting through Supermetrics.
**Property:** `556058033` (Souviks; production `www.souviks.co.in` hostname stream).
**Filter:** `hostName == www.souviks.co.in`.
**Date window:** 26 November–25 December 2026 inclusive (30 days; Asia/Kolkata).
**Retrieved:** 26 December 2026; query uncached.

## Observed event counts

| Event | Count |
|---|---:|
| `page_view` | 5,021 |
| `session_start` | 3,899 |
| `first_visit` | 3,730 |
| `user_engagement` | 1,642 |
| `view_item` | 1,421 |
| `search` | 388 |
| `view_item_list` | 312 |
| `scroll` | 302 |
| `select_item` | 149 |
| `form_start` | 84 |
| `view_search_results` | 41 |
| `add_to_cart` | 39 |
| `begin_checkout` | 17 |
| `click` | 17 |
| `request_part_click` | 15 |
| `whatsapp_click` | 15 |
| `form_submit` | 12 |
| `view_cart` | 4 |
| `phone_click` | 3 |
| `email_click` | 1 |
| `remove_from_cart` | 1 |

## Lead and purchase evidence

- The returned event-name rows did not include `request_part_start`, `request_part_submit`, `generate_lead` or `purchase`.
- The `transactions` metric returned 0 for the listed event rows; `totalRevenue` also returned 0. `ecommercePurchases` and the `conversions` metric were blank/null in this response.
- This means the reporting query did not observe a completed purchase or the named lead events in this property/window. It does **not** prove that Souviks received zero enquiries or completed zero real orders. Analytics collection, property configuration, server-side payment records and actual enquiry records must be reconciled separately.
- `request_part_click`, `whatsapp_click`, `phone_click`, `email_click`, generic `form_start` and `form_submit` are intent or interaction signals. They are not confirmed leads.
- `add_to_cart` and `begin_checkout` are funnel progress, not payment. A purchase should only be counted after server-confirmed paid status and a deduplicated `purchase` event.

## Outstanding validation

1. Run the production Request-a-Part flow after the relevant client fix is deployed; check GA4 DebugView/Realtime and confirm EmailJS acceptance.
2. Reconcile successful form delivery to first-party enquiry records without treating abandoned starts, clicks or generic submits as leads.
3. Complete a controlled sandbox checkout after the deployed order/freight functions and migrations are aligned. Reconcile server-confirmed paid status, invoice and transaction ID to the GA4 purchase event.
4. Keep separate GA4 properties separate. Do not combine same-named properties or preview/local hosts with the public production hostname.

**Release status:** No production event configuration was changed by this read-only query. PR #291 remains Draft; this pulse does not validate the staged analytics changes.

## First-party Supabase reconciliation — 26 December 2026

A separate read-only aggregate query against the production Supabase project `kjxrfmujzdxatpgegqcs` reconciled website event instrumentation against operational records. No customer-level personal data was queried or returned.

| First-party table | Total rows | Last 90 days | Observed state |
|---|---:|---:|---|
| `orders` | 8 | 8 | 3 paid/processing/Cashfree PAID; 5 failed/cancelled/Cashfree EXPIRED |
| `cashfree_payment_events` | 3 | 3 | 3 SUCCESS events from provider reconciliation |
| `rfqs` | 2 | 1 | submitted |
| `sales_leads` | 2 | 1 | both RFQ / received; source channel unknown |
| `internal_analytics.contact_intent_events` | 8 | 8 | phone/email contact intent; all 8 have no linked lead ID |
| `gst_invoices` | 0 | 0 | no rows in this table |
| `freight_quotes` | 0 | 0 | no rows in this table |

All three paid orders and all three successful payment events were recorded on 21 October 2026 (UTC). The two RFQs/sales_leads records were dated 18 August and 5 October 2026. There are no later paid orders in this Supabase orders table.

The first-party records contain three order rows marked paid/processing/Cashfree PAID and three SUCCESS payment-event rows. However, the deployed `CASHFREE_MODE` environment value was not exposed, so the records cannot yet be classified as production or sandbox. GA4 recorded zero transactions/revenue and no `purchase` event. The order/Analytics discrepancy is real, but a production purchase-measurement failure cannot be concluded until the October 21 payment environment is verified.

The 8 phone/email contact-intent events represent click intent rather than submitted enquiries. Their `lead_id` is null. A click must not be promoted into a lead or RFQ count. The current first-party database has two submitted RFQs and two corresponding RFQ-type lead records; both sales leads have source channel `unknown`. No Request-a-Part lead type was observed in this snapshot.

### Corrective interpretation

- The production measurement problem is now narrowed: order/payment records exist, but GA4 purchase events are not recorded against them.
- GA4 form submissions are not automatically equivalent to delivered/accepted enquiry records. Reconcile a successful submission against EmailJS delivery and the first-party sales-lead table.
- Invoice and freight evidence is incomplete in the current database: the GST invoice and freight quote tables are empty. Do not assume that a paid order automatically has a stored invoice or freight quote.
- No live order, payment, customer row, invoice or freight quote was created or changed during this analysis.
- The fix should emit one deduplicated GA4 `purchase` event only after a server-confirmed PAID status, with the correct transaction ID and GST-exclusive value/tax split according to the established tracking contract. Validate through DebugView/Realtime using an owner-approved test path.


## 90-day follow-on event query — 27 September–25 December 2026

A separate production-host GA4 query was run for the 90-day window ending 25 December 2026. It returned 12,062 `page_view`, 10,120 `session_start`, 1,515 `view_item`, 631 `search`, 134 `form_start`, 54 `add_to_cart`, 19 `form_submit`, 17 `begin_checkout`, 28 `whatsapp_click`, 26 `request_part_click`, 6 `phone_click`, 3 `rfq_click`, and 2 `email_click` events. It returned no `purchase` event and zero transactions/revenue.

This confirms the absence of purchase events in the measured GA4 window; it does not by itself establish missing production events because the three October 21 order/payment rows have not been proven to originate from production rather than sandbox mode. Verify deployed Cashfree mode before classifying them as customer transactions or treating the GA4 absence as a production conversion defect.


## Contact-intent to RFQ/lead relationship — 26 December 2026

A second aggregate-only join queried the first-party linkage fields (no customer PII):
- 2 RFQ rows; both join to a sales-lead row through `sales_leads.rfq_id`.
- 2 sales-lead rows; both have an RFQ ID, so there are no orphan RFQ or lead rows in this snapshot.
- 8 contact-intent events have a visitor UUID; zero have a `lead_id`.
- 7 distinct visitor UUIDs appear across the 8 events.
- No sales-lead row has a `contact_intent_visitor_id` matching a contact-intent visitor event.
- Both existing RFQ leads have `source`, `medium`, `source_channel`, `first_touch_channel` and `last_touch_channel` set to `unknown`.

This is a real attribution and click-to-lead linkage gap. It does not prove that a contact click should become a lead: only a submitted RFQ/Request-a-Part record should create a lead, and any visitor/campaign association must respect the existing consent and privacy contract. The correction should propagate the first-party visitor/UTM context into a successful persisted lead record only; do not retroactively join by approximate timestamp or customer identity.

