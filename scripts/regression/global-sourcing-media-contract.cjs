#!/usr/bin/env node
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");

const read = path => readFileSync(path, "utf8");
const edge = read("supabase/functions/global-sourcing-media/index.ts");
const migration = read("supabase/migrations/20261209112541_global_sourcing_media_bucket.sql");
const documentMigration = read("supabase/migrations/20261209125422_global_sourcing_document_mime_types.sql");
const client = read("assets/js/bundles/global-sourcing.js");
const css = read("assets/css/bundles/global-sourcing.css");
const headers = read("_headers");
const config = read("supabase/config.toml");
const workflow = read(".github/workflows/catalogue-pr-release-gate.yml");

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
  assert.match(html, /global-sourcing-reference-grid/, language + " product reference grid missing");
  assert.equal((html.match(/data-sourcing-reference=/g) || []).length, 8, language + " expected 8 reference enquiry actions");
  assert.match(html, /assets\\/images\\/global-sourcing\\/reference\\/air-compressor\\.webp/, language + " air compressor reference image missing");
  assert.match(html, /assets\\/images\\/global-sourcing\\/reference\\/turbocharger\\.webp/, language + " turbocharger reference image missing");
  assert.match(html, /assets\\/images\\/global-sourcing\\/reference\\/cylinder-head\\.webp/, language + " cylinder head reference image missing");
  assert.match(html, /assets\\/images\\/global-sourcing\\/reference\\/connecting-rod\\.webp/, language + " connecting rod reference image missing");
  assert.match(html, /assets\\/images\\/global-sourcing\\/reference\\/fuel-pump\\.webp/, language + " fuel pump reference image missing");
  assert.match(html, /assets\\/images\\/global-sourcing\\/reference\\/oil-cooler\\.webp/, language + " oil cooler reference image missing");

  assert.match(html, /<dt>HS Code<\/dt><dd>8414100090<\/dd>/, language + " customs-clearing HS code missing");
  assert.doesNotMatch(html, /To be confirmed before import|आयात से पहले पुष्टि की जाएगी|আমদানির আগে নিশ্চিত করা হবে/, language + " stale provisional HS-code copy remains");
  assert.match(html, /src="\/assets\/logo\/souviks-logo\.webp/, language + " approved Souviks logo missing");
  assert.match(html, /src="\/assets\/logo\/souviks-logo-white\.webp/, language + " approved Souviks logo missing from mobile/footer");
  assert.match(html, /cummins-4972994-import-milestone\.webp/, language + " approved product collage missing");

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
assert.match(client, /sourceVehicleMake/);\nassert.match(client, /data-sourcing-reference/);\nassert.match(client, /productField\\.value = existing/);

console.log("Global Sourcing contract passed: multilingual content, private document/media uploads, fitment and confirmation.");
