/* Talks to the existing PlugServices guest endpoints. No sample data in here. */
var Backend = (function () {
  var API = 'https://tickets.plugservices.ca/wp-json/plug/v1', SITE = 'https://plugservices.ca';
  var KEY = 'plug_guest', CACHE = 'plug_tix_cache';
  var query = new URLSearchParams(location.search), me = '', prefsKey = '';

  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  function forget() { try { localStorage.removeItem(KEY); localStorage.removeItem(CACHE); } catch (e) { /* private mode */ } }
  function session() {
    var x = read(KEY);
    if (x && x.s && (!x.exp || Date.parse(x.exp) > Date.now())) { return x; }
    if (x) { forget(); }
    return null;
  }
  function call(path, body, ms) {
    var h = {}, s = session(), ac = new AbortController(), timer = ms && setTimeout(function () { ac.abort(); }, ms);
    if (s) { h['X-Plug-Guest'] = s.s; }
    if (body) { h['Content-Type'] = 'application/json'; }
    return fetch(API + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined, signal: ac.signal })
      .then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) {
          if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; e.body = j; throw e; }
          return j;
        });
      }).finally(function () { clearTimeout(timer); });
  }
  function soft(p, fallback) { return p.catch(function () { return fallback; }); }

  /* The feed and gallery titles carry HTML entities; this returns plain text. */
  function plain(s) { var d = new DOMParser().parseFromString(String(s == null ? '' : s), 'text/html'); return d.body.textContent.trim(); }
  function http(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
  function norm(s) { return plain(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }

  function eventOf(raw) {
    var e = raw.plug_event || {}, when = String(e.next_occurrence || e.event_upcoming_datetime || e.event_start_datetime || '');
    var prices = (e.tiers || []).map(function (t) { return Number(t.price); }).filter(function (n) { return isFinite(n); });
    return {
      slug: raw.slug, title: plain(raw.title && raw.title.rendered), link: http(raw.link), img: http(e.thumb),
      date: when.slice(0, 10) || e.event_start_date || '', time: when.slice(11, 16) || e.event_start_time || '',
      venue: plain(e.mep_location_venue), city: plain(e.mep_city), region: plain(e.mep_state || ''), country: plain(e.mep_country || ''), tz: e.mep_time_zone_display || '',
      price: e.external_ticket_url || !prices.length ? null : Math.min.apply(null, prices), many: prices.length > 1,
      org: plain((e.mep_org || [])[0] || ''), dress: plain(e.dress_code || ''), off: /cancel|postpon/i.test(e.plug_status || '')
    };
  }
  function ticketOf(t, events) {
    var ev = events.filter(function (e) { return (t.event_link && e.link === t.event_link) || norm(e.title) === norm(t.event); })[0] || {};
    return {
      id: 't' + (t.attendee || t.ticket_no || t.code), code: String(t.code || t.ticket_no || ''), event: plain(t.event), link: http(t.event_link),
      date: t.date || '', time: t.time || '', venue: plain(t.venue || ev.venue || ''), city: ev.city || '', region: ev.region || '', country: ev.country || '', tz: ev.tz || '',
      type: plain(t.type || ''), dress: ev.dress || '', img: http(t.image) || ev.img || '', used: !!t.checked_in, online: http(t.online_url)
    };
  }
  function galleryOf(g) {
    var sp = g.sponsor || null;
    return {
      slug: g.slug, title: plain(g.title), date: g.date || '', city: plain(g.city), count: Number(g.photos) || 0, views: g.counts ? Number(g.counts.views) || 0 : 0,
      cover: http(g.cover), event_url: http(g.event_url), sponsor: sp && sp.name ? { name: plain(sp.name), url: http(sp.url), img: http(sp.logo) } : null
    };
  }
  function feed() { return soft(fetch(SITE + '/api/events').then(function (r) { return r.json(); }), []).then(function (x) { return (Array.isArray(x) ? x : x.events || []).map(eventOf); }); }

  function build(d, offline) {
    me = d.email;
    var none = Promise.resolve(null);
    return Promise.all([
      offline ? Promise.resolve([]) : feed(),
      offline ? none : soft(call('/galleries'), null), offline ? none : soft(call('/portal/saved'), null), offline ? none : soft(call('/portal/prefs'), null)
    ]).then(function (r) {
      var events = r[0], tickets = (d.tickets || []).map(function (t) { return ticketOf(t, events); });
      var all = ((r[1] && r[1].galleries) || []).filter(function (g) { return g && g.slug; }).map(galleryOf);
      var mine = all.filter(function (g) { return tickets.some(function (t) { return (t.link && g.event_url === t.link) || norm(t.event) === norm(g.title); }); });
      var follows = (d.follows || []).map(function (f) {
        var next = events.filter(function (e) { return f.name && norm(e.org) === norm(f.name) && !e.off; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
        return { id: 'o' + f.id, raw: f.id, name: plain(f.name), page: http(f.page), since: f.since, undo: f.unfollow, next: next && next.title };
      });
      var name = plain(d.name || '');
      return {
        me: { name: name || d.email, first: name.split(/\s+/)[0] || '', email: d.email }, tickets: tickets, offline: offline,
        orders: (d.orders || []).map(function (o) { return { no: String(o.no), date: o.date, total: o.total, status: plain(o.status), items: plain(o.items) }; }),
        follows: follows, galleries: mine.length ? mine : all.slice(0, 4), galleriesMine: mine.length > 0,
        events: events, saved: (r[2] && r[2].saved) || [], prefs: r[3]
      };
    });
  }
  function keep(d) {
    if (!session()) { return; }
    write(CACHE, { email: d.email, name: d.name || '', saved_at: new Date().toISOString(), tickets: (d.tickets || []).slice(0, 60).map(function (x) {
      return { event: x.event, date: x.date, time: x.time, code: x.code, ticket_no: x.ticket_no, type: x.type, attendee: x.attendee, image: x.image, event_link: x.event_link, checked_in: x.checked_in, venue: x.venue };
    }) });
  }
  function cached() {
    var c = read(CACHE), s = session();
    if (!c || !s || !c.email) { return null; }
    if (s.email && s.email.toLowerCase() !== c.email.toLowerCase()) { return null; }
    if (!s.exp && (!c.saved_at || Date.now() - Date.parse(c.saved_at) > 30 * 864e5)) { return null; }
    return c;
  }
  function open(d) { keep(d); return build(d, false).then(function (x) { return { state: 'in', data: x, city: x.prefs && x.prefs.city }; }); }
  function resume() {
    if (!session()) { return Promise.resolve({ state: 'out' }); }
    return call('/portal/guest-me', null, 4000).then(function (d) {
      if (!d || !d.email) { throw new Error('bad reply'); }
      return open(d);
    }).catch(function (e) {
      /* Only a refusal ends the session. A slow or failing server at the door must not cost anyone their code. */
      if (e.status === 401 || e.status === 403) { forget(); return { state: 'out', why: 'gEnded' }; }
      var c = cached();
      if (c) { return build(c, true).then(function (x) { return { state: 'in', data: x }; }); }
      return { state: 'fail' };
    });
  }
  function tidyUrl() { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* sandboxed */ } }

  return {
    demo: false, wallet: false, bulk: false, instantTransfer: false, print: true, signOutAll: true,
    wantsPrefs: query.get('prefs') === '1', wantsJoin: query.get('join') === '1',
    now: function () { return new Date(); },
    start: function () {
      var token = query.get('token'), move = query.get('transfer'), aid = parseInt(query.get('t') || '0', 10);
      if (query.get('e') && query.get('t') && !token) {
        prefsKey = '?e=' + encodeURIComponent(query.get('e')) + '&t=' + encodeURIComponent(query.get('t'));
        return call('/portal/prefs' + prefsKey).then(function (p) { return { state: 'prefs', prefs: p }; }, function () { prefsKey = ''; return { state: 'out', why: 'prefsBad' }; });
      }
      if (token) {
        tidyUrl();
        return call('/portal/guest-claim', { token: token }).then(function (d) {
          if (!d || !d.email) { throw new Error('bad reply'); }
          if (d.session) { write(KEY, { s: d.session, exp: d.expires || '', email: d.email }); }
          return open(d);
        }).catch(function () { return { state: 'out', why: 'gExpired' }; });
      }
      if (move && aid) {
        tidyUrl();
        return call('/portal/transfer-confirm', { token: move, attendee_id: aid }).then(function (j) {
          if (!j || !j.ok) { throw new Error('refused'); }
          return { ok: true, name: plain(j.to_name) };
        }).catch(function () { return { ok: false }; }).then(function (res) {
          return resume().then(function (r) { r.moved = res; return r; });
        });
      }
      return resume();
    },
    retry: resume,
    ask: function (email) { return call(query.get('join') === '1' ? '/portal/guest-join' : '/portal/guest', { email: email }).then(function (d) { if (!d || !d.ok) { throw new Error('refused'); } }); },
    gallery: function (g) {
      return call('/gallery/' + encodeURIComponent(g.slug)).then(function (d) {
        return ((d && d.items) || []).filter(function (x) { return x.type === 'image'; }).map(function (x) { return { thumb: http(x.thumb) || http(x.large), large: http(x.large) || http(x.thumb), alt: plain(x.alt || '') }; });
      });
    },
    transfer: function (t, name, email) {
      return call('/portal/transfer-request', { code: t.code, from_email: me, to_email: email, to_name: name }).then(function (j) {
        if (!j || !j.ok) { throw new Error('refused'); }
        return { done: false, message: plain(j.message || '') };
      });
    },
    follow: function (o, on) {
      if (on) { return call('/follow', { email: me, organizer: o.raw, name: o.name, source: 'guest-portal' }).then(function (j) { if (j && j.unfollow) { o.undo = j.unfollow; } return { pending: !!(j && j.check_email && j.status !== 'active') }; }); }
      var pair = String(o.undo || '').split('.'); /* "row id.token", as the server issues it */
      return call('/follow/unfollow', { f: pair[0], t: pair[1] });
    },
    save: function (slug, on) { return call('/portal/saved', { slug: slug, on: on }); },
    prefs: function (p) { return call('/portal/prefs' + prefsKey, p); },
    galleryUrl: function (g) { return SITE + '/photos?g=' + encodeURIComponent(g.slug); },
    signOut: function (all) { return soft(call('/portal/guest-logout', { all: !!all }), null).then(function () { forget(); location.replace(location.pathname); }); }
  };
})();
