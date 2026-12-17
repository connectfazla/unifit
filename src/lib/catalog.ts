import { Client, type ClientBase } from 'pg';

// row_to_json preserves Postgres numeric values as numbers and dates as ISO strings.
// Use one read-only snapshot so edits cannot move rows between pages mid-build.
export async function readCatalog<D, U, R, S>(client: Pick<ClientBase, 'query'>) {
  async function read<T>(table: string, order: string) {
    const rows: T[] = [];
    for (;;) {
      const page = await client.query<{ item: T }>(
        `select row_to_json(t) as item from public.${table} t order by ${order} limit 500 offset $1`,
        [rows.length],
      );
      rows.push(...page.rows.map(({ item }) => item));
      if (page.rows.length < 500) return rows;
    }
  }
  await client.query('begin isolation level repeatable read read only');
  const destinations = await read<D>('destinations', 'cc');
  const universities = await read<U>('universities', 'id');
  const requirements = await read<R>('requirements', 'id,level');
  const scholarships = await read<S>('scholarships', 'id');
  await client.query('commit');
  if (!destinations.length) throw new Error('Missing destinations');
  return { destinations, universities, requirements, scholarships };
}

export async function catalog<D, U, R, S>() {
  const connectionString = process.env.DATABASE_URL || import.meta.env?.DATABASE_URL;
  if (!connectionString || process.env.UNIFIT_DATA === 'sample') return;
  let client: Client | undefined;
  try {
    client = new Client({ connectionString, connectionTimeoutMillis: 6000 });
    await client.connect();
    return await readCatalog<D, U, R, S>(client);
  } catch {
    if (process.env.VERCEL_ENV === 'production')
      throw Error('Neon catalog unavailable. Refusing to publish stale data.');
    console.warn('Neon catalog unavailable. Using local JSON for this build.');
  } finally {
    await client?.end();
  }
}
