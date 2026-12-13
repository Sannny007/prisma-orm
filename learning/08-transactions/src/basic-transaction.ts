import { db } from '../../../prisma/db.js';

async function main() {
  const created = await db.transaction(async (tx) => {
    const user = await tx.orm.public.User.upsert({
      create: {
        email: 'tx-author@example.com',
        name: 'Transaction Author',
        bio: 'Created inside a transaction',
      },
      update: {
        name: 'Transaction Author',
      },
      conflictOn: { email: 'tx-author@example.com' },
    });

    const post = await tx.orm.public.Post.create({
      title: 'Atomic Post Creation',
      content: 'Committed together with the author.',
      published: true,
      authorId: user.id,
    });

    return { user, post };
  });

  console.log(created);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
