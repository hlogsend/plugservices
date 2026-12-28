// Pure functions only: no DOM, no state. Everything here is unit tested.

/* ---------- escaping templates ---------- */
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = s => new Raw(String(s));
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = v => String(v).replace(/[&<>"']/g, c => ESC[c]);
const out = v => v == null || v === false || v === true ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join('') : esc(v);
/** Tagged template: every interpolation is escaped unless it came from html`` or raw(). */
export const html = (parts, ...vals) => new Raw(parts.reduce((s, p, i) => s + p + (i < vals.length ? out(vals[i]) : ''), ''));

/* ---------- formatting ---------- */
const loc = l => l === 'fr' ? 'fr-CA' : 'en-CA';
export function money(n, cur = 'CAD', lang = 'en', cents = 2) {
  const v = new Intl.NumberFormat(loc(lang), { minimumFractionDigits: cents, maximumFractionDigits: cents }).format(Math.abs(n));
  const sign = n < 0 ? '−' : '';
  return lang === 'fr' ? `${sign}${v}\u00a0$\u00a0${cur}` : `${sign}$${v} ${cur}`;
}
export const num = (n, lang = 'en') => new Intl.NumberFormat(loc(lang)).format(n);
export const pct = (n, lang = 'en', digits = 1) => {
  const v = new Intl.NumberFormat(loc(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Math.abs(n));
  return (n < 0 ? '−' : '+') + v + (lang === 'fr' ? '\u00a0%' : '%');
};
export const date = (d, lang = 'en', opts = { month: 'short', day: 'numeric', year: 'numeric' }) => new Intl.DateTimeFormat(loc(lang), opts).format(new Date(d));
export const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- payout SLA ---------- */
/** Adds n business days (Mon–Fri). Statutory holidays are NOT modelled. */
export function addBusinessDays(from, n) {
  const d = new Date(from);
  while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; }
  return d;
}
export const payoutDue = (p, days = 5) => addBusinessDays(p.eventEnd, days);
export const eventEnded = (p, now = Date.now()) => new Date(p.eventEnd).getTime() <= now;

/** Only these states can be approved. Everything else is already moving or stopped. */
export const canApprovePayout = p => ['pending', 'ready', 'sla'].includes(p.status);
export const canHoldPayout = canApprovePayout;
export function payoutChecks(p, now = Date.now()) {
  return [
    { key: 'pcEnded', ok: eventEnded(p, now) },
    { key: 'pcDest', ok: !!p.destVerified },
    { key: 'pcDispute', ok: !p.disputes }
  ];
}

/* ---------- events ---------- */
const LIVE = new Set(['auto', 'needs_fr', 'published']);
export const isLive = e => LIVE.has(e.status);
export const isWaiting = e => e.status === 'pending' || e.status === 'flagged';
export const shownStatus = e => e.featured && isLive(e) ? 'featured' : e.status;
/** How the headline counts move when one event goes from a to b. */
export const kpiDelta = (a, b) => ({ active: isLive(b) - isLive(a), waiting: isWaiting(b) - isWaiting(a) });

export const BILINGUAL_FIELDS = ['title', 'desc', 'venue', 'refund'];
export function bilingualCheck(e) {
  const rows = BILINGUAL_FIELDS.map(f => ({ field: f, en: !!e.copy?.[f]?.en?.trim(), fr: !!e.copy?.[f]?.fr?.trim() }));
  const have = rows.reduce((n, r) => n + r.en + r.fr, 0);
  return { rows, pct: Math.round(100 * have / (rows.length * 2)), ok: have === rows.length * 2 };
}

const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const US = new Set(['Houston', 'Atlanta', 'New York', 'Washington DC', 'Dallas']);
export function pricingCheck(e, all) {
  const peers = all.filter(x => x.category === e.category && x.id !== e.id && x.currency === e.currency).flatMap(x => x.tiers.filter(t => t.price > 0).map(t => t.price));
  const mid = peers.length ? median(peers) : null;
  const adv = e.tiers.filter(t => !t.door).map(t => t.price), door = e.tiers.filter(t => t.door).map(t => t.price);
  const seats = e.tiers.reduce((n, t) => n + t.qty, 0);
  const checks = [
    { key: 'prCurrency', ok: (e.currency === 'USD') === US.has(e.city) },
    { key: 'prPositive', ok: e.tiers.length > 0 && e.tiers.every(t => t.price > 0 || t.free) },
    { key: 'prRange', ok: mid == null || e.tiers.every(t => t.free || (t.price >= mid / 4 && t.price <= mid * 4)), mid },
    { key: 'prDoor', ok: !door.length || !adv.length || Math.min(...door) >= Math.min(...adv) },
    { key: 'prCapacity', ok: seats <= e.capacity, seats }
  ];
  return { checks, ok: checks.every(c => c.ok) };
}

/* ---------- search ---------- */
export function rank(items, q) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return items.map(it => {
    const label = fold(it.label), hay = label + ' ' + fold(it.hint || '') + ' ' + fold(it.keys || '');
    if (!words.every(w => hay.includes(w))) return null;
    return { it, s: (label.startsWith(words[0]) ? 0 : label.includes(words[0]) ? 1 : 2) };
  }).filter(Boolean).sort((a, b) => a.s - b.s).map(x => x.it);
}
