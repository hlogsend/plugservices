/* Sample data. Deterministic, so the same figures appear on every load, and built from
   individual tickets so every total on screen is a sum of rows you can open. */
(function (H) {
  'use strict';
  var KEY = 'plughub.demo.v2';
  var FIRST = 'Amina,Kwame,Fatou,Jean,Chantal,Kofi,Zainab,Serge,Nadia,Emeka,Grace,Didier,Aïcha,Samuel,Ruth,Ibrahim,Esther,Patrick,Mariam,Tunde,Claire,Moussa,Joy,Alain,Hawa,Daniel,Sandrine,Yaw,Lydia,Olivier'.split(',');
  var LAST = 'Mensah,Diallo,Okafor,Tremblay,Nkemelu,Traoré,Adeyemi,Mbeki,Kamara,Owusu,Bouchard,Ndiaye,Abebe,Fofana,Eze,Kouassi,Osei,Mutombo,Gagnon,Balogun,Sesay,Tchoumi,Warsame,Lavoie,Amoah,Cissé,Obi,Ngoma,Asante,Roy'.split(',');
  function person(i) { return FIRST[(i * 7 + Math.floor(i / 30)) % 30] + ' ' + LAST[(i * 11 + Math.floor(i / 30) * 3) % 30]; }
  function people(ev, from, present) {
    var out = [], n = from;
    ev.tiers.forEach(function (t) {
      for (var k = 0; k < t.sold; k++) {
        var nm = person(n);
        out.push({ id: 9000 + n, code: String(48210000 + n * 37), name: nm, email: H.slug(nm).replace(/-/g, '.') + n + '@example.com', eventId: ev.id, tierId: t.id, checkedIn: false, at: '' });
        n++;
      }
    });
    /* spread arrivals across the list, not the first N names */
    for (var i = 0, idx = 0; i < present; i++) { while (out[idx % out.length].checkedIn) { idx++; } out[idx % out.length].checkedIn = true; idx += 7; }
    return out;
  }
  /* A 30-day curve scaled so its days add up to an exact total, to the cent. */
  function curve(shape, total) {
    var sum = shape.reduce(function (a, b) { return a + b; }, 0), acc = 0;
    return shape.map(function (v, i) {
      var c = i === shape.length - 1 ? Math.round(total * 100) - acc : Math.round(v / sum * total * 100); acc += c;
      return { day: H.ymd(H.addDays(i - 29)), amount: c / 100 };
    });
  }
  var A = [2, 5, 9, 13, 17, 20, 22, 22, 21, 20, 19, 19, 21, 25, 31, 37, 41, 43, 42, 40, 37, 34, 32, 31, 33, 38, 45, 53, 60, 66];
  var B = [1, 1, 2, 3, 3, 4, 5, 5, 4, 4, 5, 6, 7, 8, 8, 7, 8, 9, 10, 10, 9, 10, 11, 12, 12, 13, 14, 14, 15, 16];
  function T(id, name, nameFr, price, sold, cap) { return { id: id, name: name, nameFr: nameFr, price: price, sold: sold, cap: cap }; }

  function rapha() {
    var d = function (n) { return H.ymd(H.addDays(n)); };
    var gala = { id: 101, slug: 'calgary-all-white-summer-gala', title: 'Calgary All-White Summer Gala', titleFr: 'Gala d’été tout en blanc de Calgary', status: 'live', date: d(2), time: '19:00', endTime: '01:00', venue: 'Rapha House Ballroom', address: '1200 9 Ave SE', city: 'Calgary', desc: 'An all-white evening of dinner, live music and dancing. Doors at 7 p.m. Dress code: white.', category: 'Gala', img: 'assets/gala.jpg',
      tiers: [T('eb', 'Early Bird', 'Prévente', 60, 250, 250), T('ga', 'General Admission', 'Admission générale', 65, 382, 500), T('vip', 'VIP Table', 'Table VIP', 1200, 40, 50), T('cp', 'Couple Pass', 'Forfait couple', 110, 42, 50)], daily: curve(A, 38370) };
    var brunch = { id: 102, slug: 'sunday-afrobrunch-calgary', title: 'Sunday Afrobrunch Calgary', titleFr: 'Afrobrunch du dimanche à Calgary', status: 'live', date: d(14 + (7 - H.addDays(14).getDay()) % 7), time: '11:00', endTime: '16:00', venue: 'East Village Terrace', city: 'Calgary', desc: 'Afrobeats, jollof and waffles on the terrace. Children are welcome.', category: 'Brunch & Family', img: 'assets/brunch.jpg',
      tiers: [T('ga', 'Brunch Seat', 'Place brunch', 20, 80, 250), T('bs', 'Brunch + Live Show', 'Brunch et spectacle', 60, 48, 100)], daily: curve(B, 4480) };
    var past = { id: 103, slug: 'summer-brunch-calgary', title: 'Summer Brunch Calgary', titleFr: 'Brunch d’été de Calgary', status: 'past', date: d(-3), time: '11:00', endTime: '16:00', venue: 'Prairie Garden', city: 'Calgary', category: 'Brunch & Family', img: 'assets/brunch.jpg',
      tiers: [T('ad', 'Adult', 'Adulte', 30, 212, 240), T('kd', 'Kids 5–15', 'Enfants 5 à 15 ans', 20, 58, 80)], daily: null };
    /* Two older, fully paid events, so the payout history has something real behind it. */
    var old = function (id, title, fr, ago, sold, price, img) { return { id: id, slug: H.slug(title), title: title, titleFr: fr, status: 'past', date: d(ago), time: '19:00', endTime: '23:30', venue: 'Rapha House Ballroom', city: 'Calgary', category: 'Party', img: img, tiers: [T('ga', 'General Admission', 'Admission générale', price, sold, sold + 40)], daily: null, presentCount: Math.round(sold * .9) }; };
    var harvest = old(104, 'Harvest Mixer', 'Soirée des récoltes', -48, 203, 60, 'assets/gala.jpg'), roof = old(105, 'Rooftop Social', 'Soirée sur le toit', -104, 229, 40, 'assets/gala.jpg');
    return {
      ws: { id: 'rapha', name: 'Rapha House Events', short: 'Rapha House', city: 'Calgary', verified: true, img: 'assets/org.jpg' },
      user: { name: 'Rapha House', email: 'host@example.com' },
      events: [gala, brunch, past, harvest, roof], currency: 'CAD', role: '',
      attendees: people(gala, 1, 412).concat(people(brunch, 801, 76)).concat(people(past, 1001, 251)),
      revenue: { base: 42850, prev: 36252.12, added: 0, label: '30d' },
      funnel: { views: 12400, clicks: 1141, trend: 14 },
      transfers: [
        { id: 'e1', name: 'John Boateng', email: 'john.boateng@example.com', amount: 120, qty: 2, eventId: 102, tierId: 'bs', ref: 'CAx7Rb92Q', sent: 38, status: 'pending' },
        { id: 'e2', name: 'Mariam Kamara', email: 'mariam.kamara@example.com', amount: 65, qty: 1, eventId: 101, tierId: 'ga', ref: 'CAk4Tm18Z', sent: 126, status: 'pending' },
        { id: 'e3', name: 'Didier Tchoumi', email: 'didier.tchoumi@example.com', amount: 40, qty: 2, eventId: 102, tierId: 'ga', ref: 'CAp9Wd55L', sent: 311, status: 'pending' }],
      team: [{ id: 1, email: 'door1@example.com', role: 'door', status: 'active' }, { id: 2, email: 'door2@example.com', role: 'door', status: 'invited' }, { id: 3, email: 'manager@example.com', role: 'manager', status: 'active' }],
      links: [{ id: 1, name: 'Instagram bio', channel: 'instagram', eventId: 101, clicks: 4210, tickets: 61 }, { id: 2, name: 'WhatsApp broadcast', channel: 'whatsapp', eventId: 101, clicks: 2875, tickets: 88 }, { id: 3, name: 'TikTok teaser', channel: 'tiktok', eventId: 101, clicks: 1630, tickets: 17 }],
      galleries: [{ slug: 'summer-brunch-calgary', title: 'Summer Brunch Calgary', titleFr: 'Brunch d’été de Calgary', eventId: 103, photos: 184, views: 12400, impressions: 138000, published: true, img: 'assets/brunch.jpg', thumbs: [], raw: { downloads: 611, shares: 74, followers: 38, ready: { total: 214, sent: 214 }, photographer: '', photographer_url: '', recent: [{ id: 1, url: 'assets/brunch.jpg', featured: true }, { id: 2, url: 'assets/gala.jpg', featured: false }], pending: [{ id: 3, url: 'assets/gala.jpg' }] } }],
      sponsor: { name: 'Calgary African Market', price: 19, on: true, clicks: 2310 },
      payout: { method: 'Interac e-Transfer', target: 'host@example.com', bank: 'RBC', verified: true, etaDays: 4, next: 104450, paid: 21340, rows: [{ event_id: 104, amount: 12180, date: d(-41), method: 'interac', ref: 'PS-2091' }, { event_id: 105, amount: 9160, date: d(-97), method: 'interac', ref: 'PS-1844' }],
        history: [{ date: d(-41), amount: 12180, ref: 'PS-2091', method: 'interac', event: 'Harvest Mixer' }, { date: d(-97), amount: 9160, ref: 'PS-1844', method: 'interac', event: 'Rooftop Social' }] },
      autoTranslate: false, truncated: false
    };
  }
  function second() {
    var d = function (n) { return H.ymd(H.addDays(n)); };
    var ev = { id: 201, slug: 'montreal-kizomba-night', title: 'Montréal Kizomba Night', titleFr: 'Nuit Kizomba de Montréal', status: 'live', date: d(23), time: '21:00', endTime: '03:00', venue: 'Studio du Plateau', city: 'Montréal', category: 'Party', img: '',
      tiers: [T('ga', 'General Admission', 'Admission générale', 25, 64, 200), T('ls', 'Lesson + Party', 'Cours + soirée', 40, 22, 40)], daily: curve(B, 2480) };
    return { ws: { id: 'nuits', name: 'Nuits du Plateau', short: 'Nuits du Plateau', city: 'Montréal', verified: false, img: '' }, user: { name: 'Rapha House', email: 'host@example.com' },
      events: [ev], attendees: people(ev, 2001, 0), revenue: { base: 2480, prev: 0, added: 0, label: '30d' }, funnel: { views: 1830, clicks: 142, trend: null },
      transfers: [], team: [], links: [], galleries: [], sponsor: null,
      payout: { method: '', target: '', bank: '', verified: false, etaDays: null, next: 0, paid: 0, rows: [], history: [] }, currency: 'CAD', role: '', autoTranslate: true, truncated: false };
  }

  function boot() {
    var s = H.disk.get(KEY, null);
    if (!s || s.day !== H.ymd(new Date())) { s = { day: H.ymd(new Date()), current: 'rapha', all: { rapha: rapha(), nuits: second() } }; }
    return s;
  }
  var store = null;
  function wait(v, ms) { return new Promise(function (ok) { setTimeout(function () { ok(v); }, ms === undefined ? 260 : ms); }); }
  function fail(m) { return Promise.reject(new Error(m)); }
  function att(id) { return H.S.data.attendees.filter(function (a) { return String(a.id) === String(id); })[0]; }

  H.demo = {
    save: function () { if (store) { H.disk.set(KEY, store); } },
    reset: function () { H.disk.del(KEY); store = null; },
    load: function () {
      store = store || boot(); H.S.data = store.all[store.current]; ['inbox', 'codes', 'profile', 'promoters', 'promAsk'].forEach(function (k) { delete H.S.data[k]; });   /* fetched panels start fresh, so a half-finished load is never remembered */
      H.S.data.workspaces = Object.keys(store.all).map(function (k) { return store.all[k].ws; });
      return wait(H.S.data, 0);
    },
    switchWs: function (id) { store.current = id; H.demo.save(); return H.demo.load(); },
    checkin: function (id, undo) {
      var a = att(id); if (!a) { return fail('unknown'); }
      if (undo) { a.checkedIn = false; a.at = ''; H.demo.save(); return wait({ ok: true }, 60); }
      if (a.checkedIn) { return wait({ ok: false, already: true, at: a.at }, 60); }
      a.checkedIn = true; a.at = new Date().toISOString(); H.demo.save();
      return wait({ ok: true, at: a.at }, 60);
    },
    resend: function () { return wait({ ok: true }); },
    confirmTransfer: function (id) {
      var D = H.S.data, x = D.transfers.filter(function (r) { return r.id === id; })[0];
      if (!x) { return fail('unknown'); }
      if (x.status !== 'pending') { return wait({ ok: true, duplicate: true, tickets: x.tickets || [] }, 0); }   /* a double click can never issue twice */
      var ev = H.event(x.eventId), tier = ev.tiers.filter(function (t) { return t.id === x.tierId; })[0];
      var units = x.qty;
      if (tier.sold + units > tier.cap) { return fail('soldout'); }
      x.status = 'confirmed'; tier.sold += units; D.revenue.added += x.amount;
      ev.daily[ev.daily.length - 1].amount += x.amount;
      x.tickets = [];
      for (var i = 0; i < units; i++) {
        var n = Date.now() % 1e7 + i;
        var a = { id: 'n' + n, code: String(77000000 + n), name: x.name, email: x.email, eventId: ev.id, tierId: tier.id, checkedIn: false, at: '' };
        D.attendees.unshift(a); x.tickets.push(a.code);
      }
      H.demo.save();
      return wait({ ok: true, tickets: x.tickets }, 420);
    },
    invite: function (email, role) {
      var D = H.S.data; email = email.toLowerCase();
      if (D.team.some(function (m) { return m.email === email; })) { return fail('exists'); }
      var tok = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
      D.team.unshift({ id: Date.now(), email: email, role: role, status: 'invited' }); H.demo.save();
      return wait({ ok: true, link: location.href.split(/[?#]/)[0] + '#door-scanner', token: tok });
    },
    revoke: function (id) { H.S.data.team = H.S.data.team.filter(function (m) { return String(m.id) !== String(id); }); store.all[store.current].team = H.S.data.team; H.demo.save(); return wait({ ok: true }); },
    createLink: function (l) { l.id = Date.now(); l.clicks = 0; l.tickets = 0; H.S.data.links.unshift(l); H.demo.save(); return wait({ ok: true, link: l }); },
    saveTiers: function (ev, tiers) { ev.tiers = tiers; H.demo.save(); return wait({ ok: true }); },
    savePayout: function (method, target) { var p = H.S.data.payout; p.method = method === 'paypal' ? 'PayPal' : 'Interac e-Transfer'; p.target = target; p.verified = false; p.bank = ''; H.demo.save(); return wait({ ok: true }); },
    publishEvent: function (w) {
      var ev = { id: Date.now(), slug: H.slug(w.title), title: w.title, titleFr: w.titleFr, desc: w.desc, descFr: w.descFr, status: 'live', date: w.date, time: w.time, endTime: w.endTime, venue: w.venue, city: w.format === 'online' ? 'Online' : w.city, category: w.category, img: w.poster || '',
        tiers: w.tiers.map(function (t, i) { return T('t' + i, t.name, t.nameFr || '', t.free ? 0 : +t.price, 0, +t.cap); }), daily: curve(B, 0).map(function (r) { r.amount = 0; return r; }) };
      H.S.data.events.splice(H.liveEvents().length, 0, ev); H.demo.save();
      return wait({ ok: true, event: ev }, 600);
    },
    publishGallery: function (g, files, onStep) {
      var i = 0;
      return new Promise(function (ok) {
        (function step() {
          onStep(i, files.length);
          if (i++ < files.length) { setTimeout(step, Math.max(40, 500 / files.length)); return; }
          var D = H.S.data, cur = D.galleries.filter(function (x) { return String(x.eventId) === String(g.eventId); })[0], ev = H.event(g.eventId);
          if (cur) { cur.photos += files.length; } else {
            cur = { slug: ev.slug, title: ev.title, titleFr: ev.titleFr, eventId: ev.id, photos: files.length, views: 0, impressions: 0, published: true, img: g.cover || ev.img, thumbs: [], raw: { downloads: 0, shares: 0, followers: 0, recent: [], pending: [] } };
            D.galleries.unshift(cur);
          }
          H.demo.save(); ok({ ok: true, gallery: cur });
        })();
      });
    },
    guest: function () { var a = H.S.data.attendees.filter(function (x) { var e = H.event(x.eventId); return e && e.status === 'live'; }); return a.length ? [a[0]].concat(a.filter(function (x) { return x.eventId !== a[0].eventId; }).slice(0, 1)) : []; }
  };
})(window.Hub);
