import { db } from '../../../prisma/db.js';

function main() {
  const ormPlan = db.orm.public.Post
    .where({ published: true })
    .orderBy((post) => post.createdAt.desc())
    .limit(10)
    .prepared.all().plan;

  const sqlPlan = db.sql.public.User
    .select('id', 'email', 'bio')
    .limit(5)
    .build();

  console.log('ORM SQL:', db.toSql(ormPlan));
  console.log('SQL Builder SQL:', db.toSql(sqlPlan));
}

try {
  main();
} finally {
  await db.close();
}
