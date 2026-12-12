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

const searchFieldsMatch = listingSource.match(/const SEARCH_FIELDS = \[([\s\S]*?)\];/);
assert.ok(searchFieldsMatch, "catalogue listing must declare its searchable product fields");
const searchFields = [...searchFieldsMatch[1].matchAll(/"([^"]+)"/g)].map(match => match[1]);

for (const field of [
  "product_name",
  "part_number",
  "manufacturer_part_number",
  "manufacturer_part_numbers",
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
    manufacturer_part_numbers: ["885444202516"],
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
