/* node partner-portal/build.mjs  ->  public/portal-partner.html (live) and partner-portal/dist/sample.html (sample data).
   One self-contained file each: on *.plugservices.ca the catch-all rewrite swallows asset paths, so nothing may load by relative URL. */
import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs';
const at = p => new URL(p, import.meta.url), src = f => read(at('src/' + f), 'utf8');
const js = ['lib.js','i18n.js','map.js','demo.js','app.js'].map(src).join('\n');
if (js.includes('</script')) throw new Error('script source contains </script');
const css = src('styles.css').replace('FONT_URL', () => 'data:font/woff2;base64,' + read(at('src/font.woff2')).toString('base64'));
const page = src('index.html').replace('/*STYLES*/', () => css).replace('/*SCRIPT*/', () => js);
const meta = '<meta name="claude:search" content="Bilingual English and French self-serve dashboard for local businesses that sponsor city event pages and photo-gallery emails. Shows impressions, clicks, a live ad preview, manual renewal with no auto-billing, ad editing, a city map and support. Dark charcoal and gold, with sample data. Also: partner portal, sponsor dashboard, advertiser portal.">';
write(at('../public/portal-partner.html'), page.replace('<!--SEARCH_META-->\n', ''));
mkdirSync(at('dist'), {recursive:true});
write(at('dist/sample.html'), page.replace('<!--SEARCH_META-->', meta).replace('data-mode="live"', 'data-mode="demo"'));
console.log('built', Math.round(page.length/1024) + ' KB');
