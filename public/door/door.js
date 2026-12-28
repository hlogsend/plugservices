/* PlugServices Door — the app.
   Order of events for one scan:
     1. the ticket is looked up in the list held on this phone (instant);
     2. a check-in is written to the queue on this phone BEFORE anything is sent;
     3. the server is asked. If it answers within ANSWER_MS its answer is shown,
        otherwise the phone's own verdict is shown and the server's follows;
     4. if the server later disagrees, the screen says so, loudly.
   The server (atomic check-in, one winner per ticket) always has the last word. */
import * as core from './core.js';
import { liveApi } from './api.js';
import { makeStore } from './store.js';
import { Scanner } from './scanner.js';
import { unlock, play, soundReady } from './feedback.js';
import { T } from './i18n.js';

const ANSWER_MS = 500, SHEET_MS = 2500, PARTY_MS = 7000, REFRESH_MS = 60000, PING_MS = 15000, KEEP_MS = 72 * 3600000;
const DEMO = new URLSearchParams(location.search).get('demo') === '1' || document.documentElement.hasAttribute('data-demo');
const $ = (id) => document.getElementById(id);

let api = liveApi, demo = null;
let store = makeStore();
const S = {
  lang: 'en', tab: 'scan', me: null, events: [], people: [], index: new Map(), owners: {}, eventId: 0,
  queue: [], log: [], arrived: {}, problems: [], snapAt: 0, online: navigator.onLine !== false, authLost: false,
  staff: '', gate: '1', dress: {}, sound: true, filter: 'all', limit: 60, ready: false,
};
const t = (k, ...a) => { const v = T[S.lang][k]; return typeof v === 'function' ? v(...a) : v; };

/* ------------------------------------------------------------ small DOM kit */
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'on') for (const [n, f] of Object.entries(v)) e.addEventListener(n, f);
    else if (k === 'class') e.className = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter((x) => x != null && x !== false));
  return e;
}
function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + name); s.append(u);
  return s;
}
const loc = () => (S.lang === 'fr' ? 'fr-CA' : 'en-CA');
const clock = (ms, sec) => new Date(ms).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit', ...(sec ? { second: '2-digit' } : {}) }).replace(/\b([ap])\.m\./i, (m, c) => c.toUpperCase() + 'M');
const stamp = (ms) => (new Date(ms).toDateString() === new Date().toDateString() ? '' : new Date(ms).toLocaleDateString(loc(), { month: 'short', day: 'numeric' }) + ', ') + clock(ms, true);
const num = (n) => n.toLocaleString(loc());
const eventOf = (id) => S.events.find((e) => e.id === id);
const staffName = () => S.staff || (S.me && S.me.name) || t('staffWord');

/* ------------------------------------------------------------------ storage */
const saveState = () => store.set('state', {
  queue: S.queue.map(({ busy, ...q }) => q), log: S.log.slice(0, 1500), arrived: S.arrived, problems: S.problems,
  eventId: S.eventId, staff: S.staff, gate: S.gate, dress: S.dress, sound: S.sound, owner: S.me && S.me.email,
});
const saveSnap = () => store.set('snap', { at: S.snapAt, me: S.me, events: S.events, owners: S.owners, people: S.people.map(({ _hay, ...a }) => a) });

async function restore() {
  const st = await store.get('state'), snap = await store.get('snap');
  if (st) for (const k of ['queue', 'log', 'arrived', 'problems', 'eventId', 'staff', 'gate', 'dress', 'sound']) if (st[k] !== undefined) S[k] = st[k];
  /* A guest list is personal data: it does not stay on a phone for weeks. */
  if (snap && (Date.now() - snap.at < KEEP_MS || S.queue.length)) {
    Object.assign(S, { me: snap.me, events: snap.events, owners: snap.owners || {}, people: snap.people, snapAt: snap.at });
    /* The list is written on refresh, the log on every scan: replay what came after. */
    const byId = new Map(S.people.map((a) => [a.id, a]));
    for (const e of [...S.log].reverse()) {
      const a = byId.get(e.id);
      if (!a || e.at <= snap.at) continue;
      if (e.op === 'in') Object.assign(a, { in: true, at: e.at, by: e.by, touched: e.at });
      if (e.op === 'undo') Object.assign(a, { in: false, at: 0, by: '', touched: e.at });
    }
    S.index = core.buildIndex(S.people);
    return true;
  }
  return false;
}

/* ------------------------------------------------------------ talking to it */
function setNet(online, authLost = false) {
  const was = S.online;
  S.online = online; S.authLost = authLost;
  drawStatus();
  if (online && !authLost && !was) { flush(); refresh(); }
}

let refreshing = null;
function refresh() {
  if (refreshing) return refreshing;
  const at = Date.now();
  refreshing = loadAll().then(async ({ events, people }) => {
    S.events = events;
    S.people = core.mergeServer(people, S.people, S.queue, at);
    S.index = core.buildIndex(S.people);
    S.snapAt = at;
    if (!eventOf(S.eventId)) S.eventId = core.pickEvent(S.events);
    setNet(true);
    drawAll(); await saveSnap();
    return true;
  }).catch((e) => {
    if (e.kind === 'auth') setNet(true, true); else if (e.kind === 'net') setNet(false); else if (!e.kind) throw e;
    return false;
  }).finally(() => { refreshing = null; });
  return refreshing;
}

/* One account can be an organizer, on several organizers' door teams, or an
   administrator. Each check-in must be sent as the right one (act_as). */
async function loadAll() {
  const events = new Map(), people = new Map();
  const take = (d, act) => {
    for (const e of d.events || []) events.set(Number(e.id), { id: Number(e.id), title: String(e.title || ''), date: String(e.date || ''), dress: String(e.dress_code || ''), act });
    for (const a of d.attendees || []) people.set(Number(a.id), core.slimAttendee(a, act));
  };
  const teams = (S.me && S.me.team_of) || [];
  let own = null;
  try { own = await api.load(0); take(own, 0); } catch (e) { if (!teams.length || e.kind === 'net') throw e; }
  for (const m of teams) {
    if (own && own.acting_for && own.acting_for.owner_id === m.owner_id) continue;
    take(await api.load(m.owner_id), m.owner_id);
  }
  if (own && own.admin_home) {
    /* The administrator's own reply carries no guests; open the event's organizer. */
    if (!Object.keys(S.owners).length) {
      for (const o of (await api.organizers()).organizers || []) for (const id of o.event_ids || []) S.owners[id] = o.id;
    }
    const id = eventOf(S.eventId) ? S.eventId : core.pickEvent([...events.values()]);
    if (S.owners[id]) take(await api.load(S.owners[id]), S.owners[id]);
    else if (id) toast(t('noAccount'));
  }
  return { events: [...events.values()], people: [...people.values()] };
}

/* If our check-in did not count, an undo waiting behind it would cancel
   somebody else's admission: it must never be sent. */
function dropUndo(q) { if (q.op === 'in') S.queue = S.queue.filter((x) => x.id !== q.id || x.op !== 'undo'); }

/* Sends one queued action. Returns what the server decided. */
async function send(q) {
  q.busy = true; q.attempts = [...(q.attempts || []), Date.now()].slice(-20);
  await saveState();
  const done = async () => { S.queue = S.queue.filter((x) => x !== q); await saveState(); drawStatus(); };
  try {
    const r = await api.checkin({ id: q.id, act: q.act, undo: q.op === 'undo', at: q.at });
    setNet(true);
    const ours = r.ok || (r.already_checked_in && core.isOurOwnRetry(q, r.checked_at));
    if (!ours) dropUndo(q);
    await done();
    if (ours) return { ok: true };
    return { dup: true, at: core.toMs(r.checked_at), by: String(r.checked_by || '') };
  } catch (e) {
    q.busy = false;
    if (e.kind === 'refused') { dropUndo(q); await done(); return { refused: true, code: e.code, message: e.message }; }
    if (e.kind === 'auth') setNet(true, true); else if (e.kind === 'net') setNet(false); else if (!e.kind) throw e;
    drawStatus();
    return { waiting: true };
  }
}

let flushing = null;
function flush() {
  if (flushing) return flushing;
  flushing = (async () => {
    while (!S.authLost) {
      const batch = core.sendable(S.queue).slice(0, 3);
      if (!batch.length) break;
      const out = await Promise.all(batch.map(async (q) => { const r = await send(q); settleLate(q, r); return r; }));
      if (out.some((r) => r.waiting)) break;
    }
  })().finally(() => { flushing = null; drawAll(); });
  return flushing;
}

/* The server disagreed about a check-in this phone already let through. */
function settleLate(q, r) {
  if (q.op !== 'in' || (!r.dup && !r.refused)) return;
  const a = S.index.get('ID:' + q.id);
  delete S.arrived[q.id];
  if (a) Object.assign(a, r.dup ? { in: true, at: r.at, by: r.by } : { in: false, at: 0, by: '' });
  S.problems.unshift({ id: q.id, name: q.name, at: q.at, kind: r.dup ? 'dup' : 'ref' });
  addLog('rej', a || { id: q.id, name: q.name, event_id: q.event_id });
  saveState();
}

/* ------------------------------------------------------------- the decision */
const later = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
let seen = { raw: '', at: 0 }, cool = 0, turn = 0;

/* A code stays "the same scan" for as long as it is held in view. */
function onCamera(raw) {
  const now = Date.now();
  if (raw === seen.raw && now - seen.at < 3000) { seen.at = now; return; }
  if (now < cool || S.tab !== 'scan' || !S.ready || $('picker').open) return;
  seen = { raw, at: now }; cool = now + 700;
  handle(raw);
}

async function handle(raw) {
  const mine = ++turn;
  const code = core.parseCode(raw);
  if (!code) return verdict({ kind: 'bad', title: t('invalid'), why: t('e01'), code: 'E01' });
  let a = core.findTicket(S.index, code);
  if (!a && S.online && !S.authLost) {
    verdict({ kind: 'wait', title: t('looking') });
    await refresh();
    if (mine !== turn) return;
    a = core.findTicket(S.index, code);
  }
  if (!a) return verdict({ kind: 'bad', title: t('invalid'), why: S.online ? t('e02') : t('e02off'), code: S.online ? 'E02' : 'E02-OFFLINE', ref: code });
  if (a.event_id !== S.eventId) {
    const e = eventOf(a.event_id);
    addLog('rej', a, S.eventId);
    return verdict({ kind: 'bad', title: t('wrongEvent'), a, why: t('e03') + ' ' + (e ? e.title : '#' + a.event_id), code: 'E03' });
  }
  return admit(a, mine);
}

const tierName = (n) => (!n ? t('ticket') : /ticket|billet|pass/i.test(n) ? n : S.lang === 'fr' ? `Billet ${n}` : `${n} Ticket`);
function already(a) { return { kind: 'warn', title: t('already'), a }; }
const REFUSED = { ticket_void: ['e04', 'E04'], pending_approval: ['e05', 'E05'], not_yours: ['e06', 'E06'] };
function refused(a, r) { const [k, c] = REFUSED[r.code] || ['e07', 'E07']; return { kind: 'bad', title: t('invalid'), a, why: t(k), code: c }; }

async function admit(a, mine = ++turn) {
  const wasIn = a.in;
  if (wasIn) {
    const byUs = S.log.find((e) => e.id === a.id && (e.op === 'in' || e.op === 'undo'));
    if (!S.online || S.authLost || (byUs && byUs.op === 'in' && Date.now() - byUs.at < 12 * 3600000)) return verdict(already(a));
    /* "In" on the server's list can also mean a multi-date pass used on another
       day. Only the server knows, so ask before turning anyone away. */
    verdict({ kind: 'wait', title: t('checking'), a });
  }
  const now = Date.now();
  const q = { id: a.id, op: 'in', at: now, act: a.act, event_id: a.event_id, name: a.name, attempts: [] };
  const before = { in: a.in, at: a.at, by: a.by };
  if (!wasIn) mark(a, now);
  S.queue.push(q);
  drawHeads();
  const reply = S.online && !S.authLost ? send(q) : saveState().then(() => ({ waiting: true }));

  const settle = (r, late) => {
    if (late && r.ok && !a.in) { flush(); return; } /* undone meanwhile: send the undo now */
    if (r.ok) {
      if (wasIn) mark(a, now);
      if (!late) verdict(valid(a)); else if (mine === turn) sheetNote('');
    } else if (r.dup || r.refused) {
      if (!wasIn) { S.log = S.log.filter((e) => !(e.id === a.id && e.at === now && e.op === 'in')); delete S.arrived[a.id]; }
      Object.assign(a, r.dup ? { in: true, at: r.at || before.at, by: r.by || before.by } : { in: false, at: 0, by: '' }, { touched: Date.now() });
      addLog('rej', a);
      verdict({ ...(r.dup ? already(a) : refused(a, r)), stop: late && r.dup });
    } else if (wasIn) { /* no answer: the list on this phone decides, nothing is queued */
      S.queue = S.queue.filter((x) => x !== q); verdict(already(a));
    } else if (!late) verdict({ ...valid(a), note: t('savedOffline') });
    else if (mine === turn) sheetNote(t('savedOffline'));
    saveState(); drawAll();
  };
  const first = await Promise.race([reply, later(wasIn ? 4000 : ANSWER_MS, null)]);
  if (first) return settle(first, false);
  if (wasIn) verdict(already(a)); else verdict({ ...valid(a), note: t('confirming') });
  reply.then((r) => { if (wasIn && r.dup) return; settle(r, !wasIn); if (S.queue.length) flush(); });
}

function mark(a, at) {
  Object.assign(a, { in: true, at, by: staffName(), touched: at });
  if (a.seats > 1) S.arrived[a.id] = 1;
  addLog('in', a, a.event_id, at);
}
function valid(a) { return { kind: 'ok', title: t('valid'), a }; }

function plusOne(a) {
  const n = S.arrived[a.id];
  if (!n || n >= a.seats) return;
  S.arrived[a.id] = n + 1;
  addLog('plus', a);
  saveState(); drawAll();
  verdict({ ...valid(a), title: t('partial') });
}

async function undo(a) {
  turn++;
  Object.assign(a, { in: false, at: 0, by: '', touched: Date.now() });
  delete S.arrived[a.id];
  addLog('undo', a);
  const r = core.queueUndo(S.queue, a.id);
  S.queue = r.queue;
  hideSheet(); drawAll();
  seen = { raw: '', at: 0 }; cool = Date.now() + 1500;
  if (r.cancelled) { await saveState(); return toast(t('undone')); }
  S.queue.push({ id: a.id, op: 'undo', at: Date.now(), act: a.act, event_id: a.event_id, name: a.name, attempts: [] });
  await saveState();
  await flush();
  toast(S.queue.some((x) => x.id === a.id) ? t('undoFail') : t('undone'));
}

function addLog(op, a, eventId = a.event_id, at = Date.now()) {
  S.log.unshift({ op, id: a.id, name: a.name, type: a.type || '', event_id: eventId, at, by: staffName(), gate: S.gate });
}

/* --------------------------------------------------------------- the verdict */
let sheetTimer = 0;
function verdict(v) {
  const box = $('sheet'), a = v.a;
  clearTimeout(sheetTimer);
  if (v.kind !== 'wait') {
    play(v.kind, S.sound);
    const f = $('flash');
    $('flashIcon').setAttribute('href', '#i-' + v.kind);
    f.className = 'flash'; void f.offsetWidth; f.className = 'flash go ' + v.kind;
  }
  $('finder').dataset.state = v.kind;
  box.className = 'sheet ' + v.kind; box.hidden = false; box.replaceChildren();
  box.append(h('div', { class: 'v-head' }, h('span', { class: 'seal' }, icon(v.kind)), h('h2', {}, v.title)));
  if (v.stop) box.append(h('p', { class: 'v-stop' }, t('stop')));
  if (a) {
    box.append(h('p', { class: 'v-name' }, a.name || '#' + a.code));
    const tier = [tierName(a.type), a.table && 'Table ' + a.table, a.seats > 1 && !a.table && t('seats', a.seats)].filter(Boolean).join(' • ');
    box.append(h('p', { class: 'v-tags' }, h('span', { class: 'tier' }, tier), h('span', { class: 'tid' }, '#PLG-' + a.code)));
  } else if (v.ref) box.append(h('p', { class: 'v-tags' }, h('span', { class: 'tid' }, '#' + v.ref)));
  if (v.why) box.append(h('p', { class: 'v-why' }, v.why));
  if (v.code) box.append(h('p', { class: 'v-code' }, t('code') + ' ' + v.code));
  if (v.kind === 'warn' && a) {
    box.append(h('p', { class: 'v-when' }, a.at ? stamp(a.at) : t('timeUnknown')), h('p', { class: 'v-by' }, a.by ? t('scannedBy') + ' ' + a.by : t('scannedAt') + ' ' + t('byUnknown')));
  }
  const dress = S.dress[S.eventId] || (eventOf(S.eventId) || {}).dress;
  if (v.kind === 'ok' && dress) box.append(h('p', {}, h('span', { class: 'dress' }, t('dress') + ': ' + dress)));
  const party = a && S.arrived[a.id] && a.seats > 1 ? S.arrived[a.id] : 0;
  const room = party && party < a.seats;
  if (a && (v.kind === 'ok' || (v.kind === 'warn' && room))) {
    box.append(h('div', { class: 'v-acts' },
      party ? h('button', { type: 'button', class: 'btn gold', id: 'plusBtn', disabled: !room, on: { click: (e) => { e.stopPropagation(); plusOne(a); } } },
        icon('enter'), room ? t('plusOne') : '', h('small', {}, t('partyOf', party, a.seats))) : null,
      h('button', { type: 'button', class: 'btn line', id: 'undoBtn', on: { click: (e) => { e.stopPropagation(); undo(a); } } }, t('undo'))));
  }
  if (v.kind === 'ok') box.append(h('p', { class: 'v-foot' }, [t('scannedBy') + ' ' + staffName(), S.gate && t('gateWord') + ' ' + S.gate, clock(Date.now())].filter(Boolean).join(' • ')));
  box.append(h('p', { class: 'v-note', id: 'vNote' }, v.note || ''));
  if (v.kind !== 'wait') sheetTimer = setTimeout(hideSheet, room ? PARTY_MS : v.stop ? PARTY_MS : SHEET_MS);
  drawHeads();
}
function sheetNote(s) { const n = $('vNote'); if (n) n.textContent = s; }
function hideSheet() {
  clearTimeout(sheetTimer);
  const b = $('sheet'); b.hidden = true; $('finder').dataset.state = ''; $('flash').className = 'flash';
}

/* ---------------------------------------------------------------- drawing */
function drawStatus() {
  const n = S.queue.length, el = $('status');
  el.className = 'status ' + (S.online && !S.authLost ? 'on' : 'off');
  $('statusText').textContent = S.authLost ? t('authQ', n) : !S.online ? (n ? t('offlineQ', n) : t('offline')) : n ? t('syncing', n) : t('online');
}
function drawHeads() {
  const c = core.counts(S.people, S.eventId, S.arrived);
  $('headText').replaceChildren(h('b', {}, `${num(c.inside)} / ${num(c.total)}`), ' ' + t('checkedIn') + ' ', h('span', {}, `(${c.pct}%)`));
  $('bar').firstElementChild.style.transform = `scaleX(${c.total ? c.inside / c.total : 0})`;
  $('bar').setAttribute('aria-valuenow', c.pct);
  $('bar').setAttribute('aria-label', t('checkedIn'));
  $('tierChips').replaceChildren(...c.tiers.map((x) => h('span', { class: x.inside >= x.total ? 'full' : '' }, `${x.name || t('ticket')}: ${num(x.inside)}/${num(x.total)}`)));
  const last = S.log.find((e) => e.op === 'in' && e.event_id === S.eventId);
  $('lastLine').textContent = last ? `${t('lastScan')}: ${last.name} • ${clock(last.at)}` : t('ready');
  return c;
}
function drawAll() {
  const e = eventOf(S.eventId);
  $('eventName').textContent = e ? e.title : t('noEvent');
  drawStatus(); drawHeads();
  if (S.tab === 'guests') drawGuests();
  if (S.tab === 'stats') drawStats();
}
function drawWords() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = t(n.dataset.t); });
  document.querySelectorAll('[data-aria]').forEach((n) => { n.setAttribute('aria-label', t(n.dataset.aria)); });
  document.querySelectorAll('#langBtn [data-l]').forEach((n) => n.classList.toggle('sel', n.dataset.l === S.lang));
  $('q').placeholder = t('search'); $('q').setAttribute('aria-label', t('search'));
  $('hint').textContent = t('hold');
  $('filters').replaceChildren(...[['all', 'all'], ['out', 'outF'], ['in', 'inF']].map(([k, w]) =>
    h('button', { type: 'button', 'aria-pressed': String(S.filter === k), on: { click: () => { S.filter = k; S.limit = 60; drawWords(); } } }, t(w))));
  drawTrain(); drawAll();
}

let armed = 0;
function drawGuests() {
  const found = core.searchGuests(S.people, S.eventId, $('q').value, S.filter);
  const rows = found.slice(0, S.limit).map((a) => {
    const part = S.arrived[a.id] && S.arrived[a.id] < a.seats;
    const btn = a.in
      ? h('button', { type: 'button', class: 'tog in' + (armed === a.id ? ' arm' : ''), 'aria-pressed': 'true', 'aria-label': `${a.name}: ${armed === a.id ? t('confirmUndo') : t('inside')}`, on: { click: () => {
        if (armed === a.id) { armed = 0; undo(a); return; }
        armed = a.id; drawGuests(); setTimeout(() => { if (armed === a.id) { armed = 0; if (S.tab === 'guests') drawGuests(); } }, 3000);
      } } }, armed === a.id ? t('confirmUndo') : h('span', {}, icon('ok'), a.at ? clock(a.at) : t('inside')))
      : h('button', { type: 'button', class: 'tog', 'aria-pressed': 'false', 'aria-label': `${t('checkIn')}: ${a.name}`, on: { click: () => admit(a) } }, t('checkIn'));
    return h('li', { 'data-id': a.id }, h('div', { class: 'who' }, h('b', {}, a.name || '—'),
      h('span', {}, h('em', {}, [a.type, a.table && 'Table ' + a.table, a.seats > 1 && t('seats', a.seats)].filter(Boolean).join(' • ')), ' #PLG-' + a.code), h('span', { class: 'mail' }, a.email)),
    h('div', { class: 'acts' }, part ? h('button', { type: 'button', class: 'tog plus', 'aria-label': `${t('plusOne')}: ${a.name}`, on: { click: () => plusOne(a) } }, '+1') : null, btn));
  });
  $('guests').replaceChildren(...(rows.length ? rows : [h('li', { class: 'none' }, $('q').value ? t('none') : t('noneYet'))]));
  const left = found.length - rows.length;
  $('more').hidden = left <= 0; $('more').textContent = t('more', Math.min(left, 100));
}

let pickedHour = -1;
function drawStats() {
  const box = $('v-stats'), keep = document.activeElement && document.activeElement.id, top = box.scrollTop;
  if (keep && box.contains(document.activeElement) && /INPUT/.test(document.activeElement.tagName)) return;
  const c = core.counts(S.people, S.eventId, S.arrived);
  const inside = S.people.filter((a) => a.event_id === S.eventId && a.in);
  /* The live server does not send check-in times. Say so instead of drawing a
     whole-event curve out of one phone's scans. */
  const all = inside.length > 0 && inside.filter((a) => a.at).length >= inside.length * 0.95;
  const times = (all ? inside : S.log.filter((e) => e.op === 'in' && e.event_id === S.eventId)).map((a) => ({ at: a.at, n: all ? S.arrived[a.id] || a.seats : 1 }));
  const hours = core.arrivals(times), max = Math.max(1, ...hours.map((x) => x.n));
  const peak = hours.reduce((m, x, i) => (x.n > hours[m].n ? i : m), 0);
  if (pickedHour >= hours.length) pickedHour = -1;
  const shown = pickedHour < 0 ? peak : pickedHour;
  const hr = (ms) => new Date(ms).toLocaleTimeString(loc(), { hour: 'numeric' }).replace(/\s?([ap])\.m\./i, (m, x) => ' ' + x.toUpperCase() + 'M');
  const recent = times.filter((x) => x.at > Date.now() - 15 * 60000).reduce((s, x) => s + x.n, 0);
  const tile = (n, w) => h('div', {}, h('b', {}, num(n)), h('span', {}, w));

  const serverLog = all ? inside.map((a) => ({ op: 'in', id: a.id, name: a.name, type: a.type, at: a.at, by: a.by || '—' })) : [];
  const local = S.log.filter((e) => e.event_id === S.eventId);
  const has = new Set(local.filter((e) => e.op === 'in').map((e) => e.id));
  const log = [...local, ...serverLog.filter((e) => !has.has(e.id))].sort((a, b) => b.at - a.at).slice(0, 40);
  const verb = { in: 'aIn', plus: 'aPlus', undo: 'aUndo', rej: 'aRej' };

  const field = (id, label, value, set, ph) => h('label', { class: 'field' }, h('span', {}, label),
    h('input', { id, value, placeholder: ph, autocomplete: 'off', maxlength: 40, on: { change: (e) => { set(e.target.value.trim()); saveState(); }, blur: () => setTimeout(drawAll) } }));

  const n = S.queue.length;
  box.replaceChildren(...[
    h('div', { class: 'tiles' }, tile(c.inside, t('insideNow')), tile(c.total - c.inside, t('stillOut')), tile(recent, t('rate'))),
    h('section', { class: 'card' },
      h('div', { class: 'card-h' }, h('h2', {}, t('arrivals')), h('p', { class: 'read' }, h('b', {}, num(hours[shown].n)), ` ${t('people')}, ${hr(hours[shown].t)}`)),
      h('div', { class: 'plot', role: 'group', 'aria-label': t('arrivals') }, hours.map((x, i) => h('button', {
        type: 'button', class: i === shown ? 'sel' : '', 'aria-label': `${hr(x.t)}: ${x.n} ${t('people')}`,
        on: { click: () => { pickedHour = i; drawStats(); }, pointerenter: (e) => { if (e.pointerType === 'mouse' && pickedHour !== i) { pickedHour = i; drawStats(); } } },
      }, h('span', { class: 'col' }, h('i', { style: `height:${x.n ? Math.max(3, (x.n / max) * 100) : 0}%` })), h('span', { class: 'hr' }, hours.length > 8 && i % 2 ? '' : hr(x.t).replace(/\s?[AP]M$/, (m) => m.trim().toLowerCase()))))),
      h('p', { class: 'fine' }, all ? t('allGates') : t('thisPhone'))),
    h('section', { class: 'card' },
      h('div', { class: 'card-h' }, h('h2', {}, t('sync')), h('p', { class: 'read ' + (n ? 'amber' : 'green') }, n ? t('queued', n) : t('queueEmpty'))),
      h('button', { type: 'button', class: 'btn gold', id: 'forceBtn', on: { click: force } }, icon('sync'), t('force')),
      h('p', { class: 'fine' }, S.snapAt ? `${t('lastSync')} ${stamp(S.snapAt)}` : ''),
      !store.ok() && h('p', { class: 'fine amber' }, t('noStore'))),
    S.problems.length ? h('section', { class: 'card alert' },
      h('div', { class: 'card-h' }, h('h2', {}, t('problems')), h('button', { type: 'button', class: 'btn line small', on: { click: () => { S.problems = []; saveState(); drawStats(); } } }, t('dismiss'))),
      h('ul', { class: 'log' }, S.problems.slice(0, 30).map((p) => h('li', {}, h('time', {}, clock(p.at)), h('p', {}, h('b', {}, p.name), ' ' + t(p.kind === 'dup' ? 'pDup' : 'pRef')))))) : null,
    h('section', { class: 'card' }, h('h2', {}, t('log')),
      log.length ? h('ul', { class: 'log' }, log.map((e) => h('li', { class: e.op }, h('time', {}, clock(e.at)), h('p', {}, h('b', {}, e.by), ` ${t(verb[e.op])} `, h('b', {}, e.name), e.type && h('span', {}, ' ' + e.type))))) : h('p', { class: 'fine' }, t('logEmpty'))),
    h('section', { class: 'card' }, h('h2', {}, t('settings')),
      field('setStaff', t('staff'), S.staff || (S.me && S.me.name) || '', (v) => { S.staff = v; }),
      field('setGate', t('gate'), S.gate, (v) => { S.gate = v; }),
      field('setDress', t('dressLabel'), S.dress[S.eventId] || (eventOf(S.eventId) || {}).dress || '', (v) => { S.dress[S.eventId] = v; }, t('dressPh')),
      h('div', { class: 'field row' }, h('span', { id: 'sndL' }, t('sound')), h('button', { type: 'button', class: 'btn line small', role: 'switch', 'aria-checked': String(S.sound), 'aria-labelledby': 'sndL', on: { click: () => { S.sound = !S.sound; saveState(); drawStats(); if (S.sound) play('ok'); } } }, S.sound ? t('on') : t('off'))),
      !matchMedia('(display-mode: standalone)').matches && h('p', { class: 'fine' }, t('install')),
      demo ? null : h('button', { type: 'button', class: 'btn line', id: 'outBtn', on: { click: signOut } }, t('signOut'))),
  ].filter(Boolean));
  box.scrollTop = top;
}

async function force() {
  const b = $('forceBtn'); b.disabled = true; b.lastChild.textContent = t('forcing');
  if (S.authLost) { S.authLost = false; }
  await flush();
  const ok = await refresh();
  if (S.authLost) return showLogin();
  drawAll(); toast(ok && !S.queue.length ? t('syncOk') : t('syncNo'));
}

let outArmed = false;
async function signOut() {
  if (!outArmed) { outArmed = true; $('outBtn').textContent = t('signOutSure', S.queue.length); setTimeout(() => { outArmed = false; if (S.tab === 'stats') drawStats(); }, 4000); return; }
  try { await api.logout(); } catch { /* the phone is erased either way */ }
  await store.clear();
  location.reload();
}

let toastTimer = 0;
function toast(s) { const e = $('toast'); e.textContent = s; e.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { e.hidden = true; }, 3500); }

/* ----------------------------------------------------- tabs, camera, picker */
const scanner = new Scanner($('video'), onCamera);
let torchOn = false;
async function camera(on) {
  torchOn = false; $('torchBtn').setAttribute('aria-pressed', 'false');
  if (demo) return;
  if (!on) return scanner.stop();
  $('camErr').hidden = true;
  try { await scanner.start(); $('torchBtn').classList.toggle('dim', !scanner.hasTorch()); } catch { scanner.stop(); $('camErr').hidden = false; }
}
function go(tab) {
  S.tab = tab; $('app').dataset.tab = tab; hideSheet();
  for (const v of ['scan', 'guests', 'stats']) $('v-' + v).hidden = v !== tab;
  document.querySelectorAll('.tabs button').forEach((b) => { if (b.dataset.go === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (S.ready) camera(tab === 'scan');
  drawAll();
}
let wake = null;
async function stayAwake() { try { if (!document.hidden && navigator.wakeLock) wake = await navigator.wakeLock.request('screen'); } catch { wake = null; } }

function pickEvent() {
  const d = $('picker'), today = new Date().toLocaleDateString('en-CA');
  const list = [...S.events].sort((a, b) => { const p = (e) => (e.date.slice(0, 10) >= today ? 0 : 1); return p(a) - p(b) || (p(a) ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)); });
  d.replaceChildren(h('h2', {}, t('chooseEvent')),
    list.length ? h('ul', {}, list.map((e) => { const c = core.counts(S.people, e.id, S.arrived); return h('li', {}, h('button', { type: 'button', 'aria-current': e.id === S.eventId ? 'true' : null, on: { click: () => choose(e.id) } }, h('b', {}, e.title), h('span', {}, [e.date.slice(0, 10), c.total && `${num(c.inside)} / ${num(c.total)}`].filter(Boolean).join(' • ')))); })) : h('p', { class: 'fine' }, t('noEvents')),
    h('button', { type: 'button', class: 'btn line', on: { click: () => d.close() } }, t('close')));
  d.showModal();
}
async function choose(id) {
  $('picker').close(); S.eventId = id; S.limit = 60; pickedHour = -1; turn++;
  await saveState(); drawAll();
  if (!S.people.some((a) => a.event_id === id)) { toast(t('loading')); await refresh(); }
}

/* --------------------------------------------------------- sign-in and start */
function gate(...kids) { const g = $('gate'); g.hidden = false; g.replaceChildren(h('img', { src: 'icons/icon-192.png', alt: 'PlugServices', width: 72, height: 72 }), ...kids); }
function showLogin(msg = '') {
  camera(false); S.ready = false;
  const err = h('p', { class: 'err', role: 'alert' }, msg);
  const btn = h('button', { type: 'submit', class: 'btn gold' }, t('signInBtn'));
  const form = h('form', { on: { submit: async (e) => {
    e.preventDefault(); err.textContent = ''; btn.disabled = true; btn.textContent = t('signingIn');
    const f = new FormData(form);
    try {
      const m = await api.login(f.get('u'), f.get('p'));
      if (m.logged_in && (m.organizer || (m.team_of || []).length)) return start(m);
      err.textContent = m.logged_in ? t('notStaff') : t('badLogin');
    } catch { err.textContent = t('noNet'); }
    btn.disabled = false; btn.textContent = t('signInBtn');
  } } },
  h('label', { class: 'field' }, h('span', {}, t('email')), h('input', { name: 'u', type: 'text', inputmode: 'email', autocomplete: 'username', autocapitalize: 'off', spellcheck: 'false', required: true })),
  h('label', { class: 'field' }, h('span', {}, t('password')), h('input', { name: 'p', type: 'password', autocomplete: 'current-password', required: true })), err, btn);
  gate(h('h1', {}, t('signIn')), h('p', { class: 'fine' }, t('signInSub')), form,
    h('p', { class: 'links' }, h('a', { href: '/organizer-forgot' }, t('forgot')), h('a', { href: '?demo=1' }, t('practise'))));
}

async function start(me) {
  /* A different person signed in: never show them the previous person's guest
     list. Unsent check-ins are kept; the server decides if this login may send them. */
  const st = await store.get('state');
  if (st && st.owner && me && me.email && st.owner !== me.email) {
    const queue = S.queue;
    await store.clear(); Object.assign(S, { people: [], index: new Map(), events: [], log: [], arrived: {}, problems: [], owners: {}, eventId: 0, snapAt: 0, staff: '', queue });
  }
  if (me) S.me = me;
  S.authLost = false;
  if (!S.people.length && !S.events.length) {
    gate(h('p', { class: 'load', role: 'status' }, t('loading')));
    if (!(await refresh()) && !S.events.length) return showLogin(S.authLost ? '' : t('noNet'));
  } else refresh();
  if (!eventOf(S.eventId)) S.eventId = core.pickEvent(S.events);
  $('gate').hidden = true; S.ready = true;
  await saveState(); drawAll(); flush(); stayAwake();
  if (S.tab === 'scan') camera(true);
  setTimeout(() => { if (S.sound && !soundReady() && !demo) toast(t('tapSound')); }, 1200);
}

async function boot() {
  try { const l = localStorage.getItem('plang') || (navigator.language || '').slice(0, 2); S.lang = l === 'fr' ? 'fr' : 'en'; } catch { /* English */ }
  if (DEMO) {
    const { makeDemo } = await import('./demo.js');
    demo = makeDemo(); api = demo.api;
    const m = new Map(); store = { ok: () => true, get: async (k) => m.get(k), set: async () => true, clear: async () => m.clear() };
    $('stage').hidden = false; $('app').classList.add('demo');
    $('demoQr').append(h('img', { src: 'demo-qr.svg', alt: '' }));
  }
  drawWords(); go('scan');
  gate(h('p', { class: 'load', role: 'status' }, t('loading')));
  const saved = await restore();
  if (!DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!DEMO && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  let me = null;
  /* With a list on the phone, a dead network must not hold up the door. */
  const asked = api.me().catch(() => null);
  me = await (saved ? Promise.race([asked, later(2500, null)]) : asked);
  if (me && me.logged_in) return start(me);
  if (me) return showLogin();
  if (saved) { setNet(false); return start(null); }
  showLogin(t('noNet'));
}

function drawTrain() {
  if (!demo) return;
  const b = (w, f, c = '') => h('button', { type: 'button', class: c, on: { click: f } }, t(w));
  const hit = (k) => () => { cool = 0; handle(demo.pick[k]()); };
  $('train').hidden = false;
  $('train').replaceChildren(h('p', {}, t('training')), h('div', {}, b('tValid', () => { const a = S.index.get('84920'); cool = 0; handle(a && !a.in ? '84920' : demo.pick.ga()); }), b('tDup', hit('dup')), b('tWrong', hit('wrong')), b('tBad', hit('bad')),
    b(demo.net.down ? 'tOn' : 'tOff', async () => { demo.net.down = !demo.net.down; if (demo.net.down) setNet(false); else await ping(); drawTrain(); }, 'net')));
}

/* ------------------------------------------------------------------- wiring */
async function ping() {
  if (S.authLost || (demo && demo.net.down)) return;
  try { const m = await api.me(); if (m.logged_in) setNet(true); else setNet(true, true); } catch { setNet(false); }
}
$('eventBtn').onclick = pickEvent;
$('langBtn').onclick = () => { S.lang = S.lang === 'en' ? 'fr' : 'en'; try { localStorage.setItem('plang', S.lang); } catch { /* fine */ } hideSheet(); drawWords(); if (!S.ready && !$('gate').hidden) showLogin(); };
$('torchBtn').onclick = async () => {
  if (demo) { torchOn = !torchOn; $('finder').classList.toggle('lit', torchOn); } else if (await scanner.torch(!torchOn)) torchOn = !torchOn; else return toast(t('noTorch'));
  $('torchBtn').setAttribute('aria-pressed', String(torchOn));
};
$('flipBtn').onclick = async () => { if (demo) return; try { torchOn = false; $('torchBtn').setAttribute('aria-pressed', 'false'); await scanner.flip(); $('torchBtn').classList.toggle('dim', !scanner.hasTorch()); } catch { $('camErr').hidden = false; } };
$('camRetry').onclick = () => camera(true);
$('refreshBtn').onclick = async () => { $('refreshBtn').classList.add('spin'); const ok = await refresh(); flush(); $('refreshBtn').classList.remove('spin'); toast(ok ? t('syncOk') : t('syncNo')); };
$('findBtn').onclick = () => { go('guests'); $('q').focus(); };
$('q').oninput = () => { S.limit = 60; drawGuests(); };
$('more').onclick = () => { S.limit += 100; drawGuests(); };
$('sheet').onclick = hideSheet; $('finder').addEventListener('click', (e) => { if (!e.target.closest('button')) hideSheet(); });
document.querySelectorAll('.tabs button').forEach((b) => { b.onclick = () => go(b.dataset.go); });
$('status').parentElement.addEventListener('click', (e) => { if (S.authLost) { e.stopImmediatePropagation(); showLogin(); } }, true);
$('picker').addEventListener('click', (e) => { if (e.target === $('picker')) $('picker').close(); });
addEventListener('pointerdown', unlock);
addEventListener('online', ping);
addEventListener('offline', () => setNet(false));
document.addEventListener('visibilitychange', () => {
  if (!S.ready) return;
  if (document.hidden) { camera(false); return; }
  stayAwake(); if (S.tab === 'scan') camera(true);
  ping().then(refresh);
});
setInterval(() => { if (S.ready && !document.hidden && (!S.online || S.queue.length)) ping().then(() => { if (S.online && !S.authLost) flush(); }); }, PING_MS);
setInterval(() => { if (S.ready && !document.hidden && S.online && !S.authLost && Date.now() - S.snapAt > REFRESH_MS - 1000) refresh(); }, REFRESH_MS);

boot();
