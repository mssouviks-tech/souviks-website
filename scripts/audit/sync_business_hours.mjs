#!/usr/bin/env node
/**
 * Normalize all static business-hours markup and LocalBusiness JSON-LD from
 * assets/data/business-hours.json before the site is deployed.
 *
 * The source pages are duplicated across thousands of static HTML routes.
 * Keeping this as a deterministic build step avoids a brittle 7,000-file edit.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SCHEDULE_PATH = path.join(ROOT, "assets", "data", "business-hours.json");

const BUSINESS_HOURS_LIST_RE =
  /(<ul\b[^>]*\bclass\s*=\s*["'][^"']*\bbusiness-hours\b[^"']*["'][^>]*>)([\s\S]*?)(<\/ul\s*>)/gi;
const SUNDAY_CARD_RE =
  /(<h3\b[^>]*>\s*Sunday\s*<\/h3>\s*<span\b[^>]*>)([\s\S]*?)(<\/span\s*>)/gi;
const TIME_RANGE_RE =
  /\b\d{1,2}:\d{2}\s*AM\s*[–—-]\s*\d{1,2}:\d{2}\s*PM\b/gi;
const JSON_LD_RE =
  /(<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script\s*>)/gi;
const SKIP_DIRS = new Set([".git", "node_modules", "dist", ".wrangler", ".cloudflare"]);

function formatTime(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(value || ""));
  if (!match) throw new Error("Invalid business-hours time: " + value);
  const hour24 = Number(match[1]);
  const hour12 = hour24 % 12 || 12;
  const period = hour24 >= 12 ? "PM" : "AM";
  return String(hour12).padStart(2, "0") + ":" + match[2] + " " + period;
}

export function loadSchedule(schedulePath = SCHEDULE_PATH) {
  const schedule = JSON.parse(fs.readFileSync(schedulePath, "utf8"));
  const expectedDays = [
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
  ];
  if (!Array.isArray(schedule.daysOfWeek) ||
      JSON.stringify(schedule.daysOfWeek) !== JSON.stringify(expectedDays)) {
    throw new Error("Business-hours data must cover Monday through Sunday, in order.");
  }
  const opens = String(schedule.opens || "");
  const closes = String(schedule.closes || "");
  const display = formatTime(opens) + " – " + formatTime(closes);
  return { ...schedule, opens, closes, display };
}

function updateJsonNode(value, schedule, stats) {
  if (Array.isArray(value)) {
    for (const item of value) updateJsonNode(item, schedule, stats);
    return;
  }
  if (!value || typeof value !== "object") return;

  const rawType = value["@type"];
  const types = Array.isArray(rawType) ? rawType : [rawType];
  if (types.includes("LocalBusiness") &&
      Object.prototype.hasOwnProperty.call(value, "openingHoursSpecification")) {
    const target = [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: schedule.daysOfWeek,
      opens: schedule.opens,
      closes: schedule.closes
    }];
    if (JSON.stringify(value.openingHoursSpecification) !== JSON.stringify(target)) {
      value.openingHoursSpecification = target;
      stats.schemas += 1;
    }
  }

  for (const child of Object.values(value)) updateJsonNode(child, schedule, stats);
}

export function normalizeHtml(source, schedule) {
  const stats = { footerLists: 0, sundayCards: 0, schemas: 0 };
  let html = source;

  html = html.replace(BUSINESS_HOURS_LIST_RE, (_whole, openTag, inner, closeTag) => {
    const normalized = inner.replace(TIME_RANGE_RE, schedule.display);
    if (normalized !== inner) stats.footerLists += 1;
    return openTag + normalized + closeTag;
  });

  html = html.replace(SUNDAY_CARD_RE, (_whole, openTag, inner, closeTag) => {
    const normalized = inner.replace(TIME_RANGE_RE, schedule.display);
    if (normalized !== inner) stats.sundayCards += 1;
    return openTag + normalized + closeTag;
  });

  html = html.replace(JSON_LD_RE, (whole, openTag, rawJson, closeTag) => {
    let parsed;
    try {
      parsed = JSON.parse(rawJson.trim());
    } catch {
      return whole;
    }
    const before = stats.schemas;
    updateJsonNode(parsed, schedule, stats);
    if (stats.schemas === before) return whole;
    const leading = (rawJson.match(/^\s*/) || [""])[0];
    const trailing = (rawJson.match(/\s*$/) || [""])[0];
    return openTag + leading + JSON.stringify(parsed, null, 2) + trailing + closeTag;
  });

  return { html, stats };
}

function walkHtml(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        files.push(...walkHtml(path.join(directory, entry.name)));
      }
      continue;
    }
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) {
      files.push(path.join(directory, entry.name));
    }
  }
  return files;
}

export function synchronize(root = ROOT, schedule = loadSchedule()) {
  const files = walkHtml(root);
  const totals = { scanned: files.length, changed: 0, footerLists: 0, sundayCards: 0, schemas: 0 };
  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    const result = normalizeHtml(source, schedule);
    if (result.html === source) continue;
    fs.writeFileSync(file, result.html, "utf8");
    totals.changed += 1;
    totals.footerLists += result.stats.footerLists;
    totals.sundayCards += result.stats.sundayCards;
    totals.schemas += result.stats.schemas;
  }
  return totals;
}

function main() {
  const schedule = loadSchedule();
  const result = synchronize(ROOT, schedule);
  console.log(
    "Business hours synchronized from assets/data/business-hours.json: " +
    result.changed + "/" + result.scanned + " HTML pages changed; " +
    result.footerLists + " footer blocks, " +
    result.sundayCards + " Sunday contact cards and " +
    result.schemas + " LocalBusiness schemas normalized. " +
    "Schedule: Monday–Sunday, " + schedule.display + "."
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
