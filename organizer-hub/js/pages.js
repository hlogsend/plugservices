/* My Events, Ticket Tiers, Galleries, Payouts, Team, Guest preview. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon, S = H.S, V = H.views;
  var create = function () { return '<button class="btn p" type="button" data-act="wizard">' + icon('plus') + T('Create Event', 'Créer un événement') + '</button>'; };

  /* ---------- events ---------- */
  function evCard(e) {
    var s = H.sold(e), c = H.cap(e), u = H.url(e.img);
    return '<article class="card ev"><div class="cover">' + (u ? '<img src="' + u + '" alt="">' : icon('calendar')) + '<span class="pill ' + (e.status === 'live' ? 'g' : '') + '">' + (e.status === 'live' ? T('Live', 'En vente') : T('Ended', 'Terminé')) + '</span></div><div class="in"><div><h3>' + esc(H.title(e)) + '</h3><p class="mut sm">' + esc([H.date(e.date), H.time(e.time), e.venue, e.city].filter(Boolean).join(' • ')) + '</p></div>'
      + '<div><div class="row sp sm"><span>' + H.num(s) + (c ? ' / ' + H.num(c) : '') + ' ' + T('sold', 'vendus') + '</span><b class="gold">' + H.pct(s, c) + '</b></div><div class="bar" style="margin-top:6px"><i style="width:' + (c ? Math.min(100, s / c * 100) : 0) + '%"></i></div></div>'
      + '<div class="row wrap">' + (e.status === 'live' ? '<button class="btn" type="button" data-act="evgo" data-id="' + esc(e.id) + '" data-v="tiers">' + T('Tiers', 'Billets') + '</button><button class="btn" type="button" data-act="evgo" data-id="' + esc(e.id) + '" data-v="door">' + T('Door', 'Accueil') + '</button><button class="btn" type="button" data-act="utm" data-id="' + esc(e.id) + '">' + T('Share', 'Partager') + '</button>' : '<button class="btn" type="button" data-act="upload" data-id="' + esc(e.id) + '">' + icon('camera') + T('Upload Photos', 'Ajouter des photos') + '</button>')
      + (S.mode === 'live' && e.url ? '<a class="btn ghost" href="' + esc(H.eventUrl(e)) + '">' + icon('ext') + T('Page', 'Page') + '</a>' : '') + '</div></div></article>';
  }
  V.events = function () {
    var l = H.liveEvents(), p = S.data.events.filter(function (e) { return e.status !== 'live'; });
    return H.head(T('My Events', 'Mes événements'), T('Everything on sale now, and everything that has ended.', 'Tout ce qui est en vente et tout ce qui est terminé.'), create())
      + (l.length ? '<div class="evs">' + l.map(evCard).join('') + '</div>' : '<div class="card">' + H.empty('calendar', T('Nothing on sale', 'Rien en vente'), T('Create an event to start selling.', 'Créez un événement pour commencer à vendre.'), create()) + '</div>')
      + (p.length ? '<h2 class="sec">' + T('Ended', 'Terminés') + '</h2><div class="evs">' + p.map(evCard).join('') + '</div>' : '');
  };
  H.act.evgo = function (b) { S.eventId = b.dataset.id; S.ui.tiers = null; location.hash = b.dataset.v; };

  /* ---------- tiers ---------- */
  function draft(ev) { if (!S.ui.tiers || S.ui.tiers.id !== ev.id) { S.ui.tiers = { id: ev.id, dirty: false, rows: JSON.parse(JSON.stringify(ev.tiers.length ? ev.tiers : ev.rawTiers || [])) }; } return S.ui.tiers; }
  V.tiers = function () {
    var ev = H.selected(), h = H.head(T('Ticket Tiers & Capacity', 'Billets et capacité'), T('Change a price or release more seats. A capacity can never go below what you have already sold.', 'Modifiez un prix ou ajoutez des places. La capacité ne peut jamais passer sous le nombre déjà vendu.'), ev ? '<div style="width:min(300px,100%)"><label class="sr" for="tier-ev">' + T('Event', 'Événement') + '</label><select id="tier-ev" data-in="pickTier">' + H.eventOpts(ev.id, H.liveEvents().length ? H.liveEvents() : null) + '</select></div>' : '');
    if (!ev) { return h + '<div class="card">' + H.empty('ticket', T('No event yet', 'Aucun événement'), T('Tiers belong to an event.', 'Les billets sont liés à un événement.'), create()) + '</div>'; }
    if (S.mode === 'live' && !ev.detailed) { return h + '<div class="card"><p class="mut" role="status">' + T('Loading prices…', 'Chargement des prix…') + '</p></div>'; }
    var d = draft(ev), sold = 0, cap = 0, gross = 0, left = 0;
    d.rows.forEach(function (t) { sold += t.sold; cap += +t.cap || 0; gross += t.sold * t.price; left += Math.max(0, t.cap - t.sold) * t.price; });
    return h + '<dl class="stats"><div><dt>' + T('Sold', 'Vendus') + '</dt><dd>' + H.num(sold) + '</dd></div><div><dt>' + T('Capacity', 'Capacité') + '</dt><dd>' + H.num(cap) + '</dd></div><div><dt>' + T('Face value sold', 'Valeur vendue') + '</dt><dd>' + H.money(gross, 0) + '</dd></div><div><dt>' + T('Still to sell', 'Reste à vendre') + '</dt><dd class="gold">' + H.money(left, 0) + '</dd></div></dl>'
      + '<form class="card" data-form="tiers" novalidate><div class="tw rtw"><table class="tiers rt"><thead><tr><th scope="col">' + T('Ticket Tier', 'Type de billet') + '</th><th scope="col" class="num">' + T('Price (CAD)', 'Prix (CAD)') + '</th><th scope="col" class="num">' + T('Sold', 'Vendus') + '</th><th scope="col" class="num">' + T('Capacity', 'Capacité') + '</th><th scope="col"><span class="sr">' + T('Remove', 'Retirer') + '</span></th></tr></thead><tbody>'
      + d.rows.map(function (t, i) { var L = function (s) { return ' aria-label="' + esc(s + ' — ' + (H.tierName(t) || i + 1)) + '"'; }; return '<tr><td data-l="' + T('Name', 'Nom') + '"><input id="tn' + i + '" data-in="tier" data-i="' + i + '" data-k="name" maxlength="60" value="' + esc(H.tierName(t)) + '"' + (t.sold ? ' readonly' : '') + L(T('Name', 'Nom')) + '></td><td class="num" data-l="' + T('Price', 'Prix') + '"><input id="tp' + i + '" data-in="tier" data-i="' + i + '" data-k="price" inputmode="decimal" value="' + esc(t.price) + '"' + L(T('Price', 'Prix')) + '></td><td class="num mut" data-l="' + T('Sold', 'Vendus') + '">' + H.num(t.sold) + '</td><td class="num" data-l="' + T('Capacity', 'Capacité') + '"><input id="tc' + i + '" data-in="tier" data-i="' + i + '" data-k="cap" inputmode="numeric" value="' + esc(t.cap) + '"' + L(T('Capacity', 'Capacité')) + '></td><td class="num">' + (t.sold ? '' : '<button class="ib" type="button" data-act="tierdel" data-i="' + i + '" aria-label="' + T('Remove tier', 'Retirer') + '">' + icon('trash') + '</button>') + '</td></tr>'; }).join('')
      + '</tbody></table></div><p class="err red sm" id="tier-err" role="alert" style="margin-top:10px"></p><div class="row wrap sp" style="margin-top:14px"><button class="btn" type="button" data-act="tieradd"' + (d.rows.length >= 8 ? ' disabled' : '') + '>' + icon('plus') + T('Add Tier', 'Ajouter un type') + '</button><div class="row"><button class="btn ghost" type="button" data-act="tierundo"' + (d.dirty ? '' : ' disabled') + '>' + T('Discard', 'Annuler') + '</button><button class="btn p" id="tier-save"' + (d.dirty ? '' : ' disabled') + '>' + T('Save Changes', 'Enregistrer') + '</button></div></div></form>'
      + '<p class="mut sm" style="margin-top:12px">' + T('A new price applies to new orders only. Tickets already sold keep the price paid. Tiers with sales cannot be renamed or removed.', 'Un nouveau prix s’applique aux nouvelles commandes seulement. Les billets vendus gardent leur prix. Un type déjà vendu ne peut être ni renommé ni retiré.') + '</p>';
  };
  H.inputs.pickTier = function (el, e) { if (e.type === 'change') { S.eventId = el.value; S.ui.tiers = null; H.render(); H.need(); } };
  H.inputs.tier = function (el, e) { if (e.type !== 'input') { return; } var d = S.ui.tiers, t = d.rows[el.dataset.i]; t[el.dataset.k] = el.value; if (el.dataset.k === 'name') { t.nameFr = ''; } d.dirty = true; H.$('#tier-save').disabled = false; H.$('[data-act=tierundo]').disabled = false; el.removeAttribute('aria-invalid'); };
  H.act.tieradd = function () { var d = S.ui.tiers; d.rows.push({ id: 'x' + Date.now(), name: '', price: '', sold: 0, cap: '' }); d.dirty = true; H.render(); H.$('#tn' + (d.rows.length - 1)).focus(); };
  H.act.tierdel = function (b) { S.ui.tiers.rows.splice(b.dataset.i, 1); S.ui.tiers.dirty = true; H.render(); };
  H.act.tierundo = function () { S.ui.tiers = null; H.render(); };
  H.price = function (v) { var s = String(v).trim().replace(/[$\s\u00a0]/g, '').replace(',', '.'); return /^\d+(\.\d{1,2})?$/.test(s) ? parseFloat(s) : NaN; };
  H.forms.tiers = function (f) {
    var d = S.ui.tiers, ev = H.selected(), bad = '', seen = {}, out = d.rows.map(function (t, i) {
      var p = H.price(t.price), c = /^\d+$/.test(String(t.cap).trim()) ? +t.cap : NaN, n = String(t.name).trim(), miss = function (id, m) { H.$(id + i).setAttribute('aria-invalid', 'true'); bad = bad || m; };
      if (!n) { miss('#tn', T('Give every tier a name.', 'Donnez un nom à chaque type.')); } else if (seen[H.fold(n)]) { miss('#tn', T('Two tiers share the name “' + n + '”.', 'Deux types portent le nom « ' + n + ' ».')); } seen[H.fold(n)] = 1;
      if (!(p >= 0)) { miss('#tp', T('Enter a price such as 65 or 65.00.', 'Entrez un prix comme 65 ou 65,00.')); }
      if (!(c >= 1)) { miss('#tc', T('Enter a capacity of at least 1.', 'Entrez une capacité d’au moins 1.')); } else if (c < t.sold) { miss('#tc', T(n + ' already sold ' + t.sold + ', so its capacity cannot be ' + c + '.', n + ' a déjà ' + t.sold + ' ventes : la capacité ne peut pas être ' + c + '.')); }
      return { id: t.id, name: n, nameFr: t.nameFr || '', price: p, sold: t.sold, cap: c };
    });
    H.$('#tier-err').textContent = bad; if (bad) { H.$('[aria-invalid]', f).focus(); return; }
    H.lock(H.$('#tier-save'), function () { return H.api.saveTiers(ev, out); }).then(function () { S.ui.tiers = null; H.paint(); H.toast(T('Tiers saved', 'Billets enregistrés')); }).catch(H.quiet);
  };

  /* ---------- galleries ---------- */
  V.galleries = function () {
    var g = S.data.galleries;
    return H.head(T('Post-Event Galleries', 'Galeries photos'), T('Publish the photos, email the guests, and give your next event a warm audience.', 'Publiez les photos, avisez les invités et préparez le public de votre prochain événement.')) + '<div class="two"><section class="card">' + '<div class="ct">' + icon('image', 'gold') + '<h2>' + T('Your galleries', 'Vos galeries') + '</h2></div>'
      + (g.length ? '<div class="stack">' + g.map(H.gcard).join('') + '</div>' : H.empty('image', T('No gallery yet', 'Aucune galerie'), T('Upload photos after your first event.', 'Ajoutez des photos après votre premier événement.'))) + '</section><section class="card stack">' + H.dropzone() + '<h3>' + T('What happens when you publish', 'Ce qui se passe à la publication') + '</h3><ul class="list sm"><li>' + icon('image', 'gold') + '<span>' + T('The gallery goes live on PlugServices.ca.', 'La galerie est en ligne sur PlugServices.ca.') + '</span></li><li>' + icon('mail', 'gold') + '<span>' + T('Every ticket holder gets one “your photos are ready” email with an unsubscribe link.', 'Chaque détenteur de billet reçoit un seul courriel « vos photos sont prêtes » avec un lien de désabonnement.') + '</span></li><li>' + icon('shield', 'gold') + '<span>' + T('Anyone can ask for a photo of themselves to be removed.', 'Toute personne peut demander le retrait d’une photo d’elle.') + '</span></li></ul></section></div>';
  };

  /* ---------- payouts ---------- */
  V.payouts = function () {
    var P = S.data.payout, live = S.mode === 'live', m = /paypal/i.test(P.method) ? 'paypal' : 'interac';
    return H.head(T('Payouts & Bank Setup', 'Versements et banque'), T('When you get paid, how, and what has already been sent.', 'Quand et comment vous êtes payé, et ce qui a déjà été versé.'))
      + '<dl class="stats"><div><dt>' + T('Owed to you', 'À vous verser') + '</dt><dd class="gold">' + H.money(P.next) + '</dd></div><div><dt>' + T('Next payout', 'Prochain versement') + '</dt><dd>' + (P.etaDays === null || P.etaDays === undefined ? '—' : T('in ' + P.etaDays + ' days', 'dans ' + P.etaDays + ' jours')) + '</dd></div><div><dt>' + T('Paid to date', 'Déjà versé') + '</dt><dd>' + H.money(P.paid) + '</dd></div></dl>'
      + '<div class="two"><section class="card"><div class="ct">' + icon('card', 'gold') + '<h2>' + T('Payout history', 'Historique des versements') + '</h2></div>' + (P.history.length ? '<div class="tw rtw"><table class="rt"><thead><tr><th scope="col">Date</th><th scope="col">' + T('Details', 'Détails') + '</th><th scope="col">' + T('Reference', 'Référence') + '</th><th scope="col" class="num">' + T('Amount', 'Montant') + '</th></tr></thead><tbody>' + P.history.map(function (h) { return '<tr><td data-l="Date">' + esc(H.date(h.date, { month: 'short', day: 'numeric', year: 'numeric' })) + '</td><td data-l="' + T('Details', 'Détails') + '">' + esc(h.note || '—') + '</td><td data-l="' + T('Reference', 'Référence') + '">' + esc(h.ref || '—') + '</td><td class="num b" data-l="' + T('Amount', 'Montant') + '">' + H.money(h.amount) + '</td></tr>'; }).join('') + '</tbody></table></div>' : H.empty('card', T('No payouts yet', 'Aucun versement'), T('Your first one appears here after your event.', 'Le premier apparaîtra ici après votre événement.')))
      + '<div class="stack" style="margin-top:16px">' + H.note(T('Payouts go out within 5 business days after an event ends. On a new organizer’s first event, up to 10% may be held for 30 days to cover refunds and disputes.', 'Les versements partent dans les 5 jours ouvrables suivant l’événement. Au premier événement d’un nouvel organisateur, jusqu’à 10 % peuvent être retenus 30 jours pour couvrir remboursements et litiges.'), '', 'clock') + '</div></section>'
      + '<form class="card stack" data-form="payout" novalidate><div class="ct" style="margin:0">' + icon('shield', 'gold') + '<h2>' + T('Where we send your money', 'Où envoyer votre argent') + '</h2>' + (P.verified ? '<span class="pill g">' + icon('check') + esc(P.bank) + ' ' + T('Verified', 'vérifié') + '</span>' : P.method ? '<span class="pill y">' + T('Not verified', 'Non vérifié') + '</span>' : '') + '</div>'
      + H.f('po-m', T('Method', 'Méthode'), '<select id="po-m">' + H.opts([['interac', T('Interac e-Transfer', 'Virement Interac')], ['paypal', 'PayPal']], m) + '</select>') + H.f('po-t', T('Email that receives the money', 'Courriel qui reçoit l’argent'), '<input id="po-t" type="email" autocomplete="email" value="' + esc(P.target) + '">') + H.f('po-t2', T('Type it again', 'Confirmez-le'), '<input id="po-t2" type="email" autocomplete="off" value="">', T('A payout sent to a mistyped address may not be recoverable.', 'Un versement envoyé à une mauvaise adresse peut être perdu.'))
      + '<button class="btn p">' + T('Save Payout Method', 'Enregistrer') + '</button>' + (live ? '<a class="btn" href="https://organizer.plugservices.ca/">' + T('Set up direct bank deposit', 'Configurer le dépôt bancaire direct') + '</a>' : '') + '<p class="mut sm">' + T('We never ask for card numbers or banking passwords.', 'Nous ne demandons jamais de numéro de carte ni de mot de passe bancaire.') + '</p></form></div>';
  };
  H.forms.payout = function (f) {
    var a = H.$('#po-t').value.trim(), b = H.$('#po-t2').value.trim();
    var ok = H.err('po-t', H.isEmail(a) ? '' : T('Enter a valid email.', 'Entrez un courriel valide.')) & H.err('po-t2', a.toLowerCase() === b.toLowerCase() ? '' : T('The two emails do not match.', 'Les deux courriels ne correspondent pas.'));
    if (!ok) { H.$('[aria-invalid=true]', f).focus(); return; }
    H.lock(H.$('.btn.p', f), function () { return H.api.savePayout(H.$('#po-m').value, a); }).then(function () { H.$('#po-t2').value = ''; H.paint(); H.toast(T('Payout method saved', 'Mode de versement enregistré')); }).catch(H.quiet);
  };

  /* ---------- team ---------- */
  H.roleName = function (r) { return r === 'door' ? T('Door (scanner only)', 'Accueil (lecteur seul)') : T('Manager', 'Gestionnaire'); };
  H.teamList = function (role) {
    var l = S.data.team.filter(function (m) { return !role || m.role === role; });
    return l.length ? '<ul class="list">' + l.map(function (m) { return '<li>' + H.avatar(m.email) + '<div class="t"><b>' + esc(m.email) + '</b><span class="mut sm">' + H.roleName(m.role) + '</span></div><span class="pill ' + (m.status === 'active' ? 'g' : 'y') + '">' + (m.status === 'active' ? T('Active', 'Actif') : T('Invited', 'Invité')) + '</span><button class="btn danger" type="button" data-act="revoke" data-v="' + esc(m.id) + '" data-n="' + esc(m.email) + '">' + T('Remove', 'Retirer') + '</button></li>'; }).join('') + '</ul>' : H.empty('users', T('Nobody here yet', 'Personne pour l’instant'), T('Invite people instead of sharing your password.', 'Invitez des personnes plutôt que de partager votre mot de passe.'));
  };
  V.team = function () {
    var R = [['door', T('Scans tickets and sees the guest list. Never sees revenue, payouts or settings.', 'Lit les billets et voit la liste d’invités. Ne voit jamais les revenus, versements ou réglages.')], ['manager', T('Runs events, guests and promo. Cannot change where payouts go.', 'Gère événements, invités et promo. Ne peut pas changer la destination des versements.')]];
    return H.head(T('Team Members', 'Équipe'), T('Give each person only the access the job needs.', 'Donnez à chacun seulement l’accès nécessaire.'), '<button class="btn p" type="button" data-act="invite" data-role="manager">' + icon('plus') + T('Invite Member', 'Inviter') + '</button>') + '<div class="two"><section class="card"><div class="ct">' + icon('users', 'gold') + '<h2>' + T('People', 'Personnes') + '</h2></div>' + H.teamList() + '</section><section class="card stack"><h2>' + T('What each role can do', 'Ce que chaque rôle permet') + '</h2>' + R.map(function (r) { return '<div><h3>' + H.roleName(r[0]) + '</h3><p class="mut">' + r[1] + '</p></div>'; }).join('') + '</section></div>';
  };
  H.act.revoke = function (b) {
    H.modal({ title: T('Remove access?', 'Retirer l’accès ?'), body: '<p>' + T(esc(b.dataset.n) + ' will be signed out of your events and will not be able to scan tickets.', esc(b.dataset.n) + ' n’aura plus accès à vos événements et ne pourra plus lire de billets.') + '</p>', foot: '<button class="btn" type="button" data-act="close">' + T('Keep', 'Conserver') + '</button><button class="btn danger" type="button" data-act="revokeyes" data-v="' + esc(b.dataset.v) + '">' + T('Remove Access', 'Retirer l’accès') + '</button>' });
  };
  H.act.revokeyes = function (b) { H.lock(b, function () { return H.api.revoke(b.dataset.v); }).then(function () { H.act.close(b); H.render(); H.toast(T('Access removed', 'Accès retiré')); }).catch(H.quiet); };

  /* ---------- guest preview (sample data only; live links to the real guest portal) ---------- */
  V.guest = function () {
    var a = H.demo.guest();
    return H.head(T('Guest Portal', 'Portail invité'), T('Preview: this is what a ticket holder sees.', 'Aperçu : voici ce que voit un détenteur de billet.'), '<a class="btn" href="#overview">' + icon('left') + T('Back to Organizer Hub', 'Retour à l’espace organisateur') + '</a>')
      + (a.length ? '<div class="evs">' + a.map(function (x) { return H.ticketCard(x); }).join('') + '</div>' : '<div class="card">' + H.empty('ticket', T('No tickets yet', 'Aucun billet'), T('Bought tickets show up here.', 'Les billets achetés apparaissent ici.')) + '</div>');
  };
  H.ticketCard = function (a) {
    var e = H.event(a.eventId), t = e && e.tiers.filter(function (x) { return x.id === a.tierId; })[0];
    return '<div class="tk"><div><h3>' + esc(e ? H.title(e) : '') + '</h3><p class="mut sm">' + esc(e ? [H.date(e.date), H.time(e.time), e.venue].filter(Boolean).join(' • ') : '') + '</p></div>' + H.qr(H.ticketUrl(a.code)) + '<div><b>' + esc(a.name) + '</b><p class="mut sm">' + esc(t ? H.tierName(t) : a.tierLabel || '') + ' • ' + esc(a.code) + '</p></div>' + (a.checkedIn ? '<span class="pill g">' + icon('check') + T('Checked in', 'Entré') + '</span>' : '<span class="pill">' + T('Show this code at the door', 'Présentez ce code à l’accueil') + '</span>') + '</div>';
  };
})(window.Hub);
