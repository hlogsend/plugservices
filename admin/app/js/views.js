import { html, raw, money as M, num as N, pct, date as Dt, fold, shownStatus, isLive, isWaiting, bilingualCheck, pricingCheck, canApprovePayout, payoutChecks, payoutDue, eventEnded } from './core.js';
import { t, pick, getLang, D } from './i18n.js';
import { icon, logo, mark, poster, spark } from './art.js';
import { PARTNER_PRICE, PAYOUT_SLA_DAYS, SIGN_IN } from './config.js';

const money = (n, c, d) => M(n, c, getLang(), d), num = n => N(n, getLang()), date = (d, o) => Dt(d, getLang(), o);
const pill = (kind, label) => html`<span class="pill ${kind}">${label}</span>`;
const TONE = { auto: 'green', published: 'green', featured: 'gold', needs_fr: 'orange', pending: 'gold', flagged: 'red', unpublished: 'grey', processing: 'blue', ready: 'green', sla: 'grey', held: 'red', approved: 'green', review: 'gold', hidden: 'grey', paid: 'green', unpaid: 'gold', refunded: 'grey', high: 'red', normal: 'grey', low: 'grey', resolved: 'green' };
/** act: action name, id: record id. key keeps keyboard focus across re-renders. */
const btn = (act, id, label, { cls = '', off = false, title = '', aria = '', v = '' } = {}) => html`<button type="button" class="btn ${cls}" data-act="${act}" data-id="${id}" data-v="${v}" data-key="${act}:${id}" ${off && raw('disabled')} ${title && html`title="${title}"`} ${aria && html`aria-label="${aria}"`}>${label}</button>`;
const card = (cls, title, sub, tools, body) => html`<section class="card ${cls}"><header class="chead"><div><h2>${title}</h2>${sub && html`<p>${sub}</p>`}</div>${tools}</header>${body}</section>`;
const table = (cls, cols, rows, empty) => rows.length ? html`<table class="${cls}"><thead><tr>${cols.map(([k, c]) => html`<th scope="col" class="${c || ''}">${t(k)}</th>`)}</tr></thead><tbody>${rows}</tbody></table>` : html`<p class="empty">${t(empty)}</p>`;
const pills = (name, cur, opts) => html`<div class="seg" role="group" aria-label="${t('filter')}">${opts.map(([v, l]) => html`<button type="button" data-act="filter" data-id="${name}" data-v="${v}" data-key="f:${name}:${v}" aria-pressed="${cur === v ? 'true' : 'false'}">${l}</button>`)}</div>`;
const ago = iso => { const h = Math.max(1, Math.round((Date.now() - new Date(iso)) / 36e5)); return h < 24 ? t('hAgo', { n: h }) : t('dAgo', { n: Math.round(h / 24) }); };

export const NAV = [['overview', 'home'], ['moderation', 'bell'], ['payouts', 'card'], ['partners', 'mega'], null, ['galleries', 'image'], ['newsletter', 'mail'], ['support', 'chat'], ['users', 'users'], ['config', 'gear']];
export const counts = S => ({ moderation: S.events.filter(e => e.status === 'pending').length, payouts: S.payouts.filter(canApprovePayout).length });
export function notices(S) {
  return [
    ...S.events.filter(e => e.status === 'flagged').map(e => ({ id: 'e:' + e.id, icon: 'warn', text: t('nEvent', { name: e.name }), open: ['event', e.id] })),
    ...S.payouts.filter(p => p.status === 'ready' || p.status === 'pending').map(p => ({ id: 'p:' + p.id, icon: 'card', text: t('nPayout', { name: p.organizer }), open: ['payout', p.id] })),
    ...S.tickets.filter(x => x.priority === 'high' && x.status === 'open').map(x => ({ id: 't:' + x.id, icon: 'chat', text: t('nTicket', { name: x.who }), open: ['ticket', x.id] })),
    ...S.partners.filter(p => p.status === 'pending').map(p => ({ id: 'a:' + p.id, icon: 'mega', text: t('nPartner', { name: p.name }), open: ['partner', p.id] }))
  ];
}

/* ---------- shell ---------- */
export function shell(S, U) {
  const c = counts(S), L = getLang(), dark = U.mode === 'dark', ns = notices(S), unread = ns.filter(n => !U.read.has(n.id)).length;
  return html`<a class="skip" href="#main" data-act="skip">${t('skip')}</a>
<header class="top">
  <button type="button" class="ibtn burger" data-act="menu" aria-label="${t('menu')}" aria-expanded="${U.menu ? 'true' : 'false'}">${icon('menu')}</button>
  <a class="brand" href="#overview">${logo()}<strong>PlugServices.ca <span>— ${t('brand')}</span></strong></a>
  <div class="lang" role="group" aria-label="${t('language')}"><button type="button" data-act="lang" data-v="en" data-key="lang:en" aria-pressed="${L === 'en' ? 'true' : 'false'}">EN</button><button type="button" data-act="lang" data-v="fr" data-key="lang:fr" aria-pressed="${L === 'fr' ? 'true' : 'false'}">FR</button></div>
  <button type="button" class="find" data-act="palette" data-key="palette" aria-label="${t('searchShort')}">${icon('search')}<span>${t('search')}</span><kbd>(⌘K)</kbd></button>
  <p class="pulse"><i></i><span>${t('pulse')}</span><span>• ${t('pulseCities', { n: S.kpi.cities })}</span></p>
  <button type="button" class="ibtn" data-act="mode" data-key="mode" aria-label="${t(dark ? 'toLight' : 'toDark')}" title="${t(dark ? 'toLight' : 'toDark')}">${icon(dark ? 'sun' : 'moon')}</button>
  <div class="drop"><button type="button" class="ibtn" data-act="drop" data-id="bell" data-key="drop:bell" aria-expanded="${U.drop === 'bell' ? 'true' : 'false'}" aria-label="${t('notifications')}, ${t('unread', { n: unread })}">${icon('bell')}${unread > 0 && html`<b class="nb">${unread}</b>`}</button>
  ${U.drop === 'bell' && html`<div class="panel"><header><h2>${t('notifications')}</h2>${unread > 0 && html`<button type="button" class="link" data-act="read-all">${t('markRead')}</button>`}</header>${ns.length ? html`<ul>${ns.map(n => html`<li><button type="button" data-act="open" data-id="${n.open[1]}" data-v="${n.open[0]}" data-n="${n.id}" class="${U.read.has(n.id) ? '' : 'new'}">${icon(n.icon)}<span>${n.text}</span></button></li>`)}</ul>` : html`<p class="empty">${t('noNotif')}</p>`}</div>`}</div>
  <div class="drop prof"><button type="button" class="me" data-act="drop" data-id="me" data-key="drop:me" aria-expanded="${U.drop === 'me' ? 'true' : 'false'}"><span class="ava">${S.user.initials}</span><span class="who"><b>${S.user.name}</b><small>${t('superAdmin')}</small></span></button>
  ${U.drop === 'me' && html`<div class="panel small"><ul><li><button type="button" data-act="go" data-v="config">${icon('gear')}<span>${t('config')}</span></button></li><li><button type="button" data-act="mode">${icon(dark ? 'sun' : 'moon')}<span>${t(dark ? 'toLight' : 'toDark')}</span></button></li><li><button type="button" data-act="signout">${icon('out')}<span>${t('signOut')}</span></button></li></ul></div>`}</div>
</header>
<div class="scrim" data-act="menu" ${!U.menu && raw('hidden')}></div>
<aside class="side ${U.menu ? 'open' : ''}"><nav aria-label="${t('mainNav')}">${NAV.map(n => n ? html`<a href="#${n[0]}" data-key="nav:${n[0]}" title="${t(n[0])}" ${U.view === n[0] && raw('aria-current="page"')}>${icon(n[1])}<span>${t(n[0])}</span>${c[n[0]] > 0 && html`<b class="count">${c[n[0]]}</b>`}${n[0] === 'partners' && html`<b class="tag">${t('perMo')}</b>`}</a>` : html`<hr>`)}</nav>
<div class="sfoot"><button type="button" class="collapse" data-act="side" data-key="side" aria-label="${t(U.min ? 'expand' : 'collapse')}" title="${t(U.min ? 'expand' : 'collapse')}">${icon('panel')}<span>${t('collapse')}</span></button><p>${icon('building')}<span>Plug Trading Services Inc.</span></p></div></aside>
<main id="main" tabindex="-1">${U.demo && html`<p class="sample">${t('sample')}</p>`}${U.view === 'overview' ? html`<h1 class="vh">${t('overview')}</h1>` : html`<h1>${t(U.view)}</h1>`}${VIEWS[U.view](S, U)}</main>`;
}

/* ---------- KPI row ---------- */
function kpis(S) {
  const k = S.kpi, sp = spark(k.weekly), n = k.weekly.length;
  const wk = i => { const d = new Date(); d.setDate(d.getDate() - 7 * (n - i)); return date(d, { month: 'short', day: 'numeric' }); };
  const kc = (ic, title, big, mid, foot) => html`<section class="card kpi"><h2>${icon(ic)}${title}</h2><p class="big">${big}</p>${mid}<footer>${foot}</footer></section>`;
  const last = sp.pts[n - 1];
  return [
    kc('trend', t('kGmv'), money(k.gmv), html`${pill('green', t('thisWeek', { p: pct(k.gmvWeek, getLang()) }))}
      <div class="spark" role="img" aria-label="${t('sparkAlt', { m: money(k.weekly[n - 1]) })}"><svg viewBox="0 0 ${sp.W} ${sp.H}" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#E5B84B" stop-opacity=".42"/><stop offset="1" stop-color="#E5B84B" stop-opacity="0"/></linearGradient></defs><path d="${sp.area}" fill="url(#sg)"/><path d="${sp.line}" fill="none" stroke="var(--gold)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><i style="left:${last[0]}%;top:${last[1]}%"></i>
      ${sp.pts.map(([x, y], i) => html`<span class="hit" style="left:${x}%;width:${100 / n}%"><em style="top:${y}%"></em><small class="${i > n - 4 ? 'r' : i < 3 ? 'l' : ''}">${t('weekOf', { d: wk(i) })}<b>${money(k.weekly[i])}</b></small></span>`)}</div>`,
      html`${t('split', { a: k.stripeShare })}<s></s>${t('split2', { b: 100 - k.stripeShare })}`),
    kc('dollar', t('kFee'), money(k.fee), pill('green', t('vsMonth', { p: pct(k.feeMonth, getLang()) })), t('avgFee', { r: k.feeRate })),
    kc('cal', t('kActive'), t('liveEvents', { n: num(k.active) }), html`<p class="mid">${t('across', { n: k.cities })}</p>`, html`${icon('pulse')}${t('waiting', { n: k.waiting })}`),
    kc('users', t('kPartners'), t('advertisers', { n: num(k.partners) }), pill('gold', t('recurring', { m: money(k.partners * PARTNER_PRICE, '', 0).trim() })), t('newWeek', { n: k.newPartners }))
  ];
}

/* ---------- cards ---------- */
const method = p => { const [a, b] = t('m_' + p.method).split(' '); return html`${a} <span class="nw">${b}</span>`; };
function eventsCard(S, U, full) {
  const pend = counts(S).moderation, f = U.f.events, city = full ? U.f.city : '';
  let list = S.events.filter(e => (f === 'all' || e.status === f) && (!city || e.city === city));
  const total = list.length; if (!full) list = list.slice(0, 4);
  const cities = [...new Set(S.events.map(e => e.city))].sort();
  const rows = list.map(e => { const s = shownStatus(e); return html`<tr><th scope="row"><b>${e.name}</b><small class="alt">${e.city} · ${t('c_' + e.category)}</small></th><td class="opt">${e.city}</td><td class="opt">${t('c_' + e.category)}</td><td>${pill(TONE[s], t('s_' + s))}</td><td class="acts"><div>${btn('feature', e.id, t(e.featured ? 'unfeature' : 'feature'), { off: !isLive(e), title: isLive(e) ? '' : t('featureHint'), aria: `${t(e.featured ? 'unfeature' : 'feature')}: ${e.name}` })}${btn('open', e.id, t('review'), { v: 'event', aria: `${t('review')}: ${e.name}` })}</div></td></tr>`; });
  return card('half ev', t('qTitle'), t('qSub', { n: pend }), html`<div class="tools">${pills('events', f, [['all', t('allCities')], ['pending', t('fPending')], ['flagged', t('fFlagged')]])}${full && html`<label class="vh" for="city">${t('cCity')}</label><select id="city" data-ch="city" data-key="city"><option value="">${t('allCities')}</option>${cities.map(c => html`<option ${c === city && raw('selected')}>${c}</option>`)}</select>`}</div>`,
    html`${table('tb', [['cEvent'], ['cCity', 'opt'], ['cCat', 'opt'], ['cStatus'], ['cActions', 'acts']], rows, 'emptyEvents')}${!full && total > 4 && html`<a class="more" href="#moderation">${t('viewAll', { n: total })}</a>`}`);
}
function payoutsCard(S, U, full) {
  const h = Math.max(0, Math.round((new Date(S.nextBatch) - Date.now()) / 36e5));
  const rows = (full ? S.payouts : S.payouts.slice(0, 4)).map(p => html`<tr><th scope="row"><b>${p.organizer}</b><small>${p.city}<span class="alt"> · ${t('m_' + p.method)}</span></small></th><td class="n">${money(p.amount, p.currency)}</td><td class="opt">${method(p)}</td>${full && html`<td class="opt">${date(payoutDue(p, PAYOUT_SLA_DAYS))}</td>`}<td>${pill(TONE[p.status], t('p_' + p.status))}</td><td class="acts"><div>${p.status === 'held' ? btn('payout-release', p.id, t('release'), { aria: `${t('release')}: ${p.organizer}` }) : html`${btn('open', p.id, t(p.status === 'processing' ? 'inBatch' : 'approvePayout'), { cls: 'go', v: 'payout', off: !canApprovePayout(p), aria: `${t('approvePayout')}: ${p.organizer}, ${money(p.amount, p.currency)}` })}${btn('payout-hold', p.id, t('hold'), { off: !canApprovePayout(p), aria: `${t('hold')}: ${p.organizer}` })}`}</div></td></tr>`);
  return card('half po', t('pTitle'), t('pSub', { h }), full && html`<p class="sum">${t('pTotal')}<b>${money(S.payouts.filter(canApprovePayout).reduce((n, p) => n + p.amount, 0))}</b></p>`,
    table('tb', [['cOrg'], ['cAmount'], ['cMethod', 'opt'], ...(full ? [['cDue', 'opt']] : []), ['cStatus'], ['cActions', 'acts']], rows, 'emptyPayouts'));
}
function partnersCard(S, U, full) {
  const rows = (full ? S.partners : S.partners.slice(0, 3)).map(p => html`<tr><th scope="row"><div class="biz">${mark(p)}<span><b>${p.name}</b><small>${t('t_' + p.type)}<span class="alt"> · ${p.city}</span></small></span></div></th><td class="opt">${p.city}</td><td>${pill(TONE[p.status], t('a_' + p.status))}</td><td class="n">${num(p.impressions)}</td><td class="acts"><div>${p.status === 'pending' ? html`${btn('partner-approve', p.id, t('approve'), { cls: 'go', aria: `${t('approve')}: ${p.name}` })}${btn('open', p.id, t('preview'), { v: 'partner', aria: `${t('preview')}: ${p.name}` })}` : btn('open', p.id, t('viewLive'), { v: 'partner', aria: `${t('viewLive')}: ${p.name}` })}</div></td></tr>`);
  return card('half pa', t('aTitle'), t('aSub'), null, html`${table('tb', [['cBiz'], ['cCity', 'opt'], ['cStatus'], ['cImp'], ['cActions', 'acts']], rows, 'emptyUsers')}${!full && S.partners.length > 3 && html`<a class="more" href="#partners">${t('viewAll', { n: S.partners.length })}</a>`}`);
}
function velocityCard(S) {
  const max = Math.max(...S.cities.map(c => c[1]));
  return card('half', t('vTitle'), t('vSub'), null, html`<ol class="bars">${S.cities.map(([c, v, cur]) => html`<li><span>${c}</span><i><b style="width:${100 * v / max}%"></b></i><strong>${money(v, cur, 0)}</strong></li>`)}</ol><p class="note">${t('vNote')}</p>`);
}

/* ---------- newsletter ---------- */
export function newsletterPreview(S, U) {
  const n = U.nl, L = getLang(), evs = S.events.filter(e => n.events.includes(e.id)), sp = S.partners.find(p => p.id === n.sponsor);
  return html`<div class="mail"><p class="subj">${n['subj_' + L] || t('nlNoSubject')}</p><div class="mbar">${logo()}<b>PlugServices.ca</b></div><div class="mbody">${n['intro_' + L] && html`<p>${n['intro_' + L]}</p>`}${evs.length ? evs.map(e => html`<div class="mev">${poster(e, { text: false })}<div><b>${e.name}</b><small>${date(e.date)} · ${e.city}</small></div></div>`) : html`<p class="hint">${t('nlEmptyEv')}</p>`}${sp && sponsorSlot(sp)}<p class="slog">${t('slogan')}</p></div></div>`;
}
const sponsorSlot = p => html`<div class="slot"><small>${t('pvPartner')}</small>${mark(p)}<div><b>${p.name}</b><span>${pick(p.tag)}</span></div></div>`;

/* ---------- pages ---------- */
const VIEWS = {
  overview: (S, U) => html`<div class="grid">${kpis(S)}${eventsCard(S, U)}${payoutsCard(S, U)}${partnersCard(S, U)}${velocityCard(S)}</div>`,
  moderation: (S, U) => html`<div class="grid one">${eventsCard(S, U, true)}</div>`,
  payouts: (S, U) => html`<div class="grid one">${payoutsCard(S, U, true)}</div>`,
  partners: (S, U) => html`<div class="grid one">${partnersCard(S, U, true)}</div>`,
  galleries: S => html`<p class="lead">${t('galleriesSub')}</p><div class="albums">${S.galleries.map(g => html`<section class="card album"><div class="shots">${[0, 1, 2].map(i => poster({ name: g.event + i, city: '', date: g.day }, { text: false }))}</div><div class="abody"><h2>${g.event}</h2><p>${g.city} · ${date(g.day)} · ${t('gPhotos', { n: g.photos })}</p><p>${g.sponsor ? t('gSponsor', { name: g.sponsor }) : t('gNoSponsor')}</p>${g.removal > 0 && html`<p class="warn">${icon('warn')}${t('gRemoval', { n: g.removal })}</p>`}<p>${pill(TONE[g.status], t('g_' + g.status))}</p><div class="row">${g.removal > 0 && btn('gallery-clear', g.id, t('gResolve'), { aria: `${t('gResolve')}: ${g.event}` })}${g.status === 'published' ? btn('gallery-hide', g.id, t('gHide'), { aria: `${t('gHide')}: ${g.event}` }) : btn('gallery-publish', g.id, t('gPublish'), { cls: 'go', off: g.removal > 0, title: g.removal > 0 ? t('gRemovalHint') : '', aria: `${t('gPublish')}: ${g.event}` })}</div></div></section>`)}</div>`,
  newsletter: (S, U) => {
    const n = U.nl, fld = (k, l, area) => html`<label>${t(l)}${area ? html`<textarea id="nl-${k}" data-in="nl" data-id="${k}" rows="3" maxlength="400">${n[k]}</textarea>` : html`<input id="nl-${k}" data-in="nl" data-id="${k}" maxlength="90" value="${n[k]}">`}</label>`;
    return html`<p class="lead">${t('newsletterSub')}</p><div class="grid"><form class="card half form" data-form="newsletter" novalidate><div class="two">${fld('subj_en', 'nlSubjEn')}${fld('subj_fr', 'nlSubjFr')}${fld('intro_en', 'nlIntroEn', 1)}${fld('intro_fr', 'nlIntroFr', 1)}<label>${t('nlCity')}<select id="nl-city" data-in="nl" data-id="city"><option value="">${t('allCities')}</option>${S.cities.map(c => html`<option ${n.city === c[0] && raw('selected')}>${c[0]}</option>`)}</select></label><label>${t('nlSponsor')}<select id="nl-sponsor" data-in="nl" data-id="sponsor"><option value="">${t('none')}</option>${S.partners.filter(p => p.status === 'approved').map(p => html`<option value="${p.id}" ${n.sponsor === p.id && raw('selected')}>${p.name}</option>`)}</select></label></div><fieldset><legend>${t('nlEvents')}</legend>${S.events.filter(isLive).map(e => html`<label class="chk"><input type="checkbox" id="nl-ev-${e.id}" data-in="nl-ev" data-id="${e.id}" ${n.events.includes(e.id) && raw('checked')}>${e.name}</label>`)}</fieldset><p class="err" id="nl-err" role="alert"></p><button class="btn gold">${t('nlQueue')}</button></form><section class="card half"><header class="chead"><h2>${t('nlPreview')}</h2></header><div id="nl-preview">${newsletterPreview(S, U)}</div></section></div>`;
  },
  support: (S, U) => {
    const f = U.f.tickets, rows = S.tickets.filter(x => x.status === f).map(x => html`<tr><th scope="row"><b>${pick(x.subject)}</b><small>${x.id}<span class="alt"> · ${x.who}</span></small></th><td class="opt">${x.who}</td><td>${pill(TONE[x.priority], t('pr_' + x.priority))}</td><td class="opt">${ago(x.at)}</td><td class="acts"><div>${btn('open', x.id, t('open'), { v: 'ticket', aria: `${t('open')}: ${x.id}` })}</div></td></tr>`);
    return html`<div class="grid one">${card('half', t('support'), null, pills('tickets', f, [['open', `${t('tkOpen')} (${S.tickets.filter(x => x.status === 'open').length})`], ['resolved', t('tkResolved')]]), table('tb', [['cTicket'], ['cFrom', 'opt'], ['cPrio'], ['cAge', 'opt'], ['cActions', 'acts']], rows, 'emptyTickets'))}</div>`;
  },
  users: (S, U) => {
    const f = U.f.role, q = fold(U.f.uq), rows = S.users.filter(u => (f === 'all' || u.role === f) && fold(u.name + ' ' + u.city).includes(q)).map(u => html`<tr><th scope="row"><b>${u.name}</b><small>${u.city}<span class="alt"> · ${t('r_' + u.role)}</span></small></th><td class="opt">${t('r_' + u.role)}</td><td class="n opt">${u.events}</td><td>${u.status === 'suspended' ? pill('red', t('uSuspended')) : u.verified ? pill('green', t('uVerified')) : pill('gold', t('uUnverified'))}</td><td class="acts"><div>${u.role !== 'admin' && html`${!u.verified && btn('user-verify', u.id, t('verify'), { aria: `${t('verify')}: ${u.name}` })}${btn(u.status === 'suspended' ? 'user-restore' : 'user-suspend', u.id, t(u.status === 'suspended' ? 'restore' : 'suspend'), { aria: `${t(u.status === 'suspended' ? 'restore' : 'suspend')}: ${u.name}` })}`}</div></td></tr>`);
    return html`<div class="grid one">${card('half', t('users'), null, html`<div class="tools"><input id="uq" type="search" data-in="uq" data-key="uq" placeholder="${t('uSearch')}" aria-label="${t('uSearch')}" value="${U.f.uq}">${pills('role', f, [['all', t('all')], ...['organizer', 'guest', 'moderator', 'admin'].map(r => [r, t('r_' + r)])])}</div>`, table('tb', [['cName'], ['cRole', 'opt'], ['cEvents', 'opt'], ['cVerified'], ['cActions', 'acts']], rows, 'emptyUsers'))}</div>`;
  },
  config: S => html`<div class="grid">${card('half', t('setRules'), null, null, html`<div class="sets">${Object.keys(S.settings).map(k => html`<label class="sw"><span>${t('st_' + k)}</span><input type="checkbox" role="switch" data-ch="setting" data-id="${k}" data-key="set:${k}" ${S.settings[k] && raw('checked')}></label>`)}</div>`)}
    ${card('half', t('setTerms'), null, null, html`<dl class="kv"><dt>${t('setSla')}</dt><dd>${t('setSlaV', { n: PAYOUT_SLA_DAYS })}</dd><dt>${t('setHold')}</dt><dd>${t('setHoldV')}</dd><dt>${t('setFee')}</dt><dd>${S.kpi.feeRate}${getLang() === 'fr' ? '\u00a0%' : '%'}</dd></dl>${S.kpi.feeRate > 0 && html`<p class="alert">${icon('warn')}<span>${t('feeWarn', { r: S.kpi.feeRate })}</span></p>`}`)}
    ${card('wide', t('setLog'), null, null, S.log.length ? html`<ul class="log">${S.log.map(l => html`<li><time>${date(l.at, { hour: 'numeric', minute: '2-digit' })}</time><span>${t(l.key, l.vars)}</span><small>${l.by}</small></li>`)}</ul>` : html`<p class="empty">${t('emptyLog')}</p>`)}</div>`
};

/* ---------- dialogs ---------- */
const dhead = (title, sub) => html`<header class="dhead"><div><h2 id="dlg-t">${title}</h2>${sub && html`<p>${sub}</p>`}</div><button type="button" class="ibtn" data-act="close" aria-label="${t('close')}">${icon('x')}</button></header>`;
const mk = ok => html`<span class="mk ${ok ? 'ok' : 'no'}">${icon(ok ? 'check' : 'warn')}</span>`;
export const DIALOGS = {
  event(S, U, id) {
    const e = S.events.find(x => x.id === id); if (!e) return null;
    const b = bilingualCheck(e), p = pricingCheck(e, S.events), s = shownStatus(e), stop = S.settings.requireFr && !b.rows.every(r => r.fr);
    return { cls: 'drawer', body: html`${dhead(e.name, `${e.organizer} · ${e.city} · ${t('dSubmitted', { d: ago(e.submitted) })}`)}<div class="dbody">
      <div class="pwrap" role="img" aria-label="${t('poster', { name: e.name })}">${poster(e)}</div><p class="row">${pill(TONE[s], t('s_' + s))}<span>${date(e.date, { weekday: 'long', month: 'long', day: 'numeric' })}</span></p>
      ${e.flag && html`<p class="alert red">${icon('warn')}<span>${t(e.flag)}</span></p>`}
      <h3>${t('dBi')}<em class="${b.ok ? 'ok' : 'no'}">${t('dComplete', { n: b.pct })}</em></h3>
      <table class="mini"><thead><tr><th></th><th scope="col">EN</th><th scope="col">FR</th></tr></thead><tbody>${b.rows.map(r => html`<tr><th scope="row">${t('f_' + r.field)}</th>${['en', 'fr'].map(l => html`<td>${mk(r[l])}<span>${t(r[l] ? 'yes' : 'no')}</span></td>`)}</tr>`)}</tbody></table>
      <h3>${t('dPr')}<em class="${p.ok ? 'ok' : 'no'}">${t(p.ok ? 'prPass' : 'prFail')}</em></h3>
      <ul class="checks">${p.checks.map(c => html`<li>${mk(c.ok)}<span>${t(c.key, { a: num(c.seats || 0), b: num(e.capacity) })}${c.mid != null && html`<small>${t('prMid', { m: money(c.mid, e.currency) })}</small>`}</span></li>`)}</ul>
      <table class="mini tiers"><thead><tr><th scope="col">${t('tierName')}</th><th scope="col">${t('tierPrice')}</th><th scope="col">${t('tierQty')}</th></tr></thead><tbody>${e.tiers.map(x => html`<tr><th scope="row">${t('tr_' + x.name)}</th><td>${x.free ? t('free') : money(x.price, e.currency)}</td><td>${num(x.qty)}</td></tr>`)}</tbody></table></div>
      <footer class="dfoot">${stop && html`<p class="err">${t('needFr')}</p>`}${btn('event-unpublish', e.id, t('unpublish'), { cls: 'danger', off: e.status === 'unpublished' })}${btn('event-approve', e.id, t('approve'), { cls: 'go', off: stop || e.status === 'auto' || e.status === 'published' })}</footer>` };
  },
  payout(S, U, id) {
    const p = S.payouts.find(x => x.id === id); if (!p) return null;
    const early = !eventEnded(p), m = money(p.amount, p.currency), off = !canApprovePayout(p) || U.busy || (early && !U.early) || !p.destVerified;
    return { cls: 'modal', body: html`${dhead(t('pdTitle'), p.id)}<div class="dbody"><p class="big">${m}</p><dl class="kv"><dt>${t('pdTo')}</dt><dd>${p.organizer}</dd><dt>${t('cMethod')}</dt><dd>${t('m_' + p.method)}</dd><dt>${t('pdDest')}</dt><dd>${p.dest}</dd><dt>${t('pdEvent')}</dt><dd>${p.event}</dd><dt>${t('pdEnded')}</dt><dd>${date(p.eventEnd)}</dd><dt>${t('pdDue')}</dt><dd>${date(payoutDue(p, PAYOUT_SLA_DAYS))}</dd></dl>
      <ul class="checks">${payoutChecks(p).map(c => html`<li>${mk(c.ok)}<span>${t(c.key)}</span></li>`)}</ul>
      ${p.firstEvent && html`<p class="alert">${icon('warn')}<span>${t('pdFirst', { m: money(p.amount * .1, p.currency) })}</span></p>`}
      ${early && html`<p class="alert red">${icon('warn')}<span>${t('pdEarly')}</span></p><label class="chk"><input type="checkbox" data-ch="early" data-key="early" ${U.early && raw('checked')}>${t('pdEarlyOk')}</label>`}</div>
      <footer class="dfoot">${btn('close', '', t('cancel'))}${btn('payout-approve', p.id, U.busy ? t('pdBusy') : t('pdGo', { m }), { cls: 'go', off })}</footer>` };
  },
  partner(S, U, id) {
    const p = S.partners.find(x => x.id === id); if (!p) return null;
    const evs = S.events.filter(e => e.city === p.city && isLive(e)).slice(0, 2), g = S.galleries.find(x => x.city === p.city) || S.galleries[0];
    return { cls: 'modal wide', body: html`${dhead(t('pvTitle', { name: p.name }), t('pvSub', { city: p.city }))}<div class="dbody pv"><figure><figcaption>${t('pvPage')}</figcaption><div class="site"><div class="sbar">${logo()}<b>PlugServices</b></div><div class="sbody"><h3>${t('pvCity', { city: p.city })}</h3>${sponsorSlot(p)}<div class="scards">${evs.map(e => html`<div>${poster(e, { text: false })}<b>${e.name}</b><small>${date(e.date)}</small><span>${t('pvTickets')}</span></div>`)}</div></div></div></figure>
      <figure><figcaption>${t('pvEmail')}</figcaption><div class="mail"><div class="mbar">${logo()}<b>PlugServices.ca</b></div><div class="mbody"><p><b>${t('pvPhotos', { event: g.event })}</b></p><div class="shots">${[0, 1, 2].map(i => poster({ name: g.event + i, city: '', date: g.day }, { text: false }))}</div><p class="cta">${t('pvOpen')}</p><p class="by">${t('pvBy')}</p><div class="spon">${mark(p)}<div><b>${p.name}</b><span>${pick(p.tag)}</span></div></div><p class="slog">${t('slogan')}</p></div></div></figure></div>
      <footer class="dfoot">${btn('close', '', t('close'))}${p.status === 'pending' && btn('partner-approve', p.id, t('approve'), { cls: 'go' })}</footer>` };
  },
  ticket(S, U, id) {
    const x = S.tickets.find(y => y.id === id); if (!x) return null;
    return { cls: 'drawer', body: html`${dhead(pick(x.subject), `${x.id} · ${x.who} · ${ago(x.at)}`)}<div class="dbody"><p class="row">${pill(TONE[x.priority], t('pr_' + x.priority))}${x.order && html`<button type="button" class="link" data-act="open" data-v="order" data-id="${x.order}">${x.order}</button>`}</p><div class="chat">${x.thread.map(m => html`<div class="${m.from}"><small>${m.from === 'us' ? t('tkYou') : x.who}</small><p>${pick(m.text)}</p></div>`)}</div></div>
      <form class="dfoot reply" data-form="reply" data-id="${x.id}"><label class="vh" for="reply">${t('tkReplyLabel')}</label><textarea id="reply" rows="3" placeholder="${t('tkReplyLabel')}" required maxlength="2000"></textarea>${btn(x.status === 'open' ? 'ticket-resolve' : 'ticket-reopen', x.id, t(x.status === 'open' ? 'tkResolve' : 'tkReopen'))}<button class="btn go">${t('tkReply')}</button></form>` };
  },
  order(S, U, id) {
    const o = S.orders.find(x => x.id === id); if (!o) return null;
    return { cls: 'modal', body: html`${dhead(o.id, ago(o.at))}<div class="dbody"><p class="big">${money(o.total, o.currency)}</p><p class="row">${pill(TONE[o.status], t('o_' + o.status))}</p><dl class="kv"><dt>${t('oBuyer')}</dt><dd>${o.buyer}</dd><dt>${t('pdEvent')}</dt><dd>${o.event}</dd><dt>${t('oQty')}</dt><dd>${o.qty}</dd><dt>${t('cMethod')}</dt><dd>${o.method === 'interac' ? t('m_interac') : 'Stripe'}</dd></dl></div><footer class="dfoot">${btn('close', '', t('close'))}</footer>` };
  },
  palette() {
    return { cls: 'palette', body: html`<h2 class="vh" id="dlg-t">${t('searchShort')}</h2><div class="pin">${icon('search')}<input id="pq" data-in="pq" role="combobox" aria-expanded="true" aria-controls="plist" aria-autocomplete="list" autocomplete="off" placeholder="${t('palPlaceholder')}" aria-label="${t('palPlaceholder')}"><button type="button" class="ibtn" data-act="close" aria-label="${t('close')}">${icon('x')}</button></div><div id="plist" role="listbox" aria-label="${t('searchShort')}"></div><p class="phelp">${t('palHelp')}</p>` };
  }
};

/** Everything the command search can reach. Page names match in both languages. */
export function searchItems(S, dark) {
  return [
    ...NAV.filter(Boolean).map(([v, i]) => ({ kind: 'page', icon: i, label: t(v), keys: D[v].join(' '), act: 'go', v })),
    ...S.events.map(e => ({ kind: 'event', icon: 'cal', label: e.name, hint: e.city, keys: e.organizer, act: 'open', v: 'event', id: e.id })),
    ...S.orders.map(o => ({ kind: 'order', icon: 'receipt', label: o.id, hint: o.buyer, keys: o.event, act: 'open', v: 'order', id: o.id })),
    ...S.payouts.map(p => ({ kind: 'payout', icon: 'card', label: p.organizer, hint: `${p.id} · ${money(p.amount, p.currency)}`, keys: String(p.amount), act: canApprovePayout(p) ? 'open' : 'go', v: canApprovePayout(p) ? 'payout' : 'payouts', id: p.id })),
    ...S.partners.map(p => ({ kind: 'partner', icon: 'mega', label: p.name, hint: p.city, act: 'open', v: 'partner', id: p.id })),
    ...S.users.map(u => ({ kind: 'user', icon: 'users', label: u.name, hint: u.city, act: 'find-user', v: u.name })),
    { kind: 'action', icon: dark ? 'sun' : 'moon', label: t(dark ? 'toLight' : 'toDark'), keys: 'theme mode dark light sombre clair', act: 'mode' },
    { kind: 'action', icon: 'globe', label: t('switchLang'), keys: 'language langue english français french', act: 'lang', v: getLang() === 'en' ? 'fr' : 'en' }
  ];
}
export const paletteList = (items, sel, q) => items.length ? items.map((it, i) => html`<button type="button" role="option" id="po-${i}" tabindex="-1" aria-selected="${i === sel ? 'true' : 'false'}" data-act="pal" data-id="${i}">${icon(it.icon)}<span><b>${it.label}</b>${it.hint && html`<small>${it.hint}</small>`}</span><em>${t('k_' + it.kind)}</em></button>`) : html`<p class="empty">${t('palEmpty', { q })}</p>`;
export const gate = kind => html`<main class="gate">${logo()}<h1>${t(kind === 'auth' ? 'gateTitle' : 'errTitle')}</h1><p>${t(kind === 'auth' ? 'gateText' : 'errText')}</p>${kind === 'auth' ? html`<a class="btn gold" href="${SIGN_IN}">${t('gateGo')}</a>` : html`<button type="button" class="btn gold" data-act="reload">${t('retry')}</button>`}</main>`;
