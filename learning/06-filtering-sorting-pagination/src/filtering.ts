import { and, not, or } from '@prisma/orm-postgres/orm-client';
import { db } from '../../../prisma/db.js';

async function main() {
  const published = await db.orm.public.Post
    .where({ published: true })
    .all();

  const matchingTitle = await db.orm.public.Post
    .where((post) => post.title.ilike('%prisma%'))
    .all();

  const activeAuthors = await db.orm.public.User
    .where((user) =>
      and(
        or(user.email.ilike('%@example.com'), user.name.isNotNull()),
        not(user.posts.none((post) => post.published.eq(true))),
      ),
    )
    .all();

  console.log({
    publishedCount: published.length,
    matchingTitleCount: matchingTitle.length,
    activeAuthorsCount: activeAuthors.length,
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
