/* Door page, scanner, e-Transfer reconciliation, attendee search, staff invites. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon, S = H.S, PER = innerWidth < 640 ? 10 : 25;
  var tierOf = function (a) { var e = H.event(a.eventId), t = e && e.tiers.filter(function (x) { return x.id === a.tierId; })[0]; return t ? H.tierName(t) : a.tierLabel || ''; };
  var find = function (id) { return S.data.attendees.filter(function (a) { return String(a.id) === String(id); })[0]; };
  H.search = function (q, ev, status) {
    q = H.fold(q).trim();
    return S.data.attendees.filter(function (a) { return (!ev || String(a.eventId) === String(ev)) && (!status || (status === 'in') === a.checkedIn) && (!q || H.fold(a.name + ' ' + a.email + ' ' + a.code).indexOf(q) > -1); });
  };
  function row(a, showEvent) {
    var e = H.event(a.eventId);
    return '<li data-att="' + esc(a.id) + '">' + H.avatar(a.name) + '<div class="t"><b>' + esc(a.name) + '</b><span class="mut sm">' + esc([tierOf(a), showEvent && e ? H.title(e) : '', '#' + a.code, a.seats > 1 ? T('admits ' + a.seats, a.seats + ' places') : '', S.scannerOnly ? '' : a.email, a.phone || ''].filter(Boolean).join(' • ')) + '</span></div>' + (S.data.pm && S.data.pm[a.email.toLowerCase()] && !S.scannerOnly ? '<span class="pill">' + (S.data.pm[a.email.toLowerCase()] === 'e' ? T('e-Transfer', 'Virement') : T('Card', 'Carte')) + '</span>' : '') + (a.checkedIn ? '<span class="pill g">' + icon('check') + T('In', 'Entré') + '</span>' : '')
      + (S.scannerOnly || !a.email ? '' : '<button class="btn" type="button" data-act="resend" data-v="' + esc(a.id) + '" aria-label="' + esc(T('Resend', 'Renvoyer le billet') + ' — ' + a.name) + '">' + T('Resend', 'Renvoyer le billet') + '</button>') + '<button class="btn' + (a.checkedIn ? '' : ' p') + '" type="button" data-act="checkin" data-v="' + esc(a.id) + '" aria-label="' + esc((a.checkedIn ? T('Undo', 'Annuler l’entrée') : T('Check In', 'Faire entrer')) + ' — ' + a.name) + '"' + (a.checkedIn ? ' data-undo="1">' + icon('undo') + T('Undo', 'Annuler l’entrée') : '>' + T('Check In', 'Faire entrer')) + '</button></li>';
  }
  /* The door opens on the event happening now: before noon that can still be last night's. */
  function doorEvent() {
    var u = S.ui, l = H.liveEvents(), on = function (n) { return l.filter(function (e) { return H.daysUntil(e.date) === n; })[0]; };
    return H.event(u.doorEv) || H.event(S.eventId) || (new Date().getHours() < 12 && on(-1)) || on(0) || H.selected();
  }
  function guestList(ev) {
    var u = S.ui, l = H.search(u.doorQ || '', ev.id, u.doorF), pages = Math.max(1, Math.ceil(l.length / PER)), p = u.doorP = Math.min(u.doorP || 0, pages - 1);
    return '<p class="mut sm" role="status" style="margin:12px 0">' + H.many(l.length, 'guest', 'guests', 'invité', 'invités') + '</p>' + (l.length ? '<ul class="list">' + l.slice(p * PER, p * PER + PER).map(function (a) { return row(a); }).join('') + '</ul>' : H.empty('search', T('No match', 'Aucun résultat'), T('Check the spelling, or try the ticket number.', 'Vérifiez l’orthographe ou essayez le numéro du billet.')))
      + (pages > 1 ? '<div class="row sp" style="margin-top:10px"><button class="btn" type="button" data-act="page" data-v="-1"' + (p ? '' : ' disabled') + '>' + T('Previous', 'Précédent') + '</button><span class="mut">' + (p + 1) + ' / ' + pages + '</span><button class="btn" type="button" data-act="page" data-v="1"' + (p < pages - 1 ? '' : ' disabled') + '>' + T('Next', 'Suivant') + '</button></div>' : '');
  }
  function listCard(ev) {
    return '<section class="card"><div class="ct">' + icon('users', 'gold') + '<h2>' + T('Guest list', 'Liste d’invités') + '</h2>' + (S.scannerOnly ? '' : '<button class="link" type="button" data-act="csv">' + T('Export CSV', 'Exporter en CSV') + '</button>' + (S.data.events.length > 1 ? '<button class="link" type="button" data-act="csv" data-v="all">' + T('All Events', 'Tous les événements') + '</button>' : '')) + '</div><div class="row wrap"><div class="srch" style="min-width:210px">' + icon('search') + '<label class="sr" for="door-q">' + T('Search guests', 'Chercher') + '</label><input id="door-q" type="search" data-in="doorq" autocomplete="off" value="' + esc(S.ui.doorQ || '') + '" placeholder="' + T('Name, email or ticket number', 'Nom, courriel ou numéro') + '"></div>' + H.seg('doorf', [['', T('All', 'Tous')], ['out', T('Not in', 'Attendus')], ['in', T('In', 'Entrés')]], S.ui.doorF || '', T('Filter', 'Filtrer')) + '</div><div id="glist">' + guestList(ev) + '</div></section>';
  }
  function stats(ev) {
    var s = H.sold(ev), p = H.present(ev);
    return '<div class="card"><div class="row sp"><b>' + esc(H.title(ev)) + '</b>' + H.sync() + '</div><div class="row sp" style="margin:12px 0 8px"><span class="big">' + H.num(p) + ' <span class="mut">/ ' + H.num(s) + '</span></span><b class="em">' + H.pct(p, s, 0) + '</b></div><div class="bar g"><i style="width:' + (s ? Math.min(100, p / s * 100) : 0) + '%"></i></div>' + (S.mode === 'live' && H.live.pending() ? '<p class="gold sm" style="margin-top:10px">' + H.many(H.live.pending(), 'check-in saved on this phone, waiting for a connection.', 'check-ins saved on this phone, waiting for a connection.', 'entrée gardée sur ce téléphone, en attente de connexion.', 'entrées gardées sur ce téléphone, en attente de connexion.') + '</p>' : '') + '</div>';
  }
  var evPick = function (ev) { return S.data.events.length > 1 ? '<div style="width:min(300px,100%)"><label class="sr" for="door-ev">' + T('Event', 'Événement') + '</label><select id="door-ev" data-in="doorev">' + H.eventOpts(ev.id) + '</select></div>' : ''; };
  H.views.door = function () {
    var ev = doorEvent(), h = H.head(T('Door Staff & Scanners', 'Accueil et scanneurs'), T('Scan, look up and check in guests. Door staff you invite see this and nothing else.', 'Scannez les billets, cherchez un invité et enregistrez son entrée. Le personnel d’accueil ne voit rien d’autre.'), ev ? evPick(ev) : '');
    if (!ev) { return h + '<div class="card">' + H.empty('camera', T('No event yet', 'Aucun événement'), T('The scanner needs an event with tickets.', 'Le scanneur a besoin d’un événement avec billets.'), '<button class="btn p" type="button" data-act="wizard">' + icon('plus') + T('Create Event', 'Créer un événement') + '</button>') + '</div>'; }
    return h + '<div class="two flip"><div class="stack" style="gap:var(--gap)">' + stats(ev) + '<button class="btn p" type="button" data-act="scan" style="min-height:54px;font-size:15px">' + icon('camera') + T('Open Mobile QR Scanner', 'Ouvrir le scanneur QR mobile') + '</button>' + (S.mode === 'live' ? '<a class="btn" href="https://plugservices.ca/door/?event=' + encodeURIComponent(ev.id) + '">' + icon('ext') + T('Open the Full-Screen Door App', 'Ouvrir l’appli d’accueil plein écran') + '</a>' : '') + '</div><div class="dl">' + listCard(ev) + '</div><div class="stack" style="gap:var(--gap)"><section class="card stack"><h2>' + T('Scanner link for door phones', 'Lien du scanneur pour l’accueil') + '</h2><p class="mut sm">' + T('Send it to people you have already invited. They sign in with their own email.', 'Envoyez-le aux personnes déjà invitées. Elles se connectent avec leur propre courriel.') + '</p><div class="copy"><input readonly aria-label="' + T('Scanner link', 'Lien du scanneur') + '" value="https://organizer.plugservices.ca/?scan=1"><button class="btn" type="button" data-act="copy">' + icon('copy') + T('Copy', 'Copier') + '</button></div></section>' + (!H.ownTeam() ? '<section class="card">' + H.note(T('Ask the account owner to invite door staff.', 'Demandez au titulaire du compte d’inviter le personnel d’accueil.'), '', 'users') + '</section>' : '<section class="card"><div class="ct">' + icon('door', 'gold') + '<h2>' + T('Door staff', 'Personnel') + '</h2><button class="link" type="button" data-act="invite">' + T('Invite', 'Inviter') + '</button></div>' + H.teamList('door') + '</section>') + '</div></div>';
  };
  /* What a door volunteer sees: scan, count, list. No money, no navigation. */
  H.views['door-scanner'] = function () {
    var ev = doorEvent(); if (!ev) { return '<div class="card">' + H.empty('camera', T('No event assigned', 'Aucun événement attribué'), T('Ask the organizer to check your invitation.', 'Demandez à l’organisateur de vérifier votre invitation.')) + '</div>'; }
    return '<div class="stack"><h1>' + T('Door scanner', 'Scanneur d’entrée') + '</h1>' + evPick(ev) + stats(ev) + '<button class="btn p" type="button" data-act="scan" style="min-height:64px;font-size:17px">' + icon('camera') + T('Scan Tickets', 'Scanner les billets') + '</button>' + listCard(ev) + (S.mode === 'demo' ? '<a class="link" href="#overview">' + T('Leave the scanner-only preview', 'Quitter l’aperçu du mode lecteur') + '</a>' : '') + '</div>';
  };
  var refresh = function () { var g = H.$('#glist'); if (g) { g.innerHTML = guestList(doorEvent()); } };
  H.inputs.doorq = function (el, e) { if (e.type === 'input') { S.ui.doorQ = el.value; S.ui.doorP = 0; refresh(); } };
  H.inputs.doorev = function (el, e) { if (e.type === 'change') { S.ui.doorEv = el.value; S.ui.doorP = 0; H.render(); } };
  H.act.doorf = function (b) { S.ui.doorF = b.dataset.v; S.ui.doorP = 0; H.$$('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); refresh(); };
  H.act.page = function (b) { S.ui.doorP += +b.dataset.v; var v = b.dataset.v; refresh(); var g = H.$('#glist'), n = H.$('[data-act=page][data-v="' + v + '"]:not([disabled])', g) || H.$('[data-act=page]:not([disabled])', g); g.scrollIntoView({ block: 'start' }); if (n) { n.focus({ preventScroll: true }); } };
  H.act.csv = function (b) {
    var ev = doorEvent(), all = b.dataset.v === 'all'; H.saveCsv('plugservices-guest-list', [[T('Guest name', 'Nom'), T('Ticket #', 'N° de billet'), T('Email', 'Courriel'), T('Phone', 'Téléphone'), T('Ticket type', 'Type'), T('Event', 'Événement'), T('Checked in', 'Entré')]].concat(H.search('', all ? '' : ev.id).map(function (a) { return [a.name, a.code, a.email, a.phone || '', tierOf(a), H.title(H.event(a.eventId) || ev), a.checkedIn ? T('YES', 'OUI') : T('NO', 'NON')]; })));
  };
  H.act.checkin = function (b) {
    var id = b.dataset.v, undo = !!b.dataset.undo, inDlg = b.closest('dialog');
    H.lock(b, function () { return H.api.checkin(id, undo); }).then(function (r) { var a = find(id); H.toast(undo ? T('Check-in undone for ', 'Entrée annulée : ') + a.name : r.already ? a.name + T(' was already checked in', ' : entrée déjà enregistrée') : T(a.name + ' is checked in', 'Entrée enregistrée : ' + a.name), r.already); if (inDlg) { H.$('#found', inDlg).innerHTML = results(inDlg.q); } H.render(); }).catch(H.quiet);
  };
  H.act.resend = function (b) { var a = find(b.dataset.v); H.lock(b, function () { return H.api.resend(a); }).then(function () { H.toast(S.mode === 'demo' ? T('Sample: the ticket would be emailed to ', 'Exemple : le billet serait envoyé à ') + a.email : T('Ticket sent to ', 'Billet envoyé à ') + a.email); }).catch(H.quiet); };
  function results(q) { var l = H.search(q); return l.length ? '<p class="mut sm" style="margin-bottom:10px">' + (l.length > 20 ? T('First 20 of ' + H.num(l.length) + ' matches', '20 premiers sur ' + H.num(l.length)) : H.many(l.length, 'found', 'found', 'trouvé', 'trouvés')) + '</p><ul class="list">' + l.slice(0, 20).map(function (a) { return row(a, true); }).join('') + '</ul>' : H.empty('search', T('No attendee found', 'Aucun invité trouvé'), T('Try the last name, the email, or the ticket number.', 'Essayez le nom, le courriel ou le numéro du billet.')); }
  H.forms.find = function (f) { var i = H.$('input', f), q = i.value.trim(); if (!q) { i.focus(); return; } var d = H.modal({ title: T('Attendees matching “' + q + '”', 'Invités correspondant à « ' + q + ' »'), size: 'md', body: '<div id="found">' + results(q) + '</div>' }); d.q = q; };

  /* ---------- Interac e-Transfers ---------- */
  function confirmTransfer(b) {
    return H.lock(b, function () { return H.api.confirmTransfer(b.dataset.v); }).then(function () {
      var x = S.data.transfers.filter(function (t) { return t.id === b.dataset.v; })[0]; S.ui.lastConfirmed = x.id; H.paint();
      var d = H.top(); if (d && H.$('#rq', d)) { H.$('#rq', d).innerHTML = queueAll(); H.$('#rmatch', d).innerHTML = ''; }
      H.toast(T(x.qty + ' QR ticket' + (x.qty > 1 ? 's' : '') + ' issued to ' + x.name + '. Sample: no email was sent.', x.qty + ' billet' + (x.qty > 1 ? 's' : '') + ' QR pour ' + x.name + '. Exemple\u00a0: aucun courriel envoyé.'));
    }).catch(function (e) { if (e && e.message === 'soldout') { H.toast(T('That tier is sold out. Refund this transfer or raise the capacity first.', 'Ce type est complet. Remboursez le virement ou augmentez la capacité.'), true); } });
  }
  H.act.confirm = confirmTransfer;
  H.act.showticket = function (b) { var x = S.data.transfers.filter(function (t) { return t.id === b.dataset.v; })[0], l = S.data.attendees.filter(function (a) { return x.tickets.indexOf(a.code) > -1; }); H.modal({ title: T('Issued tickets', 'Billets émis'), body: '<div class="stack">' + l.map(H.ticketCard).join('') + '</div>' }); };
  function queueAll() { return S.data.transfers.length ? '<div class="stack">' + S.data.transfers.map(H.queueRow).join('') + '</div>' : H.empty('circlecheck', T('Queue is clear', 'File vide'), T('New e-Transfer orders appear here.', 'Les nouvelles commandes par virement apparaissent ici.')); }
  H.act.reconcile = function () {
    H.modal({ title: T('Match Interac e-Transfers', 'Associer les virements Interac'), size: 'md', body: '<div class="stack">' + H.note(T('Confirm only money you can see in the bank. A forwarded screenshot or email is not proof of payment.', 'Ne confirmez que l’argent visible à la banque. Une capture d’écran ou un courriel transféré ne prouve pas le paiement.'), '', 'shield')
      + '<form class="stack" data-form="match">' + H.f('r-txt', T('Paste the Interac deposit notice', 'Collez l’avis de dépôt Interac'), '<textarea id="r-txt" rows="4" placeholder="' + T('Buyer’s Name sent you $120.00 (CAD)… Reference number: CAx7Rb92Q', 'Nom de l’acheteur vous a envoyé 120,00 $ (CAD)… Numéro de référence : CAx7Rb92Q') + '"></textarea>', T('We read the amount, sender and reference, then find the order.', 'Nous lisons le montant, l’expéditeur et la référence, puis trouvons la commande.')) + '<button class="btn">' + icon('search') + T('Find the Order', 'Trouver la commande') + '</button></form><div id="rmatch" role="status"></div><h3>' + T('All transfers', 'Tous les virements') + '</h3><div id="rq">' + queueAll() + '</div></div>' });
  };
  H.forms.match = function (f) {
    var p = H.parseInterac(H.$('#r-txt').value), m = H.matchTransfer(p, S.data.transfers), o = H.$('#rmatch');
    var read = [p.from, p.amount !== null ? H.money(p.amount) : '', p.ref].filter(Boolean).map(esc).join(' • ');
    if (!m) { o.innerHTML = H.note((read ? T('Read: ', 'Lu : ') + read + '. ' : '') + T('No pending order matches. Do not issue a ticket; ask the sender for the order number.', 'Aucune commande en attente ne correspond. N’émettez pas de billet ; demandez le numéro de commande.'), 'r'); }
    else if (!m.exact) { o.innerHTML = H.note(T('The reference matches ' + esc(m.row.name) + ', but the amount does not: received ' + (p.amount === null ? '?' : H.money(p.amount)) + ', expected ' + H.money(m.row.amount) + '. Resolve that first.', 'La référence correspond à ' + esc(m.row.name) + ', mais pas le montant : reçu ' + (p.amount === null ? '?' : H.money(p.amount)) + ', attendu ' + H.money(m.row.amount) + '. Réglez cela d’abord.'), 'r'); }
    else { o.innerHTML = '<div class="stack">' + H.note(T('Match found: ', 'Correspondance : ') + read, 'g', 'circlecheck') + H.queueRow(m.row) + '</div>'; }
  };

  /* ---------- invite ---------- */
  function roleNote(r) { return H.note(r === 'door' ? T('Door staff can scan tickets and see the guest list. They never see revenue, payouts or settings. The link works for 7 days.', 'Le personnel d’accueil scanne les billets et voit la liste d’invités, jamais les revenus, les versements ni les réglages. Le lien est valide 7 jours.') : T('Managers can run events, guests and promo. They cannot change where payouts go. The link works for 7 days.', 'Les gestionnaires s’occupent des événements, des invités et de la promo. Ils ne peuvent pas changer la destination des versements. Le lien est valide 7 jours.'), 'g', 'shield'); }
  H.inputs.invrole = function (el) { H.$('#inv-n').innerHTML = roleNote(el.value); };
  H.act.invite = function (b) {
    if (!H.ownTeam()) { return; }
    var role = b.dataset.role || 'door';
    H.modal({ title: role === 'door' ? T('Invite Door Staff', 'Inviter le personnel') : T('Invite Member', 'Inviter un membre'), body: '<form class="stack" data-form="invite" id="inv" novalidate>' + H.f('inv-e', T('Their email', 'Son courriel'), '<input id="inv-e" type="email" autocomplete="off" autofocus>') + H.f('inv-r', T('Access', 'Accès'), '<select id="inv-r" data-in="invrole">' + H.opts([['door', H.roleName('door')], ['manager', H.roleName('manager')]], role) + '</select>') + '<div id="inv-n">' + roleNote(role) + '</div>' + '</form><div id="inv-out"></div>', foot: '<button class="btn" type="button" data-act="close">' + T('Cancel', 'Annuler') + '</button><button class="btn p" form="inv">' + T('Send Invitation', 'Envoyer l’invitation') + '</button>' });
  };
  H.forms.invite = function (f) {
    var e = H.$('#inv-e').value.trim(), r = H.$('#inv-r').value, d = f.closest('dialog');
    if (!H.err('inv-e', H.isEmail(e) ? '' : T('Enter a valid email.', 'Entrez un courriel valide.'))) { H.$('#inv-e').focus(); return; }
    H.lock(H.$('.df .p', d), function () { return H.api.invite(e, r); }).then(function (res) {
      H.render();
      if (S.mode === 'live') { d.close(); H.toast(T('Invitation sent to ', 'Invitation envoyée à ') + e); return; }
      f.hidden = true; H.$('.df', d).innerHTML = '<button class="btn p" type="button" data-act="close">' + T('Done', 'Terminé') + '</button>';
      H.$('#inv-out').innerHTML = '<div class="stack">' + H.note(T('Sample: ', 'Exemple : ') + esc(e) + T(' would get this by email.', ' recevrait ceci par courriel.'), 'g', 'mail') + (r === 'door' ? '<a class="btn" href="#door-scanner" data-act="tryscan">' + icon('eye') + T('See What Door Staff See', 'Voir ce que voit le personnel') + '</a>' : '') + '</div>';
    }).catch(function (x) { if (x && x.message === 'exists') { H.err('inv-e', T('This person is already on your team.', 'Cette personne fait déjà partie de l’équipe.')); } });
  };
  H.act.tryscan = function (b) { H.act.close(b); location.hash = 'door-scanner'; };

  /* ---------- scanner ---------- */
  var audio = null;
  function buzz(kind) {
    try { if (navigator.vibrate) { navigator.vibrate(kind === 'ok' ? 80 : kind === 'used' ? [90, 70, 90] : [260, 90, 260]); } } catch (e) {}
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); var o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = kind === 'ok' ? 990 : kind === 'used' ? 440 : 190; g.gain.setValueAtTime(.16, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .28); o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + .3); } catch (e) {}
  }
  H.rescan = function (d) { d.st.ev = H.event(d.st.ev.id) || d.st.ev; count(d); };
  H.act.scan = function (b, e, quiet) {
    /* iPhones only allow sound that was started by a tap, and this is the tap. */
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') { audio.resume(); } } catch (x) {}
    var ev = doorEvent(); if (!ev) { H.toast(T('Create an event first.', 'Créez d’abord un événement.'), true); return; }
    var st = { ev: ev, stream: null, on: true, last: '', lastAt: 0, hold: false };
    var d = H.modal({ title: T('Scanner', 'Scanneur'), size: 'scan', sticky: true, onClose: function () { st.on = false; if (st.wake) { st.wake.release().catch(H.quiet); } if (st.stream) { st.stream.getTracks().forEach(function (t) { t.stop(); }); } H.render(); },
      raw: '<div class="view" id="s-view"><div class="empty" id="s-msg">' + icon('camera') + '<b>' + T('Camera is off', 'Caméra éteinte') + '</b><button class="btn p" type="button" data-act="cam">' + T('Start Camera', 'Démarrer la caméra') + '</button></div></div><button class="res" id="s-res" type="button" data-act="snext" hidden></button><p class="sr" id="s-say" role="alert"></p><div class="ctl"><div class="row sp"><b>' + esc(H.title(ev)) + '</b><span id="s-n" class="em"></span></div><form class="row" data-form="code"><label class="sr" for="s-code">' + T('Ticket number', 'Numéro du billet') + '</label><input id="s-code" autocomplete="off" inputmode="text" placeholder="' + T('Or type the ticket number', 'Ou tapez le numéro du billet') + '"><button class="btn">' + T('Check', 'Vérifier') + '</button></form><div class="row wrap"><label class="btn" for="s-file">' + icon('image') + T('Scan a Photo', 'Scanner une photo') + '</label><input id="s-file" type="file" accept="image/*" class="sr" data-in="sfile">' + (S.mode === 'demo' ? '<button class="btn" type="button" data-act="sim" data-v="ok">' + T('Try valid', 'Essai valide') + '</button><button class="btn" type="button" data-act="sim" data-v="used">' + T('Try used', 'Essai utilisé') + '</button><button class="btn" type="button" data-act="sim" data-v="bad">' + T('Try fake', 'Essai faux') + '</button>' : '') + '</div><ul class="log" id="s-log" aria-label="' + T('Recent scans', 'Derniers billets scannés') + '"></ul></div>' });
    d.st = st; count(d); if (!H.framed && !quiet) { H.act.cam(); } if (navigator.wakeLock) { navigator.wakeLock.request('screen').then(function (w) { if (st.on) { st.wake = w; } else { w.release(); } }).catch(H.quiet); }
  };
  function count(d) { H.$('#s-n', d).textContent = H.num(H.present(d.st.ev)) + ' / ' + H.num(H.sold(d.st.ev)) + ' ' + T('in', 'entrés'); }
  H.act.cam = function () {
    var d = H.$('dialog.scan'), st = d.st, off = function (why) { if (!st.on) { return; } H.$('#s-msg').innerHTML = icon('camera') + '<b>' + why + '</b><span>' + T('You can still type a ticket number or scan a photo.', 'Vous pouvez taper un numéro ou scanner une photo.') + '</span><button class="btn" type="button" data-act="cam">' + T('Try Again', 'Réessayer') + '</button>'; };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { off(T('No camera in this browser', 'Pas de caméra dans ce navigateur')); return; }
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } } }).then(function (s) {
      if (!st.on) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      st.stream = s; H.$('#s-msg').outerHTML = '<video id="s-vid" playsinline muted></video><div class="aim"></div>'; var v = H.$('#s-vid'); v.srcObject = s; v.play();
      H.reader().then(function (read) { (function loop() { if (!st.on) { return; } var next = function () { setTimeout(loop, 130); }; if (st.hold || v.readyState < 2) { next(); return; } read(v, v.videoWidth, v.videoHeight).then(function (t) { if (t) { scanned(d, t); } }).then(next, next); })(); });
    }).catch(function (e) { off(H.framed ? T('The preview cannot use the camera', 'L’aperçu ne peut pas utiliser la caméra') : e && e.name === 'NotAllowedError' ? T('Camera permission was refused. Allow it in your browser settings.', 'L’accès à la caméra a été refusé. Autorisez-le dans les réglages.') : T('The camera did not start', 'La caméra n’a pas démarré')); });
  };
  /* Native detector on Android/Chrome; jsQR everywhere else, which is what makes iPhone Safari work. */
  H.reader = function () {
    var js = function () { return H.script(H.jsqr || 'vendor/jsQR.js', 'jsQR').then(function () { var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); return function (src, w, h) { var k = Math.min(1, 900 / Math.max(w, h)); c.width = w * k; c.height = h * k; x.drawImage(src, 0, 0, c.width, c.height); var im = x.getImageData(0, 0, c.width, c.height), r = window.jsQR(im.data, c.width, c.height); return Promise.resolve(r ? r.data : ''); }; }); };
    if (!('BarcodeDetector' in window)) { return js(); }
    return window.BarcodeDetector.getSupportedFormats().then(function (f) { if (f.indexOf('qr_code') < 0) { return js(); } var b = new window.BarcodeDetector({ formats: ['qr_code'] }); return function (src) { return b.detect(src).then(function (r) { return r.length ? r[0].rawValue : ''; }); }; }).catch(js);
  };
  H.script = function (src, name) { return window[name] ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('network')); }; document.head.appendChild(s); }); };
  /* Someone scanned a ticket with a phone's own camera: the link lands here. */
  H.checkCode = function (code) {
    var by = function (k) { return S.data.attendees.filter(function (x) { return String(x[k]).toLowerCase() === code.toLowerCase(); })[0]; }, a = by('code') || by('id'); if (a) { S.ui.doorEv = a.eventId; }
    H.act.scan(null, null, true); var d = H.$('dialog.scan'); if (d) { verify(d, code); }
  };
  function scanned(d, raw) { var c = H.parseTicket(raw), st = d.st, now = Date.now(); if (c === st.last && now - st.lastAt < 3000) { return; } st.last = c; st.lastAt = now; return verify(d, c); }
  function verify(d, code, again) {
    var st = d.st, by = function (k) { return S.data.attendees.filter(function (a) { return String(a[k]).toLowerCase() === String(code).toLowerCase(); }); }, a = by('code')[0] || by('id')[0];   /* the ticket number wins over an internal id that happens to match */
    st.hold = true;
    /* Sold after this phone loaded its list: read the list again once before turning anyone away. */
    if (code && !a && S.mode === 'live' && !again && navigator.onLine) { show(d, 'wait', T('Checking…', 'Vérification…'), T('Looking for a new ticket', 'Recherche d’un nouveau billet'), ''); return H.live.refresh().catch(H.quiet).then(function () { st.ev = H.event(st.ev.id) || st.ev; return verify(d, code, true); }); }
    if (!code || !a) { show(d, 'bad', T('Not valid', 'Non valide'), T('This code is not one of your tickets. Do not admit.', 'Ce code ne correspond à aucun billet. Ne pas laisser entrer.'), code); return Promise.resolve(); }
    if (String(a.eventId) !== String(st.ev.id)) { var o = H.event(a.eventId); show(d, 'bad', T('Wrong event', 'Mauvais événement'), T('This ticket is for ', 'Ce billet est pour ') + (o ? H.title(o) : '—'), a.name); return Promise.resolve(); }
    return H.api.checkin(a.id).then(function (r) {
      if (r.already) { var t = r.at ? new Date(r.at) : null; show(d, 'used', T('Already used', 'Déjà utilisé'), a.name + (t && !isNaN(t) ? T(' entered at ', ' : entrée à ') + t.toLocaleTimeString(H.loc(), { hour: 'numeric', minute: '2-digit' }) : ''), a.name); }
      else { show(d, 'ok', T('Welcome', 'Bienvenue'), a.name + ' • ' + tierOf(a) + (a.seats > 1 ? ' • ' + T('admits ' + a.seats, a.seats + ' personnes') : '') + (r.offline ? ' • ' + T('saved offline', 'enregistré hors ligne') : ''), a.name); }
    }, function (e) { show(d, 'bad', T('Could not verify', 'Vérification impossible'), H.why(e), a.name); });
  }
  function show(d, kind, big, small, who) {
    var r = H.$('#s-res', d), st = d.st; if (!r) { return; } if (kind === 'wait') { r.className = 'res wait'; r.innerHTML = '<b role="status">' + big + '</b><span>' + esc(small) + '</span>'; r.hidden = false; return; }
    r.className = 'res ' + kind; r.innerHTML = icon(kind === 'ok' ? 'check' : kind === 'used' ? 'alert' : 'x') + '<b>' + big + '</b><span>' + esc(small) + '</span><span class="sm">' + T('Tap for next', 'Touchez pour continuer') + '</span>'; r.hidden = false; H.$('#s-say', d).textContent = big + '. ' + small + (who && small.indexOf(who) < 0 ? ' ' + who : ''); buzz(kind); count(d);
    var li = document.createElement('li'); li.innerHTML = icon(kind === 'ok' ? 'check' : kind === 'used' ? 'alert' : 'x', kind === 'ok' ? 'em' : kind === 'used' ? 'gold' : 'red') + '<span>' + esc((who || '—') + ' — ' + big) + '</span>'; H.$('#s-log', d).prepend(li);
    clearTimeout(st.t); if (kind === 'ok') { st.t = setTimeout(function () { H.act.snext(r); }, 1800); }   /* only a valid ticket clears itself; staff must dismiss a refusal */
  }
  H.act.snext = function (b) { var d = b.closest('dialog'); b.hidden = true; if (d) { d.st.hold = false; d.st.lastAt = Date.now(); if (matchMedia('(hover:hover)').matches || document.activeElement === document.body) { var i = H.$('#s-code', d); if (matchMedia('(hover:hover)').matches) { i.focus(); } else { H.$('h2', d).focus(); } } } };
  H.forms.code = function (f) { var i = H.$('input', f), v = i.value; if (v.trim()) { i.value = ''; verify(f.closest('dialog'), H.parseTicket(v)); } };
  H.act.sim = function (b) { var d = b.closest('dialog'), l = S.data.attendees.filter(function (a) { return String(a.eventId) === String(d.st.ev.id) && a.checkedIn === (b.dataset.v === 'used'); })[0]; verify(d, b.dataset.v === 'bad' ? '00000000' : l ? l.code : ''); };
  H.inputs.sfile = function (el, e) {
    if (e.type !== 'change' || !el.files[0]) { return; } var d = el.closest('dialog'), im = new Image(), u = URL.createObjectURL(el.files[0]); el.value = '';
    im.onload = function () { H.reader().then(function (read) { return read(im, im.naturalWidth, im.naturalHeight); }).then(function (t) { if (t) { return verify(d, H.parseTicket(t)); } H.toast(T('No QR code found in that photo.', 'Aucun code QR dans cette photo.'), true); }).catch(H.fail).then(function () { URL.revokeObjectURL(u); }); };
    im.onerror = function () { H.toast(T('That file is not an image.', 'Ce fichier n’est pas une image.'), true); }; im.src = u;
  };
})(window.Hub);
