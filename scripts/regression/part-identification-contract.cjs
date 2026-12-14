#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "../..");
const read = relative => fs.readFileSync(path.join(ROOT, relative), "utf8");
const listingSource = read("assets/js/products/products-page.js");
const engineSource = read("assets/js/products/search-engine.js");

const homepageSearchSource = read("assets/js/bundles/index.js");
const cataloguePageHtml = read("en/products.html");
const productDetailHtml = read(
  "en/products/885425092829-set-of-3-cp-pr-crb-190-dia.html"
);

// Search matches must lead to the canonical entity route for their type.
for (const [type, route] of [
  ["product", "`/${LANG}/products/${item.slug}`"],
  ["brand", "`/${LANG}/brands/${item.slug}`"],
  ["category", "`/${LANG}/categories/${item.slug}`"],
  ["vehicle", "`/${LANG}/vehicles/${item.slug}`"]
]) {
  assert.ok(
    homepageSearchSource.includes(`case"${type}":return${route}`),
    type + " search matches must link to their corresponding detail page"
  );
}
assert.ok(
  homepageSearchSource.includes('href="${getSearchUrl(item)}"') &&
    homepageSearchSource.includes('class="search-result"'),
  "homepage search matches must render as actionable links to the typed result route"
);

// The catalogue's empty-result state must offer an identification path,
// without copying the user's raw search text into a URL.
const noResultsStart = cataloguePageHtml.indexOf('id="noResults"');
const noResultsEnd = cataloguePageHtml.indexOf("<!-- CALL TO ACTION -->", noResultsStart);
assert.ok(noResultsStart >= 0 && noResultsEnd > noResultsStart,
  "product listing must contain its static no-results recovery panel");
const noResultsHtml = cataloguePageHtml.slice(noResultsStart, noResultsEnd);
assert.ok(noResultsHtml.includes('href="/en/request-part"'),
  "zero-result catalogue searches must offer Request a Part");
assert.ok(noResultsHtml.includes('id="resetNoResultsFilters"'),
  "zero-result catalogue searches must retain the filter-reset action");
assert.ok(noResultsHtml.includes("data-empty-state-message"),
  "zero-result catalogue searches must provide an accessible explanation");

// A product match must continue into the PDP's fitment and enquiry paths.
assert.ok(productDetailHtml.includes('id="vehicles-section"'),
  "product detail must expose the compatible-vehicle section");
assert.ok(productDetailHtml.includes('data-vehicle-name="Tata Ace"') &&
  productDetailHtml.includes('data-vehicle-name="Tata Magic"'),
  "product detail must present only the recorded vehicle applications");
assert.ok(productDetailHtml.includes('class="pdp-inquiry"') &&
  productDetailHtml.includes("Request Quote"),
  "product detail must expose the Request Quote enquiry path");
assert.ok(productDetailHtml.includes('href="/en/request-part"'),
  "product detail must retain a direct Request a Part fallback");

// Customer input must not be copied to search or recovery URLs.
assert.ok(!noResultsHtml.includes("search_query") && !noResultsHtml.includes("?q="),
  "no-results recovery must not propagate the raw search query into a URL");

const searchFieldsMatch = listingSource.match(/const SEARCH_FIELDS = \[([\s\S]*?)\];/);
assert.ok(searchFieldsMatch, "catalogue listing must declare its searchable product fields");
const searchFields = [...searchFieldsMatch[1].matchAll(/"([^"]+)"/g)].map(match => match[1]);

for (const field of [
  "product_name",
  "part_number",
  "manufacturer_part_number",
  "alternate_part_numbers",
  "oem_numbers",
  "cross_references",
  "applications",
  "vehicles"
]) {
  assert.ok(searchFields.includes(field), "catalogue search must include " + field);
}

assert.match(
  listingSource,
  /if \(\/\^\[a-z0-9\]\{16,\}\$\/i\.test\(needle\)\)/,
  "long alphanumeric references must use strict matching instead of prose typo tolerance"
);

const windowStub = {};
vm.runInNewContext(engineSource, { window: windowStub }, {
  filename: "assets/js/products/search-engine.js",
  timeout: 1000
});
const engine = windowStub.SouviksSearchEngine;
assert.ok(engine, "search engine must expose its public API");

const products = [
  {
    id: "SVKS-EXACT-MPN",
    product_name: "DDU Repair Kit",
    part_number: "300003086",
    manufacturer_part_number: "885444202516",
    brand_name: "WABCO",
    category_name: "Air System",
    cross_references: []
  },
  {
    id: "SVKS-ALT-REF",
    product_name: "Tata Ace clutch set",
    part_number: "885425092829",
    alternate_part_numbers: ["885425092829"],
    brand_name: "Tata Genuine Parts",
    vehicles: ["Tata Ace Mega", "Tata Magic"]
  },
  {
    id: "SVKS-OEM-REF",
    product_name: "Filter cartridge",
    part_number: "LOCAL-001",
    oem_numbers: ["278618999994"],
    brand_name: "Fleetguard"
  },
  {
    id: "SVKS-CROSS-REF",
    product_name: "Bearing assembly",
    part_number: "BEARING-100",
    cross_references: ["554629100109"],
    brand_name: "Example"
  },
  {
    id: "SVKS-UNRELATED",
    product_name: "Brake lining set",
    part_number: "BL-00001",
    brand_name: "Example"
  }
];

const resultIds = query => engine.filterProducts(products, query).map(product => product.id);

assert.equal(resultIds("300003086")[0], "SVKS-EXACT-MPN");
assert.equal(resultIds("8854-4420-2516")[0], "SVKS-EXACT-MPN",
  "punctuation-tolerant manufacturer reference lookup must work");
assert.equal(resultIds("885425092829")[0], "SVKS-ALT-REF",
  "alternate manufacturer references must be searchable");
assert.equal(resultIds("278618999994")[0], "SVKS-OEM-REF",
  "OEM references must be searchable");
assert.equal(resultIds("554629100109")[0], "SVKS-CROSS-REF",
  "cross-references must be searchable");
assert.equal(resultIds("9999999999999999").length, 0,
  "long unmatched reference strings must not fuzzy-match unrelated items");
assert.equal(engine.normalise("৮৮৫৪২৫০৯২৮২৯"), "885425092829",
  "Bengali numerals must normalize to the ASCII part-reference form");
assert.equal(engine.normalise("८८५४२५०९२८२९"), "885425092829",
  "Hindi numerals must normalize to the ASCII part-reference form");

console.log("[Part identification contract] PASS — part number, manufacturer reference, alternate/OEM/cross-reference lookup, punctuation, strict long-ID matching and Indic numeral normalization.");
