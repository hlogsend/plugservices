/* Live adapter: the existing PlugServices REST bridge (plug/v1), signed in by the normal session cookie.
   Maps its replies onto the same model the sample data uses. It never falls back to sample data. */
(function (H) {
  'use strict';
  var API = 'https://tickets.plugservices.ca/wp-json/plug/v1';
  var actAs = 0, pending = H.disk.get('plughub.doorqueue', []);

  function call(path, body, opt) {
    opt = opt || {};
    var u = API + path + (path.indexOf('?') < 0 ? '?' : '&') + 'nc=' + Date.now() + (actAs ? '&act_as=' + actAs : '');
    var o = { credentials: 'include' }, ctl = window.AbortController ? new AbortController() : null;
    if (body instanceof FormData) { o.method = 'POST'; o.body = body; }
    else if (body) { o.method = 'POST'; o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(body); }
    if (ctl) { o.signal = ctl.signal; }
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, opt.ms || 45000) : 0;
    return fetch(u, o).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        clearTimeout(timer);
        if (!r.ok) {
          var first = j.errors ? j.errors[Object.keys(j.errors)[0]] : '';
          var e = new Error(j.message || first || 'HTTP ' + r.status); e.status = r.status; e.code = j.code; throw e;
        }
        return j;
      });
    }, function (err) { clearTimeout(timer); var e = new Error('network'); e.network = true; e.cause = err; throw e; });
  }
  function n(v) { var x = parseFloat(v); return isFinite(x) ? x : 0; }
  function soft(p) { return p.catch(function () { return null; }); }
  function text(s) { var t = document.createElement('textarea'); t.innerHTML = String(s || '').replace(/</g, '&lt;'); return t.value; }   /* WordPress titles arrive entity-encoded */

  function map(org, me) {
    var today = H.ymd(new Date());
    var events = (org.events || []).map(function (e) {
      var date = String(e.date || '').slice(0, 10);
      var tiers = (e.tiers || []).map(function (t, i) { return { id: 't' + i, name: text(t.name), price: null, sold: n(t.sold), cap: n(t.capacity) }; });
      var u = ''; try { u = new URL(e.link).pathname.split('/').filter(Boolean).pop() || ''; } catch (x) {}
      return { id: e.id, slug: u, url: u ? 'https://plugservices.ca/event?e=' + u : e.link, title: text(e.title), date: date, time: '', venue: '', city: '', img: '', status: date && date < today ? 'past' : 'live',
        tiers: tiers.length && !e.uncapped ? tiers : [], rawTiers: tiers, sold: n(e.sold), cap: e.uncapped ? 0 : n(e.capacity), presentCount: n(e.checked_in), gross: n(e.gross), refunds: n(e.refunds), daily: null };
    }).sort(function (a, b) { return a.status === b.status ? (a.status === 'live' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)) : (a.status === 'live' ? -1 : 1); });
    /* The bridge returns the latest 50 orders only: a 30-day curve is honest only if those reach back 30 days. */
    var orders = org.orders || [], start = H.ymd(H.addDays(-29)), oldest = orders.reduce(function (m, o) { return o.date && o.date < m ? o.date : m; }, today);
    var truncated = orders.length >= 50 && oldest > start;
    events.forEach(function (e) {
      var by = {}; orders.forEach(function (o) { if (text(o.event) === e.title) { by[o.date] = (by[o.date] || 0) + n(o.total); } });
      e.daily = []; for (var i = -29; i <= 0; i++) { var d = H.ymd(H.addDays(i)); e.daily.push({ day: d, amount: by[d] || 0 }); }
    });
    var name = text(org.name || me.name || '');
    var next = events.filter(function (e) { return e.gross - e.refunds > 0 && H.daysUntil(H.payoutDate(e.date)) >= 0; }).sort(function (a, b) { return a.date.localeCompare(b.date); })[0];
    return {
      ws: { id: String(actAs || 'self'), name: name, short: name, city: '', verified: false, img: '' }, user: { name: text(me.name), email: me.email || '' },
      events: events,
      attendees: (org.attendees || []).map(function (a) { return { id: a.id, code: String(a.code || a.id), name: text(a.name), email: a.email || '', eventId: a.event_id, tierLabel: text(a.type), checkedIn: !!a.checked_in, at: '' }; }),
      revenue: { base: n(org.gross) - n(org.refunds), prev: 0, added: 0, label: 'all' },
      funnel: { views: null, clicks: null, trend: null }, transfers: null, transferCount: null, team: [], links: [], galleries: [], sponsor: null,
      payout: { method: org.payout_method || '', target: org.payout_target || '', bank: '', verified: false, etaDays: next && n(org.due) > 0 ? H.daysUntil(H.payoutDate(next.date)) : null, next: n(org.due), paid: n(org.paid),
        history: (Array.isArray(org.payouts) ? org.payouts : []).map(function (p) { return { date: p.date || '', amount: n(p.amount), ref: p.ref || p.reference || '', note: p.method || '' }; }).reverse() },
      autoTranslate: H.disk.get('plughub.autotr', false), truncated: truncated, role: org.acting_for && org.acting_for.role || ''
    };
  }

  H.live = {
    pending: function () { return pending.length; },
    save: function () { H.disk.set('plughub.autotr', H.S.data.autoTranslate); },
    load: function () {
      return call('/portal/me').then(function (me) {
        if (!me.logged_in) { var e = new Error('signin'); e.signin = true; throw e; }
        return call('/portal/organizer').then(function (org) {
          if (!Array.isArray(org.events)) { throw new Error('bad reply'); }
          var D = H.S.data = map(org, me);
          H.S.scannerOnly = D.role === 'door';   /* the SERVER enforces the door role; this only matches the screen to it */
          D.workspaces = [{ id: 'self', name: text(me.name), city: '' }].concat((me.team_of || []).map(function (t) { return { id: String(t.owner_id), name: text(t.owner_name), city: '' }; }));
          if (!H.S.scannerOnly) { H.live.extras(D); }
          return D;
        });
      });
    },
    /* The once-a-minute refresh asks only for sales and check-ins, and keeps the rest. */
    refresh: function () {
      var old = H.S.data;
      return call('/portal/organizer').then(function (org) {
        if (!Array.isArray(org.events) || H.S.data !== old) { return; }
        var D = map(org, old.user); D.user = old.user;
        ['funnel', 'team', 'links', 'galleries', 'transferCount', 'workspaces', 'ws'].forEach(function (k) { D[k] = old[k]; });
        D.payout.verified = old.payout.verified; D.payout.bank = old.payout.bank; H.S.data = D;
      });
    },
    /* Secondary panels fill in as they arrive; one failing never blanks the page. */
    extras: function (D) {
      var again = function () { if (H.S.data === D) { H.render(); } };
      soft(call('/portal/stats')).then(function (s) {
        if (!s || !s.events) { return; }
        var v = 0, c = 0; s.events.forEach(function (e) { v += n(e.pv && e.pv[30]); c += n(e.tix && e.tix[30]); });
        D.funnel.views = v; D.funnel.clicks = c;
        var wk = function (a, b) { return (s.days || []).slice(a, b).reduce(function (t, d) { return t + n(d.pv); }, 0); };
        var now = wk(-7), was = wk(-14, -7); D.funnel.trend = was ? Math.round((now - was) / was * 100) : null; again();
      });
      soft(call('/portal/team')).then(function (t) { if (t && t.members) { D.team = t.members.filter(function (m) { return m.status !== 'revoked'; }); again(); } });
      soft(call('/portal/promoters')).then(function (p) { if (p && p.promoters) { D.links = p.promoters.filter(function (x) { return !x.retired; }).map(function (x) { return { id: x.id, name: text(x.name), code: x.code, channel: 'promoter', eventId: (x.events || [])[0] || '', clicks: n(x.clicks), tickets: n(x.tickets) }; }); again(); } });
      soft(call('/portal/galleries')).then(function (g) {
        if (g && g.galleries) { D.galleries = g.galleries.map(function (x) { var th = (x.recent || []).filter(function (r) { return r.url; }); return { slug: x.slug, title: text(x.title), eventId: x.event_id, photos: n(x.photos) + n(x.videos), views: n(x.views), impressions: null, published: !!x.published, url: x.url, img: th.length ? th[th.length - 1].url : '' }; }); again(); }
      });
      soft(call('/portal/payments')).then(function (p) { if (p && p.payments) { D.transferCount = p.payments.filter(function (x) { return /interac|transfer|virement/i.test(x.pm); }).length; again(); } });
      if (!actAs) { soft(call('/portal/stripe-connect')).then(function (s) { if (s && s.payouts_enabled) { D.payout.verified = true; D.payout.bank = 'Stripe'; again(); } }); }
      if (H.selected()) { H.live.detail(H.selected()).then(again); }
    },
    /* Prices, venue and hours live on the per-event route. */
    detail: function (ev) {
      if (!ev || ev.detailed) { return Promise.resolve(ev); }
      return soft(call('/portal/event?id=' + encodeURIComponent(ev.id))).then(function (d) {
        if (!d) { return ev; }
        ev.detailed = true; ev.time = d.time || ''; ev.endTime = d.end_time || ''; ev.venue = text(d.venue); ev.city = text(d.city);
        var have = {}; (ev.rawTiers || []).forEach(function (t) { have[H.fold(t.name)] = t; });
        ev.rawTiers = (d.tiers || []).map(function (t, i) { var k = have[H.fold(text(t.name))]; return { id: 't' + i, name: text(t.name), price: n(t.price), sold: k ? k.sold : n(t.sold), cap: n(t.qty) }; });
        if (ev.tiers.length) { ev.tiers = ev.rawTiers; }
        return ev;
      });
    },
    switchWs: function (id) { actAs = id === 'self' ? 0 : +id || 0; return H.live.load(); },
    checkin: function (id, undo) {
      var a = H.S.data.attendees.filter(function (x) { return String(x.id) === String(id); })[0], ev = a && H.event(a.eventId);
      var bump = function (d) { if (ev) { ev.presentCount = Math.max(0, ev.presentCount + d); } };
      return call('/portal/checkin', undo ? { attendee_id: id, undo: 1 } : { attendee_id: id }, { ms: 9000 }).then(function (r) {
        if (undo) { if (a && a.checkedIn) { bump(-1); } if (a) { a.checkedIn = false; } return { ok: true }; }
        if (r.already_checked_in) { if (a) { a.checkedIn = true; a.at = r.checked_at || a.at; } return { ok: false, already: true, at: r.checked_at }; }
        if (a && !a.checkedIn) { a.checkedIn = true; a.at = r.checked_at || ''; bump(1); }
        return { ok: true, at: r.checked_at };
      }).catch(function (e) {
        if (!e.network || undo || !a) { throw e; }
        /* Venue Wi-Fi drops. Admit from the list already on this phone and tell the server later. */
        if (a.checkedIn) { return { ok: false, already: true, at: a.at, offline: true }; }
        a.checkedIn = true; a.at = new Date().toISOString(); bump(1);
        pending.push({ id: id, act: actAs }); H.disk.set('plughub.doorqueue', pending);
        return { ok: true, at: a.at, offline: true };
      });
    },
    flush: function () {
      if (!pending.length || H.live.busy) { return Promise.resolve([]); }
      H.live.busy = true; var clash = [];
      var step = function () {
        var p = pending[0]; if (!p) { return Promise.resolve(); }
        var keep = actAs; actAs = p.act; var req = call('/portal/checkin', { attendee_id: p.id }, { ms: 9000 }); actAs = keep;
        return req.then(function (r) { if (r.already_checked_in) { clash.push(p.id); } }, function (e) { if (e.network || e.status === 401 || e.status >= 500) { throw e; } clash.push(p.id); })
          .then(function () { pending.shift(); H.disk.set('plughub.doorqueue', pending); return step(); });
      };
      return step().catch(function () {}).then(function () { H.live.busy = false; return clash; });
    },
    resend: function (a) { return call('/portal/email-ticket', { email: a.email, code: a.code }); },
    confirmTransfer: function () { var e = new Error('admin'); e.code = 'admin_only'; return Promise.reject(e); },
    invite: function (email, role) { return call('/portal/team-invite', { email: email, role: role }).then(function (r) { H.S.data.team = H.S.data.team.filter(function (m) { return m.email !== email.toLowerCase(); }); H.S.data.team.unshift({ id: r.id, email: email.toLowerCase(), role: r.role, status: r.status }); return r; }); },
    revoke: function (id) { return call('/portal/team-revoke', { id: +id }).then(function (r) { H.S.data.team = H.S.data.team.filter(function (m) { return String(m.id) !== String(id); }); return r; }); },
    createLink: function (l) { return call('/portal/promoter-create', { name: l.name, events: [l.eventId] }).then(function (r) { l.id = r.promoter.id; l.code = r.promoter.code; l.clicks = 0; l.tickets = 0; H.S.data.links.unshift(l); return { ok: true, link: l }; }); },
    saveTiers: function (ev, tiers) { return call('/portal/update-event', { id: ev.id, tiers: tiers.map(function (t) { return { name: t.name, price: t.price, qty: t.cap }; }) }).then(function (r) { ev.rawTiers = tiers; if (ev.tiers.length) { ev.tiers = tiers; } return r; }); },
    savePayout: function (method, target) { return call('/portal/payout-method', { method: method, target: target }).then(function (r) { H.S.data.payout.method = r.payout_method; H.S.data.payout.target = r.payout_target; return r; }); },
    /* Publishing goes through the site's own event form (reCAPTCHA + safety screen): hand it the finished draft. */
    publishEvent: function (w) {
      var fr = w.descFr ? '\n\n— Français —\n' + (w.titleFr && w.titleFr !== w.title ? w.titleFr + '\n' : '') + w.descFr : '';
      var d = { 'event-title': w.title, organizer: H.S.data.ws.name, email: H.S.data.user.email, category: w.category, 'event-format': w.format === 'online' ? 'Online' : 'In-Person', city: w.format === 'online' ? 'Online' : w.city, venue: w.venue, address: w.address, 'online-url': w.onlineUrl,
        'event-date': w.date, 'start-time': w.time, 'end-time': w.endTime, 'date-mode': 'one', description: w.desc + fr,
        'ticket-tiers': w.tiers.map(function (t) { return t.name + ' $' + (t.free ? 0 : +t.price) + (+t.cap ? ' x' + +t.cap : ''); }).join('\n'), __when: { mode: 'one', rows: [], days: [], until: '', stops: [] } };
      if (!H.disk.set('plug_event_draft_v1', { t: Date.now(), d: d })) { return Promise.reject(new Error(H.T('This browser is blocking storage, so the draft could not be handed over.', 'Ce navigateur bloque le stockage : le brouillon n’a pas pu être transféré.'))); }
      return Promise.resolve({ ok: true, go: '/create-event.html' });
    },
    publishGallery: function (g, files, onStep) {
      return call('/portal/galleries/create', { event_id: g.eventId }).then(function (c) {
        var i = 0, bad = [], base = '/portal/galleries/' + encodeURIComponent(c.slug);
        var step = function () {
          onStep(i, files.length); if (i >= files.length) { return Promise.resolve(); }
          var fd = new FormData(); fd.append('file', files[i], files[i].name);
          return call(base + '/upload', fd, { ms: 180000 }).catch(function (e) { bad.push(files[i].name + ' — ' + e.message); }).then(function () { i++; return step(); });
        };
        return step().then(function () {
          if (bad.length === files.length) { throw new Error(bad[0]); }
          return call(base + '/submit', { rights: '1' });   /* going live is what queues the "photos ready" email server-side */
        }).then(function (r) { H.live.extras(H.S.data); return { ok: true, url: r.url, failed: bad }; });
      });
    }
  };
  H.api = H.S.mode === 'live' ? H.live : H.demo;
})(window.Hub);
