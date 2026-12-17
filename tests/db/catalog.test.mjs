import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { dataRoot, filenames, relativePath, tables } from '../../scripts/db/catalog.mjs';
import { importCatalog } from '../../scripts/db/import.mjs';
import { exportCatalog } from '../../scripts/db/export.mjs';
import { makeAdmin } from '../../scripts/db/make-admin.mjs';
import { migrate } from '../../scripts/db/migrate.mjs';
import { transaction } from '../../scripts/db/postgres.mjs';

const pg = new PGlite();
const users = { student: 'student_' + randomUUID(), other: randomUUID(), editor: randomUUID(), admin: randomUUID() };
// PGlite uses exec for SQL scripts and query for prepared statements.
const migrationDb = {
  query: (sql, args) => args || !sql.includes(';') ? pg.query(sql, args) : pg.exec(sql),
};
const query = async (sql, args = []) => (await pg.query(sql, args)).rows;
const scalar = async (sql, args) => Object.values((await query(sql, args))[0])[0];
const denied = async (sql, args) => assert.rejects(query(sql, args), { code: '42501' });
async function as(user) {
  await pg.exec('reset role');
  await query("select set_config('app.user_id', $1, false)", [users[user] ?? '']);
  if (user !== 'owner') await pg.exec(users[user] ? 'set role app_runtime' : 'set role build_reader');
}

let counts, school;
before(async () => {
  await pg.exec(await readFile(new URL('./auth.sql', import.meta.url), 'utf8'));
  const addUser = async (id) => query(`insert into neon_auth."user" (id,email,name,role)
    values ($1,$2,'New student','admin')`, [id, id + '@example.invalid']);
  await addUser(users.other);
  assert.ok((await migrate(migrationDb)).length >= 2);
  assert.deepEqual(await migrate(migrationDb), []);
  await pg.exec(await readFile(new URL('./grants.sql', import.meta.url), 'utf8'));
  for (const id of [users.student, users.editor, users.admin]) await addUser(id);
  assert.equal(await makeAdmin(pg, users.admin + '@EXAMPLE.INVALID'), users.admin);
  await assert.rejects(makeAdmin(pg, "missing'@example.invalid"), /exactly one/);
  await query("update profiles set role = 'editor' where id = $1", [users.editor]);
  await as('owner');
  counts = await importCatalog(pg);
  school = await scalar('select id from universities order by id limit 1');
});
after(async () => pg.close());

test('all JSON files round-trip byte for byte, including after repeated upsert', async (t) => {
  await as('owner');
  const total = Object.values(counts).reduce((a, b) => a + b);
  assert.deepEqual(await importCatalog(pg), counts);
  assert.equal(await scalar('select count(*) from audit_log'), total);
  const out = await mkdtemp(join(tmpdir(), 'unifit-export-'));
  t.after(() => rm(out, { recursive: true, force: true }));
  assert.deepEqual(await exportCatalog(pg, out), counts);
  let n = 0;
  for (const table of Object.keys(tables)) {
    const names = await filenames(dataRoot, table);
    assert.deepEqual(await filenames(out, table), names);
    for (const name of names) {
      const path = relativePath(table, name);
      const actual = await readFile(join(out, path), 'utf8');
      const expected = await readFile(join(dataRoot, path), 'utf8');
      assert.ok(actual === expected, path + ' differs from source');
      n++;
    }
  }
  t.diagnostic(n + ' files, ' + JSON.stringify(counts));
  const stale = join(out, 'requirements', 'us-old.json');
  await writeFile(stale, '[]');
  await exportCatalog(pg, out);
  await assert.rejects(readFile(stale), { code: 'ENOENT' });
  assert.throws(() => relativePath('requirements', '../bad.json'));
});

test('RLS enabled everywhere, build credentials limited to catalog reads', async () => {
  await as('build_reader');
  assert.equal(await scalar(`select count(*) from pg_tables where schemaname = 'public' and not rowsecurity`), 0);
  for (const [table, count] of Object.entries(counts)) {
    assert.equal(await scalar('select count(*) from ' + table), count);
    await denied('delete from ' + table);
    await denied('truncate ' + table + ' cascade');
  }
  for (const table of ['profiles','saved_universities','saved_searches','audit_log','correction_reports','publish_requests','catalog_layout']) {
    await denied('select * from ' + table);
  }
  await denied("insert into correction_reports(target_type, target_id, message) values ('university', 'x', 'test')");
});

test('signup ignores spoofed role, users can edit only their own details, admin promotes', async () => {
  await as('student');
  assert.deepEqual(await query('select id, role, display_name, home_country from profiles'), [
    { id: users.student, role: 'student', display_name: 'New student', home_country: 'BD' },
  ]);
  assert.equal(await scalar(`update profiles set target_level = 'master', english_test = 'ielts',
    score = 6.5, budget_usd = 10000 returning id`), users.student);
  await denied("update profiles set role = 'admin'");
  await denied('update profiles set id = $1', [randomUUID()]);
  assert.deepEqual(await query("update profiles set role = 'editor' where id = $1 returning id", [users.other]), []);
  await as('editor');
  await denied("update profiles set role = 'admin'");
  assert.equal(await scalar('select public.is_admin()'), false);
  assert.equal(await scalar('select public.is_editor()'), true);
  await as('admin');
  assert.equal(await scalar('select count(*) from profiles'), 4);
  await denied("update profiles set display_name = 'Changed' where id = $1", [users.other]);
  assert.equal(await scalar("update profiles set role = 'editor' where id = $1 returning id", [users.other]), users.other);
  await as('other');
  assert.equal(await scalar('select public.is_editor()'), true);
  await as('admin');
  await query("update profiles set role = 'student' where id = $1", [users.other]);
});

test('saved universities and searches stay private even from admins', async () => {
  await as('student');
  await query('insert into saved_universities(university_id) values ($1)', [school]);
  await query("insert into saved_searches(query,label) values ('cc=gb','UK')");
  for (const table of ['saved_searches', 'saved_universities']) {
    await as('student');
    assert.equal(await scalar('select user_id from ' + table), users.student);
    await denied('update ' + table + ' set user_id = $1', [users.other]);
    for (const role of ['other','editor','admin']) {
      await as(role);
      assert.deepEqual(await query('select * from ' + table), []);
      assert.deepEqual(await query('delete from ' + table + ' returning *'), []);
    }
    await as('student');
    assert.equal(await scalar('delete from ' + table + ' returning user_id'), users.student);
  }
});

test('reports enforce authorship, privacy and admin-only review', async () => {
  await as('student');
  const insert = `insert into correction_reports(target_type,target_id,message,user_id,status,reviewer_id)
    values ('university', $1, 'Please verify fees', $2, $3, $4)`;
  await denied(insert, [school, users.other, 'open', null]);
  await denied(insert, [school, users.student, 'accepted', null]);
  await denied(insert, [school, users.student, 'open', users.admin]);
  await query(insert, [school, users.student, 'open', null]);
  assert.equal(await scalar('select status from correction_reports'), 'open');
  for (const role of ['student', 'other', 'editor']) {
    await as(role);
    if (role !== 'student') assert.deepEqual(await query('select * from correction_reports'), []);
    assert.deepEqual(await query("update correction_reports set status = 'accepted' returning id"), []);
  }
  await as('admin');
  await query("update correction_reports set status = 'accepted'");
  await as('student');
  assert.equal(await scalar('select reviewer_id from correction_reports'), users.admin);
});

test('only editors and admins write catalog rows, only admins read audit events', async () => {
  await as('student');
  for (const table of Object.keys(tables)) {
    assert.deepEqual(await query('delete from ' + table + ' returning *'), []);
    await denied('insert into ' + table + ' select * from ' + table + ' limit 1');
    await denied('truncate ' + table + ' cascade');
  }
  await as('editor');
  await query(`insert into universities (id,cc,slug,name,city,degrees,source,checked)
    values ('ca-db-test','ca','db-test','Test','Test City','{master}','test',current_date)`);
  await query("update universities set name = 'Changed' where id = 'ca-db-test'");
  assert.deepEqual(await query('select * from audit_log'), []);
  await as('admin');
  await query("delete from universities where id = 'ca-db-test'");
  assert.deepEqual(await query(`select actor_id, action, before_data->>'name' as old_name, after_data->>'name' as new_name
    from audit_log where row_id = 'ca-db-test' order by id`), [
    { actor_id: users.editor, action: 'INSERT', old_name: null, new_name: 'Test' },
    { actor_id: users.editor, action: 'UPDATE', old_name: 'Test', new_name: 'Changed' },
    { actor_id: users.admin, action: 'DELETE', old_name: 'Changed', new_name: null },
  ]);
  await denied('delete from audit_log');
  await denied('insert into audit_log default values');
  await assert.rejects(query('insert into requirements select * from requirements limit 1'), { code: '23505' });
  await assert.rejects(query("update requirements set id = 'xx-unknown' where id = (select id from requirements limit 1)"), { code: '23503' });
});

test('publish requests restricted to admins and server status updates', async () => {
  for (const role of ['student', 'editor']) {
    await as(role);
    await denied("insert into publish_requests(status) values ('pending')");
  }
  await as('admin');
  await denied("insert into publish_requests(requested_by, status) values ($1,'pending')", [users.other]);
  await query("insert into publish_requests(status) values ('pending')");
  await denied("update publish_requests set status = 'triggered'");
  await as('owner');
  await query("update publish_requests set status = 'triggered'");
  await as('admin');
  assert.equal(await scalar("select requested_by from publish_requests where status = 'triggered'"), users.admin);
});

test('admin edits export from live rows and new records follow the default file split', async (t) => {
  const out = await mkdtemp(join(tmpdir(), 'unifit-edits-'));
  t.after(() => rm(out, { recursive: true, force: true }));
  await as('editor');
  await query("update destinations set student_visa = 'Updated visa' where cc = 'ca'");
  await query(`insert into universities (id,cc,slug,name,city,degrees,source,checked)
    values ('ca-new','ca','new','New School','City','{master}','test', current_date)`);
  await query(`insert into requirements (id, name, level, source_url, checked)
    values ('ca-new','New School','master','https://example.invalid',current_date)`);
  await query(`insert into scholarships (id,name,provider,university_id,countries,levels,coverage,url,checked)
    values ('sch-ca-new','New','university','ca-new','{ca}','{master}','full','https://example.invalid',current_date),
           ('sch-ca-new-national','New','government',null,'{ca}','{master}','full','https://example.invalid',current_date)`);
  await as('admin');
  assert.equal(await scalar("select row_id from audit_log where table_name = 'requirements' and actor_id = $1", [users.editor]), 'ca-new:master');
  await as('owner');
  await exportCatalog(pg, out);
  const read = async (path) => JSON.parse(await readFile(join(out, path), 'utf8'));
  assert.equal((await read('destinations.json')).find((d) => d.cc === 'ca').student_visa, 'Updated visa');
  assert.equal((await read('universities/ca.json')).at(-1).id, 'ca-new');
  assert.equal((await read('requirements/ca.json')).at(-1).id, 'ca-new');
  assert.equal((await read('scholarships/ca.json')).at(-1).id, 'sch-ca-new');
  assert.equal((await read('scholarships/national.json')).at(-1).id, 'sch-ca-new-national');
  await writeFile(join(out, 'requirements', 'ca-extra.json'), JSON.stringify([(await read('requirements/ca.json')).at(-1)]));
  await assert.rejects(importCatalog(pg, out), /duplicate key/);
});

test('transaction-local identity attributes edits and never leaks into the next request', async () => {
  await as('owner');
  await transaction(pg, async () => {
    await query("select set_config('app.user_id', $1, true)", [users.admin]);
    await query("update destinations set student_visa = 'Another visa' where cc = 'ca'");
  });
  assert.equal(await scalar('select public.app_user_id()'), null);
  assert.equal(await scalar("select actor_id from audit_log where table_name='destinations' order by id desc limit 1"), users.admin);
});

test('first sign-in creates a missing profile once and removal cleans up private rows', async () => {
  await as('owner');
  const id = 'auth-test-user';
  await query(`insert into neon_auth."user"(id,email,name) values ($1,'auth-test@example.invalid','Student')`, [id]);
  await query('delete from profiles where id = $1', [id]);
  await query('select public.ensure_profile($1)', [id]);
  assert.equal(await scalar('select role from profiles where id = $1', [id]), 'student');
  await query("update profiles set display_name = 'Changed' where id = $1", [id]);
  await query('select public.ensure_profile($1)', [id]);
  assert.equal(await scalar('select display_name from profiles where id = $1', [id]), 'Changed');
  await query("insert into saved_searches(user_id,query,label) values ($1,'cc=gb','UK')", [id]);
  await query('delete from neon_auth."user" where id = $1', [id]);
  assert.deepEqual(await query('select * from saved_searches where user_id = $1', [id]), []);
  assert.deepEqual(await query('select * from profiles where id = $1', [id]), []);
});

test('edited migrations are rejected and a failed migration rolls back its SQL and history', async (t) => {
  await as('owner');
  const scratch = await mkdtemp(join(tmpdir(), 'unifit-migrations-'));
  t.after(() => rm(scratch, { recursive: true, force: true }));
  const dir = pathToFileURL(scratch + '/');
  const history = await query('select filename from schema_migrations order by filename');
  for (const { filename } of history) {
    const source = new URL('../../neon/migrations/' + filename, import.meta.url);
    await copyFile(source, new URL(filename, dir));
  }
  await writeFile(new URL('99999999999999_test.sql', dir), 'create table fail_probe(x int); select 1/0;');
  await assert.rejects(migrate(migrationDb, dir), /division by zero/);
  assert.equal(await scalar("select to_regclass('public.fail_probe')"), null);
  assert.equal(await scalar('select count(*) from schema_migrations'), history.length);
  await writeFile(new URL(history[0].filename, dir), 'select 1;');
  await assert.rejects(migrate(migrationDb, dir), /history differs/);
});
