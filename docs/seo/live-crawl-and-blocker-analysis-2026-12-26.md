# Live crawl, data reconciliation and blocker analysis — 26 December 2026

**Programme:** Souviks SEO Growth Strategy 2027
**PR:** #291 — open, Draft
**Branch:** `seo/priority-category-titles-2026-12-12`
**Research date:** 26 December 2026
**Live sources:** Souviks production site, OpenSEO 50-URL audit, authenticated Supermetrics GSC/GA4/Merchant Center reports, Supabase production database (aggregate-only query), and the deployed `google-merchant-api` Edge Function source.

## Executive outcome

This pass converted several previous unknowns into verified findings and committed a correction for the only measurable crawl issue that can be fixed fully in the repository without further account access.

- OpenSEO's production-domain crawl reached 50 pages and discovered 8,148 URLs. It reported 39 duplicate-title warnings (13 category groups × three locales) and one page-limit warning. It did not report other issue types within the 50-page sample.
- The 13 duplicate-title clusters are caused by English, Hindi and Bengali category pages sharing the same unlocalized document title. PR #291 now adds reviewed Hindi/Bengali document and social titles for all 13 category groups. English title and H1 approvals remain unchanged. Regression coverage was added.
- The 2,280 active website product records all carry all three website stock fields as `In Stock`. The Merchant Center connection still has 364 English IN offers with missing availability and 313 Hindi IN offers marked out of stock; 115 internal product IDs appear across both sets. Merchant Center is not yet consistent with the website feed state.
- Supabase has three order rows marked paid/processing/Cashfree PAID and three SUCCESS payment-event rows dated 21 October 2026, plus five failed/expired orders. The deployed Cashfree mode was not verified, so these rows are **not evidence of production revenue** yet. GA4 reported zero transactions/revenue and no `purchase` event across a 90-day period overlapping the database rows; the purchase discrepancy remains open until the Cashfree environment is verified.
- Supabase stores two RFQs and two sales-lead records (both tagged RFQ), while all eight phone/email contact-intent events are unlinked to a lead record. There are no GST invoices or freight quotes recorded in the current tables.
- The deployed `google-merchant-api` Edge Function is an authenticated, owner-only path to preview and sync Merchant Center product availability. Its preview is read-only; the sync is a bulk write that requires an owner session and a separate explicit confirmation. This connected toolset can inspect the code and database but does not expose an Edge Function invoke action or a valid owner JWT.
- Live production business hours still disagree with the owner-approved schedule: the production homepage schema and Contact page say Sunday 08:00–19:00, while PR #291 normalizes all seven days to 07:00–19:30. The normalizer is staged but not deployed.

## 1. Live website crawl and technical audit

### Crawl scope and result

OpenSEO project `fa902caa-48fe-4a0e-8e37-073582012f37` ran a domain audit against `https://www.souviks.co.in` with a 50-page limit and JavaScript rendering disabled.

| Audit measure | Result |
|---|---:|
| Pages crawled | 50 |
| Discovered but not crawled after limit | 8,098 |
| Total discovered URLs | 8,148 |
| Issue records | 40 |
| Duplicate-title warnings | 39 |
| Crawl-page-limit warnings | 1 |
| Other issue categories in this sample | 0 |

The result is a representative sample, not an exhaustive crawl of all 8,148 URLs. It does not substitute for rendered mobile/desktop testing or Google indexing evidence.

### The 39 duplicate-title findings

The report groups the same title across English, Hindi and Bengali for these 13 category routes:

- Air System
- Bearings
- Brakes
- Clutch Parts
- Cooling Pump
- Cooling System
- Electricals
- Engine Components
- Fasteners & Hardware
- Filters
- Lubricants
- Rubber Parts
- Suspension & Steering

This was a real production issue, not a false positive caused by hreflang. Each locale had a canonical to its own localized URL and reciprocal `en-IN`, `bn-IN`, `hi-IN` and `x-default` declarations, but its document title remained the English category name.

### Repository correction staged in PR #291

The existing title generator deliberately applied category title overrides only in English. The branch now adds separately authored Hindi and Bengali document/social titles for all 13 categories. The change updates the document `<title>`, Open Graph title, Twitter title and `CollectionPage.name`. It does **not** change page H1s, category descriptions, product counts or fitment claims. The five owner-approved English category H1/title decisions remain unchanged.

Regression tests now check all 13 category IDs have distinct English/Hindi/Bengali document titles and that each title remains within the 70-character limit. On PR head `66d8f9b4bc05caeef8784c8e0e890ce4265f657a`, the generation job, all 13-category title tests, generated category output check and SEO draft validation passed. The generated-candidate regression matrix was subsequently cancelled when later documentation commits advanced the branch; rerun the complete matrix on the final head. The original live audit must not be marked fixed until a production recrawl after release verifies the deployed pages.

### Canonical, indexability, hreflang, robots and schema spot checks

The following live pages returned HTTP 200 in the crawl and showed expected canonical and indexing tags:

- Homepage: `https://www.souviks.co.in/`
- Contact: `https://www.souviks.co.in/en/contact`
- Filters category: `https://www.souviks.co.in/en/categories/filters`
- Tata LPT: `https://www.souviks.co.in/en/vehicles/tata-lpt`
- Product detail pages sampled from Merchant Center diagnostics.

Homepage HTML declared the root canonical, index/follow and language alternates. Its JSON-LD contains Organization/LocalBusiness, contact points, postal address and opening-hours specification. Contact is correctly declared as a ContactPage with BreadcrumbList; LocalBusiness opening hours are on the homepage schema rather than ContactPage.

`robots.txt` allows search crawling, blocks temporary/draft paths and references the main sitemap. The five child sitemaps are linked from the main sitemap. This confirms crawl directives and sitemap discovery, **not** Google indexing or Google's selected canonical.

### Field Core Web Vitals — PageSpeed follow-up

A public PageSpeed Insights check on 26 December returned **origin-level mobile field data only**, with no URL-level field data for the sampled homepage, Filters, Tata Signa or product URLs. For the 28-day period 26 November–23 December 2026, the available origin p75 values were LCP 2.1 s, CLS 0.00, FCP 1.9 s and TTFB 1.2 s; INP was unavailable. This is origin-wide mobile evidence, not desktop field CWV and not page-template-specific measurement.

The PageSpeed Insights UI's attempted desktop report did not expose desktop segmentation and referenced phone data. A direct PageSpeed Insights API call returned HTTP 429 because the connected Google project has a zero-request/day quota. Do not infer desktop field LCP/INP/CLS from that result. Desktop field CWV remains open and requires a Google-authorized PSI/CrUX export or a quota-enabled account.

### Business-hours inconsistency

Live homepage LocalBusiness JSON-LD and Contact-page copy still specify:
- Monday–Saturday: 07:00–19:30
- Sunday: 08:00–19:00

The approved single schedule in PR #291 is 07:00–19:30 every day (Asia/Kolkata). The build-time synchronizer and NAP contract correction are committed, but these values are not live until the PR is released. Do not edit external directory listings or cite the new seven-day schedule as live until production deployment and a post-deployment crawl confirm it.

## 2. Business identity and published legal routes

The live site has these canonical legal-policy URLs:

- `/en/terms` — Terms & Conditions
- `/en/refund` — Refund Policy
- `/en/shipping` — Shipping & Delivery Policy
- `/en/privacy-policy` — Privacy Policy

The previously guessed paths `/en/terms-and-conditions` and `/en/refund-policy` are not the published routes; the correct paths are `/en/terms` and `/en/refund`.

The Terms and Refund pages both show an effective date of 2 November 2026. The Terms identify Chandrani Sadhu as proprietor trading as Souviks and describe Souviks as an inventory-based seller rather than a marketplace. They say product prices include applicable GST, freight is separately displayed before payment, and a catalogue listing alone does not guarantee physical stock or dispatchability. The Refund Policy preserves statutory rights and describes damage/wrong-item/defect remedies. The Shipping page distinguishes domestic checkout from separately quoted export supply; no unsupported fixed export freight rate should be published.

This legal identity also reinforces the need to verify the proposed external article byline. The proposed contributor name and job title must be confirmed by the business owner before any article is externally submitted.

## 3. First-party order, lead and GA4 reconciliation

### Supabase database aggregates

Read-only aggregate queries were run against project `kjxrfmujzdxatpgegqcs`. Customer-level names, email addresses, phone numbers, GST numbers, shipping addresses and order identifiers were not retrieved.

| First-party record | Total | 90-day count | Status / interpretation |
|---|---:|---:|---|
| Orders paid | 3 | 3 | All show paid / processing / Cashfree PAID |
| Orders failed | 5 | 5 | Cancelled / Cashfree EXPIRED |
| Cashfree payment events | 3 | 3 | All SUCCESS; provider reconciliation source |
| RFQs | 2 | 1 | Submitted |
| Sales leads | 2 | 1 | Both RFQ / received / source channel unknown |
| Contact-intent events | 8 | 8 | Phone/email intent; none has a linked lead ID |
| GST invoices | 0 | 0 | No rows in this table |
| Freight quotes | 0 | 0 | No rows in this table |

The three order rows marked paid/processing/Cashfree PAID and the three SUCCESS payment events are all dated 21 October 2026 (UTC). The five failed orders are expired/cancelled. The two RFQs/sales-leads records are dated 18 August and 5 October 2026. No later order/payment rows are present in these tables. The `CASHFREE_MODE` environment setting selects sandbox or production, but its deployed value was not exposed in this investigation; therefore the October records are not classified as live customer revenue until that mode is verified.

Cashfree environment evidence checked in Gmail on 26 December:
- 21 October 2026 14:55 UTC: Cashfree sent an email-verification-pending reminder.
- 21 October 2026 15:00 UTC: Cashfree sent the account welcome/onboarding email.
- 21 October 2026 15:05 UTC: Cashfree confirmed document submission and said verification would take 2–3 working days.
- 29 October 2026 09:18 UTC: Cashfree sent a “Successful KYC Verification – Full account benefits unlocked” email.

This chronology makes it more likely that the 21 October 23:05–23:23 UTC payment rows came from sandbox/test activity, because account email verification and KYC onboarding were still in progress earlier that day and KYC approval arrived eight days later. It is not conclusive: Gmail does not expose the deployed Supabase CASHFREE_MODE value, historical secret versions or the Cashfree dashboard's environment for each order. The function code defaults to sandbox when CASHFREE_MODE is absent and requires explicit production mode, production credentials and CASHFREE_ENABLE_LIVE_CHECKOUT=true for live checkout. Keep all three payment rows unclassified until that deployed setting or provider-side transaction records confirm the environment.

The eight contact-intent events comprise three email/phone source groups and are not attached to a lead ID. These should not be presented as eight enquiries; they are contact-intent clicks, not verified submitted forms.

### GA4 comparison

The production GA4 property `556058033`, filtered to hostname `www.souviks.co.in`, was refreshed for 27 September–25 December 2026. The result returned 12,062 page views and 10,120 sessions, but no `purchase` event; transaction and revenue metrics were zero.

This period overlaps Supabase order rows marked paid, but their Cashfree sandbox/production mode is not yet confirmed. GA4's zero `purchase`/transaction result is verified; whether it represents a production measurement failure depends on validating that the October 21 payment records came from production. The website's checkout regression tests validate event payload shape and GST treatment, but they do not establish live GA4 receipt. Verify the Cashfree mode, then test an authorised production event and confirm that the purchase event is sent only after server-confirmed PAID state, with the correct transaction ID/value and deduplication.

No production order, payment, customer record or invoice was created or modified during this audit.

## 4. Merchant Center feed and diagnostics

Supermetrics product reporting for account `5847229759` returned 2,101 feed/language item rows:

| Feed label | Language | Availability | Rows |
|---|---|---|---:|
| AUTOPARTS | English | IN_STOCK | 531 |
| IN | English | IN_STOCK | 408 |
| IN | English | Missing | 364 |
| IN | Hindi | IN_STOCK | 485 |
| IN | Hindi | OUT_OF_STOCK | 313 |
| **Total** | | | **2,101** |

These are Merchant Center offer/language rows, not unique catalogue products. The English IN feed has 364 offers with missing availability. The Hindi IN feed has 313 offers marked out of stock. There is overlap across feed/language variants, so don't sum the two buckets as unique products or change them without checking the offer ID and physical stock policy.

Destination diagnostics report:
- Missing required availability: 364 affected offers repeated across five disapproved destinations (1,820 destination rows, not 1,820 unique offers).
- Inappropriate image: 8 offers per affected destination, disapproved.
- Landing page pending crawl: 5 offers per destination, disapproved pending processing.
- Small image/high-resolution warning: destination-specific and reported as not currently impacted.
- Price updated/mismatch notice: 60 offers per destination, not currently impacted.
- Low image quality: 10 per destination, not currently impacted.

The `price_updated`, small-image and low-image-quality rows should not be reported as active disapprovals when the source says `NOT_IMPACTED`.

### Demand Gen image disapprovals — 26 December follow-up

A fresh item-level extraction returned **four offer variants across three unique catalogue products**, not a single-Destination-only result. Each returned variant is repeated across five destinations: Demand Gen, Demand Gen on Discover, Free listings, Shopping ads and Video ads; all returned rows are `DISAPPROVED` for “Inappropriate image”:
- `SVKS000830` — Tata Genuine Parts 886733000041 Oil Seal Frt Hub BS3/4/6 (`en~AUTOPARTS`).
- `SVKS001325` — Leyparts X7826200 Current Sensor (`en~IN`).
- `SVKS002098` — Leyparts FMA03200 Load Sensing Valve for 10x4 (`en~IN` and `hi~IN`).

The live PDPs load their product galleries from:
- `/assets/images/products/SVKS000830/1.webp` through `4.webp`;
- `/assets/images/products/SVKS001325/1.webp` through `3.webp`;
- `/assets/images/products/SVKS002098/1.webp` through `4.webp`.

The aggregate diagnostics query, however, reports **eight products per destination** (40 destination rows), while the item-level extraction returns four offer variants (20 destination rows) across three unique product IDs. The connected report does not reconcile these counts. Do not call the item-level list complete or report the aggregate count as unique products. Obtain the Merchant Center issue detail or a direct owner-authorized item-level export before finalizing the image queue.

The page crawl confirms the gallery paths are present, but this research session could not retrieve the actual WebP binaries for visual inspection or inspect Google's image-specific policy feedback. It is therefore not possible to distinguish a disallowed overlay/mark, an image mismatch, a generated/illustrative asset issue or a false-positive classification. Do not replace all galleries or remove valid assets based only on the generic issue code. The **11 gallery files** above remain a manual visual/policy-review queue.

The pending-online-store query returned one Hindi/IN offer, `SVKS000910` (RKI K276 Cross Holder Flange Yoke – RSB 325). Its item-level result is repeated across five destinations, while the aggregate diagnostic also says five products per destination. Firecrawl retrieved the public Hindi PDP successfully; that does not prove Google completed its review. Keep its availability and URL unchanged while awaiting Google processing; do not duplicate the product to clear the status.

### Separate product-snippet defect found during this image review

The live Current Sensor PDP (`SVKS001325`) has a malformed meta description: `Leyparts Current Sensor (Part No. X7826200) (Part No. Application: Haulage BSIII...`. Repository search found the same pattern on multiple English product pages. The canonical product description and application fields are correctly stored; the defect is in the generated search-snippet path. A shared generator regression and fix are being tested in the PR; **do not consider this closed until generated EN/HI/BN PDP metadata passes on the final candidate and is recrawled after release**.

### Website source of truth and the existing API path

The public website's `/assets/data/products.json` was retrieved and parsed. It contains 2,280 active products. Every active record has all three fields—`availability`, `availability_status` and `stock_status`—set to `In Stock`. This satisfies the stock-readiness assertion in the deployed Merchant API Edge Function; it does not prove current physical warehouse inventory.

Supabase has an active `google-merchant-api` Edge Function (JWT verification enabled). Its code implements:
- `auditProducts` and `inspect` read actions,
- `previewExistingAvailability` read-only availability reconciliation,
- `syncExistingAvailability` bulk availability overlay,
- `previewMissingProducts` and `syncMissingProducts` for the separate English IN product data source.

The availability preview lists processed products, de-duplicates by offer ID + language + feed label, excludes archived products, and reports current availability counts plus feed/language variants. The sync inserts `IN_STOCK` into the existing API supplemental source across every active feed/language variant. It is protected by an owner-only JWT and a separate explicit confirmation. The function checks that the supplemental source exists before the sync.

**Decision:** do not issue the bulk sync based solely on Supermetrics row counts. The available connector can inspect the function source and database but cannot invoke the Edge Function with an owner JWT. The necessary owner-only read preview has not been run. Obtain the preview and reconcile the exact live offer/language/label counts before any sync; then verify the Merchant Center diagnostics after processing. No Merchant Center feed or account write was performed during this research.

The API function's owner-only guard is a real access boundary, not a missing technical integration. Do not remove it or expose service-account credentials to work around the lack of an invocation route.


### Merchant Center item-to-catalogue crosswalk — 26 December

A fresh product-status extraction was cross-matched case-insensitively to the current PR-branch `assets/data/products.json` by Merchant Center item ID and website product ID:

| Feed status | Feed rows | Matched to website catalogue | Active + positive price + website In Stock |
|---|---:|---:|---:|
| English / IN / blank availability | 364 | 364 | 364 |
| Hindi / IN / OUT_OF_STOCK | 313 | 313 | 313 |
| Overlap between the two lists | 115 | 115 | 115 |
| Distinct affected catalogue products | 562 | 562 | 562 |

All 677 rows resolve to a current active website product and all matched records have positive selling prices plus `availability`, `availability_status` and `stock_status` set to `In Stock`. This identifies a website/merchant-feed parity problem rather than missing or inactive catalogue products. It does **not** independently verify physical stock. The existing owner-authenticated Edge Function exposes a preview and guarded availability overlay, but the connected tools do not expose an authenticated function-invocation route; no Merchant Center write was made.


## 5. Google indexing and backlink blockers

The OpenSEO project's Search Console connection is disconnected, and URL Inspection calls return `not_connected`. Supermetrics provides Search Analytics only; it does not expose URL Inspection results or the dedicated Search Console Links report tables. Therefore the live crawl, sitemap and canonical tags cannot establish Google index verdicts, last-crawl timestamps or Google-selected canonicals.

The two exact Google data pulls still required are:
1. URL Inspection API/Search Console checks for homepage, priority category, brand, vehicle and representative PDP URLs, capturing index verdict, last crawl, user canonical and Google-selected canonical.
2. Search Console Links exports for Top linking sites, Top linked pages and Top linking text. The report is sample-limited and should not be described as the complete web link graph.

No paid Ahrefs tier or OpenSEO credits are authorised; the remaining OpenSEO credits were insufficient for a comprehensive paid link inventory.

## 6. Generated Product structured-data coverage

The generated-candidate readiness audit covered 2,280 active catalogue products and 6,840 localized product pages. It found 2,139 unique products with positive prices and explicit availability; 141 lacked a positive price/explicit offer. It found 152 active products without MPN (126 had supplier-invoice plus unique HSN stock-reference evidence, but no valid manufacturer-part-number candidate; 26 were absent from that source), zero GTINs, zero explicit item-condition values, and no Offer shipping-details or return-policy markup. The audit recorded zero hard structured-data errors. Do not infer GTIN, condition, MPN, freight rates or return-policy terms from unrelated catalogue fields.

## 7. Outreach, publishers, external citations and owner-dependent gates

- The initial no-cost enquiries to 11 organisations, 12 topics and 13 outgoing messages remain logged. No substantive replies were present in the latest inbox reconciliation; the messages are too recent to justify non-response conclusions.
- Coach Builders India and Mobility HyperDrive publisher policies describe submission formats and editorial/rights requirements but do not confirm that publication is free. Their prior enquiries already ask for written no-fee terms. No full article was sent.
- Article-owner approval is recorded, but the proposed author/byline/company attribution must still be expressly confirmed. Procurement/source claim review, rights to any third-party images/diagrams, final editorial QA and publisher fee/link/exclusivity terms remain publication gates.
- Government ITI Durgapur has two official institutional contact routes (PBSSD training centre email/phone and the WB government ITI directory email/phone). The IMC enquiry has already been sent to the PBSSD contact; no reply yet. A duplicate enquiry is not needed at this stage.
- DSIA publishes a general office landline, but its person-level online contact data was not reliable. Office/recipient verification remains phone-first.
- BharatiBiz/other directory edits remain gated on owner-controlled listing access and the production schedule correction. No edit was made.
- Cash budget remains ₹0. No membership, event, editorial placement, listing fee, paid tool, travel, sponsorship or external commitment was made.

## 8. Remaining verification checklist

- [ ] Confirm PR #291 generated Hindi/Bengali title tags and all 39 title groups are unique in the generated candidate. The new regression test and preview workflow must pass.
- [ ] Re-run the same production crawl after merge/deployment and verify the 39 duplicate-title groups are gone. The current production audit predates the unreleased PR branch fix.
- [ ] Run the owner-authenticated `google-merchant-api` preview, review its feed/language variants and only then decide whether the explicit existing-availability sync should be performed.
- [ ] Verify Merchant Center disapproved items after sync or individual correction; the 8 inappropriate-image offers and 5 pending-crawl offers still need specific item-level review.
- [ ] Test a server-confirmed live purchase measurement event through an owner-authorised checkout path, with a test order/payment process approved by the owner. Verify GA4 DebugView/Realtime and reconcile against Supabase. Do not create a charge/order in this research pass.
- [ ] Connect Google Search Console in OpenSEO or use a Google-authorized URL Inspection API client; export the Links report directly from Search Console.
- [ ] Confirm production business hours have changed to seven days 07:00–19:30 after PR release; only then correct external business listings.
- [ ] Confirm final article byline, claim review and written publisher rights/no-fee terms before submission.
- [ ] Continue follow-up only when the initial no-cost outreach has had a reasonable response period.

**Release boundary:** PR #291 remains open and Draft. This report records research and implementation work, not approval to merge, production release, update inventory, submit articles, or make financial commitments.

## 9. Supabase runtime health and security review — 26 December 2026

### Checkout health alert: intentional disabled-state response

Supabase's live health advisor reported a critical Edge Function error-rate alert for `cashfree-create-order` (100% of 11 requests failing across two consecutive five-minute periods). A six-hour function-log inspection traced the 503s to the explicit `checkout_not_enabled` code path in `checkoutPolicy()`, which returns 503 when `CASHFREE_CHECKOUT_ENABLED` is not the literal `true`. It did not reach the Cashfree API or report missing/invalid Cashfree credentials.

A two-hour request aggregate returned 129 POST requests, all `curl/8.18.0`, from US-based Microsoft/AWS infrastructure; all received the same guarded 503. No browser user-agent was observed in that window. The function logs confirm the code `checkout_not_enabled` and the configured user-facing fallback asks buyers to request a quotation. This is automated probing of an intentionally disabled payment path, not evidence of 129 customer checkout failures.

**No production change made:** leave `CASHFREE_CHECKOUT_ENABLED` off. Do not enable live or sandbox checkout as a way to clear a health alert. A separate source-only Draft PR, [#320](https://github.com/mssouviks-tech/souviks-website/pull/320), now changes only this intentional `checkout_not_enabled` response from 503 to 409 Conflict, preserves the fail-closed gate and buyer message, and updates the no-order source contract. Its deployed preflight accepts the legacy live 503 with a warning until the Edge Function is separately released. PR #320 is not merged and no Edge Function was deployed.

### SECURITY DEFINER advisory: verified access boundaries

Supabase reports three public SECURITY DEFINER functions (`record_contact_intent`, `record_website_lead`, `record_website_lead_details`) and eleven SECURITY DEFINER functions executable by authenticated users. The function definitions and effective table privileges were inspected:

- Staff lead reporting/update functions call `internal_analytics.is_sales_staff()`. That function requires `auth.uid()` and an approved role (`admin`, `sales` or `owner`) in JWT `app_metadata`. It does not authorize from user-editable `user_metadata`. The anonymous role cannot execute the staff functions.
- The three public functions are the website's guest enquiry and contact-click write paths. They validate the supported event/type/reference shape; `record_website_lead` applies a 25-per-IP-per-hour limit when proxy IP headers are present, and `record_contact_intent` applies per-visitor rate and duplicate suppression.
- `public.sales_leads`, `public.rfqs`, `public.orders`, `public.order_items`, `public.cashfree_payment_events`, `internal_analytics.contact_intent_events` and the rate-limit table have RLS enabled. The anonymous role has no table SELECT or INSERT grants on these records; the anonymous writer functions are not direct table-read access.

This makes the generic SECURITY DEFINER warning **not a demonstrated staff-data exposure** in the reviewed paths. Keep the role guard, RLS and restricted table grants; retain a periodic review of public write endpoints and rate-limiting behaviour. No grant, policy or function was changed.

### Remaining Supabase configuration advisories

- `auth_leaked_password_protection` is disabled. Enable the leaked/compromised-password check in the Supabase Auth settings through an owner/admin-controlled change and test sign-in/reset flows. This connector exposed no safe Auth configuration toggle, and no setting was changed.
- The remaining RLS initialization-plan advisories and duplicate permissive `product_reviews` SELECT policy reported by the linter are scoped to the `souviks_stage` schema. They are performance advisories, not the public production tables examined in this pass; schedule a separate staging-performance review rather than changing production access policies.

**Operational distinction:** keep the payment feature gate off while KYC/live credentials and a controlled production test are unverified. The current 503 alert should be treated as a health-monitoring false positive for the deliberate disabled state, not as a reason to activate payment processing.
