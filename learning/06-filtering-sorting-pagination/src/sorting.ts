import { orderByField } from '@prisma/orm-postgres/orm-client';
import { db } from '../../../prisma/db.js';

async function main() {
  const newestPosts = await db.orm.public.Post
    .orderBy([(post) => post.createdAt.desc(), (post) => post.id.desc()])
    .limit(10)
    .all();

  const postsByAuthorName = await db.orm.public.Post
    .include('author')
    .orderBy([(post) => post.author.name.asc({ nulls: 'last' }), (post) => post.id.asc()])
    .all();

  const dynamicSorted = await db.orm.public.Post
    .orderBy(orderByField(db.orm.public.Post, 'title', 'asc', ['title', 'createdAt', 'id']))
    .limit(5)
    .all();

  console.log({
    newestCount: newestPosts.length,
    byAuthorCount: postsByAuthorName.length,
    dynamicCount: dynamicSorted.length,
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
