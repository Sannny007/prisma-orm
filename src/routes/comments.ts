import { Router } from 'express';
import { isRecord, parseParamId, parsePositiveInt } from '../lib/http.js';
import { db } from '../lib/prisma.js';

export const commentsRouter = Router({ mergeParams: true });

commentsRouter.get('/', async (req, res) => {
  const postId = parseParamId(req.params, 'postId');

  if (postId === null) {
    res.status(400).json({ error: 'postId must be a positive integer' });
    return;
  }

  const comments = await db.orm.public.Comment
    .where({ postId })
    .include('author')
    .orderBy((comment) => comment.createdAt.asc())
    .all();

  res.json(comments);
});

commentsRouter.post('/', async (req, res) => {
  const postId = parseParamId(req.params, 'postId');
  const body: unknown = req.body;

  if (postId === null) {
    res.status(400).json({ error: 'postId must be a positive integer' });
    return;
  }

  if (!isRecord(body) || typeof body.text !== 'string' || body.text.trim().length === 0) {
    res.status(400).json({
      error: 'text must be a non-empty string and authorId must be a positive integer',
    });
    return;
  }

  const authorId = parsePositiveInt(body.authorId);
  if (authorId === null) {
    res.status(400).json({ error: 'authorId must be a positive integer' });
    return;
  }

  const comment = await db.orm.public.Comment.create({
    text: body.text,
    postId,
    authorId,
  });

  res.status(201).json(comment);
});

commentsRouter.delete('/:commentId', async (req, res) => {
  const postId = parseParamId(req.params, 'postId');
  const commentId = parseParamId(req.params, 'commentId');

  if (postId === null || commentId === null) {
    res.status(400).json({ error: 'postId and commentId must be positive integers' });
    return;
  }

  const deleted = await db.orm.public.Comment
    .where({ id: commentId, postId })
    .delete();

  if (deleted === null) {
    res.status(404).json({ error: 'Comment not found' });
    return;
  }

  res.status(204).end();
});
