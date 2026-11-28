/**
 * Creates (or finds again) a customer and an invoice in your TEST account, and saves the PDF.
 *
 *   KUMPARA_API_KEY=kp_test_... node examples/create-invoice.mjs
 */
import { writeFile } from 'node:fs/promises';
import { Kumpara, ApiError } from 'kumpara';

const kumpara = new Kumpara();
// Ends by itself: process.exitCode, not process.exit(), so open connections close cleanly
if (!kumpara.isTestMode) {
  console.error('This example only runs with a kp_test_ key.');
  process.exitCode = 1;
} else try {
  const customer = await kumpara.customers.create({
    type: 'person',
    name: 'Kari Nordmann',
    email: 'kari@example.no',
    address: 'Storgata 1', // an invoice needs the buyer's address (or org.nr. for a business)
    postalCode: '0150',
    city: 'Oslo',
    externalRef: 'example-customer-1',
  });

  const invoice = await kumpara.invoices.create({
    customerId: customer.id,
    lines: [{ name: 'Konsultasjon', quantity: 1.5, unit: 'time', unitPrice: 95000 }],
    externalRef: 'example-order-1', // run it again: you get the same invoice back
    send: true,                     // test account: no e-mail leaves Kumpara
  });

  console.log(`Invoice ${invoice.invoiceNumber}, KID ${invoice.kid}`);
  await writeFile(new URL('./invoice.pdf', import.meta.url), await kumpara.invoices.pdfBuffer(invoice.id));
  console.log('Saved examples/invoice.pdf');
} catch (err) {
  if (!(err instanceof ApiError)) throw err;
  console.error(`${err.message} (${err.code}${err.field ? ', field ' + err.field : ''})`);
  process.exitCode = 1;
}
