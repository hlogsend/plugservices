// SAMPLE DATA. Every person, business, order and amount below is invented.
// It must never be rendered on a public page as a bookable event.
const DAY = 864e5;
const at = (days, hour = 20) => { const d = new Date(Date.now() + days * DAY); d.setHours(hour, 0, 0, 0); return d.toISOString(); };
const ago = h => new Date(Date.now() - h * 36e5).toISOString();

const DESC = {
  en: 'Live DJs, food vendors and performances from across the continent and the Caribbean. Doors open one hour before the show.',
  fr: 'DJ en direct, traiteurs et prestations de tout le continent et des Caraïbes. Ouverture des portes une heure avant le spectacle.'
};
const REFUND = { en: 'Full refund if the event is cancelled.', fr: 'Remboursement intégral en cas d’annulation.' };
function ev(id, name, city, category, status, organizer, day, tiers, capacity, o = {}) {
  const copy = { title: { en: name, fr: o.fr || name }, desc: { ...DESC }, venue: { en: o.venue || 'Main hall, ground floor access', fr: 'Salle principale, accès de plain-pied' }, refund: { ...REFUND } };
  for (const m of o.missing || []) { const [f, l] = m.split('.'); copy[f][l] = ''; }
  return { id, name, city, category, status, organizer, date: at(day), currency: o.usd ? 'USD' : 'CAD', capacity, featured: !!o.featured, flag: o.flag || null, submitted: ago(o.h || 30), copy,
    tiers: tiers.map(([n, price, qty, x]) => ({ name: n, price, qty, door: x === 'door', free: x === 'free' })) };
}

export function seed() {
  const events = [
    ev('e1', 'Summer Afrobeats Festival Calgary', 'Calgary', 'culture', 'auto', 'Rapha House', 34, [['early', 35, 400], ['general', 50, 900], ['door', 60, 200, 'door']], 1800),
    ev('e2', 'Gala de l’Indépendance Montréal', 'Montréal', 'gala', 'needs_fr', 'Maison Teranga', 21, [['general', 85, 300], ['vip', 150, 60]], 420, { missing: ['desc.fr', 'refund.fr'] }),
    ev('e3', 'Afro-Gospel Night Toronto', 'Toronto', 'gospel', 'auto', 'Toronto Gospel Fest', 12, [['general', 30, 600], ['door', 40, 100, 'door']], 750, { featured: true }),
    ev('e4', 'Calgary All-White Summer Gala', 'Calgary', 'party', 'auto', 'Foothills Nights', 41, [['general', 45, 350], ['couple', 80, 80], ['door', 55, 50, 'door']], 500),
    ev('e5', 'Amapiano Rooftop Sessions', 'Toronto', 'party', 'pending', 'Kaya Sound', 18, [['early', 25, 150], ['general', 40, 250]], 400, { h: 3 }),
    ev('e6', 'Soirée Zouk & Kompa Laval', 'Montréal', 'party', 'pending', 'Kompa Nord', 26, [['general', 30, 300], ['door', 40, 80, 'door']], 450, { h: 5, missing: ['title.en', 'desc.en'] }),
    ev('e7', 'Ottawa Jollof Cook-Off', 'Ottawa', 'food', 'pending', 'Afro-Beauty Hub', 30, [['general', 15, 500]], 600, { h: 8 }),
    ev('e8', 'Caribbean Carnival Brunch', 'Edmonton', 'food', 'pending', 'River Valley Mas', 15, [['general', 45, 180], ['door', 35, 40, 'door']], 260, { h: 11 }),
    ev('e9', 'Nollywood Under the Stars', 'Calgary', 'culture', 'pending', 'Rapha House', 48, [['general', 20, 400]], 320, { h: 14, missing: ['desc.fr'] }),
    ev('e10', 'Houston Naija Fest', 'Houston', 'culture', 'pending', 'Bayou Naija Collective', 55, [['general', 40, 1200], ['vip', 120, 150]], 1500, { h: 19, usd: true, missing: ['title.fr', 'desc.fr', 'venue.fr', 'refund.fr'] }),
    ev('e11', 'Louange & Adoration Gatineau', 'Ottawa', 'gospel', 'pending', 'Chœur Lumière', 23, [['general', 20, 350]], 400, { h: 22 }),
    ev('e12', 'Mega Star Live, One Night Only', 'Toronto', 'party', 'flagged', 'Star Live Promo', 9, [['general', 450, 2000]], 800, { h: 2, flag: 'flagArtist', missing: ['desc.fr', 'refund.en', 'refund.fr'] }),
    ev('e13', 'Diaspora Investment Night', 'Calgary', 'business', 'flagged', 'Wealth Circle YYC', 16, [['general', 0, 200]], 200, { h: 6, flag: 'flagMoney', missing: ['refund.en', 'refund.fr'] }),
    ev('e14', 'Festival Tam-Tam Québec', 'Québec', 'culture', 'auto', 'Tam-Tam Collectif', 37, [['general', 25, 800]], 1000)
  ];
  const po = (id, organizer, city, amount, method, status, event, end, o = {}) => ({ id, organizer, city, amount, currency: 'CAD', method, status, event, eventEnd: at(end, 2), dest: o.dest, destVerified: o.verified !== false, firstEvent: !!o.first, disputes: o.disputes || 0 });
  const payouts = [
    po('PO-2041', 'Le Bistro Dakar', 'Calgary', 32890.5, 'interac', 'pending', 'Teranga Food Weekend', -3, { dest: 'f•••••@lebistro.example', first: true }),
    po('PO-2042', 'Afro-Beauty Hub', 'Ottawa', 27431.24, 'interac', 'processing', 'Natural Hair Expo Ottawa', -5, { dest: 'c••••@afrobeauty.example' }),
    po('PO-2043', 'Rapha House', 'Calgary', 18420, 'stripe', 'ready', 'Worship Without Walls', -6, { dest: 'acct •••• 7731' }),
    po('PO-2044', 'Toronto Gospel Fest', 'Toronto', 12500, 'stripe', 'sla', 'Afro-Gospel Night Toronto', 12, { dest: 'acct •••• 0418' })
  ];
  const pa = (id, name, type, city, status, impressions, c1, c2, tag) => ({ id, name, type, city, status, impressions, c1, c2, tag });
  const partners = [
    pa('pa1', 'Le Bistro Dakar', 'restaurant', 'Calgary', 'pending', 4200, '#F7EEDC', '#8C2F1B', { en: 'Thiéboudienne, yassa and bissap, seven days a week.', fr: 'Thiéboudienne, yassa et bissap, sept jours sur sept.' }),
    pa('pa2', 'Afro-Beauty Hub', 'beauty', 'Ottawa', 'pending', 3150, '#1B1016', '#E48A4A', { en: 'Braids, locs and natural hair care.', fr: 'Tresses, locs et soins pour cheveux naturels.' }),
    pa('pa3', 'La Calebasse', 'restaurant', 'Montréal', 'approved', 5800, '#33241A', '#D9A866', { en: 'West African cooking, family tables.', fr: 'Cuisine ouest-africaine, tables familiales.' }),
    pa('pa4', 'Kente & Co. Tailors', 'fashion', 'Toronto', 'approved', 7240, '#173B2C', '#F2C14E', { en: 'Made-to-measure for weddings and galas.', fr: 'Sur mesure pour mariages et galas.' }),
    pa('pa5', 'Island Freight', 'shipping', 'Edmonton', 'pending', 0, '#0E3A53', '#F0F4EF', { en: 'Barrels and boxes to 14 islands.', fr: 'Barils et colis vers 14 îles.' })
  ];
  const galleries = [
    { id: 'g1', event: 'Teranga Food Weekend', city: 'Calgary', photos: 214, status: 'published', sponsor: 'Le Bistro Dakar', removal: 0, day: at(-3) },
    { id: 'g2', event: 'Natural Hair Expo Ottawa', city: 'Ottawa', photos: 168, status: 'review', sponsor: 'Afro-Beauty Hub', removal: 2, day: at(-5) },
    { id: 'g3', event: 'Worship Without Walls', city: 'Calgary', photos: 96, status: 'review', sponsor: null, removal: 0, day: at(-6) },
    { id: 'g4', event: 'Carnaval d’hiver antillais', city: 'Montréal', photos: 342, status: 'published', sponsor: 'La Calebasse', removal: 0, day: at(-19) },
    { id: 'g5', event: 'Lagos to Toronto Fashion Night', city: 'Toronto', photos: 275, status: 'hidden', sponsor: 'Kente & Co. Tailors', removal: 1, day: at(-27) }
  ];
  const tk = (id, who, subject, priority, status, h, order, thread) => ({ id, who, subject, priority, status, at: ago(h), order, thread });
  const tickets = [
    tk('T-581', 'Nadège K.', { en: 'Paid by e-Transfer, no ticket yet', fr: 'Virement Interac envoyé, aucun billet reçu' }, 'high', 'open', 2, 'PS-10482', [{ from: 'them', text: { en: 'I sent the e-Transfer this morning and my bank says it was accepted. When will I get the QR code?', fr: 'J’ai envoyé le virement ce matin et ma banque confirme qu’il est accepté. Quand vais-je recevoir le code QR?' } }]),
    tk('T-580', 'Kwame O.', { en: 'Change the name on two tickets', fr: 'Changer le nom sur deux billets' }, 'normal', 'open', 7, 'PS-10477', [{ from: 'them', text: { en: 'My cousins are coming in my place. Can you change the names?', fr: 'Mes cousins viennent à ma place. Pouvez-vous changer les noms?' } }]),
    tk('T-577', 'Rapha House', { en: 'When is our payout released?', fr: 'Quand notre versement sera-t-il libéré?' }, 'high', 'open', 20, null, [{ from: 'them', text: { en: 'Our event ended last week. We are waiting on the payout to pay the venue.', fr: 'Notre événement a eu lieu la semaine dernière. Nous attendons le versement pour payer la salle.' } }]),
    tk('T-572', 'Marisol B.', { en: 'Remove my photo from a gallery', fr: 'Retirer ma photo d’une galerie' }, 'normal', 'open', 31, null, [{ from: 'them', text: { en: 'I am in two photos in the Ottawa album. Please take them down.', fr: 'J’apparais sur deux photos de l’album d’Ottawa. Merci de les retirer.' } }]),
    tk('T-566', 'Idris A.', { en: 'Refund for cancelled show', fr: 'Remboursement d’un spectacle annulé' }, 'low', 'resolved', 70, 'PS-10391', [{ from: 'them', text: { en: 'The refund arrived. Thank you.', fr: 'Le remboursement est arrivé. Merci.' } }])
  ];
  const us = (id, name, role, city, events, verified, status = 'active') => ({ id, name, role, city, events, verified, status });
  const users = [
    us('u1', 'Amara N.', 'admin', 'Calgary', 0, true), us('u2', 'Rapha House', 'organizer', 'Calgary', 9, true), us('u3', 'Le Bistro Dakar', 'organizer', 'Calgary', 1, false),
    us('u4', 'Toronto Gospel Fest', 'organizer', 'Toronto', 6, true), us('u5', 'Kaya Sound', 'organizer', 'Toronto', 2, false), us('u6', 'Afro-Beauty Hub', 'organizer', 'Ottawa', 3, true),
    us('u7', 'Nadège K.', 'guest', 'Montréal', 4, true), us('u8', 'Kwame O.', 'guest', 'Edmonton', 2, true), us('u9', 'Bayou Naija Collective', 'organizer', 'Houston', 1, false), us('u10', 'Ismaël D.', 'moderator', 'Ottawa', 0, true)
  ];
  const od = (id, buyer, event, qty, total, method, status, h, currency = 'CAD') => ({ id, buyer, event, qty, total, method, status, at: ago(h), currency });
  const orders = [
    od('PS-10482', 'Nadège K.', 'Gala de l’Indépendance Montréal', 2, 170, 'interac', 'unpaid', 3), od('PS-10481', 'Femi R.', 'Afro-Gospel Night Toronto', 4, 120, 'stripe', 'paid', 4),
    od('PS-10477', 'Kwame O.', 'Summer Afrobeats Festival Calgary', 2, 100, 'stripe', 'paid', 9), od('PS-10391', 'Idris A.', 'Lagos to Toronto Fashion Night', 1, 65, 'stripe', 'refunded', 96)
  ];
  return {
    kpi: {
      gmv: 342890.5, gmvWeek: 18.4, stripeShare: 72, fee: 27431.24, feeMonth: 14.2, feeRate: 8,
      active: 142, cities: 12, waiting: 24, partners: 84, newPartners: 6,
      // Nine weeks. They sum to gmv, and the last is 18.4% above the one before.
      weekly: [22000, 30150, 26400, 35800, 38200, 33900, 51800, 47912.32, 56728.18]
    },
    cities: [['Calgary', 128450, 'CAD'], ['Montréal', 94200, 'CAD'], ['Toronto', 78150, 'CAD'], ['Ottawa', 45300, 'CAD'], ['Edmonton', 32900, 'CAD'], ['Houston', 21400, 'USD']],
    nextBatch: new Date(Date.now() + 14 * 36e5).toISOString(),
    user: { name: 'Amara N.', initials: 'AN' },
    events, payouts, partners, galleries, tickets, users, orders,
    settings: { autoPublish: true, holdFlagged: true, requireFr: false, payoutEmail: true },
    log: []
  };
}
