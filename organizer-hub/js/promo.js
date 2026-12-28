/* Tracked links, bilingual flyers, translate toggle, sponsor, gallery upload. */
(function (H) {
  'use strict';
  var T = H.T, esc = H.esc, icon = H.icon, S = H.S;
  var CH = { instagram: ['Instagram', 'social'], whatsapp: ['WhatsApp', 'message'], tiktok: ['TikTok', 'social'], facebook: ['Facebook', 'social'], email: ['Email', 'email'], promoter: ['Promoter', 'referral'] };
  H.utm = function (ev, ch, camp, code) {
    var u = H.eventUrl(ev), c = H.slug(camp || '') || ev.slug || H.slug(ev.title);
    return u + (u.indexOf('?') < 0 ? '?' : '&') + (code ? 'ref=' + encodeURIComponent(code) + '&' : '') + 'utm_source=' + ch + '&utm_medium=' + (CH[ch] || CH.promoter)[1] + '&utm_campaign=' + encodeURIComponent(c);
  };
  H.views.promo = function () {
    var D = S.data;
    return H.head(T('Promo & Marketing Kit', 'Promo et marketing'), T('Share links you can measure and graphics that work in both languages.', 'Partagez des liens mesurables et des visuels dans les deux langues.')) + '<section class="card" style="margin-bottom:var(--gap)">' + H.promoTiles() + '</section>' + H.funnelCard()
      + (S.mode === 'live' ? '' : H.card('gap', 'link', T('Tracked links', 'Liens suivis'), '<button class="btn" type="button" data-act="utm">' + icon('plus') + T('New Link', 'Nouveau lien') + '</button>', D.links.length ? '<div class="tw rtw"><table class="rt"><thead><tr><th scope="col">' + T('Link', 'Lien') + '</th><th scope="col">' + T('Event', 'Événement') + '</th><th scope="col" class="num">' + T('Clicks', 'Clics') + '</th><th scope="col" class="num">' + T('Tickets', 'Billets') + '</th><th scope="col" class="num">' + T('Conv.', 'Conv.') + '</th><th scope="col"><span class="sr">' + T('Copy', 'Copier') + '</span></th></tr></thead><tbody>' + D.links.map(function (l) { var e = H.event(l.eventId), u = e ? H.utm(e, l.channel, l.name, l.code) : ''; return '<tr><td data-l="' + T('Link', 'Lien') + '"><b>' + esc(l.name) + '</b><br><span class="mut sm">' + esc((CH[l.channel] || CH.promoter)[0]) + '</span></td><td data-l="' + T('Event', 'Événement') + '">' + esc(e ? H.title(e) : '—') + '</td><td class="num" data-l="' + T('Clicks', 'Clics') + '">' + H.num(l.clicks) + '</td><td class="num" data-l="' + T('Tickets', 'Billets') + '">' + H.num(l.tickets) + '</td><td class="num" data-l="' + T('Conv.', 'Conv.') + '">' + H.pct(l.tickets, l.clicks) + '</td><td class="num">' + (u ? '<button class="btn" type="button" data-act="cplink" data-v="' + esc(u) + '">' + icon('copy') + T('Copy', 'Copier') + '</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : H.empty('link', T('No tracked links yet', 'Aucun lien suivi'), T('Make one per channel to see which one sells.', 'Créez-en un par canal pour voir lequel vend.')))) + H.promoters() + H.codes();
  };
  H.act.cplink = function (b) { H.copy(b.dataset.v); };

  /* ---------- UTM ---------- */
  function sellable() { var l = H.liveEvents(); return l.length ? l : S.data.events; }
  function need() { if (S.data.events.length) { return true; } H.toast(T('Create an event first.', 'Créez d’abord un événement.'), true); return false; }
  H.act.utm = function (b) {
    if (!need()) { return; } var cur = b.dataset.id || H.selected().id;
    var d = H.modal({ title: T('UTM Referral Links', 'Liens de suivi UTM'), size: 'md', body: '<form class="stack" data-form="utm" id="utmf"><div class="g2">' + H.f('u-ev', T('Event', 'Événement'), '<select id="u-ev" data-in="utm">' + H.eventOpts(cur, sellable()) + '</select>') + H.f('u-n', T('Campaign name', 'Nom de la campagne'), '<input id="u-n" data-in="utm" maxlength="40" placeholder="' + T('Early bird push', 'Relance prévente') + '">') + '</div><div id="u-out"></div></form>', foot: '<button class="btn" type="button" data-act="close">' + T('Close', 'Fermer') + '</button><button class="btn p" form="utmf">' + T('Save & Track This Link', 'Enregistrer et suivre') + '</button>' });
    d.ch = 'instagram'; paint(d);
  };
  function paint(d) {
    var ev = H.event(H.$('#u-ev', d).value), camp = H.$('#u-n', d).value, url = H.utm(ev, d.ch, camp);
    H.$('#u-out', d).innerHTML = '<div class="stack">' + H.seg('uch', [['instagram', 'Instagram'], ['whatsapp', 'WhatsApp'], ['tiktok', 'TikTok']], d.ch, T('Channel', 'Canal')) + '<div class="copy"><input readonly aria-label="' + T('Link', 'Lien') + '" value="' + esc(url) + '"><button class="btn p" type="button" data-act="copy">' + icon('copy') + T('Copy', 'Copier') + '</button></div><div class="row wrap" style="align-items:flex-start;gap:16px"><div style="width:148px">' + H.qr(url) + '</div><div class="grow" style="min-width:190px"><h3>' + T('For print and stories', 'Pour l’impression et les stories') + '</h3><p class="mut sm">' + T('This code opens the same tracked link. Use a different link per channel, or you will not know which one sold.', 'Ce code ouvre le même lien suivi. Utilisez un lien par canal, sinon vous ne saurez pas lequel a vendu.') + '</p>'
      + (d.ch === 'whatsapp' ? '<a class="btn" style="margin-top:10px" href="https://wa.me/?text=' + encodeURIComponent(H.title(ev) + ' — ' + url) + '" target="_blank" rel="noopener">' + icon('ext') + T('Open in WhatsApp', 'Ouvrir dans WhatsApp') + '</a>' : '') + '</div></div></div>';
  }
  H.inputs.utm = function (el) { paint(el.closest('dialog')); };
  H.act.uch = function (b) { var d = b.closest('dialog'); d.ch = b.dataset.v; paint(d); H.$('[data-act=uch][data-v=' + d.ch + ']', d).focus(); };
  H.forms.utm = function (f) {
    var d = f.closest('dialog'), ev = H.event(H.$('#u-ev').value), n = H.$('#u-n').value.trim() || CH[d.ch][0] + ' — ' + ev.title;
    H.lock(H.$('.df .p', d), function () { return H.api.createLink({ name: n.slice(0, 60), channel: d.ch, eventId: ev.id }); }).then(function (r) { H.render(); H.copy(H.utm(ev, d.ch, n, r.link.code)); d.close(); H.toast(T('Link saved. Clicks and tickets will show under Promo.', 'Lien enregistré. Clics et billets apparaîtront dans Promo.')); }).catch(H.quiet);
  };

  /* ---------- flyer ---------- */
  var THEMES = { grape: ['#22113f', '#4c2a86', '#f5a623', '#ffffff'], flame: ['#a83415', '#e6532c', '#fff1d6', '#ffffff'], gold: ['#f5a623', '#ffc861', '#2d1b52', '#1a1230'], white: ['#fff8f0', '#ffffff', '#c93f1c', '#1a1230'] };
  H.act.flyer = function (b) {
    if (!need()) { return; }
    var d = H.modal({ title: T('Custom IG & WhatsApp Flyers', 'Affiches IG et WhatsApp'), size: 'lg', body: '<div class="fly"><div class="stack">' + H.f('f-ev', T('Event', 'Événement'), '<select id="f-ev" data-in="fly">' + H.eventOpts(b.dataset.id || H.selected().id, sellable()) + '</select>') + '<div class="f"><span class="l">' + T('Language', 'Langue') + '</span><div id="f-l"></div></div><div class="f"><span class="l">Format</span><div id="f-s"></div></div><div class="f"><span class="l">' + T('Colour', 'Couleur') + '</span><div id="f-t"></div></div>' + H.f('f-line', T('Extra line', 'Ligne supplémentaire'), '<input id="f-line" data-in="fly" maxlength="48" placeholder="' + T('Dress code: all white', 'Tenue : tout en blanc') + '">', T('Printed exactly as typed.', 'Imprimée telle quelle.')) + H.f('f-img', T('Background photo (optional)', 'Photo de fond (facultatif)'), '<input id="f-img" type="file" accept="image/*" data-in="flyimg">') + '</div><div class="stack"><img id="f-out" alt="' + T('Flyer preview', 'Aperçu de l’affiche') + '"><p class="mut sm" id="f-hint">' + (H.framed ? T('Press and hold, or right-click, the image to save it.', 'Appuyez longuement ou faites un clic droit sur l’image pour l’enregistrer.') : '') + '</p></div></div>', foot: '<button class="btn" type="button" data-act="close">' + T('Close', 'Fermer') + '</button>' + (H.framed ? '' : '<button class="btn p" type="button" data-act="flysave">' + icon('download') + T('Download Flyer', 'Télécharger l’affiche') + '</button>') });
    d.fl = { lang: 'both', size: 'post', theme: 'grape', img: null }; flyUi(d);
  };
  function flyUi(d) {
    var f = d.fl; H.$('#f-l', d).innerHTML = H.seg('flang', [['en', 'English'], ['fr', 'Français'], ['both', T('Both', 'Les deux')]], f.lang, T('Language', 'Langue')); H.$('#f-s', d).innerHTML = H.seg('fsize', [['post', T('Post 4:5', 'Publication 4:5')], ['story', 'Story 9:16']], f.size, 'Format');
    H.$('#f-t', d).innerHTML = H.seg('ftheme', [['grape', T('Grape', 'Violet')], ['flame', T('Flame', 'Flamme')], ['gold', T('Gold', 'Or')], ['white', T('Cream', 'Crème')]], f.theme, T('Colour', 'Couleur')); drawFlyer(d);
  }
  ['flang:lang', 'fsize:size', 'ftheme:theme'].forEach(function (p) { p = p.split(':'); H.act[p[0]] = function (b) { var d = b.closest('dialog'); d.fl[p[1]] = b.dataset.v; flyUi(d); H.$('[data-act=' + p[0] + '][data-v=' + b.dataset.v + ']', d).focus(); }; });
  H.inputs.fly = function (el) { drawFlyer(el.closest('dialog')); };
  H.inputs.flyimg = function (el, e) { if (e.type !== 'change' || !el.files[0]) { return; } var d = el.closest('dialog'), i = new Image(); i.onload = function () { d.fl.img = i; drawFlyer(d); }; i.onerror = function () { H.toast(T('That file is not an image.', 'Ce fichier n’est pas une image.'), true); }; i.src = URL.createObjectURL(el.files[0]); };
  function inLang(l, fn) { var k = S.lang; S.lang = l; try { return fn(); } finally { S.lang = k; } }
  function wrap(x, t, w) { var o = [], c = ''; t.split(/\s+/).forEach(function (p) { var n = c ? c + ' ' + p : p; if (x.measureText(n).width > w && c) { o.push(c); c = p; } else { c = n; } }); o.push(c); return o; }
  function drawFlyer(d) {
    Promise.resolve().then(function () {
      if (!d.isConnected) { return; }
      var f = d.fl, ev = H.event(H.$('#f-ev', d).value), W = 1080, Hh = f.size === 'story' ? 1920 : 1350, c = document.createElement('canvas'), x = c.getContext('2d'), C = THEMES[f.theme], M = 84, F = function (w, s) { x.font = w + ' ' + s + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; }, i;
      c.width = W; c.height = Hh; var g = x.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, C[1]); g.addColorStop(1, C[0]); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
      if (f.img) { var k = Math.max(W / f.img.naturalWidth, Hh / f.img.naturalHeight), iw = f.img.naturalWidth * k, ih = f.img.naturalHeight * k; x.drawImage(f.img, (W - iw) / 2, (Hh - ih) / 2, iw, ih); g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, C[0] + 'B0'); g.addColorStop(.35, C[0] + '80'); g.addColorStop(.7, C[0] + 'F2'); g.addColorStop(1, C[0]); x.fillStyle = g; x.fillRect(0, 0, W, Hh); }
      else { x.strokeStyle = C[2]; x.globalAlpha = .28; x.lineWidth = 3; for (i = 0; i < 9; i++) { x.beginPath(); x.arc(W * .86, Hh * .1, 90 + i * 62, 0, 7); x.stroke(); } x.globalAlpha = 1; }
      x.fillStyle = C[2]; F(800, 34); x.fillText('PlugServices.ca', M, 130);
      var ls = f.lang === 'both' ? ['en', 'fr'] : [f.lang], qr = 232, bottom = Hh - (f.size === 'story' ? 190 : 84), price = Math.min.apply(null, (ev.tiers.length ? ev.tiers : ev.rawTiers || []).filter(function (t) { return t.price !== null && (!t.cap || t.sold < t.cap); }).map(function (t) { return t.price; }));
      var titles = ls.map(function (l) { return inLang(l, function () { return H.title(ev); }); }).filter(function (t, n, a) { return a.indexOf(t) === n; });
      var y = f.size === 'story' ? 420 : 262; titles.forEach(function (t, n) { var sz = n ? 46 : 96, L; do { F(n ? 600 : 800, sz); L = wrap(x, t, W - M * 2); sz -= 4; } while ((L.length > 4 || L.some(function (q) { return x.measureText(q).width > W - M * 2; })) && sz > 30); x.fillStyle = n ? C[2] : C[3]; L.forEach(function (q) { x.fillText(q, M, y + sz * .5); y += sz * 1.16; }); y += 26; });
      /* details sit on the baseline block, clear of the QR code */
      var rows = []; ls.forEach(function (l) { inLang(l, function () { rows.push([700, 38, C[3], H.date(ev.date, { weekday: 'long', month: 'long', day: 'numeric' }) + (ev.time ? ' • ' + H.time(ev.time) : '')]); }); });
      rows.push([600, 34, C[3], [ev.venue, ev.city].filter(Boolean).join(', ')]);
      if (isFinite(price)) { rows.push([800, 38, C[2], ls.map(function (l) { return inLang(l, function () { return price ? T('From ', 'Dès ') + H.money(price, price % 1 ? 2 : 0) : T('Free', 'Gratuit'); }); }).join(' / ')]); }
      var line = H.$('#f-line', d).value.trim(); if (line) { rows.push([600, 32, C[2], line]); }
      var by = bottom; rows.reverse().forEach(function (r) { var sz = r[1]; if (!r[3]) { return; } do { F(r[0], sz); sz -= 1; } while (x.measureText(r[3]).width > W - M * 2 - qr - 50 && sz > 18); x.fillStyle = r[2]; x.fillText(r[3], M, by - 8); by -= r[1] * 1.52; });
      var q = window.qrcode(0, 'M'); q.addData(H.utm(ev, 'flyer', 'flyer')); q.make(); var n = q.getModuleCount(), s = Math.floor(qr / (n + 6)), o = s * (n + 6), qx = W - M - o, qy = bottom - o;
      x.fillStyle = '#fff'; x.beginPath(); if (x.roundRect) { x.roundRect(qx, qy, o, o, 16); } else { x.rect(qx, qy, o, o); } x.fill(); x.fillStyle = '#000'; for (var a = 0; a < n; a++) { for (var b = 0; b < n; b++) { if (q.isDark(a, b)) { x.fillRect(qx + (b + 3) * s, qy + (a + 3) * s, s, s); } } }
      x.fillStyle = C[2]; F(700, 24); x.textAlign = 'center'; x.fillText(ls.map(function (l) { return l === 'fr' ? 'Billets' : 'Tickets'; }).join(' / '), qx + o / 2, qy - 16);
      d.canvas = c; H.$('#f-out', d).src = c.toDataURL('image/jpeg', .9);
    });
  }
  H.act.flysave = function (b) { var d = b.closest('dialog'), ev = H.event(H.$('#f-ev', d).value); d.canvas.toBlob(function (bl) { H.save((ev.slug || 'flyer') + '-' + d.fl.lang + '-' + d.fl.size + '.png', bl); }, 'image/png'); };

  /* ---------- auto-translate, sponsor ---------- */
  H.act.autotr = function () { var D = S.data; D.autoTranslate = !D.autoTranslate; H.api.save(); H.render(); var b = H.$('[data-act=autotr]'); if (b) { b.focus(); } H.toast(D.autoTranslate ? T('On. The event builder will draft the other language for you to review.', 'Activé. L’assistant rédigera l’autre langue, à relire.') : T('Off', 'Désactivé')); };
  H.act.sponsor = function () {
    var s = S.data.sponsor, g = S.data.galleries[0];
    if (!s || !s.on) { H.modal({ title: T('Gallery Sponsor', 'Commanditaire de galerie'), body: '<div class="stack"><p>' + T('A sponsor’s banner appears on your photo galleries for a monthly fee.', 'La bannière d’un commanditaire apparaît dans vos galeries contre des frais mensuels.') + '</p><p>' + T('To add one, write to ', 'Pour en ajouter un, écrivez à ') + '<a href="mailto:hello@plugservices.ca">hello@plugservices.ca</a>.</p></div>' }); return; }
    H.modal({ title: T('Gallery Sponsor', 'Commanditaire de galerie'), body: '<div class="stack"><div class="act sponsor"><span class="ic">' + icon('bag') + '</span><span class="t"><b>' + esc(s.name) + '</b><span>' + T('Active • $' + s.price + ' per month', 'Actif • ' + s.price + ' $ par mois') + '</span></span></div><dl class="stats" style="margin:0"><div><dt>' + T('Impressions', 'Impressions') + '</dt><dd>' + H.num(g && g.impressions) + '</dd></div><div><dt>' + T('Clicks', 'Clics') + '</dt><dd>' + H.num(s.clicks) + '</dd></div><div><dt>' + T('Click rate', 'Taux de clic') + '</dt><dd>' + H.pct(s.clicks, g && g.impressions) + '</dd></div></dl>' + H.note(T('Sponsor banners are labelled as advertising in the gallery.', 'Les bannières sont identifiées comme publicité dans la galerie.'), '', 'shield') + '</div>' });
  };

  /* ---------- gallery upload ---------- */
  H.act.upload = function (b) { openUpload([], b.dataset.id); };
  function openUpload(files, id) {
    if (!need()) { return; } var past = S.data.events.filter(function (e) { return e.status === 'past' || H.daysUntil(e.date) <= 0; });
    if (!past.length) { H.toast(T('Photos can be added once an event has taken place.', 'Vous pourrez ajouter des photos après un événement.'), true); return; }
    var d = H.modal({ title: T('Upload New Photos', 'Ajouter des photos'), size: 'md', sticky: true, onClose: function () { d.shots.forEach(function (s) { URL.revokeObjectURL(s.u); }); }, body: '<form class="stack" data-form="gallery" id="gform" novalidate>' + H.f('g-ev', T('Event', 'Événement'), '<select id="g-ev" data-in="gev">' + H.eventOpts(id || past[0].id, past) + '</select>') + '<label class="drop" for="g-in" data-drop>' + icon('camera') + '<b>' + T('Choose photos, or drop them here', 'Choisissez des photos ou déposez-les ici') + '</b><span>' + T('JPG, PNG or WebP, up to 25 MB each', 'JPG, PNG ou WebP, 25 Mo max chacune') + '</span></label><input class="sr" id="g-in" type="file" accept="image/jpeg,image/png,image/webp" multiple data-in="gfiles"><div class="shots" id="g-shots"></div><label class="chk" for="g-ok"><input id="g-ok" type="checkbox"><span>' + T('I have the right to publish these photos, and guests were told that photos would be taken.', 'J’ai le droit de publier ces photos et les invités ont été avisés que des photos seraient prises.') + '</span></label><h3>' + T('The email your guests receive', 'Le courriel que vos invités recevront') + '</h3><div class="mail" id="g-mail"></div><p class="err red sm" id="g-err" role="alert"></p></form>', foot: '<button class="btn" type="button" data-act="close">' + T('Cancel', 'Annuler') + '</button><button class="btn p" form="gform" id="g-go"></button>' });
    d.shots = []; addShots(d, files); mail(d);
  }
  function guests(ev) { var s = {}; S.data.attendees.forEach(function (a) { if (String(a.eventId) === String(ev.id) && a.email) { s[a.email.toLowerCase()] = 1; } }); return Object.keys(s).length; }
  function mail(d) {
    var ev = H.event(H.$('#g-ev', d).value), one = function (l) { return inLang(l, function () { return '<b>' + T('Your photos from ', 'Vos photos de ') + esc(H.title(ev)) + T(' are ready', ' sont prêtes') + '</b><p>' + T('Thank you for coming. Find yourself, download your favourites, and share them.', 'Merci d’être venu. Retrouvez-vous, téléchargez vos photos préférées et partagez-les.') + '</p><b class="cta">' + T('See the Photos', 'Voir les photos') + '</b>'; }); };
    H.$('#g-mail', d).innerHTML = one('en') + '<hr>' + one('fr') + '<hr><small>' + esc(S.data.ws.name) + ' • ' + 'Unsubscribe / Se désabonner</small>'; label(d);
  }
  function label(d) { var ev = H.event(H.$('#g-ev', d).value), n = guests(ev), k = d.shots.length; H.$('#g-go', d).textContent = T('Publish ' + (k || '') + ' & Email ' + H.num(n) + ' Guests', 'Publier ' + (k || '') + ' et aviser ' + H.num(n) + ' invités').replace(/ {2}/g, ' '); }
  function addShots(d, files) {
    var bad = 0; [].slice.call(files).forEach(function (f) { if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 25 * 1048576) { bad++; return; } d.shots.push({ f: f, u: URL.createObjectURL(f) }); });
    if (bad) { H.toast(T(bad + ' file(s) skipped: only JPG, PNG or WebP under 25 MB.', bad + ' fichier(s) ignoré(s) : JPG, PNG ou WebP de moins de 25 Mo seulement.'), true); } shots(d);
  }
  function shots(d) { H.$('#g-shots', d).innerHTML = d.shots.map(function (s, i) { return '<figure><img src="' + s.u + '" alt=""><button type="button" data-act="unshot" data-i="' + i + '" aria-label="' + T('Remove photo ', 'Retirer la photo ') + (i + 1) + '">' + icon('x') + '</button></figure>'; }).join(''); label(d); }
  H.act.unshot = function (b) { var d = b.closest('dialog'); URL.revokeObjectURL(d.shots.splice(+b.dataset.i, 1)[0].u); shots(d); };
  H.inputs.gfiles = function (el, e) { if (e.type === 'change') { addShots(el.closest('dialog'), el.files); el.value = ''; } };
  H.inputs.gev = function (el) { mail(el.closest('dialog')); };
  H.small = function (file, max) { return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(file); i.onload = function () { var k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .82)); }; i.onerror = function () { URL.revokeObjectURL(u); no(new Error(T('That file is not an image.', 'Ce fichier n’est pas une image.'))); }; i.src = u; }); };
  H.forms.gallery = function (f) {
    var d = f.closest('dialog'), er = H.$('#g-err', d), ev = H.event(H.$('#g-ev', d).value), go = H.$('#g-go', d), n = guests(ev), k = d.shots.length;
    er.textContent = !k ? T('Add at least one photo.', 'Ajoutez au moins une photo.') : !H.$('#g-ok', d).checked ? T('Confirm that you have the right to publish these photos.', 'Confirmez que vous avez le droit de publier ces photos.') : ''; if (er.textContent) { return; }
    H.lock(go, function () { return H.small(d.shots[0].f, 420).then(function (cover) { return H.api.publishGallery({ eventId: ev.id, cover: cover }, d.shots.map(function (s) { return s.f; }), function (i, t) { go.textContent = T('Uploading ', 'Envoi ') + i + ' / ' + t; }); }); }).then(function (r) {
      d.close(); H.render(); if (r.failed && r.failed.length) { H.toast(T('These did not upload: ', 'Non envoyées : ') + r.failed.join('; '), true); }
      H.toast(S.mode === 'demo' ? T('Gallery published. Sample: ' + H.num(n) + ' guests would be emailed.', 'Galerie publiée. Exemple : ' + H.num(n) + ' invités seraient avisés.') : T('Gallery published. The guest emails are queued.', 'Galerie publiée. Les courriels aux invités sont en file.'));
    }).catch(H.quiet);
  };
  /* Drag and drop, on the dashboard tile and inside the dialog. */
  ['dragover', 'dragleave', 'drop'].forEach(function (t) { document.addEventListener(t, function (e) {
    var z = e.target.closest && e.target.closest('[data-drop]'), files = e.dataTransfer && [].indexOf.call(e.dataTransfer.types, 'Files') > -1; if (!files) { return; } e.preventDefault();
    H.$$('.drop.over').forEach(function (x) { x.classList.remove('over'); }); if (!z) { return; } if (t === 'dragover') { z.classList.add('over'); }
    if (t === 'drop') { var d = z.closest('dialog'); if (d) { addShots(d, e.dataTransfer.files); } else { openUpload(e.dataTransfer.files); } }
  }); });
})(window.Hub);
