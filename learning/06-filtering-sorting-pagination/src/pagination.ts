import { db } from '../../../prisma/db.js';

async function main() {
  const offsetPage = await db.orm.public.Post
    .orderBy((post) => post.id.asc())
    .offset(0)
    .limit(5)
    .all();

  const firstCursorPage = await db.orm.public.Post
    .orderBy((post) => post.id.asc())
    .limit(2)
    .all();

  const last = firstCursorPage[firstCursorPage.length - 1];
  const nextCursorPage = last
    ? await db.orm.public.Post
        .orderBy((post) => post.id.asc())
        .cursor({ id: last.id })
        .limit(2)
        .all()
    : [];

  console.log({
    offsetPageCount: offsetPage.length,
    firstCursorPageIds: firstCursorPage.map((p) => p.id),
    nextCursorPageIds: nextCursorPage.map((p) => p.id),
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
