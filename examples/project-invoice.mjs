/**
 * An invoice with your account's own setup: a segment (for example Prosjekt), a custom field (for example
 * Bestiller), a customer with defaults, and how it was sent (e-mail or EHF). Runs in your TEST account only.
 *
 *   KUMPARA_API_KEY=kp_test_... node examples/project-invoice.mjs
 *
 * Segments and custom fields are set up in Kumpara under Innstillinger, Skjema. Without them the example still
 * runs, it just leaves them out.
 */
import { Kumpara, ApiError } from 'kumpara';

const kumpara = new Kumpara();
// Ends by itself: process.exitCode, not process.exit(), so open connections close cleanly
if (!kumpara.isTestMode) {
  console.error('This example only runs with a kp_test_ key.');
  process.exitCode = 1;
} else try {
  // The first segment type and its first active value, if the account has any
  const segments = {};
  const [type] = (await kumpara.segments.list()).types;
  const value = type?.values.find((v) => !v.archived);
  if (type && value) {
    segments[type.key] = value.code;
    console.log(`Segment ${type.name}: ${value.code} ${value.name}`);
  }

  // A text custom field, if the account has one
  const customFields = {};
  const field = (await kumpara.customFields.list()).find((f) => f.type === 'text');
  if (field) {
    customFields[field.key] = 'Kari';
    console.log(`Custom field ${field.label} = Kari`);
  }

  // A customer whose defaults fill in every new invoice to them
  const customer = await kumpara.customers.create({
    type: 'company',
    name: 'Eksempel Bygg AS',
    email: 'faktura@example.no',
    address: 'Strandgata 1',
    postalCode: '5003',
    city: 'Bergen',
    buyerReference: 'Kari Innkjøp',
    paymentTermsDays: 30,
    segments,
    externalRef: 'example-customer-2',
  });

  const invoice = await kumpara.invoices.create({
    customerId: customer.id,
    orderReference: 'PO-4500123',
    customFields,
    lines: [{ name: 'Rørarbeid', quantity: 3, unit: 'time', unitPrice: 95000 }],
    externalRef: 'example-order-2', // run it again: you get the same invoice back
    send: true,                     // test account: nothing leaves Kumpara
  });

  console.log(`Invoice ${invoice.invoiceNumber}: Deres ref. ${invoice.yourRef ?? '-'} (from the customer), due ${invoice.dueDateText}`);
  console.log('Segments:', invoice.segments, 'custom fields:', invoice.customFields);
  console.log(`Sent as ${invoice.channel ?? 'not sent'}${invoice.ehf ? ` (EHF ${invoice.ehf.status})` : ''}`);
} catch (err) {
  if (!(err instanceof ApiError)) throw err;
  console.error(`${err.message} (${err.code}${err.field ? ', field ' + err.field : ''})`);
  process.exitCode = 1;
}
