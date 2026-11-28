/**
 * Request shapes follow https://kumpara.no/docs. Answers are typed with the fields most code needs; every answer
 * also carries the rest of what the API returns. All amounts are in øre (149 kr = 14900).
 */

export interface ListParams {
  q?: string;
  page?: number;
}

export interface CustomerInput {
  type: 'company' | 'person';
  name: string;
  orgNumber?: string;
  email?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  /** Default NO. */
  country?: string;
  contactName?: string;
  phone?: string;
  note?: string;
  /** Your own id for the customer: the same externalRef again updates the same customer. */
  externalRef?: string;
  // Defaults, filled into the empty fields of this customer's invoices and drafts. Left out = kept as they are.
  /** Fills dueDays. */
  paymentTermsDays?: number | null;
  /** Fills yourRef ("Deres ref."). */
  buyerReference?: string | null;
  /** No invoice to this customer without orderReference. */
  orderReferenceRequired?: boolean;
  accountingCost?: string | null;
  delivery?: DeliveryAddress | null;
  headerText?: string | null;
  /** Fills note (below the lines). */
  invoiceNote?: string | null;
  segments?: Segments;
  /** Default values for the account's own fields. */
  customFields?: CustomFieldValues;
}

/** Values for the account's own fields by key: { bestiller: 'Kari', 'km-stand': '12500.5' }. Empty string empties one. */
export type CustomFieldValues = Record<string, string>;

export interface CustomField {
  slot: 1 | 2 | 3;
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'choice';
  /** For choice: the list. */
  options: string[];
  /** On the PDF; else only in Kumpara, the API and webhooks. */
  printed: boolean;
}

export interface ExportParams extends InvoiceListParams {
  /** Issue date from, YYYY-MM-DD. */
  from?: string;
  /** Issue date to, YYYY-MM-DD. */
  to?: string;
  customerId?: number;
  /** One row per invoice line instead of per invoice. */
  lines?: boolean;
}

export interface ExportFile {
  filename: string;
  contentType: string;
  size: number;
  /** The CSV (UTF-8 with BOM, semicolons, decimal comma), base64. */
  base64: string;
  count: number;
}

export interface SegmentSumsRow {
  code: string | null;
  name: string;
  invoices: number;
  credits: number;
  /** In øre; credit notes count negative. */
  netEx: number;
  netInc: number;
  paid: number;
  open: number;
  invoicedInc: number;
  creditedInc: number;
  netExText: string;
  netIncText: string;
  invoicedIncText: string;
  creditedIncText: string;
  paidText: string;
  openText: string;
}

export interface SegmentSums {
  by: string;
  type: string;
  from: string;
  to: string;
  rows: SegmentSumsRow[];
  total: Omit<SegmentSumsRow, 'code' | 'name'>;
}

/** Segment codes by segment key: { prosjekt: '1001', avdeling: 'OSLO' }. An empty string removes one. */
export type Segments = Record<string, string>;

export interface SegmentValueInput {
  code: string;
  name: string;
  /** true: not offered for new picks; invoices and drafts that have it keep it. */
  archived?: boolean;
}

export interface SegmentValue {
  id: number;
  code: string;
  name: string;
  archived: boolean;
}

export interface SegmentList {
  types: Array<{
    slot: 1 | 2;
    key: string;
    name: string;
    /** This segment's code is also the project reference (EHF). */
    ehfProject: boolean;
    values: SegmentValue[];
  }>;
}

export interface ProductInput {
  name: string;
  /** In øre. */
  unitPrice?: number;
  /** Default stk. */
  unit?: string;
  description?: string;
  productNumber?: string;
  vatRate?: 0 | 12 | 15 | 25;
  priceIncludesVat?: boolean;
}

export interface InvoiceLineInput {
  name: string;
  /** May have decimals: 1.5. */
  quantity?: number;
  /** In øre. */
  unitPrice?: number;
  unit?: string;
  description?: string;
  vatRate?: 0 | 12 | 15 | 25;
  priceIncludesVat?: boolean;
  discountPercent?: number;
  productId?: number;
  /** The period this line covers. */
  period?: Period | null;
  /** The buyer's own item number ("Deres varenr."). */
  buyerItemRef?: string;
  /** The line number in the buyer's purchase order. */
  orderLineRef?: string;
}

/** YYYY-MM-DD, both ends included. */
export interface Period {
  start: string;
  end: string;
}

export interface DeliveryAddress {
  name?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  /** Two letters, default NO. */
  country?: string;
}

/** References, delivery and period: all optional, printed on the PDF where set, each with its place in EHF. */
export interface DocumentFieldsInput {
  /** The buyer's purchase order number ("Deres ordrenr."); also in the e-mail subject. */
  orderReference?: string;
  /** The buyer's reference ("Deres ref."); public buyers require it in EHF. */
  yourRef?: string;
  /** Your contact person ("Vår ref."). */
  ourRef?: string;
  projectReference?: string;
  contractReference?: string;
  /** The buyer's own posting string ("Kontostreng"). */
  accountingCost?: string;
  /** Only when delivery goes somewhere other than the invoice address. */
  delivery?: DeliveryAddress | null;
  /** YYYY-MM-DD; left out = the day the invoice is made. */
  deliveryDate?: string;
  /** The period the invoice covers; the delivery date becomes its last day. */
  period?: Period | null;
  /** Printed above the lines (`note` is printed below). */
  headerText?: string;
  /** For you only: never printed, sent or in webhooks. */
  internalNote?: string;
  /** The account's segments, by key (see kumpara.segments.list()). */
  segments?: Segments;
  /** The account's own fields, by key (see kumpara.customFields.list()). */
  customFields?: CustomFieldValues;
}

export interface InvoiceInput extends DocumentFieldsInput {
  customerId: number;
  lines: InvoiceLineInput[];
  /** Your order id: the same externalRef again gives the same invoice back, never a new one and never a second e-mail. */
  externalRef?: string;
  /** E-mail the invoice as PDF to the customer. */
  send?: boolean;
  /** Create it as already paid (a receipt). */
  paid?: boolean;
  dueDays?: number;
  /** Printed below the lines. */
  note?: string;
  /** Default true: the customer's defaults fill the fields you left empty. */
  customerDefaults?: boolean;
}

export interface InvoiceListParams extends ListParams {
  filter?: '' | 'open' | 'overdue' | 'paid' | 'credited' | 'credit';
  /** Exact match on the buyer's PO number. */
  orderReference?: string;
  /** Exact match on the project. */
  projectReference?: string;
  /** Exact match on segment codes: { prosjekt: '1001' }. */
  segments?: Segments;
}

export interface MarkPaidInput {
  /** YYYY-MM-DD */
  paidDate?: string;
  paidRef?: string;
}

export interface TenantInput {
  /** Your own id for the account: the same ref again gives the same account back (and is not charged again). */
  ref: string;
  name: string;
  orgNumber?: string;
  email?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  bankAccount?: string;
  kidMode?: 'mod10' | 'mod11' | 'message';
  vatRegistered?: boolean;
  defaultVatRate?: 0 | 12 | 15 | 25;
  phone?: string;
  website?: string;
  paymentTermsDays?: number;
  invoiceNote?: string;
  invoiceColor?: string;
  /** First invoice number in the account (default 1000000). Cannot be changed later. */
  invoiceStart?: number;
}

/** Any answer from the API: the documented fields plus whatever else it returns. */
export type KumparaObject = Record<string, unknown>;

export interface Customer extends KumparaObject {
  id: number;
  name: string;
  /** In ELMA: invoices go as EHF. null = not checked yet. */
  receivesEhf: boolean | null;
}

export interface Product extends KumparaObject {
  id: number;
  name: string;
}

export interface Invoice extends KumparaObject {
  id: number;
  kind: 'invoice' | 'credit';
  invoiceNumber: number;
  kid: string;
  kidMode: 'mod10' | 'mod11' | 'message';
  externalRef: string | null;
  orderReference: string | null;
  projectReference: string | null;
  contractReference: string | null;
  accountingCost: string | null;
  delivery: (DeliveryAddress & { country: string }) | null;
  deliveryDate: string;
  period: Period | null;
  headerText: string | null;
  internalNote: string | null;
  segments: Segments | null;
  segmentList: Array<{ key: string; type: string; code: string; name: string; ehfProject: boolean }>;
  customFields: CustomFieldValues | null;
  customFieldList: Array<{ key: string; label: string; type: CustomField['type']; value: string; valueText: string; printed: boolean }>;
  /** How it was sent: email, or ehf to the buyer's accounting system (null = not sent). */
  channel: 'email' | 'ehf' | null;
  ehf: { status: 'pending' | 'queued' | 'sending' | 'delivered' | 'failed' | 'test'; statusText: string; error: string | null } | null;
}

export interface InvoicePdf {
  filename: string;
  contentType: string;
  size: number;
  base64: string;
}

export interface Tenant extends KumparaObject {
  id: number;
  ref: string;
  name: string;
}

export interface WebhookEvent {
  id: string;
  type: 'invoice.issued' | 'invoice.sent' | 'invoice.delivered' | 'invoice.paid' | 'invoice.unpaid' | 'invoice.credited' | 'invoice.overdue' | (string & {});
  created: number;
  livemode: boolean;
  tenantId: number | null;
  data: { invoice?: KumparaObject } & KumparaObject;
}
