#!/usr/bin/env node
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "../..");
const siteCore = fs.readFileSync(path.join(ROOT, "assets/js/site-core.js"), "utf8");
const startMarker = '(()=>{"use strict";const GA_MEASUREMENT_ID=';
const start = siteCore.indexOf(startMarker);
const end = siteCore.indexOf("})(),(()=>", start);
assert.ok(start >= 0 && end > start, "shared GA4 runtime must exist as an isolated IIFE");

const analyticsRuntime = siteCore.slice(start, end + 4);
const pageUrl = new URL(
  "https://www.souviks.co.in/en/products?q=customer%40example.com&brand_id=bosch&name=Test+Customer&phone=0000000000&vehicle=Test+Truck&partNumber=AB-123&requirement=Test+request&utm_source=newsletter#results"
);
const referrer = "https://www.souviks.co.in/en/products?q=%2B919876543210&utm_medium=email";
const dispatched = [];
const documentListeners = {};
const windowListeners = {};
const historyCalls = [];
const sessionValues = new Map();
const scheduledTimeouts = [];
const windowStub = {
  dataLayer: [],
  location: pageUrl,
  history: {
    state: null,
    replaceState(state, title, url) {
      historyCalls.push(url);
      windowStub.location.href = new URL(url, pageUrl.origin).href;
    }
  },
  sessionStorage: {
    setItem(key, value) { sessionValues.set(key, String(value)); },
    getItem(key) { return sessionValues.has(key) ? sessionValues.get(key) : null; },
    removeItem(key) { sessionValues.delete(key); }
  },
  setTimeout(callback, delay) { scheduledTimeouts.push({ callback, delay }); },
  addEventListener(name, handler) {
    windowListeners[name] = handler;
  },
  dispatchEvent(event) {
    dispatched.push(event);
    return true;
  }
};
windowStub.location.assign = target => { windowStub.redirectedTo = target; };
const documentStub = {
  scripts: [],
  readyState: "loading",
  title: "Products | Souviks",
  referrer,
  head: { appendChild() {} },
  createElement() { return { async: false, src: "" }; },
  addEventListener(name, handler) {
    documentListeners[name] = handler;
  }
};
class TestCustomEvent {
  constructor(type, options = {}) {
    this.type = type;
    this.detail = options.detail;
  }
}
class TestElement {
  closest() { return null; }
}
class TestHTMLFormElement extends TestElement {
  constructor() {
    super();
    this.dataset = {};
    this.fieldValues = {
      "#pdpInquiryName": { value: "Test Customer" },
      "#pdpInquiryPhone": { value: "0000000000" },
      "#pdpInquiryVehicle": { value: "Test Truck" },
      "#pdpInquiryPartNumber": { value: "AB-123" },
      "#pdpInquiryRequirement": { value: "Test request" }
    };
  }
  matches(selector) { return selector === ".pdp-inquiry form"; }
  closest(selector) {
    if (selector !== ".pdp-hero") return null;
    return { querySelector: () => ({
      dataset: {
        id: "SVKS000188",
        part: "886720000003",
        name: "Assy. Water Pump",
        brand: "Tata Genuine Parts"
      },
      getAttribute: () => ""
    }) };
  }
  querySelector(selector) { return this.fieldValues[selector] || null; }
  appendChild() {}
}

vm.runInNewContext(analyticsRuntime, {
  window: windowStub,
  document: documentStub,
  URL,
  URLSearchParams,
  CustomEvent: TestCustomEvent,
  Element: TestElement,
  HTMLFormElement: TestHTMLFormElement,
  Date,
  Array,
  String,
  Number,
  encodeURIComponent
});

const searchText = "customer@example.com +91 9876543210";
windowStub.souviksAnalytics.trackSearch(searchText, 4, "product-catalogue");
windowStub.souviksAnalytics.trackEvent("catalogue_interaction", { interaction: "filter" });
windowStub.souviksAnalytics.trackLead("contact");

// Exercise the fixed analytics event shape used by the dedicated product-page handler.
windowStub.souviksAnalytics.trackEvent("request_part_start", { form_type: "request_part" });
assert.ok(historyCalls.length > 0, "legacy sensitive query parameters must be removed from the address bar");
assert.equal(historyCalls[0], "/en/products?brand_id=bosch&utm_source=newsletter#results");
const calls = windowStub.dataLayer.map(args => Array.from(args));
const pdpStartEvent = calls.find(args => args[0] === "event" && args[1] === "request_part_start");
assert.ok(pdpStartEvent, "PDP inquiry start must be recorded");
assert.equal(pdpStartEvent[2].form_type, "request_part");
const config = calls.find(args => args[0] === "config");
assert.ok(config, "GA4 config call must remain in place");
assert.equal(config[2].page_location, "https://www.souviks.co.in/en/products?utm_source=newsletter");
assert.equal(config[2].page_referrer, "https://www.souviks.co.in/en/products?utm_medium=email");

const searchEvent = calls.find(args => args[0] === "event" && args[1] === "search");
assert.ok(searchEvent, "search event must still be sent");
assert.equal(searchEvent[2].results_count, 4);
assert.equal(searchEvent[2].search_source, "product-catalogue");
assert.equal(searchEvent[2].search_query_present, true);
assert.ok(!Object.prototype.hasOwnProperty.call(searchEvent[2], "search_term"));

const genericEvent = calls.find(args => args[0] === "event" && args[1] === "catalogue_interaction");
const leadEvent = calls.find(args => args[0] === "event" && args[1] === "generate_lead");
assert.equal(genericEvent[2].page_location, config[2].page_location);
assert.equal(leadEvent[2].page_location, config[2].page_location);

const localSearchEvent = dispatched.find(event => event.type === "souviks:search");
assert.ok(localSearchEvent, "internal search event should remain available");
assert.equal(localSearchEvent.detail.resultCount, 4);
assert.equal(localSearchEvent.detail.source, "product-catalogue");
assert.equal(localSearchEvent.detail.hasQuery, true);
assert.ok(!Object.prototype.hasOwnProperty.call(localSearchEvent.detail, "query"));

const pdpMarkup = fs.readFileSync(path.join(ROOT, "en/products/lf0902800-lf9028.html"), "utf8");
const pdpBuilder = fs.readFileSync(path.join(ROOT, "scripts/catalogue/build.py"), "utf8");
const productPage = fs.readFileSync(path.join(ROOT, "assets/js/product/product-page.js"), "utf8");
const requestPartBundle = fs.readFileSync(path.join(ROOT, "assets/js/bundles/request-part.js"), "utf8");
assert.doesNotMatch(siteCore, /PDP_INQUIRY_HANDOFF_KEY|bindPdpInquiryHandoff/,
  "the shared site runtime must not register a duplicate PDP submit handler");
assert.match(productPage, /form\.addEventListener\("submit", event =>/);
assert.match(productPage, /event\.preventDefault\(\)/);
assert.match(productPage, /sessionStorage\.setItem\(HANDOFF_KEY, JSON\.stringify\(\{/);
assert.match(productPage, /product: productContext/);
assert.ok(productPage.includes('window.location.assign(`/${language}/request-part`)'));
assert.doesNotMatch(productPage, /URLSearchParams|location\.search|[?&](?:name|phone|vehicle|partnumber|requirement)=/i,
  "PDP enquiry must not put personal or product details in the URL");
assert.ok(
  productPage.indexOf("if (!fields.name || !fields.phone || !fields.requirement)") <
  productPage.indexOf("const productContext = {") &&
  productPage.indexOf("const productContext = {") <
  productPage.indexOf("sessionStorage.setItem(HANDOFF_KEY"),
  "PDP inquiry validates and captures product metadata before storing the session handoff"
);
assert.match(requestPartBundle, /sessionStorage\.removeItem\(PDP_INQUIRY_HANDOFF_KEY\)/);
assert.match(requestPartBundle, /pdpProduct = candidate\.product/);
assert.match(
  requestPartBundle,
  /let requestPartStarted = false;[\s\S]*if \(pdpHandoff\) requestPartStarted = true;/
);
assert.match(
  requestPartBundle,
  /const markRequestPartStarted = event => \{[\s\S]*?trackEvent\?\.\("request_part_start", \{\s*form_type: "request_part"\s*\}\);/
);
assert.match(
  requestPartBundle,
  /if \(!payload\.name \|\| !payload\.phone \|\| !payload\.requirement\) return;[\s\S]*?markRequestPartStarted\(\);/
);
const pdpAsideStart = pdpMarkup.indexOf('<aside class="pdp-inquiry">');
const pdpAsideEnd = pdpMarkup.indexOf("</aside>", pdpAsideStart);
assert.ok(pdpAsideStart >= 0 && pdpAsideEnd > pdpAsideStart, "server-rendered PDP inquiry form must exist");
const pdpFormMarkup = pdpMarkup.slice(pdpAsideStart, pdpAsideEnd);
for (const fieldId of [
  "pdpInquiryName",
  "pdpInquiryPhone",
  "pdpInquiryVehicle",
  "pdpInquiryPartNumber",
  "pdpInquiryRequirement"
]) {
  assert.ok(pdpFormMarkup.includes('id="' + fieldId + '"'), "PDP inquiry field must exist: " + fieldId);
}
assert.ok(
  pdpBuilder.includes("def strip_pdp_inquiry_field_names(source: str)") &&
  pdpBuilder.includes("r'\\s+name\\s*=") &&
  pdpBuilder.includes('method="post"') &&
  pdpBuilder.includes("html = strip_pdp_inquiry_field_names(html)"),
  "the canonical PDP builder must strip native form names and force POST before writing pages"
);

const transmitted = JSON.stringify({ calls, events: dispatched.map(event => ({ type: event.type, detail: event.detail })) });
assert.doesNotMatch(transmitted, /customer@example\.com|0000000000|Test Customer|Test Truck|Test request|%40|\?q=|brand_id=/i,
  "customer search text must not appear in any GA4 payload or analytics event detail");

console.log("[Analytics privacy contract] PASS — GA4 URLs use a safe campaign allowlist and PDP enquiries hand off without exposing form fields; prefilled Request-a-Part starts remain measurable.");
