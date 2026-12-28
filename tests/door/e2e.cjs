/* The real app in a real browser, against a stand-in for the live ticket server.
   No request leaves this machine.  Run: node tests/door/e2e.cjs  */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert/strict');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../../public');
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const today = new Date().toLocaleDateString('en-CA');
let base, browser, failed = 0;

function backend() {
  const row = (id, code, name, x = {}) => ({ id, code, name, email: name.split(' ')[0].toLowerCase() + '@example.com', phone: '403-555-0100', type: 'VIP', event_id: 1, seats: 1, checked_in: false, ...x });
  const b = {
    down: false, delay: 30, loggedIn: true, posts: [], refuse: {}, loseReply: false, me: { name: 'Rita Door', email: 'rita@example.com' },
    rows: [row(11, '84920', 'Amara Ndiaye'), row(12, '84921', 'Kofi Mensah', { seats: 2, type: 'Couple' }), row(13, '84922', 'Lea Roy', { checked_in: true }), row(14, '84923', 'Void Person'), row(15, '84924', '<img src=x onerror=window.pwned=1>'), row(21, '90000', 'Other Guest', { event_id: 2 })],
    stamps: { 13: '2026-08-01T20:14:05Z' },
  };
  b.handle = async (route) => {
    const rq = route.request(), u = new URL(rq.url()), p = u.pathname.replace('/wp-json/plug/v1', '');
    if (b.down) return route.abort('internetdisconnected');
    const send = async (status, body) => { await new Promise((r) => setTimeout(r, b.delay)); return route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': base, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type' }, body: JSON.stringify(body) }).catch(() => {}); };
    if (rq.method() === 'OPTIONS') return send(200, {});
    if (p === '/wp-login.php') { b.loggedIn = /right-pass/.test(rq.postData() || ''); return route.fulfill({ status: 200, body: '' }); }
    if (p === '/portal/me') return send(200, b.loggedIn ? { logged_in: true, organizer: true, team_of: [], ...b.me } : { logged_in: false });
    if (!b.loggedIn) return send(401, { code: 'rest_forbidden' });
    if (p === '/portal/organizer') return send(200, { events: [{ id: 1, title: 'Test Gala', date: today }, { id: 2, title: 'Other Night', date: '2031-01-01' }], attendees: b.rows });
    if (p === '/portal/logout') { b.loggedIn = false; return send(200, { ok: true }); }
    if (p === '/portal/checkin') {
      const q = JSON.parse(rq.postData()), r = b.rows.find((x) => x.id === q.attendee_id); b.posts.push(q);
      if (b.refuse[r.id]) return send(409, { code: b.refuse[r.id], message: 'no' });
      if (q.undo) { r.checked_in = false; delete b.stamps[r.id]; return send(200, { ok: true }); }
      if (r.checked_in) return send(200, { ok: false, already_checked_in: true, checked_at: b.stamps[r.id] });
      r.checked_in = true; b.stamps[r.id] = new Date().toISOString();
      if (b.loseReply) { b.loseReply = false; return route.abort('connectionreset'); }
      return send(200, { ok: true, attendee_id: r.id, checked_at: b.stamps[r.id] });
    }
    return send(404, { code: 'rest_no_route' });
  };
  return b;
}

/* Each test gets a clean phone. Scans go in through the guest-facing entry the
   camera uses: a fake BarcodeDetector fed by the test. */
async function phone(b, { camera = 'stub', url = '/door/', w = 390, h = 844 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'en-CA', permissions: ['camera'] });
  await ctx.route('https://tickets.plugservices.ca/**', b.handle);
  if (camera === 'stub') await ctx.addInitScript(() => { window.__codes = []; window.BarcodeDetector = class { static async getSupportedFormats() { return ['qr_code']; } async detect() { const c = window.__codes[0]; return c ? [{ rawValue: c }] : []; } }; });
  const p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  p.on('dialog', (d) => { p.errors.push('dialog'); d.dismiss(); });
  await p.goto(base + url);
  p.scan = async (c) => { await p.evaluate((x) => { window.__codes = [x]; }, c); await p.waitForTimeout(400); await p.evaluate(() => { window.__codes = []; }); };
  p.verdict = (kind) => p.waitForSelector(`#sheet.${kind}:not([hidden])`, { timeout: 6000 }).then((e) => e.innerText());
  p.clear = async () => { await p.evaluate(() => document.getElementById('sheet').click()); await p.waitForTimeout(750); };
  p.head = () => p.locator('#headText').innerText();
  p.up = () => p.waitForFunction(() => document.getElementById('gate').hidden && /\d/.test(document.getElementById('headText').textContent));
  return p;
}
const link = (n) => 'https://organizer.plugservices.ca/?checkin=' + n;

const tests = {
  async 'valid ticket: one check-in sent, verdict shown, count moves'() {
    const b = backend(), p = await phone(b); await p.up();
    assert.match(await p.head(), /1 \/ 6/);
    await p.scan(link(84920));
    const s = await p.verdict('ok'); assert.match(s, /VALID ENTRY/i); assert.match(s, /Amara Ndiaye/); assert.match(s, /#PLG-84920/); assert.match(s, /VIP Ticket/); assert.match(s, /Rita Door/);
    assert.match(await p.head(), /2 \/ 6/);
    assert.equal(b.posts.length, 1);
    await p.waitForSelector('#sheet', { state: 'hidden', timeout: 3500 });
    return p;
  },
  async 'the same QR held in view is scanned once'() {
    const b = backend(), p = await phone(b); await p.up();
    await p.evaluate(() => { window.__codes = ['84920']; }); await p.waitForTimeout(4500);
    assert.equal(b.posts.length, 1); assert.equal(await p.locator('#sheet.warn:not([hidden])').count(), 0);
    return p;
  },
  async 'second scan: amber, with the time and the staff name'() {
    const b = backend(), p = await phone(b); await p.up();
    await p.scan('84920'); await p.verdict('ok'); await p.clear(); await p.waitForTimeout(3100);
    await p.scan('84920'); const s = await p.verdict('warn'); assert.match(s, /ALREADY SCANNED/i); assert.match(s, /\d:\d\d:\d\d/); assert.match(s, /Rita Door/);
    return p;
  },
  async 'scanned on another phone: the server\'s time, and honest about the name'() {
    const b = backend(), p = await phone(b); await p.up();
    await p.scan('84922'); const s = await p.verdict('warn'); assert.match(s, /Aug 1|Aug\. 1/); assert.match(s, /name not recorded/);
    return p;
  },
  async 'multi-date pass: list says in, server says yes'() {
    const b = backend(), p = await phone(b); await p.up();
    b.rows[2].checked_in = false; await p.scan('84922'); await p.verdict('ok'); return p;
  },
  async 'wrong event, not a ticket, unknown, refunded'() {
    const b = backend(), p = await phone(b); await p.up();
    await p.scan('90000'); let s = await p.verdict('bad'); assert.match(s, /WRONG EVENT/i); assert.match(s, /Other Night/); assert.match(s, /E03/); assert.equal(b.posts.length, 0); await p.clear();
    await p.scan('https://example.com/menu'); assert.match(await p.verdict('bad'), /E01/); await p.clear();
    await p.scan('77777'); assert.match(await p.verdict('bad'), /E02/); await p.clear();
    b.refuse[14] = 'ticket_void'; await p.scan('84923'); s = await p.verdict('bad'); assert.match(s, /E04/); assert.match(await p.head(), /1 \/ 6/);
    return p;
  },
  async 'a ticket bought a minute ago is found'() {
    const b = backend(), p = await phone(b); await p.up();
    b.rows.push({ ...b.rows[0], id: 99, code: '85555', name: 'Late Buyer' });
    await p.scan('85555'); assert.match(await p.verdict('ok'), /Late Buyer/); return p;
  },
  async 'slow server: verdict in under a second, then a loud correction'() {
    const b = backend(), p = await phone(b); await p.up();
    b.delay = 2500; b.rows[0].checked_in = true; b.stamps[11] = '2026-08-01T20:00:00Z';
    const t = Date.now(); await p.evaluate(() => { window.__codes = ['84920']; });
    assert.match(await p.verdict('ok'), /Confirming/); const ms = Date.now() - t; assert.ok(ms < 1000, ms + ' ms'); console.log('     verdict after', ms, 'ms with a 2.5 s server');
    assert.match(await p.verdict('warn'), /STOP/); return p;
  },
  async 'offline: queued, survives closing the app, then syncs'() {
    const b = backend(), p = await phone(b); await p.up();
    await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(600);
    b.down = true; await p.context().setOffline(true);
    await p.scan('84920'); assert.match(await p.verdict('ok'), /will sync/); await p.clear();
    await p.scan('84921'); await p.verdict('ok'); await p.clear();
    assert.match(await p.locator('#statusText').innerText(), /Offline Mode • Queued \(2\)/);
    await p.reload(); await p.up();
    assert.match(await p.locator('#statusText').innerText(), /Queued \(2\)/); assert.match(await p.head(), /3 \/ 6/);
    assert.equal(b.posts.length, 0);
    await p.scan('84920'); assert.match(await p.verdict('warn'), /Rita Door/); await p.clear();
    b.down = false; await p.context().setOffline(false);
    await p.waitForFunction(() => /Synced/.test(document.getElementById('statusText').textContent), null, { timeout: 8000 });
    assert.deepEqual(b.posts.map((x) => x.attendee_id).sort(), [11, 12]); assert.ok(b.posts[0].scanned_at);
    return p;
  },
  async 'offline ticket used at another gate is reported after sync'() {
    const b = backend(), p = await phone(b); await p.up();
    b.down = true; await p.context().setOffline(true); await p.scan('84920'); await p.verdict('ok');
    b.rows[0].checked_in = true; b.stamps[11] = '2026-08-01T20:00:00Z';
    b.down = false; await p.context().setOffline(false); await p.waitForFunction(() => /Synced/.test(document.getElementById('statusText').textContent), null, { timeout: 8000 });
    await p.click('[data-go=stats]'); assert.match(await p.locator('#v-stats').innerText(), /Needs attention[\s\S]*Amara Ndiaye/); return p;
  },
  async 'lost reply: the retry is not mistaken for a duplicate'() {
    const b = backend(), p = await phone(b); await p.up();
    b.loseReply = true; await p.scan('84920'); await p.verdict('ok'); await p.waitForTimeout(300);
    await p.click('[data-go=stats]'); await p.click('#forceBtn');
    await p.waitForFunction(() => /Synced/.test(document.getElementById('statusText').textContent), null, { timeout: 8000 });
    assert.equal(b.posts.length, 2); assert.doesNotMatch(await p.locator('#v-stats').innerText(), /Needs attention/); return p;
  },
  async 'couple: +1 fills the party, no second server check-in'() {
    const b = backend(), p = await phone(b); await p.up();
    await p.scan('84921'); assert.match(await p.verdict('ok'), /1 of 2/); await p.click('#plusBtn');
    assert.match(await p.verdict('ok'), /2 of 2/); assert.ok(await p.locator('#plusBtn').isDisabled()); assert.match(await p.head(), /3 \/ 6/); assert.equal(b.posts.length, 1); return p;
  },
  async 'undo reaches the server; undo during a slow check-in too'() {
    const b = backend(), p = await phone(b); await p.up();
    await p.scan('84920'); await p.verdict('ok'); await p.click('#undoBtn'); await p.waitForTimeout(500);
    assert.equal(b.rows[0].checked_in, false); assert.equal(b.posts[1].undo, 1); assert.match(await p.head(), /1 \/ 6/);
    b.delay = 1500; await p.waitForTimeout(1500); await p.scan('84923'); await p.verdict('ok'); await p.click('#undoBtn'); await p.waitForTimeout(4200);
    assert.equal(b.rows[3].checked_in, false); assert.match(await p.locator('#statusText').innerText(), /Synced/); assert.match(await p.head(), /1 \/ 6/); return p;
  },
  async 'undo never cancels another gate\'s admission'() {
    const b = backend(), p = await phone(b); await p.up();
    b.delay = 1500; b.rows[0].checked_in = true; b.stamps[11] = '2026-08-01T20:00:00Z';
    await p.scan('84920'); await p.verdict('ok'); await p.click('#undoBtn'); await p.waitForTimeout(4000);
    assert.equal(b.rows[0].checked_in, true); assert.ok(b.posts.every((x) => !x.undo)); return p;
  },
  async 'guest list: search, one-tap check-in, two-tap undo'() {
    const b = backend(), p = await phone(b); await p.up(); await p.click('[data-go=guests]');
    await p.fill('#q', 'amara@'); assert.equal(await p.locator('#guests li').count(), 1);
    await p.click('#guests .tog'); await p.waitForTimeout(700); assert.equal(b.rows[0].checked_in, true);
    await p.evaluate(() => document.getElementById('sheet').click()); await p.click('#guests .tog'); assert.equal(b.rows[0].checked_in, true); await p.click('#guests .tog'); await p.waitForTimeout(500);
    assert.equal(b.rows[0].checked_in, false); return p;
  },
  async 'hostile guest name stays text; no phone number stored'() {
    const b = backend(), p = await phone(b); await p.up(); await p.scan('84924'); assert.match(await p.verdict('ok'), /<img/); await p.click('[data-go=guests]'); await p.waitForTimeout(200);
    assert.equal(await p.evaluate(() => window.pwned), undefined);
    const dump = await p.evaluate(() => new Promise((res) => { const o = indexedDB.open('plug-door'); o.onsuccess = () => { const g = o.result.transaction('kv').objectStore('kv').getAll(); g.onsuccess = () => res(JSON.stringify(g.result)); }; }));
    assert.match(dump, /Amara/); assert.doesNotMatch(dump, /555-0100/); return p;
  },
  async 'sign-in: wrong password, then right; never a WordPress page'() {
    const b = backend(); b.loggedIn = false; const p = await phone(b); await p.waitForSelector('form');
    assert.doesNotMatch(await p.content(), /wp-login|wp-admin/);
    await p.fill('[name=u]', 'rita'); await p.fill('[name=p]', 'nope'); await p.click('form button'); await p.waitForFunction(() => document.querySelector('.err').textContent);
    await p.fill('[name=p]', 'right-pass'); await p.click('form button'); await p.up(); return p;
  },
  async 'session expires mid-event: scans are kept and sent after sign-in'() {
    const b = backend(), p = await phone(b); await p.up(); b.loggedIn = false;
    await p.scan('84920'); await p.verdict('ok'); await p.clear(); assert.match(await p.locator('#statusText').innerText(), /1/);
    await p.click('#eventBtn'); await p.fill('[name=u]', 'rita'); await p.fill('[name=p]', 'right-pass'); await p.click('form button'); await p.up();
    await p.waitForTimeout(600); assert.equal(b.rows[0].checked_in, true); return p;
  },
  async 'another person signs in: the old guest list is gone'() {
    const b = backend(), p = await phone(b); await p.up(); await p.waitForTimeout(300);
    b.me = { name: 'Zed', email: 'zed@example.com' }; b.rows = [{ ...b.rows[0], name: 'New List' }];
    await p.reload(); await p.up(); await p.waitForTimeout(500); await p.click('[data-go=guests]'); assert.doesNotMatch(await p.locator('#guests').innerText(), /Kofi/); return p;
  },
  async 'French, and no sideways scroll on a small phone'() {
    const b = backend(), p = await phone(b, { w: 320, h: 568 }); await p.up(); await p.click('#langBtn');
    await p.scan('84920'); assert.match(await p.verdict('ok'), /Billet VIP/); await p.clear();
    for (const v of ['scan', 'guests', 'stats']) { await p.click(`[data-go=${v}]`); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), v); assert.doesNotMatch(await p.locator('#v-' + v).innerText(), /undefined|null|NaN/); }
    return p;
  },
  async 'a real QR code through a real camera stream'() {
    const b = backend(), p = await phone(b, { camera: 'real' }); await p.up();
    assert.match(await p.verdict('ok'), /Amara Ndiaye/); return p;
  },
  async 'training mode never calls the ticket server'() {
    const b = backend(); let hits = 0; const h = b.handle; b.handle = (r) => { hits++; return h(r); };
    const p = await phone(b, { url: '/door/?demo=1' }); await p.up(); assert.match(await p.head(), /488 \/ 842 Checked In \(58%\)/);
    await p.locator('#train button').first().click(); assert.match(await p.verdict('ok'), /Amara Ndiaye[\s\S]*VIP Ticket • Table 4[\s\S]*All-White Mandatory/); assert.equal(hits, 0); return p;
  },
};

(async () => {
  const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURI(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(d || ''); }); });
  await new Promise((r) => server.listen(0, r)); base = 'http://localhost:' + server.address().port;
  /* Film the sample QR for the fake camera. */
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'door-')), png = path.join(tmp, 'q.png'), film = path.join(tmp, 'cam.mjpeg');
  const b0 = await chromium.launch(), pg = await b0.newPage({ viewport: { width: 1280, height: 720 } });
  await pg.setContent(`<body style="margin:0;background:#15120f;display:grid;place-items:center;height:100vh"><div style="background:#ddd;padding:22px;width:260px;transform:rotate(7deg)">${fs.readFileSync(path.join(ROOT, 'door/demo-qr.svg'), 'utf8')}</div>`);
  await pg.screenshot({ path: png }); await b0.close();
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-loop', '1', '-i', png, '-t', '1', '-r', '10', '-vf', 'boxblur=1:1', '-pix_fmt', 'yuvj420p', '-q:v', '5', film]);
  browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + film] });
  const only = process.argv[2];
  for (const [name, fn] of Object.entries(tests)) {
    if (only && !name.includes(only)) continue;
    let p; try { p = await fn(); assert.deepEqual(p.errors, []); console.log('ok  ', name); } catch (e) { failed++; console.log('FAIL', name, '\n    ', String(e.message).split('\n').slice(0, 12).join('\n     ')); }
    for (const c of browser.contexts()) await c.close();
  }
  await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true });
  process.exit(failed ? 1 : 0);
})();
