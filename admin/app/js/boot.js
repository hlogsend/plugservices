// Runs before first paint so the saved theme and language never flash.
(function () {
  var d = document.documentElement, g = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  d.dataset.mode = g('plug-admin-mode') === 'light' ? 'light' : 'dark';
  d.lang = g('plug-admin-lang') === 'fr' ? 'fr' : 'en';
  if (g('plug-admin-side') === 'min') d.dataset.side = 'min';
})();
