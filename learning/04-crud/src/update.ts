import { db } from '../../../prisma/db.js';

async function main() {
  const target = await db.orm.public.User
    .where({ email: 'crud-demo@example.com' })
    .first();

  if (!target) {
    console.log('No demo user found to update');
    return;
  }

  const updated = await db.orm.public.User
    .where({ id: target.id })
    .select('id', 'email', 'name', 'bio', 'updatedAt')
    .update({
      name: 'CRUD User Updated',
      bio: 'Updated in Chapter 4',
    });

  console.log(updated);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
