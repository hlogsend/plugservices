'use strict';
const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/* Jan 31 + 1 month = Feb 28/29, never Mar 3. */
const addMonths = (d, n) => { const last = new Date(d.getFullYear(), d.getMonth()+n+1, 0).getDate(); return new Date(d.getFullYear(), d.getMonth()+n, Math.min(d.getDate(), last)); };
const isoDate = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parseDate = s => { const [y,m,d] = String(s).slice(0,10).split('-').map(Number); return new Date(y, m-1, d); };
const daysUntil = s => Math.round((parseDate(s) - startOfDay(new Date())) / 864e5);
const extendFrom = (ends, months) => { const today = startOfDay(new Date()), e = parseDate(ends); return isoDate(addMonths(e > today ? e : today, months)); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const httpsUrl = s => { try { const u = new URL(String(s).trim()); return u.protocol === 'https:' && u.hostname.includes('.') && !u.username ? u.href : null; } catch { return null; } };
/* Images may be our own https uploads or raster/SVG data shown through <img> (which never runs script). */
const imgSrc = s => /^(https:\/\/|data:image\/|blob:)/.test(String(s)) ? esc(s) : '';

/* Live backend: the plug/v1 bridge. Contract in partner-portal/API.md. */
const LiveApi = {
  base:'https://tickets.plugservices.ca/wp-json/plug/v1/partner',
  async call(path, opt = {}) {
    let r;
    try { r = await fetch(this.base + path, {credentials:'include', cache:'no-store', signal:AbortSignal.timeout(20000), ...opt}); }
    catch { throw Object.assign(new Error('network'), {kind:'net'}); }
    if (r.status === 401) throw Object.assign(new Error('auth'), {kind:'auth'});
    let j = null; try { j = await r.json(); } catch { /* handled below */ }
    if (!r.ok || !j) throw Object.assign(new Error('server'), {kind: j && j.code === 'no_partner' ? 'none' : 'srv'});
    return j;
  },
  post(path, body, headers = {}) { return this.call(path, {method:'POST', headers:{'Content-Type':'application/json', ...headers}, body:JSON.stringify(body)}); },
  async account() { const a = await this.call('/account'); if (a.logged_in === false) throw Object.assign(new Error('auth'), {kind:'auth'}); return a; },
  saveCreative(f) { const b = new FormData(); b.set('url', f.url); b.set('tagline_en', f.tagline_en); b.set('tagline_fr', f.tagline_fr); if (f.file) b.set('logo', f.file); return this.call('/creative', {method:'POST', body:b}); },
  /* amount_cents is never sent as authority: the server prices the order itself. */
  checkout(o) { const {amount_cents, key, ...body} = o; return this.post('/checkout', body, {'Idempotency-Key':key}); },
  support(m) { return this.post('/support', m); },
  readNotifications() { return this.post('/notifications/read', {}); }
};
/* Only ever hand the browser to Stripe's own checkout host. */
const stripeUrl = s => { const u = httpsUrl(s); return u && new URL(u).hostname === 'checkout.stripe.com' ? u : null; };
