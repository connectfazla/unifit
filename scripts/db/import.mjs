import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { dataRoot, filenames, keyOf, relativePath, catalogStore, tables } from './catalog.mjs';
import { transaction, withDatabase } from './postgres.mjs';

export async function importCatalog(client, root = dataRoot) {
  const db = catalogStore(client);
  const layout = [];
  const catalog = {};
  // Detect duplicates across files before an upsert could silently overwrite one.
  for (const table of Object.keys(tables)) {
    const seen = new Set();
    const files = [];
    catalog[table] = [];
    for (const name of await filenames(root, table)) {
      const path = relativePath(table, name);
      const rows = JSON.parse(await readFile(join(root, path), 'utf8'));
      if (!Array.isArray(rows) || !rows.length) throw new Error(path + ': expected a nonempty array');
      const columns = Object.keys(rows[0]);
      const keys = [];
      for (const row of rows) {
        const key = keyOf(table, row);
        if (seen.has(key)) throw new Error(path + ': duplicate key ' + key);
        if (Object.keys(row).length !== columns.length || columns.some((k) => !Object.hasOwn(row, k))) {
          throw new Error(path + ': inconsistent fields for ' + key);
        }
        seen.add(key);
        keys.push(key);
        catalog[table].push(row);
      }
      files.push({ name, columns, keys });
    }
    if (!files.length) throw new Error('Missing input files for ' + table);
    layout.push({ table_name: table, files });
  }

  await transaction(client, async () => {
    for (const [table, rows] of Object.entries(catalog)) await db.upsert(table, rows);
    await db.upsert('catalog_layout', layout);
  });
  return Object.fromEntries(Object.entries(catalog).map(([table, rows]) => [table, rows.length]));
}

if (import.meta.main) console.log(await withDatabase('DATABASE_URL', importCatalog));
