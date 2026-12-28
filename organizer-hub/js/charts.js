/* Inline SVG charts, drawn at their real width so labels never scale. */
(function (H) {
  'use strict';
  var T = H.T;
  /* Monotone cubic: smooth, but never dips below zero or invents a peak between two days. */
  function path(p) {
    var n = p.length, d = [], m = [], i; if (n < 2) { return ''; }
    for (i = 0; i < n - 1; i++) { d[i] = (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]); }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) { m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); }
    var s = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (i = 0; i < n - 1; i++) { var h = (p[i + 1][0] - p[i][0]) / 3; s += 'C' + [p[i][0] + h, p[i][1] + m[i] * h, p[i + 1][0] - h, p[i + 1][1] - m[i + 1] * h, p[i + 1][0], p[i + 1][1]].map(function (v) { return v.toFixed(1); }).join(' '); }
    return s;
  }
  H.spark = function (v) {
    var mx = Math.max.apply(null, v) || 1, p = v.map(function (y, i) { return [2 + i * 58 / (v.length - 1), 32 - y / mx * 26]; }), l = p[p.length - 1], s = path(p);
    return '<svg class="spark" viewBox="0 0 66 36" aria-hidden="true"><path d="' + s + 'L' + l[0] + ' 35L2 35Z" fill="#4c2a86" opacity=".14"/><path d="' + s + '" fill="none" stroke="#4c2a86" stroke-width="1.8"/><circle cx="' + l[0] + '" cy="' + l[1].toFixed(1) + '" r="3" fill="#4c2a86"/></svg>';
  };
  H.donut = function (a, b) {
    var r = 32, c = 2 * Math.PI * r, f = b ? Math.min(1, a / b) : 0;
    return '<svg class="donut" viewBox="0 0 76 76" role="img" aria-label="' + H.pct(a, b) + ' ' + T('sold', 'vendus') + '"><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="#ece5f2" stroke-width="7"/><circle cx="38" cy="38" r="' + r + '" fill="none" stroke="#4c2a86" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 38 38)"/><text x="38" y="38" text-anchor="middle" fill="#1a1230" font-size="13" font-weight="700">' + H.pct(a, b) + '</text><text x="38" y="51" text-anchor="middle" fill="#5c5470" font-size="10.5">' + T('Sold', 'Vendus') + '</text></svg>';
  };
  H.funnel = '<svg width="66" height="20" viewBox="0 0 66 20" aria-hidden="true"><path d="M0 0l14 3v14L0 20z" fill="#4c2a86"/><path d="M16 3.500l14 2.500v8l-14 2.500z" fill="#4c2a86" opacity=".6"/><path d="M32 6.500l14 1.500v4l-14 1.500z" fill="#4c2a86" opacity=".4"/><path d="M48 8l18 .500v3L48 12z" fill="#4c2a86" opacity=".25"/></svg>';

  function nice(m) { if (m <= 0) { return 100; } var e = Math.pow(10, Math.floor(Math.log10(m / 3))), s = [1, 2, 2.5, 5, 10].filter(function (k) { return k * e * 3 >= m; })[0] || 10; return s * e * 3; }
  function draw(box) {
    var ev = H.event(box.dataset.velocity); if (!ev || !ev.daily) { return; }
    var data = ev.daily, W = box.clientWidth, Hh = 186, L = 40, R = 8, Tp = 10, B = 24, max = nice(Math.max.apply(null, data.map(function (d) { return d.amount; })));
    var x = function (i) { return L + i * (W - L - R) / (data.length - 1); }, y = function (v) { return Tp + (1 - v / max) * (Hh - Tp - B); };
    var pts = data.map(function (d, i) { return [x(i), y(d.amount)]; }), line = path(pts), s = '', i;
    for (i = 0; i <= 3; i++) { var v = max / 3 * i; s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (i ? '#ddd4e8' : '#a99bc4') + '"' + (i ? ' stroke-dasharray="3 4"' : '') + '/><text x="' + (L - 7) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + (H.S.lang === 'fr' ? H.compact(v) + ' $' : '$' + H.compact(v)) + '</text>'; }
    (W < 300 ? [0, 29] : [0, 10, 19, 29]).forEach(function (k) { s += '<text x="' + x(k) + '" y="' + (Hh - 5) + '" text-anchor="' + (k === 29 ? 'end' : k ? 'middle' : 'start') + '">' + H.esc(H.date(data[k].day, { month: 'short', day: 'numeric' })) + '</text>'; });
    var last = pts[29];
    H.$('svg', box).outerHTML = '<svg height="' + Hh + '" viewBox="0 0 ' + W + ' ' + Hh + '" tabindex="0" role="img" aria-label="' + H.esc(T('Daily ticket sales over 30 days. Use the left and right arrow keys to read each day.', 'Ventes quotidiennes sur 30 jours. Utilisez les flèches gauche et droite pour lire chaque jour.')) + '"><defs><linearGradient id="vg" x2="0" y2="1"><stop stop-color="#4c2a86" stop-opacity=".38"/><stop offset="1" stop-color="#4c2a86" stop-opacity="0"/></linearGradient></defs>' + s + '<path d="' + line + 'L' + last[0] + ' ' + y(0) + 'L' + L + ' ' + y(0) + 'Z" fill="url(#vg)"/><path d="' + line + '" fill="none" stroke="#4c2a86" stroke-width="2"/><g class="cur" hidden><line y1="' + Tp + '" y2="' + y(0) + '" stroke="#5c5470"/></g><circle class="pt" r="4.5" cx="' + last[0] + '" cy="' + last[1] + '" fill="#4c2a86" stroke="#fff" stroke-width="2"/></svg>';
    var svg = H.$('svg', box), tip = H.$('.tip', box), at = 29;
    function show(k) { at = Math.max(0, Math.min(29, k)); var p = pts[at]; tip.hidden = false; tip.innerHTML = '<b>' + H.money(data[at].amount) + '</b>' + H.esc(H.date(data[at].day, { weekday: 'short', month: 'short', day: 'numeric' })); tip.style.left = Math.max(58, Math.min(W - 58, p[0])) + 'px'; tip.style.top = (svg.offsetTop + p[1] - 12) + 'px';
      var c = H.$('.pt', svg); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); var l = H.$('.cur', svg); l.removeAttribute('hidden'); l.firstChild.setAttribute('x1', p[0]); l.firstChild.setAttribute('x2', p[0]); }
    function hide() { tip.hidden = true; H.$('.cur', svg).setAttribute('hidden', ''); H.$('.pt', svg).setAttribute('cx', last[0]); H.$('.pt', svg).setAttribute('cy', last[1]); }
    svg.addEventListener('pointermove', function (e) { show(Math.round((e.clientX - svg.getBoundingClientRect().left - L) / (W - L - R) * 29)); });
    svg.addEventListener('pointerdown', function (e) { show(Math.round((e.clientX - svg.getBoundingClientRect().left - L) / (W - L - R) * 29)); });
    svg.addEventListener('pointerleave', hide); svg.addEventListener('blur', hide); svg.addEventListener('focus', function () { if (svg.matches(':focus-visible')) { show(29); } });
    svg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(at + (e.key === 'ArrowLeft' ? -1 : 1)); } });
  }
  H.velocity = function (ev) {
    if (!ev.daily) { return ''; }
    if (!ev.daily.some(function (d) { return d.amount > 0; })) { return '<div class="chart"><h3>' + T('Sales Velocity (30 Days)', 'Rythme des ventes (30 jours)') + '</h3>' + H.empty('trend', T('No sales in the last 30 days', 'Aucune vente ces 30 derniers jours'), T('The first sale starts this chart.', 'La première vente lancera ce graphique.')) + '</div>'; }
    return '<figure class="chart" data-velocity="' + H.esc(ev.id) + '"><h3>' + T('Sales Velocity (30 Days)', 'Rythme des ventes (30 jours)') + '</h3><svg height="186"></svg><div class="tip" hidden></div>'
      + '<div class="sr"><table><caption>' + T('Daily sales', 'Ventes quotidiennes') + '</caption><tbody>' + ev.daily.map(function (d) { return '<tr><th scope="row">' + H.esc(H.date(d.day)) + '</th><td>' + H.money(d.amount) + '</td></tr>'; }).join('') + '</tbody></table></div></figure>';
  };
  var ro = new ResizeObserver(function (l) { l.forEach(function (e) { if (e.target.w !== e.contentRect.width) { e.target.w = e.contentRect.width; draw(e.target); } }); });
  H.drawCharts = function (root) { ro.disconnect(); H.$$('[data-velocity]', root).forEach(function (b) { b.w = 0; ro.observe(b); }); };
})(window.Hub);
