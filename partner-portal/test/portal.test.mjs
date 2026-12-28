/* node --test partner-portal/test/   (needs Playwright + Chromium; run build.mjs first) */
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const LIVE = read('../../public/portal-partner.html'), SAMPLE = read('../dist/sample.html');
const ORIGIN = 'https://plugservices.ca/partner';
let browser; before(async () => { browser = await pw.chromium.launch(); }); after(() => browser.close());

async function open({html = LIVE, query = '', hash = '', size = [1440, 900], api = {}} = {}) {
  const ctx = await browser.newContext({viewport:{width:size[0], height:size[1]}, locale:'en-CA', timezoneId:'America/Edmonton'}), page = await ctx.newPage(), calls = [], errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', async r => {
    const q = r.request(), u = new URL(q.url());
    if (u.href.startsWith(ORIGIN)) return r.fulfill({contentType:'text/html', body:html});
    if (u.pathname.includes('/plug/v1/partner')) {
      const path = u.pathname.split('/partner')[1], h = {'access-control-allow-origin':'https://plugservices.ca', 'access-control-allow-credentials':'true', 'access-control-allow-headers':'content-type,idempotency-key'};
      if (q.method() === 'OPTIONS') return r.fulfill({status:204, headers:h});
      calls.push({path, body:q.postData(), headers:q.headers()}); const a = api[path]; if (!a) return r.abort();
      return r.fulfill({status:a.status || 200, headers:h, contentType:'application/json', body:JSON.stringify(a.body ?? {})});
    }
    if (u.hostname === 'checkout.stripe.com') return r.fulfill({contentType:'text/html', body:'stripe'});
    return r.abort();
  });
  await page.goto(ORIGIN + query + hash); await page.waitForFunction(() => !document.querySelector('.pulse'));
  return {page, calls, errors, done:() => ctx.close()};
}
/* Each width in both languages, four pages at a time. */
async function each(widths, fn) { const jobs = widths.flatMap(w => [[w,'en'],[w,'fr']]); await Promise.all(Array.from({length:4}, async () => { while (jobs.length) await fn(...jobs.shift()); })); }
const soon = n => { const d = new Date(Date.now() + n*864e5); return new Intl.DateTimeFormat('en-CA', {timeZone:'America/Edmonton'}).format(d); };
const account = (o = {}) => ({partner:{name:'Test Shop'}, plan:{price_cents:1900, ends_on:soon(12), cities:['calgary']}, updated_at:new Date().toISOString(),
  creative:{logo:'', url:'https://example.com', tagline_en:'A', tagline_fr:'B', pending:null}, placements:[{id:'7', type:'event_page', city:'calgary', status:'live', ends_on:soon(12), views:100, clicks:4, daily:[]}], ...o});

test('both languages define the same strings', () => {
  const I = new Function(read('../src/i18n.js') + ';return I18N')();
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'object' ? keys(v, p+k+'.') : [p+k]);
  assert.deepEqual(keys(I.fr).sort(), keys(I.en).sort());
  const vars = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join();
  const at = (o, k) => k.split('.').reduce((x, p) => x[p], o);
  for (const k of keys(I.en)) assert.equal(vars(at(I.fr, k)), vars(at(I.en, k)), k);
  const used = [...read('../src/app.js').matchAll(/\b[tT]\('([\w.]*\w)'(?!\s*\+)/g)].map(m => m[1]);
  for (const k of used) assert.ok(at(I.en, k), 'missing ' + k);
});

test('months clamp to the end of short months, and renewals never lose days', () => {
  const L = new Function(read('../src/lib.js') + ';return {addMonths,isoDate,extendFrom,addDays,startOfDay,httpsUrl,stripeUrl}')();
  assert.equal(L.isoDate(L.addMonths(new Date(2027,0,31), 1)), '2027-02-28');
  assert.equal(L.isoDate(L.addMonths(new Date(2026,11,31), 6)), '2027-06-30');
  const now = L.startOfDay(new Date()), ends = L.addDays(now, 12), gone = L.addDays(now, -20);
  assert.equal(L.extendFrom(L.isoDate(ends), 1), L.isoDate(L.addMonths(ends, 1)));
  assert.equal(L.extendFrom(L.isoDate(gone), 1), L.isoDate(L.addMonths(now, 1)));
  for (const bad of ['javascript:alert(1)','http://a.ca','a.ca','https://localhost','https://u:p@a.ca']) assert.equal(L.httpsUrl(bad), null, bad);
  assert.equal(L.stripeUrl('https://checkout.stripe.com.evil.ca/x'), null);
});

test('sample account adds up', async () => {
  const s = await open({html:SAMPLE});
  const r = await s.page.evaluate(() => { const a = demoAccount(), S = (l, k) => l.reduce((x, y) => x + y[k], 0); return {v:S(a.placements,'views'), c:S(a.placements,'clicks'), days:a.placements.every(p => p.daily.length === 30 && S(p.daily,'views') === p.views && S(p.daily,'clicks') === p.clicks), city:a.plan.cities.every(c => S(a.events.filter(e => e.city === c),'clicks') <= S(a.placements.filter(p => p.city === c),'clicks'))}; });
  assert.deepEqual(r, {v:28450, c:1142, days:true, city:true}); await s.done();
});

test('no view overflows sideways, in either language', async () => {
  await each([360, 390, 768, 1024, 1100, 1280, 1440, 1920], async (w, l) => {
    const s = await open({html:SAMPLE, query:'?lang='+l, size:[w, 900]});
    for (const v of ['overview','placements','assets','billing','reach','support']) {
      await s.page.evaluate(h => { location.hash = h; }, v); await s.page.waitForTimeout(30);
      const o = await s.page.evaluate(() => { const vw = document.documentElement.clientWidth, bad = [...document.querySelectorAll('.top *, main *')].filter(e => !e.closest('.sr,.menu,svg,thead,.scroll') && e.getBoundingClientRect().right > vw + 1).map(e => e.className || e.tagName); return [document.documentElement.scrollWidth - vw, bad.slice(0,3)]; });
      assert.deepEqual(o, [0, []], `${w} ${l} ${v}`);
    }
    assert.deepEqual(s.errors, []); await s.done();
  });
});

test('text fits inside every pill, button and headline figure', async () => {
  await each([360, 390, 768, 1100, 1280, 1330, 1440, 1600], async (w, l) => {
    const s = await open({html:SAMPLE, query:'?lang='+l, size:[w, 900]});
    const bad = await s.page.evaluate(() => [...document.querySelectorAll('.pill,.btn,.seg button,.side a,.kpi .v,.opt span')].filter(e => e.offsetParent && getComputedStyle(e).visibility !== 'hidden' && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent));
    assert.deepEqual(bad, [], w + ' ' + l); await s.done();
  });
});

test('row expands to a chart, by keyboard', async () => {
  const s = await open({html:SAMPLE}); await s.page.focus('[data-row=p1] .exp'); await s.page.keyboard.press('Enter');
  assert.equal(await s.page.getAttribute('[data-row=p1] .exp', 'aria-expanded'), 'true');
  await s.page.focus('[data-chart] svg'); await s.page.keyboard.press('ArrowLeft'); assert.ok(await s.page.isVisible('.tip')); await s.done();
});

test('sample renewal extends from the current end date', async () => {
  const s = await open({html:SAMPLE}); await s.page.check('[name=term][value="3"]', {force:true}); const end = await s.page.textContent('#newEnd');
  await s.page.click('[data-pay=card]'); await s.page.click('#sim'); assert.match(await s.page.textContent('#toast'), new RegExp(end)); assert.equal(s.calls.length, 0); await s.done();
});

test('a placement already running cannot be bought twice', async () => {
  const s = await open({html:SAMPLE}); await s.page.click('[data-act=new]'); await s.page.selectOption('#f-city', 'calgary');
  assert.equal(await s.page.locator('dialog [name=type]:not([disabled])').count(), 0); assert.equal(await s.page.locator('dialog [data-go]').count(), 0);
  await s.page.selectOption('#f-city', 'ottawa'); await s.page.click('[data-go=included]'); assert.match(await s.page.textContent('.stack'), /Pending Review/); await s.done();
});

test('edit form rejects bad links and small or wrong files, then goes to review', async () => {
  const s = await open({html:SAMPLE}); await s.page.click('[data-act=edit]');
  await s.page.fill('#f-url', 'javascript:alert(1)'); await s.page.click('#edit .gold'); assert.match(await s.page.textContent('#e-url'), /https/);
  const png = async n => Buffer.from(await s.page.evaluate(n => { const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').fillRect(0,0,n,n); return c.toDataURL().split(',')[1]; }, n), 'base64');
  const put = (name, mimeType, buffer) => s.page.setInputFiles('#f-logo', {name, mimeType, buffer});
  await put('a.svg', 'image/svg+xml', Buffer.from('<svg/>')); await s.page.waitForFunction(() => /PNG/.test(document.querySelector('#e-logo').textContent));
  await put('b.png', 'image/png', await png(50)); await s.page.waitForFunction(() => /200/.test(document.querySelector('#e-logo').textContent));
  await put('c.png', 'image/png', await png(240)); await s.page.waitForFunction(() => document.querySelector('#ep .spot img').src.startsWith('blob:'));
  await s.page.fill('#f-url', 'https://example.com/book'); await s.page.click('#edit .gold'); await s.page.waitForSelector('dialog', {state:'detached'});
  assert.match(await s.page.textContent('.under p'), /in review/); assert.deepEqual(s.errors, []); await s.done();
});

test('live: signed out, no plan and server failure each get their own screen, never sample data', async () => {
  for (const [api, re] of [[{'/account':{status:401}}, /Sign in to your partner portal/], [{'/account':{body:{logged_in:false}}}, /Sign in to your/], [{'/account':{status:404, body:{code:'no_partner'}}}, /No partner account/], [{'/account':{status:404, body:{code:'rest_no_route'}}}, /not available/], [{}, /not available/]]) {
    const s = await open({api}), txt = await s.page.textContent('#app'); assert.match(txt, re); assert.doesNotMatch(txt, /Afro-Beauty|28,450/); await s.done();
  }
});

test('live: account text is escaped', async () => {
  const s = await open({api:{'/account':{body:account({partner:{name:'<img src=x onerror="window.pwn=1">'}})}}}); await s.page.waitForTimeout(100);
  assert.equal(await s.page.evaluate(() => window.pwn), undefined); assert.match(await s.page.textContent('.who'), /<img/); await s.done();
});

test('live: card sends an idempotency key, no price, and only opens Stripe', async () => {
  const ok = await open({api:{'/account':{body:account()}, '/checkout':{body:{checkout_url:'https://checkout.stripe.com/c/x'}}}});
  await ok.page.click('[data-pay=card]'); await ok.page.waitForURL('https://checkout.stripe.com/**');
  const c = ok.calls.find(x => x.path === '/checkout'); assert.ok(c.headers['idempotency-key']); assert.deepEqual(JSON.parse(c.body), {purpose:'renewal', method:'card', months:1, lang:'en'}); await ok.done();
  const bad = await open({api:{'/account':{body:account()}, '/checkout':{body:{checkout_url:'https://evil.example.com/'}}}});
  await bad.page.click('[data-pay=card]'); await bad.page.waitForFunction(() => /did not go through/.test(document.querySelector('#toast').textContent)); assert.ok(bad.page.url().startsWith(ORIGIN)); await bad.done();
});

test('live: e-Transfer does not extend the plan', async () => {
  const s = await open({hash:'#billing', api:{'/account':{body:account()}, '/checkout':{body:{send_to:'pay@example.com', reference:'PLUG-1', amount_cents:1995}}}}), end = await s.page.textContent('#newEnd');
  await s.page.click('[data-pay=etransfer]'); await s.page.waitForSelector('dialog .copy'); assert.match(await s.page.textContent('dialog'), /19\.95/); await s.page.click('dialog .gold');
  assert.equal(await s.page.textContent('#newEnd'), end); assert.match(await s.page.textContent('main'), /Awaiting transfer/); await s.done();
});
