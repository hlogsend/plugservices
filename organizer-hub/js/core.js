/* Organizer Hub — shared foundation: language, formatting, escaping, icons, state. */
window.Hub = window.Hub || {};
(function (H) {
  'use strict';

  /* ---------- storage that never throws (private mode, sandboxed frames) ---------- */
  H.disk = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- state ---------- */
  var q = new URLSearchParams(location.search);
  var onSite = /^((www|organizer)\.)?plugservices\.ca$/.test(location.hostname);
  /* 'plang' is the language choice the whole site already shares; it is stored as a bare word, not JSON. */
  function siteLang() { try { var l = localStorage.getItem('plang'); return l === 'fr' || l === 'en' ? l : ''; } catch (e) { return ''; } }
  /* Pages, scripts and saved drafts live on the main address; from organizer.plugservices.ca they need the full address. */
  H.home = /^(www\.)?plugservices\.ca$/.test(location.hostname);
  H.site = onSite && !H.home ? 'https://plugservices.ca' : '';
  H.classic = 'https://plugservices.ca/portal-organizer.html';   /* the portal before this one; /organizer-login opens the hub */
  H.S = {
    /* Live only on the real site: the API accepts only plugservices.ca, www, organizer and guest. */
    mode: onSite || H.only === 'live' ? 'live' : 'demo',
    status: 'loading', error: '',
    lang: q.get('lang') === 'fr' || q.get('lang') === 'en' ? q.get('lang')
      : siteLang() || (/^fr/i.test(navigator.language || '') ? 'fr' : 'en'),
    view: 'overview', scannerOnly: false,
    data: null, eventId: null, ui: {}
  };
  H.framed = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* Every visible string is written as T(english, french) where it is used, so a missing translation is impossible. */
  H.T = function (en, fr) { return H.S.lang === 'fr' ? fr : en; };
  /* Only a person's own click is saved: a guess from the browser must not become the language of the whole site. */
  H.setLang = function (l, chosen) {
    H.S.lang = l === 'fr' ? 'fr' : 'en';
    if (chosen) { try { localStorage.setItem('plang', H.S.lang); } catch (e) {} }
    document.documentElement.lang = H.S.lang === 'fr' ? 'fr-CA' : 'en-CA';
  };

  /* ---------- formatting ---------- */
  function loc() { return H.S.lang === 'fr' ? 'fr-CA' : 'en-CA'; }
  H.loc = loc;
  H.num = function (n) { return new Intl.NumberFormat(loc()).format(n || 0); };
  H.money = function (n, cents, code) {
    return new Intl.NumberFormat(loc(), { style: 'currency', currency: /^[A-Z]{3}$/.test(code || '') ? code : H.S.data && H.S.data.currency || 'CAD', currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: cents === 0 ? 0 : 2, maximumFractionDigits: cents === 0 ? 0 : 2 }).format(n || 0);
  };
  H.compact = function (n) {
    return new Intl.NumberFormat(loc(), { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
  };
  /* Rounds DOWN: a sales figure must never read higher than it is (842/1200 is 70.1 %, not 70.2 %). */
  H.pct = function (a, b, d) {
    if (!b) { return '—'; }
    d = d === undefined ? 1 : d;
    var f = Math.pow(10, d), v = Math.floor((a / b) * 100 * f + 1e-9) / f;
    return new Intl.NumberFormat(loc(), { minimumFractionDigits: d, maximumFractionDigits: d }).format(v) + (H.S.lang === 'fr' ? '\u00a0%' : '%');
  };
  H.pc = function () { return H.S.lang === 'fr' ? '\u00a0%' : '%'; };
  /* One place for plurals. French uses the singular for 0 and 1; English only for 1. */
  H.many = function (n, one, more, un, des) { return H.num(n) + ' ' + (H.S.lang === 'fr' ? (Math.abs(n) < 2 ? un : des) : n === 1 ? one : more); };
  H.decimal = function (n, d) { return new Intl.NumberFormat(loc(), { minimumFractionDigits: d, maximumFractionDigits: d }).format(n); };

  /* Calendar days are handled as local Y-M-D strings; new Date('2026-01-02') would shift a day in Alberta. */
  H.ymd = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  H.day = function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  H.addDays = function (n, from) { var d = from ? new Date(from) : new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  H.daysUntil = function (s) { var d = H.day(s); return d ? Math.round((d - H.addDays(0)) / 864e5) : null; };
  H.date = function (s, o) { var d = H.day(s); return d ? d.toLocaleDateString(loc(), o || { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : H.T('Date to come', 'Date à venir'); };
  H.time = function (s) {
    var m = /^(\d{1,2}):(\d{2})/.exec(s || ''); if (!m) { return ''; }
    if (H.S.lang === 'fr') { return +m[1] + '\u00a0h' + (m[2] === '00' ? '' : '\u00a0' + m[2]); }
    return ((+m[1] % 12) || 12) + ':' + m[2] + ' ' + (+m[1] < 12 ? 'AM' : 'PM');
  };
  H.countdown = function (s) {
    var n = H.daysUntil(s);
    if (n === null) { return H.T('Date to come', 'Date à venir'); }
    if (n === -1) { return H.T('Last night', 'Hier soir'); }
    if (n < 0) { return H.T('Ended', 'Terminé'); }
    if (n === 0) { return H.T('Today', "Aujourd’hui"); }
    if (n === 1) { return H.T('Starts Tomorrow', 'Commence demain'); }
    return H.T('Starts in ' + n + ' Days', 'Commence dans ' + n + ' jours');
  };

  /* ---------- safety ---------- */
  H.esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  H.url = function (u) { return /^(https:\/\/|data:image\/(png|jpeg|webp);|blob:|assets\/)/.test(u || '') ? H.esc(u) : ''; };
  H.fold = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  H.isEmail = function (s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim()); };
  H.slug = function (s) { return H.fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); };

  /* ---------- icons (24px stroke set, drawn for this app) ---------- */
  var P = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 10h18M8 2.5v4M16 2.5v4"/>',
    ticket: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.8a2.2 2.2 0 0 0 0 4.4V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.800a2.200 2.200 0 0 0 0-4.400z"/><path d="M14 6.500v2M14 11v2M14 15.500v2"/>',
    users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.600c2.100.8 3.500 2.800 3.500 5.400"/>',
    megaphone: '<path d="M4 9.500v4a1.500 1.500 0 0 0 1.500 1.500H8l9 4.500v-16L8 8H5.500A1.500 1.500 0 0 0 4 9.500zM8 15l1.200 5.500M20.500 9.500v4"/>',
    image: '<rect x="3" y="3.500" width="18" height="17" rx="2.500"/><circle cx="8.500" cy="9" r="1.700"/><path d="m4 18 5.500-5 3.500 3 3-2.500 4.500 4"/>',
    card: '<rect x="2.500" y="5" width="19" height="14" rx="2.500"/><path d="M2.500 9.500h19M6.500 15h3"/>',
    bell: '<path d="M6 9.500a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4s2-1.500 2-6.500M10 19.500a2.200 2.200 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 5 7 7-7 7"/>', left: '<path d="m15 5-7 7 7 7"/>', updown: '<path d="m8 9.500 4-4 4 4M8 14.500l4 4 4-4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', trend: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
    money: '<path d="M9 3h6l-1.700 3.500h-2.600zM10.700 6.500C6.500 8.500 4 12.500 4 16.200 4 19.500 6.500 21 12 21s8-1.500 8-4.800c0-3.700-2.500-7.700-6.700-9.700"/><path d="M14 11.800c-.5-.7-1.200-1-2-1-1.200 0-2 .6-2 1.500 0 2.200 4.100 1 4.100 3.200 0 1-.9 1.600-2.100 1.600-.9 0-1.700-.4-2.200-1.100M12 9.800v1M12 17.100v1"/>',
    circlecheck: '<path d="M20.500 11a8.700 8.700 0 1 1-4.300-6.500M8.500 11.500l3 3 9-9.500"/>',
    camera: '<path d="M4 7.500h3.200L9 5h6l1.800 2.500H20A1.500 1.500 0 0 1 21.500 9v9a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18V9A1.500 1.500 0 0 1 4 7.500z"/><circle cx="12" cy="13" r="3.600"/>',
    door: '<path d="M3 21h18M6 21V4.500A1.500 1.500 0 0 1 7.500 3H16a1.500 1.500 0 0 1 1.500 1.500V21M10.500 21V6L6 4.200"/><path d="M13.500 12v1.500"/>',
    message: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 9.500h8M8 13h5"/>', star: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100"/>', dots: '<path d="M5 12h.010M12 12h.010M19 12h.010" stroke-width="3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.300l3.300 2"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m16.500 16.500 4 4"/>',
    link: '<path d="M10 14a4.500 4.500 0 0 0 6.500.300l3-3A4.500 4.500 0 0 0 13 5l-1.200 1.200M14 10a4.500 4.500 0 0 0-6.500-.300l-3 3A4.500 4.500 0 0 0 11 19l1.200-1.200"/>',
    flyer: '<rect x="3.500" y="3.500" width="17" height="17" rx="4.500"/><circle cx="12" cy="12" r="4"/><path d="M17 7v.010"/>',
    translate: '<path d="M3 5.500h10M8 3v2.500M11 5.500c-.8 4.500-3.500 7.500-7.500 9.500M5.500 9c1 2.300 3 4.300 5.500 5.500M12 21l4.500-10L21 21M13.700 17.500h5.600"/>',
    bag: '<path d="M4.500 8.500h15L18.500 20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>',
    copy: '<rect x="8" y="8" width="12.500" height="12.500" rx="2.500"/><path d="M16 8V5.500A2 2 0 0 0 14 3.500H5.500a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2H8"/>',
    download: '<path d="M12 3.500V15M7 10.500l5 5 5-5M4 20.500h16"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/>',
    alert: '<path d="M12 4 2.500 20h19zM12 10v4.500M12 17.300v.010"/>', undo: '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9"/>',
    shield: '<path d="M12 3 4.500 6v5.500c0 4.500 3 7.800 7.500 9.500 4.500-1.700 7.500-5 7.500-9.500V6zM8.700 12l2.300 2.300 4.300-4.500"/>', out: '<path d="M14 4.500H6A1.500 1.500 0 0 0 4.500 6v12A1.500 1.500 0 0 0 6 19.500h8M10 12h10.500M17 8l4 4-4 4"/>',
    trash: '<path d="M4 6.500h16M9 6.500V4h6v2.500M6 6.500 7 20.500h10l1-14M10 10.500v6M14 10.500v6"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', pin: '<path d="M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'
  };
  H.icon = function (n, c) { return '<svg class="i ' + (c || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>'; };
  H.logo = '<img class="logo" src="assets/logo.jpg" width="40" height="40" alt="">';
  H.initials = function (n) { return String(n || '?').trim().split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); };
  H.avatar = function (n, c) {
    var h = 0; String(n).split('').forEach(function (x) { h = (h * 31 + x.charCodeAt(0)) % 5; });
    return '<span class="avatar a' + h + ' ' + (c || '') + '" aria-hidden="true">' + H.esc(H.initials(n)) + '</span>';
  };

  /* ---------- QR ---------- */
  H.qr = function (text) {
    var q = window.qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), d = '';
    for (var r = 0; r < n; r++) { for (var c = 0; c < n; c++) { if (q.isDark(r, c)) { d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z'; } } }
    var s = n + 8;
    return '<svg class="qr" viewBox="0 0 ' + s + ' ' + s + '" role="img" aria-label="' + H.T('QR code', 'Code QR') + '" shape-rendering="crispEdges"><rect width="' + s + '" height="' + s + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  };
  /* The live ticket QR is a LINK (site v193), so a phone's own camera app opens the check-in page too. */
  H.ticketUrl = function (code) { return 'https://organizer.plugservices.ca/?checkin=' + encodeURIComponent(code); };
  H.parseTicket = function (raw) {
    var s = String(raw || '').trim();
    if (/^https?:\/\//i.test(s)) { try { s = new URL(s).searchParams.get('checkin') || ''; } catch (e) { s = ''; } }
    return s.replace(/^PLUGSVC:/i, '').replace(/\s+/g, '');
  };

  /* ---------- derived figures: one definition each, used by every screen ---------- */
  H.event = function (id) { return (H.S.data.events || []).filter(function (e) { return String(e.id) === String(id); })[0] || null; };
  H.selected = function () { return H.event(H.S.eventId) || H.liveEvents()[0] || H.S.data.events[0] || null; };
  H.liveEvents = function () { return H.S.data.events.filter(function (e) { return e.status === 'live'; }); };
  /* Live totals come from the event itself: they count seats (a table of 8 is 8 people) and off-site sales, which ticket rows leave out. */
  H.sold = function (e) { return H.S.mode === 'live' ? e.sold || 0 : e.tiers.length ? e.tiers.reduce(function (n, t) { return n + t.sold; }, 0) : e.sold || 0; };
  H.cap = function (e) { return H.S.mode === 'live' ? e.cap || 0 : e.tiers.length ? e.tiers.reduce(function (n, t) { return n + t.cap; }, 0) : e.cap || 0; };
  H.present = function (e) {
    return e.presentCount !== undefined ? e.presentCount
      : H.S.data.attendees.filter(function (a) { return a.checkedIn && String(a.eventId) === String(e.id); }).length;
  };
  H.totals = function () {
    var ev = H.liveEvents(), r = { sold: 0, cap: 0, present: 0 };
    ev.forEach(function (e) { r.sold += H.sold(e); r.cap += H.cap(e); r.present += H.present(e); });
    return r;
  };
  H.title = function (e) { return H.S.lang === 'fr' && e.titleFr ? e.titleFr : e.title; };
  H.tierName = function (t) { return H.S.lang === 'fr' && t.nameFr ? t.nameFr : t.name; };
  H.eventUrl = function (e) { return e.url && /^https:/.test(e.url) ? e.url : 'https://plugservices.ca/event?e=' + encodeURIComponent(e.slug || H.slug(e.title)); };

  /* Interac notification → {amount, ref, from}. Used to match a pasted bank email to the queue. */
  H.parseInterac = function (txt) {
    var s = String(txt || ''), m, out = { amount: null, ref: '', from: '' };
    if ((m = /\$\s?([\d,\u00a0 ]*\d(?:\.\d{2})?)/.exec(s))) { out.amount = parseFloat(m[1].replace(/[,\u00a0 ]/g, '')); }
    else if ((m = /(\d[\d\u00a0\u202f ]*(?:,\d{2})?)\s?\$/.exec(s))) { out.amount = parseFloat(m[1].replace(/[\u00a0\u202f ]/g, '').replace(',', '.')); }
    if ((m = /(?:reference(?:\s+number)?|r[ée]f[ée]rence|num[ée]ro de r[ée]f[ée]rence)\s*[:#]?\s*([A-Za-z0-9]{6,20})/i.exec(s))) { out.ref = m[1]; }
    if ((m = /(?:^|\n)\s*(?:from|de|sent from|sender)\s*:\s*([^\n<]+)/i.exec(s)) || (m = /([A-ZÀ-Ý][\wÀ-ÿ'’-]+(?: [A-ZÀ-Ý][\wÀ-ÿ'’-]+)+) (?:has )?sent you/.exec(s)) || (m = /([A-ZÀ-Ý][\wÀ-ÿ'’-]+(?: [A-ZÀ-Ý][\wÀ-ÿ'’-]+)+) vous a (?:envoy|vir)/.exec(s))) { out.from = m[1].trim(); }
    return out;
  };
  /* The reference is decisive. Without one, the amount AND the name must both agree with exactly one transfer. */
  H.matchTransfer = function (p, queue) {
    var pend = queue.filter(function (x) { return x.status === 'pending'; });
    var byRef = p.ref ? pend.filter(function (x) { return x.ref && x.ref.toLowerCase() === p.ref.toLowerCase(); })[0] : null;
    if (byRef) { return { row: byRef, exact: p.amount !== null && Math.abs(p.amount - byRef.amount) < 0.005 }; }
    var both = pend.filter(function (x) { return p.amount !== null && Math.abs(p.amount - x.amount) < 0.005 && p.from && H.fold(x.name) === H.fold(p.from); });
    return both.length === 1 ? { row: both[0], exact: true } : null;
  };
  /* PlugServices pays within five business days of the event (weekends skipped; statutory holidays are not). */
  /* A two-step button: the second press counts only after a moment, so a double-click never confirms anything. */
  H.armed = function (b) { return !!b.dataset.sure && Date.now() - b.dataset.sure > 700; };
  H.payoutDate = function (ymd) { var d = H.day(ymd), n = 0; if (!d) { return null; } while (n < 5) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) { n++; } } return H.ymd(d); };
})(window.Hub);
