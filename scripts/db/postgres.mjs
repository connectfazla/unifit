export async function withDatabase(variable, run) {
  const connectionString = process.env[variable];
  if (!connectionString) throw new Error('Set ' + variable + ' in .env.local or the environment');
  if (variable === 'DATABASE_URL_UNPOOLED' && new URL(connectionString).hostname.includes('-pooler.')) {
    throw new Error('Use a direct Neon connection for DATABASE_URL_UNPOOLED');
  }
  const { Client } = await import('pg');
  const client = new Client({ connectionString, connectionTimeoutMillis: 30000 });
  await client.connect();
  try {
    return await run(client);
  } finally {
    await client.end();
  }
}

export async function transaction(db, run, readOnly = false) {
  await db.query(readOnly ? 'begin isolation level repeatable read read only' : 'begin');
  try {
    const result = await run();
    await db.query('commit');
    return result;
  } catch (error) {
    await db.query('rollback');
    throw error;
  }
}
