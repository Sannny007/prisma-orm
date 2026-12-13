import { Router } from 'express';
import { db } from '../../../../prisma/db.js';
import { isRecord, parsePositiveInt } from '../../../../src/lib/http.js';

export const tagsRouter = Router();

tagsRouter.get('/', async (_req, res) => {
  const tags = await db.orm.public.Tag
    .include('posts', (posts) => posts.count())
    .orderBy((tag) => tag.name.asc())
    .all();

  res.json(
    tags.map(({ posts, ...tag }) => ({
      ...tag,
      postCount: posts,
    })),
  );
});

tagsRouter.post('/', async (req, res) => {
  const body: unknown = req.body;

  if (!isRecord(body) || typeof body.name !== 'string' || body.name.trim().length === 0) {
    res.status(400).json({ error: 'name must be a non-empty string' });
    return;
  }

  const name = body.name.trim().toLowerCase();
  const tag = await db.orm.public.Tag.upsert({
    create: { name },
    update: {},
    conflictOn: { name },
  });

  res.status(201).json(tag);
});

tagsRouter.delete('/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id);

  if (id === null) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const deleted = await db.orm.public.Tag.where({ id }).delete();

  if (deleted === null) {
    res.status(404).json({ error: 'Tag not found' });
    return;
  }

  res.status(204).end();
});
