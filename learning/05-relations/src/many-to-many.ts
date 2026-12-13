import { db } from '../../../prisma/db.js';

async function main() {
  const tag = await db.orm.public.Tag.upsert({
    create: { name: 'prisma-8' },
    update: {},
    conflictOn: { name: 'prisma-8' },
  });

  const post = await db.orm.public.Post
    .orderBy((p) => p.id.asc())
    .first();

  if (post) {
    await db.orm.public.PostTag.upsert({
      create: {
        postId: post.id,
        tagId: tag.id,
      },
      update: {},
    });
  }

  const postsWithTags = await db.orm.public.Post
    .include('tags', (postTags) => postTags.include('tag'))
    .all();

  const tagsWithPosts = await db.orm.public.Tag
    .include('posts', (postTags) => postTags.include('post'))
    .all();

  console.log({
    postsWithTags,
    tagsWithPosts,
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
