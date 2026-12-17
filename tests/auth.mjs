// Run with npm run test:auth after npx playwright install chromium.
// All sessions and writes are intercepted. No live account or deployment needed.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const origin = 'https://unifit.test';
const backend = 'https://mock.invalid';
const hook = 'https://deploy.invalid/mock';
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const schools = json('data/universities/ca.json');
const university = schools[0];
const requirements = json('data/requirements/ca.json');
const id = '11111111-1111-4111-8111-111111111111';
const user = { id, email: 'sara@example.org' };
let signedIn = false;
let configured = false;
const profile = {
  id,
  display_name: 'Sara Rahman',
  role: 'admin',
  target_level: 'master',
  english_test: 'ielts',
  score: 7.5,
  budget_usd: 28000,
};
const report = {
  id: 'report-id',
  target_type: 'university',
  target_id: university.id,
  message: 'Please check the international application fee for next year.',
  status: 'open',
};
const rows = {
  profiles: [profile, { id: 'user-2', display_name: 'Other student', role: 'student' }],
  saved_universities: schools.slice(0, 2),
  saved_searches: [
    { label: 'Canadian master’s programs', id: 'search-1', query: 'country=ca&degree=master' },
  ],
  correction_reports: [report],
  audit_log: requirements.slice(0, 5).map((r, i) => ({
    table_name: 'requirements',
    row_id: r.id + ':' + r.level,
    action: i % 2 ? 'INSERT' : 'UPDATE',
    created_at: '2026-12-15',
  })),
  universities: schools,
  requirements,
  destinations: json('data/destinations.json'),
  scholarships: [],
};
const counts = { universities: 2804, requirements: 764, scholarships: 223, destinations: 8 };
mkdirSync('.orchestrator/shots', { recursive: true });
execFileSync('npm', ['run', 'build'], {
  env: {
    ...process.env,
    DATABASE_URL: 'postgresql://dummy:dummy@db.invalid/unifit',
    DATABASE_URL_UNPOOLED: '',
    NEON_AUTH_BASE_URL: backend,
    VERCEL_DEPLOY_HOOK_URL: hook,
    VERCEL_ENV: 'preview',
  },
});
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 990 } });
page.setDefaultTimeout(6000);
const errors = [];
const writes = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('dialog', (d) => d.accept('My saved search'));
await page.route('**/*', async (route) => {
  const request = route.request();
  const { origin: host, pathname } = new URL(request.url());
  assert.equal(host, origin);
  if (!pathname.startsWith('/api/')) {
    return route.fulfill({
      path: 'dist' + pathname + (pathname.endsWith('/') ? 'index.html' : ''),
    });
  }
  const action = pathname.slice(5);
  const body = request.postDataJSON() || {};
  const send = (json) => route.fulfill({ json });
  if (action === 'session')
    return send({ configured, viewer: signedIn ? { ...user, profile } : null });
  if (action === 'account')
    return send({
      schools: rows.saved_universities,
      searches: rows.saved_searches,
      reports: [report],
    });
  if (action === 'dashboard')
    return send({ counts, logs: rows.audit_log, reports: [report], count: 1 });
  if (action === 'reports') return send({ reports: [report], count: 1 });
  if (action === 'saved') return send(rows.saved_universities.map((s) => s.id));
  if (action === 'list')
    return send({ data: rows[body.table].slice(0, 15), count: rows[body.table].length });
  if (action === 'record')
    return send({
      row: rows[body.table].find((row) =>
        Object.entries(body.identity).every(([k, v]) => row[k] === v),
      ),
      correction: body.report ? report : null,
    });
  if (action === 'publish') return send({ message: 'Rebuild requested.' });
  writes.push([action, body]);
  if (action === 'login') signedIn = true;
  if (action === 'signout') signedIn = false;
  return send({ signedIn });
});
const visit = (path) => page.goto(origin + path);
async function shot(name, selector) {
  await page.locator(selector).first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    name + ' overflow',
  );
  await page.screenshot({ path: '.orchestrator/shots/auth-' + name + '.png', fullPage: true });
}
try {
  for (const path of ['/login/', '/admin/', '/account/']) {
    await visit(path);
    await page.getByText('Accounts are not configured').waitFor();
  }
  configured = true;
  await visit('/signup/');
  await shot('signup', '#credentials [type=submit]:enabled');
  await page.fill('[name=email]', user.email);
  await page.fill('[name=password]', 'secret-test');
  await page.click('#credentials [type=submit]');
  await page.getByText('Check your email to confirm your account.').waitFor();
  await visit('/forgot-password/');
  await page.fill('[name=email]', user.email);
  await page.click('#credentials [type=submit]');
  await page.getByText(/If the address is registered/).waitFor();
  await visit('/reset-password/');
  await page.getByText(/link is missing/).waitFor();
  await visit('/login/');
  await shot('login', '#credentials [type=submit]:enabled');
  await page.fill('[name=email]', user.email);
  await page.fill('[name=password]', 'secret-test');
  await page.focus('#password');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  assert.equal(await page.getAttribute('#password', 'type'), 'text');
  await page.keyboard.press('Space');
  await page.press('#password', 'Enter');
  await page.waitForURL(origin + '/account/');
  await shot('account', '#schools a');
  await page.fill('[name=budget_usd]', '22000');
  await page.click('#profile button');
  await page.getByText('Preferences saved.').waitFor();
  assert.equal(writes.at(-1)[1].budget_usd, 22000);
  await visit('/admin/');
  await shot('admin-dashboard', '.change');
  await page.click('#publish button');
  await page.getByText('Rebuild requested.').waitFor();
  await page.click('#sections a:text("Requirements")');
  await page.locator('td a').first().click();
  await shot('admin-edit', '.editor button');
  await page.fill('[name=source_url]', 'http://example.org');
  assert.equal(await page.locator('.editor').evaluate((node) => node.checkValidity()), false);
  await page.fill('[name=source_url]', 'https://example.org');
  await page.click('.editor button.button');
  await page.waitForURL(origin + '/admin/?view=requirements');
  assert.equal(writes.at(-1)[1].identity.level, 'bachelor');
  await visit('/admin/?view=reports');
  await page.click('a:text("Accept and edit")');
  await page.click('.editor button.button');
  await page.waitForURL(origin + '/admin/?view=reports');
  assert.equal(writes.at(-1)[1].report, report.id);
  await visit('/search/');
  await page.waitForFunction(() => document.querySelector('#score').value === '7.5');
  assert.equal(await page.inputValue('#budget'), '28000');
  await page.click('#save-search');
  await page.getByText('Search saved to your account.').waitFor();
  await visit('/search/?clear=1');
  await page.locator('[data-school]').first().click();
  await page.locator('[data-school][aria-pressed=true]').first().waitFor();
  assert.equal(writes.at(-1)[0], 'save-university');
  await visit('/university/ca/' + university.slug + '/');
  await page.click('.correction summary');
  await page.fill('.correction textarea', 'Update the tuition.');
  await page.click('.correction button');
  await page.getByText(/Sent for review/).waitFor();
  assert.equal(writes.at(-1)[1].target_id, university.id);
  if (existsSync('dist/scholarships/index.html')) {
    await visit('/scholarships/');
    const award = page.locator('article.award:visible').first();
    await award.locator('.correction summary').click();
    await award.locator('.correction textarea').fill('Check the application deadline.');
    await award.locator('.correction button').click();
    await award.getByText(/Sent for review/).waitFor();
    assert.equal(writes.at(-1)[1].target_type, 'scholarship');
    assert.equal(writes.at(-1)[1].target_id, await award.getAttribute('id'));
  }
  await visit('/admin/?view=scholarships&edit=new');
  await page.waitForSelector('.editor');
  await page.fill('[name=id]', 'sch-ca-funding');
  await page.fill('[name=name]', 'International funding');
  await page.fill('[name=url]', 'https://example.org/');
  await page.fill('[name=checked]', '2026-01-01');
  await page.selectOption('[name=provider]', 'government');
  await page.selectOption('[name=coverage]', 'full');
  await page.check('[name=countries][value=ca]');
  await page.check('[name=levels][value=master]');
  await page.click('.editor button.button');
  await page.waitForURL(origin + '/admin/?view=scholarships');
  assert.deepEqual(writes.at(-1)[1].data.levels, ['master']);
  assert.equal(writes.at(-1)[1].data.automatic, null);
  await visit('/admin/?view=destinations&edit=gb');
  await page.click('button:text("Delete")');
  await page.waitForURL(origin + '/admin/?view=destinations');
  assert.equal(writes.at(-1)[1].identity.cc, 'gb');
  await visit('/admin/?view=profiles');
  await page.selectOption('td select', 'editor');
  await page.click('td button');
  await page.waitForFunction(() => document.querySelector('td select')?.value === 'student');
  assert.equal(writes.at(-1)[1].role, 'editor');
  await page.setViewportSize({ width: 390, height: 844 });
  await visit('/account/');
  await shot('account-mobile', '#schools a');
  await visit('/admin/');
  await shot('admin-mobile', '.change');
  profile.role = 'editor';
  await visit('/admin/');
  await page.waitForSelector('.counts strong');
  assert.equal(await page.locator('#publish button').count(), 0);
  await visit('/admin/?view=profiles');
  await page.getByText(/don’t have access/).waitFor();
  profile.role = 'student';
  await visit('/admin/');
  await page.getByText(/don’t have access/).waitFor();
  await visit('/account/');
  await page.click('#deletion button');
  await page.getByText(/Deletion requested/).waitFor();
  assert.equal(writes.at(-1)[0], 'request-deletion');
  await page.click('.bar [data-signout]');
  await page.waitForURL(origin + '/');
  await visit('/account/');
  await page.waitForURL(/login\/\?next/);
  await visit('/reset-password/?token=reset-token');
  await page.locator('#credentials [type=submit]:enabled').waitFor();
  await page.fill('[name=password]', 'new-pass-test');
  await page.click('#credentials [type=submit]');
  await page.waitForURL(origin + '/login/');
  assert.equal(writes.at(-1)[1].token, 'reset-token');
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error(errors);
  await browser.close();
}
