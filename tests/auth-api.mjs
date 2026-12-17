// Run after the Vercel build. Mock the managed Auth service and hook, and use
// a disposable PostgreSQL instance with the project's real migrations.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { Pool } from 'pg';
import { PGlite } from '@electric-sql/pglite';
import { migrate } from '../scripts/db/migrate.mjs';

test('Astro API verifies Neon sessions, roles, ownership and publication', async (t) => {
  const chunks = new URL('../.vercel/output/_functions/chunks/', import.meta.url);
  const file = readdirSync(chunks).find((name) => name.startsWith('_action__'));
  const { ALL } = (await import(new URL(file, chunks))).page();
  const origin = 'https://unifit.test';
  const auth = 'https://auth.invalid/neondb/auth';
  const hook = 'https://deploy.invalid/hook';
  const token = '__Secure-neon-auth.session_token=opaque';
  let id = 'student';
  let deploys = 0;
  let success = true;
  const pg = new PGlite();
  t.after(() => pg.close());
  await pg.exec(readFileSync('tests/db/auth.sql', 'utf8'));
  await migrate({
    query: (sql, args) => (args || !sql.includes(';') ? pg.query(sql, args) : pg.exec(sql)),
  });
  await pg.exec(`insert into neon_auth."user"(id,email,name,role) values
    ('student','student@example.org','Student','admin'), ('admin','admin@example.org','Administrator',null), ('editor','editor@example.org','Editor',null);
    update profiles set role=id;
    -- Simulate a branch where the profile trigger was unavailable at signup.
    delete from profiles where id='student';`);
  const query = async (sql, args) => {
    const result = await pg.query(sql, args);
    return { rows: result.rows, rowCount: result.rows.length || result.affectedRows };
  };
  t.mock.method(Pool.prototype, 'connect', async () => ({ query, release() {} }));
  t.mock.method(Pool.prototype, 'query', query);
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url === hook) {
      deploys++;
      assert.equal(init.method, 'POST');
      return new Response(null, { status: success ? 200 : 500 });
    }
    assert.equal(init.headers.Origin, origin);
    if (url === auth + '/sign-in/email') {
      assert.deepEqual(JSON.parse(init.body), {
        email: 'user@example.org',
        password: 'sample-password',
      });
      return Response.json(
        { token: 'private' },
        {
          headers: { 'Set-Cookie': token + '; Domain=auth.invalid; Max-Age=600; Secure; HttpOnly' },
        },
      );
    }
    assert.equal(url, auth + '/get-session');
    assert.equal(init.headers.Cookie, token);
    return Response.json(
      id
        ? { session: { userId: id }, user: { id, email: 'user@example.org', role: 'admin' } }
        : null,
    );
  });
  const send = (action, body = {}, cookie = 'other=hidden; ' + token, from = origin) =>
    ALL({
      params: { action },
      request: new Request(origin + '/api/' + action, {
        headers: { origin: from, cookie, 'Content-Type': 'application/json' },
        method: action === 'session' ? 'GET' : 'POST',
        body: action === 'session' ? undefined : JSON.stringify(body),
      }),
    });
  async function ok(action, body) {
    const response = await send(action, body);
    const result = await response.json();
    assert.equal(response.status, 200, action + ' ' + JSON.stringify(result));
    return result;
  }
  delete process.env.DATABASE_URL;
  assert.deepEqual(await ok('session'), { configured: false });
  process.env.DATABASE_URL = 'postgresql://invalid.invalid/never-connect';
  process.env.NEON_AUTH_BASE_URL = auth;
  process.env.VERCEL_DEPLOY_HOOK_URL = hook;
  const login = await send('login', {
    email: 'user@example.org',
    password: 'sample-password',
    role: 'admin',
  });
  assert.deepEqual(await login.json(), { signedIn: true });
  assert.equal(
    login.headers.get('set-cookie'),
    token + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=600',
  );
  assert.equal((await send('publish', {}, '')).status, 401);
  assert.equal((await send('publish', {}, token, 'https://bad.invalid')).status, 403);
  const first = (await ok('session')).viewer.profile;
  assert.equal(first.id, 'student');
  assert.equal(first.display_name, 'Student');
  assert.equal(first.role, 'student');
  assert.equal((await send('dashboard')).status, 403);
  assert.equal((await send('publish', { role: 'admin' })).status, 403);
  await ok('preferences', {
    display_name: 'Sam',
    english_test: 'ielts',
    score: 7.5,
    target_level: 'master',
    budget_usd: 25000,
    role: 'admin',
  });
  assert.equal((await ok('session')).viewer.profile.role, 'student');
  await ok('save-search', { query: 'country=ca', label: 'Canada', user_id: 'admin' });
  const search = (await ok('account')).searches[0];
  id = 'editor';
  assert.equal((await send('role', { id: 'student', role: 'admin' })).status, 403);
  assert.equal((await send('reports')).status, 403);
  assert.equal((await send('publish')).status, 403);
  assert.equal(deploys, 0);
  await ok('remove-search', { id: search.id });
  assert.deepEqual((await ok('account')).searches, []);
  const data = (file) => JSON.parse(readFileSync('data/' + file + '.json', 'utf8'));
  const school = data('universities/ca')[0];
  const degree = data('requirements/ca').find((r) => r.id === school.id);
  const destination = data('destinations').find((d) => d.cc === 'ca');
  await ok('create', { table: 'destinations', data: destination });
  await ok('create', { table: 'universities', data: school });
  await ok('create', { table: 'requirements', data: degree });
  const identity = { id: school.id };
  const record = { table: 'universities', identity };
  assert.deepEqual((await ok('record', record)).row, school);
  assert.equal(
    (await ok('list', { table: 'universities', sort: 'name', q: school.name })).count,
    1,
  );
  assert.equal(
    (await send('create', { table: 'requirements', data: { ...degree, source_url: null } })).status,
    400,
  );
  id = 'student';
  assert.equal((await ok('account')).searches[0].id, search.id);
  await ok('save-university', identity);
  assert.deepEqual(await ok('saved'), [school.id]);
  await ok('correction', {
    target_type: 'university',
    target_id: school.id,
    message: 'Correct city',
    status: 'accepted',
  });
  id = 'admin';
  const dashboard = await ok('dashboard');
  assert.equal(dashboard.logs.length, 3);
  const report = dashboard.reports[0].id;
  await ok('update', { ...record, report, data: { ...school, city: 'Updated city' } });
  assert.equal((await ok('reports')).count, 0);
  assert.equal((await send('update', { ...record, report, data: school })).status, 404);
  assert.equal((await ok('record', record)).row.city, 'Updated city');
  await ok('role', { id: 'editor', role: 'student' });
  await ok('publish');
  success = false;
  assert.equal((await send('publish')).status, 502);
  assert.equal(deploys, 2);
  assert.deepEqual((await pg.query('select status from publish_requests order by status')).rows, [
    { status: 'failed' },
    { status: 'triggered' },
  ]);
  id = 'editor';
  assert.equal((await send('dashboard')).status, 403);
  id = null;
  assert.equal((await send('account')).status, 401);
});
