const assert = require("node:assert/strict");

async function main() {
  const { onRequest } = await import("../../functions/_middleware.js");
  const { onRequestGet: getRobots } = await import("../../functions/robots.txt.js");

  async function requestThroughMiddleware(url) {
    const request = new Request(url);
    return onRequest({
      request,
      next: async () => {
        if (new URL(request.url).pathname === "/robots.txt") {
          return getRobots({ request });
        }
        return new Response("test page", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      },
    });
  }

  const previewUrl =
    "https://fix-price-history-and-monito.souviks-website.pages.dev/en/products/example";
  const preview = await requestThroughMiddleware(previewUrl);
  assert.equal(preview.status, 200);
  assert.equal(
    preview.headers.get("X-Robots-Tag"),
    "noindex, nofollow",
    "Cloudflare Pages previews must not be indexed",
  );

  const previewRobots = await requestThroughMiddleware(
    "https://fix-price-history-and-monito.souviks-website.pages.dev/robots.txt",
  );
  const previewRobotsBody = await previewRobots.text();
  assert.match(previewRobotsBody, /^User-agent: \\*\\nAllow: \\/\\n$/);
  assert.doesNotMatch(
    previewRobotsBody,
    /^Sitemap:/m,
    "Preview hosts must not advertise the production sitemap",
  );
  assert.equal(previewRobots.headers.get("X-Robots-Tag"), "noindex, nofollow");

  const production = await requestThroughMiddleware(
    "https://www.souviks.co.in/en/products/example",
  );
  assert.equal(production.status, 200);
  assert.equal(
    production.headers.get("X-Robots-Tag"),
    null,
    "Production pages must remain indexable",
  );

  const productionRobots = await requestThroughMiddleware(
    "https://www.souviks.co.in/robots.txt",
  );
  const productionRobotsBody = await productionRobots.text();
  assert.match(productionRobotsBody, /^User-agent: \\*\\n\\nAllow: \\/\\n/m);
  assert.match(
    productionRobotsBody,
    /^Sitemap: https:\\/\\/www\\.souviks\\.co\\.in\\/sitemap\\.xml$/m,
    "Production robots.txt must retain its canonical sitemap",
  );
  assert.equal(productionRobots.headers.get("X-Robots-Tag"), null);

  console.log(
    "[Preview noindex contract] PASS — *.pages.dev sends noindex/nofollow; production stays indexable with its canonical sitemap.",
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
