import { MODE, API } from './config.js';
import { seed } from './data.js';

export class AuthError extends Error {}
let nonce = '';

async function call(path, { method = 'GET', body, key } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (nonce) headers['X-WP-Nonce'] = nonce;
  if (key) headers['Idempotency-Key'] = key;
  const r = await fetch(API + path, { method, headers, credentials: 'include', cache: 'no-store', body: body && JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  if (r.status === 401 || r.status === 403) throw new AuthError('auth');
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

const live = {
  async load() {
    const me = await call('/portal/me');
    // UI gate only. The bridge must check the capability again on every admin route.
    if (!me.logged_in || !me.admin) throw new AuthError('auth');
    nonce = me.nonce || '';
    return call('/admin/dashboard');
  },
  /** kind: event | payout | partner | gallery | ticket | user | newsletter | settings */
  act: (kind, id, action, data = {}, key) => call(`/admin/${kind}/${encodeURIComponent(id)}`, { method: 'POST', body: { action, ...data }, key }),
  signOut: () => call('/portal/logout', { method: 'POST' })
};

const wait = ms => new Promise(r => setTimeout(r, ms));
const demo = {
  load: async () => seed(),
  act: async (kind) => { await wait(kind === 'payout' ? 500 : 60); return { ok: true }; },
  signOut: async () => {}
};

export const api = MODE === 'live' ? live : demo;
