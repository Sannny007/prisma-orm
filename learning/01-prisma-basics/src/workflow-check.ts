import { db } from '../../../prisma/db.js';

function printPlannedQueries() {
  const usersPlan = db.orm.public.User
    .select('id', 'email', 'name')
    .orderBy((user) => user.id.asc())
    .prepared.all().plan;

  const publishedPostsPlan = db.orm.public.Post
    .where({ published: true })
    .select('id', 'title', 'authorId')
    .prepared.all().plan;

  console.log('Users SQL:', db.toSql(usersPlan));
  console.log('Published Posts SQL:', db.toSql(publishedPostsPlan));
}

try {
  printPlannedQueries();
} finally {
  await db.close();
}
