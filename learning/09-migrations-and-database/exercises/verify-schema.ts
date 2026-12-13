import { contract, db } from '../../../prisma/db.js';

async function main() {
  const tablesPlan = db.raw.sql`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name
  `
    .returnsRow({ table_name: 'pg/text@1' })
    .build();

  const liveTables = await db.query(tablesPlan);
  const liveNames = new Set(liveTables.map((row) => row.table_name));
  const expectedTables = Object.keys(contract.storage.namespaces.public.entries.table);

  const missing = expectedTables.filter((name) => !liveNames.has(name));

  console.log({
    expectedTables,
    liveTables: Array.from(liveNames),
    missing,
    inSync: missing.length === 0,
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
