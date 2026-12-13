import { db } from '../../../prisma/db.js';

export async function getUsersWithPostCount() {
  const users = await db.orm.public.User
    .select('id', 'email', 'name', 'bio', 'createdAt', 'updatedAt')
    .include('posts', (posts) => posts.count())
    .orderBy((user) => user.id.asc())
    .all();

  return users.map(({ posts, ...user }) => ({
    ...user,
    postCount: posts,
  }));
}

async function main() {
  const rows = await getUsersWithPostCount();
  console.log(rows);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
