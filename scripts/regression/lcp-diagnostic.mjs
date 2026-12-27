#!/usr/bin/env node
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { classifyLcpRoute, primarySelectorForRoute } from "./lcp-route-classifier.mjs";

const targets = process.argv.slice(2).map((value) => {
  const split = value.indexOf("=");
  if (split < 1 || split === value.length - 1) {
    throw new Error(`Expected label=url, received: ${value}`);
  }
  return { label: value.slice(0, split), url: value.slice(split + 1) };
});

function calculateClsScore(entries) {
  const shifts = (entries || [])
    .filter((entry) => !entry.hadRecentInput && Number.isFinite(entry.value))
    .sort((a, b) => a.startTime - b.startTime);
  let sessionStart = null;
  let previousTime = null;
  let sessionScore = 0;
  let maxScore = 0;
  for (const shift of shifts) {
    const startsNewSession =
      sessionStart === null ||
      previousTime === null ||
      shift.startTime - previousTime > 1000 ||
      shift.startTime - sessionStart > 5000;
    if (startsNewSession) {
      sessionStart = shift.startTime;
      sessionScore = 0;
    }
    sessionScore += shift.value;
    maxScore = Math.max(maxScore, sessionScore);
    previousTime = shift.startTime;
  }
  return Math.round(maxScore * 1_000_000) / 1_000_000;
}

if (targets.length < 2) {
  throw new Error("Pass at least main=url and PR=url.");
}

const outputDir = path.resolve("lcp-diagnostic");
const checkpoints = [1250, 2500, 3750, 5000, 6250];
await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: ["--disable-dev-shm-usage"],
});

try {
  for (const target of targets) {
    // One label can be used for each core route. Keep reports and checkpoint
    // screenshots separate so homepage, listing and PDP runs never overwrite.
    const routeKey =
      new URL(target.url).pathname.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") ||
      "home";
    const routeType = classifyLcpRoute(new URL(target.url).pathname);
    const primarySelector = primarySelectorForRoute(routeType);

    for (const repeat of [1, 2, 3]) {
      const context = await browser.newContext({
        viewport: { width: 412, height: 823 },
        deviceScaleFactor: 1.75,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      if (target.label.toLowerCase().includes("no-font-files")) {
        await page.route("https://fonts.gstatic.com/**", (route) => route.abort());
      }
      const runtimeRequests = [];
      const trackedRequests = new Map();
      const classifyRuntimeRequest = (request) => {
        try {
          const url = new URL(request.url());
          if (
            url.hostname === "cdn.jsdelivr.net" &&
            url.pathname.includes("/npm/@supabase/supabase-js")
          ) {
            return {
              kind: "supabase-sdk",
              host: url.hostname,
              path: url.pathname,
            };
          }
          if (url.hostname.endsWith(".supabase.co")) {
            return {
              kind: "supabase-api",
              host: url.hostname,
              path: url.pathname,
            };
          }
          if (
            url.hostname === "www.googletagmanager.com" &&
            url.pathname === "/gtag/js"
          ) {
            return {
              kind: "google-tag",
              host: url.hostname,
              path: url.pathname,
            };
          }
        } catch {
          // Ignore malformed or non-HTTP request URLs.
        }
        return null;
      };
      page.on("request", (request) => {
        const classified = classifyRuntimeRequest(request);
        if (!classified) return;
        const record = {
          ...classified,
          method: request.method(),
          resourceType: request.resourceType(),
          statusCode: null,
          failed: false,
        };
        runtimeRequests.push(record);
        trackedRequests.set(request, record);
      });
      page.on("response", (response) => {
        const record = trackedRequests.get(response.request());
        if (record) record.statusCode = response.status();
      });
      page.on("requestfailed", (request) => {
        const record = trackedRequests.get(request);
        if (record) record.failed = true;
      });
      const cdp = await context.newCDPSession(page);

      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 150,
        downloadThroughput: 200 * 1024,
        uploadThroughput: 93_750,
        connectionType: "cellular3g",
      });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

      await page.addInitScript(() => {
        const round = (value) =>
          Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
        const roundScore = (value) =>
          Number.isFinite(value) ? Math.round(value * 1_000_000) / 1_000_000 : null;
        const authStorageKey = "sb-kjxrfmujzdxatpgegqcs-auth-token";
        let supabaseSessionStoragePresent = false;
        let authCallbackInUrl = false;
        try {
          supabaseSessionStoragePresent = Boolean(
            window.localStorage.getItem(authStorageKey),
          );
        } catch {
          // Storage can be unavailable in restricted browser contexts.
        }
        try {
          const currentUrl = new URL(window.location.href);
          authCallbackInUrl =
            currentUrl.searchParams.has("code") ||
            /(?:^|[&#])(access_token|refresh_token|error)=/.test(
              window.location.hash,
            );
        } catch {
          // The navigation URL is not always available at the initial document.
        }
        window.__souviksLcpDiagnostics = {
          entries: [],
          longTasks: [],
          layoutShifts: [],
          fontEvents: [],
          startupAuthState: {
            supabaseSessionStoragePresent,
            authCallbackInUrl,
          },
        };

        try {
          document.fonts.addEventListener("loadingdone", (event) => {
            window.__souviksLcpDiagnostics.fontEvents.push({
              type: "loadingdone",
              at: round(performance.now()),
              faces: Array.from(event.fontfaces || []).map((face) => ({
                family: face.family,
                weight: face.weight,
                status: face.status,
              })),
            });
          });
          document.fonts.addEventListener("loadingerror", (event) => {
            window.__souviksLcpDiagnostics.fontEvents.push({
              type: "loadingerror",
              at: round(performance.now()),
              faces: Array.from(event.fontfaces || []).map((face) => ({
                family: face.family,
                weight: face.weight,
                status: face.status,
              })),
            });
          });
        } catch {
          // Font loading events are supplemental diagnostics.
        }

        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const element = entry.element;
              const rect = element?.getBoundingClientRect?.();
              window.__souviksLcpDiagnostics.entries.push({
                startTime: round(entry.startTime),
                renderTime: round(entry.renderTime),
                loadTime: round(entry.loadTime),
                size: entry.size,
                url: entry.url || null,
                tagName: element?.tagName || null,
                id: element?.id || null,
                className:
                  typeof element?.className === "string"
                    ? element.className
                    : null,
                decoding: element?.getAttribute?.("decoding") || null,
                loading: element?.getAttribute?.("loading") || null,
                fetchpriority: element?.getAttribute?.("fetchpriority") || null,
                rect: rect
                  ? {
                      top: round(rect.top),
                      left: round(rect.left),
                      width: round(rect.width),
                      height: round(rect.height),
                    }
                  : null,
              });
            }
          }).observe({ type: "largest-contentful-paint", buffered: true });
        } catch (error) {
          window.__souviksLcpDiagnostics.lcpObserverError = String(error);
        }

        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__souviksLcpDiagnostics.longTasks.push({
                startTime: round(entry.startTime),
                duration: round(entry.duration),
              });
            }
          }).observe({ type: "longtask", buffered: true });
        } catch {
          // Long-task observation is optional in older Chromium builds.
        }

        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const sources = (entry.sources || []).map((source) => {
                const node = source.node;
                const element = node?.nodeType === Node.ELEMENT_NODE
                  ? node
                  : node?.parentElement || null;
                const rect = (value) => value
                  ? {
                      top: round(value.top),
                      left: round(value.left),
                      width: round(value.width),
                      height: round(value.height),
                    }
                  : null;
                return {
                  tagName: element?.tagName || null,
                  id: element?.id || null,
                  className: typeof element?.className === "string"
                    ? element.className
                    : null,
                  previousRect: rect(source.previousRect),
                  currentRect: rect(source.currentRect),
                };
              });
              window.__souviksLcpDiagnostics.layoutShifts.push({
                startTime: round(entry.startTime),
                value: roundScore(entry.value),
                hadRecentInput: Boolean(entry.hadRecentInput),
                sources,
              });
            }
          }).observe({ type: "layout-shift", buffered: true });
        } catch (error) {
          window.__souviksLcpDiagnostics.layoutShiftObserverError = String(error);
        }
      });

      let responseStatus = null;
      let responseHeaders = {};
      let navigationError = null;
      try {
        const response = await page.goto(target.url, {
          waitUntil: "commit",
          timeout: 60_000,
        });
        responseStatus = response?.status() ?? null;
        responseHeaders = response?.headers() ?? {};
      } catch (error) {
        navigationError = String(error);
      }

      const screenshots = [];
      if (!navigationError) {
        for (const checkpoint of checkpoints) {
          const elapsed = await page.evaluate(() => performance.now());
          if (elapsed < checkpoint) {
            await page.waitForTimeout(checkpoint - elapsed);
          }

          const snapshot = await page.evaluate(({ route, primarySelector }) => {
            const round = (value) =>
              Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
            const hero = document.querySelector(primarySelector);
            const rect = hero?.getBoundingClientRect();
            const style = hero ? getComputedStyle(hero) : null;
            const resources = performance
              .getEntriesByType("resource")
              .filter((entry) =>
                /index-hero|product-hero/i.test(entry.name) ||
                entry.name.includes("assets/images/products"),
              )
              .map((entry) => ({
                name: entry.name,
                startTime: round(entry.startTime),
                responseEnd: round(entry.responseEnd),
                duration: round(entry.duration),
                transferSize: entry.transferSize,
                decodedBodySize: entry.decodedBodySize,
              }));

            return {
              at: round(performance.now()),
              readyState: document.readyState,
              fcp: round(
                performance.getEntriesByName("first-contentful-paint")[0]
                  ?.startTime,
              ),
              lcpEntries:
                window.__souviksLcpDiagnostics?.entries?.slice(-5) || [],
              layoutShifts:
                window.__souviksLcpDiagnostics?.layoutShifts || [],
              hero: hero
                ? {
                    currentSrc: hero.currentSrc,
                    complete: hero.complete,
                    naturalWidth: hero.naturalWidth,
                    naturalHeight: hero.naturalHeight,
                    opacity: style?.opacity,
                    visibility: style?.visibility,
                    display: style?.display,
                    rect: rect
                      ? {
                          top: round(rect.top),
                          left: round(rect.left),
                          width: round(rect.width),
                          height: round(rect.height),
                        }
                      : null,
                  }
                : null,
              heroResources: resources,
              fonts: {
                status: document.fonts.status,
                interLoaded: document.fonts.check('16px "Inter"'),
                poppinsLoaded: document.fonts.check('700 48px "Poppins"'),
                faces: Array.from(document.fonts).map((face) => ({
                  family: face.family,
                  weight: face.weight,
                  status: face.status,
                })),
                events: window.__souviksLcpDiagnostics?.fontEvents || [],
              },
            };
          }, { route: routeType, primarySelector });

          const filename = `${target.label}-${routeKey}-r${repeat}-${checkpoint}.png`;
          await page.screenshot({
            path: path.join(outputDir, filename),
            fullPage: false,
            animations: "disabled",
          });
          screenshots.push({ checkpoint, filename, snapshot });
        }

        await page.waitForTimeout(500);
      }

      const final = navigationError
        ? { navigationError }
        : await page.evaluate(({ requests, route, primarySelector }) => {
            const round = (value) =>
              Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
            const navigation = performance.getEntriesByType("navigation")[0];
            const primaryElement = document.querySelector(primarySelector);
            const primaryStyle = primaryElement ? getComputedStyle(primaryElement) : null;
            const primaryRect = primaryElement?.getBoundingClientRect();
            const resources = performance
              .getEntriesByType("resource")
              .filter((entry) =>
                /index-hero|product-hero/i.test(entry.name) ||
                entry.name.includes("assets/images/products") ||
                /site-base[.]css|index[.]css|products[.]css|product[.]css|fonts[.](?:googleapis|gstatic)/i.test(entry.name),
              )
              .map((entry) => ({
                name: entry.name,
                startTime: round(entry.startTime),
                responseEnd: round(entry.responseEnd),
                duration: round(entry.duration),
                transferSize: entry.transferSize,
                decodedBodySize: entry.decodedBodySize,
              }));

            return {
              url: location.href,
              now: round(performance.now()),
              navigation: navigation
                ? {
                    responseStart: round(navigation.responseStart),
                    domContentLoaded: round(
                      navigation.domContentLoadedEventEnd,
                    ),
                    loadEventEnd: round(navigation.loadEventEnd),
                  }
                : null,
              paint: performance
                .getEntriesByType("paint")
                .map((entry) => ({
                  name: entry.name,
                  startTime: round(entry.startTime),
                })),
              lcpEntries:
                window.__souviksLcpDiagnostics?.entries || [],
              layoutShifts:
                window.__souviksLcpDiagnostics?.layoutShifts || [],
              layoutShiftObserverError:
                window.__souviksLcpDiagnostics?.layoutShiftObserverError || null,
              route,
              primaryElement: primaryElement
                ? {
                    selector: primarySelector,
                    id: primaryElement.id || null,
                    className: typeof primaryElement.className === "string" ? primaryElement.className : null,
                    src: primaryElement.getAttribute("src"),
                    currentSrc: primaryElement.currentSrc || null,
                    complete: primaryElement.complete,
                    naturalWidth: primaryElement.naturalWidth,
                    naturalHeight: primaryElement.naturalHeight,
                    loading: primaryElement.getAttribute("loading"),
                    decoding: primaryElement.getAttribute("decoding"),
                    fetchpriority: primaryElement.getAttribute("fetchpriority"),
                    opacity: primaryStyle?.opacity,
                    visibility: primaryStyle?.visibility,
                    display: primaryStyle?.display,
                    rect: primaryRect
                      ? {
                          top: round(primaryRect.top),
                          left: round(primaryRect.left),
                          width: round(primaryRect.width),
                          height: round(primaryRect.height),
                        }
                      : null,
                  }
                : null,
              homepageHero: (() => {
                const target = document.querySelector(".home-hero-image");
                if (!target) return null;
                const style = getComputedStyle(target);
                const rect = target.getBoundingClientRect();
                const center = document.elementFromPoint(
                  Math.max(0, Math.min(innerWidth - 1, rect.left + rect.width / 2)),
                  Math.max(0, Math.min(innerHeight - 1, rect.top + rect.height / 2))
                );
                return {
                  complete: target.complete,
                  naturalWidth: target.naturalWidth,
                  zIndex: style.zIndex,
                  opacity: style.opacity,
                  visibility: style.visibility,
                  display: style.display,
                  centerElement: center?.tagName || null,
                  centerClass: typeof center?.className === "string" ? center.className : null,
                };
              })(),
              longTasks:
                window.__souviksLcpDiagnostics?.longTasks || [],
              runtime: {
                startupAuthState:
                  window.__souviksLcpDiagnostics?.startupAuthState || null,
                requests,
              },
              heroResources: resources,
              fonts: {
                status: document.fonts.status,
                interLoaded: document.fonts.check('16px "Inter"'),
                poppinsLoaded: document.fonts.check('700 48px "Poppins"'),
                faces: Array.from(document.fonts).map((face) => ({
                  family: face.family,
                  weight: face.weight,
                  status: face.status,
                })),
                events: window.__souviksLcpDiagnostics?.fontEvents || [],
              },
            };
          }, { requests: runtimeRequests, route: routeType, primarySelector });

      const clsScore = calculateClsScore(final.layoutShifts || []);
      const result = {
        label: target.label,
        clsScore,
        repeat,
        routeType,

        requestedUrl: target.url,
        responseStatus,
        responseHeaders: {
          server: responseHeaders.server || null,
          cfRay: responseHeaders["cf-ray"] || null,
          cfMitigated: responseHeaders["cf-mitigated"] || null,
          contentType: responseHeaders["content-type"] || null,
        },
        screenshots,
        final,
      };
      const jsonName = `${target.label}-${routeKey}-r${repeat}.json`;
      await writeFile(
        path.join(outputDir, jsonName),
        JSON.stringify(result, null, 2) + "\n",
        "utf8",
      );
      console.log(
        JSON.stringify({
          label: target.label,
          repeat,
          routeType,

          responseStatus,
          fcp: final.paint?.find((entry) => entry.name === "first-contentful-paint")
            ?.startTime,
          lcp: final.lcpEntries?.at(-1) || null,
          layoutShiftCount: final.layoutShifts?.length || 0,
          clsScore,
          runtime: final.runtime || null,
          screenshotCheckpoints: screenshots.map((item) => ({
            requested: item.checkpoint,
            capturedAt: item.snapshot.at,
            heroComplete: item.snapshot.hero?.complete,
            naturalWidth: item.snapshot.hero?.naturalWidth,
          })),
        }),
      );

      await context.close();
    }
  }
} finally {
  await browser.close();
}
