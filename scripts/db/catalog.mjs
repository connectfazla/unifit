import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const dataRoot = fileURLToPath(new URL('../../data/', import.meta.url));
export const tables = {
  destinations: 'cc',
  universities: 'id',
  requirements: 'id,level',
  scholarships: 'id',
};
export function keyOf(table, row) {
  const parts = tables[table].split(',').map((k) => row[k]);
  if (parts.some((part) => typeof part !== 'string' || !part)) {
    throw new Error(table + ': expected key fields ' + tables[table]);
  }
  return parts.join(':');
}

export async function filenames(root, table) {
  if (table === 'destinations') return ['destinations.json'];
  return (await readdir(join(root, table))).filter((f) => f.endsWith('.json')).sort();
}

export function relativePath(table, filename) {
  // Layout metadata comes from the database. Only allow direct children.
  if (typeof filename !== 'string' || !/^[^/\\\0]+\.json$/.test(filename)) {
    throw new Error('Invalid catalog filename');
  }
  if (table !== 'destinations') return join(table, filename);
  if (filename !== 'destinations.json') throw new Error('Invalid destinations filename');
  return filename;
}

const batchSize = 250;
const primaryKeys = { ...tables, catalog_layout: 'table_name' };

export function catalogStore(db) {
  return {
    async upsert(table, rows) {
      if (!Object.hasOwn(primaryKeys, table)) throw new Error('Unknown catalog table');
      const keys = primaryKeys[table];
      const result = await db.query(`select column_name from information_schema.columns
        where table_schema = 'public' and table_name = $1 order by ordinal_position`, [table]);
      const columns = result.rows.map((r) => r.column_name);
      const fields = columns.filter((k) => !keys.split(',').includes(k));
      // SQL identifiers come only from our known tables and the database schema.
      const assignments = fields.map((k) => {
        const name = '"' + k.replaceAll('"', '""') + '"';
        return name + ' = excluded.' + name;
      }).join(', ');
      for (const row of rows) {
        if (Object.keys(row).length !== columns.length || !columns.every((k) => Object.hasOwn(row, k))) {
          throw new Error(table + ': input fields do not match the database schema');
        }
      }
      const sql = `insert into public.${table} as current_row
        select * from json_populate_recordset(null::public.${table}, $1::json)
        on conflict (${keys}) do update set ${assignments}
        where current_row is distinct from excluded`;
      for (let offset = 0; offset < rows.length; offset += batchSize) {
        await db.query(sql, [JSON.stringify(rows.slice(offset, offset + batchSize))]);
      }
    },
    async read(table) {
      if (!Object.hasOwn(primaryKeys, table)) throw new Error('Unknown catalog table');
      // Postgres JSON preserves calendar dates and returns numeric values as
      // numbers instead of the strings pg uses for unconstrained numerics.
      const { rows } = await db.query(`select row_to_json(t) as item from public.${table} t
        order by ${primaryKeys[table]}`);
      return rows.map((row) => row.item);
    },
  };
}
