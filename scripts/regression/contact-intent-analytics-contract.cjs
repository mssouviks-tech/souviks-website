#!/usr/bin/env node
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../..");
const read = relative => fs.readFileSync(path.join(ROOT, relative), "utf8");
const attribution = read("assets/js/attribution.js");
const requestPartBundle = read("assets/js/bundles/request-part.js");
const pdpInquiryHandler = read("assets/js/product/product-page.js");
const catalogueBuild = read("scripts/catalogue/build.py");
const dashboard = read("assets/js/account/analytics-lead-dashboard.js");
const page = read("en/admin/channel-attribution.html");
const migration = read("supabase/migrations/20261020170000_contact_intent_touchpoints.sql");
const englishPrivacy = read("en/privacy-policy.html");
const hindiPrivacy = read("hi/privacy-policy.html");
const bengaliPrivacy = read("bn/privacy-policy.html");

assert.ok(attribution.includes('const VISITOR_KEY="souviks:visitor-id:v1"'), "contact attribution must use a bounded anonymous browser ID");
assert.ok(attribution.includes("visitor_id:getVisitorId()"), "lead attribution must carry the anonymous visitor ID");
assert.ok(attribution.includes('p_contact_type:contactType'), "contact intent RPC must classify email vs phone");
assert.ok(attribution.includes('href.startsWith("mailto:")? "email"') || attribution.includes('href.startsWith("mailto:")?"email"'), "mailto links must be tracked");
assert.ok(attribution.includes('href.startsWith("tel:")? "phone"') || attribution.includes('href.startsWith("tel:")?"phone"'), "telephone links must be tracked");
assert.ok(attribution.includes('supabaseClient.rpc("record_contact_intent"'), "touchpoints must be persisted through the database RPC");
assert.doesNotMatch(attribution, /p_destination|p_target_email|p_target_phone/, "contact destinations must not be sent to analytics");

assert.ok(
  attribution.includes('href.startsWith("https://wa.me/")') &&
  attribution.includes('href.startsWith("https://api.whatsapp.com/send")'),
  "WhatsApp wa.me and api.whatsapp.com links must be recognised"
);
assert.ok(
  attribution.includes('trackEvent?.("whatsapp_click",{contact_type:"whatsapp"})'),
  "WhatsApp clicks must be measured as a click event, not a confirmed lead"
);
assert.doesNotMatch(
  attribution,
  /recordContactIntent\(["']whatsapp["']\)/,
  "WhatsApp clicks must not be recorded as confirmed contact-intent events"
);


for (const name of ["staff_contact_intent_summary", "staff_list_contact_intents"]) {
  assert.ok(dashboard.includes(name), "dashboard must read " + name);
}
for (const id of ["contact-intent-metrics", "contact-intent-body"]) {
  assert.ok(page.includes('id="' + id + '"'), "staff dashboard is missing " + id);
}
assert.match(page, /contact intent only, not a confirmed call or a sent email/i);
assert.match(dashboard, /No enquiry linked/);

const table = migration.slice(
  migration.indexOf("CREATE TABLE IF NOT EXISTS internal_analytics.contact_intent_events"),
  migration.indexOf("ALTER TABLE internal_analytics.contact_intent_events ENABLE ROW LEVEL SECURITY")
);
assert.ok(table.includes("visitor_id uuid NOT NULL"), "event table must use the anonymous visitor ID");
assert.ok(table.includes("contact_type text NOT NULL CHECK (contact_type IN ('email', 'phone'))"));
assert.doesNotMatch(table, /destination|target_email|target_phone|customer_email|customer_phone/i, "event rows must not store contact destinations or customer contact data");
assert.match(migration, /ALTER TABLE internal_analytics\.contact_intent_events ENABLE ROW LEVEL SECURITY/);
assert.match(migration, /REVOKE ALL ON TABLE internal_analytics\.contact_intent_events FROM PUBLIC, anon, authenticated/);
assert.match(migration, /IF NOT internal_analytics\.is_sales_staff\(\)/, "dashboard RPCs must enforce trusted staff authorization");
assert.match(migration, /AFTER INSERT OR UPDATE OF contact_intent_visitor_id/, "touchpoints must link to website or RFQ leads when the same visitor converts");
assert.match(englishPrivacy, /contact-intent analytics/i);
assert.match(hindiPrivacy, /संपर्क-इरादा विश्लेषण/);
assert.match(bengaliPrivacy, /যোগাযোগের অভিপ্রায় বিশ্লেষণ/);

assert.ok(
  requestPartBundle.includes('window.souviksAnalytics?.trackEvent?.("request_part_start", {\n            form_type: "request_part"\n        })'),
  "Request a Part start must carry only its form type"
);
const requestPartSubmitEvent = requestPartBundle.match(
  /trackEvent\?\.\("request_part_submit",\s*\{([\s\S]*?)\}\s*\)/
);
assert.ok(requestPartSubmitEvent, "Request a Part success event must exist");
assert.match(
  requestPartSubmitEvent[1],
  /^\s*form_type:\s*"request_part"\s*$/,
  "Request a Part success must carry only its form type"
);
assert.ok(
  requestPartBundle.includes("let requestPartStarted = false") &&
  requestPartBundle.includes("if (requestPartStarted) return") &&
  requestPartBundle.includes("requestPartStarted = true"),
  "Request a Part start must be recorded once per form interaction journey"
);
assert.ok(
  requestPartBundle.includes('form.addEventListener("input", event =>') &&
  requestPartBundle.includes('form.addEventListener("change", event =>') &&
  requestPartBundle.includes('target?.matches?.("input:not(#website), textarea, select")'),
  "Request a Part start must follow a real user-field interaction and exclude the honeypot"
);
const requestEmailSend = requestPartBundle.indexOf("await emailClient.send(");
const requestSubmitEvent = requestPartBundle.indexOf('trackEvent?.("request_part_submit"');
const requestLeadRecord = requestPartBundle.indexOf('recordLead?.(payload.lead_id, "request_part", payload)');
assert.ok(
  requestLeadRecord >= 0 && requestEmailSend > 0 &&
  requestSubmitEvent > requestLeadRecord && requestSubmitEvent > requestEmailSend,
  "Request a Part submit analytics must fire only after both lead recording and email delivery have been attempted"
);
const requestFormReset = requestPartBundle.indexOf("form.reset();");
const nextRequestStartReset = requestPartBundle.indexOf("requestPartStarted = false;", requestFormReset);
assert.ok(
  requestFormReset >= 0 && nextRequestStartReset > requestFormReset,
  "A successfully submitted and reset form must begin a new measurable journey on its next use"
);
for (const marker of ["payload.name", "payload.phone", "payload.email", "payload.partnumber", "payload.requirement"]) {
  const eventStart = requestPartBundle.indexOf('trackEvent?.("request_part_start"');
  const eventSubmit = requestPartBundle.indexOf('trackEvent?.("request_part_submit"');
  assert.ok(eventStart >= 0 && eventSubmit > eventStart, "both Request a Part events must exist");
  const eventBlocks = [
    requestPartBundle.slice(eventStart, requestPartBundle.indexOf(");", eventStart) + 2),
    requestPartBundle.slice(eventSubmit, requestPartBundle.indexOf(");", eventSubmit) + 2)
  ];
  assert.ok(eventBlocks.every(block => !block.includes(marker)), "analytics event must not include " + marker);
}
assert.match(englishPrivacy, /request a part form.*first interact.*successfully submitted/is);
assert.match(englishPrivacy, /do not include your name, phone, email address, vehicle details, part number or requirement text/i);
assert.match(englishPrivacy, /search terms themselves are not sent/i);
assert.match(hindiPrivacy, /Request a Part फ़ॉर्म/);
assert.match(hindiPrivacy, /खोज के शब्द स्वयं.*नहीं भेजे जाते/);
assert.match(bengaliPrivacy, /Request a Part ফর্ম/);
assert.match(bengaliPrivacy, /অনুসন্ধানের শব্দগুলি.*পাঠানো হয় না/);
assert.ok(
  pdpInquiryHandler.includes('document.querySelector(".pdp-inquiry form")') &&
  pdpInquiryHandler.includes('form.addEventListener("submit", event =>') &&
  pdpInquiryHandler.includes("event.preventDefault()"),
  "PDP enquiry must intercept native submission before browser navigation"
);
assert.ok(
  pdpInquiryHandler.includes('window.sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({') &&
  pdpInquiryHandler.includes('window.location.assign(`/${language}/request-part`)'),
  "PDP enquiry must use a same-tab session handoff and a clean Request-a-Part URL"
);
assert.ok(
  pdpInquiryHandler.includes('trackEvent?.("request_part_start", {\n            form_type: "request_part"\n        })'),
  "PDP enquiry start analytics must carry only the fixed form type"
);
assert.doesNotMatch(
  pdpInquiryHandler,
  /URLSearchParams|location\\.search|[?&](?:name|phone|vehicle|partnumber|requirement)=/i,
  "PDP enquiry handoff must not place customer fields in the URL"
);
for (const field of ["name", "phone", "vehicle", "partnumber", "requirement"]) {
  assert.ok(pdpInquiryHandler.includes(field + ":"), "PDP handoff is missing " + field);
}
assert.ok(
  catalogueBuild.includes('method="post"') &&
  catalogueBuild.includes("strip_pdp_inquiry_field_names"),
  "Generated PDP enquiry forms must fail closed with POST and omit field names"
);
assert.ok(
  requestPartBundle.includes('applyHandoffField("name", "name", 120)') &&
  requestPartBundle.includes('applyHandoffField("phone", "phone", 40)') &&
  requestPartBundle.includes('applyHandoffField("vehicle", "vehicle", 120)') &&
  requestPartBundle.includes('applyHandoffField("partnumber", "partnumber", 120)') &&
  requestPartBundle.includes('applyHandoffField("requirement", "requirement", 2000)'),
  "Request-a-Part must consume all five PDP handoff fields"
);

console.log("[Contact intent analytics contract] PASS — anonymous visitor ID, email/phone click capture, staff-only reporting, lead linkage, and privacy disclosure.");
