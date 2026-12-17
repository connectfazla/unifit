import { api, session, changes, login, message, type Viewer } from './session';

const menu = document.querySelector<HTMLDetailsElement>('#user-menu')!;
const status = document.querySelector<HTMLElement>('#member-status')!;
let timeout: number;
function notify(text: string) {
  status.textContent = text;
  clearTimeout(timeout);
  timeout = window.setTimeout(() => (status.textContent = ''), 5000);
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary')!.focus();
  }
});
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target as Node)) menu.open = false;
});
function corrections() {
  const template = document.querySelector<HTMLTemplateElement>('#correction')!;
  // The scholarships directory can have thousands of initially hidden cards.
  function attach(host: HTMLElement) {
    const copy = template.content.cloneNode(true) as DocumentFragment;
    const form = copy.querySelector('form')!;
    form.setAttribute(
      'aria-label',
      'Suggest a correction for ' +
        (host.closest('article')?.querySelector('h3')?.textContent?.trim() ||
          document.querySelector('h1')?.textContent),
    );
    const result = form.querySelector('p')!;
    const button = form.querySelector('button')!;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const values = new FormData(form);
      const text = String(values.get('message')).trim();
      if (!text) {
        result.textContent = 'Describe the change first.';
        return;
      }
      button.disabled = true;
      try {
        await api('correction', {
          target_type: host.dataset.university ? 'university' : 'scholarship',
          target_id: host.dataset.university || host.id,
          message: text,
          source_url: values.get('source_url') || null,
        });
        form.reset();
        result.textContent = 'Sent for review. Track this report in your account.';
      } catch (error) {
        result.textContent = message(error);
      } finally {
        button.disabled = false;
      }
    };
    host.append(copy);
  }
  const observer = new MutationObserver((changes) => {
    for (const { target } of changes) {
      const host = target as HTMLElement;
      if (!host.hidden && !host.querySelector('.correction')) attach(host);
    }
  });
  for (const host of document.querySelectorAll<HTMLElement>(
    '[data-university], article.award[id]',
  )) {
    if (host.hidden) observer.observe(host, { attributeFilter: ['hidden'] });
    else attach(host);
  }
}
function prefill({ profile }: Viewer) {
  const form = document.querySelector<HTMLFormElement>('#finder .filters');
  if (!form || location.search || form.matches(':focus-within')) return;
  for (const [key, value] of Object.entries({
    degree: profile.target_level,
    test: profile.english_test,
    score: profile.score,
    budget: profile.budget_usd,
  })) {
    const field = form.elements.namedItem(key) as HTMLInputElement | HTMLSelectElement;
    if (
      value != null &&
      (!(field instanceof HTMLSelectElement) || [...field.options].some((o) => o.value === value))
    )
      field.value = String(value);
  }
  form.dispatchEvent(new Event('input'));
}

const saved = new Set<string>();
function syncHearts() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-school]')) {
    const active = saved.has(button.dataset.school!);
    button.setAttribute('aria-pressed', String(active));
    button.querySelector('span')!.textContent = active ? 'Saved' : 'Save';
  }
}
const ready = session.then(async ({ viewer: user }) => {
  if (!user) return;
  menu.hidden = false;
  document.querySelector<HTMLElement>('.signin')!.hidden = true;
  document.querySelector<HTMLElement>('#manage')!.hidden = !['admin', 'editor'].includes(
    user.profile.role,
  );
  corrections();
  prefill(user);
  const results = document.querySelector('#matches');
  if (!results && !document.querySelector('[data-school]')) return;
  for (const id of await api<string[]>('saved', {})) saved.add(id);
  syncHearts();
  if (results) new MutationObserver(syncHearts).observe(results, { childList: true });
});
ready.catch((error) => notify(message(error)));
document.addEventListener('click', async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>(
    '[data-school], #save-search, [data-signout]',
  );
  if (!button) return;
  button.disabled = true;
  try {
    const { viewer: user } = await session;
    if (!user) return login();
    if (button.hasAttribute('data-signout')) {
      await api('signout', {});
      changes?.postMessage('signout');
      location.replace('/');
      return;
    }
    if (button.id === 'save-search') {
      const form = document.querySelector<HTMLFormElement>('#filters')!;
      if (!form.reportValidity()) return;
      const query = new URLSearchParams();
      new FormData(form).forEach((v, k) => {
        if (v) query.set(k, String(v));
      });
      const label = prompt(
        'Name this search',
        [...query.values()].join(' · ') || 'All universities',
      )?.trim();
      if (!label) return;
      await api('save-search', { query: query.toString(), label });
      notify('Search saved to your account.');
      return;
    }
    await ready;
    const school = button.dataset.school!;
    if (saved.has(school)) {
      await api('remove-university', { id: school });
      saved.delete(school);
    } else {
      await api('save-university', { id: school });
      saved.add(school);
    }
    syncHearts();
    notify(saved.has(school) ? 'University saved.' : 'University removed.');
  } catch (error) {
    notify(message(error));
  } finally {
    button.disabled = false;
  }
});
// Refresh private UI after history navigation or signing out in another tab.
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
changes?.addEventListener('message', () => location.reload());
