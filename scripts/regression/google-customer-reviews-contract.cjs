#!/usr/bin/env node

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");

const createOrder = read("supabase/functions/cashfree-create-order/index.ts");
const freight = read("supabase/functions/freight-quote/index.ts");
const cart = read("assets/js/source/cart/cart.js");
const runtime = read("assets/js/cart/cart.js");
const migration = read("supabase/migrations/20261229113000_google_customer_reviews_delivery_date.sql");
const headers = read("_headers");
const middleware = read("functions/_middleware.js");
const robots = read("functions/robots.txt.js");
const policies = [
  read("en/privacy-policy.html"),
  read("hi/privacy-policy.html"),
  read("bn/privacy-policy.html"),
];

assert.match(migration, /add column if not exists estimated_delivery_date date/i);
assert.match(createOrder, /function validDeliveryEstimateDate/);
assert.match(createOrder, /estimated_delivery_date: estimatedDeliveryDate/);
assert.match(cart, /souviks_delivery_estimate_v2/);
assert.match(cart, /estimated_delivery_date: fulfillmentMethod === "delivery"/);
assert.match(cart, /age > 24 \* 60 \* 60 \* 1000/);
assert.match(freight, /order\?\.payment_status !== "paid"/);
assert.match(freight, /payment\?\.payment_status !== "paid"/);
assert.match(freight, /quote\?\.status !== "paid"/);
assert.match(freight, /order\?\.fulfillment_method !== "delivery"/);
assert.match(freight, /customer_reviews/);
assert.match(cart, /renderGoogleCustomerReviewsOptIn\(data\.customer_reviews\)/);
assert.match(runtime, /renderGoogleCustomerReviewsOptIn\(data\.customer_reviews\)/);
assert.match(cart, /merchant_id: 5847229759/);
assert.match(runtime, /merchant_id:5847229759/);
assert.match(cart, /apis\.google\.com\/js\/platform\.js\?onload=renderOptIn/);
assert.match(runtime, /apis\.google\.com\/js\/platform\.js\?onload=renderOptIn/);
assert.match(cart, /opt_in_style: "CENTER_DIALOG"/);
assert.match(cart, /document\.body\.appendChild\(script\)/);
assert.doesNotMatch(cart, /products:\s*\[/, "Do not send GTIN products until verified identifiers exist.");

for (const [label, policy] of [["static headers", headers], ["middleware", middleware], ["robots handler", robots]]) {
  assert.match(policy, /script-src[^;]*https:\/\/apis\.google\.com/, label + " must allow Google platform.js.");
}
for (const [index, policy] of policies.entries()) {
  assert.match(policy, /Google Customer Reviews/, "Privacy disclosure is missing from locale index " + index);
}
console.log("Google Customer Reviews contract OK: validated delivery estimate, completed two-stage payment, CSP, multilingual privacy notices and no fabricated GTINs.");
