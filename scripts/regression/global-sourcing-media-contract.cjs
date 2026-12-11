#!/usr/bin/env node
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");

const read = path => readFileSync(path, "utf8");
const edge = read("supabase/functions/global-sourcing-media/index.ts");
const migration = read("supabase/migrations/20261209112541_global_sourcing_media_bucket.sql");
const documentMigration = read("supabase/migrations/20261209125422_global_sourcing_document_mime_types.sql");
const client = read("assets/js/bundles/global-sourcing.js");
const css = read("assets/css/bundles/global-sourcing.css");
const headers = read("_headers");
const config = read("supabase/config.toml");
const workflow = read(".github/workflows/catalogue-pr-release-gate.yml");
const catalogueClient = read("assets/js/bundles/global-sourcing-catalogue.js");
const catalogueCss = read("assets/css/bundles/global-sourcing-catalogue.css");

for (const language of ["en", "hi", "bn"]) {
  const html = read(language + "/global-sourcing.html");
  assert.match(html, /id="sourceMediaFiles"/, language + " media file input missing");
  assert.match(html, /multiple aria-describedby="sourceMediaHelp"/, language + " multiple upload control missing");
  assert.match(html, /id="sourceMediaPreview"/, language + " media preview area missing");
  assert.match(html, /id="sourceMediaProgress"/, language + " upload progress missing");

  assert.ok(html.includes("application/pdf"), language + " PDF attachment missing");
  assert.ok(html.includes("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"), language + " XLSX attachment missing");
  assert.match(html, /id="sourceVehicleMake"/, language + " structured vehicle make missing");
  assert.match(html, /id="sourceVehicleChassis"/, language + " optional VIN field missing");
  assert.match(html, /id="globalSourcingSuccess"/, language + " submission confirmation missing");
  assert.match(html, /global-sourcing-capability-grid/, language + " capability cards missing");
  assert.match(html, /global-sourcing-cost-grid/, language + " landed-cost section missing");
  assert.match(html, /global-sourcing-assurance-grid/, language + " sourcing assurance section missing");
  assert.match(html, /id="reference-range"/, language + " curated sourcing reference range missing");
  assert.match(html, /data-sourcing-browser/, language + " interactive sourcing browser missing");
  assert.match(html, /data-family-list/, language + " product-family selector missing");
  assert.match(html, /data-product-list/, language + " middle product list missing");
  assert.match(html, /data-product-detail/, language + " in-page product detail panel missing");
  assert.match(html, /data-product-search/, language + " product search control missing");

  // The compressor tariff is an explicitly provisional candidate, not a final HSN declaration.
  assert.match(html, /84148019\*/, language + " provisional compressor tariff candidate missing");
  assert.doesNotMatch(html, /8414100090/, language + " superseded vacuum-pump tariff code remains");
  assert.doesNotMatch(html, /To be confirmed before import|आयात से पहले पुष्टि की जाएगी|আমদানির আগে নিশ্চিত করা হবে/, language + " stale provisional tariff copy remains");
  assert.match(html, /src="\/assets\/logo\/souviks-logo\.webp/, language + " approved Souviks logo missing");
  assert.match(html, /src="\/assets\/logo\/souviks-logo-white\.webp/, language + " approved Souviks logo missing from mobile/footer");
  assert.match(html, /cummins-double-cylinder-air-compressor-milestone\.webp/, language + " first-import milestone image missing");

  assert.match(html, /global-sourcing-catalogue\.css\?v=[a-f0-9]{12}/, language + " fingerprinted interactive catalogue stylesheet missing");
  const formScriptPosition = html.indexOf('src="/assets/js/bundles/global-sourcing.js');
  const catalogueScriptPosition = html.indexOf('src="/assets/js/bundles/global-sourcing-catalogue.js');
  assert.ok(formScriptPosition >= 0 && catalogueScriptPosition > formScriptPosition, language + " catalogue browser must load after the enquiry/upload client");

  assert.match(html, /tus-js-client@4\.3\.1\/dist\/tus\.min\.js/, language + " pinned TUS browser client missing");
  assert.ok(
    html.indexOf("tus-js-client@4.3.1") < html.indexOf("global-sourcing.js"),
    language + " TUS client must load before the sourcing form script",
  );
}

assert.match(migration, /'global-sourcing-media'/);
assert.match(migration, /public,\s*file_size_limit,\s*allowed_mime_types/);
assert.match(migration, /false,\s*20971520/);
assert.match(migration, /'image\/heic'/);
assert.match(migration, /'video\/mp4'/);

assert.ok(documentMigration.includes("'application/pdf'"));
assert.ok(documentMigration.includes("'text/csv'"));
assert.ok(documentMigration.includes("'application/vnd.ms-excel'"));
assert.ok(documentMigration.includes("'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"));
assert.ok(documentMigration.includes("public = false"));
assert.ok(documentMigration.includes("file_size_limit = 20971520"));
assert.match(css, /global-sourcing-icon-svg/);
assert.match(client, /global-sourcing-media-document/);

assert.match(edge, /function allowedOrigin/);
assert.match(edge, /global-sourcing-media\|ip\|/);
assert.match(edge, /MAX_FILES = 5/);
assert.match(edge, /MAX_FILE_BYTES = 20 \* 1024 \* 1024/);
assert.match(edge, /MAX_TOTAL_BYTES = 50 \* 1024 \* 1024/);
assert.match(edge, /object\/upload\/sign/);
assert.match(edge, /object\/sign/);
assert.match(edge, /expiresIn: DOWNLOAD_TTL_SECONDS/);
assert.match(edge, /delete_uploads/);
assert.doesNotMatch(edge, /public:\s*true/);

assert.match(client, /create_upload/);
assert.match(client, /create_download_links/);
assert.match(client, /delete_uploads/);
assert.match(client, /x-signature/);
assert.match(client, /SUPABASE_STORAGE_URL/);
assert.match(client, /\/storage\/v1\/upload\/resumable/);
assert.match(client, /new window\.tus\.Upload/);
assert.match(client, /MAX_FILES = 5/);
assert.match(client, /MAX_FILE_BYTES = 20 \* 1024 \* 1024/);
assert.match(client, /MAX_TOTAL_BYTES = 50 \* 1024 \* 1024/);
assert.match(client, /PRIVATE DOWNLOAD LINKS/);
assert.match(css, /global-sourcing-media-preview/);

assert.match(headers, /media-src 'self' blob:/);
assert.match(headers, /https:\/\/kjxrfmujzdxatpgegqcs\.storage\.supabase\.co/);
assert.match(config, /\[functions\.global-sourcing-media\][\s\S]*?verify_jwt = false/);
assert.match(workflow, /supabase\/functions\/global-sourcing-media\/index\.ts/);
assert.match(workflow, /scripts\/regression\/global-sourcing-media-contract\.cjs/);


assert.ok(edge.includes('"application/pdf": ["pdf"]'));
assert.ok(edge.includes('"text/csv": ["csv"]'));
assert.ok(edge.includes('"application/vnd.ms-excel": ["xls", "csv"]'));
assert.ok(edge.includes('"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["xlsx"]'));
assert.ok(client.includes('pdf: "application/pdf"'));
assert.ok(client.includes('csv: "text/csv"'));
assert.ok(client.includes('xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"'));
assert.match(client, /globalSourcingSuccess/);
assert.match(client, /sourceVehicleMake/);

// Keep the contract aligned with the current three-panel product-family browser.
// The old nine-card reference grid was replaced; product data and image mappings now live in this client.
assert.match(catalogueClient, /const families = \[/);
assert.match(catalogueClient, /const products = \[/);
assert.match(catalogueClient, /\[data-sourcing-browser\]/);
assert.match(catalogueClient, /\[data-family-list\]/);
assert.match(catalogueClient, /\[data-product-list\]/);
assert.match(catalogueClient, /\[data-product-search\]/);
assert.match(catalogueClient, /\[data-product-detail\]/);
assert.match(catalogueClient, /function addToEnquiry\(/);
assert.match(catalogueClient, /function requestUnlistedPart\(/);
assert.match(catalogueClient, /productField\.value = existing \? existing \+ "\\n" \+ line : line/);
assert.match(catalogueClient, /image: "\/assets\/images\/global-sourcing\/products\//);
assert.match(catalogueCss, /\.global-sourcing-browser/);
assert.match(catalogueCss, /\.global-sourcing-catalogue__family/);
assert.match(catalogueCss, /\.global-sourcing-catalogue__product/);


// Execute the catalogue client against a minimal DOM. This catches runtime failures
// that static selector/content assertions cannot detect (for example, an undeclared
// identifier stopping the first render and leaving all three panels empty).
function createMockElement() {
  return {
    children: [],
    style: {},
    attributes: {},
    listeners: {},
    value: "",
    textContent: "",
    setAttribute(name, value) { this.attributes[name] = String(value); },
    addEventListener(name, callback) { this.listeners[name] = callback; },
    appendChild(child) { this.children.push(child); return child; },
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = [...children]; },
  };
}

for (const language of ["en", "bn", "hi"]) {
  const familyList = createMockElement();
  const familyTitle = createMockElement();
  const familyCount = createMockElement();
  const familyDescription = createMockElement();
  const productList = createMockElement();
  const productSearch = createMockElement();
  const detailPanel = createMockElement();
  const familyLabel = createMockElement();
  const searchLabel = createMockElement();

  const nodes = new Map([
    ["[data-family-list]", familyList],
    ["[data-active-family-title]", familyTitle],
    ["[data-active-family-count]", familyCount],
    ["[data-active-family-description]", familyDescription],
    ["[data-product-list]", productList],
    ["[data-product-search]", productSearch],
    ["[data-product-detail]", detailPanel],
    ["[data-catalogue-family-label]", familyLabel],
    ["[data-catalogue-search-label]", searchLabel],
  ]);
  const root = { querySelector: selector => nodes.get(selector) || null };
  const runtimeDocument = {
    documentElement: { lang: language },
    querySelector: selector => selector === "[data-sourcing-browser]" ? root : null,
    querySelectorAll: () => [],
    createElement: () => createMockElement(),
    createTextNode: value => ({ nodeType: 3, textContent: String(value) }),
    getElementById: () => null,
  };
  const runtimeWindow = { matchMedia: () => ({ matches: false }) };

  vm.runInNewContext(catalogueClient, {
    document: runtimeDocument,
    window: runtimeWindow,
    console,
  }, { timeout: 1000 });

  assert.equal(familyList.children.length, 8, language + " product-family buttons did not render");
  assert.ok(productList.children.length > 0, language + " product records did not render");
  assert.equal(detailPanel.children.length, 1, language + " initial product detail did not render");
  assert.ok(familyTitle.textContent, language + " active family title is empty");
  assert.ok(familyCount.textContent, language + " active family count is empty");
}

console.log("Global Sourcing contract passed: multilingual browser, OEM enquiry-prefill, private document/media uploads, fitment and confirmation.");
