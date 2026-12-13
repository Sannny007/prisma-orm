import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import type { Scalars, Shape } from '@prisma/orm-postgres/family-contract/types';
import { db } from '../../../prisma/db.js';
import type { Models } from '../../../prisma/schema.d.js';

export type UserModel = Models.public_User;
export type UserRow = Scalars<Models.public_User>;
export type UserWithPosts = Shape<Models.public_User, { '+': 'posts' }>;
export type UserBioView = Shape<Models.public_User, { '+': 'id' | 'email' | 'name' | 'bio' }>;

const userSelectQuery = db.orm.public.User.select('id', 'email', 'name', 'bio');
export type SelectedUserRow = ResultType<typeof userSelectQuery>;

export async function listUserProfiles(): Promise<UserBioView[]> {
  return db.orm.public.User
    .select('id', 'email', 'name', 'bio')
    .orderBy((user) => user.id.asc())
    .all();
}
