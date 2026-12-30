# Admin order tracking and separate freight documents

## Workflow

1. Open the existing staff Sales Operations workspace at `/en/admin/channel-attribution`. The page checks trusted Supabase `app_metadata` staff roles (`admin`, `sales`, or `owner`); a hidden URL is not the access control.
2. In **Delivery quotations**, choose a product-paid delivery order. Upload the carrier estimate as JPG, PNG or WebP. OCR runs in the admin's browser; it does not send the screenshot to an OCR service. The detected amount is only a candidate. Review the original screenshot, correct the amount if needed, and tick the explicit confirmation before creating the quotation.
3. The backend creates a separate freight quote and a Cashfree payment session/link for the confirmed freight amount. The generated WhatsApp and email drafts are manual-send links: staff must review and send them. Customers with accounts can also pay from **My Account → Orders & Payments**.
4. In **Master order & shipment register**, select a delivery order and save the courier name, AWB, HTTPS carrier tracking URL, initial status and optional estimated delivery date. For **Delhivery** AWBs, the authenticated customer Orders & Payments request fetches current carrier tracking from Delhivery and saves the normalized status, latest scan description/location and available ETA. The customer sees these updates on page load/manual refresh; while the order section remains open, it quietly refreshes every five minutes. Other carriers remain staff-managed in this register until their API integrations are configured.
5. After the product payment and (for delivery orders) separate freight payment are confirmed, upload the Souviks GST invoice PDF created in Odoo and enter the invoice number. Customers see this as the product GST invoice in their own Orders & Payments section. For pickup orders, the product payment alone is sufficient.
6. The **carrier invoice/document** upload is enabled only after the separate freight quotation is in `paid` status. Upload the original carrier shipping document (PDF/JPG/PNG/WebP). Customers can download it separately from their own order card through a short-lived signed URL.
7. The register can be exported to CSV for a master order/tracking sheet.

## Financial and access boundaries

- The Souviks GST invoice is created in Odoo and uploaded as a **product-only** invoice. The app records its invoice number and PDF; neither the freight amount nor the carrier's document is added to or used to regenerate that GST invoice.
- Before production rollout of the Odoo-upload workflow, verify that the app-side `GST_INVOICE_ISSUANCE_ENABLED` setting is **false**. Do not issue both an app-generated GST invoice and a second Odoo invoice for the same product payment. The account UI prioritises an uploaded Odoo PDF once attached, but hiding a duplicate download does not void or reverse an already-issued invoice.
- The uploaded delivery estimate and carrier invoice are in the private `order-documents` Storage bucket. The bucket is not public; object paths are never returned by the customer order-history endpoint.
- Table access is revoked for `anon` and `authenticated`. Edge Functions use the service role and enforce trusted staff roles for management actions. Carrier invoice downloads additionally verify that the signed-in customer owns the order.
- The server independently checks that freight has been paid before permitting carrier-invoice upload or download. A product invoice already marked issued does not block creation of the separate freight quote.
- Do not treat OCR as a payment instruction. A staff member must check the amount against the uploaded original before Cashfree payment link creation. The UI permits manual entry when OCR cannot read the amount.
- The Odoo GST invoice and original carrier shipping invoice have separate upload fields and separate customer download actions. If the carrier's invoice is addressed to Souviks, ask the accountant to confirm whether and how that document may be shared or passed through to the customer. Uploading it does not change the named recipient or tax treatment.

## Deployment sequence

Apply `20261229190000_order_tracking_and_documents.sql` and then `20261230120000_delhivery_tracking_sync.sql` before deploying the updated `freight-quote` and `account-orders` Edge Functions. Configure the production Delhivery B2C token as the Supabase Edge Function secret `DELHIVERY_B2C_API_TOKEN` (the legacy `DELHIVERY_API_TOKEN` name is also accepted). Do not expose this token to browser code. Deploy both functions from the same merged revision, then publish the static site. Validate with a non-customer test shipment whose AWB is visible in the Delhivery account; do not create a live customer charge as a deployment test without explicit authorization.
