# AD Code — Bank Resolution and Export-Courier Gate

**Evidence date:** 27 December 2026  
**Classification:** Internal operational/compliance research. Not a legal opinion or instruction to open a new bank account.

## 1. Current Souviks position

- The 5 December 2026 Union Bank escalation asked for an exception to the branch's stated one-year current-account tenure policy. The connected mailbox search through 27 December found no bank response.
- The account's reported age at the time was approximately six months. The one-year requirement is a **Union Bank internal acceptance condition reported by the branch**, not a minimum tenure rule located in the Customs / ICEGATE materials reviewed here.
- A valid AD Code / designated foreign-remittance bank arrangement remains unconfirmed. Do not file a shipping bill or dispatch another goods export on the assumption that an IEC and a courier booking alone satisfy the export-bank registration steps.

## 2. New ICEGATE / CBIC evidence

### Union Bank is listed as active for ICEGATE's INC/ADC integration

ICEGATE's **Active INC and ADC Bank List**, dated 13 October 2026, lists **Union Bank** in its active list (31 banks). This means it is included in ICEGATE's active bank-integration list; it does **not** mean the branch has agreed to issue an AD Code for Souviks or that the account has passed a live API check.

- ICEGATE registration advisories (includes the 13 October 2026 active/inactive bank list): https://www.icegate.gov.in/advisories/registration
- Direct ICEGATE PDF: https://www.icegate.gov.in/sites/default/files/2026-10/Active%20INC%20and%20ADC%20Bank%20List.pdf

### CBIC Circular 51/2026-Customs — 1 December 2026

CBIC Circular No. 51/2026-Customs (F.No.450/145/2023-Cus IV) introduced API-based verification for registration/modification of AD Code and incentive bank account details on ICEGATE. For banks integrated with ICEGATE, the prescribed electronic checks include bank account number, account-holder name, IFSC, AD Code wherever applicable, and linkage to the exporter's IEC and PAN where supported. Applications passing prescribed validations are approved automatically without manual Customs-officer approval. For banks not integrated, the existing document-based procedure under Instruction 25/2023 continues.

- Official CBIC circular: https://taxinformation.cbic.gov.in/view-pdf/1003363/ENG/Circulars
- Circular text copy for reference: https://www.caalley.com/cus26/Circular-No-51-2026.pdf
- ICEGATE registration advisories: https://www.icegate.gov.in/advisories/registration

**Effect for Souviks:** Union Bank being on the active list makes an API-validation route worth testing first. The circular does not compel the bank to waive its own risk policy or create an AD Code if the required bank-side relationship is not issued/mapped. The branch must confirm the exact reason for the one-year condition and whether it can validate the existing account / exporter linkage through its connected ICEGATE process.

### Multiple AD Codes and customs-port registration

CBIC/DGoS Advisory 10/2022 dated 14 June 2022 states that an AD Code with its associated bank account is registered at one Customs port and then is available at all Customs locations. It also states that multiple AD Codes and associated accounts can be registered against one IEC. Any later change to the AD Code/account details is made at the port where that code was registered.

- DGoS / ICES Advisory 10/2022 (hosted by Chennai Customs): https://chennaicustoms.gov.in/wp-content/uploads/2024/12/ICES-Advisory-No-10_2022-1.pdf

This is a legitimate contingency if Union Bank does not approve the existing account: Souviks may evaluate a separate account and AD Code with another authorised dealer bank, while keeping the **same IEC/proprietorship**. Before acting, obtain written confirmation from the proposed bank and the accountant/Customs broker on KYC, business-account eligibility, forex charges, designated remittance routing, EDPMS handling, account-name/PAN/IEC matching and ICEGATE registration. Do not use another company's AD Code, IEC or bank account as a workaround.

## 3. Do not confuse ICEGATE's two bank-account categories

ICEGATE's Bank Account Management workflow separates:

1. **Foreign Remittance Account (AD Code):** declares the bank account/AD Code used for export foreign remittances.
2. **Refund / Incentive Account:** used to receive eligible export incentives/refunds.

They are distinct account types in ICEGATE. Confirm which account is required for the selected tax/remittance route and register each in the correct workflow. An account entered for export incentives does not, by itself, establish the Foreign Remittance Account / AD Code registration.

- ICEGATE Bank Account Management User Manual, 1 October 2026, v1.02: https://www.icegate.gov.in/advisories/registration
- ICEGATE Login and Dashboard User Manual, 16 January 2026, v1.04: https://www.icegate.gov.in/sites/default/files/2026-01/User-Manual-Login-and-Dashboard_V1.04.pdf

## 4. Courier exports are not exempt from the AD Code gate

The CBIC Express Cargo Clearance System (ECCS) public guidance says authorised couriers must enter a valid AD Code registered with ICEGATE when filing Courier Bills of Entry / Courier Shipping Bills (CBEs/CSBs). The official prescribed Courier Shipping Bill form also has a dedicated AD Code field. For courier shipments where an incentive-bearing shipping bill is filed through ICES at the International Courier Terminal, CBIC requires AD Code and associated bank-account registration at the relevant Customs location, if not already done.

- CBIC ECCS portal and guidance: https://courier.cbic.gov.in/
- Courier Shipping Bill forms (ECCS Regulations): https://www.courier.cbic.gov.in/regulation/2022/Updated%20ECCS%20Regulation%20with%20forms.pdf
- CBIC Circular 15/2024-Customs, 12 September 2024, courier export benefit processing: https://courier.cbic.gov.in/ECCS/advisory/2024/Circular%20No.%2015-2024-Customs%20dated%2012.09.2024.pdf
- CBIC ECCS AD Code / CSB advisory: https://courier.cbic.gov.in/advisory/2023/Adv-03-2023.pdf

**Kenya Tata 407 case implication:** the connected buyer email confirms a dispatch notification but not the carrier or customs filing route. Before this is counted as a compliant goods export, recover the AWB, invoice, courier CBE/CSB or cargo shipping bill, and confirm which exporter name/IEC/AD Code the authorised courier filed. If the carrier says a valid AD Code was used, reconcile that code and account to Souviks' IEC and bank records. If it was not Souviks' registered code, do not assume it can be retrofitted or that the shipment was cleared compliantly; have the courier, bank and Customs broker explain the actual filing path.

## 5. Current FEMA export rules — effective 1 October 2026

RBI Notification No. FEMA 23(R)/2026-RB, amended up to 2 November 2026, supersedes the 2015 Export of Goods & Services Regulations for transactions undertaken on or after 1 October 2026.

For Souviks' goods exports:

- The exporter must furnish an Export Declaration Form (EDF) specifying the full export value at the time of export. For goods exported through an EDI Customs port, the EDF is deemed to be submitted as part of the shipping bill.
- Full export value must be realised and repatriated within **nine months from shipment** for goods. Where the export is invoiced and/or settled in INR, the period is **twelve months from shipment**. An AD may extend the period on a reasoned exporter request if satisfied.
- The AD bank must satisfy itself about the genuineness of the export transaction and update/close the EDPMS entry when crediting export proceeds. For a shipping bill value up to ₹10 lakh, the regulation permits EDPMS closure based on an exporter declaration of full or partial realisation, subject to the AD's process.
- When an export advance is received, the advance and export proceeds are to be routed through the same AD. A different AD may be used if the exporter intimates both the existing and new AD banks.
- The AD is required to publish its trade-related policy and main SOP for export/import transactions. Request Union Bank's written policy / applicable circular behind the reported one-year current-account condition.

This matters to pricing and cash-flow assumptions: do not use the superseded 2015 framework or a generic “one-year realisation” assumption for 2026 transactions. The standard period and the INR invoicing/settlement period differ.

### Union Bank's published SOP — what it does and does not establish

The bank's publicly accessible *Gist of SOP on handling of Export and Import transactions* is useful for a focused written escalation:

- The document includes controls for **newly opened current accounts up to six months** in its import-remittance section (section 17.7). That is not an AD Code issuance rule and does not prove the Souviks account is eligible; it is a distinct transaction-control provision.
- It contains a **six-month regular-customer** condition in section 14.3 for a particular regularisation case involving export shipping documents sent directly to the overseas consignee. That is not a general one-year current-account rule for AD Code registration.
- A search of the published SOP did not locate a blanket one-year account-tenure condition for export AD Code registration. This is not conclusive proof no separate branch/internal policy exists; Union Bank should be asked to identify the exact circular/policy and the competent authority that approved it.

The appropriate escalation is therefore to ask Union Bank for (a) the exact policy clause and whether it applies to issuing/mapping an AD Code or only to a specific transaction/limit, (b) the bank's API-validation outcome under the current ICEGATE integration process and the 1 December CBIC circular, and (c) whether the existing account can be supported subject to account/IEC/PAN KYC and export monitoring. Do not state that the bank is legally required to waive its internal threshold.

Sources:
- RBI, FEMA 23(R)/2026-RB, amended to 2 November 2026: https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13277&Mode=0
- RBI, FAQs on the 2026 Export and Import Regulations (issued November 2026): https://rbi.org.in/commonman/Upload/English/FAQs/PDFs/FAQSEDF20112026.pdf
- RBI press release, 20 November 2026, confirming the Second Amendment and 1 October 2026 effective date: https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=64009
- Union Bank of India, Gist of SOP on handling of Export and Import transactions: https://www.unionbankofindia.bank.in/pdf/gist-of-sop-on-handling-of-export-and-import-transactions.pdf

## 6. Recommended resolution sequence

| Priority | Action | Proof required | Decision |
|---|---|---|---|
| P0 | Ask Union Bank's designated trade-finance / AD branch to verify the existing account under ICEGATE's current API-linked process and state the precise reason for refusing the AD Code before one year | Written branch response; bank/IFSC/account-holder/IEC/PAN mapping confirmation; any API validation error or rejection reason | Continue with Union Bank only if it will issue/map the code and support export proceeds |
| P0 | If Union Bank's one-year rule remains firm, obtain a written checklist from 2–3 active ICEGATE-integrated AD banks before opening any new account | Written confirmation of business-current-account opening conditions, age policy (if any), AD Code issuance, charges, remittance handling and ICEGATE linkage | Compare genuine bank options; no account opening until owner approval |
| P0 | Ask ICEGATE / Customs broker which Customs location should be selected for the first AD Code registration | Broker-confirmed port code; account class and document route | Register at one suitable port; the registered AD Code is then available across Customs locations under Advisory 10/2022 |
| P0 | Distinguish the Foreign Remittance Account from Refund/Incentive Account and validate the bank arrangement for Souviks' IGST-paid export route | ICEGATE screenshots/status for both account categories; accountant's written route | Do not mistake refund-account setup for AD Code completion |
| P0 | Reconcile the Kenya Tata 407 dispatch with the actual exporter, courier and customs filings | AWB, GST/commercial invoice, packing list, CBE/CSB or shipping bill, LEO/clearance evidence, AD Code used, proof of delivery and bank proceeds route | Record as export only after the actual filing path and destination are evidenced |
| P1 | After the AD Code is registered, verify status at Customs in ICEGATE and test the first export with the broker before handing over cargo | ICEGATE Customs status; accepted shipping-bill/CSB filing path; bank's confirmation of remittance monitoring | Enable controlled shipment dispatch |

## 7. Boundaries and no-go rules

- Do not claim the Union Bank one-year requirement is a government regulation; the evidence currently identifies it as a branch/bank policy communicated to Souviks.
- Do not claim CBIC's API automation waives bank KYC, IEC/PAN linkage or the bank's issuance/approval of the AD Code.
- Do not open a second current account, switch banks, incur account fees or transfer export proceeds without the owner's approval.
- Do not use a third party's AD Code, IEC or bank account to route Souviks' goods.
- Do not treat the Kenya buyer's dispatch email as proof of a compliant export or as an export precedent until the AWB and actual customs declaration are obtained.
- The public export pages remain unchanged. No blanket lane, customs or DDP promise is authorised by this note.

