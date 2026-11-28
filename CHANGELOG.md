# Changelog

All notable changes to this package. Versions follow [Semantic Versioning](https://semver.org).

## [0.2.0] - unreleased

- Types for the new order and invoice fields: `orderReference`, `projectReference`, `contractReference`,
  `accountingCost`, `delivery`, `period`, `headerText`, `internalNote`; on lines `period`, `buyerItemRef`,
  `orderLineRef`; list filters `orderReference` and `projectReference`. Needs the Kumpara API from 26.11.2026.
- Segments: `kumpara.segments.list()` and `saveValue()`, `segments` on invoices, customers and the invoice list
  filter (`?segments[prosjekt]=`).
- Customer defaults (`paymentTermsDays`, `buyerReference`, `orderReferenceRequired`, `accountingCost`, `delivery`,
  `headerText`, `invoiceNote`, `segments`) and `customerDefaults` on new invoices. Needs the Kumpara API from 28.11.2026.
- Custom fields: `kumpara.customFields.list()`, `customFields` on invoices and customers.
- `kumpara.invoices.export()` (CSV for Excel, base64) and `kumpara.invoices.sums(by)` (sums per segment value).
- EHF: `channel` and `ehf` on invoices, `receivesEhf` on customers, webhook `invoice.delivered`.
- `invoices.exportCsv()` (the export as text), the `KUMPARA_BASE_URL` environment variable (a local or staging API),
  and examples in `examples/` (create-invoice, project-invoice, report).

## [0.1.1] - 2026-11-26

- TypeScript: the public types no longer need `@types/node` (`Uint8Array` in place of `Buffer`; at runtime it is still a Buffer)

## [0.1.0] - 2026-11-26

First release.

- `Kumpara` client with customers, products, invoices (send, paid, unpaid, credit, PDF), tenants, `me()` and `registry()`
- `withTenant()` to work in one of your customers' accounts (`X-Tenant-Id`)
- Errors by HTTP status, with the API's `code` and `field`
- Safe retries: 429 with `Retry-After`, and network errors and 5xx for GET and for POST with `externalRef` or `ref`
- `Webhook.constructEvent()` checks `Kumpara-Signature`
- TypeScript types, ESM and CommonJS, no runtime dependencies
