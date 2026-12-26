#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadSchedule, normalizeHtml } from "./sync_business_hours.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const schedule = loadSchedule();
const expectedDays = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

const fixture = [
  '<ul class="business-hours">',
  "<li>Monday - Saturday</li>",
  "<li>07:00 AM – 07:30 PM</li>",
  "<li>Sunday</li>",
  "<li>08:30 AM – 07:00 PM</li>",
  "</ul>",
  '<div class="metrics-card"><h3>Sunday</h3><span>08:00 AM – 07:00 PM</span></div>',
  '<script type="application/ld+json">',
  JSON.stringify({
    "@graph": [{
      "@type": ["Organization", "LocalBusiness"],
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday"], opens: "07:00", closes: "19:30" },
        { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "08:00", closes: "19:00" }
      ]
    }]
  }),
  "</script>"
].join("\n");

const fixtureResult = normalizeHtml(fixture, schedule);
assert.match(fixtureResult.html, /08:30 AM/ === false ? /x/ : /07:00 AM – 07:30 PM/);
assert.doesNotMatch(fixtureResult.html, /08:00 AM|08:30 AM/);
assert.equal(fixtureResult.stats.footerLists, 1);
assert.equal(fixtureResult.stats.sundayCards, 1);
assert.equal(fixtureResult.stats.schemas, 1);

const htmlFiles = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!new Set([".git", "node_modules", "dist", ".wrangler", ".cloudflare"]).has(entry.name)) {
        walk(path.join(directory, entry.name));
      }
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) {
      htmlFiles.push(path.join(directory, entry.name));
    }
  }
}
walk(ROOT);
assert.ok(htmlFiles.length > 0, "No static HTML pages were found.");

let footerBlocks = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const rerun = normalizeHtml(html, schedule);
  assert.equal(rerun.html, html, path.relative(ROOT, file) + " has unsynchronized business hours.");
  const listRe = /<ul\b[^>]*\bclass\s*=\s*["'][^"']*\bbusiness-hours\b[^"']*["'][^>]*>([\s\S]*?)<\/ul\s*>/gi;
  for (const match of html.matchAll(listRe)) {
    footerBlocks += 1;
    const times = [...match[1].matchAll(/\b\d{1,2}:\d{2}\s*AM\s*[–—-]\s*\d{1,2}:\d{2}\s*PM\b/gi)].map(item => item[0].replace(/\s+/g, " ").trim());
    assert.ok(times.length > 0, path.relative(ROOT, file) + " has an empty business-hours footer.");
    assert.ok(times.every(value => value === schedule.display), path.relative(ROOT, file) + " has inconsistent footer hours: " + times.join(", "));
  }
}
assert.ok(footerBlocks > 0, "No business-hours footer blocks were found.");

for (const language of ["en", "hi", "bn"]) {
  const contactPath = path.join(ROOT, language, "contact.html");
  const contact = fs.readFileSync(contactPath, "utf8");
  const sunday = contact.match(/<h3\b[^>]*>\s*Sunday\s*<\/h3>\s*<span\b[^>]*>([\s\S]*?)<\/span\s*>/i);
  assert.ok(sunday, language + "/contact.html has no Sunday business-hours card.");
  assert.match(sunday[1], /07:00 AM – 07:30 PM/);
}

for (const file of ["index.html", "en/index.html", "hi/index.html", "bn/index.html"]) {
  const html = fs.readFileSync(path.join(ROOT, file), "utf8");
  const scripts = [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)];
  const nodes = [];
  for (const script of scripts) {
    const parsed = JSON.parse(script[1].trim());
    const graph = Array.isArray(parsed["@graph"]) ? parsed["@graph"] : [parsed];
    for (const node of graph) {
      const rawType = node?.["@type"];
      const types = Array.isArray(rawType) ? rawType : [rawType];
      if (types.includes("LocalBusiness")) nodes.push(node);
    }
  }
  assert.equal(nodes.length, 1, file + " must contain one LocalBusiness node.");
  const hours = nodes[0].openingHoursSpecification;
  assert.equal(hours.length, 1, file + " must have one consolidated opening-hours specification.");
  assert.deepEqual(hours[0].dayOfWeek, expectedDays, file + " must cover Monday through Sunday.");
  assert.equal(hours[0].opens, schedule.opens, file + " has the wrong opening time.");
  assert.equal(hours[0].closes, schedule.closes, file + " has the wrong closing time.");
}

console.log(
  "Business-hours consistency passed: " + htmlFiles.length +
  " HTML pages scanned, " + footerBlocks +
  " footer blocks checked, three localized contact cards and four homepage LocalBusiness schemas verified."
);
