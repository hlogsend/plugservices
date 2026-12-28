import { MODE } from './config.js';
import { api, AuthError } from './api.js';
import { kpiDelta, isLive, rank, date, money } from './core.js';
import { t, setLang, getLang } from './i18n.js';
import { shell, DIALOGS, NAV, searchItems, paletteList, newsletterPreview, notices, gate } from './views.js';

const $ = s => document.querySelector(s), root = document.documentElement, app = $('#app'), dlg = $('#dlg'), toasts = $('#toasts');
const save = (k, v) => { try { localStorage.setItem('plug-admin-' + k, v); } catch {} };
const load = k => { try { return localStorage.getItem('plug-admin-' + k); } catch { return null; } };
const NL0 = { subj_en: '', subj_fr: '', intro_en: '', intro_fr: '', city: '', sponsor: '', events: [] };
const draft = () => { try { const d = JSON.parse(load('newsletter')); return d && Array.isArray(d.events) ? { ...NL0, ...d } : { ...NL0 }; } catch { return { ...NL0 }; } };

let S = null; // server state
const U = { // view state
  view: 'overview', mode: root.dataset.mode, min: root.dataset.side === 'min', menu: false, drop: null, read: new Set(), demo: MODE !== 'live',
  f: { events: 'all', city: '', tickets: 'open', role: 'all', uq: '' }, nl: draft(), open: null, busy: false, early: false, key: null
};
let pal = { items: [], sel: 0, q: '' };

/* ---------- render ---------- */
function keepFocus(scope, paint) {
  const a = document.activeElement, inside = a && scope.contains(a), key = inside && a.dataset.key, id = inside && a.id;
  const sel = inside && 'selectionStart' in a && a.type !== 'checkbox' ? [a.selectionStart, a.selectionEnd] : null;
  paint();
  const n = key ? scope.querySelector(`[data-key="${CSS.escape(key)}"]`) : id ? scope.querySelector('#' + CSS.escape(id)) : null;
  if (n) { n.focus({ preventScroll: true }); if (sel && sel[0] != null) try { n.setSelectionRange(...sel); } catch {} }
  else if (inside && scope === app) $('#main')?.focus({ preventScroll: true });
}
function render() {
  if (!S) return;
  root.lang = getLang(); document.title = `${t(U.view)} | PlugServices ${t('brand')}`;
  keepFocus(app, () => { app.innerHTML = shell(S, U); });
  if (U.open && U.open.type !== 'palette') paintDialog();
}
function paintDialog() {
  const d = DIALOGS[U.open.type](S, U, U.open.id);
  if (!d) return closeDialog();
  const reply = dlg.querySelector('#reply')?.value, top = dlg.querySelector('.dbody')?.scrollTop;
  keepFocus(dlg, () => { dlg.className = d.cls; dlg.setAttribute('aria-labelledby', 'dlg-t'); dlg.innerHTML = d.body; });
  if (reply) dlg.querySelector('#reply').value = reply;
  if (top) dlg.querySelector('.dbody').scrollTop = top;
}
let opener = null;
function openDialog(type, id) {
  if (!dlg.open) opener = document.activeElement?.dataset?.key || null;
  dlg.innerHTML = ''; U.open = { type, id }; U.early = false; U.busy = false; U.drop = null;
  U.key = type === 'payout' ? crypto.randomUUID() : null; // one key per approval attempt, so a retry cannot pay twice
  render(); if (type === 'palette') paintDialog();
  if (!U.open) return;
  if (!dlg.open) dlg.showModal();
  if (type === 'palette') { dlg.querySelector('#pq').focus(); palette(''); } else dlg.querySelector('[data-act=close]')?.focus();
}
function closeDialog() { if (dlg.open) dlg.close(); cleanDialog(); }
function cleanDialog() { if (!U.open) return; U.open = null; dlg.innerHTML = ''; if (opener) app.querySelector(`[data-key="${CSS.escape(opener)}"]`)?.focus({ preventScroll: true }); opener = null; }
// 'close' arrives late, so after Esc then a quick reopen it must not wipe the new dialog.
dlg.addEventListener('close', () => { if (!dlg.open) cleanDialog(); });
dlg.addEventListener('cancel', e => { if (U.busy) e.preventDefault(); });
dlg.addEventListener('mousedown', e => { if (e.target === dlg && !U.busy) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(); } });

function toast(text, { undo, bad } = {}) {
  const el = document.createElement('div'); el.className = 'toast' + (bad ? ' bad' : '');
  const s = document.createElement('span'); s.textContent = text; el.append(s);
  let timer; const drop = () => { clearTimeout(timer); el.remove(); if (!toasts.children.length && toasts.matches(':popover-open')) toasts.hidePopover(); };
  if (undo) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t('undo'); b.onclick = () => { drop(); undo(); }; el.append(b); }
  while (toasts.children.length > 2) toasts.firstChild.remove();
  toasts.append(el);
  if (toasts.showPopover) { if (toasts.matches(':popover-open')) toasts.hidePopover(); toasts.showPopover(); }
  const arm = () => { timer = setTimeout(drop, bad ? 9000 : 6500); }; arm();
  el.onmouseenter = el.onfocusin = () => clearTimeout(timer); el.onmouseleave = arm;
}
const log = (key, vars) => { S.log.unshift({ at: new Date().toISOString(), key, vars, by: S.user.name }); S.log.length = Math.min(S.log.length, 200); };

/* ---------- changes ---------- */
const LISTS = { event: 'events', partner: 'partners', gallery: 'galleries', ticket: 'tickets', user: 'users', payout: 'payouts' };
const pendingWrites = new Set();
/** Swaps one record for its next version and keeps the headline counts in step. */
function swap(kind, id, next) {
  const list = S[LISTS[kind]], i = list.findIndex(x => x.id === id), prev = list[i];
  if (kind === 'event') { const d = kpiDelta(prev, next); S.kpi.active += d.active; S.kpi.waiting += d.waiting; }
  if (kind === 'partner') S.kpi.partners += (next.status === 'approved') - (prev.status === 'approved');
  list[i] = next; return prev;
}
/** Optimistic write with rollback and undo. Never used to approve money. */
async function change(kind, id, action, patch, msg, vars, { undoable = true } = {}) {
  const lock = kind + id; if (pendingWrites.has(lock)) return; pendingWrites.add(lock);
  const cur = S[LISTS[kind]].find(x => x.id === id), prev = swap(kind, id, { ...cur, ...patch });
  render();
  try {
    await api.act(kind, id, action, patch);
    log(msg, vars);
    toast(t(msg, vars), undoable && { undo: async () => {
      const back = Object.fromEntries(Object.keys(patch).map(k => [k, prev[k]])), now = S[LISTS[kind]].find(x => x.id === id);
      try { await api.act(kind, id, 'undo', back); swap(kind, id, { ...now, ...back }); log('tUndone'); render(); toast(t('tUndone')); } catch (e) { fail(e); }
    } });
  } catch (e) { swap(kind, id, prev); fail(e); }
  finally { pendingWrites.delete(lock); render(); }
}
function fail(e, key = 'tFail') { if (e instanceof AuthError) { closeDialog(); S = null; app.innerHTML = gate('auth'); } else toast(t(key), { bad: true }); }

async function approvePayout(id) {
  const p = S.payouts.find(x => x.id === id); if (U.busy) return;
  U.busy = true; render();
  try {
    await api.act('payout', id, 'approve', { amount: p.amount, currency: p.currency, early: U.early }, U.key);
    swap('payout', id, { ...p, status: 'processing' });
    const v = { m: money(p.amount, p.currency, getLang()), name: p.organizer }; log('tPaid', v);
    U.busy = false; closeDialog(); render(); toast(t('tPaid', v));
  } catch (e) { U.busy = false; if (e instanceof AuthError) return fail(e); render(); toast(t('tPayFail'), { bad: true }); }
}

const ev = id => S.events.find(x => x.id === id), by = (k, id) => S[LISTS[k]].find(x => x.id === id);
const setMode = () => { U.mode = U.mode === 'dark' ? 'light' : 'dark'; root.dataset.mode = U.mode; save('mode', U.mode); };
const A = {
  skip: () => $('#main').focus(),
  menu: () => { U.menu = !U.menu; render(); if (U.menu) $('.side a')?.focus(); },
  side: () => { U.min = !U.min; if (U.min) root.dataset.side = 'min'; else delete root.dataset.side; save('side', U.min ? 'min' : ''); render(); },
  mode: () => { setMode(); render(); },
  lang: (_, v) => { setLang(v); save('lang', v); render(); },
  drop: id => { U.drop = U.drop === id ? null : id; render(); },
  'read-all': () => { notices(S).forEach(n => U.read.add(n.id)); render(); },
  palette: () => openDialog('palette'),
  open: (id, v, el) => { if (el.dataset.n) U.read.add(el.dataset.n); openDialog(v, id); },
  close: () => { if (!U.busy) closeDialog(); },
  go: (_, v) => { closeDialog(); U.drop = null; if (location.hash === '#' + v) route(); else location.hash = v; },
  'find-user': (_, v) => { U.f.uq = v; U.f.role = 'all'; A.go(_, 'users'); },
  pal: id => runPal(+id),
  filter: (id, v) => { U.f[id] = v; render(); },
  reload: () => location.reload(),
  signout: async () => { try { await api.signOut(); } catch {} S = null; app.innerHTML = gate('auth'); },
  feature: id => { const e = ev(id); change('event', id, e.featured ? 'unfeature' : 'feature', { featured: !e.featured }, e.featured ? 'tUnfeatured' : 'tFeatured', { name: e.name }); },
  'event-approve': id => { closeDialog(); change('event', id, 'approve', { status: 'published' }, 'tPublished', { name: ev(id).name }); },
  'event-unpublish': id => { closeDialog(); change('event', id, 'unpublish', { status: 'unpublished', featured: false }, 'tUnpublished', { name: ev(id).name }); },
  'payout-approve': approvePayout,
  'payout-hold': id => { const p = by('payout', id); change('payout', id, 'hold', { status: 'held', prior: p.status }, 'tHeld', { name: p.organizer }); },
  'payout-release': id => { const p = by('payout', id); change('payout', id, 'release', { status: p.prior || 'pending', prior: null }, 'tReleased', { name: p.organizer }); },
  'partner-approve': id => { if (U.open) closeDialog(); change('partner', id, 'approve', { status: 'approved' }, 'tPartner', { name: by('partner', id).name }); },
  'gallery-publish': id => change('gallery', id, 'publish', { status: 'published' }, 'tGallery', { name: by('gallery', id).event }),
  'gallery-hide': id => change('gallery', id, 'hide', { status: 'hidden' }, 'tGallery', { name: by('gallery', id).event }),
  'gallery-clear': id => { const g = by('gallery', id); change('gallery', id, 'remove-photos', { removal: 0, photos: g.photos - g.removal }, 'tGallery', { name: g.event }, { undoable: false }); },
  'ticket-resolve': id => { closeDialog(); change('ticket', id, 'resolve', { status: 'resolved' }, 'tTicket', { name: id }); },
  'ticket-reopen': id => { closeDialog(); change('ticket', id, 'reopen', { status: 'open' }, 'tTicket', { name: id }); },
  'user-verify': id => change('user', id, 'verify', { verified: true }, 'tUser', { name: by('user', id).name }),
  'user-suspend': id => change('user', id, 'suspend', { status: 'suspended' }, 'tUser', { name: by('user', id).name }),
  'user-restore': id => change('user', id, 'restore', { status: 'active' }, 'tUser', { name: by('user', id).name })
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) { if (U.drop && !e.target.closest('.panel')) { U.drop = null; render(); } return; }
  if (b.tagName === 'A') e.preventDefault();
  A[b.dataset.act]?.(b.dataset.id, b.dataset.v, b);
});
document.addEventListener('change', e => {
  const k = e.target.dataset?.ch, id = e.target.dataset?.id;
  if (k === 'city') { U.f.city = e.target.value; render(); }
  if (k === 'early') { U.early = e.target.checked; render(); }
  if (k === 'setting') {
    const on = e.target.checked; S.settings[id] = on; render();
    api.act('settings', id, 'set', { value: on }).then(() => { log('tSaved'); toast(t('tSaved')); }, x => { S.settings[id] = !on; render(); fail(x); });
  }
});
document.addEventListener('input', e => {
  const { in: k, id } = e.target.dataset || {};
  if (k === 'uq') { U.f.uq = e.target.value; render(); }
  if (k === 'pq') palette(e.target.value);
  if (k === 'nl') U.nl[id] = e.target.value;
  if (k === 'nl-ev') U.nl.events = e.target.checked ? [...U.nl.events, id] : U.nl.events.filter(x => x !== id);
  if (k?.startsWith('nl')) { save('newsletter', JSON.stringify(U.nl)); $('#nl-preview').innerHTML = newsletterPreview(S, U); $('#nl-err').textContent = ''; }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target.dataset.form;
  if (f === 'reply') {
    const id = e.target.dataset.id, box = $('#reply'), text = box.value.trim(); if (!text) return;
    const x = by('ticket', id); box.value = '';
    await change('ticket', id, 'reply', { thread: [...x.thread, { from: 'us', text }] }, 'tTicket', { name: id }, { undoable: false });
  }
  if (f === 'newsletter') {
    const n = U.nl, live = n.events.filter(i => ev(i) && isLive(ev(i)));
    if (![n.subj_en, n.subj_fr, n.intro_en, n.intro_fr].every(s => s.trim()) || !live.length) { $('#nl-err').textContent = t('nlNeed'); return; }
    const d = new Date(); do d.setDate(d.getDate() + 1); while (d.getDay() !== 4);
    try { await api.act('newsletter', 'next', 'queue', { ...n, events: live }); const v = { d: date(d, getLang()) }; log('nlQueued', v); toast(t('nlQueued', v)); U.nl = { ...NL0, events: [] }; save('newsletter', ''); render(); } catch (x) { fail(x); }
  }
});

/* ---------- command palette ---------- */
function palette(q) {
  const all = searchItems(S, U.mode === 'dark');
  pal = { q, sel: 0, items: q.trim() ? rank(all, q).slice(0, 12) : all.filter(i => i.kind === 'page' || i.kind === 'action') };
  paintPal();
}
function paintPal() {
  const l = $('#plist'); if (!l) return; l.innerHTML = [].concat(paletteList(pal.items, pal.sel, pal.q)).join('');
  const i = $('#pq'); if (pal.items.length) i.setAttribute('aria-activedescendant', 'po-' + pal.sel); else i.removeAttribute('aria-activedescendant');
  $('#po-' + pal.sel)?.scrollIntoView({ block: 'nearest' });
}
function runPal(i) { const it = pal.items[i]; if (!it) return; const el = { dataset: {} }; if (it.act !== 'open') closeDialog(); A[it.act](it.id, it.v, el); }

document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && S && !U.busy) { e.preventDefault(); return U.open?.type === 'palette' ? closeDialog() : openDialog('palette'); }
  if (U.open?.type === 'palette' && e.target.id === 'pq') {
    const n = pal.items.length, move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (move && n) { e.preventDefault(); pal.sel = (pal.sel + move + n) % n; paintPal(); }
    if (e.key === 'Enter') { e.preventDefault(); runPal(pal.sel); }
  } else if (e.key === 'Escape' && !U.open && (U.drop || U.menu)) { U.drop = null; U.menu = false; render(); }
});

/* ---------- routing and start ---------- */
const IDS = NAV.filter(Boolean).map(n => n[0]);
function route() { const h = location.hash.slice(1); U.view = IDS.includes(h) ? h : 'overview'; U.menu = false; U.drop = null; render(); scrollTo(0, 0); if (S && !U.open) $('#main')?.focus({ preventScroll: true }); }
addEventListener('hashchange', route);
async function start() {
  setLang(root.lang);
  try { S = await api.load(); S.log ||= []; route(); } catch (e) { console.error(e); app.innerHTML = gate(e instanceof AuthError ? 'auth' : 'error'); }
}
start();
