// The saves' store (D-1103 point 1515, the designer: "not enough storage for this save (about 1038 KB)", "theres an alternative browser
// storage i think that has multiple MBs", "this is just for v5 so just do it"): every save key (the live game, the week autosaves, the
// slots) lives in IndexedDB, whose quota is hundreds of MB, not localStorage's ~5 MB (a 1 MB game times the live save, 3 autosaves and
// 5 slots filled it, and the live save stopped writing: a reload came back to the last game that fit).
// The store is read whole into memory at start (openSaveStore, awaited before the app renders), so the saves' code keeps its synchronous
// three calls (saves.ts KV); each write goes to memory at once and to IndexedDB in the background. Save keys found in localStorage at
// start (an older build's saves, or a GUI test's seed) win over IndexedDB's, move there and leave localStorage, freeing it.
// No IndexedDB (a private window, an old browser): localStorage itself, as before.

import type { KV } from './saves';

const DB = 'airaider', STORE = 'kv';
/** The keys that move: the live game, the week autosaves and the slots (and their meta lines). */
export const isSaveKey = (k: string): boolean => k === 'airaider.v5.save' || k.startsWith('airaider.v5.slot.') || k.startsWith('airaider.v5.auto.');

const mem = new Map<string, string>();
let db: IDBDatabase | null = null, failed: ((e: unknown) => void) | null = null;
const ls = (): Storage | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

/** A failed background write (the disk full): told once to the app (a toast). */
export const onSaveStoreError = (f: (e: unknown) => void): void => { failed = f; };

function put(k: string, v: string | null): void {
  if (!db) return;
  try {
    const tx = db.transaction(STORE, 'readwrite'), st = tx.objectStore(STORE);
    if (v == null) st.delete(k); else st.put(v, k);
    tx.onerror = () => failed?.(tx.error);
    tx.onabort = () => failed?.(tx.error);
  } catch (e) { failed?.(e); }
}

/** The saves' store: memory backed by IndexedDB once openSaveStore resolved with it, else localStorage. */
export const saveKV: KV = {
  getItem: k => (db ? mem.get(k) ?? null : ls()?.getItem(k) ?? null),
  setItem: (k, v) => { if (!db) { const s = ls(); if (!s) throw new Error('no storage'); s.setItem(k, v); return; } mem.set(k, v); put(k, v); },
  removeItem: k => { if (!db) { ls()?.removeItem(k); return; } mem.delete(k); put(k, null); },
};

/** Opens IndexedDB, reads every save into memory and moves localStorage's save keys there. Never rejects: on any failure the store stays
 *  localStorage. */
export async function openSaveStore(): Promise<void> {
  if (db || typeof indexedDB === 'undefined') return;
  try {
    const d = await new Promise<IDBDatabase>((ok, no) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
      r.onblocked = () => no(new Error('blocked'));
    });
    await new Promise<void>((ok, no) => {
      const tx = d.transaction(STORE, 'readonly'), st = tx.objectStore(STORE), cur = st.openCursor();
      cur.onsuccess = () => { const c = cur.result; if (c) { if (typeof c.value === 'string') mem.set(String(c.key), c.value); c.continue(); } };
      tx.oncomplete = () => ok();
      tx.onerror = () => no(tx.error);
    });
    db = d;
    const s = ls();
    if (s) {
      const keys: string[] = [];
      for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k && isSaveKey(k)) keys.push(k); }
      // one transaction for the move; localStorage's copies go only once it committed (a failed move keeps them there and in memory)
      const moved = keys.length ? await new Promise<boolean>(ok => {
        const tx = d.transaction(STORE, 'readwrite'), st = tx.objectStore(STORE);
        for (const k of keys) { const v = s.getItem(k); if (v != null) { mem.set(k, v); st.put(v, k); } }
        tx.oncomplete = () => ok(true); tx.onerror = () => ok(false); tx.onabort = () => ok(false);
      }) : false;
      if (moved) for (const k of keys) s.removeItem(k);
    }
  } catch { db = null; mem.clear(); }
  if (typeof window !== 'undefined') (window as unknown as { __airaiderSaves?: KV }).__airaiderSaves = saveKV; // the GUI tests read the saves here
}
