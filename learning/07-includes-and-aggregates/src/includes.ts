import { db } from '../../../prisma/db.js';

async function main() {
  const usersWithRecentPosts = await db.orm.public.User
    .select('id', 'email', 'name')
    .include('posts', (posts) =>
      posts
        .select('id', 'title', 'published', 'createdAt')
        .where({ published: true })
        .orderBy((post) => post.createdAt.desc())
        .limit(3),
    )
    .all();

  const usersCombined = await db.orm.public.User
    .select('id', 'email')
    .include('posts', (posts) =>
      posts.combine({
        recent: posts.select('id', 'title').limit(2),
        total: posts.count(),
      }),
    )
    .all();

  console.log({
    usersWithRecentPosts,
    usersCombined,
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
