#!/usr/bin/env node

const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const vm = require("node:vm");

const BASE = process.env.REGRESSION_BASE_URL || "https://www.souviks.co.in";
const LANGS = ["en", "hi", "bn"];
const VIEWS = {
  desktop: { width: 1440, height: 900, isMobile: false, mobileNavigation: false },
  tablet: { width: 768, height: 1024, isMobile: false, mobileNavigation: true },
  mobile: { width: 390, height: 844, isMobile: true, mobileNavigation: true },
};

const PRODUCT_SLUG = "69050050-slack-adjuster-front-r";
const BRAND_SLUG = "abc";
const CATEGORY_SLUG = "cooling-system";
const VEHICLE_SLUG = "eicher-1110";

const results = [];
let browser;

function record(name, status, detail = "") {
  results.push({
    name,
    status,
    detail: String(detail || "").replace(/\s+/g, " ").trim().slice(0, 500),
  });
  console.log(`[${status}] ${name}${detail ? " — " + detail : ""}`);
}

async function check(name, fn) {
  try {
    const detail = await fn();
    record(name, "PASS", detail || "");
  } catch (error) {
    record(name, "FAIL", error?.message || String(error));
  }
}

async function contextFor(view, authenticated = false) {
  const context = await browser.newContext({
    viewport: { width: VIEWS[view].width, height: VIEWS[view].height },
    isMobile: VIEWS[view].isMobile,
    deviceScaleFactor: VIEWS[view].isMobile ? 2 : 1,
    locale: "en-IN",
    colorScheme: "light",
    ignoreHTTPSErrors: false,
  });

  await context.route("**/@emailjs/browser@4/dist/email.min.js", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "/* deterministic regression stub */"
    });
  });

  if (authenticated) {
    await context.addInitScript(() => {
      const header = btoa(JSON.stringify({ alg: "none", typ: "JWT" }));
      const payload = btoa(JSON.stringify({ sub: "regression-test-user", role: "authenticated", aud: "authenticated", email: "regression@example.invalid", exp: Math.floor(Date.now() / 1000) + 3600 }));
      const token = header + "." + payload + ".regression-signature";
      const session = { access_token: token, refresh_token: "regression-refresh-token", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: "regression-test-user", aud: "authenticated", role: "authenticated", email: "regression@example.invalid", email_confirmed_at: new Date().toISOString(), user_metadata: { full_name: "Regression Test" } } };
      localStorage.setItem("sb-kjxrfmujzdxatpgegqcs-auth-token", JSON.stringify(session));
    });
  }

  // Keep the matrix deterministic: anonymous auth/account checks must not wait
  // on the live Supabase edge or mutate real data.
  await context.route("**cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "window.emailjs={init:function(){},send:async function(){return {status:200,text:'OK'}}};"
    });
  });

  await context.route("**supabase.co/**", async route => {
    const request = route.request();
    const url = request.url();

    if (authenticated && /\/auth\/v1\/user$/i.test(url)) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "regression-test-user",
          aud: "authenticated",
          role: "authenticated",
          email: "regression@example.invalid",
          email_confirmed_at: new Date().toISOString(),
          user_metadata: { full_name: "Regression Test" }
        })
      });
      return;
    }

    if (authenticated && /\/auth\/v1\/session$/i.test(url)) {
      const token = "regression-token";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          access_token: token,
          token_type: "bearer",
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          refresh_token: "regression-refresh-token",
          user: {
            id: "regression-test-user",
            aud: "authenticated",
            role: "authenticated",
            email: "regression@example.invalid",
            email_confirmed_at: new Date().toISOString(),
            user_metadata: { full_name: "Regression Test" }
          }
        })
      });
      return;
    }

    if (authenticated && /\/rest\/v1\/profiles/i.test(url)) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([{
          id: "regression-test-user",
          full_name: "Regression Test",
          phone: "9000000000",
          company: "Regression Co.",
          is_business: true,
          gst_number: null
        }])
      });
      return;
    }

    if (/\/auth\/v1\/(user|session)/i.test(url)) {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ error: "not_authenticated", message: "No active session" })
      });
      return;
    }

    if (/\/rest\/v1\//i.test(url)) {
      const method = request.method();
      const status = method === "POST" ? 201 : method === "DELETE" ? 204 : 200;
      await route.fulfill({
        status,
        contentType: "application/json",
        body: status === 204 ? "" : "[]"
      });
      return;
    }

    if (/\/auth\/v1\//i.test(url)) {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ error: "not_authenticated" })
      });
      return;
    }

    await route.continue();
  });

  return context;
}

async function mockAuthenticatedAccountApi(context) {
  const testUser = {
    id: "regression-test-user",
    aud: "authenticated",
    role: "authenticated",
    email: "regression@example.invalid",
    email_confirmed_at: "2026-10-09T10:00:00.000Z",
    user_metadata: { full_name: "Regression Test" },
  };
  const rfq = {
    id: "regression-rfq-001",
    rfq_number: "RFQ-REGRESSION-001",
    customer_name: "Regression Test",
    customer_email: "regression@example.invalid",
    customer_phone: "9000000000",
    company: "Regression Co.",
    gst_number: null,
    is_business: true,
    message: "Regression account render test",
    status: "submitted",
    created_at: "2026-10-09T10:00:00.000Z",
    updated_at: "2026-10-09T10:00:00.000Z",
    user_id: testUser.id,
  };
  const tables = {
    profiles: [{
      id: testUser.id,
      full_name: "Regression Test",
      phone: "9000000000",
      company: "Regression Co.",
      is_business: true,
      gst_number: null,
    }],
    rfqs: [rfq],
    rfq_items: [{
      id: "regression-rfq-item-001",
      rfq_id: rfq.id,
      product_id: "SVKS000025",
      part_number: "TEST-PART",
      product_name: "Regression Test Part",
      brand: "Test Brand",
      quantity: 2,
      created_at: rfq.created_at,
    }],
    saved_products: [{
      user_id: testUser.id,
      product_id: "SVKS000025",
      created_at: rfq.created_at,
    }],
    customer_vehicles: [{
      id: "regression-vehicle-001",
      user_id: testUser.id,
      vehicle_id: "regression-vehicle",
      vehicle_model: "Regression Test Vehicle",
      nickname: "Regression Truck",
      registration_number: "WB-00-TEST",
      variant: "Regression",
      model_year: 2024,
      notes: "Regression fixture",
      created_at: rfq.created_at,
      updated_at: rfq.updated_at,
    }],
  };

  await context.route("**supabase.co/**", async route => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET, HEAD, POST, PATCH, DELETE, OPTIONS",
      "content-type": "application/json",
    };

    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers, body: "" });
      return;
    }
    if (/\/auth\/v1\/user$/i.test(url.pathname)) {
      await route.fulfill({ status: 200, headers, body: JSON.stringify(testUser) });
      return;
    }
    if (/\/auth\/v1\/session$/i.test(url.pathname)) {
      await route.fulfill({
        status: 200,
        headers,
        body: JSON.stringify({
          access_token: "regression-token",
          token_type: "bearer",
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          refresh_token: "regression-refresh-token",
          user: testUser,
        }),
      });
      return;
    }
    if (/\/rest\/v1\//i.test(url.pathname)) {
      const table = url.pathname.split("/").pop();
      const rows = tables[table] || [];
      const responseHeaders = {
        ...headers,
        "content-range": rows.length ? `0-${rows.length - 1}/${rows.length}` : "*/0",
      };
      if (request.method() === "HEAD") {
        await route.fulfill({ status: 200, headers: responseHeaders, body: "" });
        return;
      }
      if (request.method() === "GET") {
        await route.fulfill({
          status: 200,
          headers: responseHeaders,
          body: JSON.stringify(rows),
        });
        return;
      }
      const status = request.method() === "POST" ? 201 : request.method() === "DELETE" ? 204 : 200;
      await route.fulfill({
        status,
        headers: responseHeaders,
        body: status === 204 ? "" : JSON.stringify(rows),
      });
      return;
    }
    await route.continue();
  });

  await context.route("**/assets/data/products.json", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{
        id: "SVKS000025",
        slug: "regression-test-part",
        product_name: "Regression Test Part",
        name: "Regression Test Part",
        brand_name: "Test Brand",
        brand: "Test Brand",
        part_number: "TEST-PART",
        image_url: "/assets/images/placeholder.webp",
        image_folder: "SVKS000025",
        active: true,
      }]),
    });
  });
  await context.route("**/assets/data/vehicles.json", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ id: "regression-vehicle", model: "Regression Test Vehicle", active: true }]),
    });
  });
}


async function goto(page, url) {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error?.message || String(error)));
  const response = await page.goto(url, {
    waitUntil: "domcontentloaded",
    timeout: 30000,
  });
  await page.waitForTimeout(700);
  if (pageErrors.length) {
    throw new Error("pageerror: " + pageErrors.slice(0, 3).join(" | "));
  }
  return response;
}
async function runExportAxeAudit(page) {
  if (!(await page.evaluate(() => Boolean(window.axe)))) {
    await page.addScriptTag({ path: require.resolve("axe-core") });
  }
  return page.evaluate(async () => {
    const result = await window.axe.run(document.querySelector("main"), {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
    return result.violations.map(violation => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.slice(0, 4).map(node => ({
        target: node.target,
        summary: node.failureSummary,
      })),
    }));
  });
}

async function waitForProductListingReady(page) {
  // Listing cards ship in static HTML first; facet options and pagination are
  // intentionally wired during idle-time catalogue hydration. Wait for the
  // interactive controls rather than assuming fixed sleeps imply readiness.
  await page.waitForFunction(() => {
    const hasRealOption = selector => {
      const element = document.querySelector(selector);
      return !!element && Array.from(element.options || []).some(option => String(option.value || "").trim());
    };
    return (
      hasRealOption("#brandFilter") &&
      hasRealOption("#categoryFilter") &&
      !!document.querySelector("#pagination .pagination-next") &&
      !!document.querySelector("#pagination .pagination-status")
    );
  }, null, { timeout: 15000 });
}


async function assertNoHorizontalOverflow(page) {
  if (!VIEWS[page.__view].isMobile) return;
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
  );
  if (overflow) throw new Error("horizontal overflow detected");
}

function langPath(lang, suffix) {
  return `/${lang}/${suffix}`;
}

function brandLogoPath(slug) {
  const brandsPath = path.join(__dirname, "../../assets/data/brands.json");
  const brands = JSON.parse(fs.readFileSync(brandsPath, "utf8"));
  const brand = brands.find(item => item && item.slug === slug);
  if (!brand || typeof brand.logo !== "string" || !brand.logo.trim()) {
    throw new Error("missing canonical brand logo path for " + slug);
  }
  return new URL(brand.logo, "http://localhost").pathname;
}
async function main() {
  browser = await chromium.launch({ headless: true });

  await check("reliability/E Comet PDP brand breadcrumb matches the Toyo master record", async () => {
    const cataloguePath = path.join(__dirname, "../../assets/data/products.json");
    const products = JSON.parse(fs.readFileSync(cataloguePath, "utf8"));
    const master = products.find(item => item && item.id === "SVKS000883");
    if (!master || master.active === false) throw new Error("SVKS000883 master product is missing or inactive");
    if (master.brand_id !== "toyo" || (master.brand_name || master.brand) !== "Toyo") {
      throw new Error("SVKS000883 master brand is not Toyo");
    }
    const brandsPath = path.join(__dirname, "../../assets/data/brands.json");
    const brands = JSON.parse(fs.readFileSync(brandsPath, "utf8"));
    const toyoBrand = brands.find(item => item && item.slug === "toyo");
    if (!toyoBrand || typeof toyoBrand.logo !== "string" || !toyoBrand.logo.trim()) {
      throw new Error("Toyo master brand logo is missing");
    }

    for (const lang of ["en", "hi", "bn"]) {
      const relative = lang + "/products/0209-e-comet-rear-main-leaf.html";
      const html = fs.readFileSync(path.join(__dirname, "../../", relative), "utf8");
      const embeddedMatch = html.match(/window\.SOUVIKS_PRODUCT_PAGE_DATA\s*=\s*(\{.*?\});/s);
      if (!embeddedMatch) throw new Error(relative + " embedded product data is missing");
      const embedded = JSON.parse(embeddedMatch[1]);
      if (embedded.id !== master.id || embedded.brand_id !== "toyo") {
        throw new Error(relative + " embedded product does not match the Toyo master record");
      }

      const breadcrumbs = [...html.matchAll(/<li\b[^>]*class=["'][^"']*\bbreadcrumb-item\b[^"']*["'][^>]*>\s*<a\b[^>]*href=["']([^"']*\/brands\/[^"']+)["'][^>]*>(.*?)<\/a>\s*<\/li>/gis)];
      if (breadcrumbs.length !== 1 ||
          !breadcrumbs[0][1].includes("/" + lang + "/brands/toyo") ||
          breadcrumbs[0][2].replace(/<[^>]*>/g, "").trim() !== "Toyo") {
        throw new Error(relative + " brand breadcrumb does not point to Toyo");
      }

      if (!html.includes('src="' + toyoBrand.logo + '" alt="Toyo"')) {
        throw new Error(relative + " Toyo brand badge does not match the canonical brands.json logo");
      }
      const mainImage = html.match(/<img\b[^>]*id=["']pdpMainImage["'][^>]*>/i);
      if (!mainImage || !mainImage[0].includes("/assets/images/products/SVKS000883/1.webp")) {
        throw new Error(relative + " main product image is not bound to SVKS000883/1.webp");
      }
    }
    return "English, Hindi and Bengali PDPs use Toyo breadcrumb/logo and the real four-image product gallery";
  });

  await check("catalogue/SVKS000962 remains excluded until restoration is explicitly approved", async () => {
    const productsPath = path.join(__dirname, "../../assets/data/products.json");
    const indexPath = path.join(__dirname, "../../assets/data/catalogue-index.json");
    const products = JSON.parse(fs.readFileSync(productsPath, "utf8"));
    const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    const master = products.find(item => item && item.id === "SVKS000962");
    const projected = index.find(item => item && item.id === "SVKS000962");

    if (master && master.active !== false) {
      throw new Error("SVKS000962 is active without verified product imagery and restoration approval");
    }
    if (projected && projected.active !== false) {
      throw new Error("SVKS000962 is exposed as active in catalogue-index.json");
    }

    const generatedPages = [];
    for (const lang of LANGS) {
      const root = path.join(__dirname, "../../", lang, "products");
      if (!fs.existsSync(root)) continue;
      for (const filename of fs.readdirSync(root)) {
        if (!filename.endsWith(".html")) continue;
        const html = fs.readFileSync(path.join(root, filename), "utf8");
        if (html.includes("SVKS000962")) generatedPages.push(lang + "/products/" + filename);
      }
    }
    if (generatedPages.length) {
      throw new Error("SVKS000962 appears in generated customer-facing pages: " + generatedPages.slice(0, 5).join(", "));
    }
    return "product is absent or explicitly inactive in master/index data and has no generated English, Hindi or Bengali PDP";
  });

  await check("catalogue/E Comet gallery stays product-bound and distinct in all languages", async () => {
    const productsPath = path.join(__dirname, "../../assets/data/products.json");
    const products = JSON.parse(fs.readFileSync(productsPath, "utf8"));
    const master = products.find(item => item && item.id === "SVKS000883");
    if (!master || master.active === false) throw new Error("SVKS000883 is missing or inactive");
    if (master.brand_id !== "toyo" || (master.brand_name || master.brand) !== "Toyo") {
      throw new Error("SVKS000883 master brand is not Toyo");
    }
    const folder = String(master.image_folder || master.id);
    const gallery = Array.isArray(master.gallery) ? master.gallery : [];
    if (gallery.length < 1 || gallery.length > 4) {
      throw new Error("SVKS000883 gallery must contain between one and four source images");
    }
    if (new Set(gallery).size !== gallery.length) {
      throw new Error("SVKS000883 gallery contains repeated filenames");
    }
    for (const filename of gallery) {
      const imagePath = path.join(__dirname, "../../assets/images/products", folder, filename);
      if (!fs.existsSync(imagePath)) throw new Error("Missing E Comet source image: " + imagePath);
    }
    for (const lang of LANGS) {
      const relative = lang + "/products/0209-e-comet-rear-main-leaf.html";
      const html = fs.readFileSync(path.join(__dirname, "../../", relative), "utf8");
      const main = html.match(/<img\b[^>]*id=["']pdpMainImage["'][^>]*>/i);
      if (!main || !main[0].includes("/assets/images/products/SVKS000883/" + gallery[0])) {
        throw new Error(relative + " main image does not match the master gallery");
      }
      const thumbSection = html.match(/<div\b[^>]*class=["'][^"']*\bpdp-thumbnails\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
      if (!thumbSection) throw new Error(relative + " gallery thumbnails are missing");
      const paths = [...thumbSection[1].matchAll(/<img\b[^>]*src=["']([^"']+)["']/gi)].map(match => match[1]);
      if (paths.length !== gallery.length || paths.some((src, index) => !src.endsWith("/" + gallery[index]))) {
        throw new Error(relative + " thumbnail paths/count differ from the master gallery");
      }
    }
    return gallery.length + " distinct master images bound to the Toyo E Comet PDP in English, Hindi and Bengali";
  });

  await check("reliability/static catalogue totals match active product records", async () => {
    const indexPath = path.join(__dirname, "../../assets/data/catalogue-index.json");
    const records = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    if (!Array.isArray(records)) throw new Error("catalogue index is not an array");
    const activeCount = records.filter(item => item && item.id && item.active !== false).length;
    if (!activeCount) throw new Error("active product count unexpectedly empty");

    const pages = [
      "en/products.html", "hi/products.html", "bn/products.html",
      "en/brands.html", "hi/brands.html", "bn/brands.html",
      "en/categories.html", "hi/categories.html", "bn/categories.html",
      "en/vehicles.html", "hi/vehicles.html", "bn/vehicles.html",
    ];
    const readIdCount = (html, id) => {
      const match = html.match(new RegExp('id="' + id + '"[^>]*>\\s*(\\d+)\\s*</', "i"));
      return match ? Number(match[1]) : null;
    };

    for (const relative of pages) {
      const html = fs.readFileSync(path.join(__dirname, "../../", relative), "utf8");
      const productStat = html.match(/<div\b[^>]*class=["'][^"']*\bhero-stat["'][^>]*>\s*<img\b(?=[^>]*\bsrc=["'][^"']*\/products\.svg(?:[?#][^"']*)?["'])[^>]*>\s*<div\b[^>]*>\s*<(?:div|span)\b(?=[^>]*\bclass=["'][^"']*\bstat-number\b)[^>]*>\s*(\d+)\s*<\/(?:div|span)>/is);
      if (!productStat || Number(productStat[1]) !== activeCount) {
        throw new Error(relative + " Products hero count was " + (productStat ? productStat[1] : "not found") + "; expected " + activeCount);
      }

      if (relative.endsWith("/products.html")) {
        for (const id of ["totalProducts", "totalResults"]) {
          const value = readIdCount(html, id);
          if (value !== activeCount) throw new Error(relative + " " + id + " was " + value + "; expected " + activeCount);
        }
      }
    }

    return activeCount + " active products synchronized across 12 static catalogue pages";
  });

  await check("reliability/Pages middleware canonicalizes host and hardens responses", async () => {
    const middlewarePath = path.join(__dirname, "../../functions/_middleware.js");
    let source = fs.readFileSync(middlewarePath, "utf8");
    source = source.replace("export async function onRequest", "async function onRequest");
    const sandbox = {
      module: { exports: {} },
      URL,
      Request,
      Response,
      Headers,
    };
    vm.runInNewContext(source + "\nmodule.exports = { onRequest };", sandbox, {
      filename: middlewarePath,
      timeout: 1000,
    });
    const { onRequest } = sandbox.module.exports;
    if (typeof onRequest !== "function") throw new Error("Pages middleware onRequest export is missing");

    const aliasRequest = new Request("https://souviks.co.in/en/products/part?brand=abc");
    const redirect = await onRequest({
      request: aliasRequest,
      next: async () => new Response("should not reach static assets"),
    });
    if (redirect.status !== 301) throw new Error("legacy host did not return HTTP 301");
    if (redirect.headers.get("location") !== "https://www.souviks.co.in/en/products/part?brand=abc") {
      throw new Error("legacy host redirect did not preserve path/query on canonical host");
    }

    const robotsResponse = await onRequest({
      request: new Request("https://www.souviks.co.in/robots.txt"),
      next: async () => new Response("Sitemap: https://www.souviks.co.in/sitemap.xml", {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8" },
      }),
    });
    if (robotsResponse.status !== 200) throw new Error("middleware changed the static asset status");
    for (const header of [
      "strict-transport-security",
      "x-content-type-options",
      "referrer-policy",
      "x-frame-options",
      "permissions-policy",
      "content-security-policy",
    ]) {
      if (!robotsResponse.headers.get(header)) throw new Error("missing response header: " + header);
    }
    if (!(await robotsResponse.text()).includes("Sitemap:")) {
      throw new Error("middleware did not preserve the static asset body");
    }

    const routeConfig = JSON.parse(fs.readFileSync(path.join(__dirname, "../../_routes.json"), "utf8"));
    if (routeConfig.version !== 1 || JSON.stringify(routeConfig.include) !== JSON.stringify(["/*"])) {
      throw new Error("Pages route config must include all application routes for middleware");
    }
    if (JSON.stringify(routeConfig.exclude) !== JSON.stringify(["/assets/*"])) {
      throw new Error("Pages route config must exclude only /assets/* to avoid invoking Functions for heavy static assets");
    }
    return "legacy host 301 preserves path/query; six headers added; robots routed through middleware while /assets bypasses Functions";
  });

  // 1. Route matrix
  for (const view of Object.keys(VIEWS)) {
    for (const lang of LANGS) {
      const context = await contextFor(view);
      const page = await context.newPage();
      page.__view = view;

      const routes = [
        ["Homepage", `/${lang}/`],
        ["Products listing", langPath(lang, "products")],
        ["Brand directory", langPath(lang, "brands")],
        ["Brand detail", langPath(lang, `brands/${BRAND_SLUG}`)],
        ["Category directory", langPath(lang, "categories")],
        ["Category detail", langPath(lang, `categories/${CATEGORY_SLUG}`)],
        ["Vehicle directory", langPath(lang, "vehicles")],
        ["Vehicle detail", langPath(lang, `vehicles/${VEHICLE_SLUG}`)],
        ["Request a Part", langPath(lang, "request-part")],
        ["Contact", langPath(lang, "contact")],
        ["International Exports", langPath(lang, "exports")],
        ["About", langPath(lang, "about")],
        ["Login", langPath(lang, "login")],
        ["Registration", langPath(lang, "register")],
        ["Forgot Password", langPath(lang, "forgot-password")],
        ["Reset Password", langPath(lang, "reset-password")],
        ["Account dashboard", langPath(lang, "account")],
        ["Checkout Cart", langPath(lang, "cart")],
        ["Privacy Policy", langPath(lang, "privacy-policy")],
        ["Terms & Conditions", langPath(lang, "terms")],
        ["Refund Policy", langPath(lang, "refund")],
      ];

      for (const [label, route] of routes) {
        await check(`${view}/${lang}/${label}`, async () => {
          const response = await goto(page, BASE + route);
          const status = response?.status();
          if (!status || status >= 400) throw new Error(`HTTP ${status || "unknown"}`);
          const htmlLang = await page.locator("html").getAttribute("lang");
          if (htmlLang !== lang) throw new Error(`html lang is ${htmlLang}`);
          const main = page.locator("main").first();
          if (!(await main.count())) throw new Error("main landmark missing");
          const nav = page.locator("#mainNavigation");
          if (await nav.count()) {
            const obsoleteNavLinks = nav.locator('a[href="/' + lang + '/request-part"], a[href="/' + lang + '/request-quote"]');
            if (await obsoleteNavLinks.count()) {
              throw new Error("primary navigation still contains Request a Part or legacy Request a Quote");
            }
          }
          const headerButtons = page.locator(".header-buttons");
          if (await headerButtons.count()) {
            const links = headerButtons.locator("a");
            if ((await links.count()) !== 1) throw new Error("header must expose one Cart action only");
            if ((await links.first().getAttribute("href")) !== "/" + lang + "/cart") {
              throw new Error("header action does not point to the localized checkout Cart");
            }
            if (/request a part|rfq basket/i.test(await headerButtons.innerText())) {
              throw new Error("header still shows Request a Part or RFQ Basket");
            }
          }
          const bodyText = await page.locator("body").innerText();
          if (!bodyText.trim()) throw new Error("empty body");
          await assertNoHorizontalOverflow(page);
          return `HTTP ${status}`;
        });
      }

      await context.close();
    }
  }

  // Export RFQ browser coverage: country suggestions, submission, and confirmation.
  for (const lang of LANGS) {
    await check(`${lang}/exports country suggestions and RFQ submission`, async () => {
      const context = await contextFor("mobile");
      try {
        await context.route("**/@supabase/supabase-js@2", async route => {
          await route.fulfill({
            status: 200,
            contentType: "application/javascript",
            body: "window.supabase={createClient:function(){return {rpc:async function(name,args){window.__exportCallOrder=window.__exportCallOrder||[];window.__exportCallOrder.push('lead');window.__exportLeadRpc={name,args};return {data:{recorded:true},error:null}}}}};"
          });
        });
        await context.route("**/npm/@emailjs/browser@4/dist/email.min.js", async route => {
          await route.fulfill({
            status: 200,
            contentType: "application/javascript",
            body: "window.emailjs={init:function(){},send:async function(service,template,payload){window.__exportCallOrder=window.__exportCallOrder||[];window.__exportCallOrder.push('email');window.__exportEmailAttempts=(window.__exportEmailAttempts||0)+1;window.__exportEmailCall={service,template,payload};if(window.__exportEmailAttempts===1)throw new Error('regression_email_failure');return {status:200,text:'OK'}}};"
          });
        });

        const page = await context.newPage();
        page.__view = "mobile";
        await goto(page, BASE + langPath(lang, "exports"));
        await page.waitForFunction(
          () => document.querySelectorAll("#exportCountryOptions option").length === 249,
          null,
          { timeout: 10000 }
        );

        const countryOptions = await page.locator("#exportCountryOptions option").count();
        if (countryOptions !== 249) throw new Error("expected 249 ISO country suggestions, got " + countryOptions);
        const countryInput = page.locator("#exportCountry");
        await countryInput.fill("Kenya");
        if ((await countryInput.inputValue()) !== "Kenya") throw new Error("destination input did not retain a typed country");

        await page.locator("#exportName").fill("Regression Export Buyer");
        await page.locator("#exportCompany").fill("Regression Export Company");
        await page.locator("#exportBuyer").selectOption("importer");
        await page.locator("#exportEmail").fill("export-regression@example.invalid");
        await page.locator("#exportPhone").fill("+254700000000");
        await page.locator("#exportCity").fill("Mombasa");
        await page.locator("#exportPostcode").fill("Mombasa Port");
        await page.locator("#exportCurrency").selectOption("USD");
        await page.locator("#exportFreight").selectOption("sea");
        await page.locator("#exportIncoterm").selectOption("CIF");
        const exportFormText = await page.locator("#globalExportForm").innerText();
        if (await page.locator("#exportCondition").count()) throw new Error("export RFQ must not offer non-new product-condition choices");
        const newProductPolicy = {
          en: "Souviks supplies new products only.",
          hi: "Souviks केवल नए उत्पादों की आपूर्ति करता है।",
          bn: "Souviks শুধুমাত্র নতুন পণ্য সরবরাহ করে."
        }[lang];
        if (!exportFormText.includes(newProductPolicy)) throw new Error("export RFQ omitted the localized new-products-only policy");
        await page.locator("#exportParts").fill("Fuel filter — quantity 10\nOil filter — quantity 10");

        await page.locator("#exportNotes").fill("Requested term: CIF Mombasa; for review only.");
        await page.locator("#exportConsent").check();
        await page.locator("#globalExportForm button[type=submit]").click();

        await page.locator("#exportSuccess").waitFor({ state: "visible", timeout: 10000 });
        const reference = (await page.locator("#exportSuccessReference").innerText()).trim();
        if (!/^RFQ-[0-9]{10,20}$/.test(reference)) throw new Error("export RFQ reference was missing or malformed");
        const firstStatus = await page.locator("#exportFormStatus").innerText();
        if (!firstStatus.includes(reference)) {
          throw new Error("simulated email failure did not retain the recorded RFQ reference");
        }
        if (!(await page.locator("#exportFormStatus").getAttribute("class") || "").includes("error")) {
          throw new Error("simulated email failure did not display an error status");
        }
        if (!(await page.locator("#exportSuccess").getAttribute("class") || "").includes("is-pending")) {
          throw new Error("recorded lead with failed email must use the pending-notification visual state");
        }
        const pendingFocus = await page.evaluate(() => document.activeElement?.id || "");
        if (pendingFocus !== "exportSuccess") {
          throw new Error("pending notification state must move keyboard focus to the RFQ result panel");
        }
        const pendingAxe = await runExportAxeAudit(page);
        if (pendingAxe.length) {
          throw new Error("pending RFQ state axe violations: " + JSON.stringify(pendingAxe).slice(0, 2400));
        }
        if (await page.locator("#exportName").isEnabled()) {
          throw new Error("form fields must remain locked while retrying a recorded RFQ");
        }
        const firstPreflight = await page.evaluate(() => ({
          callOrder: window.__exportCallOrder || [],
          lead: window.__exportLeadRpc || null,
          attempts: window.__exportEmailAttempts || 0
        }));
        if (!firstPreflight.lead || firstPreflight.lead.name !== "record_website_lead_details") {
          throw new Error("rate-limited lead record was not created before the email notification");
        }
        if (firstPreflight.callOrder.join(",") !== "lead,email" || firstPreflight.attempts !== 1) {
          throw new Error("the first attempt must record the lead before one failed email notification");
        }
        if (!JSON.stringify(firstPreflight.lead.args).includes("Product condition: New products only.")) {
          throw new Error("CRM lead detail omitted the buyer's requested parts condition");
        }

        await page.locator("#globalExportForm button[type=submit]").click();
        await page.waitForFunction(() => document.getElementById("globalExportForm")?.hidden === true, null, { timeout: 10000 });
        const emailCall = await page.evaluate(() => window.__exportEmailCall || null);
        const finalOrder = await page.evaluate(() => window.__exportCallOrder || []);
        if (finalOrder.join(",") !== "lead,email,email") {
          throw new Error("email retry must reuse the persisted lead without creating a second one");
        }
        if (!emailCall) throw new Error("mock EmailJS notification was not called");
        if (emailCall.service !== "service_trsy6ll" || emailCall.template !== "template_gpvlrc8") {
          throw new Error("export enquiry used an unexpected EmailJS service/template");
        }
        if (!String(emailCall.payload?.message || "").includes("Mombasa, Kenya")) {
          throw new Error("export notification omitted its destination");
        }
        if (!String(emailCall.payload?.message || "").includes("CIF — Cost Insurance and Freight")) {
          throw new Error("export notification omitted the selected Incoterm and its full rule name");
        }
        if (!String(emailCall.payload?.message || "").includes("Product condition: New products only.")) {
          throw new Error("export notification omitted the buyer's requested parts condition");
        }
        if (!String(emailCall.payload?.message || "").includes(reference)) {
          throw new Error("export notification omitted its RFQ reference");
        }
        const whatsappHref = await page.locator("#exportWhatsapp").getAttribute("href");
        if (!whatsappHref || !decodeURIComponent(whatsappHref).includes(reference)) {
          throw new Error("WhatsApp follow-up link omitted the RFQ reference");
        }
        if (!decodeURIComponent(whatsappHref).includes("Product condition: New products only.")) {
          throw new Error("WhatsApp follow-up omitted the buyer's requested parts condition");
        }
        return "249 country suggestions; lead-first submission; same-reference retry; mocked EmailJS and WhatsApp confirmation verified";
      } finally {
        await context.close();
      }
    });
  }


  await check("exports WCAG 2.1 AA axe audit across English, Hindi and Bengali", async () => {
    for (const lang of LANGS) {
      const context = await contextFor("desktop");
      try {
        const page = await context.newPage();
        page.__view = "desktop";
        await goto(page, BASE + langPath(lang, "exports"));
        const violations = await runExportAxeAudit(page);
        if (violations.length) {
          throw new Error(lang + " axe violations: " + JSON.stringify(violations).slice(0, 3200));
        }
      } finally {
        await context.close();
      }
    }
    return "zero WCAG 2.1 A/AA and WCAG 2.2 AA axe violations on all three localized export pages";
  });

  await check("en/exports keyboard form order, focus visibility and native validation", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      await goto(page, BASE + "/en/exports");
      const order = [
        "exportCompany", "exportBuyer", "exportEmail", "exportPhone", "exportCountry",
        "exportCity", "exportPostcode", "exportCurrency", "exportFreight", "exportIncoterm",
        "exportAvailability", "exportVehicleMake", "exportVehicleModel", "exportEngine",
        "exportNeedBy", "exportParts", "exportNotes", "exportConsent",
      ];
      await page.locator("#exportName").focus();
      let previousId = "exportName";
      for (const expectedId of order) {
        let actualId = "";
        let nativeDateSegmentTabs = 0;
        do {
          await page.keyboard.press("Tab");
          actualId = await page.evaluate(() => document.activeElement?.id || "");
          // Chromium can expose the native date input's internal segments as separate
          // Tab stops while document.activeElement remains the date input itself.
          // Traverse those internal stops, but require the next form control to follow.
          if (previousId === "exportNeedBy" && actualId === previousId) {
            nativeDateSegmentTabs += 1;
          } else {
            break;
          }
        } while (nativeDateSegmentTabs < 4);
        if (actualId !== expectedId) {
          throw new Error("Tab order expected " + expectedId + " but focused " + actualId);
        }
        previousId = expectedId;
      }
      await page.keyboard.press("Tab");
      const privacyLink = await page.evaluate(() => ({
        href: document.activeElement?.getAttribute("href") || "",
        text: document.activeElement?.textContent?.trim() || "",
      }));
      if (!/privacy-policy/.test(privacyLink.href) || !/Privacy Policy/i.test(privacyLink.text)) {
        throw new Error("keyboard focus should reach the Privacy Policy link after the consent checkbox");
      }
      await page.keyboard.press("Tab");
      const submit = await page.evaluate(() => ({
        id: document.activeElement?.className || "",
        text: document.activeElement?.textContent?.trim() || "",
        outlineWidth: getComputedStyle(document.activeElement).outlineWidth,
        outlineStyle: getComputedStyle(document.activeElement).outlineStyle,
      }));
      if (!/Submit Export RFQ/i.test(submit.text)) {
        throw new Error("keyboard focus did not advance from the Privacy Policy link to the submit action");
      }
      if (parseFloat(submit.outlineWidth) < 2 || submit.outlineStyle === "none") {
        throw new Error("submit action is missing its visible keyboard focus indicator");
      }
      await page.keyboard.press("Enter");
      const firstInvalid = await page.evaluate(() => document.activeElement?.id || "");
      if (firstInvalid !== "exportName") {
        throw new Error("empty RFQ submission should focus the first required field; focused " + firstInvalid);
      }
      return "all RFQ controls follow DOM order; submit focus is visible; empty submit focuses the first required field";
    } finally {
      await context.close();
    }
  });
  await check("en/exports rate-limited lead intake blocks email and exposes WhatsApp recovery", async () => {
    const context = await contextFor("mobile");
    try {
      await context.route("**/@supabase/supabase-js@2", async route => {
        await route.fulfill({
          status: 200,
          contentType: "application/javascript",
          body: "window.supabase={createClient:function(){return {rpc:async function(){return {data:{recorded:false,reason:'rate_limited'},error:null}}}}};"
        });
      });
      await context.route("**/npm/@emailjs/browser@4/dist/email.min.js", async route => {
        await route.fulfill({
          status: 200,
          contentType: "application/javascript",
          body: "window.emailjs={init:function(){},send:async function(){window.__exportEmailAttempts=(window.__exportEmailAttempts||0)+1;return {status:200,text:'OK'}}};"
        });
      });
      const page = await context.newPage();
      page.__view = "mobile";
      await goto(page, BASE + "/en/exports");
      await page.waitForFunction(
        () => document.querySelectorAll("#exportCountryOptions option").length === 249,
        null,
        { timeout: 10000 }
      );
      await page.locator("#exportCountry").fill("Kenya");
      await page.locator("#exportName").fill("Regression Export Buyer");
      await page.locator("#exportCompany").fill("Regression Export Company");
      await page.locator("#exportBuyer").selectOption("importer");
      await page.locator("#exportEmail").fill("export-regression@example.invalid");
      await page.locator("#exportPhone").fill("+254700000000");
      await page.locator("#exportCity").fill("Nairobi");
      await page.locator("#exportCurrency").selectOption("USD");
      await page.locator("#exportFreight").selectOption("courier");
      await page.locator("#exportIncoterm").selectOption("advise");
      await page.locator("#exportParts").fill("Fuel filter — quantity 10");
      await page.locator("#exportConsent").check();
      await page.locator("#globalExportForm button[type=submit]").click();

      await page.locator("#exportSuccess").waitFor({ state: "visible", timeout: 10000 });
      const status = await page.locator("#exportFormStatus").innerText();
      if (!status.includes("RFQ-") || !status.toLowerCase().includes("no email was sent")) {
        throw new Error("rate-limited lead intake did not explain that no email was sent");
      }
      const state = await page.evaluate(() => ({
        attempts: window.__exportEmailAttempts || 0,
        whatsapp: document.getElementById("exportWhatsapp")?.href || "",
        reference: document.getElementById("exportSuccessReference")?.textContent || ""
      }));
      if (state.attempts !== 0) throw new Error("EmailJS must not be invoked when lead intake is rate-limited");
      if (!state.whatsapp || !state.reference) throw new Error("rate-limited RFQ did not expose a reference and WhatsApp recovery link");
      if (!(await page.locator("#exportSuccess").getAttribute("class") || "").includes("is-error")) {
        throw new Error("rate-limited lead intake must use an error visual state, not a success state");
      }
      const whatsappText = decodeURIComponent(state.whatsapp);
      for (const phrase of ["Nairobi", "Kenya", "Parts preview: Fuel filter", state.reference, "export-regression@example.invalid"]) {
        if (!whatsappText.includes(phrase)) throw new Error("WhatsApp fallback omitted " + phrase);
      }
      return "rate limit blocks EmailJS; RFQ reference and complete WhatsApp fallback are visible";
    } finally {
      await context.close();
    }
  });


  await check("en/exports long RFQ details are retained without fixed character caps", async () => {
    const context = await contextFor("mobile");
    try {
      await context.route("**/@supabase/supabase-js@2", async route => {
        await route.fulfill({
          status: 200,
          contentType: "application/javascript",
          body: "window.supabase={createClient:function(){return {rpc:async function(name,args){window.__exportLeadAttempts=(window.__exportLeadAttempts||0)+1;window.__exportLeadCall={name,args};return {data:{recorded:true},error:null}}}}};"
        });
      });
      await context.route("**/npm/@emailjs/browser@4/dist/email.min.js", async route => {
        await route.fulfill({
          status: 200,
          contentType: "application/javascript",
          body: "window.emailjs={init:function(){},send:async function(service,template,payload){window.__exportEmailAttempts=(window.__exportEmailAttempts||0)+1;window.__exportEmailCall={service,template,payload};return {status:200,text:'OK'}}};"
        });
      });
      const page = await context.newPage();
      page.__view = "mobile";
      await goto(page, BASE + "/en/exports");
      await page.waitForFunction(
        () => document.querySelectorAll("#exportCountryOptions option").length === 249,
        null,
        { timeout: 10000 }
      );

      await page.locator("#exportName").fill("Regression Export Buyer");
      await page.locator("#exportCompany").fill("Regression Export Company");
      await page.locator("#exportBuyer").selectOption("importer");
      await page.locator("#exportEmail").fill("export-regression@example.invalid");
      await page.locator("#exportPhone").fill("+254700000000");
      await page.locator("#exportCountry").fill("Kenya");
      await page.locator("#exportCity").fill("Nairobi");
      await page.locator("#exportCurrency").selectOption("USD");
      const longParts = Array.from({ length: 100 }, (_, index) =>
        "SVKS-" + String(index + 1).padStart(4, "0") + " — heavy vehicle spare part, quantity 10; " + "technical specification ".repeat(3)
      ).join("\n");
      const longNotes = "Technical notes: " + "confirm OEM cross-reference, dimensions, packing and country of origin. ".repeat(30);
      await page.locator("#exportParts").fill(longParts);
      await page.locator("#exportNotes").fill(longNotes);
      await page.locator("#exportConsent").check();

      const inputState = await page.evaluate(() => ({
        partsMaxLength: document.getElementById("exportParts")?.maxLength,
        notesMaxLength: document.getElementById("exportNotes")?.maxLength,
        counter: document.getElementById("exportRequirementCount")?.textContent || ""
      }));
      if (inputState.partsMaxLength !== -1 || inputState.notesMaxLength !== -1) {
        throw new Error("parts and notes inputs still impose a browser maxlength");
      }
      const expectedLength = longParts.length + longNotes.length;
      if (!inputState.counter.includes(expectedLength.toLocaleString("en"))) {
        throw new Error("live requirement character counter does not reflect the full input");
      }

      await page.locator("#globalExportForm button[type=submit]").click();
      await page.waitForFunction(
        () => document.getElementById("globalExportForm")?.hidden === true,
        null,
        { timeout: 10000 }
      );
      const state = await page.evaluate(() => ({
        leadAttempts: window.__exportLeadAttempts || 0,
        emailAttempts: window.__exportEmailAttempts || 0,
        lead: window.__exportLeadCall || null,
        email: window.__exportEmailCall || null
      }));
      if (state.leadAttempts !== 1 || state.emailAttempts !== 1) {
        throw new Error("long RFQ must record once before sending one notification");
      }
      if (!state.lead || state.lead.name !== "record_website_lead_details") {
        throw new Error("long RFQ was not saved using the lead-detail RPC");
      }
      const storedDetails = state.lead.args?.p_details?.lead_details || "";
      if (storedDetails.length <= 4000 || !storedDetails.includes(longParts.slice(-80)) || !storedDetails.includes(longNotes.slice(-80))) {
        throw new Error("CRM lead payload clipped the long parts list or additional notes");
      }
      if (!state.email || state.email.service !== "service_trsy6ll" || state.email.template !== "template_gpvlrc8") {
        throw new Error("compact RFQ notification did not use the configured EmailJS integration");
      }
      const emailMessage = String(state.email.payload?.message || "");
      if (emailMessage.length >= 2000 || emailMessage.includes(longParts.slice(0, 80))) {
        throw new Error("EmailJS notification should reference the CRM record, not duplicate the full RFQ body");
      }
      if (!emailMessage.includes("Nairobi, Kenya") || !emailMessage.includes("Parts lines: 100")) {
        throw new Error("compact notification omitted the destination or dynamic parts line count");
      }
      return "long parts list and notes retained in CRM payload; live count updated; compact email sent after lead record";
    } finally {
      await context.close();
    }
  });

  // Root homepage is the canonical English homepage.
  for (const view of Object.keys(VIEWS)) {
    const context = await contextFor(view);
    const page = await context.newPage();
    page.__view = view;
    await check(`${view}/en/root homepage canonical route`, async () => {
      const response = await goto(page, BASE + "/");
      if ((response?.status() || 500) >= 400) throw new Error(`HTTP ${response?.status()}`);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      if (canonical !== "https://www.souviks.co.in/") throw new Error(`canonical ${canonical}`);
    });
    await context.close();
  }

  // Host-level resources
  for (const resource of ["/robots.txt", "/sitemap.xml"]) {
    for (const view of Object.keys(VIEWS)) {
      const context = await contextFor(view);
      const page = await context.newPage();
      page.__view = view;
      await check(`${view}/global/${resource}`, async () => {
        const response = await goto(page, BASE + resource);
        const status = response?.status();
        if (!status || status >= 400) throw new Error(`HTTP ${status || "unknown"}`);
        const text = await response.text();
        if (!text.trim()) throw new Error("empty response");
        if (resource === "/robots.txt" && !/Sitemap:/i.test(text)) {
          throw new Error("robots.txt has no Sitemap directive");
        }
        if (resource === "/sitemap.xml" && !/<sitemap|<urlset/i.test(text)) {
          throw new Error("not a sitemap XML document");
        }
        return `HTTP ${status}`;
      });
      await context.close();
    }
  }

  // 404 matrix: require an actual HTTP 404 and the correct translated page.
  const expected404Headings = {
    en: "Page Not Found",
    hi: "पृष्ठ नहीं मिला",
    bn: "পৃষ্ঠা পাওয়া যায়নি",
  };
  for (const view of Object.keys(VIEWS)) {
    for (const lang of LANGS) {
      const context = await contextFor(view);
      const page = await context.newPage();
      page.__view = view;
      await check(view + "/" + lang + "/404 page", async () => {
        const response = await goto(page, BASE + langPath(lang, "this-route-does-not-exist-regression-34"));
        const status = response?.status();
        if (status !== 404) throw new Error("expected HTTP 404, got " + (status || "unknown"));
        const htmlLang = await page.locator("html").getAttribute("lang");
        if (htmlLang !== lang) throw new Error("404 page language was " + htmlLang + ", expected " + lang);
        const heading = (await page.locator("main h1").first().innerText()).trim();
        if (!heading.includes(expected404Headings[lang])) throw new Error("unexpected translated 404 heading: " + heading);
        if (!(await page.locator('main a[href^="/' + lang + '/"]').count())) throw new Error("404 page has no language-local navigation links");
        await assertNoHorizontalOverflow(page);
        return "HTTP 404; translated heading confirmed";
      });
      await context.close();
    }
  }

  // Reliability fault-injection tests. These use disposable contexts and do not weaken
  // or skip any of the standard feature regression checks.
  await check("reliability/malformed URL parameters fail safely", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      const response = await goto(page, BASE + "/en/products?page=not-a-number&pageSize=-1&sort=unexpected&brand_id=%3Cscript%3Ealert(1)%3C%2Fscript%3E&q=%3Cscript%3Ealert(1)%3C%2Fscript%3E");
      if (!response || response.status() >= 400) throw new Error("malformed query parameters returned an HTTP error");
      if (!(await page.locator("main").count()) || !(await page.locator("#product-grid").count())) {
        throw new Error("catalogue landmarks disappeared after malformed parameters");
      }
      if (await page.locator("#product-grid script, #noResults script, #noResults img[onerror], #noResults svg[onload]").count()) {
        throw new Error("query content was interpreted as executable markup");
      }
      return "catalogue rendered without executing or injecting query markup";
    } finally {
      await context.close();
    }
  });

  await check("reliability/empty and unexpected searches recover", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      await goto(page, BASE + "/en/products");
      const input = page.locator("#searchInput");
      const grid = page.locator("#product-grid .product-card");
      await input.fill("   ");
      await page.waitForTimeout(350);
      if ((await grid.count()) < 1) throw new Error("whitespace-only search did not restore the catalogue");

      const noMatchQuery = "zzzxqvnotfound9051";
      await input.fill(noMatchQuery);
      await page.waitForFunction(
        () => document.body.dataset.productsPageReady === "true",
        null,
        { timeout: 12000 }
      );
      await page.waitForFunction(() => {
        const total = document.getElementById("totalResults");
        return total && total.textContent.trim() === "0";
      }, null, { timeout: 4000 });
      await page.locator("#noResults").waitFor({ state: "visible", timeout: 3000 });
      if (!(await page.locator("#noResults").isVisible())) {
        throw new Error("unexpected search did not show the no-results message");
      }
      if ((await grid.count()) !== 0) {
        throw new Error("no-match search still rendered product cards");
      }
      if ((await page.locator("#totalResults").innerText()).trim() !== "0") {
        throw new Error("no-match search did not report zero results");
      }

      const hostileQuery = '<img src=x onerror=alert(1)> 💥';
      await input.fill(hostileQuery);
      await page.waitForTimeout(350);
      if (await page.locator('#product-grid img[src="x"], #product-grid [onerror], #product-grid script, #product-grid svg[onload], #noResults img[src="x"], #noResults [onerror], #noResults script, #noResults svg[onload]').count()) {
        throw new Error("unexpected search input was interpreted as executable markup");
      }

      await input.fill("");
      await page.waitForTimeout(350);
      if ((await grid.count()) < 1) throw new Error("catalogue did not recover after clearing search");
      return "blank input restores products; unexpected input gives a safe empty state; clearing recovers";
    } finally {
      await context.close();
    }
  });

  await check("reliability/missing JSON resource returns 404", async () => {
    const context = await browser.newContext();
    try {
      const response = await context.request.get(BASE + "/assets/data/regression-missing-file.json", { timeout: 10000 });
      if (response.status() !== 404) throw new Error("missing JSON resource returned HTTP " + response.status() + " instead of 404");
      if (!(await response.text()).trim()) throw new Error("missing JSON response body was empty");
      return "HTTP 404 response confirmed";
    } finally {
      await context.close();
    }
  });

  await check("reliability/malformed JSON data does not break the catalogue", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      let intercepted = 0;
      await page.route("**/assets/data/products.json", async route => {
        intercepted += 1;
        await route.fulfill({ status: 200, contentType: "application/json", body: "{ malformed JSON" });
      });
      await goto(page, BASE + "/en/products");
      const probe = await page.evaluate(async () => {
        try {
          const response = await fetch("/assets/data/products.json", { cache: "no-store" });
          await response.json();
          return { rejected: false };
        } catch (error) {
          return { rejected: true, message: String(error?.message || error) };
        }
      });
      if (!probe.rejected || !intercepted) throw new Error("malformed JSON was not rejected as expected");
      if ((await page.locator("#product-grid .product-card").count()) < 1) {
        throw new Error("static product cards disappeared after a malformed JSON response");
      }
      await page.locator("#searchInput").fill("69050050");
      await page.waitForTimeout(350);
      if (!(await page.locator("#product-grid").innerText()).includes("69050050")) {
        throw new Error("client-side search became unusable after malformed JSON");
      }
      return "malformed data rejected; pre-rendered products and search remain usable";
    } finally {
      await context.close();
    }
  });

  await check("reliability/unavailable catalogue API does not break the page", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      let intercepted = 0;
      await page.route("**/assets/data/products.json", async route => {
        intercepted += 1;
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ error: "service_unavailable", message: "Temporarily unavailable" })
        });
      });
      await goto(page, BASE + "/en/products");
      const status = await page.evaluate(async () => {
        const response = await fetch("/assets/data/products.json", { cache: "no-store" });
        return response.status;
      });
      if (status !== 503 || !intercepted) throw new Error("could not verify injected HTTP 503 response");
      if ((await page.locator("#product-grid .product-card").count()) < 1) {
        throw new Error("static products disappeared when the data endpoint returned 503");
      }
      await page.locator("#searchInput").fill("69050050");
      await page.waitForTimeout(350);
      if (!(await page.locator("#product-grid").innerText()).includes("69050050")) {
        throw new Error("catalogue search stopped working during an API outage");
      }
      return "HTTP 503 confirmed; static catalogue and client-side search remain usable";
    } finally {
      await context.close();
    }
  });

  await check("reliability/broken product images fall back without disabling purchase or RFQ", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      let interceptedMainImage = false;

      // Fail every packaged image for only this product before navigation.
      // This catches the initial request and any retry, without relying on
      // cache state, srcset selection, reload timing or URL-pattern quirks.
      await page.route("**/assets/images/products/SVKS000006/**", async route => {
        const url = new URL(route.request().url());
        if (url.pathname.endsWith("/1.webp")) interceptedMainImage = true;
        await route.fulfill({
          status: 404,
          contentType: "image/webp",
          body: "deterministic PDP image failure fixture"
        });
      });

      await goto(page, BASE + "/en/products/10-x-15-nut");
      const image = page.locator("#pdpMainImage");
      await page.waitForFunction(() => {
        const element = document.querySelector("#pdpMainImage");
        return element &&
          (element.getAttribute("src") || "").endsWith("/assets/images/placeholder.webp") &&
          element.complete && element.naturalWidth > 0;
      }, null, { timeout: 8000 });

      if (!interceptedMainImage) {
        throw new Error("the deterministic PDP main-image 404 fixture was not triggered");
      }
      const fallback = await image.evaluate(element => ({
        src: element.getAttribute("src") || "",
        width: element.naturalWidth,
        complete: element.complete
      }));
      if (!fallback.src.endsWith("/assets/images/placeholder.webp") || !fallback.complete || fallback.width < 1) {
        throw new Error("failed product image did not load the valid placeholder");
      }
      if (!(await page.locator(".pdp-title").innerText()).includes("10 x 1.5 Nut")) {
        throw new Error("product content disappeared when its image failed");
      }

      await page.evaluate(() => {
        localStorage.removeItem("souviks_rfq_guest");
        localStorage.removeItem("souviks_purchase_cart_v1");
      });

      const purchaseButton = page.locator(".pdp-add-to-purchase-cart");
      if (!(await purchaseButton.count())) {
        throw new Error("priced PDP is missing Add to Cart after the product image fails");
      }
      if (await page.locator(".pdp-rfq-btn, .pdp-remove-btn").count()) {
        throw new Error("legacy RFQ cart controls appeared after the product image failed");
      }
      await page.locator("#pdpQty").fill("2");
      const productId = await purchaseButton.getAttribute("data-id");
      await purchaseButton.click();
      const saved = await page.evaluate(() => {
        const raw = localStorage.getItem("souviks_purchase_cart_v1");
        return raw ? JSON.parse(raw) : [];
      });
      const item = Array.isArray(saved) ? saved.find(entry => String(entry.productId) === String(productId)) : null;
      if (Number(item?.quantity) !== 2) {
        throw new Error("Add to Cart stopped working after image failures; quantity=" + item?.quantity);
      }
      return "image fallback remained usable; priced product Add to Cart stored quantity=2 and RFQ stayed hidden";
    } finally {
      await context.close();
    }
  });

  await check("reliability/missing brand logo falls back to loaded placeholder", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      let interceptedLogo = false;
      const abcLogoPath = brandLogoPath("abc");
      await page.route(url => url.pathname === abcLogoPath, async route => {
        interceptedLogo = true;
        await route.fulfill({ status: 404, contentType: "image/png", body: "missing brand logo fixture" });
      });
      await goto(page, BASE + "/en/brands/abc");
      const logo = page.locator("#brand-detail .brand-logo img");
      await logo.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const image = document.querySelector("#brand-detail .brand-logo img");
        return image && image.dataset.souviksImageFallback === "done" &&
          (image.getAttribute("src") || "").endsWith("/assets/images/placeholder.webp") &&
          image.complete && image.naturalWidth > 0 && !image.hidden &&
          getComputedStyle(image).visibility === "visible";
      }, null, { timeout: 8000 });
      if (!interceptedLogo) throw new Error("brand logo 404 was not injected");
      if ((await logo.getAttribute("src") || "").endsWith("/assets/images/placeholder.webp") === false) {
        throw new Error("brand logo was not switched to the shared placeholder");
      }
      const imageState = await logo.evaluate(image => ({
        complete: image.complete, width: image.naturalWidth, hidden: image.hidden,
        visibility: getComputedStyle(image).visibility
      }));
      if (!imageState.complete || imageState.width < 1 || imageState.hidden || imageState.visibility !== "visible") {
        throw new Error("brand placeholder did not render correctly: " + JSON.stringify(imageState));
      }
      if (!(await page.locator("#brand-detail .brand-info h1").innerText()).includes("ABC")) {
        throw new Error("brand heading disappeared when the logo failed");
      }
      if ((await page.locator(".entity-product-galleries .product-card").count()) < 1) {
        throw new Error("brand product gallery disappeared when the logo failed");
      }
      return "logo 404 recovered to a loaded placeholder; brand heading and product gallery remain available";
    } finally {
      await context.close();
    }
  });

  await check("reliability/missing brand logo and missing placeholder hide broken image", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      const abcLogoPath = brandLogoPath("abc");
      await page.route(url => url.pathname === abcLogoPath, async route => {
        await route.fulfill({ status: 404, contentType: "image/png", body: "missing brand logo fixture" });
      });
      await page.route("**/assets/images/placeholder.webp", async route => {
        await route.fulfill({ status: 404, contentType: "image/webp", body: "missing placeholder fixture" });
      });
      await goto(page, BASE + "/en/brands/abc");
      await page.locator("#brand-detail .brand-logo img").scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const image = document.querySelector("#brand-detail .brand-logo img");
        return image && image.dataset.souviksImageFallback === "done" && image.hidden;
      }, null, { timeout: 8000 });
      const imageState = await page.locator("#brand-detail .brand-logo img").evaluate(image => ({
        src: image.getAttribute("src") || "", hidden: image.hidden,
        visibility: getComputedStyle(image).visibility
      }));
      if (!imageState.src.endsWith("/assets/images/placeholder.webp") || !imageState.hidden || imageState.visibility !== "hidden") {
        throw new Error("failed placeholder was not hidden safely: " + JSON.stringify(imageState));
      }
      if (!(await page.locator("#brand-detail .brand-info h1").innerText()).includes("ABC")) {
        throw new Error("brand heading disappeared when both logo and placeholder failed");
      }
      if ((await page.locator(".entity-product-galleries .product-card").count()) < 1) {
        throw new Error("brand product gallery disappeared when both logo and placeholder failed");
      }
      return "failed logo and failed placeholder hidden safely; brand content remains available";
    } finally {
      await context.close();
    }
  });
  await check("authentication/social providers render below email/password in all locales", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      for (const lang of ["en", "hi", "bn"]) {
        await goto(page, BASE + "/" + lang + "/login?auth=login");
        const loginForm = page.locator("#authModalLoginForm");
        const providerButtons = loginForm.locator("[data-auth-provider]");
        await providerButtons.first().waitFor({ state: "visible", timeout: 8000 });
        const providers = await providerButtons.evaluateAll(buttons => buttons.map(button => ({
          provider: button.dataset.authProvider,
          visibleSymbol: button.innerText.trim(),
          accessibleName: button.getAttribute("aria-label") || "",
          tooltip: button.getAttribute("title") || ""
        })));
        if (providers.map(button => button.provider).join(",") !== "google,x") {
          throw new Error(lang + " login provider order was " + providers.map(button => button.provider).join(","));
        }
        if (providers.some(button => !button.visibleSymbol || button.visibleSymbol.length > 2 || !button.accessibleName || button.tooltip)) {
          throw new Error(lang + " social buttons must show symbols only, retain accessible names and omit visible label tooltips");
        }
        const formOrder = await loginForm.evaluate(form => {
          const actions = form.querySelector(".auth-form-actions");
          const social = form.querySelector(".auth-social-options");
          const accountSwitch = form.querySelector(".auth-modal-switch");
          return !!actions && !!social && !!accountSwitch &&
            !!(actions.compareDocumentPosition(social) & Node.DOCUMENT_POSITION_FOLLOWING) &&
            !!(social.compareDocumentPosition(accountSwitch) & Node.DOCUMENT_POSITION_FOLLOWING);
        });
        if (!formOrder) throw new Error(lang + " social options are not between primary sign-in and account switch");
        await page.locator('[data-auth-tab="register"]').first().click();
        const registerProviders = page.locator("#authModalRegisterForm [data-auth-provider]");
        await registerProviders.first().waitFor({ state: "visible", timeout: 3000 });
        const registerOrder = await registerProviders.evaluateAll(buttons => buttons.map(button => button.dataset.authProvider));
        if (registerOrder.join(",") !== "google,x") {
          throw new Error(lang + " registration provider order was " + registerOrder.join(","));
        }
      }
      return "Google and X render in order below the email/password form in English, Hindi and Bengali";
    } finally {
      await context.close();
    }
  });

  await check("reliability/authentication HTTP 503 shows service-unavailable feedback", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      const runtimeErrors = [];
      page.on("pageerror", error => runtimeErrors.push(error?.message || String(error)));
      await goto(page, BASE + "/en/login?auth=login");
      await page.route("**/auth/v1/token*", async route => {
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ message: "Authentication service temporarily unavailable" })
        });
      });
      await page.locator("#authModalLoginEmail").fill("regression@example.invalid");
      await page.locator("#authModalLoginPassword").fill("not-a-real-password");
      await page.locator('#authModalLoginForm button[type="submit"]').click();
      await page.waitForFunction(() => /authentication service is unavailable/i.test(
        document.querySelector("#authModalLoginStatus")?.textContent || ""
      ), null, { timeout: 8000 });
      const message = (await page.locator("#authModalLoginStatus").innerText()).trim();
      if (/invalid email or password/i.test(message)) throw new Error("service outage was reported as invalid credentials");
      if (runtimeErrors.length) throw new Error("uncaught browser error: " + runtimeErrors[0]);
      if (await page.locator('#authModalLoginForm button[type="submit"]').isDisabled()) {
        throw new Error("login submit button remained disabled after service failure");
      }
      return message;
    } finally {
      await context.close();
    }
  });

  await check("reliability/authentication network failure gives retry guidance", async () => {
    const context = await contextFor("desktop");
    try {
      const page = await context.newPage();
      page.__view = "desktop";
      await goto(page, BASE + "/en/login?auth=login");
      await page.route("**/auth/v1/token*", async route => route.abort("failed"));
      await page.locator("#authModalLoginEmail").fill("regression@example.invalid");
      await page.locator("#authModalLoginPassword").fill("not-a-real-password");
      await page.locator('#authModalLoginForm button[type="submit"]').click();
      await page.waitForFunction(() => /unable to connect to the authentication service/i.test(
        document.querySelector("#authModalLoginStatus")?.textContent || ""
      ), null, { timeout: 8000 });
      const message = (await page.locator("#authModalLoginStatus").innerText()).trim();
      if (await page.locator('#authModalLoginForm button[type="submit"]').isDisabled()) {
        throw new Error("login submit button remained disabled after network failure");
      }
      return message;
    } finally {
      await context.close();
    }
  });

  if (["127.0.0.1", "localhost"].includes(new URL(BASE).hostname)) {
    await check("reliability/static server 500 response is understandable", async () => {
      const context = await browser.newContext();
      try {
        const response = await context.request.get(BASE + "/en/%E0%A4%A", { timeout: 10000 });
        if (response.status() !== 500) {
          throw new Error("malformed percent-encoding returned HTTP " + response.status() + " instead of 500");
        }
        if (!/internal server error/i.test(await response.text())) {
          throw new Error("500 response did not return a safe failure message");
        }
        return "HTTP 500 and generic error message confirmed on the local static regression server";
      } finally {
        await context.close();
      }
    });
  } else {
    record("reliability/static server 500 response", "SKIP", "Production static hosting does not expose the local Node error handler.");
  }

  // Feature matrix: product catalogue, PDP, and guest RFQ in every language + viewport.
  for (const view of Object.keys(VIEWS)) {
    for (const lang of LANGS) {
      const context = await contextFor(view);
      const page = await context.newPage();
      page.__view = view;

      // Product listing + filters + pagination + search + save gate + checkout actions
      await check(`${view}/${lang}/product listing cards`, async () => {
        await goto(page, BASE + langPath(lang, "products"));
        const cards = page.locator("#product-grid .product-card");
        const count = await cards.count();
        if (count !== 20) throw new Error(`expected 20 product cards on the initial page, found ${count}`);
        return `${count} cards; first-page cap confirmed`;
      });

      await check(`${view}/${lang}/priced cards use quantity + cart, not RFQ`, async () => {
        const cards = page.locator("#product-grid .product-card");
        const pricedCard = page.locator("#product-grid .product-card:has([data-product-quantity])").first();
        if (!(await pricedCard.count())) throw new Error("priced product card has no quantity control");
        if (!(await pricedCard.locator(".add-to-purchase-cart").count())) {
          throw new Error("priced product card has no Add to Cart action");
        }
        if (await pricedCard.locator(".add-to-cart").count()) {
          throw new Error("priced product card still exposes the retired RFQ action");
        }
        const input = pricedCard.locator("[data-product-quantity]");
        await input.fill("2");
        await page.evaluate(() => localStorage.removeItem("souviks_purchase_cart_v1"));
        await pricedCard.locator(".add-to-purchase-cart").click();
        const productId = await pricedCard.locator(".add-to-purchase-cart").getAttribute("data-id");
        const stored = await page.evaluate(() => {
          const raw = localStorage.getItem("souviks_purchase_cart_v1");
          return raw ? JSON.parse(raw) : [];
        });
        const item = stored.find(entry => String(entry.productId) === String(productId));
        await page.evaluate(() => localStorage.removeItem("souviks_purchase_cart_v1"));
        if (Number(item?.quantity) !== 2) throw new Error(`selected quantity wasn't added to cart: ${item?.quantity}`);
        return "priced card has quantity selector, purchase cart action, and no RFQ control";
      });

      await check(`${view}/${lang}/product listing images load`, async () => {
        const images = page.locator("#product-grid .product-card img");
        const count = await images.count();
        if (count < 1) throw new Error("product listing images missing");
        const sampleCount = Math.min(count, 5);
        for (let i = 0; i < sampleCount; i++) {
          let state = null;
          let lastDetachError = null;
          for (let attempt = 0; attempt < 3; attempt++) {
            // Product-card hydration and lazy-image layout can replace a card
            // between locating it and scrolling. Re-resolve the locator after
            // a transient detach rather than failing a healthy listing.
            const image = page.locator("#product-grid .product-card img").nth(i);
            try {
              await image.waitFor({ state: "attached", timeout: 5000 });
              await image.scrollIntoViewIfNeeded({ timeout: 5000 });
              state = await page.locator("#product-grid .product-card img").nth(i).evaluate(async element => {
                if (!element.complete) {
                  await new Promise(resolve => {
                    element.addEventListener("load", resolve, { once: true });
                    element.addEventListener("error", resolve, { once: true });
                    setTimeout(resolve, 4000);
                  });
                }
                return {
                  src: element.getAttribute("src") || "",
                  width: element.naturalWidth,
                  complete: element.complete
                };
              });
              lastDetachError = null;
              break;
            } catch (error) {
              if (!/not attached|detached|not stable/i.test(String(error))) throw error;
              lastDetachError = error;
              await page.waitForTimeout(150);
            }
          }
          if (!state) {
            throw lastDetachError || new Error(`image ${i + 1} could not be inspected after retries`);
          }
          if (!state.complete || state.width < 1) {
            throw new Error(`image ${i + 1} failed to load: ${state.src}`);
          }
        }
        return `${sampleCount} product images loaded`;
      });

      await check(`${view}/${lang}/product filters`, async () => {
        await waitForProductListingReady(page);
        for (const selector of ["#brandFilter", "#categoryFilter"]) {
          const select = page.locator(selector);
          if (!(await select.count())) throw new Error(`${selector} missing`);
          const options = await select.locator("option").count();
          if (options < 2) throw new Error(`${selector} has <2 options`);
          const value = await select.locator("option").nth(1).getAttribute("value");
          if (!value) throw new Error(`${selector} first real option empty`);
          await select.selectOption(value);
          await page.waitForTimeout(350);
          if ((await page.locator("#product-grid .product-card").count()) < 1) {
            throw new Error(`${selector} produced no cards`);
          }
          await select.selectOption("");
          await page.waitForTimeout(250);
        }
      });

      await check(`${view}/${lang}/product pagination`, async () => {
        await waitForProductListingReady(page);
        const next = page.locator("#pagination .pagination-next");
        const status = page.locator("#pagination .pagination-status");
        if (!(await next.count()) || !(await status.count())) throw new Error("pagination controls missing");
        const before = await status.innerText();
        await next.click();
        await page.waitForTimeout(250);
        const after = await status.innerText();
        if (before === after) throw new Error("next page did not change");
        await page.locator("#pagination .pagination-prev").click();
        await page.waitForTimeout(250);
        return `${before} -> ${after}`;
      });

      await check(`${view}/${lang}/product search`, async () => {
        await waitForProductListingReady(page);
        const input = page.locator("#searchInput");
        await input.fill("69050050");
        await page.waitForTimeout(300);
        const cards = page.locator("#product-grid .product-card");
        const text = await page.locator("#product-grid").innerText();
        if ((await cards.count()) < 1 || !text.includes("69050050")) {
          throw new Error("part-number search did not find 69050050");
        }
        await input.fill("");
        return "69050050 found";
      });

      await check(`${view}/${lang}/save product auth gate`, async () => {
        const button = page.locator("[data-saved-product-id]").first();
        if (!(await button.count())) throw new Error("save product control missing");
        await button.click();
        await page.waitForTimeout(400);
        const url = page.url();
        const modalVisible = await page.locator("#authModal").isVisible().catch(() => false);
        if (!modalVisible && !/\/login(?:\?|$)/.test(url)) {
          throw new Error(`anonymous save did not open auth gate: ${url}`);
        }
        return modalVisible ? "auth modal opened" : "login route opened";
      });

      await page.goto(BASE + langPath(lang, "products"), { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);
      await page.goto(BASE + langPath(lang, "products"), { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(400);
      await page.evaluate(() => {
        localStorage.removeItem("souviks_rfq_guest");
        localStorage.removeItem("souviks_purchase_cart_v1");
      });

      await check(view + "/" + lang + "/unpriced product requests a part directly", async () => {
        const requestLink = page.locator("#product-grid .product-card .product-request-part-link").first();
        if (!(await requestLink.count())) {
          return "no unpriced item appears on the first listing page; an unpriced PDP is tested below";
        }
        const card = requestLink.locator("xpath=ancestor::article[contains(@class, 'product-card')]");
        if (await card.locator("[data-product-quantity], .add-to-purchase-cart").count()) {
          throw new Error("unpriced product incorrectly exposes checkout quantity or Add to Cart");
        }
        const href = await requestLink.getAttribute("href");
        if (!href || !href.includes("/request-part?")) {
          throw new Error("unpriced product does not link to the prefilled Request a Part form");
        }
        const requestUrl = new URL(href, BASE);
        if (!requestUrl.searchParams.get("product_id") && !requestUrl.searchParams.get("part_number")) {
          throw new Error("Request a Part link omits the product identity");
        }
        await requestLink.click();
        await page.waitForURL(url => url.pathname === "/" + lang + "/request-part", { timeout: 10000 });
        const requirement = await page.locator("#requirement").inputValue();
        if (!/confirm the current selling price and availability/i.test(requirement)) {
          throw new Error("Request a Part form did not prefill the selected item");
        }
        const legacyRfq = await page.evaluate(() => {
          const raw = localStorage.getItem("souviks_rfq_guest");
          return raw ? JSON.parse(raw) : [];
        });
        if (legacyRfq.length) throw new Error("unpriced product entered the retired RFQ basket");
        return "unpriced product opens a prefilled Request a Part form without entering a basket";
      });

      await check(view + "/" + lang + "/checkout Cart quantity and removal", async () => {
        await goto(page, BASE + langPath(lang, "products/" + PRODUCT_SLUG));
        await page.evaluate(() => {
          localStorage.removeItem("souviks_rfq_guest");
          localStorage.removeItem("souviks_purchase_cart_v1");
        });
        await page.waitForTimeout(300);
        const quantityInput = page.locator("#pdpQty");
        const addButton = page.locator(".pdp-add-to-purchase-cart");
        if (!(await addButton.count())) throw new Error("priced PDP is missing Add to Cart");
        const productId = await addButton.getAttribute("data-id");
        if (!productId) throw new Error("priced PDP Add to Cart action has no product ID");
        await quantityInput.fill("2");
        await addButton.click();
        await page.waitForFunction(id => {
          const raw = localStorage.getItem("souviks_purchase_cart_v1");
          const items = raw ? JSON.parse(raw) : [];
          return items.some(item => String(item.productId) === String(id) && Number(item.quantity) === 2);
        }, productId, { timeout: 5000 });

        await goto(page, BASE + langPath(lang, "cart"));
        await page.waitForFunction(() => {
          const layout = document.querySelector("#purchase-cart-layout");
          return layout && !layout.hidden && document.querySelector("[data-cart-increase]");
        }, null, { timeout: 10000 });
        const quantityLabel = page.locator(".purchase-cart-item .purchase-cart-quantity span").first();
        if ((await quantityLabel.innerText()).trim() !== "2") {
          throw new Error("Cart did not render the selected PDP quantity");
        }

        await page.locator('[data-cart-increase="' + productId + '"]').click();
        await page.waitForFunction(id => {
          const raw = localStorage.getItem("souviks_purchase_cart_v1");
          const items = raw ? JSON.parse(raw) : [];
          return Number(items.find(item => String(item.productId) === String(id))?.quantity) === 3;
        }, productId, { timeout: 5000 });
        if ((await quantityLabel.innerText()).trim() !== "3") throw new Error("Cart increase control did not update its displayed quantity");

        await page.locator('[data-cart-decrease="' + productId + '"]').click();
        await page.waitForFunction(id => {
          const raw = localStorage.getItem("souviks_purchase_cart_v1");
          const items = raw ? JSON.parse(raw) : [];
          return Number(items.find(item => String(item.productId) === String(id))?.quantity) === 2;
        }, productId, { timeout: 5000 });

        await page.locator('[data-cart-remove="' + productId + '"]').click();
        await page.waitForFunction(() => {
          const raw = localStorage.getItem("souviks_purchase_cart_v1");
          const items = raw ? JSON.parse(raw) : [];
          const layout = document.querySelector("#purchase-cart-layout");
          const empty = document.querySelector("#purchase-cart-empty");
          return items.length === 0 && layout?.hidden === true && empty?.hidden === false;
        }, null, { timeout: 5000 });
        return "checkout Cart quantity, increment, decrement, removal, and empty state all work";
      });

      // PDP
      await check(`${view}/${lang}/product detail`, async () => {
        await goto(page, BASE + langPath(lang, `products/${PRODUCT_SLUG}`));
        if (!(await page.locator("#product-detail").count())) throw new Error("product detail root missing");
        if (!(await page.locator(".pdp-title").count())) throw new Error("PDP title missing");
      });

      await check(`${view}/${lang}/product gallery`, async () => {
        const thumbs = page.locator(".pdp-thumbnails .pdp-thumb");
        const count = await thumbs.count();
        if (count < 4) throw new Error(`gallery has ${count} thumbnails`);
        const main = page.locator("#pdpMainImage");
        const before = await main.getAttribute("src");
        await thumbs.nth(1).click();
        await page.waitForTimeout(250);
        const after = await main.getAttribute("src");
        if (before === after) throw new Error("main image did not change");
        return `4+ thumbnails; main image changed`;
      });

      await check(`${view}/${lang}/related products`, async () => {
        const count = await page.locator(".pdp-related-slider-main .product-card").count();
        if (count < 1) throw new Error("related products empty");
        return `${count} related`;
      });

      await check(`${view}/${lang}/frequently used products`, async () => {
        const count = await page.locator(".pdp-frequent-slider .product-card").count();
        if (count < 1) throw new Error("frequently used products empty");
        return `${count} frequently used`;
      });

      await check(`${view}/${lang}/entity gallery missing-image fallback loads`, async () => {
        await goto(page, BASE + langPath(lang, "brands/bapi"));
        const galleryImages = page.locator(".entity-product-galleries img");
        if ((await galleryImages.count()) < 1) {
          throw new Error("brand product gallery has no images");
        }

        const targetImage = galleryImages.first();
        await targetImage.scrollIntoViewIfNeeded();
        const brokenUrl = await targetImage.evaluate(image => {
          const url = new URL(image.getAttribute("src") || image.src, window.location.href);
          url.searchParams.set("souviks-regression-missing-image", "1");
          return url.href;
        });
        let interceptedBrokenImage = false;
        await page.route(brokenUrl, async route => {
          interceptedBrokenImage = true;
          await route.fulfill({
            status: 404,
            contentType: "image/webp",
            body: "deterministic missing-image fixture"
          });
        });
        await targetImage.evaluate((image, url) => {
          image.removeAttribute("srcset");
          image.removeAttribute("sizes");
          delete image.dataset.souviksImageFallback;
          delete image.dataset.souviksFallbackApplied;
          image.src = url;
        }, brokenUrl);

        const targetHandle = await targetImage.elementHandle();
        await page.waitForFunction(image =>
          image &&
          image.dataset.souviksImageFallback === "done" &&
          (image.getAttribute("src") || "").endsWith("/assets/images/placeholder.webp") &&
          image.complete && image.naturalWidth > 0 &&
          !image.hidden && getComputedStyle(image).visibility === "visible"
        , targetHandle, { timeout: 8000 });

        if (!interceptedBrokenImage) {
          throw new Error("the targeted gallery-image 404 fixture was not triggered");
        }
        const state = await targetImage.evaluate(image => ({
          src: image.getAttribute("src") || "",
          width: image.naturalWidth,
          complete: image.complete,
          hidden: image.hidden,
          visibility: getComputedStyle(image).visibility,
          fallbackApplied: image.dataset.souviksImageFallback || ""
        }));
        if (!state || !state.src.endsWith("/assets/images/placeholder.webp")) {
          throw new Error("injected image failure did not switch to the shared placeholder");
        }
        if (!state.complete || state.width < 1 || state.fallbackApplied !== "done") {
          throw new Error("fallback image failed to load: " + JSON.stringify(state));
        }
        return "injected a real product-image 404; shared placeholder loaded; gallery remained usable";
      });

      await check(view + "/" + lang + "/priced PDP uses checkout Cart and unpriced PDP requests a part", async () => {
        await goto(page, BASE + langPath(lang, "products/" + PRODUCT_SLUG));
        await page.evaluate(() => {
          localStorage.removeItem("souviks_rfq_guest");
          localStorage.removeItem("souviks_purchase_cart_v1");
        });
        await page.waitForTimeout(500);

        const qty = page.locator("#pdpQty");
        await qty.fill("2");
        await page.locator(".pdp-qty-plus").click();
        if ((await qty.inputValue()) !== "3") throw new Error("PDP quantity selector did not retain quantity 3");

        const purchaseButton = page.locator(".pdp-add-to-purchase-cart");
        if (!(await purchaseButton.count())) throw new Error("priced PDP is missing Add to Cart");
        if (await page.locator(".pdp-rfq-btn, .pdp-remove-btn").count()) {
          throw new Error("priced PDP still exposes the discontinued RFQ-cart controls");
        }
        await purchaseButton.click();
        const cartState = await page.evaluate(() => {
          const raw = localStorage.getItem("souviks_purchase_cart_v1");
          const items = raw ? JSON.parse(raw) : [];
          return {
            quantity: Number(items?.[0]?.quantity || 0),
            count: items.length,
            rfqCount: (() => {
              const rfqRaw = localStorage.getItem("souviks_rfq_guest");
              return rfqRaw ? JSON.parse(rfqRaw).length : 0;
            })()
          };
        });
        if (cartState.count !== 1 || cartState.quantity !== 3) {
          throw new Error("checkout cart quantity mismatch: " + JSON.stringify(cartState));
        }
        if (cartState.rfqCount !== 0) throw new Error("priced product was added to the legacy RFQ basket");

        const unpricedSlug = await page.evaluate(async () => {
          const response = await fetch("/assets/data/catalogue-index.json", { cache: "no-store" });
          if (!response.ok) throw new Error("catalogue index returned HTTP " + response.status);
          const products = await response.json();
          const product = products.find(item => {
            if (!item || item.active === false || !item.id || !item.slug) return false;
            const price = Number(item.selling_price);
            return !Number.isFinite(price) || price <= 0;
          });
          return product?.slug || "";
        });
        if (!unpricedSlug) throw new Error("no active unpriced product found for Request a Part test");
        await goto(page, BASE + langPath(lang, "products/" + unpricedSlug));

        const requestLink = page.locator(".pdp-request-part-link");
        if (!(await requestLink.count())) throw new Error("unpriced PDP is missing its direct Request a Part link");
        if (await page.locator(".pdp-add-to-purchase-cart, .pdp-rfq-btn").count()) {
          throw new Error("unpriced PDP incorrectly exposes checkout or RFQ-cart controls");
        }
        const requestHref = await requestLink.getAttribute("href");
        if (!requestHref?.includes("/request-part?")) {
          throw new Error("unpriced PDP Request a Part link does not carry the selected product");
        }
        await requestLink.click();
        await page.waitForURL(url => url.pathname === "/" + lang + "/request-part", { timeout: 10000 });
        const requirement = await page.locator("#requirement").inputValue();
        if (!/confirm the current selling price and availability/i.test(requirement)) {
          throw new Error("Request a Part form did not prefill the selected unpriced product");
        }
        const rfqRaw = await page.evaluate(() => localStorage.getItem("souviks_rfq_guest"));
        if (rfqRaw && JSON.parse(rfqRaw).length) {
          throw new Error("unpriced product entered the legacy RFQ basket");
        }
        await page.evaluate(() => {
          localStorage.removeItem("souviks_rfq_guest");
          localStorage.removeItem("souviks_purchase_cart_v1");
        });
        return "priced PDP uses checkout Cart; unpriced PDP prefills Request a Part";
      });

      // Forms
      await check(`${view}/${lang}/Request a Part form`, async () => {
        await goto(page, BASE + langPath(lang, "request-part"));
        await page.locator("#requestPartForm").locator("#name").fill("Regression Test");
        await page.locator("#requestPartForm").locator("#phone").fill("9000000000");
        await page.locator("#requestPartForm").locator("#requirement").fill("Regression test request");
        await page.route("**/api.emailjs.com/**", route =>
          route.fulfill({ status: 200, contentType: "application/json", body: "{}" })
        );
        await page.locator("#requestPartForm button[type=submit]").click();
        await page.waitForTimeout(500);
        const body = await page.locator("body").innerText();
        if (!/success|submitted|received|thank/i.test(body)) throw new Error("request-part success feedback missing");
        await page.unroute("**/api.emailjs.com/**");
      });

      await check(`${view}/${lang}/Request a Part saves when EmailJS is unavailable`, async () => {
        await goto(page, BASE + langPath(lang, "request-part"));
        let recordCalled = false;
        await page.route("**/rest/v1/rpc/record_website_lead_details", async route => {
          recordCalled = true;
          await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ recorded: true }) });
        });
        try {
          await page.evaluate(() => {
            window.__requestPartEmailFailed = false;
            window.emailjs.send = async () => {
              window.__requestPartEmailFailed = true;
              throw new Error("Regression-only EmailJS outage");
            };
          });
          await page.locator("#requestPartForm #name").fill("Regression Test");
          await page.locator("#requestPartForm #phone").fill("9000000000");
          await page.locator("#requestPartForm #requirement").fill("Regression fallback request");
          await page.locator("#requestPartForm button[type=submit]").click();
          const modal = page.locator(".lead-success-modal");
          await modal.waitFor({ state: "visible", timeout: 10000 });
          const modalText = await modal.innerText();
          const emailFailed = await page.evaluate(() => window.__requestPartEmailFailed === true);
          if (!recordCalled) throw new Error("first-party lead RPC was not called");
          if (!emailFailed) throw new Error("EmailJS failure path was not exercised");
          if (!/email notification could not be confirmed/i.test(modalText)) {
            throw new Error("customer was not told that email notification could not be confirmed");
          }
          if (!(await modal.locator('a[href^="https://wa.me/"]').count())) {
            throw new Error("WhatsApp follow-up link is missing from the accepted-lead confirmation");
          }
          return "CRM lead is accepted and reference/WhatsApp confirmation is shown when EmailJS fails";
        } finally {
          await page.unroute("**/rest/v1/rpc/record_website_lead_details");
        }
      });

      await check(`${view}/${lang}/Contact form`, async () => {
        await goto(page, BASE + langPath(lang, "contact"));
        const form = page.locator("form").first();
        if (!(await form.count())) throw new Error("contact form missing");
        const required = await form.locator("[required]").count();
        if (required < 1) throw new Error("contact form has no required fields");
        await page.route("**/api.emailjs.com/**", route =>
          route.fulfill({ status: 200, contentType: "application/json", body: "{}" })
        );
        await form.locator("#contactName").fill("Regression Test");
        await form.locator("#contactPhone").fill("9000000000");
        await form.locator("#contactMessage").fill("Regression test enquiry");
        await form.locator("button[type=submit]").click();
        await page.waitForTimeout(500);
        const body = await page.locator("body").innerText();
        if (!/success|submitted|received|thank/i.test(body)) throw new Error("contact success feedback missing");
        await page.unroute("**/api.emailjs.com/**");
      });

      // Auth forms: exercise form presence + native required constraints without logging in.
      for (const [label, route, formSelector] of [
        ["Login form", "login", "form"],
        ["Registration form", "register", "form"],
        ["Forgot Password form", "forgot-password", "form"],
        ["Reset Password form", "reset-password", "form"],
      ]) {
        await check(`${view}/${lang}/${label}`, async () => {
          await goto(page, BASE + langPath(lang, route));
          const form = page.locator(formSelector).first();
          if (!(await form.count())) throw new Error("form missing");
          const required = await form.locator("[required]").count();
          if (required < 1) throw new Error("no required fields");
          const valid = await form.evaluate(node => node.checkValidity());
          if (valid) throw new Error("empty auth form unexpectedly valid");
        });
      }

      // Match account views by their shared class/data contract instead of
      // hard-coding <div>; some real views are <section> elements.
      const accountViewSelectors = [
        ["account", "#accountDashboardTitle"],
        ["rfq", "#accountRfqSummary"],
        ["inquiries", "#accountInquiries"],
        ["saved", "#accountSavedList"],
        ["vehicles", "#accountVehiclesList"],
      ];

      for (const [viewName, childSelector] of accountViewSelectors) {
        await check(`${view}/${lang}/account ${viewName} template structure`, async () => {
          const response = await page.request.get(
            BASE + langPath(lang, `account?view=${viewName}`),
            { timeout: 30000 }
          );
          const status = response.status();
          if (!status || status >= 400) throw new Error(`HTTP ${status || "unknown"}`);

          const source = await response.text();
          const structure = await page.evaluate(({ html, viewName, childSelector }) => {
            const documentCopy = new DOMParser().parseFromString(html, "text/html");
            const section = documentCopy.querySelector(`.account-view[data-account-view="${viewName}"]`);
            return {
              element: section?.tagName?.toLowerCase() || "",
              childExists: Boolean(section?.querySelector(childSelector)),
              heading: section?.querySelector("h1, h2, h3")?.textContent?.trim() || "",
            };
          }, { html: source, viewName, childSelector });

          if (!structure.element) throw new Error("account view element missing from template");
          if (!structure.childExists) throw new Error(`required view selector missing: ${childSelector}`);
          if (!structure.heading) throw new Error("account view heading missing");
          return `<${structure.element}> with ${childSelector}; HTTP ${status}`;
        });
      }

      await check(`${view}/${lang}/anonymous account sign-in gate`, async () => {
        const gatePage = await context.newPage();
        gatePage.__view = view;
        try {
          await goto(gatePage, BASE + langPath(lang, "account?view=inquiries"));
          await gatePage.waitForURL(url => url.pathname === langPath(lang, "login"), { timeout: 10000 });
          const redirect = new URL(gatePage.url()).searchParams.get("redirect") || "";
          if (!redirect.startsWith(langPath(lang, "account") + "?view=inquiries")) {
            throw new Error(`sign-in redirect target was not preserved: ${redirect}`);
          }
          return `redirected to ${langPath(lang, "login")} with the requested account view retained`;
        } finally {
          await gatePage.close();
        }
      });

      await check(`${view}/${lang}/authenticated account views render and stay owner-scoped`, async () => {
        const accountContext = await contextFor(view, true);
        await mockAuthenticatedAccountApi(accountContext);
        const accountPage = await accountContext.newPage();
        accountPage.__view = view;
        const accountRequests = [];
          // Collect browser exceptions for the entire authenticated view flow, not just navigation.
          const accountRuntimeErrors = [];
          accountPage.on("pageerror", error => accountRuntimeErrors.push(error?.message || String(error)));
          accountPage.on("console", message => {
            if (message.type() === "error" && /uncaught|uncaught exception|uncaught error/i.test(message.text())) {
              accountRuntimeErrors.push(message.text());
            }
          });
        accountPage.on("request", request => {
          const url = new URL(request.url());
          if (!/\/rest\/v1\/(profiles|rfqs|rfq_items|saved_products|customer_vehicles)$/i.test(url.pathname)) return;
          accountRequests.push({
            method: request.method(),
            table: url.pathname.split("/").pop(),
            params: url.searchParams,
          });
        });

        try {
          for (const [viewName, renderedSelector, expectedText] of [
            ["account", "#accountDashboardTitle", "Regression Test"],
            ["rfq", "#accountRfqSummary", ""],
            ["inquiries", ".account-inquiry-card", "RFQ-REGRESSION-001"],
            ["saved", ".account-saved-card", "Regression Test Part"],
            ["vehicles", ".account-vehicle-card", "Regression Truck"],
          ]) {
            await goto(accountPage, BASE + langPath(lang, `account?view=${viewName}`));
            await accountPage.locator("body.account-authenticated").waitFor({ state: "attached", timeout: 10000 });
            const viewElement = accountPage.locator(`.account-view[data-account-view="${viewName}"]`);
            await viewElement.waitFor({ state: "visible", timeout: 8000 });
            if (viewName === "rfq") {
              const successPanel = accountPage.locator("#accountRfqSuccess");
              const panelState = await successPanel.evaluate(element => ({
                hidden: element.hidden,
                display: getComputedStyle(element).display,
              }));
              if (!panelState.hidden || panelState.display !== "none") {
                throw new Error(`RFQ success panel is visible before submission (hidden=${panelState.hidden}, display=${panelState.display})`);
              }
            }
            const rendered = accountPage.locator(renderedSelector).first();
            await rendered.waitFor({ state: "visible", timeout: 8000 });
            if (expectedText && !(await rendered.innerText()).includes(expectedText)) {
              throw new Error(`${viewName} content did not include "${expectedText}"`);
            }
          }

          const translated = await accountPage.evaluate(() => ({
            inquiryLabel: getInquiryTranslation("inquiriesProducts", "missing translation"),
            savedLabel: getAccountSavedTranslation("savedViewProduct", "missing translation"),
            vehicleLabel: getVehicleTranslation("searchVehicle", "missing translation"),
            rfqSummary: getTranslation("accountRfqSummary", "missing translation"),
            rfqEmpty: getTranslation("accountRfqSummaryEmpty", "missing translation"),
            rfqSubmit: getTranslation("rfqSubmit", "missing translation"),
            messageInquiryLabel: document.getElementById("accountMessages")?.dataset?.inquiriesProducts || "",
            messageSavedLabel: document.getElementById("accountMessages")?.dataset?.savedViewProduct || "",
            messageVehicleLabel: document.getElementById("accountMessages")?.dataset?.searchVehicle || "",
            messageRfqSummary: document.getElementById("accountMessages")?.dataset?.accountRfqSummary || "",
            messageRfqEmpty: document.getElementById("accountMessages")?.dataset?.accountRfqSummaryEmpty || "",
            messageRfqSubmit: document.getElementById("accountMessages")?.dataset?.rfqSubmit || "",
          }));
          if (!translated.messageInquiryLabel || translated.inquiryLabel !== translated.messageInquiryLabel) {
            throw new Error("inquiry labels did not resolve from this language's account messages");
          }
          if (!translated.messageSavedLabel || translated.savedLabel !== translated.messageSavedLabel) {
            throw new Error("saved-product labels did not resolve from this language's account messages");
          }
          if (!translated.messageVehicleLabel || translated.vehicleLabel !== translated.messageVehicleLabel) {
            throw new Error("vehicle labels did not resolve from this language's account messages");
          }
          if (!translated.messageRfqSummary || translated.rfqSummary !== translated.messageRfqSummary) {
            throw new Error("RFQ summary did not resolve from this language's account messages");
          }
          if (!translated.messageRfqEmpty || translated.rfqEmpty !== translated.messageRfqEmpty) {
            throw new Error("empty RFQ summary did not resolve from this language's account messages");
          }
          if (!translated.messageRfqSubmit || translated.rfqSubmit !== translated.messageRfqSubmit) {
            throw new Error("RFQ submit label did not resolve from this language's account messages");
          }

          if (accountRuntimeErrors.length) {
            throw new Error("uncaught browser errors while rendering account views: " + accountRuntimeErrors.slice(0, 5).join(" | "));
          }

          for (const table of ["rfqs", "saved_products", "customer_vehicles"]) {
            const queries = accountRequests.filter(request => request.table === table && request.method === "GET");
            if (!queries.length) throw new Error(`no authenticated query observed for ${table}`);
            if (queries.some(request => request.params.get("user_id") !== "eq.regression-test-user")) {
              throw new Error(`${table} query did not constrain results to the authenticated user`);
            }
          }
          const profileQueries = accountRequests.filter(request => request.table === "profiles" && request.method === "GET");
          if (!profileQueries.length || profileQueries.some(request => request.params.get("id") !== "eq.regression-test-user")) {
            throw new Error("profile query did not constrain results to the authenticated user");
          }

          return "overview, RFQ basket, RFQ history, saved products and vehicles rendered with populated fixtures; owner-scoped data requests verified; no uncaught browser errors";
        } finally {
          await accountContext.close();
        }
      });

      await check(`${view}/${lang}/primary navigation dropdown opens and left-click navigates`, async () => {
        const destination = `/${lang}/brands`;
        await goto(page, BASE + langPath(lang, "products"));
        const navigation = page.locator("#mainNavigation");

        if (VIEWS[view].mobileNavigation || VIEWS[view].isMobile) {
          await page.locator("#mobileMenuButton").click();
          await page.waitForFunction(() => document.querySelector("#mainNavigation")?.classList.contains("active"));
        } else if (await navigation.evaluate(element => element.classList.contains("active"))) {
          throw new Error("desktop navigation should not require the mobile-menu active state");
        }

        const shopToggle = navigation.locator("#navDropdownToggle-shop");
        if (!(await shopToggle.count())) throw new Error("Shop dropdown control is missing");
        await shopToggle.click();
        await page.waitForFunction(() => {
          const toggle = document.querySelector("#navDropdownToggle-shop");
          const menu = document.querySelector("#navDropdown-shop");
          return toggle?.getAttribute("aria-expanded") === "true"
            && menu?.closest(".nav-dropdown")?.classList.contains("is-open");
        });

        const link = navigation.locator(`.navigation-menu a[href="${destination}"]`).first();
        if (!(await link.count())) throw new Error("primary navigation Brands link is missing");
        if (!(await link.isVisible())) throw new Error("Brands link is hidden after opening the Shop dropdown");

        await link.click();
        await page.waitForURL(url => url.pathname === destination, { timeout: 10000 });
        return `opened the Shop dropdown and navigated to ${destination}`;
      });

      await check(`${view}/${lang}/Sign Out anonymous state`, async () => {
        const session = await page.evaluate(async () => {
          if (typeof supabaseClient === "undefined") return null;
          const result = await supabaseClient.auth.getUser();
          return result?.data?.user || null;
        }).catch(() => null);
        if (session) throw new Error("unexpected authenticated session in fresh context");
        const logout = page.locator("[data-auth-logout]");
        if (!(await logout.count())) throw new Error("logout control missing");
        return "no authenticated session; logout control present";
      });

      await context.close();
    }
  }

  const outputDir = path.join(process.cwd(), "regression-results");
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, "final-regression-results.json"), JSON.stringify({
    generatedAt: new Date().toISOString(),
    baseUrl: BASE,
    environments: Object.keys(VIEWS).length * LANGS.length,
    passed: results.filter(r => r.status === "PASS").length,
    failed: results.filter(r => r.status === "FAIL").length,
    results,
  }, null, 2));

  const failed = results.filter(r => r.status === "FAIL");
  console.log(`SUMMARY: ${results.length} checks, ${results.length - failed.length} passed, ${failed.length} failed`);
  process.exitCode = failed.length ? 1 : 0;

  await browser.close();
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
  if (browser) browser.close().catch(() => {});
});
