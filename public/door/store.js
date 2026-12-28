/* PlugServices Door — on-phone storage (IndexedDB, one key/value table).
   If the browser refuses storage (private mode), the app still runs from
   memory and ok() is false so the screen can warn the staff member. */
let db = null, usable = true;
const mem = new Map();

function open() {
  if (db) return db;
  db = new Promise((res, rej) => {
    const r = indexedDB.open('plug-door', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return db;
}
async function tx(mode, fn) {
  const d = await open();
  return new Promise((res, rej) => {
    const t = d.transaction('kv', mode);
    const r = fn(t.objectStore('kv'));
    t.oncomplete = () => res(r && r.result);
    t.onerror = t.onabort = () => rej(t.error);
  });
}
export function makeStore(prefix = '') {
  return {
    ok: () => usable,
    async get(k) {
      try { return await tx('readonly', (s) => s.get(prefix + k)); } catch { usable = false; return mem.get(prefix + k); }
    },
    async set(k, v) {
      mem.set(prefix + k, v);
      try { await tx('readwrite', (s) => s.put(v, prefix + k)); return true; } catch { usable = false; return false; }
    },
    async clear() {
      mem.clear();
      try { await tx('readwrite', (s) => s.clear()); } catch { usable = false; }
    },
  };
}
