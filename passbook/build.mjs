// Builds the two single-file pages. No dependencies: node passbook/build.mjs
//   dist/portal-guest.html  live portal, talks to the real guest endpoints
//   dist/preview.html       self-contained demo with sample data
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { Script } from 'node:vm';
const here = new URL('./', import.meta.url), src = new URL('src/', here);
const read = (f) => readFileSync(new URL(f, src), 'utf8');
const b64 = (f, type) => `data:${type};base64,` + readFileSync(new URL(f, src)).toString('base64');

const css = read('styles.css').replace('{{FONT}}', () => b64('vendor/plus-jakarta-sans-latin-wght-normal.woff2', 'font/woff2'));
const images = Object.fromEntries(readdirSync(new URL('assets/', src)).sort().map((f) => [f.replace('.webp', ''), b64('assets/' + f, 'image/webp')]));

const PAGES = {
  'portal-guest.html': {
    title: 'My Tickets | PlugServices', api: read('api-live.js'),
    head: `<meta name="description" content="Your PlugServices tickets, entry codes, photos and favourite organizers.">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="/assets/app/icon-192.png">
<link rel="apple-touch-icon" href="/assets/app/icon-192.png">
<link rel="manifest" href="/app.webmanifest">`,
  },
  'preview.html': {
    title: 'PlugServices guest portal', api: read('api-demo.js').replace('{{IMAGES}}', () => JSON.stringify(images)),
    head: '<meta name="claude:search" content="Interactive preview of the PlugServices.ca guest portal, Your Cultural Passbook: digital tickets with full-screen entry codes, ticket transfer, event photo galleries, recommended events and followed organizers, in English and French. Uses sample data.">\n<meta name="robots" content="noindex">',
  },
};
mkdirSync(new URL('dist/', here), { recursive: true });
for (const [file, p] of Object.entries(PAGES)) {
  const js = ['(function () {\n"use strict";', read('vendor/qrcode.js').replace(/\n\(function \(factory\)[\s\S]*$/, '\n'), read('i18n.js'), p.api, read('app.js'), '})();'].join('\n');
  new Script(js, { filename: file }); // stops the build on a syntax error
  if (/<\/script/i.test(js)) throw new Error('script would close early');
  const html = read('index.html').replace('{{TITLE}}', p.title).replace('{{HEAD}}', () => p.head).replace('{{CSS}}', () => css).replace('{{JS}}', () => js);
  if (/\{\{[A-Z]+\}\}/.test(html)) throw new Error('unfilled slot in ' + file);
  writeFileSync(new URL('dist/' + file, here), html);
  console.log(file, Math.round(html.length / 1024) + ' KB');
}
