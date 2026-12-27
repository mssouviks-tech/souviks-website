#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");
const langs = ["en", "hi", "bn"];
const base = "https://www.souviks.co.in";
const pages = Object.fromEntries(langs.map(lang => [lang, read(lang + "/exports.html")]));
const homePages = Object.fromEntries(langs.map(lang => [lang, read(lang + "/index.html")]));
const rootHome = read("index.html");
const privacyPages = Object.fromEntries(langs.map(lang => [lang, read(lang + "/privacy-policy.html")]));
const htmlLang = { en: "en", hi: "hi", bn: "bn" };
const incotermCodes = ["EXW", "FCA", "CPT", "CIP", "DAP", "DPU", "DDP", "FAS", "FOB", "CFR", "CIF"];

function assertOne(text, pattern, message) {
  const matches = text.match(pattern) || [];
  assert.equal(matches.length, 1, message);
}

function hrefForHreflang(html, code) {
  const tags = html.match(/<link\b[^>]*rel="alternate"[^>]*>/gi) || [];
  const matching = tags.filter(tag => tag.includes('hreflang="' + code + '"'));
  assert.equal(matching.length, 1, "expected exactly one hreflang=" + code);
  const href = matching[0].match(/href="([^"]+)"/i);
  assert.ok(href, "hreflang " + code + " must include href");
  return href[1];
}

for (const lang of langs) {
  const html = pages[lang];
  const route = "/" + lang + "/exports";
  assert.ok(html.startsWith("<!DOCTYPE html>"), lang + " export page must be a full HTML document");
  assert.ok(html.includes('<html lang="' + htmlLang[lang] + '">'), lang + " html lang mismatch");
  assertOne(html, /<link\s+rel="canonical"[^>]*>/gi, lang + " must have exactly one canonical link");
  assert.ok(html.includes('href="' + base + route + '"'), lang + " canonical must point to its export URL");
  assert.equal(hrefForHreflang(html, "en"), base + "/en/exports");
  assert.equal(hrefForHreflang(html, "hi-IN"), base + "/hi/exports");
  assert.equal(hrefForHreflang(html, "bn-IN"), base + "/bn/exports");
  assert.ok(!/hreflang="hi"/i.test(html), lang + " must not use an unqualified Hindi hreflang");
  assert.ok(!/hreflang="bn"/i.test(html), lang + " must not use an unqualified Bengali hreflang");
  assert.equal(hrefForHreflang(html, "x-default"), base + "/en/exports");
  assert.ok(html.includes('name="robots"') && !html.includes('content="noindex,follow"'), lang + " export page must be indexable");
  assert.ok(html.includes('property="og:url"') && html.includes(base + route), lang + " Open Graph URL missing");
  assert.ok(html.includes('application/ld+json') && html.includes(route + "#webpage"), lang + " WebPage structured data missing");
  assert.ok(/<body\b[^>]*\bclass="[^"]*\bpage-global-exports\b[^"]*"/i.test(html), lang + " export page body class missing");
  const checkoutFaq = {
    en: "Can I use the normal website checkout for an overseas order?",
    hi: "क्या वेबसाइट के सामान्य चेकआउट से विदेश में डिलीवरी का ऑर्डर दे सकता हूँ?",
    bn: "ওয়েবসাইটের সাধারণ checkout দিয়ে কি বিদেশে ডেলিভারির অর্ডার করা যায়?"
  };
  const documentsFaq = {
    en: "Which export documents will be supplied?",
    hi: "निर्यात के लिए कौन से दस्तावेज़ दिए जाएँगे?",
    bn: "রপ্তানির জন্য কোন নথি দেওয়া হবে?"
  };
  assert.ok(html.includes(checkoutFaq[lang]), lang + " export page must distinguish domestic checkout from export RFQ");
  assert.ok(html.includes(documentsFaq[lang]), lang + " export page must explain shipment-specific document confirmation");
  assert.ok(html.includes('class="global-sourcing-catalogue-note"'), lang + " export page must explain that catalogue browsing is product identification, not an export quote");
  for (const category of ["clutch-parts", "brakes", "air-system", "filters", "bearings"]) {
    assert.ok(html.includes('href="/' + lang + '/categories/' + category + '"'), lang + " export family cards must link to the localized " + category + " category");
  }
  assert.ok(html.includes('id="exportRequirementCount"') && html.includes('aria-live="polite"'), lang + " export page must expose a live requirement character counter");
  const partsField = html.match(/<textarea\b[^>]*\bid="exportParts"[^>]*>/i)?.[0] || "";
  const notesField = html.match(/<textarea\b[^>]*\bid="exportNotes"[^>]*>/i)?.[0] || "";
  assert.ok(partsField && !/\bmaxlength=/i.test(partsField), lang + " parts list must not have a fixed character cap");
  assert.ok(notesField && !/\bmaxlength=/i.test(notesField), lang + " additional notes must not have a fixed character cap");
  assert.ok(html.includes('href="/' + lang + '/privacy-policy"'), lang + " privacy-policy link missing");
  const privacy = privacyPages[lang].toLowerCase();
  const privacyFieldEvidence = {
    en: ["destination country or territory, city, postal code or port", "does not include the buyer's name, email address", "requested part condition"],
    hi: ["गंतव्य देश या क्षेत्र, शहर, पोस्टल कोड या पोर्ट", "इस event में खरीदार का नाम", "पार्ट की अनुरोधित स्थिति"],
    bn: ["গন্তব্য দেশ বা অঞ্চল, শহর, পোস্টাল কোড বা বন্দর", "এই event-এ ক্রেতার নাম", "অনুরোধ করা পার্টের অবস্থা"]
  };
  for (const phrase of privacyFieldEvidence[lang]) {
    assert.ok(privacy.includes(phrase.toLowerCase()), lang + " privacy policy must disclose export RFQ collection and analytics minimisation");
  }
  assert.ok(privacy.includes("export_rfq") && privacy.includes("generate_lead"), lang + " privacy policy must explain the export lead analytics event");

  assert.ok(html.includes('id="globalExportForm"'), lang + " worldwide export form missing");
  const conditionField = html.match(/<select\\b[^>]*\\bid="exportCondition"[^>]*>([\\s\\S]*?)<\\/select>/i)?.[0] || "";
  for (const condition of ["not_specified", "new_unused", "remanufactured_reconditioned", "used_secondhand", "mixed_per_line"]) {
    assert.ok(conditionField.includes('value="' + condition + '"'), lang + " missing requested part-condition choice " + condition);
  }
  assert.ok(html.includes('name="destination_country" type="text"'), lang + " destination must accept any country name");
  const destinationLabel = {
    en: "Destination country / territory *",
    hi: "गंतव्य देश / क्षेत्र *",
    bn: "গন্তব্য দেশ / অঞ্চল *"
  };
  assert.ok(html.includes(destinationLabel[lang]), lang + " destination field must cover countries and territories");
  assert.ok(html.includes('list="exportCountryOptions"') && html.includes('<datalist id="exportCountryOptions"></datalist>'), lang + " destination must offer ISO country suggestions and retain free-text entry");
  const incotermStart = html.indexOf('<select id="exportIncoterm"');
  const incotermEnd = html.indexOf("</select>", incotermStart);
  const incotermSelect = incotermStart >= 0 && incotermEnd >= 0 ? html.slice(incotermStart, incotermEnd + 9) : "";
  assert.ok(incotermSelect.includes('value="advise"'), lang + " must allow the buyer to request advice");
  const selectableIncoterms = [...incotermSelect.matchAll(/<option value="([A-Z]{3})"/g)].map(match => match[1]);
  assert.deepEqual(selectableIncoterms, incotermCodes, lang + " must offer all 11 Incoterms 2020 rules in transport-mode groups");
  assert.ok(incotermSelect.includes("Rules for any mode of transport") || incotermSelect.includes("किसी भी परिवहन माध्यम") || incotermSelect.includes("যেকোনো পরিবহন মাধ্যম"), lang + " must group the all-mode Incoterms");
  assert.ok(incotermSelect.includes("Rules for sea and inland waterway transport") || incotermSelect.includes("समुद्री और अंतर्देशीय जलमार्ग") || incotermSelect.includes("সমুদ্র ও অভ্যন্তরীণ জলপথ"), lang + " must group the sea / inland-waterway Incoterms");
  assert.ok(html.includes('class="form-group export-incoterm-group"') && html.includes('aria-describedby="exportIncotermHelp"'), lang + " Incoterm selector must be full-width and have associated guidance");
  assert.ok(!incotermSelect.includes('value="other_preference"'), lang + " must not retain the obsolete notes-only Incoterm option");
  const home = homePages[lang];
  assert.ok(home.includes('href="/' + lang + '/exports"'), lang + " homepage must expose the International Exports route");
  for (const field of [
    "exportName", "exportCompany", "exportBuyer", "exportEmail", "exportPhone",
    "exportCountry", "exportCity", "exportPostcode", "exportCurrency",
    "exportFreight", "exportIncoterm", "exportAvailability", "exportCondition", "exportVehicleMake",
    "exportVehicleModel", "exportEngine", "exportNeedBy", "exportParts", "exportNotes",
    "exportConsent", "exportWebsite"
  ]) assert.ok(html.includes('id="' + field + '"'), lang + " missing RFQ field " + field);

  for (const phrase of ["45", "INR", "USD", "15"]) {
    assert.ok(html.includes(phrase), lang + " missing confirmed commercial term " + phrase);
  }
  assert.ok(html.includes("info@souviks.co.in"), lang + " export contact inbox missing");
  assert.ok(html.includes("global-sourcing.css"), lang + " shared base styling missing");
  assert.ok(html.includes("exports.css"), lang + " export styling missing");
  assert.ok(html.includes("/assets/js/bundles/exports.js"), lang + " export form runtime missing");
  assert.ok(!html.includes("global-sourcing-catalogue.css") && !html.includes("exports-catalogue.css"), lang + " must not load an inbound sourcing catalogue stylesheet");
  assert.ok(!html.includes("id=\"sourceProduct\""), lang + " must not reuse inbound import enquiry form");
  assert.ok(!html.includes("id=\"rfq-name\""), lang + " must not reuse domestic RFQ form");
}

const formRuntime = read("assets/js/bundles/exports.js");
const attribution = read("assets/js/attribution.js");
const originalImportPage = read("en/global-sourcing.html");
const nav = read("scripts/catalogue/navigation.py");
const critical = read("scripts/audit/critical_build.py");
const refactor = read("scripts/js/refactor.py");
const sitemap = read("sitemaps/pages.xml");
const finalMatrix = read("scripts/regression/final-matrix.cjs");
const exportCss = read("assets/css/bundles/exports.css");
const leadDetailsMigration = read("supabase/migrations/20261225172118_export_rfq_unbounded_details.sql");

assert.ok(formRuntime.includes('const leadId = "RFQ-" + Date.now()'), "export RFQ must generate a reference accepted by attribution");
assert.ok(formRuntime.includes('part_condition: value("exportCondition")'), "export RFQ must persist the buyer's requested parts condition");
assert.ok(formRuntime.includes('partConditionLabels[fields.part_condition]'), "export RFQ must map the selected condition to a readable label");
assert.ok(formRuntime.includes('"Requested parts condition: " + (partConditionLabels[fields.part_condition] || "Not specified — please advise")'), "export RFQ must include condition in the CRM requirement, email and WhatsApp recovery");

assert.ok(formRuntime.includes('window.emailjs.send("service_trsy6ll", "template_gpvlrc8", submission.payload)'), "export RFQ must send through the existing Souviks EmailJS service/template");
assert.ok(formRuntime.includes("message: notificationMessage") && formRuntime.includes("rfq_items: \"Full parts list and notes are stored in CRM under reference \"") && formRuntime.includes("location: [fields.destination_city, fields.destination_country"), "EmailJS export payload must send a compact CRM-reference notification using the existing guest RFQ template fields");
assert.ok(formRuntime.includes("const recordLead = window.SouviksAttribution?.recordLead") && formRuntime.includes('await recordLead(submission.leadId, "rfq_guest"'), "export RFQ must persist under the supported guest RFQ lead type before sending email");
assert.ok(formRuntime.includes("export_rfq"), "export RFQ conversion event missing");
assert.ok(formRuntime.includes("form.reportValidity()") && formRuntime.includes("exportWebsite"), "form validation and honeypot are required");
assert.ok(formRuntime.includes("fields.destination_country") && formRuntime.includes("fields.preferred_incoterm"), "destination and commercial terms must be included in the RFQ email");
assert.ok(!formRuntime.includes("requirement.length >") && !formRuntime.includes("3800"), "export RFQ must not block long parts lists or notes using a fixed summary cap");
assert.ok(formRuntime.includes('parts_list: cleanText(value("exportParts"))') && formRuntime.includes('notes: cleanText(value("exportNotes"))'), "export RFQ parts and notes must pass through without fixed client-side truncation");
assert.ok(formRuntime.includes("const updateRequirementCounter") && formRuntime.includes("new Intl.NumberFormat(locale).format(total)"), "export RFQ must update a localized live character count as the buyer types");
assert.ok(formRuntime.includes("lead_details: submission.requirement"), "the complete RFQ requirement must be persisted to the CRM lead record");
assert.ok(attribution.includes("const fullPlain=value=>") && attribution.includes("fullPlain(sourceDetails.lead_details)"), "lead attribution must preserve the complete export lead detail text");
assert.match(leadDetailsMigration, /lead_details = NULLIF\(pg_catalog\.btrim\(coalesce\(p_details ->> 'lead_details', ''\)\), ''\)/, "latest export lead migration must store full lead_details text");
assert.doesNotMatch(leadDetailsMigration, /lead_details\s*=\s*NULLIF\(pg_catalog\.left/i, "latest export lead migration must not truncate lead_details");
assert.ok(formRuntime.includes("Full parts list and additional notes are stored in the sales CRM under this reference."), "email notification must direct staff to the complete CRM lead record rather than duplicating long text");
const leadRecordOffset = formRuntime.indexOf('await recordLead(submission.leadId, "rfq_guest"');
const emailSendOffset = formRuntime.indexOf('await window.emailjs.send("service_trsy6ll", "template_gpvlrc8", submission.payload)');
const analyticsTrackOffset = formRuntime.indexOf('window.souviksAnalytics?.trackLead?.("export_rfq")');
assert.ok(leadRecordOffset >= 0 && analyticsTrackOffset > leadRecordOffset && emailSendOffset > analyticsTrackOffset, "lead persistence and the export conversion event must precede the EmailJS notification");
assert.ok(formRuntime.includes("submission.analyticsTracked = true"), "email retries must not record the same export lead conversion twice");
assert.ok(formRuntime.includes('recorded?.recorded !== true && recorded?.duplicate !== true'), "a failed/limited lead preflight must block notification sending");
assert.ok(finalMatrix.includes("window.__exportCallOrder.push('lead')") && finalMatrix.includes("window.__exportCallOrder.push('email')"), "browser regression must verify the lead-before-email order");
assert.ok(formRuntime.includes('new Intl.DisplayNames([locale, "en"], { type: "region" })'), "export RFQ must derive localized country suggestions from browser locale data");
const countryCodeLine = formRuntime.split(String.fromCharCode(10)).find(line => line.trim().startsWith("const countryCodes = "));
assert.ok(countryCodeLine, "ISO 3166-1 country code list must exist");
const countryCodeJson = countryCodeLine.slice(countryCodeLine.indexOf("[")).trim();
const countryCodes = JSON.parse(countryCodeJson.endsWith(";") ? countryCodeJson.slice(0, -1) : countryCodeJson);
assert.equal(countryCodes.length, 249, "ISO 3166-1 country suggestion list must cover 249 entries");
assert.equal(new Set(countryCodes).size, 249, "ISO 3166-1 country codes must be unique");
for (const code of incotermCodes) {
  assert.ok(formRuntime.includes(code + ': "' + code + " — "), "RFQ email and WhatsApp recovery must include the readable " + code + " Incoterm label");
}
assert.ok(formRuntime.includes('advise: "Please advise based on the shipment"'), "RFQ email must retain the advice option");

assert.ok(attribution.includes('"rfq_guest"'), "lead attribution must support the guest RFQ type");
assert.ok(attribution.includes('^(ENQ|RFQ)-[0-9]{10,20}$'), "RFQ reference format must match attribution validation");

assert.ok(nav.includes('("link", "exports", "International Exports", "exports")'), "English exports navigation item missing");
assert.ok(nav.includes('("link", "exports", "अंतरराष्ट्रीय निर्यात", "exports")'), "Hindi exports navigation item missing");
assert.ok(nav.includes('("link", "exports", "আন্তর্জাতিক রপ্তানি", "exports")'), "Bengali exports navigation item missing");
assert.ok(nav.includes('"exports"'), "exports route must be a known navigation route");
assert.ok(critical.includes('"global-sourcing", "exports", "contact"'), "exports must be included in the static sitemap contract");
assert.ok(refactor.includes('"contact.js", "exports.js", "forgot-password.js"'), "exports page bundle must be registered in the JS refactor contract");
assert.ok(formRuntime.startsWith("/* Shared core is loaded by the HTML page before this bundle. */"), "exports runtime must declare shared-core dependency");
assert.ok(finalMatrix.includes('["International Exports", langPath(lang, "exports")]'), "final browser matrix must cover all localized export routes");
assert.ok(finalMatrix.includes("exports country suggestions and RFQ submission"), "final browser matrix must exercise the export RFQ flow");
assert.ok(finalMatrix.includes("rate-limited lead intake blocks email and exposes WhatsApp recovery"), "final browser matrix must verify the rate-limit recovery path");
assert.ok(finalMatrix.includes("state.attempts !== 0"), "rate-limited lead intake must block the EmailJS send");
assert.ok(formRuntime.includes("messages.recordingFailedDescription(submission.leadId)"), "lead-recording failure must expose a recoverable RFQ reference");
assert.ok(formRuntime.includes('successPanel.classList.add("is-error")') && formRuntime.includes('successPanel.classList.add("is-pending")'), "lead failure and notification-pending states must be visibly distinct");
assert.ok(exportCss.includes(".global-sourcing-success.is-error") && exportCss.includes(".global-sourcing-success.is-pending"), "export RFQ failure and pending states must not use success styling");
assert.ok(finalMatrix.includes('includes("is-error")') && finalMatrix.includes('includes("is-pending")'), "browser matrix must validate the two non-success RFQ states");
assert.ok(formRuntime.includes('"Phone / WhatsApp: " + payload.phone'), "WhatsApp fallback must carry buyer contact details");
assert.ok(formRuntime.includes('"Parts lines: " + partsLineCount') && formRuntime.includes('"Please email the complete parts list, notes and any drawings to info@souviks.co.in with this RFQ reference."'), "WhatsApp recovery must stay compact and direct the buyer to email the full requirement with its reference");
assert.ok(formRuntime.includes('"Parts preview: " + partsPreview') && formRuntime.includes(".slice(0, 2)"), "WhatsApp recovery must include a compact preview of the requested parts without limiting the CRM requirement");
assert.ok(finalMatrix.includes('emailCall.service !== "service_trsy6ll"'), "browser matrix must verify the RFQ EmailJS handoff");

for (const lang of langs) {
  assert.ok(sitemap.includes(base + "/" + lang + "/exports"), "sitemap must include " + lang + " exports URL");
}
assert.ok(rootHome.includes('href="/en/exports"'), "canonical root homepage must expose the International Exports route");
assert.ok(originalImportPage.includes("INTERNATIONAL PROCUREMENT"), "existing inbound global-sourcing page must remain intact");
assert.ok(originalImportPage.includes("eligible Indian businesses"), "inbound global-sourcing purpose must not be overwritten");

console.log("[Global export RFQ contract] PASS — multilingual global export pages, worldwide destination intake, commercial terms, EmailJS notification and lead attribution.");
