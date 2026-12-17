import { action, element, link, privatePage } from './ui';
import { api, message, type Viewer } from './session';
import { editor } from './fields';
import { keys, columns, perPage, type Catalog, type Row } from './contract';

const tables: Record<Catalog, string> = {
  universities: 'Universities',
  requirements: 'Requirements',
  scholarships: 'Scholarships',
  destinations: 'Destinations',
};
const params = new URLSearchParams(location.search);
const current = params.get('view') || 'dashboard';
const view = document.querySelector<HTMLElement>('#view')!;
const feedback = document.querySelector<HTMLElement>('#feedback')!;
const href = (table: string, options: Record<string, string> = {}) =>
  '/admin/?' + new URLSearchParams({ view: table, ...options });

const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
const start = (page - 1) * perPage;

privatePage(async (user) => {
  const { profile } = user;
  const staff = ['admin', 'editor'].includes(profile.role);
  const admin = profile.role === 'admin';
  const sections: Record<string, string> = { dashboard: 'Overview', ...tables };
  if (admin) Object.assign(sections, { reports: 'Reports', profiles: 'Users' });
  if (!staff || !Object.hasOwn(sections, current)) {
    document.querySelector('#page-status')!.textContent = 'You don’t have access to this page.';
    return;
  }
  document.querySelector<HTMLElement>('#console')!.hidden = false;
  for (const [key, label] of Object.entries(sections)) {
    const item = link(label, href(key));
    if (key === current) item.setAttribute('aria-current', 'page');
    document.querySelector('#sections')!.append(item);
  }
  if (admin) {
    const status = document.querySelector<HTMLElement>('#publish-status')!;
    const publish = action(
      'Publish',
      async () => {
        if (!confirm('Start a new deployment with all saved catalog changes?')) return;
        status.textContent = 'Requesting a rebuild…';
        status.textContent = (await api('publish', {})).message;
      },
      status,
    );
    publish.className = 'button';
    document.querySelector('#publish')!.append(publish);
  }
  if (current === 'dashboard') await dashboard(admin);
  else if (current === 'reports') await inbox();
  else if (current !== 'profiles' && params.has('edit')) await edit(current as Catalog);
  else await directory(user, current as keyof typeof columns);
});

function pagination(total: number) {
  const nav = element('nav');
  nav.setAttribute('aria-label', 'Pagination');
  const go = (n: number) => {
    const p = new URLSearchParams(params);
    p.set('page', String(n));
    return '?' + p;
  };
  if (page > 1) nav.append(link('← Previous', go(page - 1)));
  nav.append(
    element(
      'p',
      total ? start + 1 + '–' + Math.min(total, start + perPage) + ' of ' + total : 'No matches',
    ),
  );
  if (start + perPage < total) nav.append(link('Next →', go(page + 1)));
  view.append(nav);
}
async function dashboard(admin: boolean) {
  const { counts, logs, reports, count } = await api('dashboard', {});
  const cards = element('div', '', 'counts');
  for (const [key, name] of Object.entries(tables)) {
    const card = link(name, href(key));
    card.append(element('strong', counts[key].toLocaleString('en-US')));
    cards.append(card);
  }
  view.append(cards);
  if (!admin) {
    view.append(
      element('p', 'Choose a collection to edit. Ask an admin to publish saved changes.'),
    );
    return;
  }
  const grid = element('div', '', 'overview');
  const changes = element('section');
  changes.append(element('h2', 'Recent edits'));
  for (const row of logs) {
    const item = element('div', '', 'change');
    const name = element('div');
    name.append(
      element('strong', row.row_id),
      element('p', row.action.toLowerCase() + ' · ' + row.table_name),
    );
    item.append(name, element('small', new Date(row.created_at).toLocaleDateString('en-GB')));
    changes.append(item);
  }
  if (!logs.length) changes.append(element('p', 'No edits yet.'));
  const queue = element('section');
  queue.append(element('h2', 'Open reports (' + count + ')'));
  for (const row of reports) {
    const item = element('div', '', 'report');
    item.append(element('strong', row.target_id), element('p', row.message));
    queue.append(item);
  }
  if (!reports.length) queue.append(element('p', 'All reports reviewed.'));
  queue.append(link('Review inbox →', href('reports')));
  grid.append(changes, queue);
  view.append(grid);
}
async function directory(user: Viewer, table: keyof typeof columns) {
  const { id } = user;
  const users = table === 'profiles';
  const fields = columns[table];
  const name = users ? 'Users' : tables[table];
  const q = params.get('q')?.trim() || '';
  const sort = params.get('sort') || '';
  const order = Object.hasOwn(fields, sort) ? sort : Object.keys(fields)[0];
  const asc = params.get('desc') !== '1';
  const tools = element('div', '', 'toolbar');
  const search = element('form', '', 'entry');
  search.role = 'search';
  const section = element('input');
  section.type = 'hidden';
  section.name = 'view';
  section.value = table;
  const query = element('input');
  query.type = 'search';
  query.name = 'q';
  query.placeholder = 'Search by name';
  query.value = q;
  query.setAttribute('aria-label', 'Search ' + name.toLowerCase() + ' by name');
  search.append(section, query, element('button', 'Search', 'button'));
  tools.append(search);
  if (!users) {
    const add = link('Create ' + singular[table], href(table, { edit: 'new' }));
    add.className = 'button';
    tools.append(add);
  }
  view.append(tools);
  const identity = users ? ['id'] : keys[table];
  const { data, count } = await api('list', { table, q, sort: order, desc: !asc, page });
  const region = element('div', '', 'scroll-table');
  region.role = 'region';
  region.tabIndex = 0;
  region.setAttribute('aria-label', name);
  const list = element('table');
  list.append(element('caption', name));
  const header = list.createTHead().insertRow();
  for (const [key, label] of Object.entries(fields)) {
    const th = element('th');
    th.scope = 'col';
    if (key === order) th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
    th.append(
      link(
        label + (key === order ? (asc ? ' ↑' : ' ↓') : ''),
        href(table, { q, sort: key, desc: key === order && asc ? '1' : '0' }),
      ),
    );
    header.append(th);
  }
  header.append(element('th', users ? 'Change role' : 'Action'));
  const body = list.createTBody();
  for (const row of data) {
    const tr = body.insertRow();
    for (const field of Object.keys(fields)) tr.insertCell().textContent = row[field] ?? '—';
    const cell = tr.insertCell();
    if (!users) {
      const edit = link('Edit', href(table, { edit: row[identity[0]], level: row.level ?? '' }));
      edit.setAttribute('aria-label', 'Edit ' + row.name + ' ' + (row.level ?? ''));
      cell.append(edit);
    } else if (row.id === id) cell.textContent = 'Your account';
    else {
      const role = element('select');
      role.setAttribute('aria-label', 'Role for ' + (row.display_name || row.id));
      for (const label of ['student', 'editor', 'admin']) role.add(new Option(label, label));
      role.value = row.role;
      cell.append(
        role,
        action(
          'Save',
          async () => {
            if (!confirm('Change this user’s role to ' + role.value + '?')) return;
            await api('role', { id: row.id, role: role.value });
            location.reload();
          },
          feedback,
        ),
      );
    }
  }
  region.append(list);
  view.append(region);
  pagination(count ?? 0);
}
const singular: Record<Catalog, string> = {
  universities: 'university',
  requirements: 'requirement',
  scholarships: 'scholarship',
  destinations: 'destination',
};
function reportInfo(row: Row) {
  const info = element('div', '', 'report');
  info.append(
    element('strong', row.target_type + ' · ' + row.target_id),
    element('p', row.message),
  );
  if (/^https?:\/\//i.test(row.source_url)) info.append(link(row.source_url, row.source_url));
  return info;
}
async function inbox() {
  view.append(element('h2', 'Open reports'));
  const { reports, count } = await api('reports', { page });
  for (const row of reports) {
    const item = reportInfo(row);
    const reject = async () => {
      await api('reject', { report: row.id });
      location.replace(href('reports'));
    };
    const controls = element('div', '', 'controls');
    const table =
      row.target_type === 'university'
        ? 'universities'
        : row.target_type === 'scholarship'
          ? 'scholarships'
          : null;
    if (table)
      controls.append(
        link('Accept and edit', href(table, { edit: row.target_id, report: row.id })),
      );
    if (row.target_type === 'account_deletion') {
      item.append(
        element(
          'p',
          'Verify the request and handle deletion in Neon Auth for user ' + row.target_id + '.',
        ),
      );
    }
    controls.append(
      action(
        'Reject',
        async () => {
          if (confirm('Reject this report?')) await reject();
        },
        feedback,
      ),
    );
    item.append(controls);
    view.append(item);
  }
  pagination(count ?? 0);
}
async function edit(table: Catalog) {
  const key = params.get('edit')!;
  const report = params.get('report');
  const existing = key !== 'new';
  const identity: Record<string, string> = { [keys[table][0]]: key };
  if (table === 'requirements') identity.level = params.get('level') || '';
  const { row, correction } = existing ? await api('record', { table, identity, report }) : {};
  view.append(
    link('← ' + tables[table], href(table)),
    element('h2', (existing ? 'Edit ' : 'Create ') + singular[table]),
  );
  if (correction) view.append(reportInfo(correction));
  const money = ['requirements', 'universities'].includes(table)
    ? ' Enter fees and tuition in local currency.'
    : '';
  view.append(element('p', '* Required. Leave unverified values blank.' + money));
  const form = element('form', '', 'entry editor');
  form.method = 'post';
  const values = editor(form, table, row);
  const controls = element('div', '', 'controls');
  const save = element('button', report ? 'Save and accept report' : 'Save changes', 'button');
  controls.append(save, link('Cancel', href(table)));
  if (existing && !report)
    controls.append(
      action(
        'Delete',
        async () => {
          if (!confirm('Permanently delete ' + row.name + '?')) return;
          await api('delete', { table, identity });
          location.replace(href(table));
        },
        feedback,
      ),
    );
  form.append(controls);
  view.append(form);
  form.onsubmit = async (event) => {
    event.preventDefault();
    save.disabled = true;
    feedback.textContent = '';
    try {
      const data = values();
      await api(existing ? 'update' : 'create', { table, identity, data, report });
      location.replace(href(report ? 'reports' : table));
    } catch (error) {
      feedback.textContent = message(error);
    } finally {
      save.disabled = false;
    }
  };
}
