import type { Row } from '../contract';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export function input(value: unknown, max = 256): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max)
    throw new ApiError(400, 'Check the required fields and try again.');
  return value.trim();
}

// Forward only the managed session cookie, never arbitrary application cookies.
// Neon verifies the opaque token on every request. No locally cached roles or JWTs.
const tokenName = '__Secure-neon-auth.session_token';
export function neonAuth(base: string, request: Request, headers: Headers) {
  const origin = new URL(request.url).origin;
  const cookie = request.headers
    .get('cookie')
    ?.split(/;\s*/)
    .find((v) => v.startsWith(tokenName + '='));
  async function call(path: string, data?: Row) {
    const response = await fetch(base.replace(/\/$/, '') + '/' + path, {
      method: data ? 'POST' : 'GET',
      headers: {
        Origin: origin,
        'x-neon-auth-proxy': 'astro',
        'Content-Type': 'application/json',
        Cookie: cookie || '',
      },
      body: data ? JSON.stringify(data) : undefined,
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    let signedIn = false;
    for (const value of response.headers.getSetCookie()) {
      const [pair, ...attributes] = value.split(/;\s*/);
      if (!pair.startsWith(tokenName + '=')) continue;
      signedIn = pair.length > tokenName.length + 1;
      const expiry = attributes.filter((a) => /^(expires|max-age)=/i.test(a));
      headers.append(
        'Set-Cookie',
        [pair, 'Path=/', 'Secure', 'HttpOnly', 'SameSite=Lax', ...expiry].join('; '),
      );
    }
    if (path === 'get-session' && response.status === 401) return { signedIn: false, user: null };
    if (!response.ok) {
      const message =
        response.status === 429
          ? 'Too many attempts. Try again later.'
          : path === 'sign-in/email'
            ? 'Check your email and password and confirm your email before signing in.'
            : path === 'reset-password'
              ? 'This link is invalid or expired. Request a new reset link.'
              : 'Could not complete the account request. Check your details and try again.';
      throw new ApiError(response.status, message);
    }
    if (path !== 'get-session') return { signedIn, user: null };
    const session = await response.json();
    const user = session?.user;
    if (!user?.id || session.session?.userId !== user.id) return { signedIn, user: null };
    return { signedIn, user: { id: String(user.id), email: String(user.email) } };
  }
  return {
    async session() {
      return cookie ? (await call('get-session')).user : null;
    },
    async credentials(action: string, body: Row) {
      if (action === 'signout') {
        await call('sign-out', {});
        headers.set(
          'Set-Cookie',
          tokenName + '=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
        );
        return {};
      }
      const { password } = body;
      if (
        action !== 'forgot-password' &&
        (typeof password !== 'string' || !password || password.length > 1024)
      )
        throw new ApiError(400, 'Enter a valid password.');
      if (action === 'reset-password') {
        await call('reset-password', { token: input(body.token, 2048), newPassword: password });
        return {};
      }
      const email = input(body.email, 320);
      if (action === 'forgot-password') {
        await call('request-password-reset', { email, redirectTo: origin + '/reset-password/' });
        return {};
      }
      const { signedIn } =
        action === 'signup'
          ? await call('sign-up/email', {
              email,
              password,
              name: body.name ? input(body.name, 100) : email.split('@')[0],
              callbackURL: origin + '/login/',
            })
          : await call('sign-in/email', { email, password });
      return { signedIn };
    },
  };
}
