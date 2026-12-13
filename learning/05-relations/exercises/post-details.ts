import { db } from '../../../prisma/db.js';

export async function getPostDetails(postId: number) {
  return db.orm.public.Post
    .include('author')
    .include('comments', (comments) =>
      comments
        .include('author')
        .orderBy((comment) => comment.createdAt.asc()),
    )
    .include('tags', (postTags) => postTags.include('tag'))
    .first({ id: postId });
}

async function main() {
  const firstPost = await db.orm.public.Post.orderBy((p) => p.id.asc()).first();
  if (!firstPost) {
    console.log('No posts found');
    return;
  }

  const details = await getPostDetails(firstPost.id);
  console.log(JSON.stringify(details, null, 2));
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
