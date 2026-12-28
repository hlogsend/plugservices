/* Shell and Overview. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon, S = H.S;
  H.views = {};
  H.nav = function () {
    var n = H.liveEvents().length;
    var W = H.waiting(), w = W.q + W.r + W.a, R = S.data.role;
    return [['overview', 'grid', T('Overview', 'Vue d’ensemble')], ['events', 'calendar', T('My Events', 'Mes événements'), n ? n + ' ' + T('Live', n > 1 ? 'actifs' : 'actif') : ''], ['tiers', 'ticket', T('Ticket Tiers & Capacity', 'Billets et capacité')], ['door', 'users', T('Door Staff & Scanners', 'Accueil et lecteurs')], ['audience', 'message', T('Guests & Messages', 'Invités et messages'), w ? H.num(w) : ''], ['promo', 'megaphone', T('Promo & Marketing Kit', 'Promo et marketing')], ['galleries', 'image', T('Post-Event Galleries', 'Galeries photos')], ['payouts', 'card', T('Payouts & Bank Setup', 'Versements et banque')], ['team', 'users', T('Team Members', 'Équipe')], ['settings', 'gear', T('Settings', 'Réglages')]].concat(S.data.isAdmin ? [['admin', 'shield', T('PlugServices admin', 'Admin PlugServices')]] : []).filter(function (n) { return !(R && (n[0] === 'payouts' || n[0] === 'team')); });
  };
  function orgPic(ws) { return H.url(ws.img) ? '<img class="thumb" src="' + H.url(ws.img) + '" alt="">' : H.avatar(ws.name); }

  H.shell = function () {
    var D = S.data, ws = D.ws, langs = '<div class="lang" role="group" aria-label="Language / Langue"><button type="button" data-act="lang" data-v="en" lang="en" aria-pressed="' + (S.lang === 'en') + '">EN</button><button type="button" data-act="lang" data-v="fr" lang="fr" aria-pressed="' + (S.lang === 'fr') + '">FR</button></div>';
    var brand = '<a class="brand" href="#overview" aria-label="PlugServices.ca — ' + T('Organizer Hub', 'Espace organisateur') + '">' + H.logo + '<span class="ttl"><span class="notranslate" translate="no"><b>Plug</b><i>Services</i></span> <small>' + T('Organizer Hub', 'Espace organisateur') + '</small></span></a>';
    var demo = S.mode === 'demo' ? '<div class="demo" role="note"><span>' + T('Sample data. Nothing here is sent, charged or published.', 'Données fictives. Rien n’est envoyé, facturé ni publié.') + '</span><button class="link sm" type="button" data-act="reset">' + T('Reset sample', 'Réinitialiser') + '</button></div>' : '';
    if (S.scannerOnly) { return demo + '<header class="top">' + brand.replace('href="#overview"', 'href="#door-scanner"') + '<span class="grow"></span>' + langs + '</header><main id="main" class="solo" tabindex="-1"></main>'; }
    var alerts = H.alerts();
    if (D.adminView) { demo += '<div class="demo" role="note"><span>' + T('Admin view: you are in ', 'Vue admin : vous êtes chez ') + '<b>' + esc(ws.name) + '</b>. ' + T('Changes here are real and logged.', 'Les changements sont réels et journalisés.') + '</span><button class="link sm" type="button" data-act="adback">' + T('Back to admin', 'Retour à l’admin') + '</button></div>'; }
    return '<a class="skip" href="#main" data-act="skip">' + T('Skip to content', 'Aller au contenu') + '</a>' + demo
      + '<header class="top"><button class="ib burger" type="button" data-act="drawer" aria-label="' + T('Menu', 'Menu') + '">' + icon('menu') + '</button>' + brand + langs + '<span class="grow"></span>'
      + '<button class="btn ws" type="button" data-act="workspaces" aria-expanded="false" aria-haspopup="true"><span class="lbl">' + T('Workspace:', 'Espace :') + '</span><b>' + esc(ws.name) + (ws.city ? '<span class="city"> (' + esc(ws.city) + ')</span>' : '') + '</b>' + icon('down') + '</button>'
      + '<button class="btn p" type="button" data-act="wizard" aria-label="' + T('Create Event', 'Créer un événement') + '">' + icon('plus') + '<span class="txt">' + T('Create Event', 'Créer un événement') + '</span></button>'
      + '<button class="ib" type="button" data-act="bell" aria-expanded="false" aria-label="' + T('Notifications', 'Notifications') + ' (' + alerts.length + ')">' + icon('bell') + (alerts.length ? '<span class="dot"></span>' : '') + '</button>'
      + '<button class="me" type="button" data-act="account" aria-expanded="false" aria-label="' + T('Account', 'Compte') + '">' + H.avatar(D.user.name) + '</button></header>'
      + '<div class="frame"><button class="scrim" type="button" data-act="drawer" tabindex="-1" aria-label="' + T('Close menu', 'Fermer le menu') + '"></button><aside class="side"><nav class="nav" aria-label="' + T('Main', 'Principal') + '">' + H.nav().map(function (n) { return '<a href="#' + n[0] + '"' + (S.view === n[0] ? ' aria-current="page"' : '') + '>' + icon(n[1]) + '<span>' + n[2] + '</span>' + (n[3] ? '<span class="pill g">' + n[3] + '</span>' : '') + '</a>'; }).join('') + '</nav>'
      + '<div class="foot"><button class="who" type="button" data-act="workspaces" aria-expanded="false" aria-label="' + T('Switch profile', 'Changer de profil') + '">' + orgPic(ws) + '<span><span class="b">' + esc(ws.short || ws.name) + '</span><br><span class="mut sm">' + [ws.city ? esc(ws.city) : '', ws.verified ? T('Verified Partner', 'Partenaire vérifié') : ''].filter(Boolean).join(' • ') + '</span></span>' + icon('updown') + '</button></div></aside>'
      + '<main id="main" class="main" tabindex="-1"></main></div>';
  };

  H.act.workspaces = function (b) {
    var D = S.data;
    H.menu(b, '<p>' + T('Workspaces', 'Espaces de travail') + '</p>' + D.workspaces.map(function (w) { return '<button type="button" data-act="ws" data-v="' + esc(w.id) + '">' + orgPic(w) + '<span class="grow">' + esc(w.name) + '<span class="mut">' + esc(w.city || '') + '</span></span>' + (w.id === D.ws.id ? icon('check', 'em') : '') + '</button>'; }).join('')
      + '<hr>' + (S.mode === 'live' ? '<a href="https://guest.plugservices.ca/">' : '<a href="#guest">') + '<span class="ic">' + icon('ticket') + '</span><span class="grow">' + T('Guest Portal', 'Portail invité') + '<span class="mut">' + T('See tickets the way a guest does', 'Voir les billets comme un invité') + '</span></span></a>', T('Workspaces', 'Espaces de travail'));
  };
  H.act.ws = function (b) { H.api.switchWs(b.dataset.v).then(function () { S.eventId = null; S.ui = {}; if (S.view === 'guest' || S.scannerOnly || b.dataset.home) { location.hash = 'overview'; } H.paint(); if (S.scannerOnly && S.mode === 'live') { S.view = 'door-scanner'; H.paint(); } H.toast(T('Now working in ', 'Vous travaillez maintenant dans ') + S.data.ws.name); }).catch(H.fail); };
  H.act.account = function (b) {
    H.menu(b, '<p><span class="b">' + esc(S.data.user.name) + '</span><br>' + esc(S.data.user.email) + '</p><hr><a href="#settings">' + icon('gear') + T('Settings', 'Réglages') + '</a>' + (S.data.role ? '' : '<a href="#payouts">' + icon('card') + T('Payouts & Bank Setup', 'Versements et banque') + '</a>') + '<button type="button" data-act="logout">' + icon('out') + T('Sign Out', 'Se déconnecter') + '</button>'
      + (S.mode === 'live' ? '<a href="https://organizer.plugservices.ca/">' + icon('ext') + T('Classic organizer portal', 'Portail organisateur classique') + '</a>' : '<button type="button" data-act="reset">' + icon('undo') + T('Reset sample data', 'Réinitialiser les données') + '</button>'), T('Account', 'Compte'));
  };
  H.alerts = function () {
    var D = S.data, a = [], p = (D.transfers || []).filter(function (x) { return x.status === 'pending'; }).length, n = H.liveEvents()[0], days = n ? H.daysUntil(n.date) : null;
    if (p) { a.push(['clock', T(p + ' e-Transfer' + (p > 1 ? 's' : '') + ' to verify', p + ' virement' + (p > 1 ? 's' : '') + ' à vérifier'), 'reconcile']); }
    if (n && days !== null && days <= 7) { a.push(['calendar', H.title(n) + ' — ' + H.countdown(n.date).toLowerCase(), 'go', 'door']); }
    var W = H.waiting(), many = function (n, a, b, c, d) { return T(n + ' ' + (n > 1 ? b : a), n + ' ' + (n > 1 ? d : c)); };
    if (W.a) { a.push(['users', many(W.a, 'person asks to attend', 'people ask to attend', 'demande de participation', 'demandes de participation'), 'go', 'audience']); }
    if (W.q) { a.push(['message', many(W.q, 'question to answer', 'questions to answer', 'question sans réponse', 'questions sans réponse'), 'go', 'audience']); }
    if (W.r) { a.push(['star', many(W.r, 'review to approve', 'reviews to approve', 'avis à approuver', 'avis à approuver'), 'go', 'audience']); }
    H.liveEvents().forEach(function (e) { if (!e.img && (S.mode === 'demo' || e.feed)) { a.push(['image', T('Add a poster to ', 'Ajoutez une affiche à ') + H.title(e), 'evmedia', '', e.id]); } });
    if (!D.role && !D.payout.method) { a.push(['card', T('Add a payout method to get paid', 'Ajoutez un mode de versement pour être payé'), 'go', 'payouts']); }
    if (S.mode === 'live' && H.live.pending()) { a.push(['alert', T(H.live.pending() + ' check-ins waiting for a connection', H.live.pending() + ' entrées en attente de connexion'), 'go', 'door']); }
    return a;
  };
  H.act.bell = function (b) { var a = H.alerts(); H.menu(b, '<p>' + T('Needs your attention', 'À traiter') + '</p>' + (a.length ? a.map(function (x) { return '<button type="button" data-act="' + x[2] + '" data-v="' + (x[3] || '') + '" data-id="' + esc(x[4] || '') + '">' + icon(x[0], 'gold') + '<span>' + esc(x[1]) + '</span></button>'; }).join('') : '<p>' + T('You are all caught up.', 'Tout est à jour.') + '</p>'), 'Notifications'); };
  H.act.go = function (b) { location.hash = b.dataset.v; };
  H.act.lang = function (b) { H.setLang(b.dataset.v); H.paint(); var x = H.$('.lang [data-v=' + S.lang + ']'); if (x) { x.focus(); } };
  H.act.drawer = function () { var o = document.body.classList.toggle('open'); (o ? H.$('.nav a') : H.$('.burger')).focus(); };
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
      + (D.role ? '<article class="card kpi"><div class="kh">' + icon('calendar', 'gold') + '<span>' + T('Events on sale', 'Événements en vente') + '</span></div><div class="big">' + H.num(H.liveEvents().length) + '</div><div class="sub">' + T('Money is visible to the account owner only', 'Seul le titulaire voit l’argent') + '</div></article>' : '<article class="card kpi"><div class="kh">' + icon('money', 'gold') + '<span>' + T('Net Ticket Revenue', 'Revenu net des billets')+ '</span>' + (r.prev ? H.trendTag((rev - r.prev) / r.prev * 100) : '') + '</div><div class="kr"><div class="big">' + H.money(rev) + (S.lang === 'fr' ? '' : ' <small>CAD</small>') + '</div>' + (line.some(Boolean) ? H.spark(line) : '') + '</div><div class="sub">'
      + (r.label === '30d' ? T('Last 30 days', '30 derniers jours') + ' • ' : '') + (P.etaDays !== null && P.etaDays !== undefined ? T('Payout ETA: ' + P.etaDays + ' Day' + (P.etaDays === 1 ? '' : 's'), 'Versement : ' + P.etaDays + ' jour' + (P.etaDays > 1 ? 's' : '')) : r.label === 'all' ? T('After refunds, all events', 'Après remboursements, tous les événements') : '') + (P.verified ? ' • <span class="em">' + esc(P.bank) + ' ' + T('Verified', 'vérifié') + ' ✓</span>' : '') + '</div></article>')
      + '<article class="card kpi"><div class="kh">' + icon('ticket', 'gold') + '<span>' + T('Total Tickets Sold', 'Billets vendus') + '</span></div><div class="kr"><div><div class="big">' + H.num(t.sold) + (t.cap ? ' / ' + H.num(t.cap) : '') + '</div><div class="sub">' + (t.cap ? T(H.num(t.cap - t.sold) + ' remaining of ' + H.num(t.cap) + ' total', H.num(t.cap - t.sold) + ' restants sur ' + H.num(t.cap)) : T('No capacity set', 'Aucune capacité définie')) + '</div></div>' + (t.cap ? H.donut(t.sold, t.cap) : '') + '</div></article>'
      + '<article class="card kpi"><div class="kh">' + icon('circlecheck', 'gold') + '<span>' + T('Door Check-in Progress', 'Entrées à l’accueil') + '</span>' + H.sync() + '</div><div class="big">' + (t.sold ? H.decimal(Math.round(t.present / t.sold * 100), 0) + T('% Checked In', ' % entrés') : '—') + '</div><div class="bar g" role="img" aria-label="' + H.pct(t.present, t.sold, 0) + '"><i style="width:' + (t.sold ? t.present / t.sold * 100 : 0) + '%"></i></div><div class="sub">' + T(H.num(t.present) + ' of ' + H.num(t.sold) + ' guests present', H.num(t.present) + ' invités présents sur ' + H.num(t.sold)) + '</div></article>'
      + '<article class="card kpi"><div class="kh">' + icon('trend', 'gold') + '<span>' + T('Promo Funnel', 'Entonnoir promo') + '</span>' + H.funnel + '</div><div class="big gold fn">' + (F.views === null ? '—' : H.compact(F.views) + ' ' + T('Views', 'vues') + ' → ' + H.pct(F.clicks, F.views) + ' ' + T('Conv.', 'conv.')) + '</div><div class="sub">' + (F.trend !== null && F.trend !== undefined ? '<span class="' + (F.trend >= 0 ? 'em' : 'red') + '">' + (F.trend >= 0 ? '+' : '−') + Math.abs(F.trend) + T('% vs last week', ' % vs semaine dernière') + '</span> • ' : '') + T('views to ticket clicks', 'vues vers clics billets') + '</div></article></section>';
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
  function queue() {
    var D = S.data;
    if (S.mode === 'live') {
      return '<div class="lab">' + T('Interac e-Transfers', 'Virements Interac') + '</div>' + H.note(T('PlugServices receives and verifies every e-Transfer, then emails the QR ticket.', 'PlugServices reçoit et vérifie chaque virement, puis envoie le billet QR.') + (D.transferCount !== null ? ' <b>' + T(D.transferCount + ' confirmed so far.', D.transferCount + ' confirmés à ce jour.') + '</b>' : '') + ' ' + T('Missing one? Write to', 'Il en manque un ? Écrivez à') + ' <a href="mailto:hello@plugservices.ca">hello@plugservices.ca</a>.', 'g', 'shield');
    }
    var p = D.transfers.filter(function (x) { return x.status === 'pending'; }), shown = p[0] || null, last = D.transfers.filter(function (x) { return x.id === S.ui.lastConfirmed; })[0];
    return '<div class="lab"><span>' + T('Pending Interac e-Transfer Queue', 'Virements Interac en attente') + '</span><button class="link" type="button" data-act="reconcile">' + T('Reconcile', 'Rapprocher') + (p.length ? ' (' + p.length + ')' : '') + '</button></div>'
      + (last ? H.queueRow(last) : '') + (shown ? H.queueRow(shown) : last ? '' : H.note(T('No e-Transfers waiting.', 'Aucun virement en attente.'), 'g', 'circlecheck'));
  }
  function tile(act, ic, t, sub, extra, c) { return '<button class="act ' + (c || '') + '" type="button" data-act="' + act + '"' + (extra && extra.attr || '') + '><span class="ic">' + icon(ic) + '</span><span class="t"><b>' + t + '</b><span>' + sub + '</span></span>' + (extra && extra.end !== undefined ? extra.end : icon('right')) + '</button>'; }
  H.promoTiles = function () {
    var sp = S.data.sponsor, at = S.data.autoTranslate;
    return '<div class="tiles">' + tile('utm', 'link', T('UTM Referral Links', 'Liens de suivi UTM'), T('Trackable links for IG / WhatsApp / TikTok', 'Liens IG / WhatsApp / TikTok')) + tile('flyer', 'flyer', T('Custom IG & WhatsApp Flyers', 'Affiches IG et WhatsApp'), T('Auto-generated bilingual graphics', 'Visuels bilingues automatiques'))
      + tile('autotr', 'translate', T('Auto-Translate FR/EN', 'Traduction auto FR/EN'), T('Drafts the other language for you', 'Rédige l’autre langue pour vous'), { attr: ' role="switch" aria-checked="' + !!at + '"', end: '<span class="sw"></span>' })
      + (sp && sp.on ? tile('sponsor', 'bag', T('Gallery Sponsor: ', 'Commanditaire : ') + esc(sp.name), T('$' + sp.price + '/mo partner integration', sp.price + ' $/mois, intégration partenaire'), { end: '' }, 'sponsor') : tile('sponsor', 'bag', T('Gallery Sponsor', 'Commanditaire de galerie'), T('No active sponsor', 'Aucun commanditaire actif'))) + '</div>';
  };
  H.gcard = function (g) { return '<div class="gcard">' + H.pic(g.img) + '<div><h3>' + esc(S.lang === 'fr' && g.titleFr ? g.titleFr : g.title) + '</h3><span class="mut">' + H.num(g.views) + ' ' + T('views', 'vues') + ' • ' + H.num(g.photos) + ' ' + T('photos', 'photos') + '</span>' + (g.impressions ? '<br><span class="pill">' + T('Sponsor Banner: ', 'Bannière : ') + H.compact(g.impressions) + ' ' + T('Impressions', 'impressions') + '</span>' : '') + '</div></div>'; };
  H.dropzone = function () { return '<button class="drop" type="button" data-act="upload" data-drop>' + icon('camera') + '<b>' + T('Upload New Photos', 'Ajouter des photos') + '</b><span>' + T('Drop photos to notify guests', 'Déposez vos photos pour aviser les invités') + '</span></button>'; };

  H.views.overview = function () {
    var D = S.data, ev = H.selected(), g = D.galleries[0], head = H.head(T('Overview', 'Vue d’ensemble'), T('Manage your events, sales, and door operations in real time.', 'Gérez vos événements, vos ventes et l’accueil en temps réel.'));
    if (!ev) { return head + '<div class="card">' + H.empty('calendar', T('No events yet', 'Aucun événement'), T('Create your first event and its sales will appear here.', 'Créez votre premier événement et ses ventes apparaîtront ici.'), '<button class="btn p" type="button" data-act="wizard">' + icon('plus') + T('Create Event', 'Créer un événement') + '</button>') + '</div>'; }
    var many = D.events.length > 1 ? '<div><label class="sr" for="perf-ev">' + T('Event', 'Événement') + '</label><select id="perf-ev" data-in="pick" style="min-height:34px;padding-block:5px;font-size:12.8px;max-width:210px">' + H.eventOpts(ev.id) + '</select></div>' : '';
    var al = H.alerts().slice(0, 4), strip = al.length ? '<section class="todo" aria-label="' + T('Needs your attention', 'À traiter') + '">' + al.map(function (x) { return '<button type="button" data-act="' + x[2] + '" data-v="' + (x[3] || '') + '" data-id="' + esc(x[4] || '') + '">' + icon(x[0]) + '<span>' + esc(x[1]) + '</span>' + icon('right') + '</button>'; }).join('') + '</section>' : '';
    return head + strip + H.kpis() + '<div class="mid">'
      + card('', 'trend', T('Live Event Performance', 'Performance de l’événement'), many, '<div class="hero">' + H.pic(ev.img) + '<div><h3>' + esc(H.title(ev)) + '</h3><span class="pill y">' + icon('clock') + H.countdown(ev.date) + '</span></div></div><div class="perf"><div class="tw"><table><thead><tr><th scope="col">' + T('Ticket Tier', 'Type de billet') + '</th><th scope="col" class="num">' + T('Price', 'Prix') + '</th><th scope="col" class="num">' + T('Sold', 'Vendus') + '</th><th scope="col" class="num">%</th></tr></thead><tbody>' + H.tierRows(ev) + '</tbody></table></div>' + (D.role ? '' : H.velocity(ev)) + '</div>' + (D.truncated ? '<p class="mut sm" style="margin-top:10px">' + T('Chart covers your latest 50 orders only.', 'Le graphique couvre vos 50 dernières commandes seulement.') + '</p>' : ''), 'em')
      + card('', 'door', T('Door Operations & Quick Actions', 'Accueil et actions rapides'), '', '<div class="stack">' + tile('scan', 'camera', T('Open Mobile QR Scanner', 'Ouvrir le lecteur QR mobile'), T('Scan tickets directly on any smartphone', 'Lisez les billets avec n’importe quel téléphone')).replace('class="ic"', 'class="ic gold"') + tile('invite', 'users', T('Invite Door Staff (Scanner Mode)', 'Inviter le personnel (mode lecteur)'), T('Add team members with scanner-only access', 'Accès limité au lecteur, sans les finances')).replace('class="ic"', 'class="ic gold"')
        + queue() + '<label class="lab" for="q-att">' + T('Search Attendee / Resend Ticket', 'Chercher un invité / renvoyer un billet') + '</label><form class="row find" data-form="find"><div class="srch">' + icon('search') + '<input id="q-att" type="search" autocomplete="off" placeholder="' + T('Name, email or ticket number', 'Nom, courriel ou numéro') + '"></div><button class="btn">' + T('Search Attendee / Resend Ticket', 'Chercher / renvoyer') + '</button></form></div>') + '</div>'
      + '<div class="half">' + card('', 'megaphone', T('Promo & Marketing Kit', 'Promo et marketing'), '<a class="link" href="#promo">' + T('View All', 'Tout voir') + '</a>', H.promoTiles())
      + card('', 'image', T('Post-Event Photo Gallery', 'Galerie photos d’après-événement'), '<a class="link" href="#galleries">' + T('View All', 'Tout voir') + '</a>', '<div class="gal">' + (g ? H.gcard(g) : '<div class="gcard mut">' + T('No gallery yet. Photos bring guests back for your next event.', 'Aucune galerie. Les photos ramènent vos invités au prochain événement.') + '</div>') + H.dropzone() + '</div>') + '</div>';
  };
  H.inputs.pick = function (el, e) { if (e.type !== 'change') { return; } S.eventId = el.value; H.render(); if (S.mode === 'live') { H.live.detail(H.selected()).then(H.render); } };
})(window.Hub);
