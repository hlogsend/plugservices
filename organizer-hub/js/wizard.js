/* Four-step event builder with a live phone preview and an EN/FR drafting helper. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon, S = H.S, KEY = 'plughub.wizard', w = null, dlg = null;
  var CAT = [['Concert', 'Concert'], ['Party', 'Soirée'], ['Festival', 'Festival'], ['Conference', 'Conférence'], ['Training', 'Formation'], ['Gala', 'Gala'], ['Comedy', 'Humour'], ['Gospel', 'Gospel'], ['Exhibition', 'Exposition'], ['Film', 'Film'], ['Brunch & Family', 'Brunch et famille'], ['National Day', 'Fête nationale'], ['Community Activities', 'Activités communautaires']];
  var CITY = ['Calgary', 'Edmonton', 'Ottawa', 'Toronto (incl. GTA)', 'Vancouver (incl. Surrey & Metro)', 'Montréal', 'Halifax', 'Winnipeg', 'Québec City', 'New York City', 'Atlanta', 'Houston', 'Denver', 'Las Vegas'];
  function blank() { return { step: 1, title: '', titleFr: '', category: 'Party', desc: '', descFr: '', drafted: '', format: 'person', date: '', time: '19:00', endTime: '', venue: '', address: '', city: CITY.filter(function (c) { return c.indexOf(S.data.ws.city) === 0 && S.data.ws.city; })[0] || 'Calgary', onlineUrl: '', poster: '', tiers: [{ name: T('General Admission', 'Admission générale'), nameFr: 'Admission générale', price: '', cap: '', free: false }], lang: S.lang, prev: S.lang }; }
  function keep() { if (w) { H.disk.set(KEY, w); } }
  H.wizardState = function () { return dlg && dlg.open ? w : null; };
  H.act.wizard = function () { H.openWizard(H.disk.get(KEY, null)); };
  H.openWizard = function (saved) {
    var fresh = blank(); w = saved && saved.tiers ? Object.assign(fresh, saved) : fresh;
    dlg = H.modal({ title: T('Create Event', 'Créer un événement'), size: 'lg', sticky: true, onClose: function () { if (w) { keep(); if (w.title) { H.toast(T('Draft saved on this device', 'Brouillon enregistré sur cet appareil')); } } dlg = null; H.render(); }, raw: '<div class="db"><ol class="steps" id="w-steps" style="margin:0 0 20px;padding:0;list-style:none"></ol><div class="wiz"><form id="wform" data-form="wizard" class="stack" novalidate></form><div class="prev"><div class="row sp"><h3>' + T('Live preview', 'Aperçu en direct') + '</h3><div id="w-pl"></div></div><div class="phone"><div class="scr" id="w-scr" tabindex="0" role="region" aria-label="' + T('Mobile preview', 'Aperçu mobile') + '"></div></div></div></div></div><div class="df" id="w-foot"></div>' });
    step();
  };
  function inp(k, type, extra) { return '<input id="w-' + k + '" type="' + (type || 'text') + '" data-in="wiz" data-k="' + k + '" value="' + esc(w[k]) + '" ' + (extra || '') + '>'; }
  function step() {
    var names = [T('Basics', 'Essentiel'), T('When & Where', 'Date et lieu'), T('Tickets', 'Billets'), T('Review', 'Vérification')], f = H.$('#wform', dlg), h = '', L = w.lang, k = L === 'fr' ? 'Fr' : '';
    H.$('#w-steps', dlg).innerHTML = names.map(function (n, i) { return '<li class="' + (i + 1 < w.step ? 'done' : '') + '"' + (i + 1 === w.step ? ' aria-current="step"' : '') + '>' + (i + 1 < w.step ? icon('check', 'em') : i + 1 + '.') + '<span>' + n + '</span></li>'; }).join('');
    if (w.step === 1) {
      h = '<div class="row wrap sp">' + H.seg('wlang', [['en', 'English'], ['fr', 'Français']], L, T('Language you are writing in', 'Langue de rédaction')) + '<button class="btn" type="button" data-act="wtr">' + icon('translate') + (L === 'fr' ? T('Draft From English', 'Rédiger depuis l’anglais') : T('Draft From French', 'Rédiger depuis le français')) + '</button></div>'
        + (w.drafted === L ? H.note(T('Draft translation. Read it before you publish; it speaks for your brand.', 'Traduction provisoire. Relisez-la avant de publier : elle parle pour votre marque.'), '', 'translate') : '')
        + H.f('w-title' + k, (L === 'fr' ? T('Event name (French)', 'Nom de l’événement (français)') : T('Event name (English)', 'Nom de l’événement (anglais)')), inp('title' + k, 'text', 'maxlength="90" lang="' + L + '"')) + H.f('w-category', T('Category', 'Catégorie'), '<select id="w-category" data-in="wiz" data-k="category">' + H.opts(CAT.map(function (c) { return [c[0], S.lang === 'fr' ? c[1] : c[0]]; }), w.category) + '</select>')
        + H.f('w-desc' + k, (L === 'fr' ? T('Description (French)', 'Description (français)') : T('Description (English)', 'Description (anglais)')), '<textarea id="w-desc' + k + '" data-in="wiz" data-k="desc' + k + '" rows="5" maxlength="2000" lang="' + L + '">' + esc(w['desc' + k]) + '</textarea>', T('Who is performing, what to wear, what is included.', 'Artistes, tenue, ce qui est compris.')) + H.f('w-poster', T('Poster (optional)', 'Affiche (facultatif)'), '<input id="w-poster" type="file" accept="image/*" data-in="wposter">', S.mode === 'live' ? T('For this preview only. You will attach the full-size poster on the last screen.', 'Pour cet aperçu seulement. Vous joindrez l’affiche en pleine taille au dernier écran.') : '');
    } else if (w.step === 2) {
      h = H.seg('wfmt', [['person', T('In Person', 'En personne')], ['online', T('Online', 'En ligne')]], w.format, 'Format') + H.f('w-date', T('Date', 'Date'), inp('date', 'date', 'min="' + H.ymd(new Date()) + '"')) + '<div class="g2">' + H.f('w-time', T('Starts', 'Début'), inp('time', 'time')) + H.f('w-endTime', T('Ends', 'Fin'), inp('endTime', 'time'), T('After midnight is fine.', 'Après minuit, c’est accepté.')) + '</div>'
        + (w.format === 'online' ? H.f('w-onlineUrl', T('Link guests use to join', 'Lien pour participer'), inp('onlineUrl', 'url', 'placeholder="https://"'), T('Sent to ticket holders only.', 'Envoyé aux détenteurs de billets seulement.')) : H.f('w-city', T('City', 'Ville'), '<select id="w-city" data-in="wiz" data-k="city">' + H.opts(CITY.map(function (c) { return [c, S.lang === 'fr' && { 'Toronto (incl. GTA)': 'Toronto (région du Grand Toronto comprise)', 'Vancouver (incl. Surrey & Metro)': 'Vancouver (Surrey et région métropolitaine comprises)', 'Québec City': 'Québec', 'New York City': 'New York' }[c] || c]; }), w.city) + '</select>') + H.f('w-venue', T('Venue', 'Lieu'), inp('venue')) + H.f('w-address', T('Street address', 'Adresse'), inp('address', 'text', 'autocomplete="off"')));
    } else if (w.step === 3) {
      h = '<p class="mut">' + T('Start with one or two tiers. You can add more once sales begin.', 'Commencez par un ou deux types. Vous pourrez en ajouter ensuite.') + '</p>' + w.tiers.map(function (t, i) { var q = function (kk, l, x) { return H.f('wt-' + kk + i, l, '<input id="wt-' + kk + i + '" data-in="wtier" data-i="' + i + '" data-k="' + kk + '" value="' + esc(t[kk]) + '" ' + x + '>'); }; return '<div class="tier">' + q('name', T('Ticket name', 'Nom du billet'), 'maxlength="50"') + q('price', T('Price ($)', 'Prix ($)'), 'inputmode="decimal"') + q('cap', T('Quantity', 'Quantité'), 'inputmode="numeric"') + '<button class="ib" type="button" data-act="wtdel" data-i="' + i + '" aria-label="' + T('Remove tier', 'Retirer') + '"' + (w.tiers.length < 2 ? ' disabled style="visibility:hidden"' : '') + '>' + icon('trash') + '</button></div>'; }).join('')
        + '<div class="row wrap"><button class="btn" type="button" data-act="wtadd"' + (w.tiers.length > 7 ? ' disabled' : '') + '>' + icon('plus') + T('Add Tier', 'Ajouter un type') + '</button></div><div id="w-sum"></div>';
    } else {
      var miss = w.titleFr && w.descFr && w.title && w.desc ? '' : H.note(T('Only one language is complete. The event will still publish, but some guests will read it in their second language.', 'Une seule langue est complète. L’événement sera publié, mais des invités le liront dans leur deuxième langue.') + ' <button class="link" type="button" data-act="wjump" data-v="1">' + T('Fix it', 'Corriger') + '</button>', '', 'translate');
      h = '<ul class="list">' + [[1, T('Event', 'Événement'), w.title || w.titleFr], [2, T('When', 'Date'), H.date(w.date) + ' • ' + H.time(w.time) + (w.endTime ? '–' + H.time(w.endTime) : '')], [2, T('Where', 'Lieu'), w.format === 'online' ? T('Online', 'En ligne') : [w.venue, w.address, w.city].filter(Boolean).join(', ')], [3, T('Tickets', 'Billets'), w.tiers.map(function (t) { return t.name + ' ' + (H.price(t.price || 0) ? H.money(H.price(t.price)) : T('Free', 'Gratuit')) + ' × ' + t.cap; }).join(' • ')]].map(function (r) { return '<li><div class="t"><span class="mut sm">' + r[1] + '</span><b>' + esc(r[2]) + '</b></div><button class="btn" type="button" data-act="wjump" data-v="' + r[0] + '">' + T('Edit', 'Modifier') + '</button></li>'; }).join('') + '</ul>' + miss
        + (S.mode === 'live' ? H.note(T('Last screen: attach your poster, pass the robot check and submit. Everything above is carried over.', 'Dernier écran : joignez l’affiche, passez la vérification anti-robot et envoyez. Tout ce qui précède est transféré.'), 'g', 'shield') : '');
    }
    f.innerHTML = h;
    H.$('#w-foot', dlg).innerHTML = (w.step > 1 ? '<button class="btn" type="button" data-act="wback" style="margin-inline-end:auto">' + icon('left') + T('Back', 'Retour') + '</button>' : '<button class="btn ghost" type="button" data-act="wclear" style="margin-inline-end:auto">' + T('Start Over', 'Recommencer') + '</button>') + '<button class="btn p" form="wform" id="w-next">' + (w.step < 4 ? T('Continue', 'Continuer') : S.mode === 'live' ? T('Continue to Publish', 'Passer à la publication') : T('Publish Event', 'Publier l’événement')) + '</button>';
    sum(); preview(); keep();
  }
  function sum() { var o = dlg && H.$('#w-sum', dlg), g = 0, c = 0; if (!o) { return; } w.tiers.forEach(function (t) { var p = H.price(t.price || 0), n = +t.cap || 0; g += (p || 0) * n; c += n; }); o.innerHTML = '<div class="note"><div>' + T('If every ticket sells: ', 'Si tout est vendu : ') + '<b>' + H.money(g, 0) + '</b> ' + T('from ', 'pour ') + H.many(c, 'ticket.', 'tickets.', 'billet.', 'billets.') + '</div></div>'; }
  function preview() {
    var l = w.prev, k = S.lang; H.$('#w-pl', dlg).innerHTML = H.seg('wprev', [['en', 'EN'], ['fr', 'FR']], l, T('Preview language', 'Langue de l’aperçu')); S.lang = l;
    var t = l === 'fr' ? w.titleFr || w.title : w.title || w.titleFr, ds = l === 'fr' ? w.descFr || w.desc : w.desc || w.descFr, u = H.url(w.poster);
    H.$('#w-scr', dlg).innerHTML = '<div class="cv">' + (u ? '<img src="' + u + '" alt="">' : icon('image')) + '</div><div class="bd" lang="' + l + '"><h3>' + esc(t || T('Your event name', 'Nom de votre événement')) + '</h3><div class="m">' + icon('calendar') + '<span>' + (w.date ? esc(H.date(w.date)) : T('Pick a date', 'Choisissez une date')) + (w.time ? ' • ' + H.time(w.time) : '') + '</span></div><div class="m">' + icon('pin') + '<span>' + esc(w.format === 'online' ? T('Online', 'En ligne') : [w.venue, w.city].filter(Boolean).join(', ')) + '</span></div>' + (ds ? '<p>' + esc(ds) + '</p>' : '') + w.tiers.filter(function (x) { return x.name; }).map(function (x) { var p = H.price(x.price); return '<div class="tl"><span>' + esc(H.tierName(x)) + '</span><b>' + (p ? H.money(p) : p === 0 ? T('Free', 'Gratuit') : '…') + '</b></div>'; }).join('') + '<span class="btn p">' + T('Get Tickets', 'Obtenir des billets') + '</span></div>';
    S.lang = k;
  }
  H.inputs.wiz = function (el) { w[el.dataset.k] = el.value; H.err('w-' + el.dataset.k, ''); if (/^(title|desc)/.test(el.dataset.k) && w.drafted === w.lang) { w.drafted = ''; } preview(); keep(); };
  H.inputs.wtier = function (el) { var t = w.tiers[el.dataset.i]; t[el.dataset.k] = el.value; if (el.dataset.k === 'name') { t.nameFr = ''; } H.err(el.id, ''); sum(); preview(); keep(); };
  H.inputs.wposter = function (el, e) { if (e.type === 'change' && el.files[0]) { H.small(el.files[0], 900).then(function (u) { w.poster = u; preview(); keep(); }).catch(H.fail); } };
  H.act.wlang = function (b) { w.lang = w.prev = b.dataset.v; step(); H.$('[data-act=wlang][data-v=' + w.lang + ']', dlg).focus(); if (S.data.autoTranslate && !(w.lang === 'fr' ? w.descFr : w.desc) && (w.lang === 'fr' ? w.title : w.titleFr)) { H.act.wtr(H.$('[data-act=wtr]', dlg)); } };
  H.act.wprev = function (b) { w.prev = b.dataset.v; preview(); H.$('[data-act=wprev][data-v=' + w.prev + ']', dlg).focus(); };
  H.act.wfmt = function (b) { w.format = b.dataset.v; step(); H.$('[data-act=wfmt][data-v=' + w.format + ']', dlg).focus(); };
  H.act.wtadd = function () { w.tiers.push({ name: '', price: '', cap: '' }); step(); H.$('#wt-name' + (w.tiers.length - 1)).focus(); };
  H.act.wtdel = function (b) { w.tiers.splice(b.dataset.i, 1); step(); var i = H.$('#wt-name' + Math.max(0, b.dataset.i - 1), dlg) || H.$('[data-act=wtadd]', dlg); i.focus(); };
  H.act.wback = function () { w.step--; step(); top(); };
  H.act.wjump = function (b) { w.step = +b.dataset.v; step(); top(); };
  H.act.wclear = function (b) { H.sure(b, function () { H.disk.del(KEY); w = blank(); step(); top(); }); };
  function top() { var x = H.$('.db', dlg); x.scrollTop = 0; var f = H.$('#wform input,#wform select,#wform button', dlg); if (f) { f.focus({ preventScroll: true }); } }

  /* ---------- translation ----------
     Uses the browser's own on-device translator where there is one. Otherwise it writes a clean
     draft from the event's facts: word-by-word dictionary French would embarrass the organizer. */
  function facts(l) {
    var c = CAT.filter(function (x) { return x[0] === w.category; })[0], t = l === 'fr' ? w.titleFr || w.title : w.title || w.titleFr, k = S.lang; S.lang = l;
    var d = w.date ? H.date(w.date, { weekday: 'long', month: 'long', day: 'numeric' }) : '', h = w.time ? H.time(w.time) : '', at = w.format === 'online' ? '' : [w.venue, w.city].filter(Boolean).join(', '); S.lang = k;
    return l === 'fr' ? 'Joignez-vous à nous pour « ' + t + ' »' + (d ? ', le ' + d + (h ? ' à ' + h : '') : '') + (w.format === 'online' ? ', en ligne' : at ? '. Lieu : ' + at : '') + '. Catégorie : ' + c[1].toLowerCase() + '. Réservez votre place dès maintenant sur PlugServices.ca.' : 'Join us for “' + t + '”' + (d ? ' on ' + d + (h ? ' at ' + h : '') : '') + (w.format === 'online' ? ', online' : at ? ' at ' + at : '') + '. Category: ' + c[0].toLowerCase() + '. Reserve your place now on PlugServices.ca.';
  }
  H.act.wtr = function (b) {
    var to = w.lang, from = to === 'fr' ? 'en' : 'fr', sk = from === 'fr' ? 'Fr' : '', tk = to === 'fr' ? 'Fr' : '', src = { title: w['title' + sk], desc: w['desc' + sk] };
    if (!src.title) { H.toast(from === 'en' ? T('Write the English version first.', 'Rédigez d’abord la version anglaise.') : T('Write the French version first.', 'Rédigez d’abord la version française.'), true); return; }
    H.lock(b, function () {
      var api = window.Translator; if (!api || !api.availability) { return Promise.resolve(null); }
      /* The first use may download a language model, which can stall: give up after 8 s and write the draft. */
      var late = new Promise(function (ok) { setTimeout(function () { ok(null); }, H.trWait || 8000); });
      return Promise.race([late, api.availability({ sourceLanguage: from, targetLanguage: to }).then(function (a) { if (a === 'unavailable') { return null; } return api.create({ sourceLanguage: from, targetLanguage: to }).then(function (t) { return Promise.all([t.translate(src.title), src.desc ? t.translate(src.desc) : '']); }); }).catch(function () { return null; })]);
    }).then(function (r) {
      if (!dlg) { return; } w['title' + tk] = r ? r[0] : w['title' + tk] || src.title; w['desc' + tk] = r && r[1] ? r[1] : facts(to); w.drafted = to; step();
      H.toast(r ? T('Translated. Please review it.', 'Traduit. Veuillez relire.') : T('No translator was available, so we wrote a short draft from your event details. Your own description was not translated.', 'Aucun traducteur disponible : nous avons rédigé un court texte à partir des détails. Votre description n’a pas été traduite.'));
    }).catch(H.quiet);
  };

  /* ---------- validation & publish ---------- */
  function check(n) {
    var ok = 1, e = function (id, m) { ok &= H.err(id, m); }, k = w.lang === 'fr' ? 'Fr' : '';
    if (n === 1) { e('w-title' + k, w['title' + k].trim().length > 2 ? '' : T('Give the event a name.', 'Donnez un nom à l’événement.')); e('w-desc' + k, w['desc' + k].trim().length > 19 ? '' : T('Write at least one full sentence.', 'Écrivez au moins une phrase complète.')); }
    if (n === 2) { e('w-date', !w.date ? T('Pick a date.', 'Choisissez une date.') : H.daysUntil(w.date) < 0 ? T('That date has passed.', 'Cette date est passée.') : ''); e('w-time', w.time ? '' : T('Add a start time.', 'Ajoutez l’heure de début.')); e('w-endTime', w.endTime && w.endTime === w.time ? T('The end must differ from the start.', 'La fin doit être différente du début.') : ''); if (w.format === 'online') { e('w-onlineUrl', /^https:\/\/\S+\.\S+/.test(w.onlineUrl) ? '' : T('Enter a link that starts with https://', 'Entrez un lien commençant par https://')); } else { e('w-venue', w.venue.trim() ? '' : T('Add the venue.', 'Ajoutez le lieu.')); } }
    if (n === 3) { w.tiers.forEach(function (t, i) { var dup = w.tiers.some(function (o, j) { return j < i && H.fold(o.name.trim()) === H.fold(t.name.trim()); }); e('wt-name' + i, !t.name.trim() ? T('Name this ticket.', 'Nommez ce billet.') : dup ? T('This name is already used.', 'Ce nom est déjà utilisé.') : ''); e('wt-price' + i, H.price(t.price) >= 0 ? '' : T('Enter a price. Type 0 if free.', 'Entrez un prix, ou 0 si gratuit.')); e('wt-cap' + i, /^[1-9]\d{0,5}$/.test(String(t.cap).trim()) ? '' : T('At least 1.', 'Au moins 1.')); }); }
    return !!ok;
  }
  H.forms.wizard = function (f) {
    if (w.step < 4) { if (!check(w.step)) { H.$('[aria-invalid=true]', f).focus(); return; } w.step++; step(); top(); return; }
    /* The site's own event form keeps one unfinished draft; never overwrite someone's work without asking. */
    var old = S.mode === 'live' && H.home && H.disk.get('plug_event_draft_v1', null), was = old && old.d && old.d['event-title'], btn = H.$('#w-next', dlg);
    if (was && was !== (w.title || w.titleFr).trim() && !H.armed(btn)) { if (btn.dataset.sure) { return; } btn.dataset.sure = Date.now(); btn.textContent = T('Replace It and Continue', 'Remplacer et continuer'); H.toast(T('You have an unfinished event, “' + was + '”, on the event form. Press again to replace it.', 'Un événement inachevé, « ' + was + ' », est déjà dans le formulaire. Appuyez encore pour le remplacer.'), true); return; }
    var out = Object.assign({}, w, { title: (w.title || w.titleFr).trim(), desc: w.desc || w.descFr, tiers: w.tiers.map(function (t) { var p = H.price(t.price || 0); return { name: t.name.trim(), nameFr: t.nameFr, price: p, free: !p, cap: +t.cap }; }) });
    H.lock(H.$('#w-next', dlg), function () { return H.api.publishEvent(out); }).then(function (r) {
      if (r.go) { H.disk.del(KEY); location.href = r.go; return; }
      var d = dlg; H.disk.del(KEY); w = null; d.close(); S.eventId = r.event.id; location.hash = 'events'; H.paint(); H.toast(T('“' + r.event.title + '” is live in the sample data.', '« ' + H.title(r.event) + ' » est en vente dans les données fictives.'));
    }).catch(H.quiet);
  };
})(window.Hub);
