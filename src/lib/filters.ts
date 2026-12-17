// Shared URL state and mobile disclosure for both directories.
export function setupFilters(apply: () => void) {
  const form = document.querySelector<HTMLFormElement>('.filters')!;
  const toggle = document.querySelector<HTMLButtonElement>('.toggle')!;
  function showFilters(open: boolean) {
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => showFilters(toggle.getAttribute('aria-expanded') !== 'true'));
  const results = document.querySelector<HTMLElement>('#results')!;
  function restore() {
    form.reset();
    const params = new URLSearchParams(location.search);
    for (const el of form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name]')) {
      const value = params.get(el.name);
      if (value === null) continue;
      if (el instanceof HTMLInputElement && el.type === 'checkbox') el.checked = value === '1';
      else if (el instanceof HTMLInputElement || [...el.options].some((o) => o.value === value))
        el.value = value;
    }
    apply();
  }
  function update() {
    const params = new URLSearchParams();
    new FormData(form).forEach((value, name) => {
      if (value) params.set(name, String(value));
    });
    history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
    apply();
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    update();
    showFilters(false);
    results.focus({ preventScroll: true });
    results.scrollIntoView({ block: 'start' });
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restore();
  });
  window.addEventListener('popstate', restore);
  return { form, toggle, showFilters, restore, update };
}
