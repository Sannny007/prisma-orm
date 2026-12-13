import { db } from '../../../prisma/db.js';

async function main() {
  const email = `rollback-${Date.now()}@example.com`;

  try {
    await db.transaction(async (tx) => {
      await tx.orm.public.User.create({
        email,
        name: 'Will Roll Back',
      });

      throw new Error('Simulated failure after creating user');
    });
  } catch (error) {
    console.log('Caught error:', error instanceof Error ? error.message : error);
  }

  const persisted = await db.orm.public.User
    .where({ email })
    .first();

  console.log({ rolledBack: persisted === null });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
