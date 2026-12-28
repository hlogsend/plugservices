/* Boot, routing, rendering. */
(function (H) {
  'use strict';
  var T = H.T, S = H.S, app = document.getElementById('app');
  function gate(ic, title, text, btn) { app.innerHTML = '<div style="max-width:460px;margin:14vh auto;padding:0 16px"><div class="card" style="text-align:center"><div style="margin:8px auto 14px;width:max-content">' + H.logo + '</div><h1>' + title + '</h1><p class="mut" style="margin:8px 0 18px">' + text + '</p>' + btn + '</div></div>'; }
  H.act.retry = function () { start(); };

  function route() {
    var v = H.oldHash(location.hash.slice(1)), role = S.data.role; S.view = H.views[v] ? v : 'overview';
    if (role && (S.view === 'payouts' || S.view === 'team')) { S.view = 'overview'; }   /* money and team belong to the account owner */
    if (S.scannerOnly && S.mode === 'live') { S.view = 'door-scanner'; } if (S.view === 'guest' && S.mode === 'live') { S.view = 'overview'; } if (S.mode === 'demo') { S.scannerOnly = S.view === 'door-scanner'; }
  }
  /* Live figures arrive in the background, so a re-render must never eat what someone is typing. */
  H.render = function () {
    var m = document.getElementById('main'); if (!m) { return; }
    var act = document.activeElement, id = act && m.contains(act) ? act.id : '', sel = null, keep = {};
    var typed = {}; H.$$('input[id]:not([type=file]):not([type=checkbox]),select[id],textarea[id]', m).forEach(function (i) { keep[i.id] = i.value; if (i.tagName !== 'SELECT' && i.value !== i.defaultValue) { typed[i.id] = i.value; } }); try { sel = [act.selectionStart, act.selectionEnd]; } catch (e) {}
    var same = m.dataset.view === S.view; m.innerHTML = H.views[S.view](); m.dataset.view = S.view; if (same) { Object.keys(typed).forEach(function (k) { var i = document.getElementById(k); if (i && i.tagName !== 'SELECT' && i.defaultValue !== typed[k]) { i.value = typed[k]; } }); } var q = document.getElementById('q-att'); if (q && keep['q-att']) { q.value = keep['q-att']; } ['po-t', 'po-t2', 'po-m'].forEach(function (k) { var i = document.getElementById(k); if (i && id && keep[k] !== undefined) { i.value = keep[k]; } });
    var f = id && document.getElementById(id); if (f) { f.focus({ preventScroll: true }); try { f.setSelectionRange(sel[0], sel[1]); } catch (e) {} } H.drawCharts(m);
  };
  H.paint = function () { document.body.classList.remove('open'); app.innerHTML = H.shell(); H.render(); };
  H.need = function () { if (S.mode === 'live' && H.selected() && !H.selected().detailed) { H.live.detail(H.selected()).then(function () { H.render(); }); } };

  function go() { var d = H.top(); if (d) { d.close(); } S.ui.lastConfirmed = null; route(); H.paint(); window.scrollTo(0, 0); var m = document.getElementById('main'); if (m) { m.focus({ preventScroll: true }); } H.need(); }
  window.addEventListener('hashchange', function () { if (S.status === 'ready') { go(); } });
  ['online', 'offline'].forEach(function (e) { window.addEventListener(e, function () { if (S.status !== 'ready') { return; } if (e === 'online') { sync(); } H.render(); }); });
  function sync() {
    if (S.mode !== 'live') { return; }
    H.live.flush().then(function (clash) { var used = clash.filter(function (c) { return c.why === 'used'; }).length, no = clash.length - used; if (used) { H.toast(T(used + ' offline check-in(s) had already been used at another door.', used + ' entrée(s) hors ligne déjà utilisée(s) à une autre porte.'), true); } if (no) { H.toast(T(no + ' offline check-in(s) were refused by PlugServices. Check those guests at the door.', no + ' entrée(s) hors ligne refusée(s) par PlugServices. Vérifiez ces invités à l’entrée.'), true); H.live.refresh().then(H.render).catch(H.quiet); } });
  }
  H.showSignin = function (why) { S.status = 'signin'; var d = H.top(); if (d) { d.close(); } document.title = T('Sign in', 'Connexion') + ' | PlugServices'; app.innerHTML = H.signin(why); };
  H.start = function () { start(); };
  function start(saved) {
    H.setLang(S.lang); S.status = 'loading';
    H.before().then(function () { return H.api.load(); }).then(function () {
      try { localStorage.setItem('plug_org_seen', '1'); } catch (x) {}
      S.status = 'ready'; route(); H.paint(); H.need(); sync(); H.after(); if (saved && saved.wizard) { H.openWizard(saved.wizard); }
    }).catch(function (e) {
      S.status = 'error';
      if (e.signin || e.status === 401) { H.showSignin(S.why || (H.entry.checkin ? T('Sign in, and this guest is checked in.', 'Connectez-vous et cet invité sera enregistré.') : '')); S.why = ''; }
      else { gate('alert', T('We could not load your events', 'Impossible de charger vos événements'), H.esc(H.why(e)), '<button class="btn p wide" type="button" data-act="retry">' + T('Try Again', 'Réessayer') + '</button>'); }
    });
  }
  /* Door counts from other phones: refresh once a minute while nobody is typing or in a dialog. */
  setInterval(function () { if (S.mode !== 'live' || S.status !== 'ready' || document.hidden || H.top() || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || (S.ui.tiers && S.ui.tiers.dirty) || H.typing()) { return; } sync(); H.live.refresh().then(function () { H.render(); H.need(); }).catch(H.quiet); }, 60000);
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) { hot.snapshot(function () { return { wizard: H.wizardState() }; }); }
  if (hot && hot.ready) { hot.ready(start); } else { start(hot && hot.data); }
})(window.Hub);
