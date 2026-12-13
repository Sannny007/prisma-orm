import { or } from '@prisma/orm-postgres/orm-client';
import { db } from '../../../prisma/db.js';

export interface PostQueryOptions {
  published?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
  cursorId?: number;
}

export async function queryPosts(options: PostQueryOptions = {}) {
  const limit = options.limit ?? 20;
  const offset = options.offset ?? 0;

  let collection =
    options.published === undefined
      ? db.orm.public.Post
      : db.orm.public.Post.where({ published: options.published });

  if (options.search) {
    const pattern = `%${options.search}%`;
    collection = collection.where((post) =>
      or(post.title.ilike(pattern), post.content.ilike(pattern)),
    );
  }

  const ordered = collection
    .include('author')
    .orderBy((post) => post.id.asc());

  if (options.cursorId !== undefined) {
    return ordered
      .cursor({ id: options.cursorId })
      .limit(limit)
      .all();
  }

  return ordered
    .offset(offset)
    .limit(limit)
    .all();
}
