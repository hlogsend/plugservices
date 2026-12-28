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
  H.fail = function (e) {
    var m = e && e.message;
    H.toast(!m || m === 'network' ? T('No connection to PlugServices. Check your internet and try again.', 'Aucune connexion à PlugServices. Vérifiez votre connexion et réessayez.')
      : e.status === 401 ? T('Your session has ended. Sign in again.', 'Votre session est terminée. Reconnectez-vous.') : m, true);
  };

  /* ---------- dialogs: native <dialog>, so focus stays in and Esc works ---------- */
  H.modal = function (o) {
    var d = document.createElement('dialog'), from = document.activeElement;
    d.className = o.size || ''; d.setAttribute('aria-labelledby', 'dlg-' + (H.modal.n = (H.modal.n || 0) + 1));
    d.innerHTML = '<div class="dh"><h2 id="dlg-' + H.modal.n + '" tabindex="-1">' + esc(o.title) + '</h2><button class="ib" type="button" data-act="close" aria-label="' + T('Close', 'Fermer') + '">' + icon('x') + '</button></div>'
      + (o.raw || '<div class="db">' + (o.body || '') + '</div>' + (o.foot ? '<div class="df">' + o.foot + '</div>' : ''));
    d.hub = o;
    d.addEventListener('close', function () { if (box.parentNode === d) { document.body.appendChild(box); } d.remove(); if (o.onClose) { o.onClose(); } if (from && from.isConnected) { from.focus(); } });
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
    if (e.key === 'Escape') { e.preventDefault(); shut(true); }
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
    H.act[b.dataset.act](b, e);
  });
  document.addEventListener('submit', function (e) { var f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); H.forms[f.dataset.form](f, e); } });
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
    if (msg) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', id + '-e'); } else { i.removeAttribute('aria-invalid'); }
    if (e) { e.hidden = !msg; e.textContent = msg || ''; } return !msg;
  };
  H.opts = function (list, cur) { return list.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); };
  H.seg = function (name, list, cur, label) { return '<div class="seg" role="group" aria-label="' + esc(label) + '">' + list.map(function (o) { return '<button type="button" data-act="' + name + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (o[0] === cur) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; };
  H.pic = function (src, c) { var u = H.url(src); return u ? '<img class="pic ' + (c || '') + '" src="' + u + '" alt="">' : '<span class="pic none ' + (c || '') + '">' + icon('calendar') + '</span>'; };
  H.empty = function (ic, title, text, btn) { return '<div class="empty">' + icon(ic) + '<b>' + title + '</b><span>' + text + '</span>' + (btn || '') + '</div>'; };
  H.note = function (html, c, ic) { return '<div class="note ' + (c || '') + '">' + icon(ic || 'alert') + '<div>' + html + '</div></div>'; };
  H.eventOpts = function (cur, list) { return H.opts((list || H.S.data.events).map(function (e) { return [e.id, H.title(e)]; }), cur); };
})(window.Hub);
