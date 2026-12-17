import type { PoolClient } from 'pg';
import { columns, keys, perPage, validateRecord, type Catalog, type Row } from '../contract';
import { ApiError, input } from './auth';

function found(count: number | null) {
  if (!count) throw new ApiError(404, 'Record unavailable or already reviewed.');
}

export async function administration(db: PoolClient, profile: Row, action: string, body: Row) {
  const admin = profile.role === 'admin';
  if (!admin && profile.role !== 'editor') throw new ApiError(403, 'Staff access required.');
  const { table, report, identity, page = 1 } = body;
  if (!admin && (table === 'profiles' || report || ['reports', 'reject', 'role'].includes(action)))
    throw new ApiError(403, 'Administrator access required.');
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000000)
    throw new ApiError(400, 'Invalid page.');
  const start = (page - 1) * perPage;
  if (action === 'dashboard' || action === 'reports') {
    const dashboard = action === 'dashboard';
    const result: Row = {};
    if (dashboard) {
      const counts =
        await db.query(`select (select count(*)::int from universities) as universities,
        (select count(*)::int from requirements) as requirements,
        (select count(*)::int from scholarships) as scholarships,
        (select count(*)::int from destinations) as destinations`);
      result.counts = counts.rows[0];
      if (!admin) return result;
      const logs = await db.query(
        'select table_name,action,row_id,created_at from audit_log where actor_id is not null order by created_at desc,id desc limit 8',
      );
      result.logs = logs.rows;
    }
    const count = await db.query(
      "select count(*)::int as total from correction_reports where status='open'",
    );
    const queue = await db.query(
      `select id,target_type,target_id,message,source_url from correction_reports
      where status='open' order by created_at, id limit $1 offset $2`,
      [dashboard ? 4 : perPage, start],
    );
    return { ...result, reports: queue.rows, count: count.rows[0].total };
  }
  if (action === 'reject') {
    const result = await db.query(
      "update correction_reports set status='rejected' where status='open' and id=$1",
      [input(report)],
    );
    found(result.rowCount);
    return {};
  }
  if (action === 'role') {
    const id = input(body.id);
    if (id === profile.id || !['student', 'editor', 'admin'].includes(body.role))
      throw new ApiError(400, 'Choose a different account and a valid role.');
    found((await db.query('update profiles set role=$2 where id=$1', [id, body.role])).rowCount);
    return {};
  }
  // Interpolate only identifiers from the shared, fixed catalog definition.
  if (typeof table !== 'string' || !Object.hasOwn(columns, table))
    throw new ApiError(400, 'Unknown table.');
  const primary = table === 'profiles' ? ['id'] : keys[table as Catalog];
  if (action === 'list') {
    const fields = columns[table as keyof typeof columns];
    const name = table === 'profiles' ? 'display_name' : 'name';
    const sort =
      typeof body.sort === 'string' && Object.hasOwn(fields, body.sort) ? body.sort : name;
    const order = [sort + (body.desc ? ' desc' : ' asc'), ...primary.filter((k) => k !== sort)];
    const q = body.q ? input(body.q) : '';
    const where = `($1 = '' or strpos(lower(${name}),lower($1))>0)`;
    const select = [...new Set([...primary, ...Object.keys(fields)])].join(',');
    const count = await db.query(`select count(*)::int as total from ${table} where ${where}`, [q]);
    const data = await db.query(
      `select row_to_json(t) as item from (select ${select} from ${table}
      where ${where} order by ${order.join(',')} limit $2 offset $3) t`,
      [q, perPage, start],
    );
    return { data: data.rows.map((row) => row.item), count: count.rows[0].total };
  }
  if (table === 'profiles') throw new ApiError(400, 'Use the role editor.');
  const creating = action === 'create';
  const ids = creating ? [] : primary.map((k) => input(identity?.[k]));
  const where = primary.map((k, i) => k + '=$' + (i + 1)).join(' and ');
  let correction;
  if (report) {
    if (!['universities', 'scholarships'].includes(table) || !['record', 'update'].includes(action))
      throw new ApiError(400, 'Invalid report target.');
    const r = await db.query(
      `select target_type,target_id,message,source_url from correction_reports
      where id=$1 and status='open' and target_id=$2 and target_type=$3 for update`,
      [input(report), ids[0], table === 'universities' ? 'university' : 'scholarship'],
    );
    found(r.rowCount);
    correction = r.rows[0];
  }
  if (action === 'record') {
    const result = await db.query(
      `select row_to_json(t) as item from ${table} t where ${where}`,
      ids,
    );
    found(result.rowCount);
    return { row: result.rows[0].item, correction };
  }
  if (action === 'delete') {
    found((await db.query(`delete from ${table} where ${where}`, ids)).rowCount);
    return {};
  }
  if (!creating && action !== 'update') throw new ApiError(404, 'Unknown action.');
  let data: Row;
  try {
    data = validateRecord(table as Catalog, body.data ?? {});
  } catch (error) {
    throw new ApiError(400, (error as Error).message);
  }
  if (!creating && primary.some((k, i) => data[k] !== ids[i]))
    throw new ApiError(400, 'Record keys cannot be changed.');
  if (table === 'destinations') {
    const duplicate = await db.query(
      'select from destinations where popularity_rank_bd=$1 and cc<>$2',
      [data.popularity_rank_bd, data.cc],
    );
    if (duplicate.rowCount) throw new ApiError(400, 'This destination rank is already in use.');
  }
  if (table === 'requirements') {
    const school = await db.query(
      'select from universities where id=$1 and name=$2 and $3=any(degrees) for share',
      [data.id, data.name, data.level],
    );
    if (!school.rowCount)
      throw new ApiError(400, 'Use the exact university name and an offered degree.');
  }
  if (table === 'universities' && !creating) {
    const invalid = await db.query(
      'select from requirements where id=$1 and not (level=any($2::text[]))',
      [data.id, data.degrees],
    );
    if (invalid.rowCount)
      throw new ApiError(400, 'Remove linked requirements before removing a degree.');
    await db.query('update requirements set name=$2 where id=$1 and name<>$2', [
      data.id,
      data.name,
    ]);
  }
  // validateRecord builds a fresh object with only contract keys.
  const names = Object.keys(data).filter((k) => creating || !primary.includes(k));
  const values = [...ids, ...names.map((k) => data[k])];
  const placeholders = names.map((_, i) => '$' + (ids.length + i + 1));
  const sql = creating
    ? `insert into ${table} (${names.join(',')}) values (${placeholders.join(',')})`
    : `update ${table} set (${names.join(',')})=(${placeholders.join(',')}) where ${where}`;
  found((await db.query(sql, values)).rowCount);
  if (report)
    await db.query("update correction_reports set status='accepted' where id=$1", [report]);
  return {};
}
