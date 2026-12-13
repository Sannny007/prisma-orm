import express, {
  type ErrorRequestHandler,
  type RequestHandler,
} from 'express';
import { db } from './lib/prisma.js';
import { commentsRouter } from './routes/comments.js';
import { postsRouter } from './routes/posts.js';
import { tagsRouter } from './routes/tags.js';
import { usersRouter } from './routes/users.js';

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get('/health', async (_req, res) => {
    const plan = db.raw.sql`SELECT 1 AS ok`
      .returnsRow({ ok: 'pg/int4@1' })
      .build();
    const rows = await db.query(plan);
    res.json({ status: 'ok', database: rows[0]?.ok === 1 });
  });

  app.use('/users', usersRouter);
  app.use('/posts', postsRouter);
  app.use('/tags', tagsRouter);
  app.use('/posts/:postId/comments', commentsRouter);

  const notFound: RequestHandler = (_req, res) => {
    res.status(404).json({ error: 'Route not found' });
  };

  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  };

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
