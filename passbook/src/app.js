/* ===== helpers ===== */
var ICON = {
  ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.500a2.500 2.500 0 0 0 0-5z"/><path d="M14 6v2M14 11v2M14 16v2"/>',
  heart: '<path d="M12 20s-7.500-4.600-9-9.300C2 7.500 4 5 6.800 5c2 0 3.800 1.100 5.200 3.100C13.400 6.100 15.200 5 17.200 5 20 5 22 7.500 21 10.700 19.500 15.400 12 20 12 20z"/>',
  users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2.200.8 3.500 2.800 3.500 5.500"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.500" cy="8.500" r="1.700"/><path d="M21 15l-5-5L5 21"/>',
  camera: '<path d="M4 7h3l1.800-2.500h6.400L17 7h3a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 4 7z"/><circle cx="12" cy="13" r="3.500"/>',
  clock: '<path d="M3 12a9 9 0 1 0 3-6.700L3 8"/><path d="M3 3v5h5M12 7v5l3.500 2"/>',
  user: '<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="10" r="3"/><path d="M6.500 18.800c.8-2.300 2.900-3.300 5.500-3.300s4.700 1 5.500 3.300"/>',
  help: '<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="12" r="4"/><path d="M5.300 5.300l3.900 3.900M14.800 14.800l3.900 3.900M18.700 5.300l-3.900 3.900M9.200 14.800l-3.900 3.900"/>',
  pin: '<path d="M12 21.500s-7-6.200-7-11.500a7 7 0 0 1 14 0c0 5.300-7 11.500-7 11.500z"/><circle cx="12" cy="10" r="2.500"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15 6 9zM10 20a2.200 2.200 0 0 0 4 0"/>',
  down: '<path d="M6 9.500l6 6 6-6"/>', left: '<path d="M14.500 6l-6 6 6 6"/>', right: '<path d="M9.500 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  spark: '<path d="M11 4l1.700 4.800L17.500 10.500l-4.800 1.700L11 17l-1.700-4.800L4.500 10.500l4.800-1.700zM19 3v4M17 5h4M19 16v4M17 18h4"/>',
  swap: '<path d="M4 8h15M15.500 4.500L19 8l-3.500 3.500M20 16H5M8.500 12.500L5 16l3.500 3.500"/>',
  dl: '<path d="M12 3.500v11M7.500 10.500L12 15l4.500-4.500M4 16.500V19a1.500 1.500 0 0 0 1.500 1.500h13A1.500 1.500 0 0 0 20 19v-2.500"/>',
  up: '<path d="M12 15V3.500M7.500 7.500L12 3l4.500 4.500M5 11v8a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-8"/>',
  eye: '<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>',
  dots: '<circle cx="5" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="19" cy="12" r="1.300"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', out: '<path d="M14 4H6a1.500 1.500 0 0 0-1.500 1.500v13A1.500 1.500 0 0 0 6 20h8M10 12h11M17.500 8.500L21 12l-3.500 3.500"/>'
};
function ico(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
var LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(45 20 20)" fill="#E5B84B"><rect x="13" y="1" width="4" height="10" rx="2"/><rect x="23" y="1" width="4" height="10" rx="2"/><path d="M9 11h22v6a11 11 0 0 1-22 0z"/><rect x="18" y="27" width="4" height="12" rx="2"/></g><path d="M22.500 13l-7 9h4l-2 7 7.500-9.500h-4z" fill="#0F1218"/></svg>';
var WALLET = {
  apple: '<svg viewBox="0 0 28 22" aria-hidden="true"><rect width="28" height="22" rx="4" fill="#EDEBE4"/><path d="M2 7h24V5a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3z" fill="#4AA8E0"/><path d="M2 10.500h24V7H2z" fill="#F2B632"/><path d="M2 14h24v-3.500H2z" fill="#5DB65A"/><path d="M2 12.500h7c1.500 0 1.500 3 5 3s3.500-3 5-3h7V17a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#EDEBE4"/></svg>',
  google: '<svg viewBox="0 0 28 22" aria-hidden="true"><rect x="1" y="1" width="26" height="14" rx="4" fill="#34A853"/><rect x="1" y="4" width="26" height="14" rx="4" fill="#FBBC04"/><rect x="1" y="7" width="26" height="13" rx="4" fill="#EA4335"/><path d="M1 10.500l15 5.500c4 1.300 8 .5 11-2v4a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z" fill="#4285F4"/></svg>'
};
function $(id) { return document.getElementById(id); }
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function pick(v) { return v && typeof v === 'object' ? v[S.lang] : v; }
function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] != null ? o[k] : m; }); }
/* Plain text. Callers put it through esc() unless it goes to textContent. */
function t(k, o) {
  var s = TEXT[S.lang][k];
  if (Array.isArray(s)) { s = s[S.lang === 'fr' ? (o.n > 1 ? 1 : 0) : (o.n === 1 ? 0 : 1)]; }
  return fill(s, o);
}
function T(k, o) { return esc(t(k, o)); }
function store(k, v) {
  try { if (v === undefined) { return localStorage.getItem(k); } localStorage.setItem(k, v); } catch (e) { /* private mode */ }
  return null;
}
function loc() { return S.lang === 'fr' ? 'fr-CA' : 'en-CA'; }

/* ===== dates: always the event's own clock, always with its zone ===== */
var ZONES = [
  [/calgary|edmonton|red deer|lethbridge|airdrie|banff|mcmurray|grande prairie|^ab$|alberta/i, 'America/Edmonton'],
  [/vancouver|surrey|burnaby|richmond|victoria|kelowna|^bc$|british columbia/i, 'America/Vancouver'],
  [/winnipeg|^mb$|manitoba/i, 'America/Winnipeg'], [/regina|saskatoon|^sk$|saskatchewan/i, 'America/Regina'],
  [/halifax|moncton|fredericton|^n[sb]$|nova scotia|new brunswick/i, 'America/Halifax'],
  [/ottawa|gatineau|toronto|north york|scarborough|brampton|mississauga|hamilton|windsor|kingston|montr|laval|longueuil|qu[eé]bec|chicoutimi|sherbrooke|val d|^on$|ontario|^qc$|new york|^ny$|atlanta/i, 'America/Toronto']
];
var ABBR = {
  en: { 'America/Edmonton': 'MT', 'America/Vancouver': 'PT', 'America/Winnipeg': 'CT', 'America/Regina': 'CT', 'America/Halifax': 'AT', 'America/Toronto': 'ET', 'America/New_York': 'ET' },
  fr: { 'America/Edmonton': 'HR', 'America/Vancouver': 'HP', 'America/Winnipeg': 'HC', 'America/Regina': 'HC', 'America/Halifax': 'HA', 'America/Toronto': 'HE', 'America/New_York': 'HE' }
};
function zone(x) {
  if (x.tz) { return x.tz; }
  var hit;
  [x.city, x.region].some(function (v) { return v && ZONES.some(function (z) { if (z[0].test(v)) { hit = z[1]; } return hit; }); });
  return hit || '';
}
function dayOf(x) { return new Date((x.date || '1970-01-01') + 'T12:00:00Z'); }
function day(x, long) {
  if (!x.date) { return ''; }
  var o = { month: 'short', day: S.lang === 'fr' ? 'numeric' : '2-digit', timeZone: 'UTC' };
  if (long) { o.year = 'numeric'; } else { o.weekday = 'short'; }
  return new Intl.DateTimeFormat(S.lang === 'fr' ? 'fr-CA' : 'en-US', o).format(dayOf(x));
}
function hour(x) {
  if (!/^\d\d:\d\d/.test(x.time || '')) { return ''; }
  var h = +x.time.slice(0, 2), m = x.time.slice(3, 5), z = zone(x), ab = z ? ABBR[S.lang][z] || z.split('/').pop().replace(/_/g, ' ') : t('localTime');
  return (S.lang === 'fr' ? h + ' h ' + m : (h % 12 || 12) + ':' + m + (h < 12 ? ' AM' : ' PM')) + ' ' + ab;
}
function when(x) { return [day(x), hour(x)].filter(Boolean).join(' • '); }
/* Whole days between today and the event, both read in the event's zone. A late night runs until noon the next day. */
function daysTo(x) {
  function ymd(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: zone(x) || undefined, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
  var now = Backend.now(), gap = function (d) { return Math.round((Date.parse(x.date) - Date.parse(ymd(d))) / 864e5); };
  if (!x.date) { return 9999; }
  var n = gap(now);
  return n === -1 && gap(new Date(now - 432e5)) === 0 ? 0 : n;
}
function countdown(n) { return n <= 0 ? t('today') : n === 1 ? t('tomorrow') : t('inDays', { n: n }); }
function whenHtml(x) { return [day(x), hour(x)].filter(Boolean).map(function (s) { return '<span class="nb">' + esc(s) + '</span>'; }).join(' • '); }
function money(n) { return n === 0 ? t('free') : (S.lang === 'fr' ? String(n % 1 ? n.toFixed(2) : n).replace('.', ',') + ' $ CAD' : '$' + (n % 1 ? n.toFixed(2) : n) + ' CAD'); }
function short(n) { return new Intl.NumberFormat(S.lang === 'fr' ? 'fr-CA' : 'en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n); }

/* ===== state ===== */
var CITIES = [['Calgary', 'AB'], ['Edmonton', 'AB'], ['Ottawa', 'ON'], ['Toronto', 'ON'], ['Montréal', 'QC'], ['Québec City', 'QC'], ['Vancouver', 'BC']];
var VIEWS = [['tickets', 'navTickets', 'ticket'], ['saved', 'navSaved', 'heart'], ['organizers', 'navOrgs', 'users'], ['photos', 'navPhotos', 'image'], ['orders', 'navOrders', 'clock'], ['profile', 'navProfile', 'user']];
var S = { lang: store('plang') === 'fr' ? 'fr' : 'en', view: 'tickets', city: '', d: null, gate: null, gallery: null };
var SUPPORT = 'mailto:hello@plugservices.ca', SITE = 'https://plugservices.ca';

function upcoming() { return S.d.tickets.filter(function (x) { return daysTo(x) >= 0; }).sort(function (a, b) { return !!a.moved - !!b.moved || ((a.date + a.time) < (b.date + b.time) ? -1 : 1); }); }
function active() { return upcoming().filter(function (x) { return !x.moved; }); }
function past() { return S.d.tickets.filter(function (x) { return daysTo(x) < 0; }); }
function following() { return S.d.follows.filter(function (o) { return !o.off; }); }
function fold(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function cityLabel(c) { var f = CITIES.filter(function (x) { return x[0] === c; })[0]; return S.lang === 'fr' && c === 'Québec City' ? 'Québec, QC' : f ? f.join(', ') : c; }
function cityName(c) { return S.lang === 'fr' && c === 'Québec City' ? 'Québec' : c; }
function eventsIn(c) {
  var names = following().map(function (o) { return fold(o.name); });
  return S.d.events.filter(function (e) {
    return !e.off && fold(e.city) === fold(c) && daysTo(e) >= 0 && !S.d.tickets.some(function (x) { return fold(x.event) === fold(e.title) && x.date === e.date; });
  }).map(function (e) { e.why = names.indexOf(fold(e.org)) >= 0; return e; })
    .sort(function (a, b) { return (b.why - a.why) || (a.date < b.date ? -1 : 1); });
}

/* ===== pieces ===== */
function qr(code) {
  /* The organizer's scanner opens this address, so the payload must stay exactly like this. */
  var q = qrcode(0, 'M'); q.addData('https://organizer.plugservices.ca/?checkin=' + encodeURIComponent(code)); q.make();
  var n = q.getModuleCount(), p = '', r, c, k;
  for (r = 0; r < n; r++) { for (c = 0; c < n; c++) { if (q.isDark(r, c)) { for (k = c; k < n && q.isDark(r, k); k++) { /* run */ } p += 'M' + (c + 2) + ' ' + (r + 2) + 'h' + (k - c) + 'v1h-' + (k - c) + 'z'; c = k; } } }
  return '<span class="qr"><svg viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" aria-hidden="true"><path fill="#fff" d="M0 0h' + (n + 4) + 'v' + (n + 4) + 'H0z"/><path fill="#000" d="' + p + '"/></svg></span>';
}
function initials(n) { return esc(String(n || '?').split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase()); }
function badge(o) {
  return '<span class="badge" style="background:' + (o.tint || '#2A3040') + '">' + (o.svg || (o.img ? '<img src="' + esc(o.img) + '" alt="">' : initials(o.name))) + '</span>';
}
function avatar(cls) { var m = S.d.me; return '<span class="ava ' + (cls || '') + '">' + (m.photo ? '<img src="' + esc(m.photo) + '" alt="">' : initials(m.name)) + '</span>'; }
function langPill() {
  return '<div class="lang" role="group" aria-label="' + T('language') + '">' + ['en', 'fr'].map(function (l) {
    return '<button data-act="lang" data-v="' + l + '" id="lang-' + l + '" lang="' + l + '" aria-label="' + (l === 'en' ? 'English' : 'Français') + '" aria-pressed="' + (S.lang === l) + '">' + l.toUpperCase() + '</button>';
  }).join('') + '</div>';
}
function brand() { return '<a class="brand" href="#tickets" data-act="go" data-v="tickets" aria-label="PlugServices.ca — ' + T('portal') + '">' + LOGO + '<span>PlugServices.ca<em> — ' + T('portal') + '</em></span></a>'; }
function locBtn(id) { return '<button class="btn loc" id="' + id + '" data-act="pop" data-v="loc" aria-haspopup="menu" aria-expanded="false">' + ico('pin') + '<span><i>' + T('near') + (S.lang === 'fr' ? ' : ' : ': ') + '</i>' + esc(cityLabel(S.city)) + '</span>' + ico('down') + '</button>'; }
function exploreBtn() { return '<a class="btn gold explore" href="' + SITE + '/events" target="_blank" rel="noopener">' + ico('spark') + T('explore') + '</a>'; }
function poster(x) {
  if (!x.poster) { return x.img ? '<div class="poster"><img src="' + esc(x.img) + '" alt=""></div>' : '<div class="poster" style="display:grid;place-items:center;color:var(--gold)">' + ico('ticket') + '</div>'; }
  var gala = x.poster.cls === 'gala', serif = 'Didot,Georgia,serif', id = 'pg-' + x.id;
  function word(w, y, size, width, font, color, weight) { return '<text x="50" y="' + y + '" text-anchor="middle" textLength="' + width + '" lengthAdjust="spacingAndGlyphs" font-size="' + size + '" font-family="' + font + '" font-weight="' + weight + '" fill="' + color + '">' + esc(w) + '</text>'; }
  return '<div class="poster ' + x.poster.cls + '" aria-hidden="true"><img src="' + esc(x.img) + '" alt=""><svg class="ltr" viewBox="0 0 100 153.300" preserveAspectRatio="none"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
    (gala ? '<stop offset=".42" stop-color="#F6F2EC" stop-opacity="0"/><stop offset=".62" stop-color="#F6F2EC"/>' : '<stop offset=".18" stop-color="#150C06"/><stop offset=".45" stop-color="#150C06" stop-opacity="0"/><stop offset=".7" stop-color="#150C06" stop-opacity="0"/><stop offset=".94" stop-color="#150C06"/>') + '</linearGradient></defs><rect width="100" height="153.300" fill="url(#' + id + ')"/>' +
    (gala ? word(x.poster.lines[0], 98, 17, 74, serif, '#1B1814', 600) + word(x.poster.lines[1], 113, 17, 84, serif, '#1B1814', 600) + word(x.poster.lines[2], 128, 17, 44, serif, '#1B1814', 600) + word(x.poster.small, 142, 6.500, 72, 'inherit', '#1B1814', 700) :
      word(x.poster.lines[0], 25, 21, 88, 'inherit', '#FFD57A', 800) + word(x.poster.lines[1], 45, 21, 74, 'inherit', '#FFD57A', 800) + word(x.poster.small, 143, 13, 44, 'inherit', '#fff', 800)) + '</svg></div>';
}
function empty(h, p, btn) { return '<div class="empty"><b>' + T(h, { city: cityName(S.city) }) + '</b><p>' + T(p) + '</p>' + (btn || '') + '</div>'; }

function pass(x, first) {
  var place = [x.venue, first && !x.region ? '' : [x.city, x.region].filter(Boolean).join(', ')].filter(Boolean).join(' • '), off = x.moved;
  function act(a, icon, label) { return '<button class="btn" data-act="' + a + '" data-v="' + esc(x.id) + '" id="' + a + '-' + esc(x.id) + '">' + ico(icon) + T(label) + '</button>'; }
  return '<article class="card pass' + (first ? ' next' : '') + '" aria-label="' + esc(x.event) + '"><div class="in"><div class="body">' + poster(x) +
    '<div class="t">' + (first ? '<span class="pill gold">' + T('next') + ' • ' + esc(countdown(daysTo(x))) + '</span>' : '') +
    '<h3>' + esc(x.event) + '</h3><p class="meta">' + whenHtml(x) + '</p>' + (place ? '<p class="meta">' + esc(place) + '</p>' : '') +
    (x.type ? '<span class="pill type">' + esc(pick(x.type)) + '</span>' : '') + (x.used ? '<span class="pill gold">' + T('checkedIn') + '</span>' : '') +
    (x.dress ? '<p class="dress"><b>' + T('dress') + (S.lang === 'fr' ? ' :' : ':') + '</b> ' + esc(pick(x.dress)) + '</p>' : '') + '</div>' +
    '<div class="stubslot"><button class="stub' + (off ? ' off' : '') + '" data-act="qr" data-v="' + esc(x.id) + '" id="qr-' + esc(x.id) + '"' + (off ? ' disabled' : '') + ' aria-label="' + T('showQr', { event: x.event }) + '">' + qr(x.code) +
    '<span class="cap"><b>#' + esc(x.code) + '</b><span>' + T('tapQr') + '</span></span></button></div></div>' +
    (off ? '<p class="moved">' + ico('check') + '<span>' + T('tMoved', { name: x.moved }) + '</span></p>' :
      (first && Backend.wallet ? '<div class="wal">' + [['apple', 'Apple Wallet'], ['google', 'Google Wallet']].map(function (w) { return '<button data-act="wallet" data-v="' + w[0] + '" id="w-' + w[0] + '">' + WALLET[w[0]] + '<span><small>' + T('addTo') + '</small>' + w[1] + '</span></button>'; }).join('') + '</div>' : '') +
      '<div class="acts">' + (x.online ? '<a class="btn gold" href="' + esc(x.online) + '" target="_blank" rel="noopener">' + T('join') + '</a>' : '') +
      (first ? act('move', 'swap', 'transfer') + act('receipt', 'dl', 'receipt') : act('qr2', 'eye', 'view') + act('move', 'swap', 'transferFriend')) + '</div>') +
    '</div></article>';
}
function eventCard(e) {
  var on = S.d.saved.indexOf(e.slug) >= 0;
  return '<article class="ev"><button class="icon heart" data-act="save" data-v="' + esc(e.slug) + '" id="save-' + esc(e.slug) + '" aria-pressed="' + on + '" aria-label="' + T('save', { event: e.title }) + '">' + ico('heart') + '</button>' +
    '<div class="im">' + (e.img ? '<img src="' + esc(e.img) + '" alt="" loading="lazy">' : '') + '</div><div class="t"><h3>' + esc(e.title) + '</h3><p class="meta">' + whenHtml(e) + '</p>' + (e.why ? '<p class="why">' + T('why') + '</p>' : '') +
    '<p class="price">' + (e.price == null ? '' : (e.many && e.price ? T('from') + ' ' : '') + esc(money(e.price))) + '</p>' +
    (e.link ? '<a class="btn gold sm" href="' + esc(e.link) + '" target="_blank" rel="noopener">' + T('get') + '</a>' : '<button class="btn gold sm" data-act="sample">' + T('get') + '</button>') + '</div></article>';
}
function orgRow(o) {
  var note = pick(o.note) || (o.next ? t('newEvent', { event: o.next }) : o.since ? t('since', { date: day({ date: String(o.since).slice(0, 10) }, true) }) : '');
  var name = o.page ? '<a href="' + esc(o.page) + '" target="_blank" rel="noopener" style="color:inherit">' + esc(o.name) + '</a>' : esc(o.name);
  return '<li class="org">' + badge(o) + '<div class="n"><b>' + name + '</b><span' + (o.hot || o.next ? ' class="hot"' : '') + '>' + esc(note) + '</span></div>' +
    '<button class="btn sm fol" data-act="follow" data-v="' + esc(o.id) + '" id="fol-' + esc(o.id) + '" aria-pressed="' + !o.off + '" aria-label="' + T(o.off ? 'follow' : 'following') + ' ' + esc(o.name) + '">' + T(o.off ? 'follow' : 'following') + '</button></li>';
}
function memories() {
  var g = S.d.galleries[0], ph = S.d.photosFor === (g && g.slug) ? S.d.photos : null, grid;
  if (!g) { return empty('noPhotos', 'noPhotosP'); }
  if (!ph) {
    if (S.d.photosFor === undefined) { S.d.photosFor = null; Backend.gallery(g).catch(function () { return []; }).then(function (r) { S.d.photosFor = g.slug; S.d.photos = r; render(); }); }
    ph = g.photos || [];
  }
  ph = ph.length ? ph.slice(0, 6) : g.cover ? [{ thumb: g.cover }] : [];
  grid = ph.map(function (p, i) { return '<button class="ph" data-act="photo" data-g="' + esc(g.slug) + '" data-v="' + i + '" aria-label="' + T('openPhoto', { n: i + 1 }) + '"><img src="' + esc(p.thumb) + '" alt="" loading="lazy"></button>'; }).join('');
  return '<div class="card mem"><button class="ban" data-act="gal" data-v="' + esc(g.slug) + '">' + ico('spark') + '<span>' + T('ready', { event: g.title }) + '</span></button><div class="grid">' + grid +
    (Backend.bulk ? '<button class="btn dl" data-act="bulk" data-v="' + esc(g.slug) + '" id="bulk">' + ico('dl') + T('dlAll') + '</button>' : '<button class="btn dl" data-act="gal" data-v="' + esc(g.slug) + '" id="bulk">' + ico('image') + T('openGallery') + '</button>') + '</div>' +
    '<div class="spon">' + (g.sponsor ? badge(g.sponsor) + '<div class="who">' + T('sponsored') + '<b>' + (g.sponsor.url ? '<a href="' + esc(g.sponsor.url) + '" target="_blank" rel="noopener sponsored" style="color:inherit">' + esc(g.sponsor.name) + '</a>' : esc(g.sponsor.name)) + '</b></div>' : '<div class="who"><b>' + esc(day(g)) + '</b></div>') +
    (g.views ? '<span class="v">' + T('views', { n: short(g.views) }) + '</span>' : '') + '<button class="btn sm" data-act="share" data-v="' + esc(g.slug) + '" id="share">' + ico('up') + T('share') + '</button></div></div>';
}

/* ===== views ===== */
var PAGE = {
  tickets: function () {
    var up = upcoming(), next = active()[0], old = past(), d = S.d, rec = eventsIn(S.city), fol = following().length, n = active().length;
    function stat(icon, key, count, v) { return '<button data-act="go" data-v="' + v + '">' + ico(icon) + T(key, { n: count }) + '</button>'; }
    return '<div class="hello"><h1>' + (d.me.first ? T('welcome', { name: d.me.first }) : T('welcomeNoName')) + '</h1><p>' + T('passbook') + '</p></div>' +
      '<div class="stats">' + stat('ticket', 'sTickets', n, 'tix') + '<i></i>' + stat('users', 'sOrgs', fol, 'organizers') + '<i></i>' + stat('camera', 'sGals', d.galleries.length, 'photos') + '</div>' +
      '<div class="row a"><section class="col" id="tix" aria-labelledby="h-tix"><h2 class="h2" id="h-tix">' + T('upcoming') + '</h2>' +
      (up.length ? '<div class="passes' + (up.length === 1 ? ' one' : '') + '">' + up.map(function (x) { return pass(x, x === next); }).join('') + '</div>' : empty('noTickets', 'noTicketsP', exploreBtn())) +
      '</section><section class="col" aria-labelledby="h-mem"><h2 class="h2" id="h-mem">' + T(d.galleriesMine === false ? 'latestPhotos' : 'memories') + '</h2>' + memories() + '</section></div>' +
      '<div class="row b"><section class="card panel" aria-labelledby="h-rec"><header><h2 id="h-rec">' + T('rec', { city: cityName(S.city) }) + '</h2><a class="link" href="' + SITE + '/events" target="_blank" rel="noopener">' + T('viewAll') + '</a></header>' +
      (rec.length ? '<div class="evs">' + rec.slice(0, 4).map(eventCard).join('') + '</div>' : empty('noRec', 'noRecP')) + '</section>' +
      '<section class="card panel" aria-labelledby="h-org"><header><h2 id="h-org">' + T('orgs') + '</h2><button class="link" data-act="go" data-v="organizers">' + T('viewAll') + '</button></header>' +
      (d.follows.length ? '<ul class="short">' + d.follows.slice(0, 5).map(orgRow).join('') + '</ul>' : empty('noOrgs', 'noOrgsP')) + '</section></div>' +
      (old.length ? '<details class="past" id="past"><summary>' + T('past', { n: old.length }) + ico('down') + '</summary><ul>' + old.map(function (x) { return '<li><b>' + esc(x.event) + '</b><span>' + esc(day(x, true)) + '</span><span>' + esc(pick(x.type)) + '</span></li>'; }).join('') + '</ul></details>' : '');
  },
  saved: function () {
    var list = S.d.events.filter(function (e) { return S.d.saved.indexOf(e.slug) >= 0; });
    return head('navSaved', 'savedP') + (list.length ? '<div class="evs">' + list.map(eventCard).join('') + '</div>' : empty('noSaved', 'noSavedP', exploreBtn()));
  },
  organizers: function () {
    return head('navOrgs', 'orgsP') + (S.d.follows.length ? '<div class="card panel" style="max-width:760px"><ul>' + S.d.follows.map(orgRow).join('') + '</ul></div>' : empty('noOrgs', 'noOrgsP', '<a class="btn gold" href="' + SITE + '/organizers" target="_blank" rel="noopener">' + T('findOrgs') + '</a>'));
  },
  photos: function () {
    var g = S.gallery && S.d.galleries.filter(function (x) { return x.slug === S.gallery; })[0];
    if (!g) {
      return head('navPhotos', 'photosP') + (S.d.galleries.length ? '<div class="gals">' + S.d.galleries.map(function (x) {
        return '<button class="card gal" data-act="gal" data-v="' + esc(x.slug) + '" id="gal-' + esc(x.slug) + '"><span class="cv" style="display:block">' + (x.cover ? '<img src="' + esc(x.cover) + '" alt="" loading="lazy">' : '') + '</span><span class="tx"><b>' + esc(x.title) + '</b><span>' + esc([day(x, true), x.city, x.count ? t('photosN', { n: x.count }) : ''].filter(Boolean).join(' • ')) + '</span></span></button>';
      }).join('') + '</div>' : empty('noPhotos', 'noPhotosP'));
    }
    return '<button class="link" data-act="gal" data-v="">' + ico('left') + T('backGals') + '</button><div class="vhead"><h1>' + esc(g.title) + '</h1><p>' + esc([day(g, true), g.city].filter(Boolean).join(' • ')) + '</p></div>' +
      '<div class="ghead">' + (Backend.bulk ? '<button class="btn gold" data-act="bulk" data-v="' + esc(g.slug) + '" id="bulk">' + ico('dl') + T('dlAll') + '</button>' : '<a class="btn gold" href="' + esc(Backend.galleryUrl(g)) + '" target="_blank" rel="noopener">' + ico('image') + T('openGallery') + '</a>') +
      '<button class="btn" data-act="share" data-v="' + esc(g.slug) + '" id="share">' + ico('up') + T('share') + '</button></div>' +
      (S.shots ? '<div class="phs">' + S.shots.map(function (p, i) { return '<button class="ph" data-act="photo" data-g="' + esc(g.slug) + '" data-v="' + i + '" aria-label="' + T('openPhoto', { n: i + 1 }) + '"><img src="' + esc(p.thumb) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '<div class="load"><div><div class="spin"></div></div></div>');
  },
  orders: function () {
    return head('navOrders', 'ordersP') + (S.d.orders.length ? '<ul class="ords">' + S.d.orders.map(function (o) {
      return '<li class="card ord"><div class="n"><b>' + esc(o.items) + '</b><span>' + T('order', { no: o.no }) + ' • ' + esc(day({ date: String(o.date).slice(0, 10) }, true)) + ' • ' + esc(pick(o.status)) + '</span></div><span class="p">' + esc(o.total) + '</span><button class="btn sm" data-act="order" data-v="' + esc(o.no) + '" id="ord-' + esc(o.no) + '">' + ico('dl') + T('viewReceipt') + '</button></li>';
    }).join('') + '</ul>' : empty('noOrders', 'noOrdersP'));
  },
  profile: function () {
    return head('navProfile', 'profileP') + '<div class="card" style="max-width:660px;padding:20px 24px;display:flex;gap:14px;align-items:center;margin-bottom:18px">' + avatar('lg') + '<div style="min-width:0"><b>' + esc(S.d.me.name) + '</b><div style="color:var(--dim);overflow-wrap:anywhere">' + esc(S.d.me.email) + '</div></div></div>' +
      (S.d.prefs ? prefsForm(S.d.prefs) : '') + '<div class="ghead" style="margin-top:20px"><button class="btn" data-act="out">' + ico('out') + T('signOut') + '</button>' + (Backend.signOutAll ? '<button class="btn" data-act="outall">' + T('signOutAll') + '</button>' : '') + '</div>';
  }
};
function head(h, p) { return '<div class="vhead"><h1>' + T(h) + '</h1><p>' + T(p) + '</p></div>'; }
function prefsForm(p) {
  function sw(n, a, b, on, lock) { return '<label class="sw"><span>' + T(a) + '<small>' + T(b) + '</small></span><input type="checkbox" role="switch" name="' + n + '"' + (on ? ' checked' : '') + (lock ? ' disabled' : '') + '></label>'; }
  var names = CITIES.map(function (c) { return c[0]; }); if (p.city && names.indexOf(p.city) < 0) { names.push(p.city); }
  return '<form class="card form" data-form="prefs">' + '<label class="fld">' + T('city') + '<select name="city" id="p-city"><option value="">' + T('anyCity') + '</option>' + names.map(function (c) { return '<option value="' + esc(c) + '"' + (c === p.city ? ' selected' : '') + '>' + esc(cityName(c)) + '</option>'; }).join('') + '</select></label>' +
    sw('newsletter', 'news', 'newsP', p.newsletter) + sw('follow_emails', 'folMail', 'folMailP', p.follow_emails) + sw('reminders', 'rem', 'remP', true, true) +
    '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button class="btn gold" type="submit">' + T('saveBtn') + '</button><span class="msg" role="status"></span></div></form>';
}

/* ===== page frame ===== */
function notes() {
  var out = [], d = S.d;
  active().slice(0, 3).forEach(function (x) { var n = daysTo(x); if (n <= 7) { out.push({ k: 'soon-' + x.id + '-' + n, i: 'ticket', s: t('nSoon', { event: x.event, when: countdown(n) }), go: 'tickets' }); } });
  d.tickets.forEach(function (x) { if (x.moved) { out.push({ k: 'mv-' + x.code, i: 'swap', s: t('nMoved', { code: '#' + x.code, name: x.moved }), go: 'tickets' }); } });
  if (d.galleriesMine !== false && d.galleries[0]) { out.push({ k: 'gal-' + d.galleries[0].slug, i: 'camera', s: t('nGal', { event: d.galleries[0].title }), gal: d.galleries[0].slug }); }
  following().forEach(function (o) { if (o.hot || o.next) { out.push({ k: 'org-' + o.id + '-' + (o.next || ''), i: 'users', s: t('nOrg', { name: o.name }), go: 'organizers' }); } });
  return out;
}
function seen() { try { return JSON.parse(store('plug_pb_seen') || '[]'); } catch (e) { return []; } }
function hasNew() { var s = S.seen || (S.seen = seen()); return notes().some(function (n) { return s.indexOf(n.k) < 0; }); }

function render() {
  document.documentElement.lang = S.lang;
  document.querySelector('.skip').textContent = t('skip');
  var keep = document.activeElement && document.activeElement.id, app = $('app'), counts, open = $('past') && $('past').open;
  if (S.gate) { app.innerHTML = gate(); }
  else {
    counts = { tickets: active().length, organizers: following().length };
    app.innerHTML = '<header class="top">' + brand() + langPill() + exploreBtn() + locBtn('loc1') +
      '<button class="icon" id="bell" data-act="pop" data-v="notes" aria-haspopup="menu" aria-expanded="false" aria-label="' + T('notes') + '">' + ico('bell') + (hasNew() ? '<span class="dot"></span>' : '') + '</button>' +
      '<button class="me" id="me" data-act="pop" data-v="me" aria-haspopup="menu" aria-expanded="false" aria-label="' + T('account') + '">' + avatar() + '<span class="nm">' + esc(S.d.me.name) + '</span>' + ico('down') + '</button></header>' +
      '<div class="shell"><aside class="rail"><nav aria-label="' + T('menu') + '">' + VIEWS.map(function (v) {
        return '<button class="nav" id="nav-' + v[0] + '" data-act="go" data-v="' + v[0] + '"' + (S.view === v[0] ? ' aria-current="page"' : '') + '>' + ico(v[2]) + T(v[1]) + (counts[v[0]] ? '<span class="count">' + counts[v[0]] + '</span>' : '') + '</button>';
      }).join('') + '</nav><div class="help"><a class="nav" href="' + SUPPORT + '">' + ico('help') + T('support') + '</a></div></aside>' +
      '<main class="main" id="main" tabindex="-1"><div class="wrap">' + (S.view === 'tickets' ? '<div class="quick">' + locBtn('loc2') + exploreBtn() + '</div>' : '') +
      (S.d.offline ? '<p class="note" role="status">' + ico('help') + '<span>' + T('offline') + '</span></p>' : '') + (S.flash ? '<p class="note" role="status">' + ico('check') + '<span>' + esc(S.flash) + '</span></p>' : '') +
      PAGE[S.view]() + '<footer class="foot">' + (Backend.demo ? '<span>' + T('sample') + '</span>' : '') + '<a href="' + SUPPORT + '">hello@plugservices.ca</a><a href="' + SITE + '/privacy.html" target="_blank" rel="noopener">' + (S.lang === 'fr' ? 'Confidentialité' : 'Privacy') + '</a></footer></div></main></div>' +
      '<nav class="tabs" aria-label="' + T('menu') + '">' + [['tickets', 'tabTickets', 'ticket'], ['saved', 'tabSaved', 'heart'], ['organizers', 'tabOrgs', 'users'], ['photos', 'tabPhotos', 'image'], ['more', 'tabMore', 'dots']].map(function (v) {
        var on = v[0] === S.view || (v[0] === 'more' && (S.view === 'orders' || S.view === 'profile'));
        return '<button id="tab-' + v[0] + '" data-act="' + (v[0] === 'more' ? 'pop' : 'go') + '" data-v="' + v[0] + '"' + (on ? ' aria-current="page"' : '') + (v[0] === 'more' ? ' aria-haspopup="menu" aria-expanded="false"' : '') + '>' + ico(v[2]) + T(v[1]) + (v[0] === 'tickets' && counts.tickets ? '<span class="count">' + counts.tickets + '</span>' : '') + '</button>';
      }).join('') + '</nav>';
    if (open && $('past')) { $('past').open = true; }
  }
  if (keep && $(keep) && document.activeElement !== $(keep)) { $(keep).focus({ preventScroll: true }); }
}
function gate() {
  var g = S.gate;
  if (g.state === 'load') { return '<div class="load"><div role="status"><div class="spin"></div>' + T('loading') + '</div></div>'; }
  var body = g.state === 'prefs' ? '<h1>' + T('prefsOnly') + '</h1></div><div style="width:min(620px,100%);margin-top:-8px">' + prefsForm(g.prefs) :
    g.state === 'fail' ? '<h1>' + T('netFail') + '</h1><button class="btn gold wide" data-act="retry">' + T('retry') + '</button>' :
    g.state === 'sent' ? '<h1>' + T('gSent') + '</h1><p role="status">' + T('gSentP', { email: g.email }) + '</p><button class="btn wide" data-act="other">' + T('gOther') + '</button>' :
    '<h1>' + T(Backend.wantsPrefs ? 'gPrefs' : Backend.wantsJoin ? 'gJoin' : 'gTitle') + '</h1>' + (g.why ? '<p class="warn" role="alert">' + ico('clock') + T(g.why) + '</p>' : '') + '<p>' + T(Backend.wantsPrefs ? 'gPrefsP' : Backend.wantsJoin ? 'gJoinP' : 'gP') + '</p>' +
    '<form data-form="ask" novalidate><label class="fld">' + T('email') + '<input id="g-email" name="email" type="email" autocomplete="email" inputmode="email" required></label><p class="msg bad" role="alert"></p><button class="btn gold wide" type="submit">' + T('gBtn') + '</button></form>';
  return '<main class="gate" id="main" tabindex="-1"><div class="card box"><a class="brand" href="' + SITE + '">' + LOGO + '<span>PlugServices.ca</span></a>' + (S.flash ? '<p class="note" style="margin:0" role="status">' + ico('check') + '<span>' + esc(S.flash) + '</span></p>' : '') + body + langPill() + '</div></main>';
}
function go(v, quiet) {
  S.view = v; S.flash = '';
  try { if (location.hash !== '#' + v) { history.pushState(null, '', '#' + v); } } catch (e) { /* sandboxed frame */ }
  render(); window.scrollTo(0, 0);
  if (!quiet) { $('main').focus({ preventScroll: true }); }
}
function openGallery(slug) {
  S.gallery = slug || null; S.shots = null; go('photos');
  if (!slug) { return; }
  Backend.gallery(S.d.galleries.filter(function (g) { return g.slug === slug; })[0]).catch(function () { return []; }).then(function (r) { if (S.gallery === slug) { S.shots = r; render(); } });
}

/* ===== popover, dialogs, toast ===== */
var toastT;
function toast(s) { var e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, 4200); }
var popFrom = null;
function closePop(focus) { var p = $('pop'); if (p.hidden) { return; } p.hidden = true; if (popFrom && document.contains(popFrom)) { popFrom.setAttribute('aria-expanded', 'false'); if (focus) { popFrom.focus(); } } popFrom = null; }
function openPop(kind, from) {
  var p = $('pop'), h = '', r, w;
  if (popFrom === from) { closePop(); return; }
  closePop();
  function item(act, v, icon, label) { return '<button role="menuitem" data-act="' + act + '" data-v="' + esc(v) + '">' + ico(icon) + '<span>' + esc(label) + '</span></button>'; }
  if (kind === 'loc') {
    h = '<h2>' + T('chooseCity') + '</h2>' + CITIES.map(function (c) { var n = eventsIn(c[0]).length; return '<button role="menuitemradio" aria-checked="' + (c[0] === S.city) + '" data-act="city" data-v="' + esc(c[0]) + '"><span>' + esc(cityLabel(c[0])) + '</span><small>' + n + '</small>' + (c[0] === S.city ? ico('check') : '') + '</button>'; }).join('');
  } else if (kind === 'notes') {
    var ns = notes();
    h = '<h2>' + T('notes') + '</h2>' + (ns.length ? ns.map(function (n) { return item(n.gal ? 'gal' : 'go', n.gal || n.go, n.i, n.s); }).join('') : '<p style="padding:8px 12px 14px;color:var(--soft)">' + T('noNotes') + '</p>');
    S.seen = (S.seen || []).concat(ns.map(function (n) { return n.k; })).slice(-60); store('plug_pb_seen', JSON.stringify(S.seen));
    var dot = from.querySelector('.dot'); if (dot) { dot.remove(); }
  } else {
    h = item('go', 'orders', 'clock', t('navOrders')) + item('go', 'profile', 'user', t('navProfile')) + '<a role="menuitem" href="' + SUPPORT + '">' + ico('help') + '<span>' + T('support') + '</span></a><hr>' + item('out', '', 'out', t('signOut'));
  }
  p.innerHTML = h; p.setAttribute('role', 'menu'); p.setAttribute('aria-label', kind === 'loc' ? t('chooseCity') : kind === 'notes' ? t('notes') : t('account')); p.hidden = false; popFrom = from; from.setAttribute('aria-expanded', 'true');
  r = from.getBoundingClientRect(); w = p.offsetWidth;
  p.style.left = Math.max(12, Math.min(r.left, document.documentElement.clientWidth - w - 12)) + 'px';
  p.style.top = (r.bottom + 8 + p.offsetHeight > window.innerHeight ? Math.max(12, r.top - p.offsetHeight - 8) : r.bottom + 8) + 'px';
  var f = p.querySelector('[aria-checked=true]') || p.querySelector('button,a'); if (f) { f.focus({ preventScroll: true }); }
}
function dialog(title, body, cls) {
  var d = $('dlg');
  d.className = 'dlg ' + (cls || '');
  d.innerHTML = '<div class="dh"><h2 id="dlgTitle">' + esc(title) + '</h2><button class="icon" data-act="close" aria-label="' + T('close') + '">' + ico('x') + '</button></div>' + body;
  if (!d.open) { d.showModal(); }
  d.scrollTop = 0;
}
function copy(s) {
  var ok = function () { toast(t('copied')); }, no = function () { toast(t('copyFail')); };
  try { navigator.clipboard.writeText(s).then(ok, no); } catch (e) { no(); }
}

/* ===== the door screen ===== */
var wake = null, qrList = [], qrAt = 0;
function lockOn() { try { if (navigator.wakeLock && $('qrs').open) { navigator.wakeLock.request('screen').then(function (w) { if ($('qrs').open) { wake = w; } else { w.release(); } }, function () {}); } } catch (e) { /* unsupported */ } }
function drawQr() {
  var x = qrList[qrAt], many = qrList.length > 1;
  $('qrs').innerHTML = '<button class="icon x" data-act="close" aria-label="' + T('close') + '">' + ico('x') + '</button><div class="q"><h2 id="qrTitle">' + esc(x.event) + '</h2>' + (x.type ? '<span class="pill">' + esc(pick(x.type)) + '</span>' : '') + qr(x.code) +
    '<div class="code">#' + esc(x.code) + '</div><p>' + esc([when(x), x.venue].filter(Boolean).join(' • ')) + '</p>' +
    (many ? '<div class="pg"><button class="icon" data-act="qrgo" data-v="-1" id="qp" aria-label="' + T('prev') + '">' + ico('left') + '</button><span>' + T('ticketOf', { a: qrAt + 1, b: qrList.length }) + '</span><button class="icon" data-act="qrgo" data-v="1" id="qn" aria-label="' + T('nextBtn') + '">' + ico('right') + '</button></div>' : '') +
    '<p style="font-size:14px">' + T('bright') + '</p></div>';
}
function showQr(id) {
  var x = S.d.tickets.filter(function (a) { return a.id === id; })[0];
  qrList = active().filter(function (a) { return a.event === x.event && a.date === x.date; });
  if (!qrList.length) { qrList = [x]; }
  qrAt = Math.max(0, qrList.indexOf(x)); drawQr(); $('qrs').showModal(); lockOn();
}

/* ===== transfer ===== */
var move = null;
function ticketSum(x) { return '<div class="sum"><b>' + esc(x.event) + '</b><span>' + esc(when(x)) + '</span><span>' + esc(pick(x.type)) + ' • #' + esc(x.code) + '</span></div>'; }
function moveForm() {
  var x = move.x;
  dialog(t('tTitle'), '<form data-form="move" novalidate>' + ticketSum(x) + '<label class="fld">' + T('tName') + '<input id="mv-name" name="name" autocomplete="off" value="' + esc(move.name) + '" aria-describedby="mv-msg"></label><label class="fld">' + T('tEmail') + '<input id="mv-email" name="email" type="email" inputmode="email" autocomplete="off" autocapitalize="off" value="' + esc(move.email) + '" aria-describedby="mv-msg"></label>' +
    '<p class="warn">' + ico('swap') + '<span>' + T(Backend.instantTransfer ? 'tWarn' : 'tWarnLive') + '</span></p><p class="msg bad" role="alert" id="mv-msg"></p><button class="btn gold wide" type="submit">' + T('tSend') + '</button></form>');
  $('mv-name').focus();
}
function moveCheck() {
  dialog(t('tCheck'), '<div class="stack">' + ticketSum(move.x) + '<p>' + T('tCheckP', { name: move.name, email: move.email }) + '</p><p class="msg bad" role="alert"></p><div class="two"><button class="btn" data-act="moveback">' + T('tBack') + '</button><button class="btn gold" data-act="movego" id="mv-go">' + T('tConfirm') + '</button></div></div>');
  $('mv-go').focus();
}
function moveSend(btn) {
  var m = move, msg = btn.closest('form,.stack').querySelector('.msg'), label = btn.textContent;
  btn.disabled = true; btn.textContent = t('tSending'); msg.textContent = '';
  Backend.transfer(m.x, m.name, m.email).then(function (r) {
    if (!r.done) { dialog(t('tPending'), '<div class="stack"><p role="status">' + esc(r.message || t('tWarnLive')) + '</p><button class="btn gold wide" data-act="close">' + T('close') + '</button></div>'); return; }
    m.x.moved = m.name; render();
    dialog(t('tDone'), '<div class="stack"><p role="status">' + T('tDoneP', { name: m.name, email: m.email }) + '</p><div class="codes"><div class="old"><small>' + T('oldCode') + '</small><b>#' + esc(m.x.code) + '</b><small>' + T('voided') + '</small></div>' + ico('right') + '<div class="new"><small>' + T('newCode') + '</small><b>#' + esc(r.code) + '</b><small>' + T('issued', { name: m.name }) + '</small></div></div><button class="btn gold wide" data-act="close">' + T('close') + '</button></div>');
  }, function () { btn.disabled = false; btn.textContent = label; msg.textContent = t('tFail'); });
}

/* ===== receipt, share, photos ===== */
var receiptText = '';
function receipt(o, x) {
  var rows = [['rNo', o.no], ['rDate', day({ date: String(o.date).slice(0, 10) }, true)], ['rBuyer', S.d.me.name], ['rItem', o.items]].concat(x ? [['rTicket', '#' + x.code]] : []).concat([['rPaid', pick(o.status)], ['rTotal', o.total]]);
  receiptText = 'PlugServices.ca — ' + t('rTitle') + '\n' + rows.map(function (r) { return t(r[0]) + ': ' + r[1]; }).join('\n');
  dialog(t('rTitle'), '<div class="rc"><h3>PlugServices.ca</h3>Plug Trading Services Inc.<dl>' + rows.map(function (r) { return '<dt>' + T(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl></div><div class="two noprint" style="margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><button class="btn" data-act="copyrc">' + T('copy') + '</button>' + (Backend.print ? '<button class="btn gold" data-act="print">' + T('print') + '</button>' : '') + '</div>');
}
function share(g) {
  var url = Backend.galleryUrl(g);
  function box() { dialog(t('shareTitle'), '<div class="stack"><label class="fld">' + esc(g.title) + '<input id="sh-url" readonly value="' + esc(url) + '"></label><button class="btn gold wide" data-act="copylink">' + T('copyLink') + '</button></div>'); }
  if (!Backend.demo && navigator.share) { navigator.share({ title: g.title, url: url }).catch(function (e) { if (e.name !== 'AbortError') { box(); } }); } else { box(); }
}
var lb = null;
function lightbox() {
  var p = lb.list[lb.i], n = lb.i + 1, mail = SUPPORT + '?subject=' + encodeURIComponent(t('removeSubject', { event: lb.g.title })) + '&body=' + encodeURIComponent(t('removeBody', { event: lb.g.title, n: n }));
  dialog(lb.g.title, '<div class="lb"><img src="' + esc(p.large || p.thumb) + '" alt="' + (esc(p.alt) || T('photoAlt', { n: n, event: lb.g.title })) + '"><div class="bar"><span>' + n + ' / ' + lb.list.length + '</span><a class="link" href="' + esc(mail) + '">' + T('removePhoto') + '</a><button class="btn sm" data-act="lb" data-v="-1" id="lb-p">' + ico('left') + T('prev') + '</button><button class="btn sm" data-act="lb" data-v="1" id="lb-n">' + T('nextBtn') + ico('right') + '</button></div></div>', 'big');
}
function step(n) { lb.i = (lb.i + n + lb.list.length) % lb.list.length; lightbox(); $(n < 0 ? 'lb-p' : 'lb-n').focus(); }

/* ===== actions ===== */
function by(list, k, v) { return list.filter(function (x) { return String(x[k]) === String(v); })[0]; }
var ACT = {
  skip: function (v, el, e) { e.preventDefault(); $('main').focus(); },
  lang: function (v) { S.lang = v; store('plang', v); render(); },
  go: function (v) { if (v === 'tix') { $('tix').scrollIntoView({ block: 'start' }); return; } S.gallery = null; go(v); },
  pop: function (v, el) { openPop(v, el); },
  city: function (v) { S.city = v; store('plug_pb_city', v); render(); if (popFrom === null) { var b = $('loc1').offsetParent ? $('loc1') : $('loc2'); if (b) { b.focus({ preventScroll: true }); } } },
  close: function (v, el) { el.closest('dialog').close(); },
  qr: function (v) { showQr(v); }, qr2: function (v) { showQr(v); },
  qrgo: function (v) { qrAt = (qrAt + Number(v) + qrList.length) % qrList.length; drawQr(); $(v < 0 ? 'qp' : 'qn').focus(); },
  move: function (v) { var x = by(S.d.tickets, 'id', v); if (x.used) { toast(t('tUsed')); return; } move = { x: x, name: '', email: '' }; moveForm(); },
  moveback: function () { moveForm(); }, movego: function (v, el) { moveSend(el); },
  receipt: function (v) {
    var x = by(S.d.tickets, 'id', v), o = (x.order && by(S.d.orders, 'no', x.order)) || S.d.orders.filter(function (a) { return fold(a.items).indexOf(fold(x.event)) >= 0; })[0];
    if (o) { receipt(o, x); } else { toast(t('rNone')); go('orders'); }
  },
  order: function (v) { receipt(by(S.d.orders, 'no', v)); },
  copyrc: function () { copy(receiptText); }, print: function () { window.print(); }, copylink: function () { copy($('sh-url').value); },
  wallet: function (v) { var w = v === 'apple' ? 'Apple Wallet' : 'Google Wallet'; dialog(t('wTitle', { wallet: w }), '<div class="stack">' + ticketSum(active()[0]) + '<p>' + T('wP', { wallet: w }) + '</p><button class="btn wide" data-act="close">' + T('close') + '</button></div>'); },
  bulk: function (v) { var g = by(S.d.galleries, 'slug', v); dialog(t('dTitle', { n: g.count }), '<div class="stack"><p>' + T('dP') + '</p><button class="btn wide" data-act="close">' + T('close') + '</button></div>'); },
  sample: function () { toast(t('sampleEvent')); },
  gal: function (v) { openGallery(v); },
  share: function (v) { share(by(S.d.galleries, 'slug', v)); },
  photo: function (v, el) {
    var g = by(S.d.galleries, 'slug', el.dataset.g), list = S.view === 'photos' ? S.shots : S.d.photos || g.photos;
    if (!list || !list.length) { openGallery(g.slug); return; }
    lb = { g: g, list: list, i: Number(v) }; lightbox();
  },
  lb: function (v) { step(Number(v)); },
  save: function (v, el) {
    var on = S.d.saved.indexOf(v) < 0, old = S.d.saved.slice();
    S.d.saved = on ? old.concat(v) : old.filter(function (s) { return s !== v; }); render(); toast(t(on ? 'savedToast' : 'unsavedToast'));
    Backend.save(v, on).catch(function () { S.d.saved = old; render(); toast(t('actFail')); });
  },
  follow: function (v) {
    var o = by(S.d.follows, 'id', v), was = !!o.off;
    o.off = !was; render(); toast(t(was ? 'followed' : 'unfollowed', { name: o.name }));
    Backend.follow(o, was).then(function (r) { if (r && r.pending) { toast(t('followPending', { name: o.name })); } }, function () { o.off = was; render(); toast(t('actFail')); });
  },
  out: function () { Backend.signOut(false).then(function (r) { if (r === 'demo') { S.gate = { state: 'ask' }; render(); } }); },
  outall: function () { Backend.signOut(true); },
  other: function () { S.gate = { state: 'ask' }; render(); $('g-email').focus(); },
  retry: function () { boot(Backend.retry); }
};
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]'), inPop = $('pop').contains(e.target);
  if (!el) { if (!inPop) { closePop(); } if (e.target.tagName === 'DIALOG') { e.target.close(); } return; }
  if (el.tagName === 'A' && el.dataset.act === 'go') { e.preventDefault(); }
  if (el.dataset.act !== 'pop') { closePop(); }
  ACT[el.dataset.act](el.dataset.v, el, e);
});
document.addEventListener('keydown', function (e) {
  if (!$('pop').hidden) {
    if (e.key === 'Escape') { closePop(true); }
    if (e.key === 'Tab') { closePop(true); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var a = [].slice.call($('pop').querySelectorAll('button,a')), i = a.indexOf(document.activeElement);
      e.preventDefault(); if (a.length) { a[(i + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length].focus(); }
    }
  } else if ($('dlg').open && lb && $('lb-p') && /^Arrow(Left|Right)$/.test(e.key)) { step(e.key === 'ArrowLeft' ? -1 : 1); }
});
window.addEventListener('resize', function () { closePop(); });
$('qrs').addEventListener('close', function () { if (wake) { wake.release(); wake = null; } });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { lockOn(); } });
window.addEventListener('popstate', function () { var v = location.hash.slice(1); if (S.d && !S.gate && PAGE[v || 'tickets']) { S.view = v || 'tickets'; S.gallery = null; render(); } });

document.addEventListener('submit', function (e) {
  var f = e.target, msg = f.querySelector('.msg'), btn = f.querySelector('[type=submit]'), kind = f.dataset.form, mail = f.email ? f.email.value.trim() : '', okMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail);
  if (!kind) { return; }
  e.preventDefault();
  function bad(k, field) { msg.textContent = t(k); if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); } }
  if (kind === 'move') {
    move.name = f.elements.name.value.trim(); move.email = mail;
    if (!move.name) { bad('tNameErr', f.elements.name); } else if (!okMail) { bad('tMailErr', f.email); } else if (fold(mail) === fold(S.d.me.email)) { bad('tSelf', f.email); } else if (Backend.instantTransfer) { moveCheck(); } else { moveSend(btn); }
  } else if (kind === 'ask') {
    if (!okMail) { bad('tMailErr', f.email); return; }
    if (Backend.demo) { boot(Backend.start); return; }
    btn.disabled = true;
    Backend.ask(mail).then(function () { S.gate = { state: 'sent', email: mail }; render(); }, function () { btn.disabled = false; bad('gFail'); });
  } else if (kind === 'prefs') {
    var p = { newsletter: f.newsletter.checked, city: f.city.value, follow_emails: f.follow_emails.checked };
    btn.disabled = true; msg.textContent = '';
    Backend.prefs(p).then(function (r) { if (S.d) { S.d.prefs = r || p; } msg.className = 'msg ok'; msg.textContent = t('savedOk'); }, function () { msg.className = 'msg bad'; msg.textContent = t('saveFail'); }).then(function () { btn.disabled = false; });
  }
});

/* ===== start ===== */
function boot(from) {
  S.gate = { state: 'load' }; render();
  from().then(function (r) {
    if (r.moved) { S.flash = r.moved.ok ? t('tConfirmed', { name: r.moved.name }) : t('tExpired'); }
    if (r.state !== 'in') { S.gate = r; render(); return; }
    var want = store('plug_pb_city'), hash = location.hash.slice(1), known = function (c) { return CITIES.some(function (x) { return x[0] === c; }); };
    S.d = r.data; S.gate = null; S.city = known(want) ? want : known(r.city) ? r.city : 'Calgary'; S.view = Backend.wantsPrefs ? 'profile' : PAGE[hash] ? hash : 'tickets';
    render();
  }).catch(function () { S.gate = { state: 'fail' }; render(); });
}
boot(Backend.start);
if (!Backend.demo && 'serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js').catch(function () { /* the portal works without it */ }); }
