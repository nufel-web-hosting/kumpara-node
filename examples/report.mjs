/**
 * This year's invoices as CSV files for Excel (one row per invoice, and one per line), and the sums per value of
 * your first segment (for example per project). Read-only: a kp_test_ or kp_live_ key with the read right will do.
 *
 *   KUMPARA_API_KEY=kp_test_... node examples/report.mjs
 */
import { writeFile } from 'node:fs/promises';
import { Kumpara, ApiError } from 'kumpara';

const kumpara = new Kumpara();
const year = new Date().getFullYear();
const period = { from: `${year}-01-01`, to: `${year}-12-31` };

try {
  await writeFile(new URL(`./fakturaer-${year}.csv`, import.meta.url), await kumpara.invoices.exportCsv(period));
  await writeFile(new URL(`./fakturalinjer-${year}.csv`, import.meta.url), await kumpara.invoices.exportCsv({ ...period, lines: true }));
  console.log(`Saved examples/fakturaer-${year}.csv and examples/fakturalinjer-${year}.csv`);

  const [type] = (await kumpara.segments.list()).types;
  if (!type) {
    console.log('No segments set up (Innstillinger, Skjema in Kumpara): no sums per segment.');
  } else {
    await printSums(type);
  }
} catch (err) {
  if (!(err instanceof ApiError)) throw err;
  console.error(`${err.message} (${err.code}${err.field ? ', field ' + err.field : ''})`);
  process.exitCode = 1;
}

async function printSums(type) {
  const sums = await kumpara.invoices.sums(type.key, period);
  console.log(`\n${sums.type}, ${year}`);
  for (const row of [...sums.rows, { ...sums.total, code: null, name: 'Totalt' }]) {
    const name = `${row.code ?? ''} ${row.name}`.trim().padEnd(30);
    console.log(`  ${name} ${String(row.invoices).padStart(3)} fakturaer  netto ${row.netIncText.padStart(15)}  utestående ${row.openText.padStart(15)}`);
  }
}
