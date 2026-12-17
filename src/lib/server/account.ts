import type { PoolClient } from 'pg';
import { limits, validURL, type Row } from '../contract';
import { input, ApiError } from './auth';

export async function account(db: PoolClient, id: string, action: string, body: Row) {
  switch (action) {
    case 'account': {
      const schools = await db.query(
        `select u.id, u.name, u.cc, u.slug from saved_universities s
        join universities u on u.id=s.university_id where s.user_id=$1 order by s.created_at desc`,
        [id],
      );
      const searches = await db.query(
        'select id, label, query from saved_searches where user_id=$1 order by created_at desc',
        [id],
      );
      const reports = await db.query(
        'select target_type, target_id, message, status from correction_reports where user_id=$1 order by created_at desc',
        [id],
      );
      return { schools: schools.rows, searches: searches.rows, reports: reports.rows };
    }
    case 'preferences': {
      const { display_name, target_level, english_test, score, budget_usd } = body;
      if (
        typeof english_test !== 'string' ||
        !Object.hasOwn(limits, english_test) ||
        (target_level !== null && !['bachelor', 'master'].includes(target_level)) ||
        (score !== null &&
          (!Number.isFinite(score) ||
            score < 0 ||
            score > limits[english_test] ||
            (english_test === 'ielts' && score % 0.5))) ||
        (budget_usd !== null && (!Number.isFinite(budget_usd) || budget_usd < 0))
      )
        throw new ApiError(400, 'Check your degree, test, score and budget.');
      await db.query(
        `update profiles set display_name=$2, target_level=$3, english_test=$4,
        score=$5, budget_usd=$6 where id=$1`,
        [
          id,
          display_name == null ? null : input(display_name, 100),
          target_level,
          english_test,
          score,
          budget_usd,
        ],
      );
      break;
    }
    case 'saved': {
      const { rows } = await db.query(
        'select university_id from saved_universities where user_id=$1',
        [id],
      );
      return rows.map((r) => r.university_id);
    }
    case 'save-university':
      await db.query(
        'insert into saved_universities(user_id, university_id) values ($1,$2) on conflict do nothing',
        [id, input(body.id)],
      );
      break;
    case 'remove-university':
      await db.query('delete from saved_universities where user_id=$1 and university_id=$2', [
        id,
        input(body.id),
      ]);
      break;
    case 'save-search':
      await db.query('insert into saved_searches(user_id, query, label) values ($1,$2,$3)', [
        id,
        input(body.query, 2000),
        input(body.label),
      ]);
      break;
    case 'remove-search':
      await db.query('delete from saved_searches where user_id=$1 and id=$2', [id, input(body.id)]);
      break;
    case 'request-deletion':
      await db.query(
        `insert into correction_reports(user_id,target_type,target_id,message)
        select $1,'account_deletion',$1,'Please delete my account.'
        where not exists (select from correction_reports where user_id=$1 and target_type='account_deletion' and status='open')`,
        [id],
      );
      break;
    case 'correction': {
      const { target_type, target_id } = body;
      const source = body.source_url ? input(body.source_url, 2048) : null;
      if (!['university', 'scholarship'].includes(target_type) || (source && !validURL(source)))
        throw new ApiError(400, 'Check the record and official source URL.');
      const table = target_type === 'university' ? 'universities' : 'scholarships';
      const result = await db.query(
        `insert into correction_reports(user_id,target_type,target_id,message,source_url)
        select $1,$2,id,$4,$5 from ${table} where id=$3`,
        [id, target_type, input(target_id), input(body.message, 3000), source],
      );
      if (!result.rowCount) throw new ApiError(404, 'Record no longer available.');
      break;
    }
    default:
      throw new ApiError(404, 'Unknown action.');
  }
  return {};
}
