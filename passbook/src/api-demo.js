/* Sample data for reviews and screenshots. Never part of the live build.
   The clock is pinned to Aug 10, 2028: a year in which Aug 12 is a Saturday. */
/* Wording only the preview needs. */
Object.assign(TEXT.en, {
  wTitle:'Add to {wallet}',
  wP:'Sample screen. The real button needs PlugServices’ own {wallet} issuer account, which signs each pass.',
  dTitle:'Download all {n} photos',
  dP:'Sample screen. On the live portal this button would send one ZIP file with every full-size photo.',
  sampleEvent:'Sample event. There is nothing to buy here.',
  sample:'Sample data for review. Events, people and codes are not real.',
  tWarn:'Your current QR code stops working as soon as you confirm. Your friend gets a new one by email.'
});
Object.assign(TEXT.fr, {
  wTitle:'Ajouter à {wallet}',
  wP:'Écran d’exemple. Le vrai bouton exige que PlugServices ait son propre compte émetteur {wallet}, qui signe chaque billet.',
  dTitle:'Télécharger les {n} photos',
  dP:'Écran d’exemple. Sur le portail réel, ce bouton enverrait un fichier ZIP avec toutes les photos en pleine taille.',
  sampleEvent:'Événement fictif. Il n’y a rien à acheter ici.',
  sample:'Données fictives pour révision. Les événements, personnes et codes ne sont pas réels.',
  tWarn:'Votre code QR actuel cesse de fonctionner dès que vous confirmez. Votre ami en reçoit un nouveau par courriel.'
});
var Backend = (function () {
  var IMG = {{IMAGES}};
  var P = [IMG.m1, IMG.m2, IMG.m3, IMG.m4, IMG.m5, IMG.m6];
  function wait(v) { return new Promise(function (ok) { setTimeout(function () { ok(v); }, 350); }); }
  function photos(n, from) { var o = []; for (var i = 0; i < n; i++) { var s = P[(i + from) % 6]; o.push({ thumb: s, large: s }); } return o; }
  var logo = {
    rapha: '<svg viewBox="0 0 46 46"><rect width="46" height="46" fill="#fff"/><path d="M15 17l8-7 8 7v5H15z" fill="none" stroke="#A8803A" stroke-width="1.8"/><path d="M23 22v-5" stroke="#A8803A" stroke-width="1.8"/><text x="23" y="32" text-anchor="middle" font-size="8.6" font-weight="800" fill="#3A2A10" font-family="Georgia,serif">RAPHA</text><text x="23" y="38" text-anchor="middle" font-size="4.6" letter-spacing="1" fill="#A8803A">HOUSE</text></svg>',
    afro: '<svg viewBox="0 0 46 46"><rect width="46" height="46" fill="#FFF7E8"/><path d="M17 9c5-2 11-1 13 3l4 7c1 3-3 4-4 7l-4 10c-1 2-4 2-5 0l-2-9c-1-3-6-2-7-6-1-5 1-10 5-12z" fill="#D8472B"/><path d="M13 19c6-2 13 1 20-1l-3 6c-5 1-9-1-14 1z" fill="#1F9D6B"/><path d="M20 28c3-1 5 0 8-1l-2 6c-2 0-3 0-4 1z" fill="#F0B429"/></svg>',
    hub: '<svg viewBox="0 0 46 46"><defs><linearGradient id="hub" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFB25C"/><stop offset="1" stop-color="#C6459B"/></linearGradient></defs><rect width="46" height="46" fill="url(#hub)"/><circle cx="21" cy="17" r="11" fill="#2A1420"/><path d="M24 14c5 2 6 6 5 9l2 3-3 1c0 4-2 5-5 5v5c-5 3-11 2-14-1 4-2 6-5 6-9z" fill="#7A3E2B"/></svg>'
  };
  var db = {
    me: { name: 'Amara N.', first: 'Amara', email: 'amara@example.com', photo: IMG.amara },
    tickets: [
      { id: 't1', code: 'PLG-84920', order: 'PLG-20718', event: 'Calgary All-White Summer Gala', date: '2028-08-12', time: '20:00', venue: 'Calgary Grand Hall', city: 'Calgary', type: { en: 'VIP Ticket • Table 4', fr: 'Billet VIP • Table 4' }, dress: { en: 'All-White Mandatory', fr: 'Blanc intégral obligatoire' }, img: IMG.gala, poster: { cls: 'gala', lines: ['CALGARY', 'ALL-WHITE', 'GALA'], small: 'VIP TICKET • TABLE 4' } },
      { id: 't2', code: 'PLG-85317', order: 'PLG-20764', event: 'Afrobeats Concert & Festival Ottawa', date: '2028-09-02', time: '18:00', venue: 'Shaw Centre', city: 'Ottawa', region: 'ON', type: { en: 'General Admission', fr: 'Admission générale' }, img: IMG.afro, poster: { cls: 'afro', lines: ['AFROBEATS', 'CONCERT'], small: 'SEP 02' } },
      { id: 't0', code: 'PLG-81102', order: 'PLG-20331', event: 'Calgary Summer Brunch', date: '2028-07-22', time: '11:00', venue: 'Riverside Pavilion', city: 'Calgary', type: { en: 'General Admission', fr: 'Admission générale' }, used: true }
    ],
    orders: [
      { no: 'PLG-20764', date: '2028-07-29', total: 'CAD 55.00', status: { en: 'Paid', fr: 'Payée' }, items: '1 × Afrobeats Concert & Festival Ottawa' },
      { no: 'PLG-20718', date: '2028-07-20', total: 'CAD 150.00', status: { en: 'Paid', fr: 'Payée' }, items: '1 × Calgary All-White Summer Gala (VIP, Table 4)' },
      { no: 'PLG-20331', date: '2028-07-02', total: 'CAD 40.00', status: { en: 'Paid', fr: 'Payée' }, items: '1 × Calgary Summer Brunch' }
    ],
    follows: [
      { id: 'o1', name: 'Rapha House Calgary', note: { en: 'New Event Announced!', fr: 'Nouvel événement annoncé !' }, hot: true, svg: logo.rapha },
      { id: 'o2', name: 'Cathy La Tigresse', note: { en: 'Active Promoter', fr: 'Promotrice active' }, tint: '#B4531E' },
      { id: 'o3', name: 'AfroFest Canada', note: { en: 'Annual Festival Host', fr: 'Hôte de festival annuel' }, svg: logo.afro },
      { id: 'o4', name: 'Prairie Laughs Comedy', note: { en: 'Monthly Shows', fr: 'Spectacles mensuels' }, tint: '#4B2E83' },
      { id: 'o5', name: 'Bow River Gospel Collective', note: { en: 'Community Choir', fr: 'Chorale communautaire' }, tint: '#1E6B57' },
      { id: 'o6', name: 'Capital Sounds Ottawa', note: { en: 'Concert Promoter', fr: 'Promoteur de concerts' }, tint: '#8C2F39' }
    ],
    galleries: [
      { slug: 'calgary-summer-brunch', title: 'Calgary Summer Brunch', date: '2028-07-22', city: 'Calgary', count: 6, views: 12400, cover: P[0], sponsor: { name: 'Afro-Beauty Hub', svg: logo.hub }, photos: photos(6, 0) },
      { slug: 'canada-day-lawn-party', title: 'Canada Day Lawn Party', date: '2028-07-01', city: 'Calgary', count: 6, views: 8300, cover: P[2], photos: photos(6, 2) },
      { slug: 'spring-dinner-social', title: 'Spring Dinner Social', date: '2028-05-20', city: 'Calgary', count: 6, views: 5100, cover: P[4], photos: photos(6, 4) },
      { slug: 'ottawa-rooftop-night', title: 'Ottawa Rooftop Night', date: '2028-05-06', city: 'Ottawa', count: 6, views: 3900, cover: P[5], photos: photos(6, 5) }
    ],
    events: [
      { slug: 'gospel-brunch', title: 'Gospel & Brunch Praise Calgary', date: '2028-08-19', time: '11:30', city: 'Calgary', venue: 'Inglewood Hall', price: 35, img: IMG.gospel, org: 'Bow River Gospel Collective' },
      { slug: 'comedy-night', title: 'Comedy Night Calgary', date: '2028-08-25', time: '19:30', city: 'Calgary', venue: 'Eighth Avenue Theatre', price: 25, img: IMG.comedy, org: 'Prairie Laughs Comedy' },
      { slug: 'ottawa-gospel', title: 'Capital Gospel Night', date: '2028-08-26', time: '19:00', city: 'Ottawa', venue: 'Rideau Hall Theatre', price: 30, img: IMG.gospel },
      { slug: 'toronto-comedy', title: 'Toronto Laughs Live', date: '2028-09-08', time: '20:00', city: 'Toronto', venue: 'Queen West Stage', price: 28, img: IMG.comedy }
    ],
    saved: ['comedy-night'],
    prefs: { newsletter: true, city: 'Calgary', follow_emails: true }
  };
  return {
    demo: true, wallet: true, bulk: true, instantTransfer: true, print: false, signOutAll: false,
    now: function () { return new Date('2028-08-10T18:00:00Z'); },
    start: function () { return Promise.resolve({ state: 'in', data: db, city: 'Calgary' }); },
    gallery: function (g) { return Promise.resolve(g.photos); },
    transfer: function (t) {
      return wait({ done: true, code: 'PLG-' + (90000 + Math.floor(Math.random() * 9999)) });
    },
    follow: function () { return wait(true); },
    save: function () { return wait(true); },
    prefs: function (p) { return wait(p); },
    galleryUrl: function (g) { return 'https://plugservices.ca/photos?g=' + encodeURIComponent(g.slug); },
    signOut: function () { return Promise.resolve('demo'); }
  };
})();
