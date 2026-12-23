#!/usr/bin/env node
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const baseUrl = (process.argv[2] || "http://127.0.0.1:4174").replace(/\/$/, "");
const locales = ["en", "hi", "bn"];
const categories = [
  "filters",
  "brakes",
  "bearings",
  "clutch-parts",
  "suspension-steering",
];
const targets = locales.flatMap((locale) =>
  categories.map((slug) => ({
    locale,
    slug,
    url: `${baseUrl}/${locale}/categories/${slug}.html`,
    filename: `category-mobile-${locale}-${slug}.png`,
  })),
);

const outputDir = path.resolve("mobile-visual");
await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ["--disable-dev-shm-usage"],
});
const results = [];

try {
  for (const target of targets) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
      isLandscape: false,
    });
    const page = await context.newPage();
    const pageErrors = [];
    const failedSameOriginResponses = [];
    page.on("pageerror", (error) => pageErrors.push(String(error)));
    page.on("response", (response) => {
      try {
        const responseUrl = new URL(response.url());
        if (
          responseUrl.origin === new URL(baseUrl).origin &&
          response.status() >= 400
        ) {
          failedSameOriginResponses.push({
            status: response.status(),
            url: response.url(),
          });
        }
      } catch {
        // Ignore malformed response URLs in this diagnostic.
      }
    });

    let responseStatus = null;
    let navigationError = null;
    try {
      const response = await page.goto(target.url, {
        waitUntil: "domcontentloaded",
        timeout: 60_000,
      });
      responseStatus = response?.status() ?? null;
      await page.waitForLoadState("networkidle", { timeout: 12_000 }).catch(() => {});
      await page.evaluate(
        () => Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 5_000)),
        ]),
      );

      // Visit each vertical region to activate native lazy-loaded product images.
      const initialHeight = await page.evaluate(
        () => document.documentElement.scrollHeight,
      );
      const step = Math.max(400, Math.floor(844 * 0.75));
      for (let y = 0; y < initialHeight; y += step) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(120);
      }

      await page.evaluate(() => {
        for (const image of document.images) image.loading = "eager";
      });
      await page.evaluate(async () => {
        const images = Array.from(document.images);
        await Promise.all(images.map((image) => new Promise((resolve) => {
          let finished = false;
          const done = () => {
            if (finished) return;
            finished = true;
            resolve();
          };
          if (image.complete) {
            done();
            return;
          }
          image.addEventListener("load", done, { once: true });
          image.addEventListener("error", done, { once: true });
          setTimeout(done, 8_000);
        })));
      });

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);

      const metrics = await page.evaluate(() => {
        const clean = (value) => String(value || "").replace(/\s+/g, " ").trim();
        const images = Array.from(document.images);
        const brokenImages = images
          .filter((image) => !image.complete || image.naturalWidth === 0)
          .map((image) => ({
            src: image.currentSrc || image.src,
            alt: clean(image.alt),
          }));
        const viewportWidth = document.documentElement.clientWidth;
        const documentWidth = Math.max(
          document.documentElement.scrollWidth,
          document.body?.scrollWidth || 0,
        );
        return {
          title: clean(document.title),
          h1: clean(document.querySelector("h1")?.textContent),
          viewportWidth,
          documentWidth,
          horizontalOverflowPx: Math.max(0, documentWidth - viewportWidth),
          documentHeight: document.documentElement.scrollHeight,
          imageCount: images.length,
          brokenImageCount: brokenImages.length,
          brokenImages: brokenImages.slice(0, 30),
          imagesMissingAltCount: images.filter((image) => !clean(image.alt)).length,
          productCardCount: document.querySelectorAll(".product-card").length,
          categoryGalleryCount: document.querySelectorAll(".entity-product-gallery").length,
        };
      });

      await page.screenshot({
        path: path.join(outputDir, target.filename),
        fullPage: true,
        animations: "disabled",
        type: "png",
      });

      results.push({
        ...target,
        responseStatus,
        navigationError,
        ...metrics,
        pageErrors,
        failedSameOriginResponses,
        screenshot: target.filename,
      });
    } catch (error) {
      navigationError = String(error);
      results.push({
        ...target,
        responseStatus,
        navigationError,
        pageErrors,
        failedSameOriginResponses,
      });
    } finally {
      await context.close();
    }

    const current = results.at(-1);
    console.log(JSON.stringify({
      locale: target.locale,
      category: target.slug,
      responseStatus: current.responseStatus,
      horizontalOverflowPx: current.horizontalOverflowPx,
      brokenImageCount: current.brokenImageCount,
      productCardCount: current.productCardCount,
      navigationError: current.navigationError,
    }));
  }
} finally {
  await browser.close();
}

await writeFile(
  path.join(outputDir, "priority-category-mobile-visual.json"),
  JSON.stringify({
    viewport: { width: 390, height: 844 },
    targetCount: results.length,
    results,
    interpretation:
      "Diagnostic screenshots and DOM checks only. Human review and owner content/fitment approval remain separate release gates.",
  }, null, 2) + "\n",
  "utf8",
);

const failedNavigations = results.filter(
  (result) => result.navigationError || result.responseStatus !== 200,
);
if (failedNavigations.length) {
  console.error(`Mobile visual capture failed for ${failedNavigations.length} route(s).`);
  process.exitCode = 1;
}
