# Legal notices: review and release checklist

The operator is a registered sole trader trading as Mr Move, not an S.L. The legal identity is configured server-side, not committed to this public repository.

## Vercel configuration

Set the following environment variables for the review branch only until the operator approves publication. Do not include real values in source files or test fixtures.

- `LEGAL_OPERATOR_NAME`: registered legal name
- `LEGAL_OPERATOR_NIF`: tax identification number (NIE/NIF)
- `LEGAL_OPERATOR_ADDRESS`: confirmed full professional address

All three are required for a final notice. Until the address is confirmed, leave it unset or use the sentinel `PENDING`. A Vercel Preview deployment serves clearly marked draft pages, with its configured operator name, a business-address placeholder and a withheld tax ID. An incomplete production notice returns HTTP 503 and does not expose a partial identity. The deployed legal notice will intentionally display the full legal identity as required for the website. Do not configure production or merge before explicit approval.

English and Spanish routes are linked from all page footers. English/Spanish switch on the home page also switches the legal links. Legal pages have their own language links. The quote checkbox acknowledges the notice and requests a reply; it is not a marketing opt-in.

## Business review before launch

- Confirm the official professional address and accuracy of the sole trader's details; review if additional transport authorisation or other disclosures are required for the actual activity.
- Confirm the notices reflect real business practices and have a qualified adviser review them.
- Verify current processor agreements and actual international transfer safeguards with Vercel (hosting), Resend (quote delivery) and Bluehost (business mailbox), plus any other providers or service partners actually used. Confirm applicable technical-log retention and how to respond to rights and transfer-information requests.
- Implement six-month retention for quote enquiries that do not convert to a service, measured from last contact about the enquiry. Review monthly and remove expired enquiries from relevant business mailboxes and other records, subject to necessary legal preservation. Review mailbox trash/backups and provider retention capabilities; do not assume website code automatically deletes email or provider logs.
- Review externally loaded Google Fonts and Facebook images for privacy implications; review the legal basis, applicable third-party transfers and cookie requirements; re-audit before using new analytics or advertising tools.
- Review the notice upon a change of legal operator, providers, purpose, data practices, or legal requirements.
