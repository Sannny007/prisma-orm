import { or } from '@prisma/orm-postgres/orm-client';
import { Router } from 'express';
import {
  isRecord,
  parseNonNegativeInt,
  parseParamId,
  parsePositiveInt,
} from '../lib/http.js';
import { db } from '../lib/prisma.js';

export const postsRouter = Router();

postsRouter.get('/stats', async (_req, res) => {
  const [allPosts, publishedPosts] = await Promise.all([
    db.orm.public.Post.aggregate((post) => ({ total: post.count() })),
    db.orm.public.Post
      .where({ published: true })
      .aggregate((post) => ({ published: post.count() })),
  ]);

  res.json({
    total: allPosts.total,
    published: publishedPosts.published,
    draft: allPosts.total - publishedPosts.published,
  });
});

postsRouter.get('/', async (req, res) => {
  const limit = parsePositiveInt(req.query.limit) ?? 20;
  const offset = parseNonNegativeInt(req.query.offset) ?? 0;
  const cursor = req.query.cursor !== undefined ? parsePositiveInt(req.query.cursor) : null;
  const authorId = req.query.authorId !== undefined ? parsePositiveInt(req.query.authorId) : null;
  const publishedValue = req.query.published;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  if (req.query.cursor !== undefined && cursor === null) {
    res.status(400).json({ error: 'cursor must be a positive integer' });
    return;
  }

  if (req.query.authorId !== undefined && authorId === null) {
    res.status(400).json({ error: 'authorId must be a positive integer' });
    return;
  }

  let published: boolean | undefined;
  if (publishedValue === 'true') {
    published = true;
  } else if (publishedValue === 'false') {
    published = false;
  } else if (publishedValue !== undefined) {
    res.status(400).json({ error: 'published must be true or false' });
    return;
  }

  let collection =
    published === undefined
      ? db.orm.public.Post
      : db.orm.public.Post.where({ published });

  if (authorId !== null) {
    collection = collection.where({ authorId });
  }

  if (search.length > 0) {
    const pattern = `%${search}%`;
    collection = collection.where((post) =>
      or(post.title.ilike(pattern), post.content.ilike(pattern)),
    );
  }

  const baseQuery = collection
    .include('author')
    .include('tags', (postTags) => postTags.include('tag'));

  if (cursor !== null) {
    const posts = await baseQuery
      .orderBy((post) => post.id.desc())
      .cursor({ id: cursor })
      .limit(limit)
      .all();

    res.json(posts);
    return;
  }

  const posts = await baseQuery
    .orderBy([(post) => post.createdAt.desc(), (post) => post.id.desc()])
    .offset(offset)
    .limit(limit)
    .all();

  res.json(posts);
});

postsRouter.post('/', async (req, res) => {
  const body: unknown = req.body;

  if (!isRecord(body) || typeof body.title !== 'string') {
    res.status(400).json({
      error: 'title must be a string and authorId must be a positive integer',
    });
    return;
  }

  const authorId = parsePositiveInt(body.authorId);
  if (authorId === null) {
    res.status(400).json({
      error: 'title must be a string and authorId must be a positive integer',
    });
    return;
  }

  if (body.content !== undefined && typeof body.content !== 'string') {
    res.status(400).json({ error: 'content must be a string' });
    return;
  }

  if (body.published !== undefined && typeof body.published !== 'boolean') {
    res.status(400).json({ error: 'published must be a boolean' });
    return;
  }

  let tagNames: string[] = [];
  if (body.tags !== undefined) {
    if (
      !Array.isArray(body.tags) ||
      !body.tags.every((item) => typeof item === 'string' && item.trim().length > 0)
    ) {
      res.status(400).json({ error: 'tags must be an array of non-empty strings' });
      return;
    }

    tagNames = Array.from(
      new Set(body.tags.map((item) => item.trim().toLowerCase())),
    );
  }

  const post = await db.transaction(async (tx) => {
    const created = await tx.orm.public.Post.create({
      title: body.title as string,
      authorId,
      ...(typeof body.content === 'string' ? { content: body.content } : {}),
      ...(typeof body.published === 'boolean' ? { published: body.published } : {}),
    });

    for (const tagName of tagNames) {
      const tag = await tx.orm.public.Tag.upsert({
        create: { name: tagName },
        update: {},
        conflictOn: { name: tagName },
      });

      await tx.orm.public.PostTag.upsert({
        create: { postId: created.id, tagId: tag.id },
        update: {},
      });
    }

    return tx.orm.public.Post
      .include('author')
      .include('tags', (postTags) => postTags.include('tag'))
      .first({ id: created.id });
  });

  res.status(201).json(post);
});

postsRouter.get('/:id', async (req, res) => {
  const id = parseParamId(req.params, 'id');

  if (id === null) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const post = await db.orm.public.Post
    .include('author')
    .include('comments', (comments) =>
      comments
        .include('author')
        .orderBy((comment) => comment.createdAt.asc()),
    )
    .include('tags', (postTags) => postTags.include('tag'))
    .first({ id });

  if (post === null) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  res.json(post);
});

postsRouter.patch('/:id', async (req, res) => {
  const id = parseParamId(req.params, 'id');
  const body: unknown = req.body;

  if (id === null) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  if (!isRecord(body)) {
    res.status(400).json({ error: 'request body must be an object' });
    return;
  }

  const update = {
    ...(typeof body.title === 'string' ? { title: body.title } : {}),
    ...(typeof body.content === 'string' || body.content === null
      ? { content: body.content }
      : {}),
    ...(typeof body.published === 'boolean'
      ? { published: body.published }
      : {}),
  };

  if (Object.keys(update).length === 0) {
    res.status(400).json({
      error: 'provide title, content, or published',
    });
    return;
  }

  const post = await db.orm.public.Post
    .where({ id })
    .update(update);

  if (post === null) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  res.json(post);
});

postsRouter.delete('/:id', async (req, res) => {
  const id = parseParamId(req.params, 'id');

  if (id === null) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const post = await db.orm.public.Post.where({ id }).delete();

  if (post === null) {
    res.status(404).json({ error: 'Post not found' });
    return;
  }

  res.status(204).end();
});

postsRouter.post('/:id/tags', async (req, res) => {
  const postId = parseParamId(req.params, 'id');
  const body: unknown = req.body;

  if (postId === null) {
    res.status(400).json({ error: 'id must be a positive integer' });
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

  const tag = await db.transaction(async (tx) => {
    const upsertedTag = await tx.orm.public.Tag.upsert({
      create: { name: tagName },
      update: {},
      conflictOn: { name: tagName },
    });

    await tx.orm.public.PostTag.upsert({
      create: { postId, tagId: upsertedTag.id },
      update: {},
    });

    return upsertedTag;
  });

  res.status(201).json(tag);
});

postsRouter.delete('/:id/tags/:tagId', async (req, res) => {
  const postId = parseParamId(req.params, 'id');
  const tagId = parseParamId(req.params, 'tagId');

  if (postId === null || tagId === null) {
    res.status(400).json({ error: 'id and tagId must be positive integers' });
    return;
  }

  const deleted = await db.orm.public.PostTag
    .where({ postId, tagId })
    .delete();

  if (deleted === null) {
    res.status(404).json({ error: 'Post tag not found' });
    return;
  }

  res.status(204).end();
});
