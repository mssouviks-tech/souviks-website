# Google Search Console and GA4 Access Guide — 15 December 2026

**Programme:** Souviks SEO Growth Programme 2027  
**Working PR:** #291 — Draft; do not merge for this access work alone  
**Production host:** `https://www.souviks.co.in`

## Executive status

The basic reporting connections are already working:

| Source | Current connection state | What is still missing |
|---|---|---|
| Google Search Console | Authenticated reporting connection; domain property `sc-domain:souviks.co.in` is returned. | The connected reporting integration does not expose Google's URL Inspection method. A direct API/inspection route is needed. |
| Google Analytics 4 | Authenticated reporting connection; properties `545011344` and `556058033` are visible. | Use property `556058033` for production. The reporting integration does not provide GA4 DebugView; a controlled Tag Assistant test is needed. |
| Ahrefs | Connected API responds, but backlink-statistics request returns `Insufficient plan`. | Use a Search Console Links export or an entitled backlink index; no backlink count has been assumed. |

**Do not create duplicate Google users or hand over passwords/tokens just to repeat the access that is already working.** The remaining issue is the missing inspection/debugging surface, not a general failure of Search Console or GA4 reporting.

## 1. Google Search Console — URL Inspection API

### What is already working

The authenticated reporting connector can query the verified Domain property `sc-domain:souviks.co.in`. The Supermetrics Google connector guidance says its Search Console connection needs a Verified Owner or Delegated Owner on the property to list it. Confirm the connected Google identity under Search Console **Settings → Users and permissions**; it should be shown as an Owner (Verified or Delegated). Both owner types have owner-level capabilities in Search Console.

If the connected identity is already an Owner, do not add another user. If it is only Full or Restricted, ask an existing owner to grant it Delegated Owner access.

### What to enable for direct inspection

1. Open [Google Cloud Console](https://console.cloud.google.com/). Select an existing project or create a dedicated project such as `Souviks SEO Inspection`.
2. Open **APIs & Services → Library**, search for **Google Search Console API**, and enable it for that project.
3. Open Google's official [URL Inspection API method](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect) and use **Try it!** while signed in with the Google identity that owns the Search Console property.
4. Authorize the read-only OAuth scope: `https://www.googleapis.com/auth/webmasters.readonly`.
5. Submit one URL per request. Use this request body shape:

```json
{
  "inspectionUrl": "https://www.souviks.co.in/en/categories/filters",
  "siteUrl": "sc-domain:souviks.co.in",
  "languageCode": "en-US"
}
```

6. Save the response for each sample URL. The fields needed in the SEO audit are the verdict, coverage state, robots/indexing states, page-fetch state, last crawl time, Google-selected canonical, user-declared canonical, sitemap and referring URLs.

For a repeatable batch run, use an OAuth-enabled script or connector that requests the same read-only scope. A Web or Desktop OAuth client must use the redirect URI configured by that application; do not guess one. An API key alone is not enough for this user-authorized inspection method.

### Important limitation

URL Inspection reports the version currently in Google's index. It does **not** test whether the live URL would be indexable if Google fetched it now. Use the separate Search Console live test for current-fetch diagnostics. The [official method reference](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect) documents both the request and this indexed-version limitation.

### URLs to inspect first

Use the 15-URL sample already recorded in `gsc-url-inspection-access-and-live-crawl-2026-12-15.md`: homepage, Filters category, Tata Genuine Parts brand, Tata Signa vehicle and the 885425092829 product page, each in English, Bengali and Hindi. This gives five templates/route types across three locales without expanding the inspection set unnecessarily.

## 2. Google Analytics 4 — DebugView and event testing

### What is already working

The Supermetrics GA4 connector is authenticated and can query both connected properties. Production website code is configured for:

- Property: `556058033`
- Web stream: `15850488562`
- Measurement ID: `G-FDLYP5QB8V`

Use only this property for production reporting. Property `545011344` uses a different Measurement ID and is not the current production stream. The connected reporting account already has enough property access for the read-only GA4 API reports; no additional reporting permission is needed unless that connection is changed.

### What is missing

The connected reporting API does not expose the GA4 DebugView interface. DebugView is the right place to verify that a browser action is actually received by GA4, immediately after the action occurs. Use Google Tag Assistant for the test:

1. Open [Google Tag Assistant](https://tagassistant.google.com/) and start a session for `https://www.souviks.co.in`.
2. Keep the debug session open in its own browser window. Accept the site's analytics consent when prompted and avoid ad blockers for this controlled test.
3. In another tab, open GA4 property `556058033`, then go to **Admin → Data display → DebugView**. Select the device/session opened by Tag Assistant.
4. Perform one clearly labelled test journey. For the Request-a-Part form, use approved test details and tell the team to disregard the test enquiry. Do not use real customer details.
5. After a successful form delivery, check whether `generate_lead` appears once. Inspect event parameters and confirm that names, phone numbers, email addresses, free-text requirements and customer data are not sent.
6. In DebugView, also check whether `form_submit` is present and whether the event sequence corresponds to the successful form send. A click is not a lead; an event is not proof that staff qualified the enquiry.

Current `main` already defines `generate_lead` and calls it after the Request-a-Part EmailJS send succeeds. It does **not** contain `request_part_start` or `request_part_submit`; those two more precise events are in PR #291 only and will not be expected in production until that draft change is released.

### Purchase event

The current `main` cart code emits `purchase` only after the server response confirms `payment_status === "paid"`, and includes a duplicate-send guard. Do not manually fire a fake `purchase` event from the browser console. Validate it only with a sandbox-paid test order or an actual paid order that the owner has approved for testing; reconcile the event's transaction ID with the order record.

### GA4 permissions

For read-only reporting, GA4 access at least at Viewer level is sufficient for the connected source. To view the property in the GA4 UI, add the Google identity being used for the test at the property level if it is not already visible. Use Editor/Administrator only when an actual property configuration change is required (for example, changing key-event settings); do not grant elevated rights just to collect DebugView evidence.

Google's current [GA4 roles reference](https://support.google.com/analytics/answer/9356045) lists Administrator, Editor, Marketer, Analyst and Viewer roles. Google's [DebugView instructions](https://support.google.com/analytics/answer/7201382) and [Tag Assistant troubleshooting guide](https://support.google.com/tagmanager/answer/10039345) describe the debug-mode workflow.

## 3. Referring-domain baseline

The connected Ahrefs backlink-statistics call returned `Insufficient plan`; this is not a zero-link result. The lowest-friction alternative is to export the **Links** report from Search Console (External links / Top linking sites and Top linked pages) and provide the CSV/XLSX export. That report will give a Search Console link sample; it is not a substitute for a full commercial backlink-index crawl, but it is enough to start a documented first-party baseline without buying a new tool plan.

## 4. What to send back

- For GSC: JSON or CSV output from the 15 URL Inspection requests, including Google-selected canonical and last-crawl values.
- For GA4: a screenshot or exported event sequence from DebugView showing the test device, event names and non-sensitive parameters. Mask or omit customer data and credentials.
- For links: the Search Console Links export.

Never paste OAuth access tokens, refresh tokens, client secrets or service-account private keys into chat.