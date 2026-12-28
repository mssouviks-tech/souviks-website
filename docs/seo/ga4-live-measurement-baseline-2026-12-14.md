# Live GA4 Measurement Baseline — 14 December 2026

**Programme:** Souviks SEO Growth Programme 2027
**Source:** Authenticated Google Analytics 4 connector through Supermetrics (read-only reporting).
**Reporting window:** 11 September–10 December 2026, inclusive (91 days).
**Scope filter:** `hostName == www.souviks.co.in`.
**Status:** The active production Measurement ID and GA4 web stream have been matched to property `556058033`; event debugging and first-party lead/order reconciliation remain open.

## 1. Property selection and limitations

The connected account exposes two GA4 web properties both named **Souviks**. The configured Measurement ID was extracted from the repository's `assets/js/site-core.js` on both `main` and the SEO draft branch, then independently verified in the live production homepage's referenced `site-core.js` asset.

| Property ID | Stream ID | Stream name | Measurement ID | Default URI | Match to current production code |
|---|---:|---|---|---|---|
| `556058033` | `15850488562` | Souviks | `G-FDLYP5QB8V` | `https://souviks.co.in` | **Yes — active production Measurement ID** |
| `545011344` | `15238500829` | Souviks Website | `G-1JKLCL794E` | `https://www.souviks.co.in` | No — different Measurement ID, not referenced by the current production script |

**Canonical reporting choice:** use property `556058033` / stream `15850488562` / Measurement ID `G-FDLYP5QB8V`. This is the one the currently deployed website actually configures. Do not combine the other identically named property into SEO reporting. Note that the selected stream's Admin default URI is the apex domain while the live website canonical host and reporting scope are `www.souviks.co.in`; retain the exact `hostName == www.souviks.co.in` filter used for all metrics in this report.

The selected property's unfiltered host breakdown also contains substantial `127.0.0.1` and Cloudflare Pages preview traffic. All reported figures below therefore use the exact production hostname filter.

Google Search Console remains a separate data source. It is now authenticated for `sc-domain:souviks.co.in`; page-filtered Web query reports for seven priority URLs are recorded separately in the live GSC baseline. Search Console performance reporting does not provide URL Inspection verdicts or Google's selected canonical.

## 2. Organic acquisition

| Metric | Live GA4 result |
|---|---:|
| Organic Search sessions | 1,050 |
| Engaged sessions | 607 |
| Engagement rate | 57.81% |

The archived 91-day GSC report for the same dates recorded 1,050 clicks, 43,322 impressions, 2.42% CTR and average position 8.34. The identical count of 1,050 must not be treated as a one-to-one match: Search Console clicks and GA4 sessions are different metrics and have different collection/attribution rules.

The GA4 device query returned 765 mobile, 287 desktop and 1 tablet Organic Search sessions. Those dimensioned rows total 1,053, three above the 1,050 channel-level Organic Search result. Do not derive device shares from this breakdown until the difference is reconciled.

## 3. Observed production-host events

The event-name report returned the following counts:

| Event | Event count | Interpretation |
|---|---:|---|
| `page_view` | 10,114 | Page views |
| `session_start` | 8,731 | Session starts |
| `first_visit` | 8,535 | First visits |
| `user_engagement` | 2,128 | Engagement events |
| `view_item` | 786 | Product-detail views |
| `scroll` | 491 | Scroll events |
| `search` | 452 | Internal catalogue searches |
| `view_item_list` | 141 | Product-list views |
| `form_start` | 71 | Generic form starts |
| `select_item` | 69 | Product selections |
| `view_search_results` | 52 | Search-result views |
| `add_to_cart` | 38 | Cart additions |
| `click` | 18 | Generic clicks |
| `request_part_click` | 16 | Request-a-Part CTA clicks; not submitted enquiries |
| `whatsapp_click` | 14 | WhatsApp contact-intent clicks; not confirmed conversations |
| `form_submit` | 13 | Generic form-submit events; form delivery/lead qualification not proven by this event alone |
| `phone_click` | 3 | Telephone clicks; not connected calls |
| `rfq_click` | 3 | RFQ CTA clicks; not submitted RFQs |
| `email_click` | 1 | Email clicks; not sent or received email |

The query did not return `request_part_start`, `request_part_submit`, `generate_lead` or `purchase` in the event-name set.

## 4. Lead and order measurement gap

Separate queries for the configured key-event counts (`qualify_lead`, `purchase`, `close_convert_lead`) and ecommerce purchase/transaction metrics returned no rows. The channel report showed zero values in its conversions field; the event breakdown returned null conversion values. This is **no usable evidence of measured submitted leads or purchases in this query**, not proof that Souviks received zero enquiries or orders.

Actions required before reporting organic conversions:

- Keep property `556058033` / Measurement ID `G-FDLYP5QB8V` and the exact production hostname filter; exclude local/preview hosts.
- Use GA4 DebugView/Realtime on controlled journeys to determine whether `request_part_start` and `request_part_submit` fire once and only after the intended actions.
- Verify that `request_part_submit` corresponds to successful form delivery, then reconcile it with first-party lead records. A generic `form_submit` event is not enough.
- Confirm server-verified `purchase` receipt and deduplication, then reconcile against paid orders/invoices. Do not infer purchases from `add_to_cart` or RFQ clicks.
- Keep `whatsapp_click`, `phone_click` and `email_click` as micro-conversions/contact-intent events, not submitted or qualified leads.
- Confirm key-event configuration only after the intended event semantics are verified.

## 5. Organic landing-page examples

The top returned Organic Search landing-page rows included:

| Landing page | Sessions | Engaged sessions | Engagement rate |
|---|---:|---:|---:|
| `/en/products/885425102829-kit-clpr-plate-tata-ace-wbrg` | 30 | 21 | 70.00% |
| `/en/products/886409000006-kit-filter-element-15l22l-bs6` | 22 | 10 | 45.45% |
| `/en/products/885425092829-set-of-3-cp-pr-crb-190-dia` | 20 | 12 | 60.00% |
| `/` | 15 | 13 | 86.67% |
| `/en/products/554629100110-clutch-master-cylinder-with-hose-bs6` | 12 | 4 | 33.33% |

These are examples from the returned landing-page rows, not a complete landing-page inventory and not evidence of an enquiry or sale.

## 6. Reporting rules

1. Keep GSC clicks and GA4 sessions in separate columns.
2. Retain the exact production hostname filter in every GA4 query.
3. Use the production-configured property `556058033` / Measurement ID `G-FDLYP5QB8V`; do not combine the second property `545011344`.
4. Do not report contact clicks as leads, form clicks as submissions, or carts as orders.
5. Reconcile submitted enquiries to first-party lead records and purchases to paid orders/invoices before attributing business outcomes to organic search.
6. Treat this as a dated 91-day baseline; refresh with the same date logic and filters before period-on-period comparisons.


## Critical privacy finding — product-detail enquiry URL exposure

A page-path breakdown of the live `form_submit` event report showed that the product-detail enquiry form was using the browser's default GET submission. The resulting URL query included customer-entered fields for name, telephone, vehicle, part reference and requirement text. This is personal/customer-entered information and must not be transmitted in GA4 page locations or referrers.

The finding is recorded without reproducing any actual customer values. It is a production privacy defect, separate from the absence of the newer Request-a-Part funnel events.

**Draft-branch remediation (14 December):**
- Replace the PDP form's default GET behaviour with a short-lived same-tab handoff to the existing `/request-part` workflow.
- Store form fields in `sessionStorage` for no more than ten minutes and remove the handoff immediately when the Request-a-Part page consumes it.
- Put only public catalogue identifiers (product ID, part reference, product name and brand) in the destination URL; never put customer fields in a URL.
- Restrict GA4 `page_location` and `page_referrer` query strings to validated campaign/ad identifiers; discard all other parameters and UTM values resembling email/telephone data.
- Extend the analytics privacy regression to simulate a PDP submission and assert that form values are absent from the redirect URL and GA4 payload.

**CI verification (14 December):** The PR-specific `seo-draft-validation` job passed the analytics privacy, lead attribution, contact-intent, ecommerce and whitespace checks on commit `31011e357572923de52d4818cf968c924bd2a4e3`. A subsequent test-only change preserved the URL fragment in the browser-address-bar scrub assertion and updated the explicit handoff-start assertion. Those last two assertion adjustments are awaiting a fresh green run on the current PR head.

**Release boundary:** The fix is staged in PR #291 and is not yet deployed. Re-run the privacy regression and inspect the PR preview before release. After an approved release, re-check GA4 Realtime/debug traffic and the production form flow. The historical report proves some earlier URLs were collected; this source change prevents future leakage and does not retroactively erase historical GA4 records.


**Additional native-form safeguard:** Static PDPs keep stable IDs for client-side field lookup, but their customer-input controls have their HTML `name` attributes removed during the catalogue build. The shared runtime also strips names from existing PDP controls at page initialisation and immediately before submit. This means a native browser GET cannot serialize those values into the address bar after the shared runtime has loaded. The post-build priority-product test checks the generated static output. The handoff still uses short-lived same-tab storage and the Request-a-Part submission flow.

## 7. Seven-day production event pulse — 7–13 December 2026

**Property:** `556058033` / Measurement ID `G-FDLYP5QB8V` / stream `15850488562`
**Filter:** `hostName == www.souviks.co.in`
**Date window:** 7 December–13 December 2026, inclusive.

| Event | Event count |
|---|---:|
| `page_view` | 1,427 |
| `session_start` | 1,192 |
| `first_visit` | 1,167 |
| `user_engagement` | 406 |
| `view_item` | 333 |
| `search` | 87 |
| `scroll` | 55 |
| `select_item` | 40 |
| `view_item_list` | 37 |
| `view_search_results` | 10 |
| `add_to_cart` | 6 |
| `form_start` | 5 |
| `request_part_click` | 2 |
| `click` | 1 |
| `whatsapp_click` | 1 |

Separate queries for `request_part_start`, `request_part_submit`, `generate_lead` and `purchase` did not return event rows. The conversion report and the property-specific key-event metrics (`qualify_lead`, `purchase`, `close_convert_lead`) also returned no rows for this window.

**Interpretation:** Discovery and contact-intent events are being received on the configured production property. The expected submitted-enquiry and purchase events remain unverified/unobserved in these reports. A missing event row is not proof of zero enquiries or orders; reconcile the GA4 event stream to the actual first-party lead and paid-order records.

This seven-day pulse is a separate operational check, not a replacement for the 91-day baseline above and not a period-on-period performance claim. It does not prove successful form delivery, lead qualification or payment completion.

## 14 December 2026 single-day production event pulse — retrieved 15 December

**Source:** Authenticated GA4 reporting connector.
**Property:** `556058033`; production hostname filter `www.souviks.co.in`.
**Date:** 14 December 2026 (Asia/Kolkata).

| Event | Event count |
|---|---:|
| `page_view` | 118 |
| `session_start` | 99 |
| `first_visit` | 96 |
| `view_item` | 36 |
| `user_engagement` | 34 |
| `search` | 23 |
| `view_item_list` | 7 |
| `scroll` | 4 |
| `view_search_results` | 3 |
| `click` | 2 |
| `whatsapp_click` | 2 |

The event-name result contained no rows for `request_part_start`, `request_part_submit`, `generate_lead` or `purchase`. The returned `conversions` column was null for every event row, so this pulse does not establish conversion counts. A missing analytics event is not proof that no enquiry or order occurred; first-party lead and paid-order reconciliation remains required.

This one-day pulse is kept separate from the 91-day GA4 baseline and the 7–13 December pulse. Do not combine their counts or infer a trend from different reporting windows.


## 15 December 2026 rolling seven-day production pulse — retrieved 15 December

**Source:** Authenticated Supermetrics GA4 reporting connector; live query (\`cache_used=false\`).
**Property:** \`556058033\` / stream \`15850488562\` / Measurement ID \`G-FDLYP5QB8V\`.
**Filter:** \`hostName == www.souviks.co.in\`.
**Date window:** 8 December–14 December 2026, inclusive (Asia/Kolkata). The current day was not included in this rolling seven-day result.

### Acquisition

| Channel | Sessions | Engaged sessions | Conversions reported |
|---|---:|---:|---:|
| Organic Search | 181 | 103 | 0 |
| Direct | 906 | 8 | 0 |
| AI Assistant | 22 | 17 | 0 |
| Unassigned | 19 | 4 | 0 |
| Referral | 1 | 1 | 0 |

Organic Search engagement rate from this result is 56.91% (103 / 181). Keep the channel scope separate from the overall event counts below.

### Production-host event counts

| Event | Event count |
|---|---:|
| \`page_view\` | 1,385 |
| \`session_start\` | 1,130 |
| \`first_visit\` | 1,103 |
| \`user_engagement\` | 417 |
| \`view_item\` | 329 |
| \`search\` | 88 |
| \`scroll\` | 58 |
| \`view_item_list\` | 47 |
| \`select_item\` | 40 |
| \`view_search_results\` | 11 |
| \`add_to_cart\` | 4 |
| \`form_start\` | 4 |
| \`click\` | 3 |
| \`request_part_click\` | 3 |
| \`whatsapp_click\` | 3 |

A second query by date/event/page path returned the three \`request_part_click\` events on:
- 8 December: \`/en/brands/alok\` (1)
- 9 December: \`/en/products\` (1)
- 14 December: \`/en/products?sort=price-desc&vehicles=Eicher+1110\` (1)

No rows were returned in the 8–14 December window for \`form_submit\`, \`request_part_start\`, \`request_part_submit\`, \`generate_lead\`, \`purchase\`, \`email_click\`, \`phone_click\` or \`rfq_click\`.

### Conversion and purchase validation

| Metric | Reported total |
|---|---:|
| Conversions | 0 |
| Transactions | 0 |
| Ecommerce purchases | 0 |
| Key events — \`qualify_lead\` | 0 |
| Key events — \`purchase\` | 0 |
| Key events — \`close_convert_lead\` | 0 |

**Interpretation:** this is another live reporting snapshot with no measured submitted-enquiry or purchase events. It is not proof that Souviks received no enquiries or orders. Validate the live form journey in DebugView/Realtime and reconcile with first-party lead records, orders and invoices before using these metrics for SEO conversion claims.

This 8–14 December window overlaps the earlier 7–13 December pulse by six days. Treat it as a refreshed rolling snapshot, not an independent period-on-period comparison. The query was live and uncached; the absence of expected events is still subject to GA4 event collection, processing and connector/reporting semantics.


## 15 December 2026 — refreshed production measurement and source-code cross-check

**Production property:** `556058033`

**Web stream:** `15850488562`

**Measurement ID:** `G-FDLYP5QB8V`

**GA4 filter:** `hostName == www.souviks.co.in`

**Reporting connector:** authenticated, read-only Supermetrics GA4 API.

### Refreshed 91-day production-host baseline — 11 Sep–10 Dec 2026

The production-host event query returned the following counts. The query result was served from the connector's result cache at the 15 December refresh; it is retained as a repeatable reporting snapshot, not a DebugView/live-device test.

| Event | Event count |
|---|---:|
| `page_view` | 10,114 |
| `session_start` | 8,731 |
| `first_visit` | 8,535 |
| `user_engagement` | 2,128 |
| `view_item` | 786 |
| `scroll` | 491 |
| `search` | 452 |
| `view_item_list` | 141 |
| `form_start` | 71 |
| `select_item` | 69 |
| `view_search_results` | 52 |
| `add_to_cart` | 38 |
| `click` | 18 |
| `request_part_click` | 16 |
| `whatsapp_click` | 14 |
| `form_submit` | 13 |
| `phone_click` | 3 |
| `rfq_click` | 3 |
| `email_click` | 1 |

Organic Search returned **1,050 sessions / 607 engaged sessions**, a 57.81% engagement rate. The device-filtered Organic Search report returned 765 mobile, 287 desktop and 1 tablet session (1,053 total), three above the channel-level 1,050. Do not calculate final organic device shares from this breakdown until that dimensioned-total difference is reconciled.

The event report returned zero for the reported conversions and the configured key-event metrics `qualify_lead`, `purchase` and `close_convert_lead`. No rows were returned for `request_part_start`, `request_part_submit`, `generate_lead` or `purchase` in the event-name list. This is missing analytics evidence, not proof of zero real enquiries or orders.

### Uncached rolling seven-day pulse — 8–14 Dec 2026

| Event | Event count |
|---|---:|
| `page_view` | 1,385 |
| `session_start` | 1,130 |
| `first_visit` | 1,103 |
| `user_engagement` | 417 |
| `view_item` | 329 |
| `search` | 88 |
| `scroll` | 58 |
| `view_item_list` | 47 |
| `select_item` | 40 |
| `view_search_results` | 11 |
| `add_to_cart` | 4 |
| `form_start` | 4 |
| `click` | 3 |
| `request_part_click` | 3 |
| `whatsapp_click` | 3 |

Organic Search returned **181 sessions / 103 engaged sessions** (56.91%). No `form_submit`, `request_part_start`, `request_part_submit`, `generate_lead`, `purchase`, `email_click`, `phone_click` or `rfq_click` rows were returned for this production-host window. Conversion and key-event metrics were zero. The seven-day query was uncached at retrieval.

### Source-code cross-check — main vs PR #291

This check explains which missing event rows should be expected on current production and which still require debugging:

| Event | Current `main` source | PR #291 draft source | Meaning |
|---|---|---|---|
| `generate_lead` | Present: shared `trackLead` maps to GA4 `generate_lead`; the production Request-a-Part handler calls it after EmailJS accepts the submission. | Present, but emitted only when the first-party lead RPC confirms `recorded: true`. | Not observed in the 30-day production report. A failed test submission on 15 December did not reach success confirmation; it does not validate the successful path. Test EmailJS delivery and first-party persistence separately. |
| `request_part_start` | Absent. | Present on the first Request-a-Part/PDP inquiry interaction. | Its absence in production is expected until PR #291 is deployed. |
| `request_part_submit` | **Present:** emitted after EmailJS accepts the Request-a-Part submission. | Present after EmailJS acceptance; the PR separates this delivery event from the persistence-gated `generate_lead`. | Not observed in the 30-day production report, but this is **not a PR-only event**. Verify a successful EmailJS submission in DebugView; do not infer success from generic `form_submit`. |
| `purchase` | Present in the cart client; gated on server-confirmed `payment_status === "paid"` and protected against duplicate emission. | Present. | No event was observed in reporting. Verify only using a sandbox-paid test order or an actual owner-approved paid test; do not fake the event. |

**Relevant main-branch files:** `assets/js/site-core.js` (shared `generate_lead` mapping), `assets/js/bundles/request-part.js` (both `request_part_submit` and `generate_lead` after EmailJS success), and `assets/js/source/cart/cart.js` (verified purchase gate). PR #291 adds `request_part_start`, a secure PDP-to-Request-a-Part session handoff and URL query sanitisation; it also changes `generate_lead` to require a confirmed first-party lead record. It does **not** introduce `request_part_submit` for the first time.

### Next test — DebugView, not another aggregate query

1. Start a personal-device debug session through Google Tag Assistant.
2. Open GA4 property `556058033` → **Admin → Data display → DebugView** and select that device.
3. Run one owner-approved Request-a-Part test using explicitly disposable test details. After EmailJS succeeds, confirm that `request_part_submit` appears once. Separately confirm whether the first-party lead RPC returns `recorded: true`; only then should the PR's `generate_lead` appear.
4. After PR #291 is released, confirm `request_part_start` on the first field interaction and confirm that the PDP handoff keeps customer details out of the URL.
5. Validate `purchase` only after a server-confirmed paid sandbox or owner-approved test order. Reconcile its transaction ID to the order record.

The current reporting connector cannot expose DebugView or prove that a browser action was received in real time. Use the access instructions in `gsc-ga4-access-guide-2026-12-15.md` for the exact Tag Assistant and permission steps.

## Tag Assistant export review — 15 December 2026

**Source:** Owner-uploaded Tag Assistant export, captured 15 December 2026 at 20:23:20 IST.\
**Origin:** `https://www.souviks.co.in`\
**Google tag destination:** `G-FDLYP5QB8V`\
**Privacy handling:** the raw export contains form field identifiers and interaction detail. It is not committed to the repository; this document records only event and execution summaries.

### Capture summary

The trace contains five page groups across the production hostname: `/`, `/en/`, `/en/request-part` and `/en/cart` (the homepage was revisited). The base Google tag/configuration loaded on the captured pages. The container's initialization/All Pages rule and the listed Enhanced Measurement tags show successful execution in the captured trace.

| Page / flow | Trace observation |
|---|---|
| Homepage | One `request_part_click` event recorded on `/en/`. |
| Request-a-Part | Seven form-interaction events and one internal GTM `gtm.formSubmit` event. That form event has `gtm.formCanceled=true`. |
| Cart | One `view_cart`, two `begin_checkout` events and two internal GTM `gtm.formSubmit` events; both form submits are cancelled by client-side handling. |
| Purchase | No `purchase` event in the capture. |
| Lead | No `generate_lead` event in the capture. |
| Funnel start/submit | No `request_part_start` or `request_part_submit` event in the capture. |

### Interpretation

1. The base Google tag is present and the trace records app-level `request_part_click`, `view_cart` and `begin_checkout` events. This means analytics is not globally absent from the browser session.
2. The Request-a-Part form uses JavaScript submission handling. Its cancelled `gtm.formSubmit` is an internal GTM auto-event, not proof of successful EmailJS delivery and not a GA4 `form_submit` success event.
3. Current production `main` contains the `generate_lead` call only after EmailJS accepts a Request-a-Part submission. Because no `generate_lead` appears in this capture, the trace does not demonstrate a successful form-delivery event. Possible explanations include an unsuccessful/unfinished send or an event-dispatch issue; the export does not contain the EmailJS response needed to distinguish them.
4. `request_part_start` and `request_part_submit` are implemented in PR #291 only, not current production `main`. Their absence in this production capture is expected until the PR is deployed.
5. Current `main` emits `purchase` only after the server confirms `payment_status === "paid"`. No paid order is evidenced in this capture, so the missing purchase event is expected.
6. Two `begin_checkout` events were recorded with the same one-item INR payload. The `main` cart source has one `begin_checkout` call inside the checkout-form submit handler and guards concurrent submissions with `isPreparing`. The trace therefore indicates two submit attempts; it does not, by itself, prove duplicate instrumentation. Confirm whether the checkout form was submitted twice.
7. The trace marks consent storage states as granted through implicit entries, with no explicit Consent Mode default/update transition recorded in the captured messages. Validate the deployed consent implementation and actual banner/choice behaviour before treating this export as proof of explicit user consent.

### Required follow-up

- Ask the operator whether the Request-a-Part form displayed its success confirmation or an error after the captured submit.
- If it displayed success, repeat one controlled test with Tag Assistant and GA4 DebugView open and check that `generate_lead` appears once after the EmailJS success response.
- After PR #291 is released, verify `request_part_start` on the first field interaction and `request_part_submit` only after successful delivery.
- Validate purchase tracking only through a server-confirmed paid sandbox order or an owner-approved real order; reconcile the transaction ID with the order record.
- Review the two `begin_checkout` submissions against the operator's actions and confirm consent defaults/updates independently.

**Evidence boundary:** Tag Assistant captures tag/container and data-layer activity. It is not a GA4 DebugView export and does not establish that an event was fully processed in GA4 reporting. The raw file is intentionally not stored in the PR.


## 15 December 2026 — same-day GA4 API cross-check against Tag Assistant

**Source:** Authenticated Supermetrics GA4 reporting query, retrieved 15 December; uncached result.\
**Property:** `556058033` / stream `15850488562` / Measurement ID `G-FDLYP5QB8V`\
**Filter:** `hostName == www.souviks.co.in`\
**Date window:** 15 December 2026 (intraday, partial day).

| Event | Event count |
|---|---:|
| `page_view` | 76 |
| `session_start` | 66 |
| `first_visit` | 63 |
| `view_item` | 34 |
| `user_engagement` | 31 |
| `scroll` | 6 |
| `view_item_list` | 2 |
| `click` | 1 |
| `select_item` | 1 |
| `whatsapp_click` | 1 |

The same query returned 27 Organic Search sessions / 13 engaged sessions. It returned no rows for `request_part_click`, `view_cart`, `begin_checkout`, `generate_lead` or `purchase`.

**Cross-check against Tag Assistant:** the browser trace captured `request_part_click` once, `view_cart` once and `begin_checkout` twice, all routed to the production measurement destination. The same-day GA4 Data API report had not yet returned those event rows. This is a reporting/ingestion discrepancy that requires DebugView confirmation; because 15 December is an incomplete intraday reporting day and GA4 reporting can be delayed, absence from this query is not conclusive proof of failed dispatch.

The Tag Assistant file also contained no `generate_lead` event after the cancelled Request-a-Part form-submit event. If the site displayed a successful Request-a-Part confirmation, that lead event must be retested in DebugView immediately after an owner-approved successful test submission. Do not count the GTM `gtm.formSubmit` event as a successful lead.

**Next decision rule:**
- If DebugView receives the events but the Data API report does not, retain the browser dispatch and recheck the processed reporting API after the normal processing window.
- If DebugView does not receive them, inspect the Google tag destination, consent state and event-dispatch path before changing event definitions.
- For the lead, only the post-EmailJS-success `generate_lead` event qualifies; for purchase, only the server-confirmed paid flow qualifies.


## 15 December 2026 — owner-confirmed failed form and checkout attempts

The owner confirmed that neither the Request-a-Part submission nor either checkout attempt produced a success confirmation. This supersedes the earlier conditional assumption that the Request-a-Part form may have succeeded during the Tag Assistant trace.

- **Request-a-Part:** Tag Assistant's cancelled `gtm.formSubmit` is not a lead. No `generate_lead` was present, and the owner confirms there was no success confirmation. Do not count a lead. The PR now guards EmailJS initialization inside the form submit error path; this is not yet deployed.
- **Checkout:** Tag Assistant captured two `begin_checkout` events, but Supabase logged four distinct `cashfree-create-order` POSTs in two clusters (20:15:40/49 and 20:19:44/20:05 IST); all four returned HTTP 503 with `EDGE_FUNCTION_ERROR`. The two-to-four request/event mismatch is unresolved. A read-only query found no `public.orders` rows created during 14:44–14:52 UTC. There was no payment hand-off or `purchase` conversion. Supabase logs do not retain bodies, and the old deployed handler did not log `CheckoutError` codes; the exact 503 branch is therefore unknown. PR #291 adds safe error-code/execution-ID logging for a future controlled test.
- **Deployment:** the active Supabase create-order function is v29 and does not match the current repository's goods-only checkout code; the active function list does not include the documented `freight-quote` function. The exact 503 code is unavailable in the request logs, so the immediate runtime trigger remains unresolved.

**Measurement decision:** conversion instrumentation is not validated. Resume testing only after the client fix is deployed and the order/freight Edge Functions plus migrations are synchronized. A successful lead requires confirmed EmailJS acceptance; a purchase requires server-confirmed paid status. Do not use `gtm.formSubmit`, `begin_checkout` or a 503 response as a conversion.


### RFP source-level diagnosis — EmailJS initialization ordering

The production Request-a-Part page loads `@emailjs/browser@4`. EmailJS v4 documents an options-object initializer, but the v4 release notes say the old bare-public-key string remains supported for compatibility, although outdated. The legacy argument alone therefore does not establish the cause. <https://www.emailjs.com/docs/sdk/init/> <https://github.com/emailjs-com/emailjs-sdk/releases>

The old bundle invoked `emailjs.init(...)` before registering the submit listener and outside the submit try/catch. If the CDN failed to expose `window.emailjs`, this unguarded call could abort the bundle before the listener was attached. The browser trace does not include a script-load result or exception, so the exact production runtime cause remains unconfirmed. PR #291 now registers the listener first and initializes the client inside the guarded submit path; missing SDK/init errors are displayed rather than silently preventing handler registration. The change is not yet deployed.


## 16 December 2026 — production payment backend deployment check

The two-stage delivery schema and Edge Functions have been reconciled in production. The create-order preflight reached the expected `live_checkout_not_approved` guard after configuration checks passed. It used an intentionally empty cart; no order, payment session or purchase event resulted. Do not count this request as a checkout conversion.

The deployed create-order endpoint now follows the repository's goods-only payment model. Delivery freight is handled after packing through the deployed `freight-quote` function. The full five-function source/version and migration record is in `live-verification-and-next-step-2026-12-15.md`.

Measurement remains unvalidated until:
- PR #292's Request-a-Part client hotfix is deployed and a successful EmailJS delivery is observed;
- a sandbox order reaches a Cashfree payment session and server-confirmed paid state;
- the separate freight payment and final invoice are tested;
- DebugView confirms the expected lead and purchase events at the correct completion points.


## 17 December 2026 — fresh 30-day production event pulse

**Source:** Authenticated Google Analytics 4 connector through Supermetrics; read-only queries, retrieved 17 December 2026.
**Property:** `556058033` / stream `15850488562` / Measurement ID `G-FDLYP5QB8V`.
**Hostname filter:** `hostName == www.souviks.co.in`.
**Reporting window:** 17 November–16 December 2026 inclusive (30 days; Asia/Kolkata).
**Query status:** The event-name query and the four explicit lead/purchase event checks were uncached at retrieval.

### Production-host events

| Event | Event count |
|---|---:|
| `page_view` | 5,277 |
| `session_start` | 4,356 |
| `first_visit` | 4,222 |
| `user_engagement` | 1,448 |
| `view_item` | 1,036 |
| `search` | 339 |
| `scroll` | 248 |
| `view_item_list` | 193 |
| `select_item` | 82 |
| `form_start` | 42 |
| `add_to_cart` | 33 |
| `view_search_results` | 31 |
| `begin_checkout` | 17 |
| `click` | 14 |
| `whatsapp_click` | 13 |
| `request_part_click` | 11 |
| `form_submit` | 8 |
| `view_cart` | 4 |
| `phone_click` | 2 |
| `email_click` | 1 |
| `remove_from_cart` | 1 |

### Lead and purchase event checks

Separate uncached queries filtered to the production hostname returned no rows for:

- `request_part_start`
- `request_part_submit`
- `generate_lead`
- `purchase`

A separate ecommerce-metric query returned no rows for `transactions`, `ecommercePurchases` or `totalRevenue`. Treat these as **no observed analytics records in this reporting query**, not proof that the business had no enquiries or orders.

### Interpretation and next validation

1. `form_start` and `form_submit` are generic/enhanced-measurement events; they do not prove that EmailJS accepted a Request-a-Part submission or that a first-party lead record was created.
2. `request_part_click` and `whatsapp_click` are contact-intent signals only. They are not submitted or qualified leads.
3. `add_to_cart` and `begin_checkout` show funnel progress, not payment. A purchase remains valid only after the server confirms paid status and emits the deduplicated `purchase` event.
4. The newer `request_part_start` and post-delivery `request_part_submit` instrumentation is staged in PR #291; it is not part of the current production release. Its absence in production is therefore expected until the approved SEO release is deployed.
5. Keep DebugView/Realtime validation and reconciliation against first-party leads, paid orders and invoices open. Do not mark the lead/purchase measurement workstream complete from this pulse.

The query excludes local and Cloudflare preview hosts and does not combine the second identically named GA4 property. This 30-day pulse is not directly comparable with the dated 91-day baseline or earlier seven-day snapshots.
