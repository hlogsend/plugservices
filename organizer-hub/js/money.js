/* Money: what is owed per event, payout history, settlement statements, promoter pay.
   H.plan is the same allocation the current portal uses (portal-organizer.html, v201Plan): change both or neither. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon, S = H.S, V = H.views;
  var r2 = function (n) { return Math.round((n + Number.EPSILON) * 100) / 100; };
  var cur = function (n, c) { return H.money(n, undefined, c || S.data.currency); };
  H.gross = function (e) { return e.gross !== undefined ? e.gross : (e.tiers || []).reduce(function (n, t) { return n + t.sold * (t.price || 0); }, 0); };
  H.today = function () { return H.ymd(new Date()); };   /* the local date: a UTC date turns tonight's event "past" after 6 p.m. in Calgary */

  /* A series is paid from its first date, as the server does. */
  function day(e) { return e.first || e.date; }
  H.plan = function (D) {
    var today = H.today(), P = D.payout, rows = P.rows || [], fees = {}, by = {}, loose = 0;
    (P.fees || []).forEach(function (f) { fees[f.event_id] = (fees[f.event_id] || 0) + (+f.amount || 0); });
    if (P.rows) { rows.forEach(function (r) { var a = +r.amount || 0; if (r.event_id) { by[r.event_id] = (by[r.event_id] || 0) + a; } else { loose += a; } }); } else { loose = P.paid || 0; }
    var list = D.events.map(function (e) { var net = r2(H.gross(e) - (e.refunds || 0)), fee = r2(fees[e.id] || 0); return { ev: e, net: net, fee: fee, need: r2(net - fee), direct: by[e.id] || 0, past: !!day(e) && day(e) < today }; });
    var past = list.filter(function (x) { return x.past; }).sort(function (a, b) { return day(a.ev).localeCompare(day(b.ev)); });
    var next = list.filter(function (x) { return !x.past; }).sort(function (a, b) { return (day(a.ev) || '9').localeCompare(day(b.ev) || '9'); });
    past.forEach(function (x) { var take = Math.min(Math.max(0, x.need - x.direct), loose); loose -= take; x.covered = r2(x.direct + take); x.owed = r2(Math.max(0, x.need - x.covered)); x.status = x.net <= 0 ? 'none' : x.covered >= x.need - 0.005 ? 'paid' : x.covered > 0 ? 'part' : 'ready'; });
    next.forEach(function (x) { x.covered = r2(x.direct); x.owed = r2(Math.max(0, x.need - x.direct)); x.status = x.net <= 0 ? 'none' : x.covered >= x.need - 0.005 ? 'paid' : 'after'; });
    var sum = function (l, k) { return r2(l.reduce(function (n, x) { return n + x[k]; }, 0)); };
    var gross = r2(D.events.reduce(function (n, e) { return n + H.gross(e); }, 0)), refunds = r2(D.events.reduce(function (n, e) { return n + (e.refunds || 0); }, 0));
    return { rows: next.concat(past.slice().reverse()), ready: sum(past, 'owed'), later: r2(Math.max(0, sum(next, 'owed') - loose)), gross: P.gross !== undefined ? P.gross : gross, refunds: P.refunds !== undefined ? P.refunds : refunds, fee: sum(list, 'fee'), paid: P.paid || 0, due: P.gross !== undefined ? P.next : r2(gross - refunds - sum(list, 'fee') - (P.paid || 0)) };
  };
  function status(k) {
    var m = { paid: ['g', T('Paid', 'Versé')], part: ['y', T('Part paid', 'Versé en partie')], ready: ['y', T('Ready to pay', 'Prêt à verser')], after: ['', T('After the event', 'Après l’événement')], none: ['', T('No sales', 'Aucune vente')] }[k];
    return '<span class="pill ' + m[0] + '">' + m[1] + '</span>';
  }
  function method(m) { return /etransfer|interac/i.test(m || '') ? T('Interac e-Transfer', 'Virement Interac') : /paypal/i.test(m || '') ? 'PayPal' : /eft|bank|stripe/i.test(m || '') ? T('Bank transfer', 'Virement bancaire') : m || ''; }
  H.th = function (l) { return '<thead><tr>' + l.map(function (c) { c = [].concat(c); return '<th scope="col"' + (c[1] ? ' class="num"' : '') + '>' + c[0] + '</th>'; }).join('') + '</tr></thead>'; };
  H.td = function (label, html, num) { return '<td' + (num ? ' class="num"' : '') + ' data-l="' + esc(label) + '">' + html + '</td>'; };
  function sumRow(label, v, c) { return '<div class="' + (c || '') + '"><dt>' + label + '</dt><dd>' + v + '</dd></div>'; }

  V.payouts = function () {
    if (S.data.role) { return H.views.overview(); }
    var D = S.data, P = D.payout, X = H.plan(D), live = S.mode === 'live', m = /paypal/i.test(P.method) ? 'paypal' : 'interac', self = !D.role && !D.adminView, hasFee = X.fee > 0;
    var lead = Math.abs(X.due) <= 0.004 ? T('You are all paid up', 'Tout vous a été versé') : X.due < 0 ? T('Paid to you in advance', 'Versé d’avance') : T('PlugServices owes you', 'PlugServices vous doit');
    var short = { month: 'short', day: 'numeric', year: 'numeric' };
    return H.head(T('Payouts & Bank Setup', 'Versements et banque'), T('What you earned, what has been paid, and what is still coming.', 'Ce que vous avez gagné, ce qui a été versé et ce qui reste à venir.'))
      + '<div class="two"><section class="card owed"><p class="mut">' + lead + '</p><p class="huge">' + (Math.abs(X.due) <= 0.004 ? cur(0) : cur(Math.abs(X.due))) + '</p><dl class="stats flat"><div><dt>' + T('Ready to pay now', 'Prêt à verser') + '</dt><dd class="em">' + cur(X.ready) + '</dd></div><div><dt>' + T('After your upcoming events', 'Après vos prochains événements') + '</dt><dd>' + cur(X.later) + '</dd></div></dl>'
      + H.note(T('Payouts go out within 5 business days after your event ends. On a new organizer’s first event, up to 10% may be held for 30 days to cover refunds and disputes.', 'Les versements partent dans les 5 jours ouvrables suivant la fin de votre événement. Au premier événement d’un nouvel organisateur, jusqu’à 10 % peuvent être retenus 30 jours pour couvrir remboursements et litiges.'), '', 'clock') + '</section>'
      + '<section class="card"><h2>' + T('How that adds up', 'Le calcul') + '</h2><dl class="sum">' + sumRow(T('Ticket sales', 'Ventes de billets'), cur(X.gross)) + sumRow(T('Refunds', 'Remboursements'), '− ' + cur(X.refunds)) + sumRow(T('Your earnings', 'Vos revenus'), cur(r2(X.gross - X.refunds)), 'tot') + (hasFee ? sumRow(T('Card fee deducted', 'Frais de carte déduits'), '− ' + cur(X.fee)) : '') + sumRow(T('Already paid to you', 'Déjà versé'), '− ' + cur(X.paid)) + sumRow(T('Still owed', 'Reste à verser'), cur(X.due), 'tot') + '</dl>'
      + '<p class="mut sm">' + T('Buyers pay a service fee on top of your ticket price (card processing plus a 4% PlugServices fee). You receive 100% of your ticket price.', 'L’acheteur paie des frais de service en plus du prix du billet (traitement de carte et 4 % PlugServices). Vous recevez 100 % de votre prix.') + (hasFee ? ' ' + T('The card fee applies only to tickets sold before buyers paid a service fee. The card processor kept it, not PlugServices.', 'Les frais de carte ne visent que les billets vendus avant que l’acheteur paie des frais de service. Le processeur les a gardés, pas PlugServices.') : '') + '</p></section></div>'
      + '<section class="card gap"><div class="ct">' + icon('calendar', 'gold') + '<h2>' + T('By event', 'Par événement') + '</h2></div>' + (X.rows.length ? '<div class="tw rtw"><table class="rt">' + H.th([T('Event', 'Événement'), [T('Earnings', 'Revenus'), 1]].concat(hasFee ? [[T('Card fee', 'Frais de carte'), 1]] : [], [[T('Paid', 'Versé'), 1], [T('Still owed', 'Reste'), 1], T('Status', 'État'), '<span class="sr">' + T('Statement', 'Relevé') + '</span>'])) + '<tbody>'
        + X.rows.map(function (x) { var t = H.title(x.ev); return '<tr>' + H.td(T('Event', 'Événement'), '<b>' + esc(t) + '</b><br><span class="mut sm">' + esc(H.date(x.ev.date, short)) + '</span>') + H.td(T('Earnings', 'Revenus'), cur(x.net), 1) + (hasFee ? H.td(T('Card fee', 'Frais de carte'), x.fee ? '− ' + cur(x.fee) : '—', 1) : '') + H.td(T('Paid', 'Versé'), cur(x.covered), 1) + H.td(T('Still owed', 'Reste'), cur(x.owed), 1) + H.td(T('Status', 'État'), status(x.status)) + '<td class="num"><button class="btn" type="button" data-act="statement" data-id="' + esc(x.ev.id) + '" aria-label="' + esc(T('Statement for ', 'Relevé de ') + t) + '">' + icon('download') + T('Statement', 'Relevé') + '</button></td></tr>'; }).join('')
        + '</tbody></table></div><p class="mut sm" style="margin-top:12px">' + T('Older payouts recorded without an event are matched to your oldest events first.', 'Les anciens versements sans événement sont attribués d’abord à vos plus anciens événements.') + '</p>' : H.empty('calendar', T('No events yet', 'Aucun événement'), T('Your earnings appear here after your first sale.', 'Vos revenus apparaîtront ici après votre première vente.'))) + '</section>'
      + '<div class="two gap"><section class="card"><div class="ct">' + icon('card', 'gold') + '<h2>' + T('Payout history', 'Historique des versements') + '</h2>' + (P.history.length ? '<button class="link" type="button" data-act="paycsv">' + T('Export CSV', 'Exporter en CSV') + '</button>' : '') + '</div>' + (P.history.length ? '<div class="tw rtw"><table class="rt">' + H.th(['Date', T('Event', 'Événement'), T('Method', 'Mode'), T('Reference', 'Référence'), [T('Amount', 'Montant'), 1]]) + '<tbody>' + P.history.map(function (h) { return '<tr>' + H.td('Date', esc(H.date(h.date, short))) + H.td(T('Event', 'Événement'), esc(h.event || '—')) + H.td(T('Method', 'Mode'), esc(method(h.method) || '—')) + H.td(T('Reference', 'Référence'), esc(h.ref || '—')) + H.td(T('Amount', 'Montant'), '<b>' + cur(h.amount) + '</b>', 1) + '</tr>'; }).join('') + '</tbody></table></div>' : H.empty('card', T('No payouts yet', 'Aucun versement'), T('Your first one appears here after your event.', 'Le premier apparaîtra ici après votre événement.'))) + '</section>'
      + (self ? '<form class="card stack" data-form="payout" novalidate><div class="ct" style="margin:0">' + icon('shield', 'gold') + '<h2>' + T('Where we send your money', 'Où envoyer votre argent') + '</h2>' + (P.verified ? '<span class="pill g">' + icon('check') + esc(P.bank) + ' ' + T('Verified', 'vérifié') + '</span>' : '') + '</div>'
        + (P.method ? '<p>' + T('Now paid by ', 'Mode actuel : ') + '<b>' + esc(method(P.method)) + '</b>' + (P.target ? ' ' + T('to', 'à') + ' <b class="wrapany">' + esc(P.target) + '</b>' : '') + '.</p>' : H.note(T('Add a payout method so we can pay you.', 'Ajoutez un mode de versement pour être payé.'), 'y'))
        + H.f('po-m', T('Method', 'Mode de versement'), '<select id="po-m">' + H.opts([['interac', T('Interac e-Transfer', 'Virement Interac')], ['paypal', 'PayPal']], m) + '</select>') + H.f('po-t', T('Email that receives the money', 'Courriel qui reçoit l’argent'), '<input id="po-t" type="email" autocomplete="email" value="' + esc(P.target) + '">') + H.f('po-t2', T('Type it again', 'Confirmez-le'), '<input id="po-t2" type="email" autocomplete="off" value="">', T('A payout sent to a mistyped address may not be recoverable. We email you whenever this changes.', 'Un versement envoyé à une mauvaise adresse peut être perdu. Nous vous écrivons à chaque changement.'))
        + '<button class="btn p">' + T('Save Payout Method', 'Enregistrer') + '</button>' + (P.stripe ? H.stripeCard(P.stripe) : '') + '<p class="mut sm">' + T('Need a bank transfer or a cheque? Write to ', 'Besoin d’un virement bancaire ou d’un chèque ? Écrivez à ') + '<a href="mailto:hello@plugservices.ca">hello@plugservices.ca</a>. ' + T('Never type a bank or card number into this site.', 'N’inscrivez jamais de numéro de compte ou de carte sur ce site.') + '</p></form>'
        : '<section class="card">' + H.note(T('Only the account owner can change where the money goes.', 'Seul le titulaire du compte peut changer la destination de l’argent.'), '', 'shield') + '</section>') + '</div>';
  };
  H.forms.payout = function (f) {
    var a = H.$('#po-t').value.trim(), b = H.$('#po-t2').value.trim();
    var ok = H.err('po-t', H.isEmail(a) ? '' : T('Enter a valid email.', 'Entrez un courriel valide.')) & H.err('po-t2', a.toLowerCase() === b.toLowerCase() ? '' : T('The two emails do not match.', 'Les deux courriels ne correspondent pas.'));
    if (!ok) { H.$('[aria-invalid=true]', f).focus(); return; }
    H.lock(H.$('.btn.p', f), function () { return H.api.savePayout(H.$('#po-m').value, a); }).then(function () { H.$('#po-t2').value = ''; document.activeElement.blur(); H.paint(); H.toast(T('Payout method saved', 'Mode de versement enregistré')); }).catch(H.quiet);
  };
  /* Bank deposits through Stripe stay hidden until PlugServices switches them on (the server answers enabled:false until then). */
  H.stripeCard = function (s) {
    var l = { not_started: T('Not connected', 'Non connecté'), incomplete: T('Not finished', 'Non terminé'), pending: T('Stripe is checking', 'Vérification par Stripe'), ready: T('Connected', 'Connecté'), restricted: T('Stripe needs something', 'Stripe a besoin d’une information') }[s.status] || s.status;
    var go = /not_started|incomplete|restricted/.test(s.status);
    return '<div class="sub-card stack"><div class="row sp"><b>' + T('Get paid straight to your bank', 'Recevez l’argent dans votre compte') + '</b><span class="pill ' + (s.status === 'ready' ? 'g' : 'y') + '">' + esc(l) + '</span></div>' + (s.mode === 'test' ? H.note(T('TEST MODE: no real money.', 'MODE TEST : aucun argent réel.'), 'y') : '') + '<p class="mut sm">' + T('You type your bank number on Stripe’s page, never here. Interac continues until this is connected.', 'Vous inscrivez votre numéro de compte sur la page de Stripe, jamais ici. Interac continue d’ici là.') + '</p>'
      + (s.status === 'not_started' ? H.f('st-c', T('Country of your bank', 'Pays de votre banque'), '<select id="st-c">' + H.opts([['CA', 'Canada'], ['US', T('United States', 'États-Unis')]], 'CA') + '</select>') : '') + (go ? '<button class="btn" type="button" data-act="stripego">' + icon('ext') + T('Continue on Stripe', 'Continuer sur Stripe') + '</button>' : '') + '</div>';
  };
  H.act.stripego = function (b) {
    var c = H.$('#st-c');
    H.lock(b, function () { return H.api.req('/portal/stripe-connect/start', { country: c ? c.value : 'CA' }); }).then(function (r) { if (!/^https:\/\/connect\.stripe\.com\//.test(r.url || '')) { H.toast(T('Stripe did not answer. Try again later.', 'Stripe ne répond pas. Réessayez plus tard.'), true); return; } location.href = r.url; }).catch(H.quiet);
  };

  /* ---------- CSV: one writer, so every export is Excel-safe ---------- */
  H.csvText = function (rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c === null || c === undefined ? '' : c); if (/^[=+\-@\t\r]/.test(c) && !/^-?\d+(\.\d+)?$/.test(c)) { c = "'" + c; } return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'); };
  H.saveCsv = function (name, rows) { var t = H.csvText(rows); H.save(name + '-' + H.today() + '.csv', new Blob(['\ufeff' + t], { type: 'text/csv;charset=utf-8' }), t); };
  H.act.paycsv = function () { H.saveCsv('plugservices-payouts', [['Date', T('Event', 'Événement'), T('Method', 'Mode'), T('Reference', 'Référence'), T('Amount', 'Montant')]].concat(S.data.payout.history.map(function (h) { return [h.date, h.event, method(h.method), h.ref, h.amount.toFixed(2)]; }))); };

  /* ---------- statement ---------- */
  var KIND = { settled: ['FULLY SETTLED', 'ENTIÈREMENT RÉGLÉ'], part: ['PARTIALLY PAID', 'VERSÉ EN PARTIE'], pending: ['COMPLETED - PAYMENT PENDING', 'TERMINÉ - VERSEMENT À VENIR'], preliminary: ['UPCOMING - PRELIMINARY', 'À VENIR - PROVISOIRE'], no_sales: ['NO SALES', 'AUCUNE VENTE'], review: ['UNDER FINANCIAL REVIEW', 'EN VÉRIFICATION FINANCIÈRE'] };
  /* One list of lines feeds the screen, the printout and the PDF, so they can never disagree. */
  H.statementModel = function (st, money) {
    var d = st.data, c = d.currency || S.data.currency, m = function (n) { return H.money(n, undefined, c); }, s = d.sales, L = [], pay = d.settlement || {};
    var t = money && (money.totals || []).filter(function (x) { return x.currency === c; })[0]; if (t && Math.abs(t.ticket_sales - s.gross) >= 0.01) { t = null; }   /* figures that do not agree are left out, never shown side by side */
    var minus = function (n) { return '− ' + m(n); };
    if (t) { L.push([T('Guests paid', 'Payé par les invités') + ' (' + H.num(t.orders) + ' ' + T('orders', 'commandes') + ')', m(t.guests_paid)]); if (t.service_fee) { L.push([T('Service fee, paid by guests on top of your prices', 'Frais de service, payés par les invités en plus de vos prix'), minus(t.service_fee)]); } if (t.tax) { L.push([T('Sales tax', 'Taxe de vente'), minus(t.tax)]); } }
    L.push([T('Ticket sales at your prices', 'Ventes à vos prix') + ' (' + H.num(s.tickets) + ' ' + T('tickets', 'billets') + ')', m(s.gross), 1]);
    if (s.refunds) { L.push([T('Refunds', 'Remboursements'), minus(s.refunds)], [T('Your earnings', 'Vos revenus'), m(s.net), 1]); }
    if (pay.card_fee > 0) { L.push([T('Card fee deducted', 'Frais de carte déduits'), minus(pay.card_fee)]); }
    var listed = 0; (d.payments || []).forEach(function (p) { listed += +p.amount; L.push([T('Paid to you', 'Versé') + ' ' + H.date(p.date, { month: 'short', day: 'numeric', year: 'numeric' }) + ([method(p.method), p.ref].filter(Boolean).length ? ', ' + [method(p.method), p.ref].filter(Boolean).join(' ') : ''), minus(+p.amount)]); });
    if ((pay.paid || 0) - listed > 0.004) { L.push([T('Paid to you, earlier payouts', 'Versé, versements antérieurs'), minus(r2(pay.paid - listed))]); }
    L.push([T('Balance owed to you', 'Solde à vous verser'), m(pay.owed || 0), 2]);
    var by = {}; (money && money.orders || []).forEach(function (o) { by[o.no] = o; });
    return { no: st.no, title: d.event.title, name: (d.organizer || {}).name || S.data.ws.name, date: H.date(d.event.date), currency: c, issued: st.issued_at, status: (KIND[d.status] || [d.status, d.status])[S.lang === 'fr' ? 1 : 0], hash: String(st.hash || '').slice(0, 12), old: st.supersedes || '', lines: L, partial: d.reconciles === false,
      orders: (d.orders || []).map(function (o) { var g = t && by[o.no]; return [String(o.no), o.date, H.num(o.tickets), g ? m(g.guest_paid) : '—', g ? m(g.service_fee) : '—', m(r2(o.total - (o.refunded || 0)))]; }) };
  };
  var OH = function () { return [T('Order', 'Commande'), 'Date', T('Tickets', 'Billets'), T('Guest paid', 'Payé'), T('Service fee', 'Frais'), T('Your share', 'Votre part')]; };
  function sheet(x) {
    return '<div class="sheet"><div class="row sp wrap"><div><b class="wm notranslate" translate="no"><span>Plug</span>Services</b><br><span class="mut sm">Plug Trading Services Inc.</span></div><div class="num"><b>' + esc(x.no) + '</b><br><span class="mut sm">' + esc(x.status) + '</span></div></div><div><h3>' + esc(x.title) + '</h3><p class="mut sm">' + esc(x.name) + ' • ' + esc(x.date) + ' • ' + esc(x.currency) + '</p></div>'
      + '<dl class="sum">' + x.lines.map(function (l) { return sumRow(esc(l[0]), esc(l[1]), l[2] ? 'tot' : ''); }).join('') + '</dl>' + (x.partial ? H.note(T('PlugServices is still checking these figures.', 'PlugServices vérifie encore ces chiffres.'), 'y') : '') + '<p class="sm mut">' + T('Paid within 5 business days after your event ends.', 'Versé dans les 5 jours ouvrables suivant la fin de votre événement.') + '</p>'
      + (x.orders.length ? '<details><summary>' + T('Order by order', 'Commande par commande') + ' (' + x.orders.length + ')</summary><div class="tw"><table>' + H.th(OH().map(function (h, i) { return [h, i > 1]; })) + '<tbody>' + x.orders.map(function (o) { return '<tr>' + o.map(function (c, i) { return '<td' + (i > 1 ? ' class="num"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details>' : '')
      + '<p class="mut xs">' + foot(x).map(esc).join('<br>') + '</p></div>';
  }
  function foot(x) { return [T('Organizer settlement statement - not a tax invoice', 'Relevé de règlement de l’organisateur - pas une facture fiscale'), x.no + (x.issued ? ' • ' + T('issued', 'émis le') + ' ' + x.issued : '') + (x.hash ? ' • ' + x.hash : '') + (x.old ? ' • ' + T('replaces', 'remplace') + ' ' + x.old : ''), T('Confidential: prepared for the organizer named above.', 'Confidentiel : préparé pour l’organisateur nommé ci-dessus.')]; }
  H.act.statement = function (b) {
    var ev = H.event(b.dataset.id);
    /* The server numbers and keeps every statement, so one is made only when asked for, never on page load. */
    H.lock(b, function () {
      return Promise.all([H.api.req('/portal/statement', { event_id: ev.id }), H.api.req('/portal/event-money?event_id=' + encodeURIComponent(ev.id)).catch(function () { return null; }), H.api.req('/portal/statements?event_id=' + encodeURIComponent(ev.id)).catch(function () { return null; })]);
    }).then(function (r) {
      var x = H.statementModel(r[0].statement, r[1]), older = ((r[2] || {}).statements || []).filter(function (s) { return s.no !== x.no; });
      var d = H.modal({ title: T('Event statement', 'Relevé de l’événement'), size: 'lg', body: '<div class="stack">' + sheet(x) + (older.length ? '<p class="mut sm">' + T('Earlier versions kept on file: ', 'Versions antérieures au dossier : ') + older.map(function (s) { return esc(s.no); }).join(', ') + '</p>' : '') + '</div>', foot: '<button class="btn" type="button" data-act="stprint">' + icon('ext') + T('Print', 'Imprimer') + '</button><button class="btn p" type="button" data-act="stpdf">' + icon('download') + T('Download PDF', 'Télécharger le PDF') + '</button>' });
      d.st = x;
    }).catch(H.quiet);
  };
  H.act.stprint = function (b) {
    var x = b.closest('dialog').st, w = window.open('', '_blank');   /* opened inside the click, or the pop-up blocker stops it */
    if (!w) { H.toast(T('Your browser blocked the print page. Allow pop-ups, or use Download PDF.', 'Votre navigateur a bloqué la page d’impression. Autorisez les fenêtres, ou téléchargez le PDF.'), true); return; }
    w.opener = null;
    w.document.write('<!DOCTYPE html><html lang="' + S.lang + '"><head><meta charset="utf-8"><title>' + esc(x.no) + '</title><style>body{font:14px/1.5 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1a1230;margin:32px;max-width:760px}h3{font-size:20px;margin:20px 0 2px}p{margin:8px 0}.row{display:flex;justify-content:space-between}.wm{font-size:20px;color:#4c2a86}.wm span{color:#c93f1c}.mut{color:#5c5470}.sm{font-size:12.5px}.xs{font-size:11px;margin-top:24px}.num{text-align:right}dl{margin:18px 0}dl div{display:flex;justify-content:space-between;gap:20px;padding:7px 0;border-bottom:1px solid #ece5f2}dd{margin:0;white-space:nowrap}.tot{font-weight:700}table{width:100%;border-collapse:collapse;font-size:12px}td,th{padding:5px 4px;border-bottom:1px solid #ece5f2;text-align:left}td.num,th.num{text-align:right}summary{font-weight:700;list-style:none}</style></head><body>' + sheet(x).replace('<details>', '<details open>') + '</body></html>');
    w.document.close(); setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 350);
  };
  H.act.stpdf = function (b) {
    var x = b.closest('dialog').st;
    H.lock(b, function () {
      return H.script(H.site + '/assets/vendor/jspdf-4.2.1.umd.min.js', 'jspdf').then(function () { if (!window.jspdf) { throw new Error(T('The PDF tool did not load. Use Print, then choose “Save as PDF”.', 'L’outil PDF n’a pas chargé. Utilisez Imprimer, puis « Enregistrer en PDF ».')); } var doc = H.statementPdf(x); H.save(x.no + '-' + H.slug(x.title).slice(0, 50) + '.pdf', doc.output('blob'), x.lines.map(function (l) { return l[0] + '\t' + l[1]; }).join('\n')); },
        function () { throw new Error(T('The PDF tool did not load. Use Print, then choose “Save as PDF”.', 'L’outil PDF n’a pas chargé. Utilisez Imprimer, puis « Enregistrer en PDF ».')); });
    }).catch(H.quiet);
  };
  /* The built-in PDF fonts know Western European letters only; anything else is swapped for its nearest match. */
  function ansi(s) { return String(s).replace(/[\u2212\u2010\u2011]/g, '-').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[^\u0000-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac]/g, function (c) { var d = c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return /^[\u0000-\u00ff]+$/.test(d) ? d : '?'; }); }
  H.statementPdf = function (x) {
    var d = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter' }), M = 54, W = 612 - M * 2, y = 60;
    var put = function (t, px, o) { o = o || {}; d.setFont('helvetica', o.b ? 'bold' : 'normal'); d.setFontSize(o.s || 10.5); d.setTextColor(o.c || '#1a1230'); d.text(ansi(t), px, y, { align: o.r ? 'right' : 'left', maxWidth: o.w }); };
    var room = function (h) { if (y + h > 730) { d.addPage(); y = 60; } };
    put('Plug', M, { b: 1, s: 19, c: '#c93f1c' }); put('Services', M + d.getTextWidth('Plug') + .5, { b: 1, s: 19, c: '#4c2a86' }); put(x.no, M + W, { b: 1, s: 12, r: 1 }); y += 15; put('Plug Trading Services Inc.', M, { s: 9, c: '#5c5470' }); put(x.status, M + W, { s: 9, r: 1, c: '#5c5470' }); y += 38;
    d.setFont('helvetica', 'bold'); d.setFontSize(16); d.splitTextToSize(ansi(x.title), W).forEach(function (l) { put(l, M, { b: 1, s: 16 }); y += 19; }); put(x.name + ' • ' + x.date + ' • ' + x.currency, M, { s: 10, c: '#5c5470' }); y += 28;
    x.lines.forEach(function (l) {
      var o = { b: l[2] }; d.setFont('helvetica', l[2] ? 'bold' : 'normal'); d.setFontSize(10.5); var w = d.splitTextToSize(ansi(l[0]), W - 130); room(w.length * 13 + 12);
      put(l[1], M + W, { b: l[2], r: 1 }); w.forEach(function (t, i) { if (i) { y += 13; } put(t, M, o); }); y += 8; d.setDrawColor('#ece5f2'); d.line(M, y, M + W, y); y += 15;
    });
    put(T('Paid within 5 business days after your event ends.', 'Versé dans les 5 jours ouvrables suivant la fin de votre événement.'), M, { s: 9, c: '#5c5470' }); y += 30;
    if (x.orders.length) {
      var X = [0, 70, 190, 290, 390, W], head = function () { OH().forEach(function (h, i) { put(h, M + X[i], { b: 1, s: 8.5, r: i > 1 }); }); y += 14; }; room(50); head();
      x.orders.forEach(function (o) { if (y > 725) { d.addPage(); y = 60; head(); } o.forEach(function (c, i) { put(c, M + X[i], { s: 8.5, r: i > 1 }); }); y += 13; });
    }
    var n = d.getNumberOfPages(); for (var p = 1; p <= n; p++) { d.setPage(p); y = 752; foot(x).forEach(function (l) { put(l, M, { s: 7.5, c: '#5c5470' }); y += 9.5; }); y = 752; put(p + ' / ' + n, M + W, { s: 7.5, r: 1, c: '#5c5470' }); }
    return d;
  };

  /* ---------- promoters and what they are owed (the organizer pays them; this is the record) ---------- */
  H.promoters = function () {
    var D = S.data, L = D.promoters, c = D.commission, on, off; if (!L) { if (S.mode === 'demo' && !D.promAsk) { D.promAsk = 1; H.api.promoters().then(H.render); } return ''; } on = L.filter(function (p) { return !p.retired; }); off = L.filter(function (p) { return p.retired; });
    var deal = function (p) { return [p.rate_pct ? H.decimal(p.rate_pct, p.rate_pct % 1 ? 1 : 0) + H.pc() : '', p.rate_flat ? cur(p.rate_flat) + T('/ticket', '/billet') : ''].filter(Boolean).join(' + ') || T('Not set', 'Non défini'); }, tot = function (k) { return on.reduce(function (n, p) { return n + (+p[k] || 0); }, 0); };
    var btn = function (a, p, ic, t) { return '<button class="btn" type="button" data-act="' + a + '" data-id="' + esc(p.id) + '" aria-label="' + esc(t + ' — ' + p.name) + '">' + (ic ? icon(ic) : '') + t + '</button>'; };
    return '<section class="card gap" id="promoters"><div class="ct">' + icon('users', 'gold') + '<h2>' + T('Promoters', 'Promoteurs') + '</h2><div class="row">' + (on.length && c ? '<button class="link" type="button" data-act="promcsv">' + T('Export CSV', 'Exporter en CSV') + '</button>' : '') + '<button class="btn" type="button" data-act="promnew">' + icon('plus') + T('Add Promoter', 'Ajouter') + '</button></div></div>'
      + (on.length ? '<div class="tw rtw"><table class="rt">' + H.th([T('Promoter', 'Promoteur')].concat(c ? [T('Their deal', 'Entente')] : [], [[T('Clicks', 'Clics'), 1], [T('Tickets', 'Billets'), 1], [T('Sales', 'Ventes'), 1]], c ? [[T('Earned', 'Gagné'), 1], [T('Paid', 'Payé'), 1], [T('Still owed', 'Reste'), 1]] : [], ['<span class="sr">' + T('Actions', 'Actions') + '</span>'])) + '<tbody>'
        + on.map(function (p) { var e = H.event((p.events || [])[0]); return '<tr>' + H.td(T('Promoter', 'Promoteur'), '<b>' + esc(p.name) + '</b><br><span class="mut sm">' + esc(p.code) + '</span>') + (c ? H.td(T('Their deal', 'Entente'), esc(deal(p))) : '') + H.td(T('Clicks', 'Clics'), H.num(p.clicks), 1) + H.td(T('Tickets', 'Billets'), H.num(p.tickets), 1) + H.td(T('Sales', 'Ventes'), cur(p.revenue), 1) + (c ? H.td(T('Earned', 'Gagné'), cur(p.earned), 1) + H.td(T('Paid', 'Payé'), cur(p.paid), 1) + H.td(T('Still owed', 'Reste'), p.owed < 0 ? '<span class="mut">' + cur(-p.owed) + ' ' + T('ahead', 'd’avance') + '</span>' : '<b>' + cur(p.owed) + '</b>', 1) : '') + '<td class="num"><div class="row wrap end">' + (e ? '<button class="btn" type="button" data-act="cplink" data-v="' + esc(H.utm(e, 'promoter', p.name, p.code)) + '" aria-label="' + esc(T('Copy link', 'Copier le lien') + ' — ' + p.name) + '">' + icon('copy') + T('Link', 'Lien') + '</button>' : '') + (c ? btn('prompay', p, '', T('Record Payment', 'Noter un paiement')) + btn('promdeal', p, '', T('Commission', 'Entente')) : '') + btn('promoff', p, '', T('Stop', 'Désactiver')).replace('class="btn"', 'class="btn danger"') + '</div></td></tr>'; }).join('')
        + (c && on.length > 1 ? '<tr class="b">' + H.td('', 'Total') + '<td class="hs"></td><td class="hs"></td>' + H.td(T('Tickets', 'Billets'), H.num(tot('tickets')), 1) + H.td(T('Sales', 'Ventes'), cur(tot('revenue')), 1) + H.td(T('Earned', 'Gagné'), cur(tot('earned')), 1) + H.td(T('Paid', 'Payé'), cur(tot('paid')), 1) + H.td(T('Still owed', 'Reste'), cur(tot('owed')), 1) + '<td class="hs"></td></tr>' : '') + '</tbody></table></div>' : H.empty('users', T('No promoters yet', 'Aucun promoteur'), T('Give each promoter their own link and see exactly what they sold.', 'Donnez un lien à chaque promoteur et voyez exactement ce qu’il a vendu.')))
      + (c ? '<p class="mut sm" style="margin-top:12px">' + T('You pay your promoters yourself. PlugServices only keeps this record; refunded tickets are already taken out.', 'Vous payez vos promoteurs vous-même. PlugServices garde seulement ce registre ; les billets remboursés sont déjà déduits.') + '</p>' : '')
      + (off.length ? '<details style="margin-top:12px"><summary>' + T('Stopped promoters', 'Promoteurs désactivés') + ' (' + off.length + ')</summary><ul class="list">' + off.map(function (p) { return '<li><div class="t"><b>' + esc(p.name) + '</b><span class="mut sm">' + H.num(p.tickets) + ' ' + T('tickets', 'billets') + '</span></div>' + btn('promon', p, 'undo', T('Restore', 'Réactiver')) + '</li>'; }).join('') + '</ul></details>' : '') + '</section>';
  };
  var prom = function (id) { return S.data.promoters.filter(function (p) { return String(p.id) === String(id); })[0]; };
  function amt(v, max) { var n = H.price(v); return n >= 0 && n <= max ? n : NaN; }
  /* The change is already saved when this runs, so a list that will not reload is never shown as a failure: that would invite a second payment. */
  function fresh(msg) { var d = H.top(); if (d) { d.close(); } H.toast(msg); return H.api.promoters().then(H.render, function () { H.render(); H.toast(T('Saved, but the list could not refresh. Reload the page before changing it again.', 'Enregistré, mais la liste n’a pas pu s’actualiser. Rechargez la page avant une autre modification.'), true); }); }
  function dealFields(p) { return '<div class="g2">' + H.f('pr-p', T('Share of sales (%)', 'Part des ventes (%)'), '<input id="pr-p" inputmode="decimal" value="' + esc(p.rate_pct || '') + '" placeholder="10">') + H.f('pr-f', T('Amount per ticket ($)', 'Montant par billet ($)'), '<input id="pr-f" inputmode="decimal" value="' + esc(p.rate_flat || '') + '" placeholder="2.00">') + '</div>'; }
  /* The server saves a badly typed rate as 0 without a word, so it is checked here first. */
  function dealRead() { var a = H.$('#pr-p').value.trim() || '0', b = H.$('#pr-f').value.trim() || '0', p = amt(a, 100), f = amt(b, 1000); return H.err('pr-p', isNaN(p) ? T('Enter 0 to 100.', 'Entrez de 0 à 100.') : '') & H.err('pr-f', isNaN(f) ? T('Enter 0 to 1,000.', 'Entrez de 0 à 1\u00a0000.') : '') ? { pct: p, flat: f } : null; }
  function dlg(title, form, id, body, go) { return H.modal({ title: title, body: '<form class="stack" id="pform" data-form="' + form + '" data-id="' + esc(id) + '" novalidate>' + body + '</form>', foot: '<button class="btn" type="button" data-act="close">' + T('Cancel', 'Annuler') + '</button><button class="btn p" form="pform">' + go + '</button>' }); }
  H.dlgForm = dlg;
  H.act.promnew = function () {
    var ev = H.liveEvents(); if (!ev.length) { H.toast(T('You need an event on sale first.', 'Il faut d’abord un événement en vente.'), true); return; }
    dlg(T('Add a promoter', 'Ajouter un promoteur'), 'promnew', '', H.f('pr-n', T('Promoter’s name', 'Nom du promoteur'), '<input id="pr-n" maxlength="60" autocomplete="off" autofocus>') + '<fieldset class="stack"><legend class="l">' + T('Events they promote', 'Événements à promouvoir') + '</legend>' + ev.map(function (e, i) { return '<label class="ck"><input type="checkbox" name="pev" value="' + esc(e.id) + '"' + (i ? '' : ' checked') + '><span>' + esc(H.title(e)) + '</span></label>'; }).join('') + '<span class="err" id="pr-ev" role="alert"></span></fieldset>' + (S.data.commission ? dealFields({}) : '') + H.f('pr-c', T('Code (optional)', 'Code (facultatif)'), '<input id="pr-c" maxlength="16" autocapitalize="characters" autocomplete="off" placeholder="DJKOFI">', T('4 to 16 letters or digits. Leave empty and we make one.', '4 à 16 lettres ou chiffres. Laissez vide et nous en créons un.')), T('Create Link', 'Créer le lien'));
  };
  H.forms.promnew = function (f) {
    var n = H.$('#pr-n').value.trim(), c = H.$('#pr-c').value.trim(), ev = H.$$('[name=pev]:checked', f).map(function (i) { return +i.value; }), D = S.data.commission ? dealRead() : {};
    var ok = H.err('pr-n', n.length > 1 ? '' : T('Enter at least 2 letters.', 'Entrez au moins 2 lettres.')) & H.err('pr-c', !c || /^[A-Za-z0-9]{4,16}$/.test(c) ? '' : T('Use 4 to 16 letters or digits.', 'Utilisez 4 à 16 lettres ou chiffres.')); H.$('#pr-ev').textContent = ev.length ? '' : T('Pick at least one event.', 'Choisissez au moins un événement.');
    if (!ok || !ev.length || !D) { return; }
    var body = { name: n, events: ev }; if (c) { body.code = c; } if (S.data.commission) { body.pct = D.pct; body.flat = D.flat; }
    H.lock(H.$('.df .p', f.closest('dialog')), function () { return H.api.req('/portal/promoter-create', body).then(function () { return fresh(T('Promoter added. Copy their link and send it.', 'Promoteur ajouté. Copiez son lien et envoyez-le.')); }); }).catch(H.quiet);
  };
  H.act.promdeal = function (b) { var p = prom(b.dataset.id); dlg(T('Deal with ', 'Entente avec ') + p.name, 'promdeal', p.id, '<p class="mut">' + T('Applies to everything this promoter has sold, past and future.', 'S’applique à toutes ses ventes, passées et futures.') + '</p>' + dealFields(p), T('Save Deal', 'Enregistrer')); };
  H.forms.promdeal = function (f) { var D = dealRead(); if (!D) { return; } H.lock(H.$('.df .p', f.closest('dialog')), function () { return H.api.req('/portal/promoter-terms', { id: f.dataset.id, pct: D.pct, flat: D.flat }).then(function () { return fresh(T('Deal saved', 'Entente enregistrée')); }); }).catch(H.quiet); };
  H.act.prompay = function (b) {
    var p = prom(b.dataset.id), h = p.payments || [];
    dlg(T('Record a payment to ', 'Noter un paiement à ') + p.name, 'prompay', p.id, '<p class="mut">' + T('Pay them your usual way, then record it here. No money moves from this screen.', 'Payez à votre façon, puis notez-le ici. Aucun argent n’est envoyé depuis cet écran.') + '</p><div class="g2">' + H.f('pp-a', T('Amount paid ($)', 'Montant payé ($)'), '<input id="pp-a" inputmode="decimal" autofocus value="' + (p.owed > 0 ? (+p.owed).toFixed(2) : '') + '">') + H.f('pp-n', T('Note (optional)', 'Note (facultatif)'), '<input id="pp-n" maxlength="120" placeholder="' + T('Interac, Dec 28', 'Interac, 28 déc.') + '">') + '</div>'
      + (h.length ? '<div><h3>' + T('Already recorded', 'Déjà noté') + '</h3><ul class="list">' + h.map(function (x) { return '<li><div class="t"><b>' + cur(x.amount) + '</b><span class="mut sm">' + esc([H.date(x.date, { month: 'short', day: 'numeric', year: 'numeric' }), x.note].filter(Boolean).join(' • ')) + '</span></div><button class="btn danger" type="button" data-act="promunpay" data-id="' + esc(p.id) + '" data-pay="' + esc(x.id) + '">' + T('Remove', 'Retirer') + '</button></li>'; }).join('') + '</ul></div>' : ''), T('Record Payment', 'Noter le paiement'));
  };
  H.forms.prompay = function (f) { var a = amt(H.$('#pp-a').value, 100000); if (!H.err('pp-a', a > 0 ? '' : T('Enter an amount such as 45 or 45.50.', 'Entrez un montant comme 45 ou 45,50.'))) { H.$('#pp-a').focus(); return; } H.lock(H.$('.df .p', f.closest('dialog')), function () { return H.api.req('/portal/promoter-paid', { id: f.dataset.id, amount: a.toFixed(2), note: H.$('#pp-n').value.trim() }).then(function () { return fresh(T('Payment recorded', 'Paiement noté')); }); }).catch(function (e) { if (e && e.network) { var d = f.closest('dialog'); if (d) { d.close(); } H.api.promoters().then(H.render, H.quiet); H.toast(T('We lost the connection and cannot tell if it was saved. Check “Already recorded” before you add it again.', 'Connexion perdue : impossible de savoir si le paiement est noté. Vérifiez « Déjà noté » avant de l’ajouter de nouveau.'), true); } }); };
  /* Second press confirms, so a money record is never dropped by one stray tap. */
  H.sure = function (b, go) { if (b.dataset.sure) { if (H.armed(b)) { go(); } return; } var w = b.innerHTML; b.dataset.sure = Date.now(); b.textContent = T('Press again to confirm', 'Appuyez encore pour confirmer'); setTimeout(function () { if (b.isConnected && !b.disabled) { delete b.dataset.sure; b.innerHTML = w; } }, 4000); };
  H.act.promunpay = function (b) { H.sure(b, function () { H.lock(b, function () { return H.api.req('/portal/promoter-unpay', { id: b.dataset.id, pay: b.dataset.pay }).then(function () { return fresh(T('Payment removed', 'Paiement retiré')); }); }).catch(H.quiet); }); };
  function toggle(b, m) { H.lock(b, function () { return H.api.req('/portal/promoter-retire', { id: b.dataset.id }).then(function () { var p = prom(b.dataset.id); if (p && S.mode === 'live') { p.retired = !p.retired; } return fresh(m); }); }).catch(H.quiet); }
  H.act.promoff = function (b) { H.sure(b, function () { toggle(b, T('Link stopped. Past sales are kept.', 'Lien désactivé. Les ventes passées sont conservées.')); }); };
  H.act.promon = function (b) { toggle(b, T('Promoter restored', 'Promoteur réactivé')); };
  H.act.promcsv = function () {
    var L = S.data.promoters.filter(function (p) { return !p.retired; }), n = function (v) { return (+v || 0).toFixed(2); }, r = [[T('Promoter', 'Promoteur'), 'Code', T('Their deal', 'Entente'), T('Tickets', 'Billets'), T('Sales', 'Ventes'), T('Earned', 'Gagné'), T('Paid', 'Payé'), T('Still owed', 'Reste')]];
    L.forEach(function (p) { r.push([p.name, p.code, (p.rate_pct || 0) + '% + ' + n(p.rate_flat), p.tickets, n(p.revenue), n(p.earned), n(p.paid), n(p.owed)]); }); r.push([], [T('Promoter', 'Promoteur'), 'Date', T('Paid', 'Payé'), 'Note']); L.forEach(function (p) { (p.payments || []).forEach(function (x) { r.push([p.name, x.date, n(x.amount), x.note]); }); }); H.saveCsv('promoters', r);
  };
})(window.Hub);
