import { db } from '../../../prisma/db.js';
import { loadEnvConfig } from './env.js';

async function checkConnection() {
  const config = loadEnvConfig();
  const plan = db.raw.sql`SELECT 1 AS ok`
    .returnsRow({ ok: 'pg/int4@1' })
    .build();
  const rows = await db.query(plan);

  console.log({
    port: config.port,
    connected: rows[0]?.ok === 1,
  });
}

checkConnection()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
