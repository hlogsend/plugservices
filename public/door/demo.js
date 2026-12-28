/* PlugServices Door — training mode. A pretend server with invented guests,
   so staff can practise before the doors open. Loaded only with ?demo=1.
   Nothing here can reach the real check-in route. */
import { DoorError } from './api.js';

const FIRST = 'Aminata Kwame Fatou Chidi Mariam Olivier Zanele Ibrahim Grace Mamadou Nadia Tunde Awa Samuel Chantal Kofi Leïla Didier Ngozi Patrick Aïcha Emeka Sophie Yannick Rokia Daniel Imani Serge Blessing Moussa'.split(' ');
const LAST = 'Diallo Mensah Okafor Traoré Nkosi Tremblay Adeyemi Kamau Mbeki Sow Boateng Njoya Keïta Bouchard Eze Cissé Owusu Tchoumi Abebe Fofana'.split(' ');
const STAFF = ['Kofi A.', 'Sandra M.', 'Yves T.'];
const G = 101, OTHER = 102;

export function makeDemo() {
  const now = Date.now(), rows = [];
  let id = 7000, code = 61000;
  const add = (type, seats, inside, extra = {}) => {
    const i = rows.length;
    const name = FIRST[(i * 7) % 30] + ' ' + LAST[(i * 11 + Math.floor(i / 30)) % 20];
    const r = { id: ++id, code: String(++code), name, email: 'guest' + i + '@example.com', type, seats, event_id: G, checked_in: inside, ...extra };
    if (inside) {
      /* arrivals build up over the last five hours */
      r.checked_at = new Date(now - 60000 * Math.round(4 + 290 * Math.pow(((i * 37) % 100) / 100, 1.7))).toISOString();
      r.checked_by = STAFF[i % 3];
    }
    rows.push(r);
  };
  add('VIP', 2, false, { name: 'Amara Ndiaye', code: '84920', table: '4', email: 'amara@example.com' });
  for (let i = 0; i < 48; i++) add('VIP', 1, i < 38, { table: String(1 + (i % 8)) });
  for (let i = 0; i < 500; i++) add('GA', 1, i < 340);
  for (let i = 0; i < 55; i++) add('Couple', 2, true);
  for (let i = 0; i < 182; i++) add('Late Entry', 1, false);
  rows.push({ id: ++id, code: '90412', name: 'Marc Lavoie', email: 'marc@example.com', type: 'GA', seats: 1, event_id: OTHER, checked_in: false });
  const day = (n) => { const d = new Date(now + n * 86400000); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const net = { down: false };
  const wait = async (ms) => { await new Promise((r) => setTimeout(r, ms)); if (net.down) throw new DoorError('net'); };
  let next = 0;
  const pick = {
    valid: () => '84920',
    dup: () => rows.find((r) => r.event_id === G && r.type === 'GA' && r.checked_in).code,
    wrong: () => '90412',
    bad: () => 'https://example.com/menu',
    ga: () => rows.filter((r) => r.event_id === G && r.type === 'GA' && !r.checked_in)[next++ % 100].code,
  };
  return {
    net, pick,
    api: {
      async me() { await wait(60); return { logged_in: true, organizer: true, name: 'Staff', team_of: [] }; },
      async load() {
        await wait(220);
        return { events: [{ id: G, title: 'Calgary All-White Summer Gala', date: day(0), dress_code: 'All-White Mandatory' }, { id: OTHER, title: 'Edmonton Afrobeats Night', date: day(6) }], attendees: rows.map((r) => ({ ...r })) };
      },
      async organizers() { return { organizers: [] }; },
      async checkin({ id: aid, undo, at }) {
        await wait(260);
        const r = rows.find((x) => x.id === aid);
        if (!r) throw new DoorError('refused', 'bad_attendee');
        if (undo) { r.checked_in = false; r.checked_at = r.checked_by = ''; return { ok: true, undone: true }; }
        if (r.checked_in) return { ok: false, already_checked_in: true, checked_at: r.checked_at, checked_by: r.checked_by };
        r.checked_in = true; r.checked_at = new Date(at).toISOString(); r.checked_by = 'Staff';
        return { ok: true, checked_at: r.checked_at };
      },
      async login() { return this.me(); },
      async logout() { return {}; },
    },
  };
}
