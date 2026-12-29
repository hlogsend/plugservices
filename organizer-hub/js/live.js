/* Live adapter: the existing PlugServices REST bridge (plug/v1), signed in by the normal session cookie.
   Maps its replies onto the same model the sample data uses. It never falls back to sample data. */
(function (H) {
  'use strict';
  var API = 'https://tickets.plugservices.ca/wp-json/plug/v1';
  var actAs = 0, seq = 0, feed = {}, pending = H.disk.get('plughub.doorqueue', []), scans = H.disk.get('plughub.scans', []);
  /* Every check-in carries its own number, so Undo takes back this phone's scan and never one made at another door. */
  function newScan() { var s = ''; try { s = crypto.randomUUID(); } catch (e) { s = 'h' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12) + '0000'; } return s; }
  function keepScan(id, s) { scans = scans.filter(function (x) { return x[0] !== String(id); }); if (s) { scans.push([String(id), s]); } scans = scans.slice(-800); H.disk.set('plughub.scans', scans); }
  function myScan(id) { var x = scans.filter(function (y) { return y[0] === String(id); })[0]; return x ? x[1] : ''; }

  /* These answer for the signed-in person only, and the ledger refuses act_as outright. */
  var NOACT = /^\/portal\/(me|password|change-email|payout-method|stripe-connect|team(-invite|-revoke|-accept)?|logout|scorecard|ledger|admin-organizer)/;
  function call(path, body, opt) {
    opt = opt || {}; var as = opt.act === undefined ? actAs : opt.act;
    var u = API + path + (path.indexOf('?') < 0 ? '?' : '&') + 'nc=' + Date.now() + (as && !NOACT.test(path) ? '&act_as=' + as : '');
    var o = { credentials: 'include' }, ctl = window.AbortController ? new AbortController() : null;
    if (body instanceof FormData) { o.method = 'POST'; o.body = body; }
    else if (body) { o.method = 'POST'; o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(body); }
    if (ctl) { o.signal = ctl.signal; }
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, opt.ms || 45000) : 0;
    return fetch(u, o).then(function (r) {
      return r.json().catch(function (err) { if (!r.ok) { return {}; } clearTimeout(timer); var e = new Error('network'); e.network = true; e.cause = err; throw e; }).then(function (j) {   /* venue Wi-Fi login pages answer 200 with a web page: that is not PlugServices */
        clearTimeout(timer); j = j || {};
        if (!r.ok) {
          var first = j.errors ? j.errors[Object.keys(j.errors)[0]] : '';
          var e = new Error(j.message || first || 'HTTP ' + r.status); e.status = r.status; e.code = j.code; e.fields = j.errors; throw e;
        }
        return j;
      });
    }, function (err) { clearTimeout(timer); var e = new Error('network'); e.network = true; e.cause = err; throw e; });
  }
  /* Check-ins made on this phone, so a slower refresh that started earlier cannot undo them on screen. */
  var recent = {}; function mark(id, on) { recent[id] = { on: on, t: Date.now() }; }
  function n(v) { var x = parseFloat(v); return isFinite(x) ? x : 0; }
  function soft(p) { return p.catch(function () { return null; }); }
  function text(s) { var t = document.createElement('textarea'); t.innerHTML = String(s || '').replace(/</g, '&lt;'); return t.value; }   /* WordPress titles arrive entity-encoded */

  /* An event is over when it ends, not at midnight: a party that starts at 10 p.m. stays the door's event until noon the next day.
     A series is over after its last date. End times come from the public feed. */
  function settle(events) {
    var now = Date.now(), today = H.ymd(new Date()), at = function (s) { var t = new Date(String(s || '').replace(' ', 'T')).getTime(); return isFinite(t) ? t : 0; };
    events.forEach(function (e) {
      if (!e.date) { e.status = 'live'; return; }
      var P = e.feed && e.feed.plug_event || {}, all = (P.recurring_dates || []).map(function (d) { return String(d).slice(0, 10); }).sort(), first = e.first = e.first || e.date;
      if (all.length > 1) { e.date = all.filter(function (d) { return d >= today; })[0] || all[all.length - 1]; } else { e.date = first; }
      var end = all.length > 1 ? 0 : at(P.event_end_datetime), noon = at(e.date + 'T12:00:00') + 864e5;
      e.status = Math.max(end ? end + 6 * 36e5 : 0, noon) > now ? 'live' : 'past';
    });
    return events.sort(function (a, b) { return a.status === b.status ? (a.status === 'live' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)) : (a.status === 'live' ? -1 : 1); });
  }
  var mine = function (p) { var u = H.S.data && H.S.data.user; return !p.by || !u || p.by === u.email; };

  function map(org, me) {
    var today = H.ymd(new Date());
    var events = (org.events || []).map(function (e) {
      var date = String(e.date || '').slice(0, 10);
      var tiers = (e.tiers || []).map(function (t, i) { return { id: 't' + i, name: text(t.name), price: null, sold: n(t.sold), cap: n(t.capacity) }; }), F = feed[e.id] || {}, P = F.plug_event || {};
      var u = ''; try { u = new URL(e.link).pathname.split('/').filter(Boolean).pop() || ''; } catch (x) {}
      return { id: e.id, slug: u, url: u ? 'https://plugservices.ca/event?e=' + u : e.link, title: text(e.title), date: date, time: '', venue: '', city: '', img: P.thumb || '', feed: F.id ? F : null, waiting: n(e.waitlist && e.waitlist.waiting), questions: n(e.questions_pending), seats: n(e.sold), units: n(e.units_sold || e.sold), status: 'live',
        tiers: tiers.length && !e.uncapped ? tiers : [], rawTiers: tiers, sold: n(e.sold), cap: e.uncapped ? 0 : n(e.capacity), presentCount: n(e.checked_in), gross: n(e.gross), refunds: n(e.refunds), daily: null };
    });
    settle(events);
    /* The bridge returns the latest 50 orders only: a 30-day curve is honest only if those reach back 30 days. */
    var orders = org.orders || [], start = H.ymd(H.addDays(-29)), oldest = orders.reduce(function (m, o) { return o.date && o.date < m ? o.date : m; }, today);
    var truncated = orders.length >= 50 && oldest > start;
    /* Orders name the event, not its number. When two share a title, the sale belongs to the next one still to come that day. */
    orders.forEach(function (o) { if (o.event_id) { return; } var L = events.filter(function (e) { return e.title === text(o.event); }).sort(function (a, b) { return a.date.localeCompare(b.date); }), m = L.filter(function (e) { return e.date >= o.date; })[0] || L[L.length - 1]; if (m) { o.event_id = m.id; } });
    events.forEach(function (e) {
      var by = {}; orders.forEach(function (o) { if (String(o.event_id) === String(e.id)) { by[o.date] = (by[o.date] || 0) + n(o.total); } });
      e.daily = []; for (var i = -29; i <= 0; i++) { var d = H.ymd(H.addDays(i)); e.daily.push({ day: d, amount: by[d] || 0 }); }
    });
    /* Guests let in while offline stay "in" until the server has heard about them. */
    var held = {}; pending.forEach(function (p) { held[p.id] = 1; });
    var name = text(org.name || me.name || '');
    var next = events.filter(function (e) { return e.gross - e.refunds > 0 && H.daysUntil(H.payoutDate(e.first || e.date)) >= 0; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0];
    return {
      ws: { id: String(org.acting_for && org.acting_for.owner_id || 'self'), name: text(org.acting_for && org.acting_for.owner_name) || name, short: text(org.acting_for && org.acting_for.owner_name) || name, city: '', verified: false, img: '' }, user: { name: text(me.name), email: me.email || '' },
      events: events,
      attendees: (org.attendees || []).map(function (a) { return { id: a.id, code: String(a.code || a.id), name: text(a.name), email: a.email || '', phone: a.phone || '', seats: n(a.seats) || 1, eventId: a.event_id, tierLabel: text(a.type), checkedIn: !!a.checked_in, at: '' }; }).map(function (a) { if (held[a.id] && !a.checkedIn) { a.checkedIn = true; events.forEach(function (e) { if (String(e.id) === String(a.eventId)) { e.presentCount += a.seats; } }); } return a; }),
      revenue: { base: n(org.gross) - n(org.refunds), prev: 0, added: 0, label: 'all' },
      funnel: { views: null, clicks: null, trend: null }, transfers: null, transferCount: null, team: [], links: [], galleries: [], sponsor: null,
      payout: { method: org.payout_method || '', target: org.payout_target || '', bank: '', verified: false, etaDays: next && n(org.due) > 0 ? H.daysUntil(H.payoutDate(next.first || next.date)) : null, next: n(org.due), paid: n(org.paid), gross: n(org.gross), refunds: n(org.refunds), rows: Array.isArray(org.payout_rows) ? org.payout_rows : null, fees: org.card_fees || [],
        history: (org.payout_rows || org.payouts || []).map(function (p) { return { date: String(p.date || '').slice(0, 10), amount: n(p.amount), ref: p.ref || p.reference || '', method: p.method || '', event: text(p.event_title) }; }).sort(function (a, b) { return b.date.localeCompare(a.date); }) },
      currency: org.currency || 'CAD', orders: orders, promoters: null, commission: false, adminView: !!(org.acting_for && org.acting_for.admin), isAdmin: !!org.admin_home,
      autoTranslate: H.disk.get('plughub.autotr', false), truncated: truncated, role: org.acting_for && !org.acting_for.admin && org.acting_for.role || ''
    };
  }

  /* The public feed carries what the organizer routes leave out: poster, passes, approval, sale windows. */
  function loadFeed() {
    return fetch((/^(www\.)?plugservices\.ca$/.test(location.hostname) ? '' : 'https://plugservices.ca') + '/api/events?per_page=100&_fields=id,slug,title,date,plug_event', { credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (l) { if (Array.isArray(l)) { feed = {}; l.forEach(function (e) { feed[e.id] = e; }); } });
  }
  H.live = {
    req: call, text: text,
    act: function (id) { actAs = +id || 0; try { if (actAs) { sessionStorage.setItem('plug_act_as', actAs); } else { sessionStorage.removeItem('plug_act_as'); } } catch (e) {} },
    pending: function () { return pending.filter(mine).length; },
    save: function () { H.disk.set('plughub.autotr', H.S.data.autoTranslate); },
    /* The account on screen and the account requests go to change together, and only once the new account has answered. */
    load: function (want) {
      var my = ++seq, act = want === undefined ? actAs : +want || 0;
      return call('/portal/me').then(function (me) {
        H.S.buyer = me.logged_in && !me.organizer && !me.admin_view && !(me.team_of || []).length;
        if (!me.logged_in) { var e = new Error('signin'); e.signin = true; throw e; }
        return call('/portal/organizer', null, { act: act }).catch(function (e) { if (e.status === 403 && act && want === undefined) { act = 0; H.S.hello = H.T('You no longer have access to that account, so this is your own.', 'Vous n’avez plus accès à ce compte ; voici le vôtre.'); return call('/portal/organizer', null, { act: 0 }); } throw e; }).then(function (org) {
          if (my !== seq) { var old = new Error('stale'); old.stale = true; throw old; }
          if (!Array.isArray(org.events)) { var no = new Error('reply'); no.status = 502; throw no; }
          H.live.act(act);
          var D = H.S.data = map(org, me);
          H.S.scannerOnly = D.role === 'door';   /* the SERVER enforces the door role; this only matches the screen to it */
          D.workspaces = [{ id: 'self', name: text(me.name), city: '' }].concat((me.team_of || []).map(function (t) { return { id: String(t.owner_id), name: text(t.owner_name), city: t.role === 'door' ? H.T('Door staff', 'Accueil') : H.T('Manager', 'Gestionnaire') }; }));
          D.isAdmin = D.isAdmin || !!me.admin_view;
          if (!H.S.scannerOnly) { H.live.extras(D); soft(loadFeed()).then(function () { if (H.S.data !== D) { return; } D.events.forEach(function (e) { var f = feed[e.id]; if (f) { e.feed = f; e.img = (f.plug_event || {}).thumb || e.img; } }); settle(D.events); H.requests(); H.reviews(); H.render(); }); }
          return D;
        });
      });
    },
    /* The once-a-minute refresh asks only for sales and check-ins, and keeps the rest. */
    refresh: function () {
      var old = H.S.data, my = seq, began = Date.now();
      return call('/portal/organizer').then(function (org) {
        if (my !== seq || !Array.isArray(org.events) || H.S.data !== old || String(org.acting_for && org.acting_for.owner_id || 'self') !== old.ws.id) { return; }
        var D = map(org, old.user); D.user = old.user;
        D.attendees.forEach(function (a) { var r = recent[a.id], e; if (r && r.t >= began && a.checkedIn !== r.on) { a.checkedIn = r.on; e = D.events.filter(function (x) { return String(x.id) === String(a.eventId); })[0]; if (e) { e.presentCount = Math.max(0, e.presentCount + (r.on ? 1 : -1) * a.seats); } } });
        ['funnel', 'team', 'links', 'galleries', 'galOk', 'transferCount', 'workspaces', 'ws', 'promoters', 'commission', 'pm', 'isAdmin', 'stats', 'inbox', 'profile', 'codes', 'orgs', 'noacct', 'sponsor'].forEach(function (k) { D[k] = old[k]; });
        D.payout.verified = old.payout.verified; D.payout.bank = old.payout.bank; D.payout.stripe = old.payout.stripe; old.events.forEach(function (o) { var e = o.detailed && D.events.filter(function (x) { return x.id === o.id; })[0]; if (!e) { return; } ['detailed', 'time', 'endTime', 'venue', 'city', 'address', 'desc', 'online', 'onlineUrl'].forEach(function (k) { e[k] = o[k]; });
          e.rawTiers.forEach(function (t, i) { var k = o.rawTiers.filter(function (y) { return H.fold(y.name) === H.fold(t.name); })[0]; if (k) { e.rawTiers[i] = Object.assign({}, k, { sold: t.sold, cap: t.cap || k.cap }); } }); if (e.tiers.length) { e.tiers = e.rawTiers; } });
        H.S.data = D;
      });
    },
    /* Secondary panels fill in as they arrive; one failing never blanks the page. */
    extras: function (D) {
      var again = function () { if (H.S.data === D) { H.render(); } };
      soft(call('/portal/stats')).then(function (s) {
        if (!s || !s.events) { return; }
        var v = 0, c = 0; s.events.forEach(function (e) { v += n(e.pv && e.pv[30]); c += n(e.tix && e.tix[30]); });
        D.stats = s; D.funnel.views = v; D.funnel.clicks = c;
        var wk = function (a, b) { return (s.days || []).slice(a, b).reduce(function (t, d) { return t + n(d.pv); }, 0); };
        var now = wk(-7), was = wk(-14, -7); D.funnel.trend = was ? Math.round((now - was) / was * 100) : null; again();
      });
      if (!D.role && !D.adminView) { soft(call('/portal/team')).then(function (t) { if (t && t.members) { D.team = t.members.filter(function (m) { return m.status !== 'revoked'; }); again(); } }); }
      soft(H.live.promoters(D)).then(again);
      soft(H.live.galleries(D)).then(again);
      soft(call('/portal/payments')).then(function (p) { if (p && p.payments) { D.pm = {}; p.payments.forEach(function (x) { D.pm[String(x.email || '').toLowerCase()] = /interac|transfer|virement|bacs/i.test(x.pm) ? 'e' : 'c'; }); D.transferCount = p.payments.filter(function (x) { return /interac|transfer|virement/i.test(x.pm); }).length; again(); } });
      if (D.ws.id === 'self') { soft(call('/portal/stripe-connect' + (H.S.stripeBack ? '?fresh=1' : ''))).then(function (s) { if (s && s.enabled) { D.payout.stripe = s; again(); } if (s && s.enabled && s.payouts_enabled) { D.payout.verified = true; D.payout.bank = 'Stripe'; again(); } }); }
      if (H.selected()) { H.live.detail(H.selected()).then(again); }
    },
    galleries: function (D) { D = D || H.S.data; return call('/portal/galleries').then(function (g) { D.galleries = (g.galleries || []).map(function (x) { var th = (x.recent || []).filter(function (r) { return r.url; }); return { slug: x.slug, title: text(x.title), eventId: x.event_id, raw: x, photos: n(x.photos) + n(x.videos), views: n(x.views), impressions: null, published: !!x.published, url: x.url, img: th.length ? th[th.length - 1].url : '' }; }); D.galOk = true; }, function (e) { if (!D.galOk) { D.galOk = false; } throw e; }); },
    promoters: function (D) {
      D = D || H.S.data;
      return call('/portal/promoters').then(function (p) {
        D.promoters = (p.promoters || []).map(function (x) { x.name = text(x.name); return x; }); D.commission = !!p.commission;
        D.links = D.promoters.filter(function (x) { return !x.retired; }).map(function (x) { return { id: x.id, name: x.name, code: x.code, channel: 'promoter', eventId: (x.events || [])[0] || '', clicks: n(x.clicks), tickets: n(x.tickets) }; });
      });
    },
    /* Prices, venue and hours live on the per-event route. */
    detail: function (ev) {
      if (!ev || ev.detailed) { return Promise.resolve(ev); }
      return soft(call('/portal/event?id=' + encodeURIComponent(ev.id))).then(function (d) {
        if (!d) { return ev; }
        ev.detailed = true; ev.time = d.time || ''; ev.endTime = d.end_time || ''; ev.venue = text(d.venue); ev.city = text(d.city); ev.address = text(d.address); ev.desc = d.description || ''; ev.online = !!d.online; ev.onlineUrl = d.online_url || '';
        var have = {}; (ev.rawTiers || []).forEach(function (t) { have[H.fold(t.name)] = t; });
        ev.rawTiers = (d.tiers || []).map(function (t, i) { var k = have[H.fold(text(t.name))]; return { id: 't' + i, name: text(t.name), price: n(t.price), sold: k ? k.sold : n(t.sold), cap: n(t.qty), seats: n(t.seats) || 1 }; });
        if (ev.tiers.length) { ev.tiers = ev.rawTiers; }
        return ev;
      });
    },
    switchWs: function (id) { return H.live.load(id === 'self' ? 0 : id); },
    checkin: function (id, undo) {
      var a = H.S.data.attendees.filter(function (x) { return String(x.id) === String(id); })[0], ev = a && H.event(a.eventId);
      var bump = function (d) { if (ev) { ev.presentCount = Math.max(0, ev.presentCount + d * (a.seats || 1)); } };
      if (undo) {
        /* A check-in still waiting on this phone is taken back here first, or it would let the guest in again later. */
        return (H.live.busy || Promise.resolve()).then(function () {
          var was = pending.length; pending = pending.filter(function (p) { return String(p.id) !== String(id); }); var held = pending.length < was; if (held) { H.disk.set('plughub.doorqueue', pending); }
          var s = myScan(id), out = { attendee_id: id, undo: 1 }; if (s) { out.only_scan = s; }
          return call('/portal/checkin', out, { ms: 9000 }).catch(function (e) { if (e.code === 'other_scan') { keepScan(id, ''); } if (!held || !e.network) { throw e; } });
        }).then(function () { keepScan(id, ''); mark(id, false); if (a && a.checkedIn) { bump(-1); } if (a) { a.checkedIn = false; } return { ok: true }; });
      }
      var scan = newScan();
      return call('/portal/checkin', { attendee_id: id, scan_id: scan }, { ms: 9000 }).then(function (r) {
        if (!r.ok && !r.already_checked_in) { var e = new Error('network'); e.network = true; throw e; } mark(id, true);
        if (r.already_checked_in) { if (a) { if (!a.checkedIn) { bump(1); } a.checkedIn = true; a.at = r.checked_at || a.at; } return { ok: false, already: true, at: r.checked_at }; }
        keepScan(id, scan); if (a && !a.checkedIn) { a.checkedIn = true; a.at = r.checked_at || ''; bump(1); }
        return { ok: true, at: r.checked_at };
      }).catch(function (e) {
        if (!e.network || !a) { throw e; }
        /* Venue Wi-Fi drops. Admit from the list already on this phone and tell the server later. */
        if (a.checkedIn) { return { ok: false, already: true, at: a.at, offline: true }; }
        a.checkedIn = true; a.at = new Date().toISOString(); bump(1); mark(id, true); keepScan(id, scan);
        pending.push({ id: id, scan: scan, act: actAs, at: Date.now(), by: H.S.data.user.email, sent: !!(e.cause && e.cause.name === 'AbortError') }); H.disk.set('plughub.doorqueue', pending);
        return { ok: true, at: a.at, offline: true };
      });
    },
    flush: function () {
      if (H.live.busy || !pending.some(mine)) { return Promise.resolve([]); }
      var clash = [];
      var step = function () {
        var p = pending.filter(mine)[0]; if (!p) { return Promise.resolve(); }
        /* "sent": the first try timed out, so the server may already have it. "Already in" is then our own check-in, not a second person. */
        return call('/portal/checkin', { attendee_id: p.id, scan_id: p.scan || '', scanned_at: new Date(p.at).toISOString() }, { ms: 9000, act: p.act || 0 }).then(function (r) { if (!r.ok && !r.already_checked_in) { var e = new Error('network'); e.network = true; throw e; } if (r.already_checked_in && !p.sent) { clash.push({ id: p.id, why: 'used' }); } }, function (e) { if (e.network || e.status === 401 || e.status === 429 || e.status >= 500 || e.code === 'busy') { throw e; } clash.push({ id: p.id, why: e.code || 'refused', msg: e.message }); })
          .then(function () { pending = pending.filter(function (x) { return x !== p; }); H.disk.set('plughub.doorqueue', pending); return step(); });
      };
      var run = step().catch(function () {}).then(function () { H.live.busy = null; return clash; }); H.live.busy = run; return run;
    },
    resend: function (a) { return call('/portal/email-ticket', { email: a.email, code: a.code }); },
    confirmTransfer: function () { var e = new Error('admin'); e.code = 'admin_only'; return Promise.reject(e); },
    invite: function (email, role) { return call('/portal/team-invite', { email: email, role: role }).then(function (r) { H.S.data.team = H.S.data.team.filter(function (m) { return m.email !== email.toLowerCase(); }); H.S.data.team.unshift({ id: r.id, email: email.toLowerCase(), role: r.role, status: r.status }); return r; }); },
    revoke: function (id) { return call('/portal/team-revoke', { id: +id }).then(function (r) { H.S.data.team = H.S.data.team.filter(function (m) { return String(m.id) !== String(id); }); return r; }); },
    createLink: function (l) { return call('/portal/promoter-create', { name: l.name, events: [+l.eventId] }).then(function (r) { l.id = r.promoter.id; l.code = r.promoter.code; return soft(H.live.promoters()).then(function () { return { ok: true, link: l }; }); }); },
    /* Sending tiers replaces them all, and a missing "pass" silently cancels an all-dates pass. So passes are always sent back,
       and an event whose public record cannot be read is not saved at all. */
    saveTiers: function (ev, tiers) {
      var P = ev.feed && ev.feed.plug_event;
      if (!P) { return Promise.reject(new Error(H.T('We could not read this event’s full ticket settings, so nothing was changed. Reload and try again; if it is hidden or not yet public, write to hello@plugservices.ca.', 'Impossible de lire tous les réglages de billets de cet événement ; rien n’a été modifié. Rechargez et réessayez ; s’il est masqué ou pas encore public, écrivez à hello@plugservices.ca.'))); }
      var was = {}; (P.tiers || []).forEach(function (t) { was[H.fold(text(t.name))] = t; });
      return call('/portal/update-event', { id: ev.id, tiers: tiers.map(function (t) { var o = { name: t.name, price: t.price, qty: t.cap, seats: t.seats || 1 }, w = was[H.fold(t.orig || t.name)] || {}; if (t.pass === undefined ? w.pass : t.pass) { o.pass = true; }
        /* The server files sale windows under the ticket's name, so a renamed ticket must carry its own along. */
        ['sale_start', 'sale_end'].forEach(function (k) { if (t[k] !== undefined) { o[k] = t[k]; } else if (w[k] && t.orig && H.fold(t.orig) !== H.fold(t.name)) { o[k] = w[k]; } }); return o; }) })
        .then(function (r) {
          P.tiers = tiers.map(function (t) { var w = was[H.fold(t.orig || t.name)] || {}; return Object.assign({}, w, { name: t.name, price: t.price, pass: t.pass === undefined ? !!w.pass : t.pass, sale_start: t.sale_start === undefined ? w.sale_start : t.sale_start || null, sale_end: t.sale_end === undefined ? w.sale_end : t.sale_end || null }); });
          tiers.forEach(function (t) { delete t.orig; }); ev.rawTiers = tiers; if (ev.tiers.length) { ev.tiers = tiers; ev.cap = tiers.reduce(function (n, t) { return n + t.cap * (t.seats || 1); }, 0); } return r;
        });
    },
    savePayout: function (method, target) { return call('/portal/payout-method', { method: method, target: target }).then(function (r) { H.S.data.payout.method = r.payout_method; H.S.data.payout.target = r.payout_target; return r; }); },
    /* Publishing goes through the site's own event form (reCAPTCHA + safety screen): hand it the finished draft. */
    publishEvent: function (w) {
      var fr = w.descFr && w.descFr !== w.desc ? '\n\n— Français —\n' + (w.titleFr && w.titleFr !== w.title ? w.titleFr + '\n' : '') + w.descFr : '';
      var d = { 'event-title': w.title, organizer: H.S.data.ws.name, email: H.S.data.user.email, category: w.category, 'event-format': w.format === 'online' ? 'Online' : 'In-Person', city: w.format === 'online' ? 'Online' : w.city, venue: w.venue, address: w.address, 'online-url': w.onlineUrl,
        'event-date': w.date, 'start-time': w.time, 'end-time': w.endTime, 'date-mode': 'one', description: w.desc + fr,
        'ticket-tiers': w.tiers.map(function (t) { return t.name + ' $' + (t.free ? 0 : +t.price) + (+t.cap ? ' x' + +t.cap : ''); }).join('\n'), __when: { mode: 'one', rows: [], days: [], until: '', stops: [] } };
      /* Another plugservices.ca address cannot read this one's storage, so the draft travels in the link instead (never sent to a server). */
      if (!H.home) { return Promise.resolve({ ok: true, go: 'https://plugservices.ca/organizer-hub/#draft=' + encodeURIComponent(JSON.stringify(d)) }); }
      if (!H.disk.set('plug_event_draft_v1', { t: Date.now(), d: d })) { return Promise.reject(new Error(H.T('This browser is blocking storage, so the draft could not be handed over.', 'Ce navigateur bloque le stockage : le brouillon n’a pas pu être transféré.'))); }
      return Promise.resolve({ ok: true, go: '/create-event.html' });
    },
    /* memo remembers what already went up, so trying again never sends a photo twice. */
    publishGallery: function (g, files, onStep, memo) {
      var act = actAs, D = H.S.data, halt = function () { if (memo.stop) { var e = new Error('stopped'); e.stale = e.stopped = true; throw e; } };
      memo = memo || {}; halt(); if (memo.ev !== g.eventId) { memo.ev = g.eventId; memo.slug = ''; memo.done = []; }
      return (memo.slug ? Promise.resolve({ slug: memo.slug }) : call('/portal/galleries/create', { event_id: g.eventId }, { act: act })).then(function (c) {
        memo.slug = c.slug;
        var i = 0, bad = [], base = '/portal/galleries/' + encodeURIComponent(c.slug);
        var step = function () {
          halt(); if (i >= files.length) { return Promise.resolve(); } onStep(i + 1, files.length); if (memo.done.indexOf(files[i]) > -1) { i++; return step(); }
          return H.shrink(files[i]).then(function (f) { halt(); var fd = new FormData(); fd.append('file', f, f.name); return call(base + '/upload', fd, { ms: 180000, act: act }); }).then(function () { memo.done.push(files[i]); }, function (e) { if (e.status === 401 || e.stopped) { throw e; } bad.push(files[i].name); }).then(function () { i++; return step(); });
        };
        return Promise.resolve().then(step).then(function () {
          halt(); if (bad.length === files.length) { throw new Error(H.T('None of the photos uploaded. Check your connection and try again.', 'Aucune photo n’a été envoyée. Vérifiez votre connexion et réessayez.')); }
          return g.hidden ? {} : call(base + '/submit', { rights: '1' }, { act: act });   /* going live is what queues the "photos ready" email server-side */
        }).then(function (r) { if (H.S.data.ws.id === D.ws.id) { H.live.extras(H.S.data); } return { ok: true, url: r.url, failed: bad }; });
      });
    }
  };
  /* A draft handed over from organizer.plugservices.ca: keep only the plain fields the event form knows, then open the form. */
  if (H.home && /^#draft=/.test(location.hash)) {
    try {
      var got = JSON.parse(decodeURIComponent(location.hash.slice(7))), keep = { __when: { mode: 'one', rows: [], days: [], until: '', stops: [] } };
      ['event-title', 'organizer', 'email', 'category', 'event-format', 'city', 'venue', 'address', 'online-url', 'event-date', 'start-time', 'end-time', 'date-mode', 'description', 'ticket-tiers'].forEach(function (k) { if (typeof got[k] === 'string') { keep[k] = got[k].slice(0, 20000); } });
      if (keep['event-title'] && H.disk.set('plug_event_draft_v1', { t: Date.now(), d: keep })) { location.replace('/create-event.html'); }
    } catch (e) { history.replaceState(null, '', location.pathname); }
  }
  H.api = H.S.mode === 'live' ? H.live : H.demo;
})(window.Hub);
