import { Router } from 'express';
import { db } from '../../../prisma/db.js';
import { isRecord, parsePositiveInt } from '../../../src/lib/http.js';

export const usersPutRouter = Router();

usersPutRouter.put('/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  const body: unknown = req.body;

  if (id === null) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  if (!isRecord(body) || typeof body.name !== 'string') {
    res.status(400).json({ error: 'name must be a string' });
    return;
  }

  if (body.bio !== undefined && body.bio !== null && typeof body.bio !== 'string') {
    res.status(400).json({ error: 'bio must be a string or null' });
    return;
  }

  const user = await db.orm.public.User
    .where({ id })
    .update({
      name: body.name,
      ...(body.bio !== undefined ? { bio: body.bio } : {}),
    });

  if (user === null) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json(user);
});
