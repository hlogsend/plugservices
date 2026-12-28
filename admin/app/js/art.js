import { html, raw, date } from './core.js';
import { PATHS, AFRICA } from './icons.js';
import { getLang } from './i18n.js';

export const icon = (n, cls = '') => html`<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${raw(PATHS[n])}</svg>`;
export const logo = () => html`<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12"/><path d="${AFRICA}"/></svg>`;

export const mark = p => html`<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="7" fill="${p.c1}"/><circle cx="20" cy="20" r="14.5" fill="none" stroke="${p.c2}" stroke-width="1.2"/><text x="20" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="${p.c2}">${p.name.replace(/^(Le|La|L’)\s*/, '').split(/[\s-]+/).slice(0, 2).map(w => w[0]).join('')}</text></svg>`;

const PAL = [['#7A1F2B', '#F2B134', '#F6E7C8', '#1D5B4F'], ['#123C4A', '#F07F3C', '#FBE9CF', '#E5B84B'], ['#3B1D4F', '#F25F5C', '#FFE9C9', '#2FA08A'], ['#0F4A3A', '#F2C14E', '#FFF3D9', '#D9482B'], ['#B4431F', '#FBD36B', '#FFF1DA', '#1C2B4A']];
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function wrap(s, max) {
  const lines = ['']; for (const w of s.split(' ')) { const l = lines.length - 1; if ((lines[l] + ' ' + w).trim().length > max && lines[l]) lines.push(w); else lines[l] = (lines[l] + ' ' + w).trim(); }
  return lines;
}
/** A drawn placeholder poster: sun, rays and a woven strip, coloured from the event name. */
export function poster(e, { text = true } = {}) {
  const h = hash(e.name), [bg, sun, ink, alt] = PAL[h % PAL.length], cx = 90 + h % 140;
  const rays = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r = 128 + (i % 2) * 26; return `M${cx + 100 * Math.cos(a)} ${120 + 100 * Math.sin(a)}L${cx + r * Math.cos(a)} ${120 + r * Math.sin(a)}`; }).join('');
  const weave = Array.from({ length: 8 }, (_, i) => { const x = i * 40; return (h >> i) % 2 ? `<path d="M${x} 400l20-40 20 40z" fill="${sun}"/><path d="M${x + 10} 400l10-20 10 20z" fill="${bg}"/>` : `<rect x="${x}" y="360" width="40" height="40" fill="${alt}"/><path d="M${x} 370h40M${x} 380h40M${x} 390h40" stroke="${ink}" stroke-width="3"/>`; }).join('');
  const lines = wrap(e.name, 15), fs = lines.length > 3 ? 27 : 33, y0 = 338 - lines.length * fs * 1.04;
  return html`<svg class="poster" viewBox="0 0 320 ${text ? 400 : 245}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="400" fill="${bg}"/><path d="${rays}" stroke="${sun}" stroke-width="7" stroke-linecap="round"/><circle cx="${cx}" cy="120" r="84" fill="${sun}"/><path d="M${cx - 84} 120a84 84 0 0 0 168 0z" fill="${alt}"/><circle cx="${cx}" cy="120" r="34" fill="${ink}"/>${raw(weave)}${text && html`<rect y="${y0 - fs - 6}" width="320" height="${360 - y0 + fs + 6}" fill="${bg}"/>${lines.map((l, i) => html`<text x="20" y="${y0 + i * fs * 1.04}" font-size="${fs}" font-weight="700" letter-spacing="-.6" fill="${ink}">${l}</text>`)}<text x="20" y="346" font-size="14" font-weight="600" fill="${sun}">${date(e.date, getLang())} · ${e.city}</text>`}</svg>`;
}

/** Smooth area chart. The path uses monotone tangents so it never overshoots the data. */
export function spark(vals, W = 340, H = 80) {
  const lo = Math.min(...vals) * .75, hi = Math.max(...vals), n = vals.length, pad = 6;
  const P = vals.map((v, i) => [i * (W - pad) / (n - 1), pad + (H - pad) * (1 - (v - lo) / (hi - lo))]);
  const s = P.slice(1).map((p, i) => (p[1] - P[i][1]) / (p[0] - P[i][0]));
  const m = P.map((_, i) => i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i]));
  const f = x => x.toFixed(1);
  const line = P.slice(1).reduce((d, p, i) => { const q = P[i], dx = (p[0] - q[0]) / 3; return d + `C${f(q[0] + dx)} ${f(q[1] + m[i] * dx)} ${f(p[0] - dx)} ${f(p[1] - m[i + 1] * dx)} ${f(p[0])} ${f(p[1])}`; }, `M${f(P[0][0])} ${f(P[0][1])}`);
  return { line, area: `${line}V${H}H0Z`, pts: P.map(([x, y]) => [100 * x / W, 100 * y / H]), W, H };
}
