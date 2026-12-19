/**
 * Shared route classification and representative-element selectors for the
 * production browser LCP monitor.
 */

export function classifyLcpRoute(pathname) {
  const route = String(pathname || "/").replace(/\/+$/, "") || "/";
  const normalized = route.toLowerCase().endsWith(".html")
    ? route.slice(0, -5)
    : route;

  if (
    normalized === "/" ||
    normalized === "/index" ||
    /^\/(?:en|bn|hi)\/index$/i.test(normalized)
  ) {
    return "Homepage";
  }

  if (/^\/(?:en|bn|hi)\/products\/[^/]+$/i.test(normalized)) return "Product detail";
  if (/^\/(?:en|bn|hi)\/products$/i.test(normalized)) return "Product listing";

  const entityMatch = normalized.match(
    /^\/(?:en|bn|hi)\/(categories|brands|vehicles)\/[^/]+$/i,
  );
  if (entityMatch) {
    const entityType = entityMatch[1].toLowerCase();
    if (entityType === "categories") return "Category page";
    if (entityType === "brands") return "Brand page";
    return "Vehicle page";
  }

  throw new Error(`Unsupported LCP diagnostic route: ${pathname}`);
}

export function primarySelectorForRoute(route) {
  const selectors = {
    Homepage: ".home-hero-image",
    "Product listing": ".products-hero-media",
    "Product detail": "#pdpMainImage",
    "Category page": ".entity-hero h1, .entity-hero img",
    "Brand page": ".entity-hero .brand-logo img, .entity-hero .brand-info h1",
    "Vehicle page": ".entity-hero h1, .entity-hero img",
  };
  const selector = selectors[route];
  if (!selector) throw new Error(`Unsupported LCP route type: ${route}`);
  return selector;
}
