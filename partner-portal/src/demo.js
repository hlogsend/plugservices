/* Sample account. Used only in demo mode; the live portal never falls back to it. */
const svgUri = s => 'data:image/svg+xml,' + encodeURIComponent(s);

const DEMO_LOGO = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#fff"/><g fill="#141414"><path d="M58 62c0-30 18-44 42-44s42 14 42 44v14H58z"/><rect x="58" y="70" width="8" height="62" rx="4"/><rect x="73" y="70" width="8" height="70" rx="4"/><rect x="88" y="70" width="8" height="74" rx="4"/><rect x="104" y="70" width="8" height="74" rx="4"/><rect x="119" y="70" width="8" height="70" rx="4"/><rect x="134" y="70" width="8" height="62" rx="4"/></g><path d="M100 32c10 7 13 15 0 28-13-13-10-21 0-28z" fill="#E5B84B"/><text x="100" y="170" font-family="Arial,sans-serif" font-weight="800" font-size="19" text-anchor="middle" fill="#141414" textLength="168">AFRO-BEAUTY</text><text x="100" y="188" font-family="Arial,sans-serif" font-weight="700" font-size="13" text-anchor="middle" fill="#141414" letter-spacing="4">HUB</text></svg>`);

const crowd = (fill, y) => Array.from({length:13}, (_, i) => { const x = i*26+4, h = y + (i*37%14); return `<circle cx="${x}" cy="${h}" r="9"/><path d="M${x-14} 200v-${184-h}q14-14 28 0v${184-h}z"/>` + (i%3===1 ? `<path d="M${x+8} ${h+16}l10-40" stroke="${fill}" stroke-width="6" stroke-linecap="round"/>` : ''); }).join('');
const POSTERS = {
  brunch: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#F6B04A"/><circle cx="214" cy="74" r="46" fill="#FFE2A0"/><path d="M0 118q60-40 130-18t170-12v112H0z" fill="#E07B39"/><path d="M0 146h300v54H0z" fill="#FFF6E6"/><path d="M0 146h300v9H0z" fill="#E9D3AE"/><g><path d="M52 66h38l-6 50q-13 9-26 0z" fill="#FFD15C"/><path d="M50 58h42l-1 12H51z" fill="#fff" opacity=".7"/><path d="M70 120v30m-14 0h30" stroke="#fff" stroke-width="5"/><circle cx="92" cy="60" r="13" fill="#F0562E"/><circle cx="92" cy="60" r="8" fill="#FFB38A"/></g><ellipse cx="176" cy="152" rx="56" ry="13" fill="#fff"/><ellipse cx="176" cy="149" rx="42" ry="9" fill="#E9D3AE"/><path d="M144 147q32-34 64 0z" fill="#B9622A"/><path d="M152 140q24-22 48 0z" fill="#D98A43"/><circle cx="256" cy="154" r="14" fill="#1F9D6B"/><path d="M256 142q10-22 22-20-2 16-22 20z" fill="#177a53"/></svg>`),
  gala: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><defs><radialGradient id="g" cx=".5" cy=".35" r=".8"><stop stop-color="#F3D9A4"/><stop offset=".5" stop-color="#9A6B3C"/><stop offset="1" stop-color="#2B1B1A"/></radialGradient></defs><rect width="300" height="200" fill="url(#g)"/><g fill="#FFF4DF"><path d="M150 0Q90 46 0 40V0z" opacity=".75"/><path d="M150 0q60 46 150 40V0z" opacity=".75"/><path d="M150 0Q110 26 0 14V0zM150 0q40 26 150 14V0z"/></g><g fill="#FFE7A8">${Array.from({length:14},(_,i)=>`<circle cx="${10+i*21.5}" cy="${46+Math.abs(6.5-i)*-1.2+8}" r="3"/>`).join('')}</g><path d="M150 0v34" stroke="#E5B84B" stroke-width="2"/><path d="M118 50q32 34 64 0l-10-16h-44z" fill="#E5B84B"/><g fill="#FFF6D8"><circle cx="122" cy="46" r="5"/><circle cx="138" cy="52" r="5"/><circle cx="150" cy="54" r="5"/><circle cx="162" cy="52" r="5"/><circle cx="178" cy="46" r="5"/></g><g fill="#3b241d">${[34,72,228,266].map(x=>`<circle cx="${x}" cy="116" r="10"/>`).join('')}<circle cx="122" cy="100" r="12"/><circle cx="178" cy="102" r="12"/></g><g fill="#fff">${[34,72,228,266].map(x=>`<path d="M${x-18} 200q-2-66 18-72 20 6 18 72z"/>`).join('')}<path d="M98 200q0-78 24-86 24 8 22 86z"/><path d="M146 200q8-76 32-84 26 14 36 84z"/></g></svg>`),
  fest: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#2A1458"/><path d="M60 0L-30 200h120z" fill="#F0562E" opacity=".55"/><path d="M150 0L90 200h120z" fill="#F5A623" opacity=".55"/><path d="M240 0l-30 200h120z" fill="#1F9D6B" opacity=".6"/><rect x="0" y="0" width="300" height="12" fill="#120830"/><g fill="#FFE7A8"><circle cx="60" cy="14" r="8"/><circle cx="150" cy="14" r="8"/><circle cx="240" cy="14" r="8"/></g><rect x="112" y="112" width="76" height="34" rx="4" fill="#120830"/><circle cx="150" cy="84" r="12" fill="#120830"/><path d="M130 116q4-20 20-20t20 20z" fill="#120830"/><path d="M168 104l22-34" stroke="#120830" stroke-width="7" stroke-linecap="round"/><g fill="#0D0624">${crowd('#0D0624',146)}</g></svg>`)
};

/* Deterministic daily series that sums exactly to the totals shown in the table. */
function demoSeries(views, clicks, seed) {
  const today = startOfDay(new Date()), days = [];
  let r = seed; const rnd = () => (r = (r*16807) % 2147483647) / 2147483647;
  for (let i = 29; i >= 0; i--) { const d = addDays(today, -i-1), wk = [1.15,.72,.7,.82,1.02,1.38,1.5][d.getDay()]; days.push({d: isoDate(d), w: wk*(.8+.45*(29-i)/29)*(.88+rnd()*.24)}); }
  const split = (total, w) => { const s = w.reduce((a,b)=>a+b,0), raw = w.map(x=>x/s*total), out = raw.map(Math.floor); let left = total - out.reduce((a,b)=>a+b,0);
    raw.map((x,i)=>[x-out[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,left).forEach(([,i])=>out[i]++); return out; };
  const v = split(views, days.map(x=>x.w)), c = split(clicks, days.map(x=>x.w*(.85+rnd()*.3)));
  return days.map((x,i) => ({d:x.d, views:v[i], clicks:c[i]}));
}

function demoAccount() {
  const today = startOfDay(new Date()), ends = isoDate(addDays(today, 12));
  return {
    partner:{name:'Afro-Beauty Hub'},
    plan:{price_cents:1900, ends_on:ends, cities:['calgary','ottawa'], terms:[1,3,6]},
    change_pct:22.4, updated_at:new Date().toISOString(),
    creative:{logo:DEMO_LOGO, url:'https://www.afrobeautyhub.ca', tagline_en:'Premium Hair, Braids & Beauty Care', tagline_fr:'Coiffure, tresses et soins de beauté haut de gamme', pending:null},
    placements:[
      {id:'p1', type:'event_page', city:'calgary', status:'live', ends_on:ends, views:14820, clicks:622, daily:demoSeries(14820,622,11)},
      {id:'p2', type:'gallery_email', city:'calgary', status:'live', ends_on:ends, views:9410, clicks:384, daily:demoSeries(9410,384,29)},
      {id:'p3', type:'event_page', city:'ottawa', status:'live', ends_on:ends, views:4220, clicks:136, daily:demoSeries(4220,136,53)}
    ],
    events:[
      {name:'Summer Brunch Calgary', city:'calgary', views:12400, clicks:428, image:POSTERS.brunch},
      {name:'All-White Summer Gala', city:'calgary', views:10850, clicks:384, image:POSTERS.gala},
      {name:'Ottawa Afrobeats Festival', city:'ottawa', views:4100, clicks:131, image:POSTERS.fest}
    ],
    payments:[{date:isoDate(addMonths(addDays(today,12),-1)), kind:'renewal', months:1, amount_cents:1900, method:'card', status:'paid'}, {date:isoDate(addMonths(addDays(today,12),-2)), kind:'renewal', months:1, amount_cents:1900, method:'etransfer', status:'paid'}],
    notifications:[{key:'n1', date:isoDate(today), unread:true}, {key:'n2', date:isoDate(addDays(today,-6)), unread:false}],
    cities:Object.keys(CITIES)
  };
}

/* Same interface as LiveApi. Nothing here touches the network. */
const DemoApi = {
  async account() { return demoAccount(); },
  async saveCreative(f) { return {pending:{...f}}; },
  async checkout(o) {
    if (o.method === 'card') return {demo_card:true};
    if (o.method === 'included') return {ok:true};
    return {send_to:'payments@example.com', reference:'PLUG-' + String(Math.floor(1000 + Math.random()*9000)), amount_cents:o.amount_cents};
  },
  async support() { return {ok:true}; },
  async readNotifications() { return {ok:true}; }
};
