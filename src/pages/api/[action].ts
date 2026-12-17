import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { Pool } from 'pg';
import { ApiError, neonAuth } from '../../lib/server/auth';
import { account } from '../../lib/server/account';
import { administration } from '../../lib/server/admin';

export const prerender = false;
let pool: Pool | undefined;
const staffActions = [
  'dashboard',
  'reports',
  'reject',
  'role',
  'list',
  'record',
  'create',
  'update',
  'delete',
];
const credentials = ['login', 'signup', 'forgot-password', 'reset-password', 'signout'];

async function publish(db: Pool, hook: string, id: string) {
  // Commit the pending request before asking Vercel to deploy.
  const sent = await fetch(hook, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  })
    .then((response) => response.ok)
    .catch(() => false);
  const recorded = await db
    .query('update publish_requests set status=$1 where id=$2', [sent ? 'triggered' : 'failed', id])
    .catch(() => null);
  if (!sent)
    throw new ApiError(
      502,
      'Vercel did not confirm the rebuild. Check deployments before retrying.',
    );
  return {
    message: recorded?.rowCount
      ? 'Rebuild requested. Changes will appear when Vercel finishes deploying.'
      : 'Rebuild requested, but the log could not be updated.',
  };
}

export const ALL: APIRoute = async ({ request, params }) => {
  const action = params.action!;
  const headers = new Headers({ 'X-Robots-Tag': 'noindex', 'Cache-Control': 'private, no-store' });
  const json = (value: unknown, status = 200) => Response.json(value, { status, headers });
  try {
    const reading = action === 'session';
    if (request.method !== (reading ? 'GET' : 'POST'))
      throw new ApiError(405, 'Method not allowed.');
    if (
      !reading &&
      (request.headers.get('origin') !== new URL(request.url).origin ||
        request.headers.get('content-type')?.split(';')[0] !== 'application/json')
    )
      throw new ApiError(403, 'Use the form on Unifit.');
    const connectionString = getSecret('DATABASE_URL');
    const base = getSecret('NEON_AUTH_BASE_URL');
    if (!connectionString || !base || !/^https:\/\//.test(base)) {
      if (reading) return json({ configured: false });
      throw new ApiError(503, 'Accounts are not configured');
    }
    const auth = neonAuth(base, request, headers);
    const body = reading ? {} : await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body))
      throw new ApiError(400, 'Invalid request.');
    if (credentials.includes(action)) return json(await auth.credentials(action, body));
    const user = await auth.session();
    if (!user) {
      if (reading) return json({ configured: true, viewer: null });
      throw new ApiError(401, 'Sign in again to continue.');
    }
    if (!pool) {
      pool = new Pool({
        connectionString,
        connectionTimeoutMillis: 8000,
        max: 4,
        idleTimeoutMillis: 10000,
        allowExitOnIdle: true,
      });
      pool.on('error', () => console.error('Idle Postgres connection closed.'));
    }
    const db = await pool.connect();
    let result;
    let deployment;
    try {
      await db.query('begin');
      await db.query("select set_config('app.user_id', $1, true)", [user.id]);
      const readProfile = async () =>
        (await db.query('select row_to_json(p) as profile from profiles p where id=$1', [user.id]))
          .rows[0]?.profile;
      let profile = await readProfile();
      if (!profile) {
        await db.query('select public.ensure_profile($1)', [user.id]);
        profile = await readProfile();
      }
      if (!profile) throw new ApiError(403, 'Account unavailable.');
      if (reading) result = { configured: true, viewer: { ...user, profile } };
      else if (action === 'publish') {
        if (profile.role !== 'admin') throw new ApiError(403, 'Only admins can publish.');
        const hook = getSecret('VERCEL_DEPLOY_HOOK_URL');
        if (!hook || !hook.startsWith('https://'))
          throw new ApiError(503, 'Publishing is not configured.');
        const entry = await db.query(
          'insert into publish_requests(requested_by) values ($1) returning id',
          [user.id],
        );
        deployment = { hook, id: entry.rows[0].id };
      } else if (staffActions.includes(action))
        result = await administration(db, profile, action, body);
      else result = await account(db, user.id, action, body);
      await db.query('commit');
    } catch (error) {
      await db.query('rollback');
      throw error;
    } finally {
      db.release();
    }
    if (deployment) result = await publish(pool, deployment.hook, deployment.id);
    return json(result);
  } catch (error) {
    if (error instanceof ApiError) return json({ message: error.message }, error.status);
    const code = String((error as { code?: string }).code);
    if (code === '23505')
      return json({ message: 'A record with this key or slug already exists.' }, 409);
    if (code === '23503')
      return json({ message: 'Check linked records before making this change.' }, 409);
    if (/^(22|23)/.test(code)) return json({ message: 'Check the submitted values.' }, 400);
    console.error('Unifit API request failed', code);
    return json({ message: 'Service unavailable. Please try again later.' }, 503);
  }
};
