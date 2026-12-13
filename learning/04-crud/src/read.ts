import { db } from '../../../prisma/db.js';

async function main() {
  const allUsers = await db.orm.public.User
    .select('id', 'email', 'name', 'bio')
    .orderBy((user) => user.id.asc())
    .all();

  const firstUser = allUsers[0];
  const byId = firstUser
    ? await db.orm.public.User.first({ id: firstUser.id })
    : null;

  const byEmail = await db.orm.public.User
    .where((user) => user.email.eq('alice@example.com'))
    .first();

  console.log({
    total: allUsers.length,
    byId,
    byEmail,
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
