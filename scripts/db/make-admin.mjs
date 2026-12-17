import { transaction, withDatabase } from './postgres.mjs';

export async function makeAdmin(db, email) {
  if (!email?.trim()) throw new Error('Usage: npm run db:make-admin -- <email>');
  return transaction(db, async () => {
    const { rows } = await db.query(
      'select id::text as id from neon_auth."user" where lower(email) = lower($1)', [email.trim()],
    );
    if (rows.length !== 1) throw new Error('Expected exactly one Neon Auth user with that email');
    const { id } = rows[0];
    await db.query('select public.ensure_profile($1)', [id]);
    const result = await db.query("update public.profiles set role = 'admin' where id = $1 returning id", [id]);
    if (result.rows.length !== 1) throw new Error('Could not promote profile');
    return id;
  });
}

if (import.meta.main) {
  const email = process.argv[2] ?? process.env.ADMIN_EMAIL;
  console.log({ admin: await withDatabase('DATABASE_URL', (db) => makeAdmin(db, email)) });
}
