import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { transaction, withDatabase } from './postgres.mjs';

const migrations = new URL('../../neon/migrations/', import.meta.url);

export async function migrate(db, dir = migrations) {
  const files = (await readdir(dir)).filter((name) => name.endsWith('.sql')).sort();
  if (!files.length) throw new Error('No migration files found');
  return transaction(db, async () => {
    await db.query("select pg_advisory_xact_lock(hashtext('unifit:migrations'))");
    await db.query(`create table if not exists public.schema_migrations (
      filename text primary key, checksum text not null, applied_at timestamptz not null default now()
    )`);
    await db.query('alter table public.schema_migrations enable row level security');
    const { rows } = await db.query('select filename, checksum from public.schema_migrations order by filename');
    const applied = [];
    for (const [index, file] of files.entries()) {
      const sql = await readFile(new URL(file, dir), 'utf8');
      const hash = createHash('sha256').update(sql).digest('hex');
      if (rows[index]) {
        if (rows[index].filename !== file || rows[index].checksum !== hash) {
          throw new Error('Migration history differs at ' + file + '. Restore the applied SQL and append a migration.');
        }
        continue;
      }
      // Plain SQL files may contain multiple statements.
      await db.query(sql);
      await db.query('insert into public.schema_migrations(filename, checksum) values ($1, $2)', [file, hash]);
      applied.push(file);
    }
    if (rows.length > files.length) throw new Error('Missing previously applied migration files');
    return applied;
  });
}

if (import.meta.main) console.log({ applied: await withDatabase('DATABASE_URL_UNPOOLED', migrate) });
