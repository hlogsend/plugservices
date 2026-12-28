// Runs the real app in Chromium. SHOTS=dir also saves screenshots.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const ROOT = path.join(__dirname, '../app'), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const CSP = fs.readFileSync(ROOT + '/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1];
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, b) => e ? r.writeHead(404).end() : r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'text/plain', 'Content-Security-Policy': CSP }).end(b)); });
let failed = 0;
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const br = await chromium.launch(), only = process.env.ONLY;
  const jobs = [], run = (name, size, fn) => { if (!only || name.includes(only)) jobs.push(() => one(name, size, fn)); };
  const one = async (name, size, fn) => {
    const cx = await br.newContext({ viewport: size, reducedMotion: 'reduce' }), p = await cx.newPage(), errs = [];
    p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/fonts\.g|ERR_/.test(m.text() + m.location().url) && errs.push(m.text()));
    try { await p.goto(url); await p.waitForSelector('#main'); await fn(p); assert.deepEqual(errs, []); console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + e.message.split('\n').slice(0, 6).join('\n     ')); }
    await cx.close();
  };
  const D = { width: 1440, height: 1000 }, has = (p, s) => p.waitForFunction(x => document.body.innerText.includes(x), s);
  const count = p => p.locator('.side a[href="#moderation"] .count').innerText();

  run('overview shows the briefed figures', D, async p => { for (const s of ['$342,890.50 CAD', '+18.4% this week', '$27,431.24 CAD', '142 Live Events', '84 Advertisers', '$1,596/mo recurring', 'Next payout batch in 14h', '$128,450 CAD', '$21,400 USD', 'Plug Trading Services Inc.', 'Sample data.']) await has(p, s); assert.equal(await count(p), '7'); });
  run('French switches instantly and survives a reload', D, async p => { await p.click('[data-key="lang:fr"]'); await has(p, 'Événements en ligne et modération IA'); await has(p, '18,4'); await p.reload(); await has(p, 'Versements en attente'); assert.equal(await p.locator('html').getAttribute('lang'), 'fr'); });
  run('light mode survives a reload', D, async p => { await p.click('.top [data-act=mode]'); await p.reload(); assert.equal(await p.locator('html').getAttribute('data-mode'), 'light'); });
  run('review drawer approves, moves counts, and undoes', D, async p => {
    await p.click('[data-key="f:events:pending"]'); await p.click('[data-key="open:e5"]'); await has(p, 'Bilingual completeness'); await has(p, 'Pricing sanity check');
    await p.click('dialog [data-act=event-approve]'); await has(p, 'Amapiano Rooftop Sessions is live.'); await has(p, '143 Live Events'); await has(p, '23 pending approval'); assert.equal(await count(p), '6');
    await p.click('.toast button'); await has(p, '142 Live Events'); assert.equal(await count(p), '7'); });
  run('feature and unfeature', D, async p => { await p.click('[data-key="feature:e3"]'); await has(p, 'no longer featured'); assert.equal(await p.locator('[data-key="feature:e3"]').innerText(), 'Feature'); });
  run('payout needs confirmation, then cannot be approved twice', D, async p => {
    await p.click('[data-key="open:PO-2043"]'); assert.match(await p.locator('tr', { hasText: 'Rapha House' }).innerText(), /Ready to Release/);
    await p.dblclick('dialog .btn.go'); await has(p, 'approved for the next batch'); assert.ok(await p.locator('[data-key="open:PO-2043"]').isDisabled()); assert.equal(await p.locator('.side a[href="#payouts"] .count').innerText(), '2'); });
  run('paying before the event needs an explicit tick', D, async p => { await p.click('[data-key="open:PO-2044"]'); assert.ok(await p.locator('dialog .btn.go').isDisabled()); await p.check('[data-ch=early]'); assert.ok(await p.locator('dialog .btn.go').isEnabled()); });
  run('hold and release restore the earlier status', D, async p => { await p.click('[data-key="payout-hold:PO-2043"]'); await has(p, 'payout is on hold.'); await has(p, 'On Hold'); await p.click('[data-key="payout-release:PO-2043"]'); await has(p, 'Ready to Release'); });
  run('sponsor preview shows both placements and approves', D, async p => { await p.click('[data-key="open:pa1"]'); await has(p, 'City event page'); await has(p, 'Photo-gallery email'); await p.click('dialog [data-act=partner-approve]'); await has(p, '85 Advertisers'); await has(p, '$1,615/mo'); });
  run('command search works from the keyboard', D, async p => { await p.keyboard.press('Control+k'); await p.keyboard.type('PS-10482'); await p.keyboard.press('Enter'); await has(p, 'Awaiting payment'); await p.keyboard.press('Escape'); await p.keyboard.press('Control+k'); await p.keyboard.type('galer'); await p.keyboard.press('Enter'); await p.waitForFunction(() => location.hash === '#galleries'); });
  run('typed markup is shown as text', D, async p => { await p.goto(url + '#newsletter'); await p.fill('#nl-subj_en', '<img src=x onerror=alert(1)>'); await has(p, '<img src=x'); assert.equal(await p.locator('#nl-preview img').count(), 0); });
  run('newsletter checks both languages, then queues', D, async p => { await p.goto(url + '#newsletter'); await p.click('form .gold'); await has(p, 'Fill in both languages'); for (const f of ['subj_en', 'subj_fr', 'intro_en', 'intro_fr']) await p.fill('#nl-' + f, 'Hello'); await p.check('#nl-ev-e1'); await p.click('form .gold'); await has(p, 'Queued for'); });
  run('support reply, user search, settings and activity log', D, async p => {
    await p.goto(url + '#support'); await p.click('[data-key="open:T-581"]'); await p.fill('#reply', 'On it.'); await p.click('dialog .go'); await has(p, 'On it.'); await p.keyboard.press('Escape');
    await p.click('[href="#users"]'); await p.locator('#uq').pressSequentially('kaya'); assert.equal(await p.locator('.tb tbody tr').count(), 1); await p.click('[data-key="user-verify:u5"]'); await has(p, 'Kaya Sound updated.');
    await p.click('[href="#config"]'); await has(p, '0% platform fee'); await has(p, 'Ticket T-581 updated.'); });
  for (const w of [360, 390, 768, 1024, 1280, 1440, 1920]) for (const l of ['en', 'fr']) run(`no overflow at ${w}px ${l}`, { width: w, height: 900 }, async p => {
    if (l === 'fr') await p.click('[data-key="lang:fr"]');
    for (const v of ['overview', 'moderation', 'payouts', 'partners', 'galleries', 'newsletter', 'support', 'users', 'config']) {
      await p.goto(url + '#' + v); await p.waitForTimeout(40);
      const bad = await p.evaluate(() => { const o = []; if (document.documentElement.scrollWidth > innerWidth) o.push('page ' + document.documentElement.scrollWidth); for (const c of document.querySelectorAll('.card')) { const r = c.getBoundingClientRect(); for (const e of c.querySelectorAll('table,.btn,.pill,.big,.bars strong,.seg')) { const x = e.getBoundingClientRect(); if (x.width && x.right > r.right - 15) { o.push(e.className + ':' + e.innerText.slice(0, 30) + ' +' + Math.round(x.right - r.right)); } } } for (const e of document.querySelectorAll('.side a span')) if (e.scrollWidth > e.clientWidth + 1 && innerWidth > 1024) o.push('nav ' + e.innerText); for (const e of document.querySelectorAll('.top>*')) { const n = e.nextElementSibling; if (n && n.matches(':not(.drop)') && e.offsetWidth && n.offsetWidth && e.getBoundingClientRect().right > n.getBoundingClientRect().left + 1) o.push('topbar ' + e.className); } return [...new Set(o)].slice(0, 5); });
      assert.deepEqual(bad, [], v);
    } });
  // Four contexts at a time; each has its own storage, so cases cannot affect each other.
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
  if (process.env.SHOTS) { const shots = [], shot = (n, size, fn) => shots.push((async () => { const p = await (await br.newContext({ viewport: size })).newPage(); await p.goto(url); await p.waitForSelector('#main'); if (fn) await fn(p); await p.waitForTimeout(500); await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); })());
    shot('1920', { width: 2000, height: 1125 }); shot('1440', { width: 1440, height: 1050 }); shot('light-fr', { width: 1440, height: 1050 }, async p => { await p.click('[data-key="lang:fr"]'); await p.click('.top [data-act=mode]'); });
    shot('drawer', { width: 1440, height: 1000 }, p => p.click('[data-key="open:e2"]')); shot('payout', { width: 1000, height: 900 }, p => p.click('[data-key="open:PO-2044"]')); shot('preview', { width: 1440, height: 900 }, p => p.click('[data-key="open:pa1"]')); shot('mobile', { width: 390, height: 1900 });
    shot('palette', { width: 1280, height: 760 }, async p => { await p.keyboard.press('Control+k'); await p.keyboard.type('calgary'); }); shot('galleries', { width: 1280, height: 860 }, p => p.click('[href="#galleries"]')); shot('newsletter', { width: 1280, height: 860 }, async p => { await p.click('[href="#newsletter"]'); await p.check('#nl-ev-e1'); await p.check('#nl-ev-e3'); }); await Promise.all(shots); }
  await br.close(); srv.close(); console.log(failed ? failed + ' failed' : 'all passed'); process.exit(failed ? 1 : 0);
})();
