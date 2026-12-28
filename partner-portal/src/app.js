{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const qs = new URLSearchParams(location.search);
const DEMO = document.body.dataset.mode === 'demo' || qs.get('demo') === '1';
const Api = DEMO ? DemoApi : LiveApi;
const VIEWS = ['overview','placements','assets','billing','reach','support'], TYPES = ['event_page','gallery_email'];

/* pe_lang and plang are the keys the public site and the organizer portal already use. */
let lang = (qs.get('lang') || store.get('pe_lang') || store.get('plang') || navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
let A = null, gate = 'loading', view = 'overview', market = null, open = null, tab = 'event_page', term = 1;

/* ---------- text and formats ---------- */
const plural = n => new Intl.PluralRules(lang).select(n) === 'one' ? 'one' : 'other';
const t = (k, v = {}) => { let s = k.split('.').reduce((o, p) => o?.[p], I18N[lang]); if (s && typeof s === 'object') s = s[plural(v.n)]; return String(s ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? ''); };
const T = (k, v) => esc(t(k, v));
const loc = () => lang === 'fr' ? 'fr-CA' : 'en-CA';
const nf = n => new Intl.NumberFormat(loc()).format(n);
const pc = (n, d = 2) => new Intl.NumberFormat(loc(), {style:'percent', minimumFractionDigits:d, maximumFractionDigits:d}).format(n);
const money = c => new Intl.NumberFormat(loc(), {style:'currency', currency:'CAD', currencyDisplay:'narrowSymbol', minimumFractionDigits:c % 100 ? 2 : 0, maximumFractionDigits:c % 100 ? 2 : 0}).format(c/100);
const dt = (s, o = {year:'numeric', month:'long', day:'numeric'}) => new Intl.DateTimeFormat(loc(), o).format(s instanceof Date ? s : parseDate(s));
const city = c => CITIES[c]?.[lang] ?? c;
const prov = c => { const p = CITIES[c]?.pr; return typeof p === 'object' ? p[lang] : p ?? ''; };
const list = cs => new Intl.ListFormat(loc(), {type:'conjunction'}).format(cs.map(city));
const ctr = o => o.views ? o.clicks/o.views : 0;
const typeName = x => t(x === 'gallery_email' ? 'typeEmail' : 'typeEvent');
const tagline = c => (lang === 'fr' ? c.tagline_fr || c.tagline_en : c.tagline_en || c.tagline_fr) || '';
const bare = u => { try { return new URL(u).hostname + (new URL(u).pathname.length > 1 ? new URL(u).pathname : ''); } catch { return u; } };

/* ---------- icons ---------- */
const P = { home:'M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z', grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', image:'M4 4h16v16H4zM4 16l4.5-4.5L13 16l2.5-2.5L20 18M15.5 8.5h.01', card:'M3 6h18v12H3zM3 10h18', map:'M9 4 3 6.5v13L9 17l6 3 6-2.500v-13L15 7zM9 4v13M15 7v13', help:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM5.700 5.700l3.800 3.800M14.500 14.500l3.800 3.800M18.300 5.700l-3.800 3.800M9.500 14.500l-3.800 3.800', pin:'M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21zM12 7.200a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 0 0 0-4.800z', down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6', plus:'M12 5v14M5 12h14', bell:'M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10zM10 20h4', edit:'M12 5H5v14h14v-7M17.500 3.500l3 3L12 15H9v-3z', menu:'M4 7h16M4 12h16M4 17h16', x:'M6 6l12 12M18 6 6 18', check:'m5 12.500 4.500 4.500L19 7.500' };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const MARK = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" aria-hidden="true"><path d="M17 38V18a12 12 0 1 1 12 12h-4"/><path d="M25 41V18.500a4.500 4.500 0 1 1 4.500 4.500"/><path d="M17 37.500a5.500 5.500 0 1 1-5.500-5.500H17"/></svg>';

const WORD = () => `<span class="word"><span translate="no">PlugServices.ca</span><i> — </i><span>${T('brand')}</span></span>`;

/* ---------- shell ---------- */
const NAVI = {overview:'home', placements:'grid', assets:'image', billing:'card', reach:'map', support:'help'};
const left = () => daysUntil(A.plan.ends_on);
const leftPill = k => { const n = left(); return `<span class="pill warn">${n > 0 ? T(k, {n}) : T('expired')}</span>`; };
const langSeg = () => `<div class="seg lang" role="group" aria-label="Language / Langue"><button data-lang="en" lang="en" aria-label="English" aria-pressed="${lang==='en'}">EN</button><button data-lang="fr" lang="fr" aria-label="Français" aria-pressed="${lang==='fr'}">FR</button></div>`;

function shell() {
  const fresh = A.notifications.filter(n => n.unread).length;
  return `${DEMO ? `<p class="sample">${T('sample')}</p>` : ''}
  <header class="top">
    <a class="brand" href="#overview">${MARK}${WORD()}</a>${langSeg()}<span class="gap"></span>
    <div class="pop mk"><button class="market" data-pop="mk" aria-expanded="false" aria-haspopup="true">${ic('pin')}<span class="lab">${T('market')}</span><b>${esc(city(market))}, ${esc(prov(market))}</b>${ic('down')}</button>
      <div class="menu" id="mk" hidden><p>${T('marketHint')}</p>${A.plan.cities.map(c => `<button role="menuitemradio" aria-checked="${c===market}" data-market="${esc(c)}">${esc(city(c))}, ${esc(prov(c))}${c===market ? ic('check') : ''}</button>`).join('')}</div></div>
    <button class="btn gold new" data-act="new">${ic('plus')}${T('newAd')}</button>
    <div class="pop bellp"><button class="icon-btn bell" data-pop="nt" aria-expanded="false" aria-label="${fresh ? T('bellNew', {n:fresh}) : T('bell')}">${ic('bell')}${fresh ? '<i></i>' : ''}</button>
      <div class="menu" id="nt" hidden><h2>${T('bell')}</h2>${A.notifications.map(n => `<div class="note">${esc(n.key ? t(n.key, {n:Math.max(0,left())}) : n['text_'+lang])}<time datetime="${esc(n.date)}">${esc(dt(n.date))}</time></div>`).join('') || `<p>${T('noNotes')}</p>`}</div></div>
    <a class="who" href="#assets" style="color:inherit;text-decoration:none"><span class="sr">${T('signedIn')}</span><img src="${imgSrc(A.creative.logo)}" alt=""><span>${esc(A.partner.name)}</span><i class="dot"></i></a>
    <button class="icon-btn burger" data-act="menu" aria-expanded="false" aria-controls="side" aria-label="${T('menu')}">${ic('menu')}</button>
  </header>
  <button class="scrim" data-act="menu" tabindex="-1" aria-label="${T('close')}"></button>
  <div class="shell"><aside class="side" id="side"><nav aria-label="${T('menu')}">${VIEWS.map(v => `<a href="#${v}"${v===view ? ' aria-current="page"' : ''}>${ic(NAVI[v])}${T('nav.'+v)}${v==='billing' ? leftPill('daysLeft') : ''}</a>`).join('')}</nav>
    <div class="side-foot"><span class="mk">${MARK}</span><span><b translate="no">PlugServices</b>${T('program')}</span></div></aside>
  <main id="main" tabindex="-1">${VIEW[view]()}</main></div>`;
}

const head = (a, b) => `<div class="head"><div><h1>${T(a)}</h1><p>${T(b)}</p></div></div>`;

/* ---------- blocks ---------- */
const sum = k => A.placements.reduce((s, p) => s + (p[k] || 0), 0);
function sparkline() {
  const n = A.placements.find(p => p.daily?.length)?.daily.length || 0, pts = [];
  for (let i = 0; i < n; i += 3) pts.push(A.placements.reduce((s, p) => s + (p.daily || []).slice(i, i+3).reduce((a, d) => a + d.views, 0), 0));
  if (pts.length < 2) return '';
  const lo = Math.min(...pts), hi = Math.max(...pts), xy = pts.map((v, i) => [4 + i*(104/(pts.length-1)), 40 - (v-lo)/((hi-lo)||1)*32]), d = xy.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), e = xy.at(-1);
  return `<svg class="spark" viewBox="0 0 112 46" role="img" aria-label="${T('spark')}"><defs><linearGradient id="sg" x2="0" y2="1"><stop stop-color="#E5B84B" stop-opacity=".32"/><stop offset="1" stop-color="#E5B84B" stop-opacity="0"/></linearGradient></defs><path d="M${d}L${e[0]} 46L4 46Z" fill="url(#sg)"/><path d="M${d}" fill="none" stroke="#E5B84B" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${e[0]}" cy="${e[1]}" r="4" fill="#E5B84B"/></svg>`;
}
function kpis() {
  const v = sum('views'), c = sum('clicks'), on = A.placements.filter(p => p.status === 'live'), cs = [...new Set(on.map(p => p.city))], up = A.change_pct;
  const kinds = [on.some(p => p.type==='event_page') && t('shortEvent'), on.some(p => p.type==='gallery_email') && t('shortEmail')].filter(Boolean).join(' + ');
  return `<section class="grid kpis">
  <div class="card kpi"><div class="t">${T('kImp')}</div><div class="row"><div class="v">${nf(v)}</div>${sparkline()}</div><div class="s">${cs.length ? T('across', {c:list(cs)}) : ''}</div>${up == null ? '' : `<span class="pill ${up >= 0 ? 'ok' : 'warn'}">${T('vsLast', {p:(up > 0 ? '+' : '') + pc(up/100, 1)})}</span>`}</div>
  <div class="card kpi"><div class="t">${T('kClk')}</div><div class="v">${nf(c)}</div><div class="s">${T('direct')}</div><span class="pill ok">${T('avgCtr', {p:pc(v ? c/v : 0)})}</span></div>
  <div class="card kpi"><div class="t">${T('kPlc')}</div><div class="v">${T('cities', {n:cs.length})}</div><div class="s">${esc(list(cs))}</div>${kinds ? `<span class="pill">${esc(kinds)}</span>` : ''}</div>
  <div class="card kpi"><div class="t">${T('kPlan')}</div><div class="v">${esc(money(A.plan.price_cents))}<small>${T('perMo')} · ${T('noAuto')}</small></div><div class="s">${T('plansub', {c:list(A.plan.cities)})}</div>${leftPill('daysRemaining')}</div></section>`;
}
const STAT = {live:['ok','live'], pending:['warn','pending'], ended:['','ended'], paid:['ok','paid'], awaiting:['warn','awaiting']};
const stat = s => { const [c, k] = STAT[s] || ['', s]; return `<span class="pill ${c}"><i class="dot"></i>${T(k)}</span>`; };
function table(full) {
  const cols = full ? 7 : 6;
  return `<table class="stack"><thead><tr><th>${T('cType')}</th><th>${T('cCity')}</th><th class="n">${T('cImp')}</th><th class="n">${T('cClk')}</th><th class="n">${T('cCtr')}</th>${full ? `<th>${T('cEnds')}</th>` : ''}<th>${T('cStat')}</th></tr></thead><tbody>${A.placements.map(p => { const on = open === p.id, has = p.status !== 'pending';
    return `<tr class="row${on ? ' on' : ''}" data-row="${esc(p.id)}"><td class="name"><button class="exp" aria-expanded="${on}"${on ? ` aria-controls="d-${esc(p.id)}"` : ''}>${ic('right')}<span>${esc(typeName(p.type))}</span></button></td><td data-l="${T('cCity')}">${esc(city(p.city))}</td><td class="n" data-l="${T('cImp')}">${has ? nf(p.views) : '–'}</td><td class="n" data-l="${T('cClk')}">${has ? nf(p.clicks) : '–'}</td><td class="n" data-l="${T('cCtr')}">${has ? pc(ctr(p)) : '–'}</td>${full ? `<td class="num" data-l="${T('cEnds')}">${esc(dt(p.ends_on, {month:'short', day:'numeric', year:'numeric'}))}</td>` : ''}<td class="state" data-l="${T('cStat')}">${stat(p.status)}</td></tr>${on ? `<tr class="dt"><td class="detail" colspan="${cols}" id="d-${esc(p.id)}">${detail(p)}</td></tr>` : ''}`; }).join('')}</tbody><tfoot><tr><td class="name">${T('total')}</td><td></td><td class="n" data-l="${T('cImp')}">${nf(sum('views'))}</td><td class="n" data-l="${T('cClk')}">${nf(sum('clicks'))}</td><td class="n" data-l="${T('cCtr')}">${pc(ctr({views:sum('views'), clicks:sum('clicks')}))}</td><td colspan="${cols-5}"></td></tr></tfoot></table>`;
}
function detail(p) {
  if (!p.daily?.length) return `<p class="empty">${T('noData')}</p>`;
  return `<div class="chart" data-chart="${esc(p.id)}"><svg tabindex="0" role="img" aria-label="${T('chartL', {n:`${typeName(p.type)}, ${city(p.city)}`})}"></svg><div class="tip" hidden></div></div>
  <details class="daily"><summary>${T('daily')}</summary><div class="scroll" tabindex="0"><table><thead><tr><th>${T('date')}</th><th class="n">${T('views')}</th><th class="n">${T('clicks')}</th></tr></thead><tbody>${p.daily.map(d => `<tr><td>${esc(dt(d.d, {month:'short', day:'numeric'}))}</td><td class="n">${nf(d.views)}</td><td class="n">${nf(d.clicks)}</td></tr>`).join('')}</tbody></table></div></details>`;
}
const perf = full => `<section class="card perf"><header><h2>${T('perfT')}</h2></header>${table(full)}<p class="foot">${T('updated', {t:dt(new Date(A.updated_at), {month:'long', day:'numeric', hour:'numeric', minute:'2-digit'})})}</p></section>`;

/* Views and clicks differ by ~25x, so they get a panel each on one time axis, never two y-scales on one plot. */
function drawChart(box) {
  const p = A.placements.find(x => x.id === box.dataset.chart), svg = $('svg', box), tip = $('.tip', box), D = p.daily, W = svg.clientWidth || 500, L = 38, R = W-8, H = 262;
  const X = i => L + i*(R-L)/(D.length-1), nice = m => { const e = 10**Math.floor(Math.log10(m || 1)); return [1,2,2.5,5,10].map(k => k*e).find(k => k >= m); };
  const vm = nice(Math.max(...D.map(d => d.views))), cm = nice(Math.max(...D.map(d => d.clicks))), V = v => 146 - v/vm*112, C = v => 236 - v/cm*48;
  const line = (k, f) => D.map((d, i) => `${X(i).toFixed(1)} ${f(d[k]).toFixed(1)}`).join('L'), sh = d => esc(dt(d, {month:'short', day:'numeric'}));
  const gy = (v, y) => `<path d="M${L} ${y}H${R}" stroke="#232938"/><text x="${L-8}" y="${y+4}" text-anchor="end">${nf(v)}</text>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
  svg.innerHTML = `<defs><linearGradient id="ag" x2="0" y2="1"><stop stop-color="#E5B84B" stop-opacity=".38"/><stop offset="1" stop-color="#E5B84B" stop-opacity=".03"/></linearGradient></defs>
  <text class="h" x="0" y="13">${T('dailyViews')}</text>${gy(0,146)}${gy(vm/2,90)}${gy(vm,34)}<path d="M${line('views',V)}L${R} 146L${L} 146Z" fill="url(#ag)"/><path d="M${line('views',V)}" fill="none" stroke="#E5B84B" stroke-width="2" stroke-linejoin="round"/>
  <text class="h" x="0" y="174">${T('dailyClicks')}</text>${gy(0,236)}${gy(cm,188)}<path d="M${line('clicks',C)}" fill="none" stroke="#B4BACA" stroke-width="2" stroke-linejoin="round"/>
  <text x="${L}" y="257">${sh(D[0].d)}</text><text x="${(L+R)/2}" y="257" text-anchor="middle">${sh(D[D.length>>1].d)}</text><text x="${R}" y="257" text-anchor="end">${sh(D.at(-1).d)}</text>
  <g class="x" visibility="hidden"><path d="M0 28V236" stroke="#5A6480"/><circle r="4.500" fill="#E5B84B" stroke="#0B0D12" stroke-width="2"/><circle r="4.500" fill="#B4BACA" stroke="#0B0D12" stroke-width="2"/></g>`;
  const g = $('.x', svg), [cv, cc] = $$('circle', g); let at = -1;
  const show = i => { at = Math.max(0, Math.min(D.length-1, i)); const d = D[at], x = X(at); g.setAttribute('visibility', 'visible'); g.setAttribute('transform', `translate(${x} 0)`); cv.setAttribute('cy', V(d.views)); cc.setAttribute('cy', C(d.clicks));
    tip.innerHTML = `<span>${esc(dt(d.d, {weekday:'short', month:'short', day:'numeric'}))}</span><span><i></i><b>${nf(d.views)}</b> ${T('views').toLowerCase()}</span><span><i class="c"></i><b>${nf(d.clicks)}</b> ${T('clicks').toLowerCase()}</span><span><b>${pc(ctr(d))}</b> CTR</span>`; tip.hidden = false;
    const bx = x + 28, w = tip.offsetWidth; tip.style.left = (bx + w > box.clientWidth - 6 ? bx - w - 28 : bx) + 'px'; };
  const hide = () => { g.setAttribute('visibility', 'hidden'); tip.hidden = true; };
  svg.onpointermove = svg.onpointerdown = e => { const r = svg.getBoundingClientRect(); show(Math.round((e.clientX - r.left - L)/(R-L)*(D.length-1))); };
  svg.onpointerleave = hide; svg.onblur = hide; svg.onfocus = () => { if (svg.matches(':focus-visible')) show(D.length-1); };
  svg.onkeydown = e => { const k = {ArrowLeft:at-1, ArrowRight:at+1, Home:0, End:D.length-1}[e.key]; if (k != null) { e.preventDefault(); show(k); } };
}
const chartRO = new ResizeObserver(es => es.forEach(e => e.target.isConnected && drawChart(e.target)));
function charts() { chartRO.disconnect(); $$('[data-chart]').forEach(b => { drawChart(b); chartRO.observe(b); }); }

/* The ad exactly as guests get it, on the public site's own light palette. */
function spot(c) { return `<div class="spot"><img src="${imgSrc(c.logo)}" alt=""><div><small>${T('spotlight')}</small><b>${esc(A.partner.name)}</b><p>${esc(tagline(c))}</p><u>${esc(bare(c.url))}</u></div></div>`; }
function frame(kind, c) {
  const ev = A.events.find(e => e.city === market && /gala/i.test(e.name)) || A.events.find(e => e.city === market) || A.events[0] || {name:city(market), city:market, image:''};
  const im = (cls = '') => ev.image ? `<img ${cls} src="${imgSrc(ev.image)}" alt="">` : '';
  if (kind === 'event_page') return `<div class="frame"><div class="chrome"><i></i><i></i><i></i><span>plugservices.ca/city-${esc(market)}</span></div><div class="pg"><div class="ev">${im()}<div><b>${esc(ev.name)}</b><span>${esc(city(ev.city))}, ${esc(prov(ev.city))}</span><br><em>${T('getTickets')}</em></div></div>${spot(c)}</div></div>`;
  return `<div class="frame"><div class="mail"><div><div class="bar" translate="no">PlugServices.ca</div><div class="in"><h3>${T('mailT')}</h3><p>${T('mailP', {e:ev.name})}</p><div class="ph">${im()}${im('style="object-position:left;transform:scaleX(-1)"')}${im()}</div>${spot(c)}</div></div></div></div>`;
}
const tabs = () => `<div class="seg" role="tablist" aria-label="${T('prevTabs')}">${TYPES.map(k => `<button role="tab" id="tab-${k}" data-tab="${k}" aria-selected="${tab===k}" aria-controls="prev" tabindex="${tab===k ? 0 : -1}">${T(k==='event_page' ? 'tabEvent' : 'tabEmail')}</button>`).join('')}</div>`;
const preview = () => `<section class="card"><header><h2>${T('prevT')}</h2>${tabs()}</header><div id="prev" role="tabpanel" aria-labelledby="tab-${tab}">${frame(tab, A.creative)}</div><div class="under"><p>${T(A.creative.pending ? 'inReview' : 'liveNow')}</p><button class="btn" data-act="edit">${ic('edit')}${T('edit')}</button></div></section>`;

const terms = (name, val, price = A.plan.price_cents) => `<fieldset class="opts"><legend class="sr">${T('len')}</legend>${A.plan.terms.map(m => `<label class="opt"><input type="radio" name="${name}" value="${m}"${m===val ? ' checked' : ''}><span>${T('months', {n:m})}<small>${esc(money(m*price))}</small></span></label>`).join('')}</fieldset>`;
function renew() {
  const n = left();
  return `<section class="card renew" id="renew"><header><h2>${T('renewT')}</h2></header><p>${n > 0 ? T('renewP', {n, c:city(market)}) : T('renewX', {c:city(market)})}</p>${terms('term', term)}
  <div class="sum"><span>${T('newEnd')} <b id="newEnd">${esc(dt(extendFrom(A.plan.ends_on, term)))}</b></span><span>${T('covers')} <b>${esc(list(A.plan.cities))}</b></span></div>
  <div class="pay"><button class="btn gold" data-pay="card">${T('card')}</button><button class="btn line" data-pay="etransfer">${T('etr')}</button></div><p class="fine">${T('fine')}</p></section>`;
}
const events = () => `<section class="card top5"><header><h2>${T('topT')}</h2></header>${A.events.length ? `<ul class="evs">${A.events.map(e => `<li>${e.image ? `<img src="${imgSrc(e.image)}" alt="">` : '<span></span>'}<div class="nm"><b>${esc(e.name)}</b><small>${esc(city(e.city))}, ${esc(prov(e.city))}</small></div><div class="m"><b>${nf(e.views)}</b><small>${T('gViews')}</small></div><div class="m"><b>${nf(e.clicks)}</b><small>${T('sClicks')}</small></div></li>`).join('')}</ul>` : `<p class="empty">${T('noEvents')}</p>`}</section>`;

const history = () => `<section class="card"><header><h2>${T('hist')}</h2></header>${A.payments.length ? `<ul class="rows">${A.payments.map(p => `<li><div><b>${p.kind==='placement' ? T('invPlc', {t:typeName(p.type), c:city(p.city)}) : T('invRenew', {m:t('months', {n:p.months})})}</b><small>${esc(dt(p.date))}, ${p.method==='card' ? 'Stripe' : 'Interac'}</small></div><b class="num">${esc(money(p.amount_cents))}</b>${stat(p.status)}</li>`).join('')}</ul>` : `<p class="empty">${T('noHist')}</p>`}</section>`;

const VIEW = {
  overview: () => `${head('title','lead')}${kpis()}<div class="grid mid${open ? ' open' : ''}">${perf()}${preview()}</div><div class="grid half">${renew()}${events()}</div>`,
  placements: () => `${head('nav.placements','plcLead')}<div class="grid">${perf(true)}</div>`,
  assets: () => { const c = A.creative, p = c.pending, kv = x => `<div class="asset"><img class="logo-big" src="${imgSrc(x.logo)}" alt="${T('logo')}"></div><dl class="kv"><dt>${T('tagEn')}</dt><dd>${esc(x.tagline_en)}</dd><dt>${T('tagFr')}</dt><dd>${esc(x.tagline_fr)}</dd><dt>${T('url')}</dt><dd>${esc(x.url)}</dd></dl>`;
    return `${head('nav.assets','assetLead')}<div class="grid half" style="align-items:start"><div class="grid" style="margin:0"><section class="card"><header><h2>${T('current')}</h2></header>${kv(c)}</section>${p ? `<section class="card"><header><h2>${T('pending')}</h2>${stat('pending')}</header><p class="info">${T('inReview')}</p>${kv(p)}</section>` : ''}<section class="card"><header><h2>${T('specs')}</h2></header><ul class="rows">${[1,2,3,4].map(i => `<li><span style="color:var(--gold);display:grid">${ic('check')}</span><div>${T('spec'+i)}</div></li>`).join('')}</ul></section></div>${preview()}</div>`; },
  billing: () => `${head('nav.billing','billLead')}<div class="grid half">${renew()}<section class="card"><header><h2>${T('kPlan')}</h2>${leftPill('daysRemaining')}</header><dl class="kv"><dt>${T('price')}</dt><dd>${esc(money(A.plan.price_cents))}${T('perMo')}</dd><dt>${T('covers')}</dt><dd>${esc(list(A.plan.cities))}</dd><dt>${T('ends')}</dt><dd>${esc(dt(A.plan.ends_on))}</dd><dt>${T('auto')}</dt><dd>${T('off')}</dd></dl></section></div>${history()}`,
  reach: () => { const act = new Set(A.placements.map(p => p.city)), off = {vancouver:[0,30,'middle'],calgary:[0,30,'middle'],edmonton:[0,-16,'middle'],toronto:[-16,6,'end'],ottawa:[-14,-8,'end'],montreal:[15,14,'start'],quebec:[14,-6,'start']};
    return `${head('nav.reach','reachLead')}<div class="mapbox"><section class="card map"><svg viewBox="40 4 740 634" role="img" aria-label="${T('mapL')}"><path class="land" d="${CANADA_PATH}"/>${A.cities.filter(c => CITY_XY[c]).map(c => { const [x,y] = CITY_XY[c], [dx,dy,a] = off[c], on = act.has(c); return `<g>${on ? `<circle cx="${x}" cy="${y}" r="17" fill="#E5B84B" opacity=".2"/>` : ''}<circle cx="${x}" cy="${y}" r="${on ? 8 : 6}" fill="${on ? '#E5B84B' : '#13161F'}" stroke="${on ? '#13161F' : '#8C94A8'}" stroke-width="2.500"/><text class="${on ? 'on' : ''}" x="${x+dx}" y="${y+dy}" text-anchor="${a}">${esc(city(c))}</text></g>`; }).join('')}</svg></section>
    <section class="card"><ul class="rows">${A.cities.map(c => { const ps = A.placements.filter(p => p.city === c), v = ps.reduce((s,p) => s+p.views,0), k = ps.reduce((s,p) => s+p.clicks,0); return `<li><div><b>${esc(city(c))}, ${esc(prov(c))}</b><small>${ps.length ? T('running', {v:nf(v), k:nf(k)}) : T('avail')}</small></div>${ps.length ? stat(ps.some(p => p.status==='live') ? 'live' : 'pending') : `<button class="link" data-new="${c}" aria-label="${T('addCity')}, ${esc(city(c))}">${T('addCity')}</button>`}</li>`; }).join('')}</ul></section></div>`; },
  support: () => `${head('nav.support','supLead')}<div class="grid half"><section class="card faq"><header><h2>${T('faq')}</h2></header>${[1,2,3,4].map(i => `<details${i===1 ? ' open' : ''}><summary>${T('q'+i)}</summary><p>${T('a'+i)}</p></details>`).join('')}</section>
    <section class="card"><header><h2>${T('write')}</h2></header><form id="support" novalidate>${field('subject', 'subj', `<input id="f-subject" name="subject" maxlength="120" required>`)}${field('message', 'msg', `<textarea id="f-message" name="message" maxlength="3000" required></textarea>`)}<p class="err" id="e-form" role="alert"></p><button class="btn gold">${T('send')}</button><p class="fine">${T('orMail')} <a href="mailto:hello@plugservices.ca">hello@plugservices.ca</a></p></form></section></div>`
};
const field = (id, label, control, hint = '') => `<label class="fld" for="f-${id}"><span>${T(label)}${hint}</span>${control}<p class="err" id="e-${id}"></p></label>`;

/* ---------- gate screens ---------- */
const gateView = () => {
  const b = `<div class="brand">${MARK}${WORD()}</div>`, retry = k => `<button class="btn" data-act="retry">${T(k)}</button>`;
  const body = {
    loading: `<p role="status">${T('loading')}</p><div class="pulse"></div>`,
    auth: `<h1>${T('inT')}</h1><p>${T('inP')}</p><a class="btn gold" href="https://organizer.plugservices.ca/" target="_blank" rel="noopener">${T('signIn')}</a>${retry('retried')}`,
    none: `<h1>${T('noPartT')}</h1><p>${T('noPartP')}</p>${retry('retry')}`,
    error: `<h1>${T('errT')}</h1><p>${T('errP')}</p>${retry('retry')}` }[gate];
  return `<main id="main" class="gate" tabindex="-1"><div class="card">${b}${body}<div style="margin-top:18px">${langSeg()}</div></div></main>`;
};

/* ---------- render ---------- */
function render(focus) {
  document.documentElement.lang = lang; $('#skip').textContent = t('skip');
  $('#app').innerHTML = A ? shell() : gateView();
  charts();
  if (focus) $(focus)?.focus({preventScroll:true});
}
function toast(msg) { const el = $('#toast'); el.innerHTML = `<p>${esc(msg)}</p>`; if (el.showPopover) { el.popover = 'manual'; if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); } clearTimeout(toast.t); toast.t = setTimeout(() => { if (el.hidePopover && el.matches(':popover-open')) el.hidePopover(); el.innerHTML = ''; }, 6000); }
const errText = e => t(e.kind === 'net' ? 'eNet' : 'eSrv');
function failed(e) { if (e.kind === 'auth') { closeDialog(); A = null; gate = 'auth'; render(); } else toast(errText(e)); }

/* ---------- dialogs ---------- */
let opener = null;
function dialog(title, body, wide) {
  closeDialog(); const a = document.activeElement; opener = a?.dataset?.act ? `[data-act="${a.dataset.act}"]` : a?.dataset?.pay ? `[data-pay="${a.dataset.pay}"]` : a?.dataset?.new ? `[data-new="${a.dataset.new}"]` : opener;
  $('#dialogs').innerHTML = `<dialog class="${wide ? 'wide' : ''}" aria-labelledby="dt"><div class="dh"><h2 id="dt">${T(title)}</h2><button class="icon-btn" data-act="close" aria-label="${T('close')}">${ic('x')}</button></div><div class="db">${body}</div></dialog>`;
  const d = $('dialog'); d.addEventListener('close', () => { if (d.isConnected) { d.remove(); if (opener) $(opener)?.focus({preventScroll:true}); } }); d.showModal(); return d;
}
function closeDialog() { const d = $('dialog'); if (d) d.close(); }
const setErr = (root, id, msg) => { const e = $('#e-'+id, root), i = $('#f-'+id, root); if (e) e.textContent = msg || ''; if (i) { i.toggleAttribute('aria-invalid', !!msg); if (msg) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', 'e-'+id); } } return !msg; };

/* Edit creative */
function editDialog() {
  const base = A.creative.pending || A.creative, draft = {logo:base.logo, url:base.url, tagline_en:base.tagline_en, tagline_fr:base.tagline_fr, file:null}, MAX = 60;
  const left = k => `<small id="n-${k}">${T('chars', {n:MAX - draft[k].length})}</small>`;
  const d = dialog('editT', `<div class="two-col"><form id="edit" novalidate><p class="info">${T('editInfo')}</p>
    ${field('logo', 'logo', `<input id="f-logo" type="file" accept="image/png,image/jpeg,image/webp">`, `<small>${T('logoHint')}</small>`)}
    ${field('tagline_en', 'tagEn', `<input id="f-tagline_en" lang="en" maxlength="${MAX}" value="${esc(draft.tagline_en)}">`, left('tagline_en'))}
    ${field('tagline_fr', 'tagFr', `<input id="f-tagline_fr" lang="fr" maxlength="${MAX}" value="${esc(draft.tagline_fr)}">`, left('tagline_fr'))}
    ${field('url', 'url', `<input id="f-url" type="url" inputmode="url" autocomplete="url" value="${esc(draft.url)}">`)}
    <p class="err" id="e-form" role="alert"></p><div class="acts"><button class="btn gold">${T('submit')}</button><button type="button" class="btn" data-act="close">${T('cancel')}</button></div></form>
    <div><h3 style="margin-bottom:10px">${T('preview')}</h3><div id="ep"></div></div></div>`, true);
  const paint = () => { $('#ep', d).innerHTML = frame(tab, draft); }; paint();
  let blob = null, pick = 0; d.addEventListener('close', () => { if (blob && draft !== A?.creative.pending && A?.creative.pending?.logo !== blob) URL.revokeObjectURL(blob); });
  $('#f-logo', d).onchange = async e => {
    const f = e.target.files[0], me = ++pick; setErr(d, 'logo'); draft.file = null; draft.logo = base.logo; draft.bad = false; if (!f) return paint();
    const fail = k => { if (me !== pick) return; draft.bad = true; setErr(d, 'logo', t(k)); paint(); };
    if (!['image/png','image/jpeg','image/webp'].includes(f.type)) return fail('eType');
    if (f.size > 2*1024*1024) return fail('eSize');
    const u = URL.createObjectURL(f), im = new Image(); im.src = u;
    try { await im.decode(); } catch { URL.revokeObjectURL(u); return fail('eType'); }
    if (me !== pick || !d.isConnected) return URL.revokeObjectURL(u);
    if (im.naturalWidth < 200 || im.naturalHeight < 200) { URL.revokeObjectURL(u); return fail('eDim'); }
    if (blob) URL.revokeObjectURL(blob); blob = u; draft.logo = u; draft.file = f; paint();
  };
  for (const k of ['tagline_en','tagline_fr','url']) $('#f-'+k, d).oninput = e => { draft[k] = e.target.value; const n = $('#n-'+k, d); if (n) n.textContent = t('chars', {n:MAX - e.target.value.length}); setErr(d, k); setErr(d, 'form'); paint(); };
  $('#edit', d).onsubmit = async e => {
    e.preventDefault(); const u = httpsUrl(draft.url);
    const ok = [setErr(d, 'tagline_en', draft.tagline_en.trim() ? '' : t('eReq')), setErr(d, 'tagline_fr', draft.tagline_fr.trim() ? '' : t('eReq')), setErr(d, 'url', u ? '' : t('eUrl')), !draft.bad].every(Boolean);
    if (!ok) return $('[aria-invalid=true]', d)?.focus();
    if (!draft.file && ['url','tagline_en','tagline_fr'].every(k => draft[k].trim() === base[k])) return setErr(d, 'form', t('eSame'));
    const b = $('button.gold', d); b.disabled = true;
    const out = {logo:draft.logo, url:u, tagline_en:draft.tagline_en.trim(), tagline_fr:draft.tagline_fr.trim(), file:draft.file};
    try { const r = await Api.saveCreative(out); A.creative.pending = r.pending || out; closeDialog(); render(); toast(t('submitted')); }
    catch (x) { b.disabled = false; if (x.kind === 'auth') failed(x); else setErr(d, 'form', errText(x)); }
  };
}

/* New placement */
function newDialog(want) {
  const has = (c, k) => A.placements.some(p => p.city === c && p.type === k && p.status !== 'ended'), free = c => TYPES.find(k => !has(c, k));
  const order = [want, market, ...A.plan.cities, ...A.cities].filter(c => c && A.cities.includes(c)), s = {months:1}; s.city = want || order.find(free) || order[0]; s.type = free(s.city);
  const d = dialog('newT', '<form id="nf"></form>'), f = $('#nf', d);
  const paint = focus => { const inP = A.plan.cities.includes(s.city) && left() > 0, price = A.plan.price_cents;
    f.innerHTML = `<label class="fld" for="f-city"><span>${T('where')}</span><select id="f-city" name="city">${A.cities.map(c => `<option value="${esc(c)}"${c===s.city ? ' selected' : ''}>${esc(city(c))}, ${esc(prov(c))}${A.plan.cities.includes(c) ? ` (${T('inPlan')})` : ''}</option>`).join('')}</select></label>
    <fieldset class="fld"><legend>${T('what')}</legend><div class="opts two">${TYPES.map(k => `<label class="opt"><input type="radio" name="type" value="${k}"${k===s.type ? ' checked' : ''}${has(s.city,k) ? ' disabled' : ''}><span>${esc(typeName(k))}<small>${has(s.city,k) ? T('already') : T(k==='event_page' ? 'dEvent' : 'dEmail')}</small></span></label>`).join('')}</div></fieldset>
    ${!s.type ? `<p class="info">${T('allTaken', {c:city(s.city)})}</p>` : `<p class="info">${inP ? T('newInfoIn', {c:city(s.city), d:dt(A.plan.ends_on)}) : T('newInfoOut', {c:city(s.city), p:money(price)})}</p>${inP ? '' : terms('months', s.months)}
    <div class="sum"><span>${T('usesAd')}</span><span>${T('total')} <b>${inP ? T('free') : esc(money(price*s.months))}</b></span></div>
    <div class="${inP ? '' : 'pay'}">${inP ? `<button type="button" class="btn gold" style="width:100%" data-go="included">${T('submit')}</button>` : `<button type="button" class="btn gold" data-go="card">${T('card')}</button><button type="button" class="btn line" data-go="etransfer">${T('etr')}</button>`}</div>${inP ? '' : `<p class="fine">${T('fine')}</p>`}`}`;
    if (focus) $(focus, f)?.focus(); };
  paint();
  f.onsubmit = e => e.preventDefault();
  f.onchange = e => { const {name, value} = e.target; if (name === 'city') { s.city = value; s.type = free(value); paint('#f-city'); } else if (name === 'type') s.type = value; else { s.months = +value; paint(`[name=months][value="${value}"]`); } };
  f.onclick = e => { const b = e.target.closest('[data-go]'); if (b) pay({purpose:'placement', method:b.dataset.go, months:s.months, city:s.city, type:s.type, amount_cents:b.dataset.go === 'included' ? 0 : A.plan.price_cents*s.months}, b); };
}

/* Money. The live server prices and confirms every order; nothing below extends a real plan. */
const addPlacement = o => { const ends = o.method === 'included' ? A.plan.ends_on : isoDate(addMonths(startOfDay(new Date()), o.months)); A.placements.push({id:'n'+Date.now(), type:o.type, city:o.city, status:'pending', ends_on:ends, views:0, clicks:0, daily:[]}); };
const record = (o, status) => A.payments.unshift({date:isoDate(new Date()), kind:o.purpose, type:o.type, city:o.city, months:o.months, amount_cents:o.amount_cents, method:o.method, status});
let paying = false;
async function pay(o, btn) {
  if (paying) return; paying = true; btn.disabled = true;
  o.key = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(); o.lang = lang;
  try {
    const r = await Api.checkout(o);
    if (o.method === 'included') { if (DEMO) addPlacement(o); else A = normal(await Api.account()); closeDialog(); render(); toast(t('addedPending')); }
    else if (o.method === 'card') {
      if (r.demo_card) { const d = dialog('cardT', `<p class="info">${T('cardDemo')}</p><div class="sum"><span>${T('total')}</span><b>${esc(money(o.amount_cents))}</b></div><button class="btn gold" style="width:100%" id="sim">${T('simulate')}</button>`);
        $('#sim', d).onclick = () => { record(o, 'paid'); if (o.purpose === 'renewal') { A.plan.ends_on = extendFrom(A.plan.ends_on, o.months); A.placements.forEach(p => { if (A.plan.cities.includes(p.city)) p.ends_on = A.plan.ends_on; }); A.notifications = A.notifications.filter(n => n.key !== 'n1'); } else addPlacement(o); closeDialog(); render(); toast(o.purpose === 'renewal' ? t('renewed', {d:dt(A.plan.ends_on)}) : t('addedPending')); }; }
      else { const u = stripeUrl(r.checkout_url); if (!u) throw Object.assign(new Error('bad checkout url'), {kind:'srv'}); toast(t('opening')); location.assign(u); return; }
    } else {
      if (!r.reference || !r.send_to || !r.amount_cents) throw Object.assign(new Error('bad transfer'), {kind:'srv'});
      record({...o, amount_cents:r.amount_cents}, 'awaiting'); if (o.purpose === 'placement' && DEMO) addPlacement(o); render();
      const row = (k, v) => `<div class="copy"><div><small>${T(k)}</small><b>${esc(v)}</b></div><button class="btn" data-copy="${esc(v)}">${T('copy')}<span class="sr"> ${T(k)}</span></button></div>`;
      dialog('etrT', `<p class="info">${T('etrInfo')}${DEMO ? ` <b>${T('etrDemo')}</b>` : ''}</p>${row('sendTo', r.send_to)}${row('amount', (r.amount_cents/100).toFixed(2))}${row('ref', r.reference)}<div class="acts"><button class="btn gold" data-act="close">${T('done')}</button></div>`);
    }
  } catch (e) { btn.disabled = false; failed(e); }
  finally { paying = false; if (btn.isConnected) btn.disabled = false; }
}

/* ---------- events ---------- */
const closeMenus = except => $$('.menu').forEach(m => { if (m !== except && !m.hidden) { m.hidden = true; $(`[data-pop="${m.id}"]`).setAttribute('aria-expanded', 'false'); } });
const drawer = on => { const s = $('#side'); if (!s) return; s.classList.toggle('open', on); $('.scrim').classList.toggle('open', on); $('.burger').setAttribute('aria-expanded', on); if (on) $('a', s).focus(); };
const ACT = { new:() => newDialog(), edit:editDialog, close:closeDialog, menu:() => drawer(!$('#side').classList.contains('open')), retry:boot };
document.addEventListener('click', async e => {
  const el = e.target.closest('button,a,tr[data-row],dialog'), ds = el?.dataset || {};
  if (el?.tagName === 'DIALOG' && e.target === el) { const r = el.getBoundingClientRect(); if ((e.clientX || e.clientY) && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closeDialog(); return; }
  if (!e.target.closest('.menu')) closeMenus(ds.pop && document.getElementById(ds.pop));
  if (ds.pop) { const m = document.getElementById(ds.pop); m.hidden = !m.hidden; el.setAttribute('aria-expanded', String(!m.hidden));
    if (ds.pop === 'nt' && !m.hidden && A.notifications.some(n => n.unread)) { A.notifications.forEach(n => n.unread = false); $('i', el)?.remove(); el.setAttribute('aria-label', t('bell')); Api.readNotifications().catch(() => {}); } }
  else if (ds.lang) { lang = ds.lang; store.set('pe_lang', lang); store.set('plang', lang); render(`[data-lang="${lang}"]`); }
  else if (ds.market) { market = ds.market; render('[data-pop="mk"]'); }
  else if (ds.tab) setTab(ds.tab);
  else if (ds.new) newDialog(ds.new);
  else if (ds.pay) pay({purpose:'renewal', method:ds.pay, months:term, amount_cents:A.plan.price_cents*term}, el);
  else if (ds.copy) { try { await navigator.clipboard.writeText(ds.copy); toast(t('copied')); } catch { toast(t('copyFail')); } }
  else if (ds.act) ACT[ds.act]();
  else { const row = e.target.closest('tr[data-row]'); if (row) { const id = row.dataset.row; open = open === id ? null : id; const y = scrollY; render(`[data-row="${CSS.escape(id)}"] .exp`); scrollTo(0, y); } else if (el?.closest('.side')) drawer(false); }
});
function setTab(k) { tab = k; const s = $('#prev'); if (!s) return; s.innerHTML = frame(tab, A.creative); s.setAttribute('aria-labelledby', 'tab-'+k); $$('[data-tab]').forEach(b => { const on = b.dataset.tab === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) b.focus(); }); }
document.addEventListener('change', e => { if (e.target.name === 'term') { term = +e.target.value; $('#newEnd').textContent = dt(extendFrom(A.plan.ends_on, term)); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const m = $$('.menu').find(x => !x.hidden); if (m) { closeMenus(); $(`[data-pop="${m.id}"]`).focus(); } else if ($('#side')?.classList.contains('open')) { drawer(false); $('.burger').focus(); } }
  if (e.target.dataset?.tab && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); setTab(TYPES.find(k => k !== tab)); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'support') return; e.preventDefault(); const f = e.target, b = $('button', f), v = {subject:f.subject.value.trim(), message:f.message.value.trim(), lang};
  if (![setErr(f, 'subject', v.subject ? '' : t('eReq')), setErr(f, 'message', v.message ? '' : t('eReq'))].every(Boolean)) return $('[aria-invalid=true]', f).focus();
  b.disabled = true; try { await Api.support(v); if (!DEMO) f.reset(); toast(t(DEMO ? 'sentDemo' : 'sent')); } catch (x) { failed(x); } b.disabled = false;
});
const fromHash = () => { const h = location.hash.slice(1); return VIEWS.includes(h) ? h : null; };
addEventListener('hashchange', () => { const v = fromHash() || (location.hash ? null : 'overview'); if (v && v !== view) { view = v; open = null; if (A) { closeDialog(); render('#main'); scrollTo(0, 0); } } });

/* ---------- start ---------- */
const normal = a => ({...a, placements:a.placements || [], events:a.events || [], payments:a.payments || [], notifications:a.notifications || [], cities:a.cities || Object.keys(CITIES), plan:{terms:[1,3,6], ...a.plan}});
async function boot() {
  gate = 'loading'; A = null; render();
  try { A = normal(await Api.account()); if (!A.plan.cities?.includes(market)) market = A.plan.cities?.[0] || A.cities[0]; }
  catch (e) { A = null; gate = {auth:'auth', none:'none'}[e.kind] || 'error'; }
  view = fromHash() || 'overview'; render();
  const p = qs.get('payment'); if (A && (p === 'success' || p === 'cancelled')) { toast(t(p === 'success' ? 'payBack' : 'payCancel')); qs.delete('payment'); window.history.replaceState(null, '', location.pathname + (qs.size ? '?' + qs : '') + location.hash); }
}
boot();
}
