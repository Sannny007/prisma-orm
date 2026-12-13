import { db } from '../../../prisma/db.js';

async function main() {
  const user = await db.orm.public.User.upsert({
    create: {
      email: 'crud-demo@example.com',
      name: 'CRUD User',
      bio: 'Created in Chapter 4',
    },
    update: {
      name: 'CRUD User',
      bio: 'Created in Chapter 4',
    },
    conflictOn: { email: 'crud-demo@example.com' },
  });

  const post = await db.orm.public.Post.create({
    title: 'Chapter 4 Create Example',
    content: 'Inserting records with Prisma 8 ORM.',
    published: true,
    authorId: user.id,
  });

  console.log({ user, post });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
