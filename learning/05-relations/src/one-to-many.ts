import { db } from '../../../prisma/db.js';

async function main() {
  const usersWithPosts = await db.orm.public.User
    .include('posts', (posts) => posts.orderBy((post) => post.createdAt.desc()))
    .orderBy((user) => user.id.asc())
    .all();

  const postsWithAuthor = await db.orm.public.Post
    .include('author')
    .orderBy((post) => post.id.asc())
    .all();

  console.log({
    usersCount: usersWithPosts.length,
    postsCount: postsWithAuthor.length,
    samplePost: postsWithAuthor[0] ?? null,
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
