import { db } from '../../../prisma/db.js';

async function main() {
  const postTotals = await db.orm.public.Post.aggregate((post) => ({
    total: post.count(),
  }));

  const publishedTotals = await db.orm.public.Post
    .where({ published: true })
    .aggregate((post) => ({
      publishedTotal: post.count(),
    }));

  const postsByAuthor = await db.orm.public.Post
    .groupBy('authorId')
    .aggregate((post) => ({
      totalPosts: post.count(),
    }));

  console.log({
    postTotals,
    publishedTotals,
    postsByAuthor,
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
