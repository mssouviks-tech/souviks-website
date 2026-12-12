#!/usr/bin/env node

const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const BASE = process.env.REGRESSION_BASE_URL || "http://127.0.0.1:4173";
const LANGUAGES = ["en", "bn", "hi"];
const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, columns: 5 },
  { name: "tablet", width: 768, height: 1024, columns: 2 },
  { name: "mobile", width: 390, height: 844, columns: 2 },
];

async function installDeterministicRoutes(context) {
  await context.route("**/cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "window.emailjs={init:function(){},send:async function(){return {status:200,text:'OK'}}};",
    });
  });

  await context.route("**supabase.co/**", async route => {
    const request = route.request();
    const url = request.url();

    if (/\/auth\/v1\/(user|session)/i.test(url)) {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ error: "not_authenticated", message: "No active session" }),
      });
      return;
    }

    if (/\/rest\/v1\//i.test(url)) {
      const method = request.method();
      const status = method === "POST" ? 201 : method === "DELETE" ? 204 : 200;
      await route.fulfill({
        status,
        contentType: "application/json",
        body: status === 204 ? "" : "[]",
      });
      return;
    }

    if (/\/auth\/v1\//i.test(url)) {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ error: "not_authenticated" }),
      });
      return;
    }

    await route.continue();
  });
}

async function waitForCatalogueReady(page) {
  await page.waitForFunction(() => {
    const hasRealOption = selector => {
      const element = document.querySelector(selector);
      return !!element && Array.from(element.options || []).some(option => String(option.value || "").trim());
    };

    return (
      document.querySelectorAll("#product-grid .product-card").length > 0 &&
      hasRealOption("#brandFilter") &&
      hasRealOption("#categoryFilter") &&
      !!document.querySelector("#pagination .pagination-next") &&
      !!document.querySelector("#pagination .pagination-status")
    );
  }, null, { timeout: 20000 });
}

async function inspectCataloguePage(page, language, viewport) {
  const url = BASE + "/" + language + "/products";
  const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
  assert.ok(response, language + "/" + viewport.name + ": no HTTP response");
  assert.equal(response.status(), 200, language + "/" + viewport.name + ": page did not return HTTP 200");

  await waitForCatalogueReady(page);

  const snapshot = await page.evaluate(() => {
    const grid = document.querySelector("#product-grid");
    const cards = Array.from(grid?.querySelectorAll(":scope > .product-card") || []);
    const firstCard = cards[0];
    const firstImage = firstCard?.querySelector(".product-image-file");
    const gridStyle = grid ? getComputedStyle(grid) : null;
    const cardStyle = firstCard ? getComputedStyle(firstCard) : null;
    const imageFrameStyle = firstCard?.querySelector(".product-image")
      ? getComputedStyle(firstCard.querySelector(".product-image"))
      : null;
    const contentStyle = firstCard?.querySelector(".product-content")
      ? getComputedStyle(firstCard.querySelector(".product-content"))
      : null;
    const filters = document.querySelector(".catalogue-filters");
    const filterWrapper = document.querySelector(".filter-wrapper");

    return {
      gridPresent: Boolean(grid),
      staticRendered: grid?.dataset.staticRendered === "true",
      cardCount: cards.length,
      columns: gridStyle?.gridTemplateColumns
        ? gridStyle.gridTemplateColumns.trim().split(/\s+/).length
        : 0,
      gridDisplay: gridStyle?.display || "",
      gridGap: gridStyle?.columnGap || "",
      cardDisplay: cardStyle?.display || "",
      imageFrameHeight: imageFrameStyle?.height || "",
      contentPadding: contentStyle?.padding || "",
      contentTextAlign: contentStyle?.textAlign || "",
      firstImageSrc: firstImage?.currentSrc || firstImage?.src || "",
      firstImageAlt: firstImage?.alt || "",
      firstTitle: firstCard?.querySelector(".product-title a")?.textContent?.trim() || "",
      firstTitleHref: firstCard?.querySelector(".product-title a")?.getAttribute("href") || "",
      firstBrand: firstCard?.querySelector(".product-brand-label")?.textContent?.trim() || "",
      firstPart: firstCard?.querySelector(".product-part-number")?.textContent?.trim() || "",
      hasPriceBlock: Boolean(firstCard?.querySelector(".product-price")),
      hasCurrentPrice: Boolean(firstCard?.querySelector(".product-price-current")),
      hasQuantityControl: Boolean(firstCard?.querySelector("[data-product-quantity]")),
      hasCartAction: Boolean(firstCard?.querySelector(".add-to-purchase-cart[data-id]")),
      hasRequestPartAction: Boolean(firstCard?.querySelector(".product-request-part-link")),
      filterDisplay: filters ? getComputedStyle(filters).display : "",
      filterLayout: filterWrapper ? getComputedStyle(filterWrapper).display : "",
      brandFilterVisible: Boolean(document.querySelector("#brandFilter")?.getClientRects().length),
      categoryFilterVisible: Boolean(document.querySelector("#categoryFilter")?.getClientRects().length),
      vehicleFilterVisible: Boolean(document.querySelector("#vehicleFilter")?.getClientRects().length),
      sortVisible: Boolean(document.querySelector("#sortProducts")?.getClientRects().length),
      pageSizeVisible: Boolean(document.querySelector("#pageSize")?.getClientRects().length),
      paginationVisible: Boolean(document.querySelector("#pagination .pagination-next")?.getClientRects().length),
      sourcingBrowserPresent: Boolean(document.querySelector("[data-sourcing-browser], .global-sourcing-browser")),
      sourcingStylesheetPresent: Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
        .some(link => /global-sourcing/i.test(link.href)),
      horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    };
  });

  assert.ok(snapshot.gridPresent, language + "/" + viewport.name + ": product grid is missing");
  assert.ok(snapshot.staticRendered, language + "/" + viewport.name + ": generated static product cards are not marked");
  assert.equal(snapshot.cardCount, 20, language + "/" + viewport.name + ": expected the default 20 visible product cards");
  assert.equal(snapshot.gridDisplay, "grid", language + "/" + viewport.name + ": general product grid is not CSS grid");
  assert.equal(snapshot.columns, viewport.columns, language + "/" + viewport.name + ": unexpected general catalogue column count");
  assert.ok(snapshot.gridGap && snapshot.gridGap !== "0px", language + "/" + viewport.name + ": product card spacing is missing");
  assert.equal(snapshot.cardDisplay, "flex", language + "/" + viewport.name + ": product-card flex layout is missing");
  assert.ok(parseFloat(snapshot.imageFrameHeight) >= 140, language + "/" + viewport.name + ": product image frame is missing its normal catalogue height");
  assert.ok(parseFloat(snapshot.contentPadding) >= 8, language + "/" + viewport.name + ": product card content padding is missing");
  assert.equal(snapshot.contentTextAlign, "center", language + "/" + viewport.name + ": normal catalogue card text alignment changed");
  assert.ok(snapshot.firstImageSrc, language + "/" + viewport.name + ": first product image has no source");
  assert.ok(snapshot.firstImageAlt, language + "/" + viewport.name + ": first product image has no alt text");
  assert.ok(snapshot.firstTitle, language + "/" + viewport.name + ": first product title is missing");
  assert.ok(snapshot.firstTitleHref?.startsWith("/" + language + "/products/"), language + "/" + viewport.name + ": first product link does not target a localised PDP");
  assert.ok(snapshot.firstBrand, language + "/" + viewport.name + ": first product brand is missing");
  assert.ok(snapshot.firstPart, language + "/" + viewport.name + ": first product part-reference display is missing");
  assert.ok(snapshot.hasPriceBlock, language + "/" + viewport.name + ": product price block is missing");
  if (snapshot.hasCurrentPrice) {
    assert.ok(snapshot.hasQuantityControl, language + "/" + viewport.name + ": priced product card quantity control is missing");
    assert.ok(snapshot.hasCartAction, language + "/" + viewport.name + ": priced product card add-to-cart control is missing");
    assert.equal(snapshot.hasRequestPartAction, false, language + "/" + viewport.name + ": priced product card incorrectly offers Request a Part");
  } else {
    assert.ok(snapshot.hasRequestPartAction, language + "/" + viewport.name + ": unpriced product card must offer Request a Part instead of checkout");
    assert.equal(snapshot.hasQuantityControl, false, language + "/" + viewport.name + ": unpriced product card must not expose quantity controls");
    assert.equal(snapshot.hasCartAction, false, language + "/" + viewport.name + ": unpriced product card must not expose add-to-cart");
  }
  assert.equal(snapshot.filterDisplay, "flex", language + "/" + viewport.name + ": catalogue filter container is not using its existing flex layout");
  assert.equal(snapshot.filterLayout, "grid", language + "/" + viewport.name + ": catalogue filter controls are not using their existing grid layout");
  assert.ok(snapshot.brandFilterVisible && snapshot.categoryFilterVisible && snapshot.vehicleFilterVisible && snapshot.sortVisible,
    language + "/" + viewport.name + ": one or more existing catalogue filters are not visible");
  assert.ok(snapshot.pageSizeVisible && snapshot.paginationVisible,
    language + "/" + viewport.name + ": existing page-size or pagination control is not visible");
  assert.equal(snapshot.sourcingBrowserPresent, false, language + "/" + viewport.name + ": Global Sourcing browser markup leaked into the general catalogue");
  assert.equal(snapshot.sourcingStylesheetPresent, false, language + "/" + viewport.name + ": Global Sourcing stylesheet leaked into the general catalogue");
  assert.equal(snapshot.horizontalOverflow, false, language + "/" + viewport.name + ": horizontal overflow detected");

  const image = page.locator("#product-grid .product-card .product-image-file").first();
  await image.evaluate(img => {
    img.loading = "eager";
    img.scrollIntoView({ block: "center" });
  });
  await page.waitForFunction(() => {
    const img = document.querySelector("#product-grid .product-card .product-image-file");
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }, null, { timeout: 10000 });

  const imageWidth = await image.evaluate(img => img.naturalWidth);
  assert.ok(imageWidth > 0, language + "/" + viewport.name + ": product thumbnail did not load");

  return {
    language,
    viewport: viewport.name,
    columns: snapshot.columns,
    cards: snapshot.cardCount,
    imageWidth,
    filters: "visible",
    pagination: "visible",
    sourcingIsolation: "passed",
  };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    for (const viewport of VIEWPORTS) {
      for (const language of LANGUAGES) {
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: viewport.name === "mobile" ? 2 : 1,
          isMobile: viewport.name === "mobile",
          hasTouch: viewport.name === "mobile",
          locale: "en-IN",
          colorScheme: "light",
        });
        await installDeterministicRoutes(context);

        const page = await context.newPage();
        const pageErrors = [];
        page.on("pageerror", error => pageErrors.push(error?.message || String(error)));

        try {
          const result = await inspectCataloguePage(page, language, viewport);
          await page.waitForTimeout(150);
          assert.deepEqual(pageErrors, [], language + "/" + viewport.name + ": browser runtime errors detected");
          results.push(result);
          console.log("[PASS] " + language + "/" + viewport.name + " general catalogue UI");
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  console.log(JSON.stringify({
    contract: "general-catalogue-ui",
    passed: results.length,
    expected: LANGUAGES.length * VIEWPORTS.length,
    results,
  }, null, 2));
}

main().catch(error => {
  console.error("[FAIL] General catalogue UI contract: " + (error?.stack || error));
  process.exitCode = 1;
});
