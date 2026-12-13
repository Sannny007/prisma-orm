import { db } from '../../../prisma/db.js';

async function main() {
  await db.transaction(async (tx) => {
    const alice = await tx.orm.public.User.upsert({
      create: {
        email: 'alice@example.com',
        name: 'Alice',
        bio: 'Prisma ORM learner and writer',
      },
      update: {
        name: 'Alice',
        bio: 'Prisma ORM learner and writer',
      },
      conflictOn: { email: 'alice@example.com' },
    });

    const bob = await tx.orm.public.User.upsert({
      create: {
        email: 'bob@example.com',
        name: 'Bob',
        bio: 'Backend TypeScript developer',
      },
      update: {
        name: 'Bob',
        bio: 'Backend TypeScript developer',
      },
      conflictOn: { email: 'bob@example.com' },
    });

    const tag = await tx.orm.public.Tag.upsert({
      create: { name: 'typescript' },
      update: {},
      conflictOn: { name: 'typescript' },
    });

    const post = await tx.orm.public.Post.create({
      title: 'Transactions in Prisma 8',
      content: 'All writes in this callback succeed or fail together.',
      published: true,
      authorId: alice.id,
    });

    await tx.orm.public.PostTag.upsert({
      create: { postId: post.id, tagId: tag.id },
      update: {},
    });

    await tx.orm.public.Comment.create({
      text: 'Clean transaction example!',
      postId: post.id,
      authorId: bob.id,
    });
  });

  console.log('Transactional seed completed');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
