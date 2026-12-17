#!/usr/bin/env node
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../..");
const read = relative => fs.readFileSync(path.join(ROOT, relative), "utf8");
const attribution = read("assets/js/attribution.js");
const refactor = read("scripts/js/refactor.py");
const contact = read("assets/js/bundles/contact.js");
const requestPart = read("assets/js/bundles/request-part.js");
const requestPartPage = read("en/request-part.html");
const accountSubmit = read("assets/js/account/rfq-submit.js");
const standaloneSubmit = read("assets/js/request-quote/standalone-rfq-submission.js");

for (const marker of [
  "window.SouviksAttribution",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "msclkid",
  "fbclid",
  "ttclid",
  "localStorage",
  "first_touch_channel",
  "last_touch_channel",
  "landing_page",
  "conversion_page",
  "record_website_lead_details",
]) {
  assert.ok(attribution.includes(marker), "attribution module must implement behavior: " + marker);
}

assert.ok(attribution.includes('STORAGE_KEY="souviks:attribution:v1"'));
assert.ok(attribution.includes("ATTRIBUTION_TTL_MS=90*24*60*60*1000"), "attribution state must expire after 90 days");
assert.ok(attribution.includes("sameSiteHost") && attribution.includes("internalNavigation"), "internal page navigation must not overwrite landing attribution");
assert.ok(attribution.includes("const effective=latest;"), "current last-touch channel must remain distinct from first touch");
assert.ok(attribution.includes("new URL(window.location.href)"));
assert.ok(attribution.includes("window.SouviksErrors?.log"));
assert.ok(attribution.includes('"organic_search"'));
assert.ok(attribution.includes('"referral"'));
assert.ok(attribution.includes('"direct"'));
assert.ok(attribution.includes('"record_website_lead_details"'));

for (const [label, source, leadType] of [
  ["contact", contact, "contact"],
  ["request part", requestPart, "request_part"],
  ["guest RFQ", standaloneSubmit, "rfq_guest"],
]) {
  const leadRecordPatterns = {
    contact: /recordLead\?\.\(\s*(?:payload\.lead_id|reference)\s*,\s*["']contact["']\s*,\s*payload\s*\)/s,
    request_part: /recordLead\?\.\(\s*(?:payload\.lead_id|reference)\s*,\s*["']request_part["']\s*,\s*payload\s*\)/s,
    rfq_guest: /recordLead\?\.\(\s*(?:payload\.lead_id|reference)\s*,\s*["']rfq_guest["']\s*,\s*payload\s*\)/s,
  };
  assert.match(
    source,
    leadRecordPatterns[leadType],
    label + " must persist a sales lead using its correct type"
  );
}

for (const [label, source] of [
  ["account RFQ", accountSubmit],
  ["standalone authenticated RFQ", standaloneSubmit],
]) {
  assert.match(source, /\.rpc\(\s*["']submit_rfq_attributed["']/s, label + " must use the attribution-aware atomic RPC");
  assert.match(source, /p_attribution:\s*window\.SouviksAttribution\?\.getPayload\?\.\(\)\s*\|\|\s*\{\}/s, label + " must send first-/last-touch metadata");
  assert.doesNotMatch(source, /\.from\(["']sales_leads["']\)\s*\.insert/s, label + " must not bypass the database RPC with direct lead table inserts");
}

assert.ok(refactor.includes("assets/js/attribution.js"), "build pipeline must add the attribution script");
assert.ok(read("index.html").includes("/assets/js/attribution.js?v="), "root homepage must persist acquisition attribution");
assert.ok(read("en/index.html").includes("/assets/js/attribution.js?v="), "localized homepage must persist acquisition attribution");
assert.ok(read("en/admin/channel-attribution.html").includes('name="robots" content="noindex,nofollow,noarchive"'), "staff dashboard must be noindex");
assert.ok(read("en/admin/channel-attribution.html").includes("/assets/js/account/analytics-lead-dashboard.js?v="), "staff dashboard JS must be cache-versioned");

assert.ok(requestPart.includes("const getEmailClient = () => {"), "Request-a-Part must resolve EmailJS only when the user submits.");
assert.ok(requestPart.includes('client.init({ publicKey: "HYXrRpK5XSEAGf5s2" })'), "Request-a-Part must use the documented EmailJS v4 publicKey initializer.");
assert.ok(
  requestPart.indexOf('form.addEventListener("submit"') < requestPart.indexOf("const emailClient = getEmailClient();"),
  "Request-a-Part must attach the submit listener before initializing EmailJS."
);
assert.doesNotMatch(requestPart, /^\s*emailjs\.init\(/m, "Request-a-Part must not run an unguarded EmailJS initializer during page setup.");
assert.ok(requestPartPage.includes("@emailjs/browser@4/dist/email.min.js"), "The Request-a-Part regression must validate against the loaded EmailJS Browser SDK major version.");
// A GA4 lead is counted only when the first-party lead RPC confirms storage.
assert.match(
  contact,
  /const leadResult = await window\.SouviksAttribution\?\.recordLead\?\.\(\s*payload\.lead_id,\s*"contact",\s*payload\s*\);/s
);
assert.match(
  contact,
  /if \(leadResult\?\.recorded === true\) \{[\s\S]*?trackLead\("contact"\);/
);

// Secure PDP handoffs already count a start on the PDP; do not double-count on arrival.
assert.match(
  requestPart,
  /let requestPartStarted = false;[\s\S]*?if \(pdpHandoff\) requestPartStarted = true;/
);
assert.match(
  requestPart,
  /const markRequestPartStarted = event => \{[\s\S]*?target\?\.matches\?\.\("input:not\(#website\), textarea, select"\)[\s\S]*?trackEvent\?\.\("request_part_start"/
);
// Direct query-prefilled Request-a-Part submissions still get a start if no field was edited.
assert.match(
  requestPart,
  /if \(!payload\.name \|\| !payload\.phone \|\| !payload\.requirement\) return;[\s\S]*?markRequestPartStarted\(\);/
);

// Request-a-Part keeps EmailJS delivery confirmation separate from persisted leads.
assert.match(
  requestPart,
  /if \(emailSent\) \{\s*window\.souviksAnalytics\?\.trackEvent\?\.\("request_part_submit"/s
);
assert.match(
  requestPart,
  /if \(leadRecorded\) \{\s*window\.souviksAnalytics\?\.trackLead\?\.\("request_part"\)/s
);

// Authenticated RFQs are counted only after the atomic RPC has returned a valid RFQ.
const atomicRfqIndex = standaloneSubmit.indexOf('const { data: rfq, error: rfqError } = await supabaseClient.rpc(');
const authenticatedRfqLeadIndex = standaloneSubmit.indexOf('window.souviksAnalytics?.trackLead("rfq");');
const authenticatedRfqEmailIndex = standaloneSubmit.indexOf('await emailjs.send(', atomicRfqIndex);
assert.ok(
  atomicRfqIndex >= 0 &&
  authenticatedRfqLeadIndex > atomicRfqIndex &&
  authenticatedRfqEmailIndex > authenticatedRfqLeadIndex,
  "authenticated RFQ lead event must follow the persisted RFQ and precede EmailJS notification"
);

// Guest RFQs emit a lead event only when first-party storage confirms it.
assert.match(
  standaloneSubmit,
  /const guestLeadResult = await window\.SouviksAttribution\?\.recordLead\?\.\(\s*reference,\s*"rfq_guest",\s*payload\s*\);/s
);
assert.match(
  standaloneSubmit,
  /if \(guestLeadResult\?\.recorded === true\) \{[\s\S]*?trackLead\("rfq_guest"\);/
);

console.log("[Lead attribution contract] PASS — persistent UTM/click/referrer capture, safe attribution RPC recording, and authenticated RFQ attribution.");
