/* Sign-in, settings (public page, password, email), sign-out, entry links, and the PlugServices admin view. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon, S = H.S, req = function (p, b, o) { return H.api.req(p, b, o); };
  var ORG = 'https://plugservices.ca/organizer-';

  /* ---------- sign-in: the same background request the current portal makes; nobody is ever sent to WordPress ---------- */
  H.signin = function (why) {
    var hint = ''; try { hint = sessionStorage.getItem('plug_signin_email') || ''; } catch (e) {}
    var l = '<div class="lang" role="group" aria-label="Language / Langue"><button type="button" data-act="lang2" data-v="en" lang="en" aria-pressed="' + (S.lang === 'en') + '">EN</button><button type="button" data-act="lang2" data-v="fr" lang="fr" aria-pressed="' + (S.lang === 'fr') + '">FR</button></div>';
    return '<header class="top"><a class="brand" href="https://plugservices.ca/">' + H.logo + '<span class="ttl"><span class="notranslate" translate="no"><b>Plug</b><i>Services</i></span></span></a><span class="grow"></span>' + l + '</header><div class="hero2"><h1>' + T('Organizer Hub', 'Espace organisateur') + '</h1><p>' + T('Your sales, your guests, your money. Live, in one place.', 'Vos ventes, vos invités, votre argent. En direct, au même endroit.') + '</p></div><main class="signin" id="main"><form class="card stack" data-form="signin" novalidate><h2>' + T('Sign in', 'Connexion') + '</h2>' + (why ? H.note(why, 'y') : '')
      + H.f('si-e', T('Email', 'Courriel'), '<input id="si-e" type="email" autocomplete="username" value="' + esc(hint) + '">') + H.f('si-p', T('Password', 'Mot de passe'), '<div class="pw"><input id="si-p" type="password" autocomplete="current-password"><button class="link" type="button" data-act="eye" aria-pressed="false">' + T('Show', 'Afficher') + '</button></div>')
      + '<p class="err red" id="si-err" role="alert"></p><button class="btn p wide">' + T('Sign In', 'Se connecter') + '</button><div class="row sp wrap"><a href="' + ORG + 'forgot">' + T('Forgot password?', 'Mot de passe oublié ?') + '</a><a href="' + ORG + 'register">' + T('Create an account', 'Créer un compte') + '</a></div></form><p class="mut" style="text-align:center">' + T('Bought a ticket?', 'Vous avez acheté un billet ?') + ' <a href="https://guest.plugservices.ca/">' + T('Find my tickets', 'Trouver mes billets') + '</a></p></main>';
  };
  H.act.lang2 = function (b) { H.setLang(b.dataset.v, 1); H.showSignin(); var x = H.$('.lang [data-v=' + S.lang + ']'); if (x) { x.focus(); } };
  H.act.eye = function (b) { var i = H.$('input', b.parentNode), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? T('Hide', 'Masquer') : T('Show', 'Afficher'); b.setAttribute('aria-pressed', on); };
  H.forms.signin = function (f) {
    var e = H.$('#si-e').value.trim(), p = H.$('#si-p').value, er = H.$('#si-err'), say = function (t) { er.textContent = t; };
    if (!e || !p) { say(T('Enter your email and password.', 'Entrez votre courriel et votre mot de passe.')); H.$(e ? '#si-p' : '#si-e').focus(); return; } say('');
    try { sessionStorage.setItem('plug_signin_email', e); } catch (x) {}
    var fd = new FormData(); fd.append('log', e); fd.append('pwd', p); fd.append('testcookie', '1'); fd.append('rememberme', 'forever');
    H.lock(H.$('.btn.p', f), function () {
      return fetch('https://tickets.plugservices.ca/wp-login.php', { method: 'POST', body: fd, mode: 'no-cors', credentials: 'include' }).catch(H.quiet).then(function () { return req('/portal/me'); });
    }).then(function (me) {
      if (!me.logged_in) { say(T('That email and password do not match. Check them, or reset your password.', 'Courriel ou mot de passe incorrect. Vérifiez-les ou réinitialisez le mot de passe.')); H.$('#si-p').select(); return; }
      if (!me.organizer && !(me.team_of || []).length) { say(T('This is a ticket buyer’s account, not an organizer account. Create an organizer account to continue.', 'Ce compte est celui d’un acheteur, pas d’un organisateur. Créez un compte organisateur pour continuer.')); return; }
      H.start();
    }).catch(H.quiet);
  };
  H.forget = function () { try { ['porg', 'plug_org_seen'].forEach(function (k) { localStorage.removeItem(k); }); sessionStorage.removeItem('plug_act_as'); sessionStorage.removeItem('plughub.unsent'); } catch (e) {} H.disk.del('plughub.wizard'); };
  H.act.logout = function (b) {
    if (S.mode === 'demo') { H.toast(T('This is a preview, so there is nobody to sign out.', 'Ceci est un aperçu : personne à déconnecter.')); return; }
    /* Check-ins still on this phone belong to a real door: do not lose them silently. */
    if (H.live.pending() && !H.armed(b)) { if (b.dataset.sure) { return; } b.dataset.sure = Date.now(); H.toast(H.many(H.live.pending(), 'check-in not sent yet.', 'check-ins not sent yet.', 'entrée pas encore envoyée.', 'entrées pas encore envoyées.') + ' ' + T('Get back online first, or press Sign Out again to sign out anyway.', 'Rétablissez d’abord la connexion Internet, ou appuyez encore sur Se déconnecter pour quitter quand même.'), true); return; }
    H.lock(b, function () { return H.live.req('/portal/logout', {}); }).then(function () { H.forget(); location.replace(location.pathname); }).catch(H.quiet);
  };

  /* ---------- settings ---------- */
  H.views.settings = function () {
    var D = S.data, U = D.user, other = D.adminView, guest = D.ws.id !== 'self' && S.mode === 'live';
    if (D.profile === undefined) { D.profile = null; req('/portal/profile').then(function (r) { D.profile = r.organizers || []; }, function () { D.profile = false; }).then(function () { if (S.data === D && S.view === 'settings') { H.render(); } }); }
    var me = other ? H.note(T('You are viewing an organizer’s account. Go back to admin to change your own email or password.', 'Vous consultez le compte d’un organisateur. Revenez à l’admin pour changer votre propre courriel ou mot de passe.')) : '<p><b class="wrapany">' + esc(U.email) + '</b></p>' + (guest ? '<p class="mut sm">' + T('This is your own sign-in, not ', 'Il s’agit de votre propre connexion, pas de celle de ') + esc(D.ws.name) + T('’s.', '.') + '</p>' : '') + '<div class="row wrap"><button class="btn" type="button" data-act="chmail">' + icon('mail') + T('Change Email', 'Changer le courriel') + '</button><button class="btn" type="button" data-act="chpass">' + icon('shield') + T('Change Password', 'Changer le mot de passe') + '</button></div>';
    return H.head(T('Settings', 'Réglages'), T('Your public page and your account.', 'Votre page publique et votre compte.')) + '<div class="two"><section class="card" id="profile"><div class="ct">' + icon('eye', 'gold') + '<h2>' + T('Your public page', 'Votre page publique') + '</h2></div>' + profile(D.profile) + '</section><section class="card stack"><div class="ct" style="margin:0">' + icon('users', 'gold') + '<h2>' + T('Your account', 'Votre compte') + '</h2></div>' + me + '<hr class="hr"><button class="btn" type="button" data-act="logout" style="justify-self:start">' + icon('out') + T('Sign Out', 'Se déconnecter') + '</button></section></div>';
  };
  function profile(L) {
    if (L === null) { return H.loading(); } if (L === false) { return H.note(T('This did not load. Reload the page to try again.', 'Le chargement a échoué. Rechargez la page.'), 'r'); }
    if (!L.length) { return H.note(T('You do not have an organizer name on your account yet. Write to ', 'Votre compte n’a pas encore de nom d’organisateur. Écrivez à ') + '<a href="mailto:hello@plugservices.ca">hello@plugservices.ca</a> ' + T('and we will set it up.', 'et nous le créerons.')); }
    var p = L.filter(function (x) { return String(x.id) === String(S.ui.prof); })[0] || L[0], pic = function (u, c) { return '<span class="' + c + '">' + (H.url(u) ? '<img src="' + H.url(u) + '" alt="">' : icon('image')) + '</span>'; }, max = p.bio_max || 600;
    var up = function (k, t) { return '<div class="row wrap"><label class="btn" for="pf-' + k + '">' + (p[k] ? T('Replace ', 'Remplacer ') : T('Add ', 'Ajouter ')) + t + '</label><input class="sr" type="file" id="pf-' + k + '" accept="image/jpeg,image/png,image/webp,image/gif" data-in="pfimg" data-k="' + k + '">' + (p[k] ? '<button class="btn danger" type="button" data-act="pfdel" data-k="' + k + '">' + T('Remove', 'Retirer') + '</button>' : '') + '</div>'; };
    return '<form class="stack" data-form="profile" data-id="' + esc(p.id) + '" novalidate>' + (L.length > 1 ? H.f('pf-w', T('Which name?', 'Quel nom ?'), '<select id="pf-w" data-in="pfwho">' + H.opts(L.map(function (x) { return [x.id, H.live.text(x.name)]; }), p.id) + '</select>') : '')
      + '<div class="row sp wrap"><h3>' + esc(H.live.text(p.name)) + (p.verified ? ' <span class="pill g">' + icon('check') + T('Verified', 'Vérifié') + '</span>' : '') + '</h3>' + (/^https:/.test(p.page || '') ? '<a class="btn" href="' + esc(p.page) + '" target="_blank" rel="noopener">' + icon('ext') + T('See My Page', 'Voir ma page') + '</a>' : '') + '</div>' + pic(p.cover, 'pfc') + '<div class="row wrap">' + pic(p.logo, 'pfl') + '<div class="stack">' + up('logo', T('logo', 'le logo')) + up('cover', T('cover photo', 'la photo de couverture')) + '</div></div>'
      + H.f('pf-bio', T('About you', 'À propos'), '<textarea id="pf-bio" rows="5" maxlength="' + max + '">' + esc(p.bio || '') + '</textarea>', T('Up to ' + max + ' characters.', 'Jusqu’à ' + max + ' caractères.')) + '<div class="g2">' + [['website', T('Website', 'Site web')], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['whatsapp', T('WhatsApp channel or group link', 'Lien de chaîne ou groupe WhatsApp')]].map(function (k) { return H.f('pf-' + k[0], k[1], '<input id="pf-' + k[0] + '" value="' + esc(p[k[0]] || '') + '" autocomplete="off">'); }).join('') + '</div><button class="btn p" style="justify-self:start">' + T('Save Page', 'Enregistrer') + '</button></form>';
  }
  var prof = function (id) { return S.data.profile.filter(function (x) { return String(x.id) === String(id); })[0]; };
  function put(id, r, msg) { var i = S.data.profile.indexOf(prof(id)); S.data.profile[i] = Object.assign({}, S.data.profile[i], r.profile || {}); H.render(); H.toast(msg); }
  H.inputs.pfwho = function (el, e) { if (e.type === 'change') { S.ui.prof = el.value; el.blur(); H.render(); } };
  H.forms.profile = function (f) {
    var p = prof(f.dataset.id), b = { organizer: p.id }, n = 0; ['bio', 'website', 'instagram', 'facebook', 'whatsapp'].forEach(function (k) { var v = H.$('#pf-' + k).value.trim(); if (v !== (p[k] || '')) { b[k] = v; n++; } });
    if (!H.err('pf-whatsapp', b.whatsapp && !/(whatsapp\.com|wa\.me)\//.test(b.whatsapp) ? T('Paste a WhatsApp link, not a phone number.', 'Collez un lien WhatsApp, pas un numéro.') : '')) { return; } if (!n) { H.toast(T('Nothing to save.', 'Rien à enregistrer.')); return; }
    H.lock(H.$('.btn.p', f), function () { return req('/portal/profile', b); }).then(function (r) { put(p.id, r, T('Page saved', 'Page enregistrée')); }).catch(function (e) { Object.keys(e && e.fields || {}).forEach(function (k) { H.err('pf-' + k, T('Check this one.', 'Vérifiez ce champ.')); }); });
  };
  H.inputs.pfimg = function (el, e) {
    if (e.type !== 'change' || !el.files[0]) { return; } var f = el.files[0], p = prof(el.closest('form').dataset.id), mb = p.image_max_mb || 3; if (f.size > mb * 1048576) { H.toast(T('That picture is over ' + mb + ' MB.', 'Cette image dépasse ' + mb + ' Mo.'), true); return; }
    var fd = new FormData(); fd.append('organizer', p.id); fd.append(el.dataset.k, f, f.name); H.toast(T('Uploading…', 'Envoi…')); req('/portal/profile', fd, { ms: 120000 }).then(function (r) { put(p.id, r, T('Picture updated', 'Image mise à jour')); }).catch(H.fail);
  };
  H.act.pfdel = function (b) { H.sure(b, function () { var p = prof(b.closest('form').dataset.id), o = { organizer: p.id }; o['remove_' + b.dataset.k] = 1; H.lock(b, function () { return req('/portal/profile', o); }).then(function (r) { put(p.id, r, T('Picture removed', 'Image retirée')); }).catch(H.quiet); }); };
  var pwd = function (id, l, ac, h) { return H.f(id, l, '<input id="' + id + '" type="password" autocomplete="' + ac + '">', h); };
  H.act.chpass = function () { H.dlgForm(T('Change password', 'Changer le mot de passe'), 'chpass', '', pwd('cp-o', T('Current password', 'Mot de passe actuel'), 'current-password') + pwd('cp-n', T('New password', 'Nouveau mot de passe'), 'new-password', T('At least 8 characters.', 'Au moins 8 caractères.')) + '<p class="mut sm">' + T('You will sign in again with the new one.', 'Vous vous reconnecterez avec le nouveau.') + '</p>', T('Change Password', 'Changer')); };
  H.forms.chpass = function (f) {
    var o = H.$('#cp-o').value, n = H.$('#cp-n').value; if (!(H.err('cp-o', o ? '' : T('Enter your current password.', 'Entrez le mot de passe actuel.')) & H.err('cp-n', n.length >= 8 ? '' : T('Use at least 8 characters.', 'Utilisez au moins 8 caractères.')))) { return; }
    H.lock(H.$('.df .p', f.closest('dialog')), function () { return req('/portal/password', { current: o, new: n }); }).then(function () { f.closest('dialog').close(); if (S.mode === 'demo') { H.toast(T('Password changed', 'Mot de passe changé')); return; } H.forget(); H.showSignin(T('Password changed. Sign in with the new one.', 'Mot de passe changé. Connectez-vous avec le nouveau.')); }).catch(H.quiet);
  };
  H.act.chmail = function () { H.dlgForm(T('Change email', 'Changer le courriel'), 'chmail', '', H.f('ce-e', T('New email', 'Nouveau courriel'), '<input id="ce-e" type="email" autocomplete="off" autofocus>') + pwd('ce-p', T('Your password', 'Votre mot de passe'), 'current-password') + '<p class="mut sm">' + T('Sales notices, payout notices and password resets will go to the new address. We email both addresses.', 'Les avis de vente et de versement ainsi que les liens de réinitialisation du mot de passe iront à la nouvelle adresse. Nous écrirons aux deux adresses.') + '</p>', T('Change Email', 'Changer')); };
  H.forms.chmail = function (f) {
    var e = H.$('#ce-e').value.trim(), p = H.$('#ce-p').value; if (!(H.err('ce-e', H.isEmail(e) ? '' : T('Enter a valid email.', 'Entrez un courriel valide.')) & H.err('ce-p', p ? '' : T('Enter your password.', 'Entrez votre mot de passe.')))) { return; }
    H.lock(H.$('.df .p', f.closest('dialog')), function () { return req('/portal/change-email', { email: e, password: p }); }).then(function (r) { S.data.user.email = r.email || e; f.closest('dialog').close(); H.paint(); H.toast(T('Email changed', 'Courriel changé')); }).catch(H.quiet);
  };

  /* ---------- links people already have: tickets, door phones, invitations, admin emails ---------- */
  var OLD = { guests: 'door', sales: 'payouts', promote: 'promo', photos: 'galleries' };
  H.entry = (function () {
    var q = new URLSearchParams(location.search), o = {}, any = false; ['checkin', 'team', 'as', 'stripe', 'scan'].forEach(function (k) { if (q.get(k)) { o[k] = q.get(k).slice(0, 200); q.delete(k); any = true; } });
    if (S.mode === 'live' && q.get('login') && q.get('key')) { location.replace(ORG + 'reset' + location.search); }
    if (o.stripe) { S.stripeBack = true; } var h = OLD[location.hash.slice(1)];
    if (any || h) { var s = q.toString(); try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + (h ? '#' + h : location.hash)); } catch (e) {} } return o;
  })();
  H.oldHash = function (h) { return OLD[h] || h; };
  /* Before the data loads: accept an invitation, or restore whose account is open. */
  H.before = function () {
    var E = H.entry, tok = E.team; if (S.mode !== 'live') { return Promise.resolve(); }
    if (E.as && /^\d+$/.test(E.as)) { H.live.act(E.as); } else { try { H.live.act(sessionStorage.getItem('plug_act_as')); } catch (e) {} }
    if (!tok) { return Promise.resolve(); }
    return H.live.req('/portal/team-accept', { token: tok }).then(function (r) { delete E.team; var who = esc(H.live.text(r.owner_name)); if (r.check_email) { S.why = T('You joined ' + who + '’s team. Check your email to set a password, then sign in.', 'Vous avez rejoint l’équipe de ' + who + '. Consultez vos courriels pour créer un mot de passe, puis connectez-vous.'); return; } H.live.act(r.owner_id); S.hello = T('You joined ', 'Vous avez rejoint l’équipe de ') + H.live.text(r.owner_name) + T('’s team', ''); }, function (e) { if (e.network) { throw e; } delete E.team; S.why = T('This invitation has expired or was already used. Ask the organizer to invite you again.', 'Cette invitation a expiré ou a déjà servi. Demandez une nouvelle invitation.'); });
  };
  H.after = function () {
    var E = H.entry; if (S.hello) { H.toast(S.hello); S.hello = ''; } if (S.why) { H.toast(S.why, true); S.why = ''; }
    if (E.checkin) { var c = H.parseTicket(E.checkin); delete E.checkin; H.checkCode(c); }
    if (E.scan) { delete E.scan; H.act.scan(); }
    if (E.as && !/^\d+$/.test(E.as) && S.data.isAdmin) { S.ui.adq = E.as; delete E.as; location.hash = 'admin'; }
    if (E.stripe) { delete E.stripe; location.hash = 'payouts'; }
  };

  /* ---------- PlugServices staff ---------- */
  H.views.admin = function () {
    var D = S.data; if (!D.isAdmin) { return H.views.overview(); }
    if (D.orgs === undefined) { D.orgs = null; H.api.req('/portal/admin-organizers').then(function (r) { D.orgs = r.organizers || []; D.noacct = r.no_account || []; }, function () { D.orgs = false; }).then(function () { if (S.view === 'admin') { H.render(); } }); }
    var P = H.classic, link = function (h, ic, t, s) { return '<a class="act" href="' + P + h + '"><span class="ic">' + icon(ic) + '</span><span class="t"><b>' + t + '</b><span>' + s + '</span></span>' + icon('ext') + '</a>'; };
    return H.head(T('PlugServices admin', 'Admin PlugServices'), T('Open any organizer’s hub. Everything you change there is logged.', 'Ouvrez l’espace de n’importe quel organisateur. Chaque changement est journalisé.')) + '<div class="two"><section class="card"><div class="ct">' + icon('users', 'gold') + '<h2>' + T('Organizers', 'Organisateurs') + '</h2></div>' + (D.orgs === null ? H.loading() : D.orgs === false ? H.note(T('This did not load.', 'Le chargement a échoué.'), 'r') : '<div class="srch">' + icon('search') + '<label class="sr" for="ad-q">' + T('Search', 'Chercher') + '</label><input id="ad-q" type="search" data-in="adq" value="' + esc(S.ui.adq || '') + '" placeholder="' + T('Name, email or organizer', 'Nom, courriel ou organisateur') + '"></div><div id="ad-l">' + orgList() + '</div>') + '</section>'
      + '<section class="card stack"><h2>' + T('Money records', 'Registres financiers') + '</h2><p class="mut">' + T('Marking payouts, card fees, Books, month close and the scorecard stay in the classic portal, where they are already tested.', 'Les versements, frais de carte, livres, clôtures et tableau de bord restent dans le portail classique, où ils sont déjà éprouvés.') + '</p>' + link('#sales', 'card', T('Payouts and Books', 'Versements et livres'), T('Classic portal', 'Portail classique')) + link('#overview', 'trend', T('Platform scorecard', 'Tableau de bord'), T('Classic portal', 'Portail classique')) + '</section></div>';
  };
  function orgList() { var q = H.fold(S.ui.adq || ''), l = (S.data.orgs || []).filter(function (o) { return !q || H.fold([o.name, o.email, o.id].concat((o.orgs || []).map(function (x) { return x.name + ' ' + x.slug; })).join(' ')).indexOf(q) > -1; }); return '<p class="mut sm" role="status" style="margin:12px 0">' + H.num(l.length) + '</p><ul class="list">' + l.slice(0, 40).map(function (o) { var n = H.live.text((o.orgs || []).map(function (x) { return x.name; }).join(', ') || o.name); return '<li><div class="t"><b>' + esc(n) + '</b><span class="mut sm">' + esc(o.email) + ' • ' + H.num(o.events) + ' ' + T('events', 'événements') + '</span></div><button class="btn" type="button" data-act="ws" data-v="' + esc(o.id) + '" data-home="1" aria-label="' + esc(T('Open ', 'Ouvrir ') + n) + '">' + T('Open', 'Ouvrir') + '</button></li>'; }).join('') + '</ul>'; }
  H.inputs.adq = function (el, e) { if (e.type === 'input') { S.ui.adq = el.value; H.$('#ad-l').innerHTML = orgList(); } };
  H.act.adback = function () { H.api.switchWs('self').then(function () { S.eventId = null; S.ui = {}; location.hash = 'admin'; H.paint(); }).catch(H.fail); };
})(window.Hub);
