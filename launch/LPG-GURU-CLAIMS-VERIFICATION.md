# LPG Guru claims: verification list for the technical team

The website lists LPG Guru capabilities exactly as the company profile PDF states them. Two of them, **e-invoicing** and **GST filing**, are not yet confirmed as live in production. The 7 Dec 2026 product-claims check (`org/departments/marketing/seo-execution-2026-12-07/SEO-PRODUCT-CLAIMS-VERIFICATION.md`, row 9) found related code (`gstUsageController`, an invoice controller) but no confirmation that the features are live in production. The office product note (`org/knowledge/PRODUCT.md`) describes LPG Guru as compliant with GST, e-Invoice and e-Way Bill. That note is a summary, not a production check.

## Every place the claims appear
All of them now read from one switch: `PRODUCT_CLAIMS` in `lib/site.ts`.

| # | Page | Where | Current wording | If softened |
|---|---|---|---|---|
| 1 | Home `/` | LPG Guru capability cards | Card "E-invoicing": "Invoicing handled inside the same platform that records the sale." | Card "Billing and invoices": "Ask us how LPG Guru handles billing for your distributorship." |
| 2 | Home `/` | LPG Guru capability cards | Card "GST filing": "GST work supported from the same records, rather than re-keyed from paper." | Card "Tax administration": "Ask us how LPG Guru supports the tax work of your distributorship." |
| 3 | Products `/products` | Capabilities grid | Same two cards as above | Same as above |
| 4 | Products `/products` | Meta description (Google snippet) | "…CRM, data management, e-invoicing, GST filing, HRMS, accounting and workflows." | The two terms are dropped (121 characters, within the audit's 70–160 range) |
| 5 | Products `/products` | Introduction paragraph | "…together with e-invoicing, GST filing, HRMS and accounting…" | "…together with HRMS and accounting…" |
| 6 | Products `/products` | SoftwareApplication structured data | "…e-invoicing, GST filing, HRMS, accounting and business workflows." | The two terms are dropped |
| 7 | Industries `/industries` | "How LPG Guru helps" | "…together with e-invoicing, GST filing, HRMS, accounting and workflow management…" | The two terms are dropped |
| – | Industries and Products | Challenge cards | "Invoicing, GST and accounting demand accuracy…", "Invoicing, tax and accounting work that takes time…" | Unchanged. These describe the customer's problem and make no product claim. |

Softening was tested with a full build. The card count, order and grid stay the same, and the page height is the same on Home, Industries and desktop Products. Mobile Products is 30 px shorter because the intro paragraph loses one line. The cards keep their icons.

## Questions for tech (answer each with live, not live, or partly)
1. **E-invoicing:** Does LPG Guru in production generate GST e-invoices, meaning it registers them with the Invoice Registration Portal and receives an IRN and QR code, for at least one live distributor? Or does it produce standard tax invoices only?
2. **GST filing:** Does LPG Guru file GST returns (for example GSTR-1 or GSTR-3B) to the GST portal, directly or through a GSP? Or does it prepare GST data and reports that the distributor or their accountant then files?
3. **Accounting and HRMS** (listed in the profile, no doubt raised so far): confirm both are live. HRMS and payroll already appear in the demo screenshots used on the site.

## How the answer is applied (one line in `lib/site.ts`)
- **Live:** `status: "verified"`. The wording stays as it is.
- **Not live:** `status: "soften"`. The neutral wording above replaces it.
- **Partly** (for example, it prepares GST reports but does not file): set `"soften"` now. Marketing then writes an accurate term, such as "GST reports", for owner approval.

Until both are resolved, `npm run prelaunch` reports the launch as blocked.

## Azure Boards ticket: **AB#1933** (filed 8 Dec 2026 on the owner's instruction)
https://dev.azure.com/solarcventures/LPG%20Guru/_workitems/edit/1933 · Task · P2 · assigned to Partha · state New

The filed ticket asks tech to verify four things independently, with evidence or screenshots:
1. whether an IRN is generated through the live workflow
2. whether LPG Guru submits GST returns or only prepares reports and data
3. which features are live for customers
4. any limitations or conditions

The website wording stays unchanged (status `pending`) until the answers come back.

### Original draft (kept for reference)
**[PRODUCT] Confirm e-invoicing and GST filing are live in production (website claims)**
Priority P2 · Assignee: Partha · CC: Shabdendhu, Owner

- **Why (plain):** The new Solarc Ventures website says LPG Guru does e-invoicing and GST filing, as the company profile does. We must not publish a claim the product does not deliver.
- **To-do:**
  - [ ] Answer question 1 (e-invoicing with IRN, live in production?)
  - [ ] Answer question 2 (GST return filing, or reports only?)
  - [ ] Confirm accounting and HRMS are live
- **Done when:** each item is answered live, not live or partly, with a distributor or screen as evidence.
- **Note:** this blocks the Solarc website launch. Nothing changes in the product.
