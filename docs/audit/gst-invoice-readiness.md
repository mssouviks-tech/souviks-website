# GST invoice implementation readiness — Souviks

**Status:** Design and accountant verification pending  
**Assessment date:** 3 November 2026  
**Business facts:** GST registration confirmed by owner; Souviks sells to both B2B and B2C customers; online catalogue selling prices are stated to include applicable GST; freight is separately charged.

This is an implementation specification, not a tax opinion. The uploaded GST REG-06 certificate has now supplied the registered GST identity and address below. Current active status still requires a live GST Portal check; product tax rates, place-of-supply rules and invoice values must not be guessed.

## Current implementation gap

The Cashfree setup document identifies GST invoice generation as outside the first checkout implementation scope. A Cashfree payment confirmation or order receipt is not a substitute for the required GST tax invoice where one must be issued.

## Accountant evidence required before coding tax calculations

| Evidence | Required decision / validation |
|---|---|
| GST registration certificate | Exact GSTIN, legal name, trade name, registration status, principal place of business and state code |
| Tax invoice identity | Confirm seller name and address to print; ensure the proprietor/trade-name relationship is correct |
| Product HSN master | Verify HSN/SAC at SKU level. Do not apply one generic HSN (including 8708990) to every automotive item without confirmation |
| Product tax rates | Confirm rate and effective date for every applicable HSN; include any rate changes over time |
| Price basis | Confirm catalogue prices are GST-inclusive and establish the correct tax-exclusive taxable-value calculation for each rate |
| Place of supply | Confirm customer location and whether the supply is intra-state or inter-state; configure CGST/SGST or IGST accordingly |
| Freight | Confirm the GST treatment and rate for separately charged courier freight, including whether it follows the underlying supply |
| B2B recipient fields | Confirm when recipient GSTIN, registered legal name, billing address and state must be collected and printed |
| B2C recipient fields | Confirm the required consumer invoice/receipt fields and any address/recipient particulars for each transaction class |
| Credit notes / refunds | Confirm when credit notes are needed and how GST adjustments are recorded for cancellations, returns and refunds |
| Invoice numbering | Approve a consecutive, non-duplicate invoice sequence for each financial year and a durable issue-date/audit trail |

## Required invoice data model

At minimum, the implementation should retain:

- unique invoice ID and consecutive invoice number;
- invoice issue date and linked order/payment reference;
- seller legal name, trade name where approved, full address and GSTIN;
- recipient type (registered business or consumer), name, billing address and recipient GSTIN where applicable;
- place of supply and state code;
- line-item product ID, description, quantity, unit, HSN, unit price, discount, taxable value, tax rate, CGST/SGST/IGST amounts and line total;
- invoice taxable subtotal, tax totals, rounding and final product payable total; and
- a separate carrier-invoice reference outside the Souviks product invoice, where supplied. Freight/courier charges are not included in the Souviks product invoice.
- credit-note/refund references where applicable; and
- generation timestamp, template version and immutable PDF/document hash.

The invoice should clearly display the seller name **Chandrani Sadhu, proprietor trading as Souviks** in the prominence and font-size treatment required by the 2026 e-commerce amendment. That seller identity must be reconciled against the GST certificate before the production template is released.

## Build and verification sequence

1. Obtain the GST certificate and accountant-approved SKU-to-HSN/tax-rate mapping.
2. Define B2B and B2C checkout data requirements without collecting unnecessary personal data.
3. Implement server-side tax calculation only; never trust browser-supplied tax rates or tax amounts.
4. Generate the Souviks product invoice after the goods payment is verified, using the exact product line totals and a consecutive financial-year sequence. Do not wait for freight payment or include the carrier charge.
5. Generate and reconcile credit notes and refunds with the original invoice.
6. Test intra-state and inter-state orders, B2B GSTIN validation, B2C orders, mixed-HSN carts, rounding, failed payments, duplicate webhooks, cancellations and partial/full refunds. Confirm product invoicing is unchanged by freight quote/payment and separately verify the carrier-document sharing process.
7. Have the accountant sign off the product invoice samples and production tax calculations before enabling invoice delivery. Separately confirm that the carrier-issued shipping invoice can be shared with the customer under the actual booking/billing arrangement.

## Primary reference

CBIC GST Invoice Rules: https://cbic-gst.gov.in/gst-invoice-rules.html

Rule 46 particulars must be checked against the actual registration and transaction. The accountant must confirm which particulars apply to Souviks' invoice cases before the template is treated as final.


## Registered seller details confirmed from GST REG-06 certificate — 4 November 2026

The uploaded three-page GST registration certificate states the following:

| Field | Certificate value |
|---|---|
| Form | GST REG-06 (Rule 10(1)) |
| Legal name | **CHANDRANI SADHU** |
| Trade name | **Souviks** |
| Constitution | **Proprietorship** |
| GSTIN | **19BZMPS2461K1ZO** |
| Principal place of business | **6, Souviks, Beside NH-2, Andal, Bardhaman, West Bengal, 713321** |
| State code | **19** |
| Date of liability | 15/04/2016 |
| Period of validity | From 09/07/2017; To: NA |
| Type of registration | Regular |
| Certificate issue date | 07/07/2018 |
| Additional places of business | 0 (Annexure A) |
| Proprietor | CHANDRANI SADHU (Annexure B; status: Owner) |

**Important address reconciliation:** The sample letterhead shows `CN-119(2), Souviks building, Andal, West Bengal - 713321`. That is not the principal-place address stated in the uploaded GST certificate. Annexure A to the uploaded certificate records zero additional places of business. The invoice template therefore uses the principal-place address exactly as recorded in GST REG-06, not the different address from the sample letterhead. Do not use the letterhead address as a registered additional place unless a later GST amendment certificate supports it.

The 2018 certificate is evidence of the details printed on that certificate; it does not by itself establish that the registration is currently active or that no amendment/suspension/cancellation has occurred since issue. Check the GST Portal before first production use and obtain a current certificate if the registration details have changed.

## Bank details transcribed from the sample letterhead — not independently verified

| Field | Printed value |
|---|---|
| Bank | Punjab National Bank |
| IFSC | PUNB0048510 |
| Account name | Souviks |
| Account number | 04854015003137 |

The bank details above are transcribed from the supplied sample letterhead, not the GST certificate. Confirm the account name, number and IFSC against a bank-issued document before printing them on customer invoices or accepting transfers.

**Before the first production invoice:** verify current GST registration status on the GST Portal, obtain a current GST certificate if amended, confirm the bank details, and have the accountant approve the legal supplier-name presentation and tax invoice template. The template pre-populates the legal supplier name as `CHANDRANI SADHU (Proprietor - Souviks)`, but the field remains editable.


## Invoice generator implementation (11 November 2026)

A server-side implementation is prepared in the invoice-generator change set. It adds:
- a private invoice ledger and private PDF bucket;
- an atomic financial-year sequence with a 16-character maximum invoice serial (example: `SVK/26-27/000001`);
- a paid-order-only Edge Function that calculates GST-exclusive taxable value from GST-inclusive line prices, applies intra-State CGST/SGST or inter-State IGST, renders a PDF and records the PDF SHA-256;
- immutable issued invoice snapshots and a private, short-lived signed download URL; and
- invoice links in the authenticated order history and the post-payment page.

The invoice PDF contains supplier and recipient identity, GSTIN where provided, bill-to and ship-to addresses, place of supply/state code, HSN/SAC, quantity/UQC, taxable value, rate, tax and total. It states reverse-charge applicability from the configured supplier policy. It does not apply a DSC.

### Activation remains deliberately disabled

The code is not enabled for live invoice issuance until the following configuration is confirmed and installed as Supabase Edge Function secrets:

- `GST_INVOICE_ISSUANCE_ENABLED=true`
- `GST_INVOICE_SELLER_IDENTITY_VERIFIED=true` plus the supplier legal name, trade name, GSTIN, full registered address and state code.
- `GST_INVOICE_ELECTRONIC_ISSUANCE_APPROVED=true` after the accountant confirms the proposed electronically issued PDF process.
- `GST_INVOICE_REVERSE_CHARGE_APPLICABLE=true|false` after the accountant confirms Souviks' policy.
- No freight-tax secrets are required for the Souviks product invoice: the product invoice excludes freight and is issued from the verified product payment only. If Souviks later bills freight in its own name, adds a markup or acts as the supplier/agent for the transport service, obtain separate accountant approval and implement that treatment separately.

The earlier accountant green light concerned the 1,159 GST rate candidates. It is not evidence of approval for reverse-charge treatment or the electronic PDF issuance format. These flags must not be enabled based on the GST-rate approval alone. Separately, do not treat a Delhivery invoice addressed to Souviks as automatically transferable to the customer; confirm the carrier's billing arrangement and the intended pass-through treatment with the accountant.

The generator refuses to issue an invoice if even one order line lacks high-confidence classified HSN, the explicit approved GST candidate snapshot or a valid UQC. It also blocks unsupported bill-to/ship-to GSTIN state mismatches. Existing historic orders are not backfilled using later catalogue values.

**Not included in this change:** credit/debit notes, refund-linked invoice adjustments, email delivery for guest orders, and cryptographic DSC signing. Issued PDFs are immutable; statutory corrections must not overwrite them. The guest download capability is retained only in the payment return session; logged-in customers can retrieve issued invoices from My Account.

Before activation, run one controlled sandbox-to-PDF acceptance test and have the accountant review the rendered product invoice, seller identity, tax arithmetic, reverse-charge policy and electronic-issuance process. Confirm separately that the carrier invoice is appropriately addressed/transferable for the customer. Freight payment does not gate or change the product invoice. Cashfree live-payment controls are not changed by this invoice implementation.

## Invoice layout created from the supplied example

A one-page A4 fillable PDF has been prepared using the supplied letterhead PDF as its background and the supplied invoice image as the layout reference. The sample-report placeholder text has been masked. The template includes:

- recipient/B2B-B2C type, billing and delivery details, invoice number/date/due date, place of supply and state code;
- five editable item rows with description/part number, HSN/SAC, quantity, unit rate, taxable value, GST rate, tax amount and line total;
- taxable subtotal, separate CGST/SGST/IGST totals, round-off and invoice total;
- amount in words, payment terms/mode, remarks/delivery details and authorised-signatory name; and
- the bank details already printed in the supplied letterhead footer.

The example transaction's third-party buyer, furniture items, USD amounts, 15% tax rate and dates have not been carried into the template. No GST rate is pre-filled. Freight must be excluded from the Souviks product tax invoice. Share the original carrier-issued invoice separately when the carrier document and billing arrangement permit it.

**Limitations:** PDF fields are fillable, but totals and GST are not calculated automatically. This is a legacy manual layout prototype and is not the deployed server-side invoice generator. Do not use it to add freight to a Souviks product invoice; the live generator creates a product-only invoice, while the carrier's original shipping invoice is shared separately.
