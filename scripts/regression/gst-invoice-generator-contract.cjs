#!/usr/bin/env node
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

const invoice = read("supabase/functions/gst-invoice/index.ts");
const checkout = read("supabase/functions/cashfree-create-order/index.ts");
const shared = read("supabase/functions/_shared/cashfree.ts");
const account = read("supabase/functions/account-orders/index.ts");
const accountUi = read("assets/js/account/auth-orders.js");
const paymentUi = read("assets/js/cart/cart.js");
const pageBuilder = read("scripts/catalogue/sync_checkout_pages.py");
const migration = read("supabase/migrations/20261111100000_gst_invoice_generation.sql");
const config = read("supabase/config.toml");

assert.match(migration, /create table if not exists public\.gst_invoices/);
assert.match(migration, /create table if not exists public\.gst_invoice_sequences/);
assert.match(migration, /invoice_number text not null unique check \(char_length\(invoice_number\) <= 16\)/);
assert.match(migration, /security definer/);
assert.match(migration, /grant execute on function public\.reserve_gst_invoice.*to service_role/s);
assert.match(migration, /alter table public\.gst_invoices enable row level security/);
assert.match(migration, /revoke all on table public\.gst_invoices from public, anon, authenticated/);
assert.match(migration, /values \('gst-invoices', 'gst-invoices', false/);
assert.match(migration, /guard_issued_gst_invoice_immutable/);

assert.match(invoice, /npm:pdf-lib/);
assert.match(invoice, /order\.payment_status !== "paid"/);
assert.match(invoice, /gst_rate_candidate_approved === true/);
assert.match(invoice, /hsn_classification_status !== "classified"/);
assert.match(invoice, /hsn_confidence !== "high"/);
assert.match(invoice, /unit_of_measure_missing/);
assert.match(invoice, /GST_INVOICE_SELLER_IDENTITY_VERIFIED/);
assert.match(invoice, /GST_INVOICE_ELECTRONIC_ISSUANCE_APPROVED/);
assert.match(invoice, /GST_INVOICE_REVERSE_CHARGE_APPLICABLE/);
assert.match(invoice, /product_paid_amount/);
assert.match(invoice, /invoice_product_payment_mismatch/);
assert.match(invoice, /freight_included: false/);
assert.doesNotMatch(invoice, /GST_FREIGHT_|assertFreightConfig|freight_payment_not_confirmed/);
const invoiceIssuance = invoice.slice(
  invoice.indexOf("async function issueInvoice"),
  invoice.indexOf("async function downloadInvoice"),
);
assert.doesNotMatch(invoiceIssuance, /freight_quotes|shipping_amount|total_amount/);
const financialInvoiceSnapshot = invoice.slice(
  invoice.indexOf("function financialSnapshot"),
  invoice.indexOf("function drawText"),
);
assert.doesNotMatch(financialInvoiceSnapshot, /Courier and delivery charges|freight_gross_paise/);
assert.doesNotMatch(invoice, /shipping_amount|total_amount/);
assert.match(invoice, /The carrier's original shipping invoice is shared separately/);
assert.match(invoice, /reserve_gst_invoice/);
assert.match(invoice, /sha256\(pdf\)/);
assert.match(invoice, /object\/sign\/gst-invoices/);
assert.match(invoice, /expiresIn:300/);
assert.match(invoice, /order\.user_id===userId/);
assert.match(invoice, /token_hash\s*:\s*"eq\."\s*\+\s*hash/);
assert.match(invoice, /requireInternal\(req\)/);
assert.match(invoice, /invoice_status:"issued"/);
assert.match(migration, /'SVK\/'\s*\|\|\s*right\(p_financial_year,\s*5\)\s*\|\|\s*'\/'\s*\|\|\s*lpad\(v_next::text,\s*6,\s*'0'\)/);
assert.doesNotMatch(invoice, /DSC signing implementation/i);

assert.match(checkout, /billing_address_line1: billingAddress1/);
assert.match(checkout, /billing_state_code: billingStateCode/);
assert.match(checkout, /shipping_state_code: fulfillmentMethod === "delivery" \? shippingStateCode : null/);
assert.match(checkout, /gst_rate_candidate_approved: gstCandidateApproved/);
assert.match(checkout, /unit_of_measure: unitOfMeasure/);
assert.doesNotMatch(invoice, /GST_FREIGHT_APPROVAL_STATUS/);
assert.match(invoice, /freight_token/);
assert.doesNotMatch(invoice, /freight_payment_not_confirmed/);
assert.match(shared, /attemptGstInvoiceIssue/);
assert.match(shared, /export async function attemptGstInvoiceIssue/);
const freightReconcile = shared.slice(
  shared.indexOf("export async function reconcileCashfreeFreightOrder"),
  shared.indexOf("export async function verifyCashfreeWebhookSignature"),
);
assert.doesNotMatch(freightReconcile, /attemptGstInvoiceIssue/);
assert.match(shared, /reconcileCashfreeFreightOrder/);
assert.doesNotMatch(shared, /awaiting_freight/);
assert.match(shared, /product_paid_amount: expectedAmount/);
assert.match(shared, /const expectedAmount = Number\(order\.product_paid_amount \?\? order\.subtotal\)/);
assert.match(shared, /order\.product_paid_amount \?\? order\.subtotal/);
assert.match(shared, /payment_status: "paid"/);
assert.match(account, /user_id: "eq\." \+ userId/);
assert.match(account, /gst_invoices/);
assert.match(account, /freight_quotes/);
assert.match(account, /freight_quote_id/);
assert.match(accountUi, /freightPending/);
assert.match(accountUi, /freightInvoiceSeparate/);
assert.match(accountUi, /order\.product_paid_amount/);
assert.match(accountUi, /freightPay/);
assert.match(accountUi, /functions\.invoke\("gst-invoice"/);
assert.match(accountUi, /order\.invoice_status === "issued"/);
assert.match(paymentUi, /data\.invoice_status\s*!==\s*"issued"/);
assert.match(paymentUi, /checkout_token\s*:\s*token/);
assert.match(paymentUi, /bindFreightPaymentPage/);
assert.match(paymentUi, /freight_quote_id/);
assert.match(paymentUi, /create_payment/);
assert.match(paymentUi, /freight_token\s*:\s*accessToken/);
assert.match(pageBuilder, /INVOICE_DOWNLOAD/);
assert.match(config, /\[functions\.gst-invoice\]\s*verify_jwt\s*=\s*false/);
assert.match(config, /\[functions\.freight-quote\]\s*verify_jwt\s*=\s*false/);
const freightMigration = read("supabase/migrations/20261111190000_two_stage_delivery_freight.sql");
const freightFunction = read("supabase/functions/freight-quote/index.ts");
assert.match(freightMigration, /create table if not exists public\.freight_quotes/i);
assert.match(freightMigration, /product_paid_at/);
assert.match(freightMigration, /freight_paid_at/);
assert.match(freightFunction, /app_metadata/);
assert.match(freightFunction, /staff_access_required/);
assert.match(freightFunction, /chargeable_weight_g/);
assert.match(freightFunction, /payment_token_hash/);
assert.match(freightFunction, /72 \* 60 \* 60 \* 1000/);
assert.match(freightFunction, /whatsapp_url/);
assert.match(freightFunction, /email_url/);
assert.match(freightFunction, /reconcileCashfreeFreightOrder/);
assert.match(freightFunction, /freight_payment_session_active/);
assert.match(freightFunction, /payment_session_expires_at/);
assert.match(freightFunction, /payment_token_expires_at/);
assert.match(checkout, /const shippingPaise = 0/);
assert.match(shared, /order\.fulfillment_method === "delivery" \? "freight_pending" : "processing"/);

console.log("GST invoice generator safety contract passed: paid-order issuance, immutable serials/snapshots, private storage, authenticated downloads, approved tax data and fail-closed checks.");
