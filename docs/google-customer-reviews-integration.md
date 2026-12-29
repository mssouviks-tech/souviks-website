# Google Customer Reviews integration

## Implementation

- Merchant ID: \`5847229759\`.
- The platform script loads on the final delivery-payment confirmation page, after the server confirms both the goods payment and the separate freight payment.
- Store-pickup orders are excluded because no delivery date applies.
- The checkout passes the latest successful Delhivery estimate for the actual delivery PIN. It is accepted only when it is serviceable, no older than 24 hours, a real future ISO date and within 90 days. The value is optional and is stored on the order.
- The opt-in payload contains Souviks' unique order number, the checkout email, ISO delivery country code and estimated delivery date.
- Orders without a valid email or recent delivery estimate are skipped; email remains optional in checkout.
- The optional \`products\` field is not sent because the current catalogue contains no verified GTINs. Do not substitute an OEM part number or internal SKU for a GTIN.
- A per-order browser guard prevents the opt-in being rendered again after page refresh.
- Content Security Policy allows \`https://apis.google.com\` as a script origin.

## Release requirements

1. Apply \`20261229113000_google_customer_reviews_delivery_date.sql\`.
2. Deploy the updated \`cashfree-create-order\` and \`freight-quote\` Supabase Edge Functions.
3. Deploy the static site.
4. In Merchant Center, verify that \`5847229759\` is the Customer Reviews merchant ID, the Souviks domain is verified and claimed, and Google Customer Reviews is enabled and its agreement accepted.
5. Test using an owner-approved real order completing both payment stages. Do not fabricate a paid order or use placeholder customer data.

This code change does not enable Cashfree checkout or change Merchant Center account settings.
