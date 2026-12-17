import { session, login, message, unavailable, type Viewer } from './session';

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
export function link(text: string, href: string) {
  const item = element('a', text);
  item.href = href;
  return item;
}
export function action(text: string, handler: () => Promise<void>, feedback: HTMLElement) {
  const button = element('button', text, 'text-button');
  button.type = 'button';
  button.onclick = async () => {
    button.disabled = true;
    feedback.textContent = '';
    try {
      await handler();
    } catch (error) {
      feedback.textContent = message(error);
    } finally {
      button.disabled = false;
    }
  };
  return button;
}
export async function privatePage(run: (user: Viewer) => Promise<void>) {
  const status = document.querySelector<HTMLElement>('#page-status')!;
  try {
    const { configured, viewer: user } = await session;
    if (!configured) {
      status.textContent = unavailable;
      return;
    }
    if (!user) return login();
    status.textContent = '';
    await run(user);
  } catch (error) {
    status.textContent = message(error);
  }
}
