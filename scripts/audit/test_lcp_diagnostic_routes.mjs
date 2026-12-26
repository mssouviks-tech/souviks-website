#!/usr/bin/env node
import assert from "node:assert/strict";
import {
  classifyLcpRoute,
  primarySelectorForRoute,
} from "../regression/lcp-route-classifier.mjs";

const cases = {
  "/": "Homepage",
  "/index.html": "Homepage",
  "/en/index.html": "Homepage",
  "/en/products": "Product listing",
  "/en/products.html": "Product listing",
  "/en/products/10-x-15-nut": "Product detail",
  "/bn/products/885425092829-set-of-3-cp-pr-crb-190-dia.html": "Product detail",
  "/en/categories/filters": "Category page",
  "/bn/categories/suspension-steering.html": "Category page",
  "/en/brands/tvs-girling": "Brand page",
  "/en/brands/tata-genuine-parts.html": "Brand page",
  "/hi/brands/tata-genuine-parts.html": "Brand page",
  "/en/vehicles/tata-signa": "Vehicle page",
  "/bn/vehicles/tata-lpt.html": "Vehicle page",
};

for (const [pathname, expected] of Object.entries(cases)) {
  assert.equal(classifyLcpRoute(pathname), expected, pathname);
  assert.ok(primarySelectorForRoute(expected), `selector for ${expected}`);
}

for (const pathname of ["/en/account", "/en/search", "/en/categories", "/products/"]) {
  assert.throws(() => classifyLcpRoute(pathname), undefined, pathname);
}

assert.equal(primarySelectorForRoute("Brand page"),
  ".entity-hero .brand-logo img, .entity-hero .brand-info h1");

console.log(`LCP route contract passed: ${Object.keys(cases).length} routes and unsupported-route guards.`);
