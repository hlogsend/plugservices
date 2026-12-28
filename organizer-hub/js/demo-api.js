/* Sample answers for the preview, in exactly the shapes the live API uses, so every screen runs the same code in both. */
(function (H) {
  'use strict';
  function store() { var D = H.S.data; return D.x || (D.x = {}); }
  function fail(status, code, message) { var e = new Error(message || code); e.status = status; e.code = code; return e; }
  function vals(b) { if (!(b instanceof FormData)) { return b || {}; } var o = {}; b.forEach(function (v, k) { if (/\[\]$/.test(k)) { (o[k] = o[k] || []).push(v); } else { o[k] = v; } }); return o; }
  function day(n) { return H.ymd(H.addDays(n)); }
  var uid = function () { return Date.now() % 1e9 + Math.floor(Math.random() * 1000); };
  function seed(D) {
    var x = store(); if (x.seeded) { return x; } x.seeded = true; var big = D.ws.id === 'rapha', E = D.events, live = E.filter(function (e) { return e.status === 'live'; }), id = function (i) { return (live[i] || live[0] || E[0] || {}).id; }, past = E.filter(function (e) { return e.status === 'past'; })[0];
    x.promos = big ? [{ id: 1, code: 'EARLY10', type: 'percent', amount: 10, used: 34, limit: 100, expires: day(1), events: [id(0)], active: true }, { id: 2, code: 'BRUNCH5', type: 'fixed_product', amount: 5, used: 12, limit: 0, expires: '', events: [id(1)], active: true }] : [];
    x.promoters = big ? [{ id: 'p1', name: 'DJ Rikta', code: 'RIKTA', events: [id(0)], clicks: 612, tickets: 26, orders: 14, revenue: 1690, retired: false, rate_pct: 10, rate_flat: 0, payments: [{ id: 'y1', amount: 100, date: day(-6), note: 'Interac' }] }, { id: 'p2', name: 'Nadia K.', code: 'NADIA', events: [id(1)], clicks: 184, tickets: 9, orders: 5, revenue: 340, retired: false, rate_pct: 0, rate_flat: 3, payments: [] }] : [];
    x.questions = big ? [{ id: 1, event_id: id(0), event: live[0].title, question: 'Is there parking near the ballroom?', name: 'Grace', status: 'pending', answer: '', asked: day(-1) }, { id: 2, event_id: id(1), event: live[1].title, question: 'Can I bring my 6-year-old?', name: 'Samuel', status: 'answered', answer: 'Yes. Children under 12 eat free with an adult.', asked: day(-4) }] : [];
    x.reviews = past ? [{ id: 1, rating: 5, text: 'Great food, and the line moved fast.', name: 'Esther', event: past.title, event_id: past.id, date: day(-2), status: 'pending' }, { id: 2, rating: 4, text: 'Lovely afternoon. More shade next time, please.', name: 'Patrick', event: past.title, event_id: past.id, date: day(-2), status: 'published' }] : [];
    x.followers = big ? 214 : 0; x.casts = []; x.tells = {};
    x.announced = live.slice(0, 1).map(function (e) { return { event_id: e.id, push: { sent_at: day(-20), devices: 318 }, followers: { notified: big ? 196 : 0, at: big ? day(-20) : null, queued: big ? 196 : 0 }, newsletter: big ? [{ issue_date: day(-12) }] : [] }; });
    x.profile = [{ id: 1, name: D.ws.name, page: 'https://plugservices.ca/organizers', verified: !!D.ws.verified, bio: big ? 'We host elegant, welcoming nights and family afternoons in Calgary.' : '', bio_max: 600, website: '', instagram: '', facebook: '', whatsapp: '', logo: D.ws.img || '', cover: '', image_max_mb: 3 }];
    x.media = {}; H.demo.save(); return x;
  }
  function money(p) { p.earned = Math.round((p.revenue * (p.rate_pct || 0) / 100 + p.tickets * (p.rate_flat || 0)) * 100) / 100; p.paid = p.payments.reduce(function (n, y) { return n + y.amount; }, 0); p.owed = Math.max(0, Math.round((p.earned - p.paid) * 100) / 100); return p; }
  function find(l, id) { var r = l.filter(function (q) { return String(q.id) === String(id); })[0]; if (!r) { throw fail(404, 'missing'); } return r; }
  function pic(f) { return new Promise(function (ok, no) { if (!/^image\//.test(f.type)) { ok(''); return; } var i = new Image(), u = URL.createObjectURL(f); i.onload = function () { var k = Math.min(1, 700 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); }; i.onerror = function () { no(fail(422, 'type')); }; i.src = u; }); }

  var R = {
    '/portal/me': function (D) { return { logged_in: true, organizer: true, name: D.user.name, email: D.user.email }; },
    '/portal/update-event': function () { return { ok: true }; },
    '/portal/delete-event': function (D, x, b) { if (H.sold(H.event(b.id))) { throw fail(409, 'has_sales'); } return { ok: true }; },
    '/portal/promos': function (D, x) { return { ok: true, woo: true, promos: x.promos.slice() }; },
    '/portal/promo-create': function (D, x, b) { if (x.promos.some(function (p) { return p.code === b.code; })) { throw fail(409, 'taken'); } var p = { id: uid(), code: b.code, type: b.type, amount: b.amount, used: 0, limit: b.limit, expires: b.expires, events: b.event_id ? [b.event_id] : [], active: true }; x.promos.unshift(p); return { ok: true, promo: Object.assign({}, p) }; },
    '/portal/promo-retire': function (D, x, b) { find(x.promos, b.id).active = false; return { ok: true }; },
    '/portal/promoters': function (D, x) { return { ok: true, promoters: x.promoters.map(money), commission: true }; },
    '/portal/promoter-create': function (D, x, b) { var c = H.slug(b.name).replace(/-/g, '').toUpperCase().slice(0, 10) || 'PROMO', p = { id: 'p' + uid(), name: b.name, code: c + (x.promoters.some(function (q) { return q.code === c; }) ? uid() % 100 : ''), events: b.events, clicks: 0, tickets: 0, orders: 0, revenue: 0, retired: false, rate_pct: +b.pct || 0, rate_flat: +b.flat || 0, payments: [] }; x.promoters.unshift(p); return { ok: true, promoter: money(p) }; },
    '/portal/promoter-terms': function (D, x, b) { var p = find(x.promoters, b.id); p.rate_pct = +b.pct || 0; p.rate_flat = +b.flat || 0; return { ok: true }; },
    '/portal/promoter-paid': function (D, x, b) { find(x.promoters, b.id).payments.push({ id: 'y' + uid(), amount: +b.amount, date: b.date || H.today(), note: b.note || '' }); return { ok: true }; },
    '/portal/promoter-unpay': function (D, x, b) { var p = find(x.promoters, b.id); p.payments = p.payments.filter(function (y) { return String(y.id) !== String(b.pay); }); return { ok: true }; },
    '/portal/promoter-retire': function (D, x, b) { var p = find(x.promoters, b.id); p.retired = !p.retired; return { ok: true }; },
    '/portal/questions': function (D, x) { return { questions: x.questions.slice() }; },
    '/portal/question-answer': function (D, x, b) { var q = find(x.questions, b.id); q.answer = b.answer; q.status = 'answered'; return { ok: true, question: q }; },
    '/portal/question-decide': function (D, x, b) { var q = find(x.questions, b.id); q.status = b.decision === 'hide' ? 'hidden' : q.answer ? 'answered' : 'pending'; return { ok: true, question: q }; },
    '/portal/reviews': function (D, x) { return { reviews: x.reviews.slice() }; },
    '/portal/review-decide': function (D, x, b) { find(x.reviews, b.id).status = b.decision === 'publish' ? 'published' : 'rejected'; return { ok: true }; },
    '/portal/requests': function () { return { requests: [] }; }, '/portal/request-decide': function () { return { ok: true }; },
    '/portal/followers': function (D, x) { return { total: x.followers }; },
    '/portal/announced': function (D, x) { return { events: x.announced }; },
    '/portal/announce': function (D, x, b, q) { var id = b ? b.event_id : q.get('event_id'), n = D.attendees.filter(function (a) { return String(a.eventId) === String(id); }).length || H.sold(H.event(id)), u = x.tells[id] || 0; if (!b) { return { ticket_holders: n, left_this_week: 3 - u, sent: [] }; } if (u > 2) { throw fail(429, 'limit'); } x.tells[id] = u + 1; return { ok: true, queued: n }; },
    '/portal/broadcast': function (D, x, b) { var last = x.casts[0], next = last ? new Date(Date.now() + 7 * 864e5).toISOString() : null, n = new Set(D.attendees.filter(function (a) { return !b || b.event_id === 'all' || String(a.eventId) === String(b.event_id); }).map(function (a) { return a.email; })).size; if (!b) { return { broadcasts: x.casts.slice(), next_allowed_at: next, paused: false }; } if (last) { throw fail(429, 'too_soon'); } if (b.preview) { return { ok: true, preview: true, recipients: n - Math.min(n, 6), excluded: { unsubscribed: Math.min(n, 6), opted_out: 0 } }; } x.casts.unshift({ id: uid(), created: H.today(), subject: b.subject, queued: n - Math.min(n, 6), sent: 0, status: 'queued' }); return { ok: true, queued: n - Math.min(n, 6) }; },
    '/portal/profile': function (D, x, b) {
      if (!b) { return { organizers: x.profile.map(function (p) { return Object.assign({}, p); }) }; } var p = find(x.profile, b.organizer), job = null; ['bio', 'website', 'instagram', 'facebook', 'whatsapp'].forEach(function (k) { if (b[k] !== undefined) { p[k] = b[k]; } });
      ['logo', 'cover'].forEach(function (k) { if (b['remove_' + k]) { p[k] = ''; } if (b[k] instanceof File) { job = pic(b[k]).then(function (u) { p[k] = u; }); } }); return Promise.resolve(job).then(function () { return { ok: true, profile: Object.assign({}, p) }; });
    },
    '/portal/password': function () { return { ok: true }; }, '/portal/change-email': function (D, x, b) { return { ok: true, email: b.email }; },
    '/portal/event-media': function (D, x, b, q) {
      var id = b ? b.event_id : q.get('event_id'), ev = H.event(id), m = x.media[id] || (x.media[id] = { gallery: [], video_url: '' }), job = Promise.resolve();
      var out = function () { return { ok: true, event_id: id, poster: ev.img ? { id: 1, url: ev.img } : null, gallery: m.gallery.slice(), video_url: m.video_url, max_images: 20, max_videos: 5, image_max_mb: 8, video_max_mb: 100 }; };
      if (!b) { return out(); }
      if (b.action === 'poster') { job = pic(b.file).then(function (u) { ev.img = u; }); }
      if (b.action === 'add') { job = Promise.all(b['files[]'].map(pic)).then(function (l) { l.forEach(function (u, i) { m.gallery.push({ id: uid() + i, type: u ? 'image' : 'video', url: u, thumb: u, caption: '' }); }); }); }
      if (b.action === 'remove') { m.gallery = m.gallery.filter(function (g) { return String(g.id) !== String(b.media_id); }); }
      if (b.action === 'caption') { find(m.gallery, b.media_id).caption = b.caption; }
      if (b.action === 'order') { m.gallery = b['ids[]'].map(function (k) { return find(m.gallery, k); }); }
      if (b.action === 'video_url') { m.video_url = b.url; } return job.then(out);
    },
    '/portal/statement': function (D, x, b) {
      var e = H.event(b.event_id), row = H.plan(D).rows.filter(function (r) { return r.ev === e; })[0], pays = (D.payout.rows || []).filter(function (p) { return String(p.event_id) === String(e.id); });
      return { ok: true, statement: { no: 'PS-' + e.id + '-R01', issued_at: H.today() + ' 12:00 UTC', hash: 'sample00sample', data: { currency: 'CAD', event: { id: e.id, title: e.title, date: e.date }, organizer: { name: D.ws.name }, sales: { tickets: H.sold(e), gross: H.gross(e), refunds: e.refunds || 0, net: row.net }, settlement: { paid: row.covered, owed: row.owed, card_fee: 0 }, payments: pays.map(function (p) { return { date: p.date, amount: p.amount, method: p.method, ref: p.ref }; }), status: { paid: 'settled', part: 'part', ready: 'pending', after: 'preliminary', none: 'no_sales' }[row.status], orders: [], reconciles: true } } };
    },
    '/portal/event-money': function () { return { totals: [], orders: [] }; }, '/portal/statements': function () { return { statements: [] }; }
  };
  function gallery(D, slug, act, b) {
    var g = D.galleries.filter(function (y) { return y.slug === slug; })[0]; if (!g) { throw fail(404, 'missing'); } var r = g.raw;
    if (act === 'feature') { r.recent.forEach(function (p) { p.featured = String(p.id) === String(b.id) && !p.featured; if (p.featured) { g.img = p.url; } }); }
    if (act === 'remove') { r.recent = r.recent.filter(function (p) { return String(p.id) !== String(b.id); }); g.photos--; }
    if (act === 'moderate') { var p = find(r.pending, b.id); r.pending = r.pending.filter(function (y) { return y !== p; }); if (b.decision === 'approve') { r.recent.unshift({ id: p.id, url: p.url, featured: false }); g.photos++; } }
    if (act === 'details') { r.photographer = b.photographer; r.photographer_url = b.photographer_url; } if (act === 'hide') { g.published = false; } if (act === 'submit') { g.published = true; }
    if (act === 'upload') { return pic(b.file).then(function (u) { r.recent.unshift({ id: uid(), url: u, video: !u }); r.recent = r.recent.slice(0, 12); g.photos++; return { ok: true }; }); }
    if (act === 'import-zip') { return { ok: true, staged: 24 }; } if (act === 'import-step') { r.left = r.left === undefined ? 24 : r.left; var n = Math.min(10, r.left); r.left -= n; g.photos += n; var o = { imported: 24 - r.left, remaining: r.left }; if (!r.left) { delete r.left; } return o; } return { ok: true };
  }
  H.demo.req = function (path, body) {
    var D = H.S.data, i = path.indexOf('?'), k = i < 0 ? path : path.slice(0, i), q = new URLSearchParams(i < 0 ? '' : path.slice(i)), m = /^\/portal\/galleries\/([^/]+)\/(.+)$/.exec(k);
    return new Promise(function (ok) { setTimeout(ok, 120); }).then(function () { var x = seed(D), b = body ? vals(body) : null; if (m) { return gallery(D, decodeURIComponent(m[1]), m[2], b); } if (!R[k]) { throw fail(404, 'missing'); } return R[k](D, x, b, q); }).then(function (r) { H.demo.save(); return JSON.parse(JSON.stringify(r)); });
  };
  H.demo.promoters = function () { var D = H.S.data; return H.demo.req('/portal/promoters').then(function (r) { D.promoters = r.promoters; D.commission = r.commission; }); };
  H.demo.galleries = function () { return Promise.resolve(); };
})(window.Hub);
