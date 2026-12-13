import { db } from '../../../prisma/db.js';

async function main() {
  const created = await db.orm.public.User.create({
    email: `temp-${Date.now()}@example.com`,
    name: 'Temporary User',
  });

  const deleted = await db.orm.public.User
    .where({ id: created.id })
    .delete();

  console.log({ deleted });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
