import { db } from '../../../prisma/db.js';

async function main() {
  const user = await db.orm.public.User.upsert({
    create: {
      email: 'claire@example.com',
      name: 'Claire',
      bio: 'Learning Prisma 8 schemas and contracts',
    },
    update: {
      bio: 'Learning Prisma 8 schemas and contracts',
    },
    conflictOn: { email: 'claire@example.com' },
  });

  const profiles = await db.orm.public.User
    .select('id', 'email', 'name', 'bio', 'createdAt')
    .where({ id: user.id })
    .all();

  console.log(profiles);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
