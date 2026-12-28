/* PlugServices Door — pure logic. No DOM, no network, no storage.
   Everything here is covered by tests/door/core.test.mjs. */

/* What a scanned or typed string means.
   Same three forms the organizer portal accepts (v193): the ?checkin= link,
   the old "PLUGSVC:<n>" text, and a bare ticket number.
   Anything else (a menu, a Wi-Fi code, a website) is not a ticket: null. */
export function parseCode(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return null;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) {
    try {
      const u = new URL(s);
      if (!/(^|\.)plugservices\.ca$/i.test(u.hostname)) return null;
      s = (u.searchParams.get('checkin') || '').trim();
    } catch { return null; }
  } else if (/^PLUGSVC:/i.test(s)) {
    s = s.slice(8).trim();
  }
  s = s.replace(/^#/, '').toUpperCase();
  return /^(?=.*\d)[A-Z0-9-]{3,32}$/.test(s) ? s : null;
}

/* code -> attendee. The ticket number always wins over an internal id. */
export function buildIndex(attendees) {
  const m = new Map();
  for (const a of attendees) m.set('ID:' + a.id, a);
  for (const a of attendees) if (a.code) m.set(String(a.code).toUpperCase(), a);
  return m;
}
export function findTicket(index, code) {
  return index.get(code) || index.get(code.replace(/^PLG-/, '')) || index.get('ID:' + code) || null;
}

/* Keep only what the door needs. Phone numbers and money never reach storage. */
export function slimAttendee(a, actAs) {
  return {
    id: Number(a.id), name: String(a.name || ''), email: String(a.email || ''),
    code: String(a.code || a.id), type: String(a.type || ''), table: String(a.table || ''),
    event_id: Number(a.event_id), seats: Math.max(1, Number(a.seats) || 1),
    in: !!a.checked_in, at: toMs(a.checked_at), by: String(a.checked_by || ''),
    act: actAs || 0,
  };
}
export function toMs(v) {
  if (!v) return 0;
  const n = typeof v === 'number' ? v : Date.parse(v);
  return Number.isFinite(n) ? n : 0;
}

/* Put a fresh server list over what this phone knows.
   A check-in this phone made after the request left, or has not sent yet,
   must survive a server list that was written before it. */
export function mergeServer(fresh, previous, queue, requestedAt) {
  const old = new Map(previous.map((a) => [a.id, a]));
  const pending = new Set(queue.map((q) => q.id));
  return fresh.map((a) => {
    const p = old.get(a.id);
    if (!p) return a;
    if (pending.has(a.id) || (p.touched || 0) > requestedAt) {
      return { ...a, in: p.in, at: p.at, by: p.by, touched: p.touched };
    }
    /* The server says "in" but does not say when or who: keep what we saw. */
    if (a.in && p.in) return { ...a, at: a.at || p.at, by: a.by || p.by, touched: p.touched };
    return a;
  });
}

/* People through the door, and the breakdown by ticket type.
   arrived[id] = how many of a multi-seat ticket's party are in (this phone). */
export function counts(attendees, eventId, arrived = {}) {
  const tiers = new Map();
  let inside = 0, total = 0;
  for (const a of attendees) {
    if (a.event_id !== eventId) continue;
    const n = a.in ? Math.min(a.seats, arrived[a.id] || a.seats) : 0;
    const t = tiers.get(a.type) || { name: a.type, inside: 0, total: 0 };
    t.inside += n; t.total += a.seats; tiers.set(a.type, t);
    inside += n; total += a.seats;
  }
  return { inside, total, pct: total ? Math.round((inside / total) * 100) : 0, tiers: [...tiers.values()] };
}

/* A retry after a lost reply is answered "already checked in" — by us.
   Only call it ours when the server's time is close to one of our attempts. */
export function isOurOwnRetry(item, checkedAt) {
  const at = toMs(checkedAt);
  return !!at && (item.attempts || []).slice(0, -1).some((t) => Math.abs(t - at) < 20000);
}

/* Queue rule: an undo of a check-in that never left the phone cancels it. */
export function queueUndo(queue, id) {
  const i = queue.findIndex((q) => q.id === id && q.op === 'in' && !(q.attempts || []).length);
  if (i < 0) return { queue, cancelled: false };
  return { queue: queue.filter((_, k) => k !== i), cancelled: true };
}
/* Items that may be sent now: never two for one ticket, oldest first. */
export function sendable(queue) {
  const seen = new Set();
  return queue.filter((q) => { const first = !seen.has(q.id); seen.add(q.id); return first && !q.busy; });
}

const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function searchGuests(attendees, eventId, query, filter = 'all') {
  const words = fold(query).replace(/#/g, '').split(/\s+/).filter(Boolean);
  return attendees.filter((a) => {
    if (a.event_id !== eventId) return false;
    if (filter === 'in' && !a.in) return false;
    if (filter === 'out' && a.in) return false;
    if (!words.length) return true;
    const hay = a._hay || (a._hay = fold(a.name + ' ' + a.email + ' ' + a.code + ' plg-' + a.code));
    return words.every((w) => hay.includes(w));
  });
}

/* Hourly arrivals. Returns consecutive hours, empty ones included. */
export function arrivals(times, now = Date.now(), minHours = 6) {
  const H = 3600000;
  const floor = (t) => { const d = new Date(t); d.setMinutes(0, 0, 0); return d.getTime(); };
  const valid = times.filter((e) => e.at > now - 18 * H && e.at <= now + H);
  const end = floor(now);
  let start = valid.length ? floor(Math.min(...valid.map((e) => e.at))) : end;
  start = Math.min(start, end - (minHours - 1) * H);
  const out = [];
  for (let t = start; t <= end; t += H) out.push({ t, n: 0 });
  for (const e of valid) { const b = out[Math.round((floor(e.at) - start) / H)]; if (b) b.n += e.n || 1; }
  return out;
}

/* Tonight's event first: today or last night, then the next one, then the latest past one. */
export function pickEvent(events, now = Date.now()) {
  const day = (t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const today = day(now), last = day(now - 12 * 3600000);
  const dated = events.map((e) => ({ e, d: String(e.date || '').slice(0, 10) })).sort((a, b) => a.d.localeCompare(b.d));
  const hit = dated.find((x) => x.d === last) || dated.find((x) => x.d === today) || dated.find((x) => x.d > today) || dated[dated.length - 1];
  return hit ? hit.e.id : 0;
}
