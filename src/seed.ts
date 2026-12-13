import { db } from './lib/prisma.js';

async function main() {
  await db.transaction(async (tx) => {
    const alice = await tx.orm.public.User.upsert({
      create: {
        email: 'alice@example.com',
        name: 'Alice',
        bio: 'Prisma 8 and TypeScript author',
      },
      update: {
        name: 'Alice',
        bio: 'Prisma 8 and TypeScript author',
      },
      conflictOn: { email: 'alice@example.com' },
    });

    const bob = await tx.orm.public.User.upsert({
      create: {
        email: 'bob@example.com',
        name: 'Bob',
        bio: 'PostgreSQL developer',
      },
      update: {
        name: 'Bob',
        bio: 'PostgreSQL developer',
      },
      conflictOn: { email: 'bob@example.com' },
    });

    const prismaTag = await tx.orm.public.Tag.upsert({
      create: { name: 'prisma' },
      update: {},
      conflictOn: { name: 'prisma' },
    });

    const postgresTag = await tx.orm.public.Tag.upsert({
      create: { name: 'postgres' },
      update: {},
      conflictOn: { name: 'postgres' },
    });

    const existingPost = await tx.orm.public.Post
      .where({ title: 'Welcome to Prisma 8', authorId: alice.id })
      .first();

    const post = existingPost ?? await tx.orm.public.Post.create({
      title: 'Welcome to Prisma 8',
      content: 'A typed PostgreSQL project built with Prisma 8.',
      published: true,
      authorId: alice.id,
    });

    await tx.orm.public.PostTag.upsert({
      create: { postId: post.id, tagId: prismaTag.id },
      update: {},
    });

    await tx.orm.public.PostTag.upsert({
      create: { postId: post.id, tagId: postgresTag.id },
      update: {},
    });

    const existingComment = await tx.orm.public.Comment
      .where({ postId: post.id, authorId: bob.id, text: 'Great introduction!' })
      .first();

    if (existingComment === null) {
      await tx.orm.public.Comment.create({
        text: 'Great introduction!',
        postId: post.id,
        authorId: bob.id,
      });
    }
  });

  console.log('Seed complete');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
