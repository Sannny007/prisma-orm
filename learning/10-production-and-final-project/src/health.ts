import { Router } from 'express';
import { db } from '../../../prisma/db.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  const plan = db.raw.sql`SELECT 1 AS ok`
    .returnsRow({ ok: 'pg/int4@1' })
    .build();
  const rows = await db.query(plan);

  if (rows[0]?.ok !== 1) {
    res.status(503).json({ status: 'error' });
    return;
  }

  res.json({ status: 'ok', database: 'connected' });
});
