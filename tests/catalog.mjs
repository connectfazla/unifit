import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readCatalog } from '../src/lib/catalog.ts';

test('catalog reads every page of one consistent snapshot', async () => {
  const tables = {
    destinations: ['cc', 8],
    universities: ['id', 1025],
    requirements: ['id,level', 554],
    scholarships: ['id', 500],
  };
  const statements = [];
  const result = await readCatalog({
    async query(sql, args) {
      statements.push(sql);
      if (!args) return;
      const [, table, order] = sql.match(/public\.(\w+) t order by (\S+) limit 500 offset \$1/);
      const [expected, total] = tables[table];
      assert.equal(order, expected);
      const [offset] = args;
      return {
        rows: Array.from({ length: Math.min(500, total - offset) }, (_, i) => ({
          item: { n: offset + i },
        })),
      };
    },
  });
  assert.equal(statements[0], 'begin isolation level repeatable read read only');
  assert.equal(statements.at(-1), 'commit');
  for (const [table, [, total]] of Object.entries(tables)) {
    assert.equal(result[table].length, total);
    assert.ok(result[table].every((row, n) => row.n === n));
  }
});
