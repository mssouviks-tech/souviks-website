# Organic Search and Conversion Measurement Map

**Programme:** Souviks SEO Growth Strategy 2027
**Status:** Implementation mapping based on repository contracts and live GA4 event snapshots through 17 December 2026 (latest reporting window 17 November–16 December). The production Measurement ID has been matched to property `556058033`; successful lead/purchase event receipt and first-party sales reconciliation remain open. A live page-path report also identified customer form fields in PDP GET URLs; a draft-side handoff and URL-sanitisation fix is staged in PR #291.

## 1. Reporting hierarchy

Keep these as separate stages:

1. **Organic visit:** a GA4 session or landing page attributed to organic search.
2. **Discovery behaviour:** catalogue search, category/brand/vehicle/product views and product selection.
3. **Contact click:** a user clicks email, telephone or WhatsApp. This is an intent signal, not proof that a call connected, a message was sent or a response was received.
4. **Submitted enquiry:** a contact, Request-a-Part or RFQ form is successfully submitted and recorded as a lead.
5. **Qualified enquiry:** a staff member confirms that the enquiry is genuine and has a clear part/vehicle requirement.
6. **Order / revenue:** order/payment is verified server-side and reconciled with the relevant invoice and freight/payment states.

Do not count all contact clicks as enquiries or all enquiry records as qualified leads.

## 2. Acquisition and attribution

Current repository code in `assets/js/attribution.js` maintains first-touch and last-touch attribution with a 90-day expiry and captures permitted campaign/referral identifiers (UTMs and supported ad click identifiers). Internal navigation does not replace the original landing attribution.

Lead submissions use attribution-aware RPC paths, with lead-type distinctions including:
- `contact`
- `request_part`
- `rfq_guest`

The account/standalone authenticated RFQ paths use an attribution-aware atomic RPC; direct table inserts that bypass attribution are prohibited by regression tests.

**Interpretation:** attribution metadata is a source signal. It does not prove an order or sales value until reconciled with the order system.

## 3. Catalogue discovery and search behaviour

| Event / behaviour | Intended meaning | Privacy rule |
|---|---|---|
| `view_item_list` | User views a product list/category selection. | Product/list fields only; no customer-entered search text. |
| `select_item` | User selects a product from a list. | Product identity/list context only. |
| `view_item` | User views a product detail page. | Product identity and supported catalogue fields. |
| `search` | Internal catalogue search occurred. | Send result count, search source and a boolean for query presence; never send raw search term. |
| `catalogue_interaction` | A catalogue interaction such as filter use. | Interaction category only; avoid user-entered values or personal data. |

The shared GA4 tracking wrapper sanitises `page_location` and `page_referrer` to approved campaign/ad identifiers; it does not send raw catalogue search text. PR #291 additionally removes sensitive or user-entered query parameters from the browser address bar with `history.replaceState` before GA initialisation, including `q`, `name`, `phone`, `vehicle`, `partnumber` and `requirement`. This browser-URL cleanup is staged in the draft and is not yet on production `main`. The browser-side search event retains only result count, source and `search_query_present`; the raw search text is not sent.

## 4. Contact clicks and actual contact-intent records

### Email and telephone
The click handler calls the `record_contact_intent` RPC for `email` and `phone` link clicks. The first-party contact-intent table stores a pseudonymous visitor identifier, page path, channel and attribution payload. It deliberately excludes destination email/phone numbers and customer contact data.

Staff reporting labels these as **contact-intent touchpoints** and explicitly states that a click is not proof of a connected call or sent email.

### WhatsApp
The website now emits the privacy-minimised GA4 event:

`whatsapp_click` with `contact_type=whatsapp`

Only the click type is sent. The wa.me/API destination, phone number and pre-filled message are not sent. WhatsApp clicks are **not** inserted into the email/phone-only contact-intent table and are **not** counted as confirmed leads.

A real WhatsApp enquiry should be recorded in the sales funnel by staff after the conversation or enquiry has actually occurred, using the `whatsapp` source channel and the actual lead details. A web click alone is not a sales lead.

## 5. Enquiry and RFQ conversion events

- `generate_lead` is a high-level GA4 lead signal. Use the first-party lead record to determine what was submitted and whether it qualifies.
- Contact / Request-a-Part / RFQ form submissions persist a sales lead with the appropriate lead type.
- `request_part_click` is a CTA-click signal that a visitor opened the Request a Part journey; it is not a form start or submitted lead.
- `request_part_start` fires once on the first field interaction. A valid submit also records a start when a direct product-query prefill is submitted without field edits. A secure PDP session handoff records the start on the product page before navigation and suppresses a duplicate on the destination form. After a successful send and form reset, a new direct request journey can record a new start.
- `request_part_submit` fires only after EmailJS accepts the Request a Part submission. It is a form-delivery signal, not proof that staff has reviewed or qualified the enquiry.
- Emit GA4 `generate_lead` only after the first-party operation confirms persistence: `record_website_lead_details` must return `recorded: true` for Contact, Request-a-Part and guest RFQs; `submit_rfq_attributed` must return a valid RFQ record for authenticated RFQs. EmailJS acceptance alone is not proof of a persisted lead.
- `request_part_start` and `request_part_submit` carry `form_type=request_part` plus the standard GA4 page metadata; they do not include names, phones, email addresses, vehicle details, part numbers or requirement text.
- Use the `request_part_start` → `request_part_submit` relationship to calculate a start-to-submit rate and an abandonment estimate. Define the observation window (for example, within the same session or within 24 hours) before comparing periods. Do not treat a start with no same-session submit as proof that the visitor never contacted Souviks elsewhere.
- Staff may record phone, WhatsApp, email, walk-in or other offline enquiries. These manual records represent an actual received enquiry only when staff has confirmed it.
- First/last-touch attribution is stored with the lead when supported. Do not infer a successful conversation from a click event.

### Production versus PR #291 event status — checked 17 December 2026

A direct source comparison between `main` and the PR branch is important when interpreting the missing GA4 events:

- **`request_part_submit` already exists on production `main`.** The production Request-a-Part handler emits it after EmailJS accepts a submission. PR #291 retains this delivery event; it does not introduce it for the first time.
- **`request_part_start` is draft-only.** PR #291 adds first-interaction tracking on the Request-a-Part form and secure PDP inquiry handoff. Its absence from production reporting is expected until the PR is deployed.
- **`generate_lead` changes its qualification rule.** Production `main` calls the shared GA4 lead tracker after EmailJS accepts the Request-a-Part submission. PR #291 additionally requires the first-party lead RPC to confirm `recorded: true` before emitting `generate_lead`. EmailJS delivery and persisted lead creation must be treated as separate outcomes.
- The 17 November–16 December report returned no rows for `request_part_submit` or `generate_lead`. This is a telemetry gap to test using an owner-approved successful submission, not proof that no enquiries were received. The owner-confirmed failed submission on 15 December did not reach a success confirmation and is not a successful-path test.

Do not describe the generic GA4 `form_submit` event as proof that a Request-a-Part email was accepted or that a first-party lead was stored.

## 6. Ecommerce funnel

Regression coverage currently protects these funnel events:
- `view_item_list`
- `select_item`
- `view_item`
- `add_to_cart`
- `remove_from_cart`
- `view_cart`
- `begin_checkout`
- `add_shipping_info`
- `purchase`

Purchase is emitted only after the server confirms the payment status is `paid`, and an idempotency guard prevents duplicate return events.

The ecommerce payload:
- Uses INR.
- Sends the GST-exclusive net value as GA4 `value`.
- Sends GST separately as `tax`.
- Includes item identity, quantity and verified price.
- Omits financial value/price when the GST metadata is not approved/complete.
- Must not send an old GST-inclusive gross payload as purchase value.

The GA4 purchase event represents the verified goods/payment event, not a later unverified freight quote. Freight payments and the final invoice flow must be reconciled separately in the order/sales system.

## 7. KPI definitions for the SEO programme

| KPI | Definition | Source |
|---|---|---|
| Organic clicks | Search Console clicks by page, query, device and country. | Search Console |
| Organic sessions | GA4 sessions attributed to organic search. | GA4 |
| Product discovery rate | Sessions with product-list/product-detail interactions. | GA4 |
| Search-to-product rate | Internal catalogue searches followed by a product detail view. Use safe aggregate reporting; no raw search terms. | GA4 / first-party event data |
| Zero-result rate | Internal searches returning zero results divided by all measured searches. | Safe aggregate search instrumentation; do not persist raw PII-containing queries. |
| Contact-click rate | Email/phone/WhatsApp click events divided by relevant landing sessions. | GA4 and first-party email/phone contact-intent data |
| Enquiry submission rate | Actual Contact / Request-a-Part / RFQ lead submissions divided by organic sessions. | GA4 + sales leads |
| Request-a-Part start-to-submit rate | `request_part_submit` divided by `request_part_start`, using the same observation window and deduplication rule. | GA4; reconcile to first-party leads |
| Request-a-Part abandonment estimate | Starts without a successful submit within the defined window divided by all starts; do not assume this means no offline enquiry occurred. | GA4; interpret alongside sales leads |
| Qualified enquiry rate | Sales leads manually qualified by staff divided by received leads. | Sales funnel |
| Order conversion | Verified paid orders divided by organic sessions or qualified enquiries, with the denominator explicitly named. | Orders/payments + GA4 |
| Organic revenue | Reconciled net goods revenue from orders attributed to organic search; do not mix goods value with post-order freight quotes. | Sales/order system + GA4 |

## 8. Live GA4 validation — evidence captured 14 December 2026

A read-only Supermetrics query confirmed that the production-configured property `556058033` / Measurement ID `G-FDLYP5QB8V` returns production-host events. It returned 1,050 Organic Search sessions and 607 engaged sessions for 11 September–10 December 2026. It returned `view_item`, `search`, `add_to_cart`, `request_part_click`, `whatsapp_click`, `phone_click`, `email_click`, `rfq_click` and generic `form_submit` events. The event report did not return `request_part_start`, `request_part_submit`, `generate_lead` or `purchase`; configured key-event and ecommerce-purchase queries returned no rows. Full counts and limitations are recorded in [the live GA4 baseline](ga4-live-measurement-baseline-2026-12-14.md).

A second production-host pulse for 7–13 December 2026 on the same property returned 1,427 page views, 333 product views, 87 searches, 6 cart additions, 5 generic form starts, 2 Request-a-Part CTA clicks and 1 WhatsApp click. It again returned no rows for `request_part_start`, `request_part_submit`, `generate_lead` or `purchase`, and no conversion/key-event rows. This reinforces the need to debug the current form/payment journey; it is not evidence that actual enquiries/orders were zero. The event counts are recorded in the seven-day pulse section of the live GA4 baseline.

A refreshed read-only GA4 query retrieved on 15 December for 8–14 December 2026 returned 181 Organic Search sessions and 103 engaged sessions on the production hostname. The same window returned 1,385 page views, 329 product-detail views, 4 generic form starts, 3 Request-a-Part CTA clicks and 3 WhatsApp clicks. A path-filtered event query returned no rows for `form_submit`, `request_part_start`, `request_part_submit`, `generate_lead`, `purchase`, `email_click`, `phone_click` or `rfq_click`; conversions, transactions, ecommerce purchases and the configured lead/purchase key-event metrics were all zero in the reporting result. The three Request-a-Part clicks were on `/en/brands/alok`, `/en/products` and a filtered `/en/products` listing. These are telemetry gaps, not evidence of zero actual enquiries or orders. See the 15 December rolling pulse in `ga4-live-measurement-baseline-2026-12-14.md`.


- [x] Confirm that the authenticated GA4 connector can query events on `www.souviks.co.in`; every report must retain this production-host filter.
- [x] Match the current production code's Measurement ID to the connected GA4 web stream and select the corresponding property for reporting; see the stream identity table in the GA4 baseline.
- [x] Capture organic sessions, engaged sessions, device breakdown, landing pages and available event counts for the dated 91-day window.
- [x] Confirmed the production-configured GA4 property/web stream by matching `G-FDLYP5QB8V` in both repository `main` and the live production `site-core.js` to property `556058033`, stream `15850488562`. The second property `545011344` / `G-1JKLCL794E` is not configured by the current production script; keep it separate.
- [ ] Use DebugView/Realtime with controlled journeys to verify one event per action and determine why the expected lead and purchase events are absent.
- [ ] Confirm that `whatsapp_click` arrives without phone number, destination URL or pre-filled message.
- [ ] Confirm email/phone touchpoint events are stored without contact destinations.
- [ ] Verify `request_part_start` on first field interaction and `request_part_submit` only after successful EmailJS delivery; reconcile successful submissions to first-party lead records.
- [ ] Test organic landing → product → cart → server-verified payment → `purchase`; reconcile against paid orders/invoices.
- [ ] Mark only semantically correct events as GA4 key events/conversions. Keep `whatsapp_click`, `phone_click` and `email_click` as contact-intent events, not submitted leads.
- [ ] Document consent/analytics configuration, event deduplication, data retention and staff reporting ownership.

## 9. Release guardrails

- No raw catalogue search query, customer email, phone, WhatsApp destination or pre-filled message is sent to GA4.
- No click is described as a confirmed call, sent email, received WhatsApp enquiry or qualified lead.
- No purchase event is sent before server-side payment verification.
- No GST-inclusive amount is sent as the GA4 net item value.
- No freight revenue is invented from a post-order quote.
- Production reporting must be verified in the actual GA4 property and reconciled to the sales funnel before the SEO programme claims an improvement in enquiries or orders.


## 10. Product-detail enquiry privacy and handoff

The 17 December live GA4 report showed generic `form_submit` events on product-detail URLs, including query keys named `name`, `phone`, `vehicle`, `partNumber` and `requirement`. The values returned in the sampled GA4 rows were blank, so this does not establish that customer values were captured. The PDP form had no explicit method/action and no working submission handler; older generated versions also had named controls. The catalogue builder already strips `name` attributes from the PDP enquiry controls, but the form still needed a fail-closed submission path and a functional handoff.

Implementation now staged in PR #291 (not production-verified):
- Intercept the `.pdp-inquiry form` submit event after product-page hydration and prevent native GET navigation.
- Store the user-entered name, telephone, vehicle, part reference and requirement in same-tab `sessionStorage` for a maximum of ten minutes; apply bounded lengths and strip control characters.
- Navigate to the existing locale-specific `/request-part` page using a clean path with no customer fields in the URL.
- Consume and immediately remove the session handoff on Request-a-Part page load, pre-fill all five fields, and continue through the existing EmailJS and first-party lead recording workflow.
- Make the generated PDP enquiry form use POST as a fail-closed fallback and strip input `name` attributes so native submission cannot serialize customer fields into the address bar.
- Emit only the anonymous `request_part_start` event with a fixed form type; never include form values.
- Retain GA4 `page_location` and `page_referrer` sanitization; discard unknown query parameters and UTM values resembling email/telephone data.

**Validation and release gates:** The implementation is on the PR draft branch only. Run the analytics privacy regression, inspect the generated candidate and test the complete form journey before considering release. No production change has been made. Historical GA4 rows are not retroactively removed by this code change.

### 16 December 2026 — refreshed event and first-party reconciliation

An uncached GA4 query on property `556058033` / stream `15850488562` / Measurement ID `G-FDLYP5QB8V`, filtered to `www.souviks.co.in`, returned 9–15 December events: 3 `request_part_click`, 7 generic `form_start`, 7 `whatsapp_click`, 5 `add_to_cart`, 2 `begin_checkout` and 1 `view_cart`. It returned no `request_part_start`, `request_part_submit`, `generate_lead` or `purchase` rows. The first three request/lead events remain unverified in production because the PDP handoff and Request-a-Part start instrumentation are still staged in PR #291.

A read-only Supabase aggregate found 2 `sales_leads` rows all time (both `rfq` / `received`, source channel `unknown`; latest 5 October 2026 IST) and 8 `orders` rows all time (3 marked paid; latest order 22 October 2026 IST). There were no new lead or order rows from 9–16 December 2026 IST. This supports interpreting the absence of a 9–15 December `purchase` event as consistent with no order rows in that period; it does not establish whether older paid orders emitted their original purchase events. The full dated counts, limitations and next validation step are in [the 16 December live measurement pulse](live-measurement-pulse-2026-12-16.md).

The merged Request-a-Part delivery fallback is now included in PR #291’s branch copy alongside the PDP handoff; the separate merged fix must not be overwritten at the consolidated SEO release.



### 17 December 2026 — production-host 30-day measurement pulse

A fresh read-only query was run against GA4 property `556058033`, stream `15850488562`, Measurement ID `G-FDLYP5QB8V`, with the required hostname filter `www.souviks.co.in`. The returned daily records cover **17 November–16 December 2026**.

**Acquisition:**

| Session source / medium | Sessions | Engaged sessions | GA4 conversions |
|---|---:|---:|---:|
| `google / organic` | 697 | 410 | 0 |
| `bing / organic` | 64 | 35 | 0 |
| `duckduckgo / organic` | 4 | 3 | 0 |
| `yahoo / organic` | 2 | 2 | 0 |
| `chatgpt.com / ai-assistant` | 115 | 86 | 0 |

The ChatGPT referral row is reported separately; it is not included in search-engine organic sessions. Google remains the dominant measurable organic source in this window.

**Production-host event counts:** 42 `form_start`, 8 generic `form_submit`, 11 `request_part_click`, 13 `whatsapp_click`, 1 `email_click`, 2 `phone_click`, 33 `add_to_cart`, 17 `begin_checkout`, 4 `view_cart`, 1 `remove_from_cart`, 1,036 `view_item`, 193 `view_item_list`, 82 `select_item`, and 339 `search`. The production-host event result contained no `generate_lead`, `request_part_start`, `request_part_submit`, or `purchase` rows. The returned conversions metric was zero across source rows, and the aggregate key-event/ecommerce-purchase query returned no rows.

Within `google / organic`, the same window included 20 `form_start`, 8 generic `form_submit`, 3 `request_part_click`, 2 `whatsapp_click`, and 5 `add_to_cart` events. These generic/CTA events must not be promoted to verified lead submissions. A `form_submit` event alone does not establish which form was submitted or whether a first-party lead record was successfully created.

**Interpretation and limits:** this is a telemetry gap, not proof that there were no real-world enquiries or orders. The absence of `generate_lead` and Request-a-Part-specific events means the production reporting stream cannot currently measure lead completion or start-to-submit rate reliably. The absence of `purchase` and zero GA4 conversions means organic revenue/order impact is not yet measurable in GA4; it does not prove that no offline or untracked sale occurred. Reconcile against first-party lead and order records, then run controlled DebugView journeys after the staged implementation is released. Do not designate CTA clicks or generic form events as conversions.

The PDP handoff and Request-a-Part start/submit telemetry remain staged in PR #291. Their absence in this production-host report is expected until the relevant branch changes are deployed and the journey is tested. No production code change is implied by this report.


### 17 December 2026 — first-party lead, contact-intent and order reconciliation

A read-only aggregate was run against the production Supabase database. The query returned counts and timestamps only; customer names, phone numbers, email addresses, addresses and message content were not selected.

| First-party record | Total stored | Created in the latest 30 days | Latest record (UTC) |
|---|---:|---:|---|
| `public.sales_leads` | 2 | 0 | 5 October 2026, 18:04 |
| `public.orders` | 8 | 0 | 21 October 2026, 23:22 |
| `internal_analytics.contact_intent_events` | 4 | 3 | 20 November 2026, 09:26 |

**Lead records:** both stored sales leads are `rfq` / `received` with `source_channel = unknown`. There are no `request_part` rows in `sales_leads`. No lead row was created in the latest 30-day window.

**Order records:** three orders are `paid` and `processing`; five are `failed` and `cancelled`. No order was created in the latest 30-day window. This does not establish whether any of the earlier paid orders emitted a GA4 purchase event at the time.

**Contact-intent records:** four first-party email/phone click events exist. Three fall in the latest 30-day window: one email event and two phone events, all classified as `other`. None of the four events is linked to a `sales_leads` row. The fourth event is an older direct phone click. These are contact-click records, not verified enquiries or qualified leads.

**Cross-system conclusion:** GA4 reports 697 Google-organic sessions and 410 engaged sessions in its 30-day window, but zero conversions and no `generate_lead`, `request_part_start`, `request_part_submit` or `purchase` events. Supabase independently has no new sales-lead or order records in its corresponding recent window. The two systems therefore agree that the website currently provides no verifiable recent online lead-to-order conversions in the recorded data. This is not proof that Souviks received no calls, WhatsApp enquiries, email enquiries outside the website, or manually managed orders.

**Implementation implication:** do not treat `form_submit`, `request_part_click`, `whatsapp_click`, phone/email click events, or GA4 sessions as leads. The Request-a-Part RPC recording and event handoff are in the PR branch, but production telemetry and the first-party record path must be verified through a controlled submission after release. Reconcile that submission against the generated `ENQ-` reference in `sales_leads`, then check GA4 DebugView and event counts. A real order test must be reconciled to `orders` and `purchase`; do not create a live test order solely for analytics validation.
