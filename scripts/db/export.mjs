import { mkdir, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { dataRoot, filenames, keyOf, relativePath, catalogStore, tables } from './catalog.mjs';
import { transaction, withDatabase } from './postgres.mjs';

function defaultFile(table, row) {
  if (table === 'destinations') return 'destinations.json';
  if (table === 'scholarships' && !row.university_id) return 'national.json';
  return (row.university_id ?? row.id).slice(0, 2) + '.json';
}

function formatRow(row, columns) {
  // Keep file-specific field order without ever dropping new fields.
  const fields = columns.filter((k) => Object.hasOwn(row, k));
  const ordered = { ...Object.fromEntries(fields.map((k) => [k, row[k]])), ...row };
  if (row.typical_tuition_intl_usd) {
    const { bachelor, master } = row.typical_tuition_intl_usd;
    ordered.typical_tuition_intl_usd = { bachelor, master };
    // The exchange-rate source writes the USD baseline as a decimal.
    if (row.currency === 'USD' && row.usd_rate === 1) ordered.usd_rate = JSON.rawJSON('1.0');
  }
  return ordered;
}

export async function exportCatalog(client, root = dataRoot) {
  const db = catalogStore(client);
  const snapshot = await transaction(client, async () => {
    const result = {};
    for (const table of ['catalog_layout', ...Object.keys(tables)]) result[table] = await db.read(table);
    return result;
  }, true);
  const layout = new Map(snapshot.catalog_layout.map((r) => [r.table_name, r.files]));
  const output = new Map();
  const counts = {};
  for (const table of Object.keys(tables)) {
    const rows = snapshot[table];
    const pending = new Map(rows.map((row) => [keyOf(table, row), row]));
    if (!rows.length || pending.size !== rows.length) throw new Error(table + ': empty or duplicate export');
    counts[table] = rows.length;
    const files = new Map();
    for (const { name, columns, keys } of layout.get(table) ?? []) {
      const items = [];
      for (const key of keys) {
        if (pending.has(key)) items.push(pending.get(key));
        pending.delete(key);
      }
      files.set(name, { items, columns });
    }
    // Append new DB rows in key order, independently of server collation.
    for (const key of [...pending.keys()].sort()) {
      const row = pending.get(key);
      const name = defaultFile(table, row);
      if (!files.has(name)) files.set(name, { items: [], columns: [] });
      files.get(name).items.push(row);
    }
    for (const [name, { items, columns }] of files) {
      if (!items.length) continue;
      const rows = items.map((row) => formatRow(row, columns));
      output.set(relativePath(table, name), JSON.stringify(rows, null, 2) + '\n');
    }
  }

  // Only touch generated paths, and only after every table downloaded successfully.
  const stale = [];
  for (const table of Object.keys(tables)) {
    if (table === 'destinations') continue;
    await mkdir(join(root, table), { recursive: true });
    for (const name of await filenames(root, table)) {
      const path = relativePath(table, name);
      if (!output.has(path)) stale.push(path);
    }
  }
  for (const [path, contents] of output) {
    const target = join(root, path);
    const temp = target + '.' + process.pid + '.tmp';
    await writeFile(temp, contents, { flag: 'wx' });
    await rename(temp, target);
  }
  for (const path of stale) await unlink(join(root, path));
  return counts;
}

if (import.meta.main) console.log(await withDatabase('DATABASE_URL', exportCatalog));
