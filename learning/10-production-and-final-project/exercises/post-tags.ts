import { Router } from 'express';
import { db } from '../../../prisma/db.js';
import { isRecord, parsePositiveInt } from '../../../src/lib/http.js';

export const postTagsRouter = Router({ mergeParams: true });

postTagsRouter.post('/', async (req, res) => {
  const postIdValue: unknown = Object.getOwnPropertyDescriptor(
    req.params,
    'postId',
  )?.value;
  const postId = parsePositiveInt(postIdValue);
  const body: unknown = req.body;

  if (postId === null) {
    res.status(400).json({ error: 'postId must be a positive integer' });
    return;
  }

  if (!isRecord(body) || typeof body.name !== 'string' || body.name.trim().length === 0) {
    res.status(400).json({ error: 'name must be a non-empty string' });
    return;
  }

  const post = await db.orm.public.Post.first({ id: postId });
  if (post === null) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  const tagName = body.name.trim().toLowerCase();

  const link = await db.transaction(async (tx) => {
    const tag = await tx.orm.public.Tag.upsert({
      create: { name: tagName },
      update: {},
      conflictOn: { name: tagName },
    });

    await tx.orm.public.PostTag.upsert({
      create: { postId, tagId: tag.id },
      update: {},
    });

    return tag;
  });

  res.status(201).json(link);
});

postTagsRouter.delete('/:tagId', async (req, res) => {
  const postIdValue: unknown = Object.getOwnPropertyDescriptor(
    req.params,
    'postId',
  )?.value;
  const tagIdValue: unknown = Object.getOwnPropertyDescriptor(
    req.params,
    'tagId',
  )?.value;
  const postId = parsePositiveInt(postIdValue);
  const tagId = parsePositiveInt(tagIdValue);

  if (postId === null || tagId === null) {
    res.status(400).json({ error: 'postId and tagId must be positive integers' });
    return;
  }

  const deleted = await db.orm.public.PostTag
    .where({ postId, tagId })
    .delete();

  if (deleted === null) {
    res.status(404).json({ error: 'Post tag relation not found' });
    return;
  }

  res.status(204).end();
});
