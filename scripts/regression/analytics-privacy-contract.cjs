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

const pdpForm = new TestHTMLFormElement();
let pdpPrevented = false;
documentListeners.submit({
  target: pdpForm,
  preventDefault() { pdpPrevented = true; }
});
assert.equal(pdpPrevented, true, "PDP enquiry must not submit through the browser's GET behaviour");
assert.ok(historyCalls.length > 0, "legacy sensitive query parameters must be removed from the address bar");
assert.equal(historyCalls[0], "/en/products?brand_id=bosch&utm_source=newsletter#results");
assert.ok(windowStub.redirectedTo, "PDP enquiry must route to the existing Request a Part flow");
const handoffUrl = new URL(windowStub.redirectedTo, "https://www.souviks.co.in");
assert.equal(handoffUrl.pathname, "/en/request-part");
assert.equal(handoffUrl.searchParams.get("product_id"), "SVKS000188");
assert.equal(handoffUrl.searchParams.get("part_number"), "886720000003");
assert.doesNotMatch(windowStub.redirectedTo, /Test\+Customer|0000000000|Test\+Truck|Test\+request|AB-123/);
const handoff = JSON.parse(sessionValues.get("souviks:pdp-inquiry-handoff:v1"));
assert.equal(handoff.fields.name, "Test Customer");
assert.equal(handoff.fields.phone, "0000000000");
assert.equal(handoff.fields.vehicle, "Test Truck");
assert.equal(handoff.fields.partnumber, "AB-123");
assert.equal(handoff.fields.requirement, "Test request");
assert.equal(scheduledTimeouts.length, 1, "PDP handoff must schedule expiry");
assert.equal(scheduledTimeouts[0].delay, 10 * 60 * 1000);
scheduledTimeouts[0].callback();
assert.equal(sessionValues.has("souviks:pdp-inquiry-handoff:v1"), false, "abandoned handoff must expire");

const calls = windowStub.dataLayer.map(args => Array.from(args));
const pdpStartEvent = calls.find(args => args[0] === "event" && args[1] === "request_part_start");
assert.ok(pdpStartEvent, "PDP inquiry start must be recorded");
assert.equal(pdpStartEvent[2].form_type, "product_detail_inquiry");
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

const pdpModule = fs.readFileSync(path.join(ROOT, "assets/js/product/products.js"), "utf8");
const requestPartBundle = fs.readFileSync(path.join(ROOT, "assets/js/bundles/request-part.js"), "utf8");
assert.match(siteCore, /pdp-inquiry form/);
assert.match(siteCore, /event\.preventDefault\(\)/);
assert.match(siteCore, /sessionStorage\.setItem\(PDP_INQUIRY_HANDOFF_KEY/);
assert.match(siteCore, /stripNativeFieldNames/);
assert.match(siteCore, /control\.removeAttribute\("name"\)/);
assert.match(requestPartBundle, /sessionStorage\.removeItem\(PDP_INQUIRY_HANDOFF_KEY\)/);
assert.match(requestPartBundle, /let requestPartStarted = false;/);
assert.doesNotMatch(
  requestPartBundle,
  /if \(pdpHandoff\)\s*requestPartStarted\s*=\s*true;/,
  "a prefilled PDP handoff must not suppress a later request_part_start event"
);
assert.match(
  requestPartBundle,
  /const markRequestPartStarted = \(\) => \{[\s\S]*?trackEvent\?\.\("request_part_start", \{\s*form_type: "request_part"\s*\}\);/
);
assert.match(
  requestPartBundle,
  /if \(!payload\.name \|\| !payload\.phone \|\| !payload\.requirement\) return;[\s\S]*?markRequestPartStarted\(\);/
);
const pdpFormStart = pdpModule.indexOf('<form id="pdpInquiryForm"');
const pdpFormEnd = pdpModule.indexOf("</form>", pdpFormStart);
assert.ok(pdpFormStart >= 0 && pdpFormEnd > pdpFormStart, "dynamic PDP form must exist");
const pdpFormMarkup = pdpModule.slice(pdpFormStart, pdpFormEnd);
assert.match(pdpFormMarkup, /id="pdpInquiryName"/);
assert.match(pdpFormMarkup, /id="pdpInquiryPhone"/);
assert.doesNotMatch(pdpFormMarkup, /\\bname\\s*=/i, "dynamic PDP fields must not be natively serializable");

const transmitted = JSON.stringify({ calls, events: dispatched.map(event => ({ type: event.type, detail: event.detail })) });
assert.doesNotMatch(transmitted, /customer@example\.com|0000000000|Test Customer|Test Truck|Test request|%40|\?q=|brand_id=/i,
  "customer search text must not appear in any GA4 payload or analytics event detail");

console.log("[Analytics privacy contract] PASS — GA4 URLs use a safe campaign allowlist and PDP enquiries hand off without exposing form fields; prefilled Request-a-Part starts remain measurable.");
