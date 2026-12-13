import express from 'express';
import { db } from '../../../prisma/db.js';
import { loadEnvConfig } from '../src/env.js';

const { port } = loadEnvConfig();
const app = express();

app.use(express.json());

app.get('/health', async (_req, res) => {
  const plan = db.raw.sql`SELECT 1 AS ok`
    .returnsRow({ ok: 'pg/int4@1' })
    .build();
  const rows = await db.query(plan);
  res.json({ status: 'ok', database: rows[0]?.ok === 1 });
});

const server = app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});

process.once('SIGINT', () => {
  server.close(() => {
    void db.close();
  });
});
