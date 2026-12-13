import { db } from '../../../prisma/db.js';

async function main() {
  const email = `savepoint-${Date.now()}@example.com`;

  const user = await db.transaction(async (tx) => {
    const createdUser = await tx.orm.public.User.create({
      email,
      name: 'Outer Transaction User',
    });

    await tx
      .transaction(async (inner) => {
        await inner.orm.public.Post.create({
          title: 'Discarded Draft',
          authorId: createdUser.id,
        });

        throw new Error('Discard inner savepoint');
      })
      .catch(() => {});

    return createdUser;
  });

  const savedUser = await db.orm.public.User
    .include('posts')
    .first({ id: user.id });

  console.log({
    userExists: savedUser !== null,
    postsCount: savedUser?.posts.length ?? 0,
  });

  await db.orm.public.User.where({ id: user.id }).delete();
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
