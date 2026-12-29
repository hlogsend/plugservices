/* Dialogs, menus, toasts, fields, and the one click/submit/input dispatcher. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon;
  H.act = {};      /* data-act="name"  -> click   */
  H.forms = {};    /* data-form="name" -> submit  */
  H.inputs = {};   /* data-in="name"   -> input/change */
  H.$ = function (s, r) { return (r || document).querySelector(s); };
  H.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- toasts: kept inside the top dialog, or a modal would hide them from screen readers ---------- */
  var box = document.getElementById('toasts');
  function home() { var d = H.$$('dialog[open]').pop(); var p = d || document.body; if (box.parentNode !== p) { p.appendChild(box); } }
  H.toast = function (msg, bad) {
    home();
    var t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : '');
    t.innerHTML = icon(bad ? 'alert' : 'circlecheck') + '<span>' + esc(msg) + '</span>';
    box.appendChild(t); while (box.children.length > 3) { box.firstChild.remove(); }
    setTimeout(function () { t.remove(); }, bad ? 8000 : 4800);
  };
  /* The server speaks English and sometimes technical English. People see these words instead. */
  function where(e) {
    var W = { title: T('name', 'nom'), date: 'date', time: T('start time', 'heure de début'), end_time: T('end time', 'heure de fin'), venue: T('venue', 'lieu'), city: T('city', 'ville'), address: T('address', 'adresse'), description: 'description', online_url: T('online link', 'lien en ligne'), tiers: T('tickets', 'billets'), price: T('price', 'prix'), qty: T('capacity', 'capacité'), email: T('email', 'courriel'), subject: T('subject', 'objet'), body: 'message', amount: T('amount', 'montant'), name: T('name', 'nom'), code: 'code' };
    var l = Object.keys(e.fields || {}).map(function (k) { return W[k]; }).filter(Boolean); return l.length ? ' (' + l.join(', ') + ')' : '';
  }
  function plain(e) {
    var M = { wrong: T('That password is incorrect.', 'Ce mot de passe est incorrect.'), weak: T('Use at least 8 characters.', 'Utilisez au moins 8 caractères.'), same: T('That is already your email.', 'C’est déjà votre courriel.'), taken: T('That one is already in use. Choose another.', 'Déjà utilisé. Choisissez autre chose.'), bad_code: T('That code cannot be used. Try another.', 'Ce code ne convient pas. Essayez-en un autre.'), too_many: T('Too many tries for now. Wait a little and try again.', 'Trop d’essais pour l’instant. Attendez un peu et réessayez.'), limit: T('You have reached this week’s limit for this event.', 'Vous avez atteint la limite de la semaine pour cet événement.'), too_soon: T('You can send one of these every 7 days.', 'Un seul envoi par 7 jours est permis.'), nobody: T('Nobody can receive this message yet.', 'Personne ne peut encore recevoir ce message.'), tier_has_sales: T('A ticket type with sales cannot be renamed or removed. Lower its quantity instead.', 'Un type de billet déjà vendu ne peut être ni renommé ni retiré. Réduisez plutôt la quantité.'), bad_ticket_price: T('One of the prices is not valid.', 'Un des prix n’est pas valide.'), bad_sale_dates: T('The sale dates are not valid.', 'Les dates de vente ne sont pas valides.'), approval_paid: T('Approval works on free events only.', 'L’approbation ne fonctionne que pour les événements gratuits.'), has_sales: T('This event has sales, so it cannot be deleted here.', 'Cet événement a des ventes et ne peut pas être supprimé ici.'), notfound: T('We could not find that ticket.', 'Billet introuvable.'), other_scan: T('Another door let this guest in, so nothing was undone here. Press Undo again only if you are sure.', 'Une autre porte a fait entrer cet invité ; rien n’a été annulé ici. Appuyez de nouveau sur Annuler seulement si vous en êtes sûr.'), more_inside: T('More people came in on this ticket at another door, so nothing was undone.', 'D’autres personnes sont entrées avec ce billet à une autre porte ; rien n’a été annulé.'), busy: T('Another door is checking this ticket. Try again.', 'Une autre porte vérifie ce billet. Réessayez.'), pending_approval: T('This guest is not approved yet. Do not admit.', 'Cet invité n’est pas encore approuvé. Ne pas laisser entrer.'), team_role: T('Your role does not allow this. Ask the organizer.', 'Votre rôle ne le permet pas. Demandez à l’organisateur.'), not_team: T('You no longer have access to this account.', 'Vous n’avez plus accès à ce compte.'), owner_only: T('Only the account owner can do this.', 'Seul le titulaire du compte peut faire cela.'), no_products: T('This event has no paid tickets to discount.', 'Cet événement n’a pas de billets payants à réduire.') };
    return M[e.code] || (e.status === 403 ? T('You do not have access to do that.', 'Vous n’avez pas accès à cette action.') : e.status === 429 ? M.too_many : e.fields || e.status === 422 || e.status === 400 ? T('Something in the form is not right', 'Un élément du formulaire ne convient pas') + where(e) + T('. Check it and try again.', '. Vérifiez et réessayez.') : T('PlugServices did not answer properly. Try again in a minute, or write to hello@plugservices.ca.', 'PlugServices n’a pas répondu correctement. Réessayez dans une minute ou écrivez à hello@plugservices.ca.'));
  }
  H.why = function (e) { var m = e && e.message; return !m || m === 'network' ? T('No connection to PlugServices. Check your internet and try again.', 'Aucune connexion à PlugServices. Vérifiez votre connexion et réessayez.') : e.status === 401 ? T('Your session has ended. Sign in again.', 'Votre session est terminée. Reconnectez-vous.') : e.status ? plain(e) : m; };
  H.fail = function (e) { if (e && e.stale) { return; } H.toast(H.why(e), true); if (e && e.status === 401 && H.S.mode === 'live' && H.S.status === 'ready' && H.showSignin) { H.showSignin(H.why(e)); } };

  /* ---------- dialogs: native <dialog>, so focus stays in and Esc works ---------- */
  H.modal = function (o) {
    var d = document.createElement('dialog'), from = document.activeElement, key = H.lastAct;   /* a button that was locked while loading is no longer focused: remember it by name */
    d.className = o.size || ''; d.setAttribute('aria-labelledby', 'dlg-' + (H.modal.n = (H.modal.n || 0) + 1));
    d.innerHTML = '<div class="dh"><h2 id="dlg-' + H.modal.n + '" tabindex="-1">' + esc(o.title) + '</h2><button class="ib" type="button" data-act="close" aria-label="' + T('Close', 'Fermer') + '">' + icon('x') + '</button></div>'
      + (o.raw || '<div class="db">' + (o.body || '') + '</div>' + (o.foot ? '<div class="df">' + o.foot + '</div>' : ''));
    d.hub = o;
    d.addEventListener('close', function () { if (box.parentNode === d) { document.body.appendChild(box); } d.remove(); if (o.onClose) { o.onClose(); } if (H.top()) { return; } var b = from && from !== document.body && from.isConnected ? from : key && H.$(key) || H.$('#main'); if (b) { b.focus({ preventScroll: true }); } });
    d.addEventListener('mousedown', function (e) { if (e.target === d && !o.sticky) { d.close(); } });
    document.body.appendChild(d); d.showModal();
    var f = H.$('[autofocus]', d) || H.$('h2', d); f.focus();
    return d;
  };
  H.top = function () { return H.$$('dialog[open]').pop() || null; };
  H.act.close = function (b) { var d = b.closest('dialog'); if (d) { d.close(); } };

  /* ---------- menus ---------- */
  var menu = null;
  function shut(focus) { if (!menu) { return; } var b = menu.btn; menu.el.remove(); menu = null; b.setAttribute('aria-expanded', 'false'); if (focus && b.isConnected) { b.focus(); } }
  H.menu = function (btn, html, label) {
    if (menu && menu.btn === btn) { shut(); return; } shut();
    var m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'group'); m.setAttribute('aria-label', label); m.innerHTML = html; document.body.appendChild(m);
    var r = btn.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(r.right - w > 8 && r.left + w > innerWidth - 8 ? r.right - w : r.left, innerWidth - w - 8)) + 'px';
    m.style.top = (r.bottom + h + 8 > innerHeight && r.top - h - 6 > 0 ? r.top - h - 6 : r.bottom + 6) + 'px';
    btn.setAttribute('aria-expanded', 'true'); menu = { el: m, btn: btn };
    var f = H.$('button,a', m); if (f) { f.focus(); }
  };
  document.addEventListener('keydown', function (e) {
    if (!menu) { return; }
    if (e.key === 'Escape') { e.preventDefault(); shut(true); return; }
    if (e.key === 'Tab') { shut(true); return; }   /* a menu left open would cover the page behind it */
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { var l = H.$$('button,a', menu.el), i = l.indexOf(document.activeElement); e.preventDefault(); if (l.length) { l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); } }
  });

  /* ---------- dispatcher ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (menu && !menu.el.contains(e.target) && !(b && b === menu.btn)) { shut(); }
    if (!b || b.disabled || !H.act[b.dataset.act]) { return; }
    if (b.tagName === 'BUTTON' || b.getAttribute('href') === '#') { e.preventDefault(); }
    var inMenu = menu && menu.el.contains(b);
    if (inMenu) { shut(true); }
    H.lastAct = b.closest('#main') ? ['act', 'v', 'id', 'i', 'k'].filter(function (k) { return b.dataset[k] !== undefined; }).map(function (k) { return '[data-' + k + '="' + CSS.escape(b.dataset[k]) + '"]'; }).join('') : '';
    H.act[b.dataset.act](b, e);
  });
  document.addEventListener('submit', function (e) { var f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); H.forms[f.dataset.form](f, e); var bad = H.$('[aria-invalid=true]', f); if (bad && document.activeElement !== bad) { bad.focus(); } } });
  ['input', 'change'].forEach(function (t) { document.addEventListener(t, function (e) { var f = e.target.closest('[data-in]'); if (f && H.inputs[f.dataset.in]) { H.inputs[f.dataset.in](f, e); } }); });

  /* Runs a promise with the button locked, so a double tap can never send twice. */
  H.lock = function (btn, p) {
    var w = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.classList.add('busy'); }
    return p().then(function (r) { if (btn) { btn.disabled = false; btn.classList.remove('busy'); btn.innerHTML = w; } return r; },
      function (e) { if (btn) { btn.disabled = false; btn.classList.remove('busy'); btn.innerHTML = w; } H.fail(e); throw e; });
  };
  H.quiet = function () {};
  H.copy = function (text, input) {
    var ok = function () { H.toast(T('Copied', 'Copié')); }, manual = function () { if (input) { input.focus(); input.select(); } H.toast(T('Press Ctrl/⌘ + C to copy the selected text.', 'Appuyez sur Ctrl/⌘ + C pour copier le texte sélectionné.')); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, manual); } else { manual(); }
  };
  H.act.copy = function (b) { var i = H.$('input,textarea', b.closest('.copy')); H.copy(i.value, i); };
  /* Downloads are blocked inside a preview frame, so offer the text to copy there instead. */
  H.save = function (name, blob, text) {
    if (H.framed) {
      H.modal({ title: name, size: 'md', body: '<div class="stack"><p class="mut">' + T('Downloads are blocked in this preview. Copy the content below; on plugservices.ca this saves a file.', 'Les téléchargements sont bloqués dans cet aperçu. Copiez le contenu ci-dessous ; sur plugservices.ca, un fichier est enregistré.') + '</p><div class="copy stack"><textarea rows="10" readonly aria-label="' + esc(name) + '">' + esc(text || '') + '</textarea><button class="btn p" type="button" data-act="copy">' + icon('copy') + T('Copy', 'Copier') + '</button></div></div>' });
      return;
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  };

  /* ---------- small templates ---------- */
  H.f = function (id, label, input, hint) { return '<div class="f"><label for="' + id + '">' + label + '</label>' + input + (hint ? '<small id="' + id + '-h">' + hint + '</small>' : '') + '<span class="err" id="' + id + '-e" hidden></span></div>'; };
  H.err = function (id, msg) {
    var i = document.getElementById(id), e = document.getElementById(id + '-e'); if (!i) { return !msg; }
    var hint = document.getElementById(id + '-h') ? id + '-h' : '', ids = [hint, msg ? id + '-e' : ''].filter(Boolean).join(' ');
    if (msg) { i.setAttribute('aria-invalid', 'true'); } else { i.removeAttribute('aria-invalid'); } if (ids) { i.setAttribute('aria-describedby', ids); } else { i.removeAttribute('aria-describedby'); }
    if (e) { e.hidden = !msg; e.textContent = msg || ''; } return !msg;
  };
  H.opts = function (list, cur) { return list.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); };
  H.seg = function (name, list, cur, label) { return '<div class="seg" role="group" aria-label="' + esc(label) + '">' + list.map(function (o) { return '<button type="button" data-act="' + name + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (o[0] === cur) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; };
  H.pic = function (src, c) { var u = H.url(src); return u ? '<img class="pic ' + (c || '') + '" src="' + u + '" alt="">' : '<span class="pic none ' + (c || '') + '">' + icon('calendar') + '</span>'; };
  H.empty = function (ic, title, text, btn) { return '<div class="empty">' + icon(ic) + '<b>' + title + '</b><span>' + text + '</span>' + (btn || '') + '</div>'; };
  H.note = function (html, c, ic) { return '<div class="note ' + (c || '') + '">' + icon(ic || 'alert') + '<div>' + html + '</div></div>'; };
  H.eventOpts = function (cur, list) { return H.opts((list || H.S.data.events).map(function (e) { return [e.id, H.title(e)]; }), cur); };
})(window.Hub);
