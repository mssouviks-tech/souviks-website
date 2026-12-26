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
