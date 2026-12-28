/* Shell and Overview. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon, S = H.S;
  H.views = {};
  H.nav = function () {
    var n = H.liveEvents().length;
    var W = H.waiting(), w = W.q + W.r + W.a, R = S.data.role;
    return [['overview', 'grid', T('Overview', 'Vue d’ensemble')], ['events', 'calendar', T('My Events', 'Mes événements'), n ? H.num(n) : '', T('on sale', 'en vente')], ['tiers', 'ticket', T('Ticket Tiers & Capacity', 'Billets et capacité')], ['door', 'users', T('Door Staff & Scanners', 'Accueil et scanneurs')], ['audience', 'message', T('Guests & Messages', 'Invités et messages'), w ? H.num(w) : '', T('waiting', 'en attente')], ['promo', 'megaphone', T('Promo & Marketing Kit', 'Promo et marketing')], ['insights', 'trend', T('Insights', 'Statistiques')], ['galleries', 'image', T('Post-Event Galleries', 'Galeries photos')], ['payouts', 'card', T('Payouts & Bank Setup', 'Versements et banque')], ['team', 'users', T('Team Members', 'Équipe')], ['settings', 'gear', T('Settings', 'Réglages')]].concat(S.data.isAdmin ? [['admin', 'shield', T('PlugServices admin', 'Admin PlugServices')]] : []).filter(function (n) { return !(R && (n[0] === 'payouts' || n[0] === 'team')) && !(S.data.adminView && n[0] === 'team'); });
  };
  function orgPic(ws) { return H.url(ws.img) ? '<img class="thumb" src="' + H.url(ws.img) + '" alt="">' : H.avatar(ws.name); }

  H.shell = function () {
    var D = S.data, ws = D.ws, langs = '<div class="lang" role="group" aria-label="Language / Langue"><button type="button" data-act="lang" data-v="en" lang="en" aria-pressed="' + (S.lang === 'en') + '">EN</button><button type="button" data-act="lang" data-v="fr" lang="fr" aria-pressed="' + (S.lang === 'fr') + '">FR</button></div>';
    var brand = '<a class="brand" href="#overview" aria-label="PlugServices.ca — ' + T('Organizer Hub', 'Espace organisateur') + '">' + H.logo + '<span class="ttl"><span class="notranslate" translate="no"><b>Plug</b><i>Services</i></span> <small>' + T('Organizer Hub', 'Espace organisateur') + '</small></span></a>';
    var demo = S.mode === 'demo' ? '<div class="demo" role="note"><span>' + T('Sample data. Nothing here is sent, charged or published.', 'Données fictives. Rien n’est envoyé, facturé ni publié.') + '</span><button class="link sm" type="button" data-act="reset">' + T('Reset sample', 'Réinitialiser') + '</button></div>' : '';
    if (S.scannerOnly) { return demo + '<header class="top">' + brand.replace('href="#overview"', 'href="#door-scanner"') + '<span class="grow"></span>' + langs + (D.workspaces.length > 1 ? '<button class="btn ws" type="button" data-act="workspaces" aria-expanded="false" aria-haspopup="true" aria-label="' + T('Switch account', 'Changer de compte') + '"><b>' + esc(ws.name) + '</b>' + icon('down') + '</button>' : '') + (S.mode === 'live' ? '<button class="btn" type="button" data-act="logout">' + icon('out') + '<span class="txt">' + T('Sign Out', 'Se déconnecter') + '</span></button>' : '') + '</header><main id="main" class="solo" tabindex="-1"></main>'; }
    var alerts = H.alerts();
    if (D.adminView) { demo += '<div class="demo" role="note"><span>' + T('Admin view: you are in ', 'Vue admin : vous êtes chez ') + '<b>' + esc(ws.name) + '</b>. ' + T('Changes here are real and logged.', 'Les changements sont réels et journalisés.') + '</span><button class="link sm" type="button" data-act="adback">' + T('Back to admin', 'Retour à l’admin') + '</button></div>'; }
    return '<a class="skip" href="#main" data-act="skip">' + T('Skip to content', 'Aller au contenu') + '</a>' + demo
      + '<header class="top"><button class="ib burger" type="button" data-act="drawer" aria-expanded="false" aria-controls="side" aria-label="Menu">' + icon('menu') + '</button>' + brand + langs + '<span class="grow"></span>'
      + '<button class="btn ws" type="button" data-act="workspaces" aria-expanded="false" aria-haspopup="true"><span class="lbl">' + T('Workspace:', 'Espace :') + '</span><b>' + esc(ws.name) + (ws.city ? '<span class="city"> (' + esc(ws.city) + ')</span>' : '') + '</b>' + icon('down') + '</button>'
      + '<button class="btn p" type="button" data-act="wizard" aria-label="' + T('Create Event', 'Créer un événement') + '">' + icon('plus') + '<span class="txt">' + T('Create Event', 'Créer un événement') + '</span></button>'
      + '<button class="ib" type="button" data-act="bell" aria-expanded="false" aria-label="' + T('Notifications', 'Notifications') + ' (' + alerts.length + ')">' + icon('bell') + (alerts.length ? '<span class="dot"></span>' : '') + '</button>'
      + '<button class="me" type="button" data-act="account" aria-expanded="false" aria-label="' + T('Account', 'Compte') + '">' + H.avatar(D.user.name) + '</button></header>'
      + '<div class="frame"><button class="scrim" type="button" data-act="drawer" tabindex="-1" aria-label="' + T('Close menu', 'Fermer le menu') + '"></button><aside class="side" id="side"><nav class="nav" aria-label="' + T('Main', 'Principal') + '">' + H.nav().map(function (n) { return '<a href="#' + n[0] + '"' + (S.view === n[0] ? ' aria-current="page"' : '') + '>' + icon(n[1]) + '<span>' + n[2] + '</span>' + (n[3] ? '<span class="pill g">' + n[3] + '<span class="sr"> ' + (n[4] || '') + '</span></span>' : '') + '</a>'; }).join('') + '</nav>'
      + '<div class="foot"><div class="side-x">' + langs + '<button class="btn" type="button" data-act="logout">' + icon('out') + T('Sign Out', 'Se déconnecter') + '</button></div><button class="who" type="button" data-act="workspaces" aria-expanded="false" aria-label="' + T('Switch profile', 'Changer de profil') + '">' + orgPic(ws) + '<span><span class="b">' + esc(ws.short || ws.name) + '</span><br><span class="mut sm">' + [ws.city ? esc(ws.city) : '', ws.verified ? T('Verified Partner', 'Partenaire vérifié') : ''].filter(Boolean).join(' • ') + '</span></span>' + icon('updown') + '</button></div></aside>'
      + '<main id="main" class="main" tabindex="-1"></main></div>';
  };

  H.act.workspaces = function (b) {
    var D = S.data;
    H.menu(b, '<p>' + T('Workspaces', 'Espaces de travail') + '</p>' + D.workspaces.map(function (w) { return '<button type="button" data-act="ws" data-v="' + esc(w.id) + '">' + orgPic(w) + '<span class="grow">' + esc(w.name) + '<span class="mut">' + esc(w.city || '') + '</span></span>' + (w.id === D.ws.id ? icon('check', 'em') : '') + '</button>'; }).join('')
      + '<hr>' + (S.mode === 'live' ? '<a href="https://guest.plugservices.ca/">' : '<a href="#guest">') + '<span class="ic">' + icon('ticket') + '</span><span class="grow">' + T('Guest Portal', 'Portail invité') + '<span class="mut">' + T('See tickets the way a guest does', 'Voir les billets comme un invité') + '</span></span></a>', T('Workspaces', 'Espaces de travail'));
  };
  /* Nothing can be pressed while the account changes, so no action can land in the wrong one. */
  H.hold = function (p) { var a = document.getElementById('app'); a.inert = true; document.body.classList.add('hold'); var off = function () { a.inert = false; document.body.classList.remove('hold'); }; return p.then(function (r) { off(); return r; }, function (e) { off(); throw e; }); };
  H.act.ws = function (b) { H.hold(H.api.switchWs(b.dataset.v)).then(function () { S.eventId = null; S.ui = {}; if (S.view === 'guest' || S.scannerOnly || b.dataset.home) { location.hash = 'overview'; } H.paint(); H.need(); var m = H.$('#main'); if (m) { m.focus({ preventScroll: true }); } H.toast(T('Now working in ', 'Vous travaillez maintenant dans ') + S.data.ws.name); }).catch(H.fail); };
  H.act.account = function (b) {
    H.menu(b, '<p><span class="b">' + esc(S.data.user.name) + '</span><br>' + esc(S.data.user.email) + '</p><hr><a href="#settings">' + icon('gear') + T('Settings', 'Réglages') + '</a>' + (S.data.role ? '' : '<a href="#payouts">' + icon('card') + T('Payouts & Bank Setup', 'Versements et banque') + '</a>') + '<button type="button" data-act="logout">' + icon('out') + T('Sign Out', 'Se déconnecter') + '</button>'
      + (S.mode === 'live' ? '<a href="' + H.classic + (S.data.adminView ? '?as=' + encodeURIComponent(S.data.ws.id) : '') + '">' + icon('ext') + T('Classic organizer portal', 'Portail organisateur classique') + '</a>' : '<button type="button" data-act="reset">' + icon('undo') + T('Reset sample data', 'Réinitialiser les données') + '</button>'), T('Account', 'Compte'));
  };
  H.alerts = function () {
    var D = S.data, a = [], p = (D.transfers || []).filter(function (x) { return x.status === 'pending'; }).length, n = H.liveEvents()[0], days = n ? H.daysUntil(n.date) : null;
    if (p) { a.push(['clock', H.many(p, 'e-Transfer to verify', 'e-Transfers to verify', 'virement à vérifier', 'virements à vérifier'), 'reconcile']); }
    if (n && days !== null && days <= 7) { a.push(['calendar', H.title(n) + ' — ' + H.countdown(n.date).toLowerCase(), 'go', 'door']); }
    var W = H.waiting(), many = function (n, a, b, c, d) { return T(n + ' ' + (n > 1 ? b : a), n + ' ' + (n > 1 ? d : c)); };
    if (W.a) { a.push(['users', many(W.a, 'person asks to attend', 'people ask to attend', 'demande de participation', 'demandes de participation'), 'go', 'audience']); }
    if (W.q) { a.push(['message', many(W.q, 'question to answer', 'questions to answer', 'question sans réponse', 'questions sans réponse'), 'go', 'audience']); }
    if (W.r) { a.push(['star', many(W.r, 'review to approve', 'reviews to approve', 'avis à approuver', 'avis à approuver'), 'go', 'audience']); }
    H.liveEvents().forEach(function (e) { if (!e.img && (S.mode === 'demo' || e.feed)) { a.push(['image', T('Add a poster to ', 'Ajoutez une affiche à ') + H.title(e), 'evmedia', '', e.id]); } });
    if (!D.role && S.mode === 'live' && H.plan(D).ready > 0) { a.push(['money', H.money(H.plan(D).ready) + ' ' + T('ready to be paid to you', 'prêts à vous être versés'), 'go', 'payouts']); }
    var pf = Array.isArray(D.profile) && D.profile[0]; if (pf && (!pf.logo || !pf.bio)) { a.push(['image', !pf.logo ? T('Add a logo to your public page', 'Ajoutez un logo à votre page publique') : T('Tell guests who you are on your public page', 'Présentez-vous sur votre page publique'), 'go', 'settings']); }
    if (!D.role && !D.payout.method) { a.push(['card', T('Add a payout method to get paid', 'Ajoutez un mode de versement pour être payé'), 'go', 'payouts']); }
    if (S.mode === 'live' && H.live.pending()) { a.push(['alert', H.many(H.live.pending(), 'check-in waiting for a connection', 'check-ins waiting for a connection', 'entrée en attente de connexion', 'entrées en attente de connexion'), 'go', 'door']); }
    return a;
  };
  H.act.bell = function (b) { var a = H.alerts(); H.menu(b, '<p>' + T('Needs your attention', 'À traiter') + '</p>' + (a.length ? a.map(function (x) { return '<button type="button" data-act="' + x[2] + '" data-v="' + (x[3] || '') + '" data-id="' + esc(x[4] || '') + '">' + icon(x[0], 'gold') + '<span>' + esc(x[1]) + '</span></button>'; }).join('') : '<p>' + T('You are all caught up.', 'Tout est à jour.') + '</p>'), 'Notifications'); };
  H.act.go = function (b) { location.hash = b.dataset.v; };
  H.act.lang = function (b) { H.setLang(b.dataset.v, 1); H.paint(); var x = H.$('.lang [data-v=' + S.lang + ']'); if (x) { x.focus(); } };
  H.drawer = function (open) {
    var was = document.body.classList.contains('open'); document.body.classList.toggle('open', open); var b = H.$('.burger'), t = H.$('.top'), m = H.$('#main'), a = H.$('.nav a'); if (!b || was === open) { return; }
    b.setAttribute('aria-expanded', open); t.inert = m.inert = open;
    if (!open) { b.focus(); return; } a.focus(); if (document.activeElement !== a) { H.$('.side').addEventListener('transitionend', function () { if (document.body.classList.contains('open')) { a.focus(); } }, { once: true }); }
  };
  H.act.drawer = function () { H.drawer(!document.body.classList.contains('open')); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('open') && !H.top()) { H.drawer(false); } });
  H.act.skip = function () { H.$('#main').focus(); };
  H.act.reset = function () { H.demo.reset(); H.demo.load().then(function () { S.eventId = null; H.disk.del('plughub.wizard'); H.paint(); H.toast(T('Sample data restored', 'Données fictives restaurées')); }); };

  H.head = function (t, sub, right) { return '<div class="head"><div><h1>' + t + '</h1><p>' + sub + '</p></div>' + (right || '') + '</div>'; };
  function card(c, ic, t, right, body, col) { return '<section class="card ' + c + '"><div class="ct">' + icon(ic, col || 'gold') + '<h2>' + t + '</h2>' + (right || '') + '</div>' + body + '</section>'; }
  H.card = card;
  H.trendTag = function (v) { return v === null || v === undefined || !isFinite(v) ? '' : '<span class="trend ' + (v >= 0 ? 'em' : 'red') + '">' + icon('trend') + (v >= 0 ? '+' : '−') + H.decimal(Math.abs(v), 1) + (S.lang === 'fr' ? ' %' : '%') + '</span>'; };
  H.revenue = function () { var r = S.data.revenue; return r.base + r.added; };
  H.sync = function () { return navigator.onLine ? '<span class="live"><i></i>' + T('Live Sync', 'En direct') + '</span>' : '<span class="live off"><i></i>' + T('Offline', 'Hors ligne') + '</span>'; };

  H.kpis = function () {
    var D = S.data, t = H.totals(), r = D.revenue, rev = H.revenue(), F = D.funnel, P = D.payout, line = [];
    H.liveEvents().forEach(function (e) { (e.daily || []).forEach(function (d, i) { line[i] = (line[i] || 0) + d.amount; }); });
    line = line.filter(function (x, i) { return i % 4 === 1; });
    return '<section class="kpis" aria-label="' + T('Key figures', 'Chiffres clés') + '">'
      + (D.role ? '<article class="card kpi"><div class="kh">' + icon('calendar', 'gold') + '<span>' + T('Events on sale', 'Événements en vente') + '</span></div><div class="big">' + H.num(H.liveEvents().length) + '</div><div class="sub">' + T('Money is visible to the account owner only', 'Seul le titulaire voit l’argent') + '</div></article>' : '<article class="card kpi"><div class="kh">' + icon('money', 'gold') + '<span>' + T('Net Ticket Revenue', 'Revenu net des billets')+ '</span>' + (r.prev ? H.trendTag((rev - r.prev) / r.prev * 100) : '') + '</div><div class="kr"><div class="big">' + H.money(rev) + (S.lang === 'fr' && D.currency === 'CAD' ? '' : ' <small>' + esc(D.currency || 'CAD') + '</small>') + '</div>' + (line.some(Boolean) ? H.spark(line) : '') + '</div><div class="sub">'
      + (r.label === '30d' ? T('Last 30 days', '30 derniers jours') + ' • ' : '') + (P.etaDays !== null && P.etaDays !== undefined ? T('Paid within 5 business days after your event ends', 'Versé dans les 5 jours ouvrables suivant la fin de votre événement') : r.label === 'all' ? T('After refunds, all events', 'Après remboursements, tous les événements') : '') + (P.verified ? ' • <span class="em">' + esc(P.bank) + ' ' + T('Verified', 'vérifié') + ' ✓</span>' : '') + '</div></article>')
      + '<article class="card kpi"><div class="kh">' + icon('ticket', 'gold') + '<span>' + T('Total Tickets Sold', 'Billets vendus') + '</span></div><div class="kr"><div><div class="big">' + H.num(t.sold) + (t.cap ? ' / ' + H.num(t.cap) : '') + '</div><div class="sub">' + (t.cap ? T(H.num(t.cap - t.sold) + ' remaining of ' + H.num(t.cap) + ' total', H.many(t.cap - t.sold, '', '', 'restant sur ', 'restants sur ') + H.num(t.cap)) : T('No capacity set', 'Aucune capacité définie')) + '</div></div>' + (t.cap ? H.donut(t.sold, t.cap) : '') + '</div></article>'
      + '<article class="card kpi"><div class="kh">' + icon('circlecheck', 'gold') + '<span>' + T('Door Check-in Progress', 'Entrées à l’accueil') + '</span>' + H.sync() + '</div><div class="big">' + (t.sold ? H.decimal(Math.round(t.present / t.sold * 100), 0) + T('% Checked In', '\u00a0% entrés') : '—') + '</div><div class="bar g" role="img" aria-label="' + H.pct(t.present, t.sold, 0) + '"><i style="width:' + (t.sold ? t.present / t.sold * 100 : 0) + '%"></i></div><div class="sub">' + T(H.num(t.present) + ' of ' + H.num(t.sold) + (t.sold === 1 ? ' guest' : ' guests') + ' present', H.many(t.present, '', '', 'invité présent sur ', 'invités présents sur ') + H.num(t.sold)) + '</div></article>'
      + '<article class="card kpi"><div class="kh">' + icon('trend', 'gold') + '<span>' + T('From views to tickets', 'Des vues aux billets') + '</span>' + H.funnel + '</div><div class="big gold fn">' + (F.views === null ? '—' : H.compact(F.views) + ' ' + T('Views', 'vues') + ' → ' + H.pct(F.clicks, F.views) + ' ' + T('clicked', 'ont cliqué')) + '</div><div class="sub">' + (F.trend !== null && F.trend !== undefined ? '<span class="' + (F.trend >= 0 ? 'em' : 'red') + '">' + (F.trend >= 0 ? '+' : '−') + Math.abs(F.trend) + T('% compared with last week', '\u00a0% par rapport à la semaine dernière') + '</span> • ' : '') + T('share of views that led to a ticket click', 'part des vues menant à un clic sur les billets') + '</div></article></section>';
  };
  H.tierRows = function (ev) {
    var tiers = ev.tiers.length ? ev.tiers : ev.rawTiers || [];
    return tiers.map(function (t) { var out = t.cap && t.sold >= t.cap; return '<tr><td>' + esc(H.tierName(t)) + '</td><td class="num">' + (out ? '<span class="pill r">' + T('Sold Out', 'Complet') + '</span>' : t.price === null ? '…' : t.price ? H.money(t.price) : T('Free', 'Gratuit')) + '</td><td class="num mut">' + H.num(t.sold) + ' / ' + (t.cap ? H.num(t.cap) : '∞') + '</td><td class="num ' + (out ? 'gold' : 'em') + '">' + (t.cap ? (out ? H.pct(1, 1, 0) : H.pct(t.sold, t.cap)) : '—') + '</td></tr>'; }).join('');
  };
  H.queueRow = function (x) {
    var ev = H.event(x.eventId), t = ev && ev.tiers.filter(function (y) { return y.id === x.tierId; })[0], ok = x.status === 'confirmed';
    return '<div class="act et" data-row="' + x.id + '">' + H.avatar(x.name) + '<div class="t"><b>' + esc(x.name) + ' • ' + H.money(x.amount) + '</b><span>' + x.qty + ' × ' + esc(t ? H.tierName(t) : '') + '</span><br>' + (ok ? '<span class="pill g">' + icon('check') + T('Ticket issued', 'Billet émis') + '</span>' : '<span class="pill y">' + T('Pending Verification', 'À vérifier') + '</span>') + '</div>'
      + (ok ? '<button class="btn" type="button" data-act="showticket" data-v="' + x.id + '">' + T('View Ticket', 'Voir le billet') + '</button>' : '<button class="btn p" type="button" data-act="confirm" data-v="' + x.id + '">' + T('Confirm & Send QR Ticket', 'Confirmer et envoyer le billet') + '</button>') + '</div>';
  };
  /* A manager's or an admin's invitations would land in their own team, so only the account owner sees team tools. */
  H.ownTeam = function () { return !S.data.role && !S.data.adminView; };
  H.orders = function () {
    var L = (S.data.orders || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 6); if (!L.length) { return ''; }
    return card('', 'bag', T('Latest orders', 'Dernières commandes'), '', '<ul class="list">' + L.map(function (o) { return '<li>' + H.avatar(H.live.text(o.buyer || o.email || '?')) + '<div class="t"><b>' + esc(H.live.text(o.buyer || o.email || '—')) + '</b><span class="mut sm">' + esc([H.live.text(o.event), o.qty ? H.many(+o.qty, 'ticket', 'tickets', 'billet', 'billets') : '', H.date(o.date, { month: 'short', day: 'numeric' })].filter(Boolean).join(' • ')) + '</span></div>' + (S.data.role ? '' : '<b>' + H.money(o.total) + '</b>') + '</li>'; }).join('') + '</ul>').replace('class="card ', 'style="margin-bottom:var(--gap)" class="card ');
  };
  function queue() {
    var D = S.data;
    if (S.mode === 'live') {
      return '<div class="lab">' + T('Interac e-Transfers', 'Virements Interac') + '</div>' + H.note(T('PlugServices receives and verifies every e-Transfer, then emails the QR ticket.', 'PlugServices reçoit et vérifie chaque virement, puis envoie le billet QR.') + (D.transferCount !== null ? ' <b>' + H.many(D.transferCount, 'e-Transfer order', 'e-Transfer orders', 'commande par virement Interac', 'commandes par virement Interac') + T(' so far, including any still being checked or refunded.', ' à ce jour, y compris celles à vérifier ou remboursées.') + '</b>' : '') + ' ' + T('Missing one? Write to', 'Il en manque un ? Écrivez à') + ' <a href="mailto:hello@plugservices.ca">hello@plugservices.ca</a>.', 'g', 'shield');
    }
    var p = D.transfers.filter(function (x) { return x.status === 'pending'; }), shown = p[0] || null, last = D.transfers.filter(function (x) { return x.id === S.ui.lastConfirmed; })[0];
    return '<div class="lab"><span>' + T('Pending Interac e-Transfer Queue', 'Virements Interac en attente') + '</span><button class="link" type="button" data-act="reconcile">' + T('Match Payments', 'Rapprocher') + (p.length ? ' (' + p.length + ')' : '') + '</button></div>'
      + (last ? H.queueRow(last) : '') + (shown ? H.queueRow(shown) : last ? '' : H.note(T('No e-Transfers waiting.', 'Aucun virement en attente.'), 'g', 'circlecheck'));
  }
  function tile(act, ic, t, sub, extra, c) { return '<button class="act ' + (c || '') + '" type="button" data-act="' + act + '"' + (extra && extra.attr || '') + '><span class="ic">' + icon(ic) + '</span><span class="t"><b>' + t + '</b><span>' + sub + '</span></span>' + (extra && extra.end !== undefined ? extra.end : icon('right')) + '</button>'; }
  H.promoTiles = function () {
    var sp = S.data.sponsor, at = S.data.autoTranslate;
    return '<div class="tiles">' + tile('utm', 'link', T('Tracked Links', 'Liens de suivi'), T('Trackable links for IG / WhatsApp / TikTok', 'Liens IG / WhatsApp / TikTok')) + tile('flyer', 'flyer', T('Custom IG & WhatsApp Flyers', 'Visuels IG et WhatsApp'), T('Auto-generated bilingual graphics', 'Visuels bilingues automatiques'))
      + tile('autotr', 'translate', T('Auto-Translate FR/EN', 'Traduction auto FR/EN'), T('Drafts the other language for you', 'Rédige l’autre langue pour vous'), { attr: ' role="switch" aria-checked="' + !!at + '"', end: '<span class="sw"></span>' })
      + (sp && sp.on ? tile('sponsor', 'bag', T('Gallery Sponsor: ', 'Commanditaire : ') + esc(sp.name), T('$' + sp.price + ' a month', sp.price + ' $ par mois'), { end: '' }, 'sponsor') : tile('sponsor', 'bag', T('Gallery Sponsor', 'Commanditaire de galerie'), T('No active sponsor', 'Aucun commanditaire actif'))) + '</div>';
  };
  H.gcard = function (g) { return '<div class="gcard">' + H.pic(g.img) + '<div><h3>' + esc(S.lang === 'fr' && g.titleFr ? g.titleFr : g.title) + '</h3><span class="mut">' + H.num(g.views) + ' ' + T('views', 'vues') + ' • ' + H.num(g.photos) + ' ' + T('photos', 'photos') + '</span>' + (g.impressions ? '<br><span class="pill">' + T('Sponsor Banner: ', 'Bannière : ') + H.compact(g.impressions) + ' ' + T('Impressions', 'impressions') + '</span>' : '') + '</div></div>'; };
  H.dropzone = function () { return '<button class="drop" type="button" data-act="upload" data-drop>' + icon('camera') + '<b>' + T('Upload New Photos', 'Ajouter des photos') + '</b><span>' + T('Guests are emailed the first time you publish', 'Les invités reçoivent un courriel à la première publication') + '</span></button>'; };

  H.views.overview = function () {
    var D = S.data, ev = H.selected(), g = D.galleries[0], head = H.head(T('Overview', 'Vue d’ensemble'), T('Manage your events, sales, and door operations in real time.', 'Gérez vos événements, vos ventes et l’accueil en temps réel.'));
    if (!ev) { return head + '<div class="card">' + H.empty('calendar', T('No events yet', 'Aucun événement'), T('Create your first event and its sales will appear here.', 'Créez votre premier événement et ses ventes apparaîtront ici.'), '<button class="btn p" type="button" data-act="wizard">' + icon('plus') + T('Create Event', 'Créer un événement') + '</button>') + '</div>'; }
    var many = D.events.length > 1 ? '<div><label class="sr" for="perf-ev">' + T('Event', 'Événement') + '</label><select id="perf-ev" data-in="pick">' + H.eventOpts(ev.id) + '</select></div>' : '';
    var al = H.alerts().slice(0, 4), strip = al.length ? '<section class="todo" aria-label="' + T('Needs your attention', 'À traiter') + '">' + al.map(function (x) { return '<button type="button" data-act="' + x[2] + '" data-v="' + (x[3] || '') + '" data-id="' + esc(x[4] || '') + '">' + icon(x[0]) + '<span>' + esc(x[1]) + '</span>' + icon('right') + '</button>'; }).join('') + '</section>' : '';
    return head + strip + H.kpis() + '<div class="mid">'
      + card('', 'trend', T('Live Event Performance', 'Performance de l’événement'), many, '<div class="hero">' + H.pic(ev.img) + '<div><h3>' + esc(H.title(ev)) + '</h3><span class="pill y">' + icon('clock') + H.countdown(ev.date) + '</span></div></div><div class="perf"><div class="tw"><table><thead><tr><th scope="col">' + T('Ticket Tier', 'Type de billet') + '</th><th scope="col" class="num">' + T('Price', 'Prix') + '</th><th scope="col" class="num">' + T('Sold', 'Vendus') + '</th><th scope="col" class="num">%</th></tr></thead><tbody>' + H.tierRows(ev) + '</tbody></table></div>' + (D.role ? '' : H.velocity(ev)) + '</div>' + (D.truncated ? '<p class="mut sm" style="margin-top:10px">' + T('Chart covers your latest 50 orders only.', 'Le graphique couvre vos 50 dernières commandes seulement.') + '</p>' : ''), 'em')
      + card('', 'door', T('Door Operations & Quick Actions', 'Accueil et actions rapides'), '', '<div class="stack">' + tile('scan', 'camera', T('Open Mobile QR Scanner', 'Ouvrir le scanneur QR mobile'), T('Scan tickets directly on any smartphone', 'Scannez les billets avec n’importe quel téléphone')).replace('class="ic"', 'class="ic gold"') + (H.ownTeam() ? tile('invite', 'users', T('Invite Door Staff (Scanner Mode)', 'Inviter le personnel (mode scanneur)'), T('Add team members with scanner-only access', 'Accès limité au scanneur, sans les finances')).replace('class="ic"', 'class="ic gold"') : '')
        + queue() + '<label class="lab" for="q-att">' + T('Search Attendee / Resend Ticket', 'Chercher un invité / renvoyer un billet') + '</label><form class="row find" data-form="find"><div class="srch">' + icon('search') + '<input id="q-att" type="search" autocomplete="off" placeholder="' + T('Name, email or ticket number', 'Nom, courriel ou numéro') + '"></div><button class="btn">' + T('Search', 'Chercher') + '</button></form></div>') + '</div>'
      + H.orders() + '<div class="half">' + card('', 'megaphone', T('Promo & Marketing Kit', 'Promo et marketing'), '<a class="link" href="#promo">' + T('View All', 'Tout voir') + '</a>', H.promoTiles())
      + card('', 'image', T('Post-Event Photo Gallery', 'Galerie photos d’après-événement'), '<a class="link" href="#galleries">' + T('View All', 'Tout voir') + '</a>', '<div class="gal">' + (g ? H.gcard(g) : '<div class="gcard mut">' + T('No gallery yet. Photos bring guests back for your next event.', 'Aucune galerie. Les photos ramènent vos invités au prochain événement.') + '</div>') + H.dropzone() + '</div>') + '</div>';
  };
  H.inputs.pick = function (el, e) { if (e.type !== 'change') { return; } S.eventId = el.value; H.render(); if (S.mode === 'live') { H.live.detail(H.selected()).then(H.render); } };
})(window.Hub);
