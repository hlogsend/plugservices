// node passbook/build.mjs && node passbook/test/run.mjs   Needs playwright; decodes the QR codes too when jsqr is installed.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(process.env.NODE_TOOLS ? process.env.NODE_TOOLS + '/' : import.meta.url);
const { chromium } = createRequire(import.meta.url)('playwright');
let jsqrSrc = null; try { jsqrSrc = readFileSync(require.resolve('jsqr'), 'utf8'); } catch { console.log('note: jsqr not installed, QR decoding is skipped'); }
const dist = new URL('../dist/', import.meta.url), html = (f) => readFileSync(new URL(f, dist), 'utf8');
let pass = 0; const fails = [];
const ok = (name, v, extra = '') => { if (v) pass++; else { fails.push(name); console.log('FAIL', name, extra); } };
const browser = await chromium.launch();

async function decode(p, sel) {
  if (!jsqrSrc) return null;
  const png = (await p.locator(sel).first().screenshot()).toString('base64');
  const q = await browser.newPage(); await q.addScriptTag({ content: jsqrSrc });
  const r = await q.evaluate(async (b) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height); const o = jsQR(d.data, d.width, d.height); return o && o.data; }, png);
  await q.close(); return r;
}
/* Geometry every view must satisfy: no sideways scroll, no control under 44px, no label spilling out of its button. */
const layout = (p) => p.evaluate(() => {
  const out = [], vis = (e) => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden'; };
  if (document.documentElement.scrollWidth > innerWidth) out.push('page scrolls sideways ' + document.documentElement.scrollWidth);
  document.querySelectorAll('button,a.btn,input:not([type=checkbox]),select').forEach((e) => {
    if (!vis(e) || e.closest('.lang')) return; const r = e.getBoundingClientRect();
    if (r.height < 43.5) out.push('short ' + r.height + ' ' + e.textContent.slice(0, 30));
    if (e.tagName !== 'INPUT' && e.scrollWidth > e.clientWidth + 1) out.push('spills ' + e.textContent.slice(0, 40));
    if (r.right > innerWidth + 1 || r.left < -1) out.push('off screen ' + e.textContent.slice(0, 30));
  });
  const b = document.querySelector('.top .brand span'), l = document.querySelector('.top .lang');
  if (b && l && b.getBoundingClientRect().right + 3 > l.getBoundingClientRect().left) out.push('wordmark touches the language switch');
  document.querySelectorAll('body *').forEach((e) => { if (vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest('svg') && parseFloat(getComputedStyle(e).fontSize) < 11) out.push('tiny text ' + e.textContent.slice(0, 20)); });
  return out;
});
async function open(w, h, file = 'preview.html', opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, permissions: ['clipboard-read', 'clipboard-write'], ...opts.ctx });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && p.errs.push(m.text()));
  await ctx.route('**/*', opts.route || ((r) => r.request().url() === 'https://guest.test/' ? r.fulfill({ contentType: 'text/html', body: html(file) }) : r.abort()));
  return p;
}
const demo = async (w, h) => { const p = await open(w, h); await p.goto('https://guest.test/'); await p.waitForSelector('.pass'); return p; };

/* ---- 1. every view, both languages, eight widths ---- */
await Promise.all([[320, 640], [360, 740], [390, 844], [600, 900], [820, 1100], [1024, 768], [1280, 800], [1440, 900], [2000, 1127]].map(async ([w, h]) => {
  const p = await demo(w, h);
  for (const lang of ['en', 'fr']) {
    await p.click('#lang-' + lang);
    for (const v of ['tickets', 'saved', 'organizers', 'photos', 'orders', 'profile']) {
      await p.evaluate((x) => { location.hash = x; }, v); await p.waitForTimeout(40);
      const bad = await layout(p); ok(`layout ${w} ${lang} ${v}`, !bad.length, bad.slice(0, 5).join(' | '));
    }
  }
  await p.click('#lang-en'); await p.evaluate(() => { location.hash = 'tickets'; });
  for (const a of ['[data-act=move]', '#receipt-t1', '[data-act=wallet]', '#bulk', '#share', '.ph']) { await p.locator(a).first().click(); await p.waitForTimeout(40); const bad = await layout(p); ok(`dialog ${w} ${a}`, !bad.length, bad.join(' | ')); await p.keyboard.press('Escape'); }
  ok('no errors ' + w, !p.errs.length, p.errs.join()); await p.context().close();
}));

/* ---- 2. preview behaviour ---- */
async function preview() {
  const p = await demo(1440, 900), txt = (s) => p.locator(s).first().innerText();
  const body = await txt('#app');
  for (const s of ['Welcome back, Amara!', 'Your Cultural Passbook', '2 Upcoming Tickets', '6 Organizers Followed', '4 Photo Galleries Ready', 'Next Event • In 2 Days', 'Calgary All-White Summer Gala', 'Sat, Aug 12', '8:00 PM MT', 'Calgary Grand Hall', 'VIP Ticket • Table 4', 'All-White Mandatory', '#PLG-84920', 'Sat, Sep 02', '6:00 PM ET', 'Shaw Centre • Ottawa, ON', 'General Admission', 'Gallery Sponsored by', 'Afro-Beauty Hub', '12.4K views', 'Sat, Aug 19', '11:30 AM', '$35 CAD', 'Fri, Aug 25', '7:30 PM', '$25 CAD', 'New Event Announced!', 'Active Promoter', 'Annual Festival Host', 'Near Me: Calgary, AB', 'Amara N.', 'PlugServices Support']) ok('shows ' + s, body.replace(/\s+/g, ' ').includes(s));
  const want = 'https://organizer.plugservices.ca/?checkin=PLG-84920';
  if (jsqrSrc) ok('card QR decodes', await decode(p, '#qr-t1 .qr') === want);
  await p.click('#qr-t1'); ok('door screen is pure white', await p.evaluate(() => getComputedStyle(document.getElementById('qrs')).backgroundColor === 'rgb(255, 255, 255)' && document.getElementById('qrs').getBoundingClientRect().width === innerWidth));
  if (jsqrSrc) ok('door QR decodes', await decode(p, '#qrs .qr') === want);
  await p.keyboard.press('Escape'); ok('Escape returns focus to the code', await p.evaluate(() => document.activeElement.id === 'qr-t1'));
  await p.click('#move-t1'); await p.click('#dlg [type=submit]'); ok('name is required', (await txt('#dlg .msg')).includes('name'));
  await p.fill('#mv-name', '<b>Zoë</b>'); await p.fill('#mv-email', 'nope'); await p.click('#dlg [type=submit]'); ok('email is checked', (await txt('#dlg .msg')).includes('full email'));
  await p.fill('#mv-email', 'AMARA@example.com'); await p.click('#dlg [type=submit]'); ok('own email refused', (await txt('#dlg .msg')).includes('your own'));
  await p.fill('#mv-email', 'zoe@example.com'); await p.click('#dlg [type=submit]'); await p.click('[data-act=moveback]'); ok('going back keeps the entries', await p.inputValue('#mv-email') === 'zoe@example.com');
  await p.click('#dlg [type=submit]'); await p.click('#mv-go'); await p.waitForSelector('.codes');
  ok('transfer shows old and new code', /#PLG-84920[\s\S]*#PLG-9\d{4}/.test(await txt('.codes'))); ok('names are escaped', await p.locator('#dlg b b, #app b b').count() === 0);
  await p.click('#dlg .btn.gold'); ok('old code is disabled', await p.locator('#qr-t1').isDisabled()); ok('next ticket becomes the gold one', (await txt('.pass.next h3')).includes('Afrobeats')); ok('ticket count drops', (await txt('#nav-tickets .count')) === '1');
  await p.click('#fol-o1'); ok('unfollow', await p.getAttribute('#fol-o1', 'aria-pressed') === 'false' && (await txt('#nav-organizers .count')) === '5'); await p.click('#fol-o1');
  await p.click('#save-gospel-brunch'); await p.click('#nav-saved'); ok('saved list', await p.locator('.ev').count() === 2);
  await p.click('#loc1'); await p.click('[data-act=city][data-v=Ottawa]'); await p.click('#nav-tickets'); ok('city changes the picks', (await txt('#h-rec')).includes('Ottawa') && (await txt('.evs')).includes('Capital Gospel'));
  await p.click('#loc1'); await p.click('[data-act=city][data-v=Vancouver]'); ok('empty city is honest', (await txt('.row.b')).includes('Nothing new listed in Vancouver'));
  await p.click('#bell'); ok('notifications open', await p.locator('#pop button').count() >= 3); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Escape'); ok('Escape closes menu to the bell', await p.evaluate(() => document.activeElement.id === 'bell')); ok('bell dot clears', await p.locator('#bell .dot').count() === 0);
  await p.click('#receipt-t2').catch(() => {}); await p.keyboard.press('Escape');
  await p.click('#share'); await p.click('[data-act=copylink]'); ok('copies the link', (await p.evaluate(() => navigator.clipboard.readText())).endsWith('g=calgary-summer-brunch')); await p.keyboard.press('Escape');
  await p.click('.mem .ph'); await p.keyboard.press('ArrowLeft'); ok('lightbox wraps', (await txt('.lb .bar span')) === '6 / 6'); await p.keyboard.press('Escape');
  await p.click('#lang-fr'); ok('French', (await txt('h1')) === 'Bon retour, Amara !' && await p.evaluate(() => document.documentElement.lang === 'fr'));
  await p.click('#nav-profile'); await p.click('[data-form=prefs] [type=submit]'); await p.waitForSelector('.msg.ok');
  await p.goBack(); ok('browser Back works', await p.locator('.pass').count() === 2);
  ok('preview has no errors', !p.errs.length, p.errs.join()); await p.context().close();
}

/* ---- 3. live build against a stub of the real endpoints ---- */
const soon = (n) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Edmonton' }).format(new Date(Date.now() + n * 864e5));
const ME = { email: 'guest@example.com', name: 'Sam Guest', tickets: [
  { attendee: 7, ticket_no: 'T-7', code: 'A7&x=1', type: 'Regular', event: 'Real &amp; Gala', event_link: 'https://tickets.plugservices.ca/eve/real/', date: soon(3), time: '18:30', venue: 'Hall <img src=x onerror=window.pwned=1>', image: '', checked_in: false },
  { attendee: 8, ticket_no: 'T-8', code: 'A8', type: 'Regular', event: 'Real &amp; Gala', event_link: 'https://tickets.plugservices.ca/eve/real/', date: soon(3), time: '18:30', venue: 'Hall', image: '', checked_in: false },
  { attendee: 5, ticket_no: 'T-5', code: 'A5', type: 'Regular', event: 'Old Night', event_link: 'https://tickets.plugservices.ca/eve/old/', date: '2026-01-02', time: '20:00', venue: 'Hall', checked_in: true }],
  orders: [{ no: 991, date: '2026-12-01', total: 'CAD 45.00', status: 'Completed', items: '2 × Real &amp; Gala' }], follows: [{ id: 3, name: 'Org One', page: 'https://plugservices.ca/organizer/org-one', since: '2026-11-01', unfollow: '12.' + 'a'.repeat(32) }] };
const FEED = [{ id: 1, slug: 'real', link: 'https://tickets.plugservices.ca/eve/real/', title: { rendered: 'Real &#038; Gala' }, plug_event: { event_start_datetime: soon(3) + ' 18:30:00', mep_city: 'Calgary', mep_time_zone_display: 'America/Edmonton', tiers: [{ price: 20 }], plug_status: 'scheduled' } },
  { id: 2, slug: 'pick', link: 'https://tickets.plugservices.ca/eve/pick/', title: { rendered: 'City Pick' }, plug_event: { event_start_datetime: soon(9) + ' 19:00:00', mep_city: 'Calgary', mep_time_zone_display: 'America/Edmonton', mep_org: ['Org One'], tiers: [{ price: 12.5 }, { price: 30 }], plug_status: 'scheduled' } },
  { id: 3, slug: 'gone', link: 'https://tickets.plugservices.ca/eve/gone/', title: { rendered: 'Cancelled Pick' }, plug_event: { event_start_datetime: soon(9) + ' 19:00:00', mep_city: 'Calgary', tiers: [], plug_status: 'cancelled' } }];
function server(over = {}) {
  const log = [], cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  const route = (r) => {
    const q = r.request(), u = new URL(q.url()), body = q.postData() ? JSON.parse(q.postData()) : null;
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (u.host === 'guest.test') return u.pathname === '/' ? r.fulfill({ contentType: 'text/html', body: html('portal-guest.html') }) : r.fulfill({ contentType: 'text/javascript', body: '' });
    const path = u.pathname.replace('/wp-json/plug/v1', ''); log.push({ path, m: q.method(), body, key: q.headers()['x-plug-guest'], q: u.search });
    const all = { '/api/events': FEED, '/portal/guest-me': ME, '/portal/guest-claim': { ...ME, session: 'sess', expires: new Date(Date.now() + 864e5).toISOString() }, '/portal/guest': { ok: true }, '/portal/saved': { saved: ['pick'] }, '/portal/prefs': { newsletter: true, city: 'Calgary', follow_emails: false }, '/galleries': { galleries: [{ slug: 'old-night', title: 'Old Night', date: '2026-01-02', city: 'Calgary', photos: 40, cover: 'https://x.test/c.jpg', event_url: 'https://tickets.plugservices.ca/eve/old/', counts: { views: 1500 }, sponsor: { name: 'Sponsor', url: 'javascript:alert(1)', logo: '' } }] }, '/gallery/old-night': { access: false, items: Array.from({ length: 6 }, (_, i) => ({ type: 'image', thumb: `https://x.test/${i}.jpg`, alt: 'p' })) }, '/portal/transfer-request': { ok: true, message: 'Check your email to confirm.' }, '/portal/transfer-confirm': { ok: true, to_name: 'Pat' }, '/follow/unfollow': { ok: true }, '/portal/guest-logout': { ok: true }, ...over };
    const a = all[path]; if (a === 'down') return r.abort(); if (typeof a === 'number') return r.fulfill({ status: a, headers: cors, json: { code: 'x' } });
    return a ? r.fulfill({ headers: cors, json: a }) : r.fulfill({ status: 404, headers: cors, json: {} });
  };
  return { log, route };
}
async function live(url, over, session) {
  const s = server(over), p = await open(1440, 900, '', { route: s.route }); p.log = s.log;
  if (session) await p.context().addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('plug_guest', JSON.stringify({ s: 'sess', exp: new Date(Date.now() + 864e5).toISOString(), email: 'guest@example.com' })); localStorage.setItem('plug_tix_cache', JSON.stringify({ email: 'guest@example.com', name: 'Sam Guest', saved_at: new Date().toISOString(), tickets: [{ event: 'Cached Gala', date: '2099-01-01', time: '19:00', code: 'C1', attendee: 1, type: 'Regular' }] })); } });
  await p.goto('https://guest.test/' + url); return p;
}
async function liveMain() {
  let p = await live(''); await p.fill('#g-email', 'guest@example.com'); await p.click('[type=submit]'); await p.waitForSelector('text=Check your inbox');
  ok('sign-in asks for a link', p.log.some((x) => x.path === '/portal/guest' && x.body.email === 'guest@example.com')); await p.context().close();

  p = await live('?token=abc'); await p.waitForSelector('.pass'); const b = (await p.innerText('#app')).replace(/\s+/g, ' ');
  ok('token leaves the address bar', !p.url().includes('token')); ok('session is kept', await p.evaluate(() => JSON.parse(localStorage.plug_guest).s === 'sess'));
  ok('entities become text', b.includes('Real & Gala') && !b.includes('&amp;')); ok('markup stays inert', !await p.evaluate(() => window.pwned)); ok('days counted', b.includes('In 3 Days') && b.includes('6:30 PM MT'));
  ok('no sample data', !/Amara|PLG-|Afro-Beauty|Sample data/.test(html('portal-guest.html'))); ok('no wallet or bulk button before they exist', await p.locator('[data-act=wallet],[data-act=bulk]').count() === 0);
  ok('picks skip cancelled and already-booked events', (await p.innerText('.row.b .evs')).includes('City Pick') && !/Cancelled|Real/.test(await p.innerText('.row.b .evs')) && b.includes('From $12.50 CAD'));
  ok('past event gallery is matched', b.includes('Photos from “Old Night” are ready!') && b.includes('1.5K views')); ok('unsafe sponsor link dropped', await p.locator('a[href^="javascript"]').count() === 0);
  if (jsqrSrc) ok('live QR payload', await decode(p, '#qr-t7 .qr') === 'https://organizer.plugservices.ca/?checkin=A7%26x%3D1');
  await p.click('#qr-t7'); ok('two tickets page at the door', (await p.innerText('.pg')).includes('1 of 2')); await p.click('#qn'); ok('second code', (await p.innerText('.code')) === '#A8'); await p.keyboard.press('Escape');
  await p.click('#move-t7'); ok('live wording is the email confirmation', (await p.innerText('#dlg .warn')).includes('Nothing changes until you click')); await p.fill('#mv-name', 'Pat'); await p.fill('#mv-email', 'pat@example.com'); await p.click('#dlg [type=submit]'); await p.waitForSelector('text=Check your email to confirm.');
  ok('transfer request body', JSON.stringify(p.log.find((x) => x.path === '/portal/transfer-request').body) === JSON.stringify({ code: 'A7&x=1', from_email: 'guest@example.com', to_email: 'pat@example.com', to_name: 'Pat' })); ok('ticket is not marked moved', await p.locator('.moved').count() === 0); await p.keyboard.press('Escape');
  await p.click('#fol-o3'); await p.waitForTimeout(100); const u = p.log.find((x) => x.path === '/follow/unfollow'); ok('unfollow key', u.body.f === '12' && u.body.t === 'a'.repeat(32));
  await p.click('#save-pick'); await p.waitForTimeout(100); const sv = p.log.find((x) => x.path === '/portal/saved' && x.m === 'POST'); ok('save toggles off with the session key', sv.body.slug === 'pick' && sv.body.on === false && sv.key === 'sess');
  await p.click('#receipt-t7'); ok('receipt matched to its order', (await p.innerText('.rc')).includes('991')); await p.keyboard.press('Escape');
  ok('live has no errors', !p.errs.length, p.errs.join()); await p.click('#me'); await p.click('#pop [data-act=out]'); await p.waitForSelector('#g-email'); ok('sign out clears the device', await p.evaluate(() => !localStorage.plug_guest && !localStorage.plug_tix_cache)); await p.context().close();
}
const edge = [
  async () => { const p = await live('', { '/portal/guest-me': 503 }, true); await p.waitForSelector('.pass'); ok('server failure keeps the saved tickets', (await p.innerText('#app')).includes('Cached Gala') && (await p.innerText('#app')).includes('offline') && await p.evaluate(() => !!localStorage.plug_guest)); await p.context().close(); },
  async () => { const p = await live('', { '/portal/guest-me': 401 }, true); await p.waitForSelector('#g-email'); ok('a refusal signs out', await p.evaluate(() => !localStorage.plug_tix_cache) && (await p.innerText('#app')).includes('signed out')); await p.context().close(); },
  async () => { const p = await live('?token=old', { '/portal/guest-claim': 403 }); await p.waitForSelector('#g-email'); ok('expired link says so', (await p.innerText('#app')).includes('expired')); await p.context().close(); },
  async () => { const p = await live('?transfer=tok&t=7'); await p.waitForSelector('#g-email'); const c = p.log.find((x) => x.path === '/portal/transfer-confirm'); ok('transfer link confirms', c.body.token === 'tok' && c.body.attendee_id === 7 && (await p.innerText('#app')).includes('Pat now has the ticket')); await p.context().close(); },
  async () => { const p = await live('?e=a%40b.ca&t=k'); await p.waitForSelector('[data-form=prefs]'); await p.click('[type=submit]'); await p.waitForSelector('.msg.ok'); ok('newsletter link opens preferences', p.log.filter((x) => x.path === '/portal/prefs').every((x) => x.q === '?e=a%40b.ca&t=k')); await p.context().close(); },
  async () => { const p = await live('', { '/portal/guest-me': { email: 'n@example.com', name: '', tickets: [], orders: [], follows: [] }, '/galleries': 'down', '/api/events': 'down', '/portal/saved': 'down', '/portal/prefs': 'down' }, true); await p.waitForSelector('.empty'); ok('new guest with every extra down still loads', (await p.innerText('h1')) === 'Welcome back!'); for (const v of ['saved', 'organizers', 'photos', 'orders', 'profile']) await p.click('#nav-' + v); ok('empty views have no errors', !p.errs.length, p.errs.join()); await p.context().close(); },
];
await Promise.all([preview(), liveMain(), ...edge.map((f) => f())].map((x) => x.catch((e) => { fails.push(e.message); console.log('FAIL', e.message.slice(0, 600)); })));
await browser.close();
console.log(`${pass} passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);
