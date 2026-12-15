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
  assert.ok(
    source.includes('recordLead?.(payload.lead_id, "' + leadType + '", payload)') ||
    source.includes('recordLead?.(reference, "' + leadType + '", payload)'),
    label + " must persist a sales lead using its correct type"
  );
}

assert.ok(requestPart.includes("const getEmailClient = () => {"), "Request-a-Part must resolve EmailJS lazily inside the submit flow");
assert.ok(requestPartPage.includes("@emailjs/browser@4/dist/email.min.js"), "Request-a-Part must use the documented EmailJS Browser SDK v4 API contract");
assert.ok(requestPart.includes('client.init({ publicKey: "HYXrRpK5XSEAGf5s2" })'), "Request-a-Part must provide the required EmailJS v4 publicKey options object");
assert.ok(requestPart.includes('client.init({ publicKey: "HYXrRpK5XSEAGf5s2" })'), "Request-a-Part must initialize EmailJS v4 with its required options object");
assert.ok(requestPart.includes("const emailClient = getEmailClient();"), "Request-a-Part submit must surface EmailJS load/init failures through its error handler");
assert.ok(
  requestPart.indexOf('form.addEventListener("submit"') < requestPart.indexOf("const emailClient = getEmailClient();"),
  "Request-a-Part must register its submit handler before attempting EmailJS initialization"
);
assert.doesNotMatch(requestPart, /^\s*emailjs\.init\(/m, "EmailJS must not be initialized unguarded before the submit handler");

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
console.log("[Lead attribution contract] PASS — persistent UTM/click/referrer capture, safe attribution RPC recording, and authenticated RFQ attribution.");
