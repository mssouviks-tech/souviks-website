#!/usr/bin/env node
"use strict";

/**
 * Export RFQ accessibility contract.
 * Static semantic checks complement the Playwright/axe browser audit in final-matrix.cjs.
 * They do not replace manual assistive-technology testing.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const langs = ["en", "hi", "bn"];

const responseGuidance = {
  en: {
    question: "When will I receive an acknowledgement or quotation?",
    answer: "Souvik monitors export quotation enquiries. We acknowledge each new enquiry within 2 hours."
  },
  hi: {
    question: "पूछताछ की स्वीकृति या कोटेशन कब मिलेगा?",
    answer: "Souvik निर्यात कोटेशन संबंधी पूछताछ की निगरानी करते हैं। प्रत्येक नई पूछताछ की प्रारंभिक स्वीकृति 2 घंटे के भीतर दी जाएगी।"
  },
  bn: {
    question: "অনুসন্ধানের স্বীকৃতি বা কোটেশন কখন পাব?",
    answer: "Souvik রপ্তানি কোটেশন সংক্রান্ত অনুসন্ধানগুলি পর্যবেক্ষণ করেন। প্রতিটি নতুন অনুসন্ধানের প্রাথমিক স্বীকৃতি ২ ঘণ্টার মধ্যে দেওয়া হবে।"
  }
};

function attr(tag, name) {
  const match = tag.match(new RegExp("\\b" + name + "\\s*=\\s*([\"'])(.*?)\\1", "i"));
  return match ? match[2] : null;
}

function contrastRatio(foreground, background) {
  const channel = value => {
    const normalized = value / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  };
  const luminance = hex => {
    const value = hex.replace("#", "");
    const red = channel(parseInt(value.slice(0, 2), 16));
    const green = channel(parseInt(value.slice(2, 4), 16));
    const blue = channel(parseInt(value.slice(4, 6), 16));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

for (const lang of langs) {
  const html = read(lang + "/exports.html");
  const css = read("assets/css/bundles/exports.css");
  const js = read("assets/js/bundles/exports.js");
  const formTag = html.match(/<form\b[^>]*\bid="globalExportForm"[^>]*>/i)?.[0];
  assert.ok(formTag, lang + ": export RFQ form is missing");
  const formLabel = attr(formTag, "aria-labelledby");
  assert.equal(formLabel, "exportFormTitle", lang + ": RFQ form must have an accessible name");
  assert.ok(html.includes('<h3 id="exportFormTitle">'), lang + ": RFQ form title target is missing");

  const formStart = html.indexOf(formTag);
  const formEnd = html.indexOf("</form>", formStart);
  assert.ok(formEnd > formStart, lang + ": RFQ form must close");
  const form = html.slice(formStart, formEnd + 7);
  const controls = [...form.matchAll(/<(input|select|textarea)\b[^>]*>/gi)].map(match => match[0]);
  assert.ok(controls.length >= 18, lang + ": expected the complete set of RFQ controls");

  for (const tag of controls) {
    const id = attr(tag, "id");
    const type = attr(tag, "type") || tag.match(/^<(\w+)/)?.[1] || "control";
    assert.ok(id, lang + ": " + type + " form control must have an id");
    const labelPattern = new RegExp("<label\\b[^>]*\\bfor=[\"']" + id + "[\"'][^>]*>", "i");
    assert.ok(labelPattern.test(form), lang + ": " + id + " must have a programmatic label");
    const describedBy = attr(tag, "aria-describedby");
    if (describedBy) {
      for (const reference of describedBy.split(/\s+/)) {
        assert.ok(html.includes('id="' + reference + '"'), lang + ": " + id + " references missing help text " + reference);
      }
    }
  }

  for (const [id, reference] of [
    ["exportCountry", "exportCountryHelp"],
    ["exportIncoterm", "exportIncotermHelp"],
    ["exportParts", "exportPartsHelp"],
    ["exportNotes", "exportNotesHelp"]
  ]) {
    const tag = controls.find(item => attr(item, "id") === id);
    assert.ok(tag, lang + ": " + id + " control is missing");
    assert.ok((attr(tag, "aria-describedby") || "").split(/\s+/).includes(reference),
      lang + ": " + id + " must reference " + reference);
  }

  const counter = html.match(/<small\b[^>]*\bid="exportRequirementCount"[^>]*>/i)?.[0] || "";
  const announcement = html.match(/<span\b[^>]*\bid="exportRequirementAnnouncement"[^>]*>/i)?.[0] || "";
  assert.ok(counter && attr(counter, "aria-live") === "off",
    lang + ": visible character counter must not announce on every keystroke");
  assert.ok(announcement && attr(announcement, "role") === "status" &&
    attr(announcement, "aria-live") === "polite" && attr(announcement, "aria-atomic") === "true",
    lang + ": debounced screen-reader count announcement region is missing");
  assert.ok(css.includes(".export-sr-only{") && /clip:rect\(0,0,0,0\)/.test(css),
    "export screen-reader-only announcement must remain visually hidden");
  assert.ok(js.includes("requirementAnnouncementTimer") && js.includes("}, 900);"),
    "screen-reader count announcements must be debounced while the visible count stays current");

  const statusTag = html.match(/<div\b[^>]*\bid="exportFormStatus"[^>]*>/i)?.[0] || "";
  assert.equal(attr(statusTag, "role"), "status", lang + ": form status must be a status region");
  assert.equal(attr(statusTag, "aria-live"), "polite", lang + ": form status must announce updates politely");
  assert.equal(attr(statusTag, "aria-atomic"), "true", lang + ": form status must announce complete messages");

  const successTag = html.match(/<div\b[^>]*\bid="exportSuccess"[^>]*>/i)?.[0] || "";
  assert.equal(attr(successTag, "tabindex"), "-1", lang + ": RFQ outcome panel must be programmatically focusable");
  assert.ok(js.includes("successPanel?.focus?.({ preventScroll: true })"),
    "success, pending and error outcomes must move focus to the announced result panel");
  assert.ok(js.includes('form.setAttribute("aria-busy", "true")') &&
    js.includes('form.removeAttribute("aria-busy")'),
    "form submission must expose and clear its busy state");

  const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] || "";
  const h1s = [...main.matchAll(/<h1\b/gi)];
  assert.equal(h1s.length, 1, lang + ": export main content must contain exactly one h1");
  assert.ok(/<h1\b/.test(main) && /<h2\b/.test(main) && /<h3\b/.test(main),
    lang + ": export page heading hierarchy is incomplete");
  assert.ok(!/\btabindex=["'](?:[1-9]\d*)["']/i.test(main),
    lang + ": positive tabindex values are not permitted in the export content");
  const images = [...main.matchAll(/<img\b[^>]*>/gi)].map(match => match[0]);
  for (const image of images) {
    assert.notEqual(attr(image, "alt"), null, lang + ": main-content images must declare alt text (empty is allowed for decorative images)");
  }

  assert.ok(html.includes("<summary>" + responseGuidance[lang].question + "</summary>"),
    lang + ": response-time FAQ question is missing");
  assert.ok(html.includes(responseGuidance[lang].answer),
    lang + ": two-hour acknowledgement commitment or item-dependent quotation timing is missing");
}

const css = read("assets/css/bundles/exports.css");
assert.ok(/outline:\s*3px solid var\(--color-primary/i.test(css) && /outline-offset:\s*2px/.test(css),
  "RFQ controls must have a strong visible keyboard focus indicator");
assert.ok(/border-color:#6b7280/i.test(css) && /::placeholder[^}]*color:#6b7280/i.test(css),
  "RFQ control boundaries and placeholder text must not rely on low-contrast defaults");
assert.ok(/global-sourcing-success\.is-pending\s+\.global-sourcing-success-kicker\{color:#92400e\}/i.test(css),
  "pending-state text must use an accessible dark amber, not the low-contrast warning tint");
assert.ok(css.includes(".export-consent input[type=\\"checkbox\\"]") &&
  /export-consent input\[type="checkbox"\][^}]*width:18px!important[^}]*min-height:18px!important/i.test(css),
  "privacy checkbox must be compact and must not inherit full-width text-input dimensions");
assert.ok(css.includes(".export-consent label span") && css.includes(".export-incoterm-group"),
  "privacy consent and Incoterms guidance must have dedicated responsive layout rules");
assert.ok(contrastRatio("#D62828", "#FFFFFF") >= 3,
  "primary focus indicator must meet the 3:1 non-text contrast minimum");
assert.ok(contrastRatio("#92400E", "#FFFFFF") >= 4.5,
  "pending-state text must meet the 4.5:1 normal-text contrast minimum");

const securityMigration = read("supabase/migrations/20261019140604_channel_attribution_funnel.sql");
const staffMigration = read("supabase/migrations/20261019154356_sales_lead_staff_workflow.sql");
assert.ok(/ALTER TABLE public\.sales_leads ENABLE ROW LEVEL SECURITY/i.test(securityMigration),
  "sales leads must have row-level security enabled");
assert.ok(/REVOKE ALL ON TABLE public\.sales_leads FROM PUBLIC, anon, authenticated/i.test(securityMigration),
  "direct sales-lead table access must remain revoked from public and authenticated roles");
assert.ok(/role', ''\) IN \('admin', 'sales', 'owner'\)/.test(staffMigration),
  "staff lead access must be guarded by trusted admin/sales/owner app_metadata claims");
assert.ok(/IF NOT internal_analytics\.is_sales_staff\(\) THEN[\s\S]*?Sales staff access required/i.test(staffMigration),
  "staff lead-list RPC must reject callers without an authorised staff role");

console.log("Export accessibility contract passed: labelled controls, help-text associations, debounced live announcements, response states, focus visibility, contrast, heading structure and staff-only lead access.");
