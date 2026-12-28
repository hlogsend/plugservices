/* PlugServices Door — the server. Uses only routes that are live today:
   GET /portal/me, GET /portal/organizer, POST /portal/checkin (atomic),
   GET /portal/admin-organizers, POST /portal/logout.
   Every failure is one of four kinds, so the screen can always say what to do:
   net (no signal) · auth (sign in again) · busy (try again) · refused (do not admit). */
const API = 'https://tickets.plugservices.ca/wp-json/plug/v1';
const LOGIN = 'https://tickets.plugservices.ca/wp-login.php';

export class DoorError extends Error {
  constructor(kind, code = '', message = '') { super(message || code || kind); this.kind = kind; this.code = code; }
}

async function call(path, { method = 'GET', body, timeout = 10000 } = {}) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), timeout);
  let res, data = null;
  try {
    res = await fetch(API + path, {
      method, credentials: 'include', cache: 'no-store', signal: stop.signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    data = await res.json().catch(() => null);
  } catch { throw new DoorError('net'); } finally { clearTimeout(timer); }
  if (res.ok && data) return data;
  const code = (data && data.code) || '';
  if (res.status === 401 || code === 'rest_forbidden' || code === 'rest_cookie_invalid_nonce') throw new DoorError('auth', code);
  if (code === 'busy' || res.status === 429) throw new DoorError('busy', code);
  /* Only an answer the bridge itself wrote is a refusal. A proxy or firewall
     page must never turn a paying guest away. */
  if (code && res.status >= 400 && res.status < 500) throw new DoorError('refused', code, data.message);
  throw new DoorError('net', String(res.status));
}

const q = (act) => '?nc=' + Date.now() + (act ? '&act_as=' + act : '');

export const liveApi = {
  me: () => call('/portal/me' + q()),
  load: (act) => call('/portal/organizer' + q(act), { timeout: 30000 }),
  organizers: () => call('/portal/admin-organizers' + q(), { timeout: 30000 }),
  checkin: ({ id, act, undo, at }) => call('/portal/checkin', {
    method: 'POST',
    body: { attendee_id: id, scanned_at: new Date(at).toISOString(), ...(undo ? { undo: 1 } : {}), ...(act ? { act_as: act } : {}) },
  }),
  /* The portals' own background sign-in: nobody is ever sent to a WordPress page. */
  async login(user, pass) {
    const f = new FormData();
    f.append('log', user); f.append('pwd', pass); f.append('testcookie', '1'); f.append('rememberme', 'forever');
    try { await fetch(LOGIN, { method: 'POST', body: f, mode: 'no-cors', credentials: 'include' }); } catch { throw new DoorError('net'); }
    return this.me();
  },
  logout: () => call('/portal/logout', { method: 'POST', body: {} }),
};
