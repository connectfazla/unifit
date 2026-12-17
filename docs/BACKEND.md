# Unifit on Neon

Neon Postgres holds the catalog, profiles and private records. [Neon Auth (Managed Better Auth)](https://neon.com/docs/auth/overview) owns the `neon_auth` schema on the same branch. The browser calls Astro endpoints on Vercel. Only the server and build process connect to Postgres. Public pages are prerendered from the database when configured and from the contributor JSON when the connection URL is absent.

## Start locally without a project

Use Node 24.2+ and npm. The database tools use `pg@8.23.1` and the tests use `@electric-sql/pglite@0.6.3` as a development dependency. If integrating these changes before the dependency update, use `npm install --prefix tests/db --no-save --package-lock=false @electric-sql/pglite@0.6.3` and `npm install --prefix scripts/db --no-save --package-lock=false pg@8.23.1` after npm ci.

```sh
npm ci
npm run validate
npm run db:test
```

The suite stubs the managed user table in an in-memory Postgres database. It runs the actual migrations, checks permissions with restricted test roles, tests the admin script and exercises the SQL importer and exporter. Files are compared byte for byte in a temporary directory. The tests need no project, network or credentials.

## Create a project and enable email sign-in

1. Install the [Neon CLI](https://neon.com/docs/reference/cli-install). The `neonctl` npm package supplies both the `neonctl` and `neon` commands. If the `neon` command is already installed, use it in place of `neonctl`. Use one CLI installation.
2. Sign in and [create the project](https://neon.com/docs/reference/cli-projects). Singapore (`aws-ap-southeast-1`) is the closest [supported Neon region](https://neon.com/docs/introduction/regions) to Bangladesh. Keep the Vercel functions close to the database where possible.

```sh
npm install -g neonctl
neonctl auth
neonctl projects create --name unifit --region-id aws-ap-southeast-1 --no-secrets
```

3. In the Neon Console select the project, production branch and database. Open **Auth** and enable Managed Better Auth before migrating. Alternatively use the [Auth CLI](https://neon.com/docs/cli/neon-auth) with the identifiers from the Console.

```sh
neonctl neon-auth enable --project-id "$PROJECT_ID" --branch "$BRANCH_ID" --database-name "$DATABASE_NAME"
```

4. Enable email and password. Disable the default Google provider and any other OAuth, magic link, phone or passwordless sign-in options. Set the application name. Configure custom SMTP and verify password recovery and email confirmation before launch. The shared development sender has limits. Independently verify the first admin's identity if email confirmation is off.
5. In **Auth → Configuration → Domains**, add the exact production HTTPS origin with no path or trailing slash. Localhost is pre-approved for development. Use separate branches and credentials for preview deployments, with only trusted preview origins approved. See [trusted domains](https://neon.com/docs/auth/guides/configure-domains) and the [production checklist](https://neon.com/docs/auth/production-checklist).

## Configure credentials

Keep `.env.local` in the project root out of Git. The npm database scripts read this file automatically. Exported environment variables take precedence. Copy both [connection strings](https://neon.com/docs/connect/connection-pooling) from **Connect** for the same database, branch and owner role, retaining the SSL options. The pooled hostname includes `-pooler`. Copy the branch-specific Auth URL, including its database and `/auth` path, from the Auth panel.

```dotenv
DATABASE_URL=
DATABASE_URL_UNPOOLED=
NEON_AUTH_BASE_URL=
NEON_AUTH_COOKIE_SECRET=
VERCEL_DEPLOY_HOOK_URL=
```

- `DATABASE_URL` is pooled. Use it for server requests, builds, imports, exports and admin promotion.
- `DATABASE_URL_UNPOOLED` is direct. Keep it with the migration operator. The Vercel runtime does not need it.
- `NEON_AUTH_BASE_URL` selects the managed Auth service. For integrations that sign a local session cache, generate `NEON_AUTH_COOKIE_SECRET` with `openssl rand -hex 32` per environment. See [Neon's server configuration](https://neon.com/docs/auth/quick-start/nextjs-api-only). A proxy that forwards managed session cookies directly does not need that SDK secret. Managed Auth provisions its own Better Auth service and signing keys. Self-hosted `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are unnecessary.
- `VERCEL_DEPLOY_HOOK_URL` belongs only on the trusted server. Keep all credentials out of client bundles and untrusted builds.

## Migrate, bootstrap and make an admin

```sh
npm run db:migrate
npm run db:import
# Create the intended account by email and password, then verify its identity.
npm run db:make-admin -- "$ADMIN_EMAIL"
```

Set `ADMIN_EMAIL` to the intended email at runtime. The command also accepts the environment variable without a positional argument. It matches exactly one managed account case-insensitively, creates any missing profile and promotes that profile in one transaction. It never grants privileges based on editable Auth metadata.

The migration runner uses the direct URL, an advisory transaction lock and `public.schema_migrations`. It applies [plain SQL files](../neon/migrations) in filename order, records SHA-256 checksums and rolls back the run on failure. Rerunning is safe. Append new files instead of editing applied ones. Keep transaction control out of migration files.

Import reads `data/destinations.json` and every direct JSON file in the universities, requirements and scholarships directories. It skips sample and raw files. It detects duplicate keys and upserts 250 rows per batch in a single transaction. The conflict key for requirements is `(id, level)`, where id references the university. An unchanged import writes no new audit events. Import keeps DB rows absent from the input but **overwrites matching rows**. Use a fresh export to review contributor changes before importing into an active project. Keep import out of build commands.

## Server contract

Verify the managed Better Auth session at every private endpoint. Take the subject from the verified session, scope saved items and reports to that subject and check the current profile role before every privileged action. Use parameterized queries and allowlist editable fields. Never accept a client-supplied role, reviewer or owner as evidence of authorization. Keep the Data API disabled for this app.

The application stores user IDs as text. [Neon's managed table](https://neon.com/docs/auth/migrate/from-supabase) can use UUIDs, so the migration casts `neon_auth."user".id` to text. It backfills existing profiles and installs a signup and deletion trigger when the migration role has TRIGGER permission. On first authenticated access, the server can safely issue the following query using the verified user ID, including on branches where the trigger is unavailable.

```sql
select public.ensure_profile($1);
```

The helper only creates profiles for existing Auth users. New profiles default to student. Other application tables reference the text profile key. If the managed table disallows triggers, also remove the matching profile when processing an account deletion. That deletion cascades to private records.

For each authenticated write, use one checked-out database client and set the actor locally inside the transaction. Pass the verified subject as the parameter. Roll back on failures.

```sql
begin;
select set_config('app.user_id', $1, true);
-- Check the current role and perform the authorized mutation here.
commit;
```

The audit triggers record actor, time, table, key, action and previous and current catalog values. Requirement keys use `id:level`. Imports have a null actor. The transaction-local setting expires on commit or rollback. Session-wide identity settings are unsafe with pooling.

Editors and admins may edit catalog rows. Admins alone review other users' reports, inspect audit history, change roles and publish. Users own their preferences and saved data. Row-level policies add protection for restricted server roles. The database owner bypasses RLS, so authorization in server code remains mandatory. The migrations grant no browser access.

## Export and publish

Run `npm run db:export` in a clean checkout. The exporter takes a read-only repeatable-read snapshot of the four catalog tables and their layout metadata. It rejects empty tables and replaces generated files only after reading all data. It removes obsolete JSON batches in managed folders. Save local work first and review the resulting Git changes. Run `npm run validate` and `npm run db:test` after export.

| Rows | File placement |
| --- | --- |
| Imported keys | Keep original batch, field order and relative position from `catalog_layout`. Deleted keys disappear. All facts come from current database rows. |
| New destinations | Append to `data/destinations.json`. |
| New universities and requirements | Append to the respective `<cc>.json` file. Existing named batches keep their membership. |
| New university scholarships | Append to `data/scholarships/<cc>.json` using the university's country. |
| New external scholarships | Append to `data/scholarships/national.json`. |

New rows sort lexically by key after imported rows. JSON uses UTF-8, two spaces and a final newline. The USD baseline retains its decimal spelling of 1.0. Use consistent field order within a contributor batch. The export excludes accounts, saved data, reports, migration history, audit events and publish requests.

In Vercel, create a Deploy Hook for the production Git branch. Configure the pooled URL, Auth settings and hook secret for production. The Publish endpoint must verify the session and admin role, insert a pending publish request, POST to the hook and record triggered or failed. Confirm deployment completion in Vercel. A triggered hook only confirms dispatch. The next successful build reads the latest catalog. Other production builds also include saved edits. There is no separate draft table.
