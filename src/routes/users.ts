import { Router, type RequestHandler } from 'express';
import { isRecord, parseParamId } from '../lib/http.js';
import { db } from '../lib/prisma.js';

export const usersRouter = Router();

usersRouter.get('/', async (_req, res) => {
  const users = await db.orm.public.User
    .select('id', 'email', 'name', 'bio', 'createdAt', 'updatedAt')
    .include('posts', (posts) => posts.count())
    .orderBy((user) => user.id.asc())
    .all();

  res.json(
    users.map(({ posts, ...user }) => ({
      ...user,
      postCount: posts,
    })),
  );
});

usersRouter.post('/', async (req, res) => {
  const body: unknown = req.body;

  if (!isRecord(body) || typeof body.email !== 'string') {
    res.status(400).json({ error: 'email must be a string' });
    return;
  }

  if (body.name !== undefined && typeof body.name !== 'string') {
    res.status(400).json({ error: 'name must be a string' });
    return;
  }

  if (body.bio !== undefined && body.bio !== null && typeof body.bio !== 'string') {
    res.status(400).json({ error: 'bio must be a string or null' });
    return;
  }

  const user = await db.orm.public.User.create({
    email: body.email,
    ...(typeof body.name === 'string' ? { name: body.name } : {}),
    ...(body.bio !== undefined ? { bio: body.bio } : {}),
  });

  res.status(201).json(user);
});

usersRouter.get('/:id', async (req, res) => {
  const id = parseParamId(req.params, 'id');

  if (id === null) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const user = await db.orm.public.User
    .include('posts', (posts) =>
      posts
        .include('tags', (postTags) => postTags.include('tag'))
        .orderBy((post) => post.createdAt.desc()),
    )
    .first({ id });

  if (user === null) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json(user);
});

const updateUserHandler: RequestHandler = async (req, res) => {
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

  if (body.name !== undefined && body.name !== null && typeof body.name !== 'string') {
    res.status(400).json({ error: 'name must be a string or null' });
    return;
  }

  if (body.bio !== undefined && body.bio !== null && typeof body.bio !== 'string') {
    res.status(400).json({ error: 'bio must be a string or null' });
    return;
  }

  const update = {
    ...(body.name !== undefined ? { name: body.name } : {}),
    ...(body.bio !== undefined ? { bio: body.bio } : {}),
  };

  if (Object.keys(update).length === 0) {
    res.status(400).json({ error: 'provide name or bio' });
    return;
  }

  const user = await db.orm.public.User
    .where({ id })
    .update(update);

  if (user === null) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json(user);
};

usersRouter.put('/:id', async (req, res, next) => {
  if (!isRecord(req.body) || typeof req.body.name !== 'string') {
    res.status(400).json({ error: 'name must be a string' });
    return;
  }

  await updateUserHandler(req, res, next);
});

usersRouter.patch('/:id', updateUserHandler);

usersRouter.delete('/:id', async (req, res) => {
  const id = parseParamId(req.params, 'id');

  if (id === null) {
    res.status(400).json({ error: 'id must be a positive integer' });
    return;
  }

  const user = await db.orm.public.User.where({ id }).delete();

  if (user === null) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.status(204).end();
});
