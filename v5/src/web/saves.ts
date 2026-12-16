// FT-060 (save slots, the designer: "also add save slots to v5"): a few named manual slots beside the autosave ('airaider.v5.save', the
// game now open, written after every step). Pure: every call takes the store (the browser's localStorage, or the text UI's files through
// the same three calls), so both UIs share one slot list and the tests run in node. A slot is two keys: its game and a small meta line
// (name, week, gold, mercs, when saved), so the list reads without parsing whole games.

import type { GameState } from '../engine/types';
import { SAVE_VERSION } from '../engine/types/core';
import { mendBackgrounds } from '../engine/text/ai';

export const SLOTS = 5;
const KEY = 'airaider.v5.slot.';
export const slotKey = (n: number): string => `${KEY}${n}`;
export const metaKey = (n: number): string => `${KEY}${n}.meta`;

/** The store's three calls (localStorage has them; the text UI maps them onto files). setItem may throw (a full store). */
export interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

export interface SlotMeta { n: number; name: string; week: number; gold: number; mercs: number; seed: number; savedAt: number }

/** A save of this build's version (no migration: another version's is not loaded). */
export const isSave = (g: unknown): g is GameState => {
  const s = g as GameState | null;
  return !!s && s.v === SAVE_VERSION;
};

/** A read save as a game, or null. D-1103 point 1628: a save from before the background rework is mended as it loads (the renames). */
export const asSave = (g: unknown): GameState | null => (isSave(g) ? mendBackgrounds(g) : null);

export const slotName = (n: number, name: string): string => name.trim().slice(0, 40) || `Slot ${n}`;

export function slotMeta(n: number, g: GameState, name: string, savedAt: number): SlotMeta {
  return { n, name: slotName(n, name), week: g.week, gold: g.gold, mercs: g.roster.mercs.length, seed: g.seed, savedAt };
}

const validSlot = (n: number): boolean => Number.isInteger(n) && n >= 1 && n <= SLOTS;

/** Slots 1..SLOTS in order; an empty slot (or one whose meta is unreadable) is null. */
export function listSlots(kv: KV): (SlotMeta | null)[] {
  const out: (SlotMeta | null)[] = [];
  for (let n = 1; n <= SLOTS; n++) {
    try {
      const raw = kv.getItem(metaKey(n)), m = raw ? (JSON.parse(raw) as SlotMeta) : null;
      out.push(m && typeof m.week === 'number' ? { ...m, n } : null);
    } catch { out.push(null); }
  }
  return out;
}

/** A slot's game, or null when the slot is empty or its save is not a v5 save. */
export function readSlot(kv: KV, n: number): GameState | null {
  if (!validSlot(n)) return null;
  try { const raw = kv.getItem(slotKey(n)), g: unknown = raw ? JSON.parse(raw) : null; return asSave(g); } catch { return null; }
}

/** A full store: the browsers' names and codes for it, and a full disk for the text UI's files. */
export function isQuota(e: unknown): boolean {
  const x = e as { name?: string; code?: number | string } | null;
  return !!x && (x.name === 'QuotaExceededError' || x.name === 'NS_ERROR_DOM_QUOTA_REACHED' || x.code === 22 || x.code === 1014 || x.code === 'ENOSPC');
}
export const kb = (chars: number): number => Math.max(1, Math.round(chars / 1024));
export function saveErrorText(e: unknown, chars: number): string {
  return isQuota(e)
    ? `Not enough storage for this save (about ${kb(chars)} KB). Delete a slot or export the save to a file, then save again.`
    : `The save failed: ${e instanceof Error ? e.message : String(e)}`;
}

/** Save a game to slot n (overwrites it). Returns null when saved, else the message to show; a failed save leaves the slot as it was. */
export function writeSlot(kv: KV, n: number, g: GameState, name = '', now = Date.now()): string | null {
  if (!validSlot(n)) return `There is no slot ${n} (1 to ${SLOTS}).`;
  return writeKeys(kv, slotKey(n), metaKey(n), g, slotMeta(n, g, name, now));
}
/** a game and its meta under two keys; on a failure the old game goes back (or the pair is cleared) */
function writeKeys(kv: KV, key: string, mkey: string, g: GameState, m: SlotMeta): string | null {
  const body = JSON.stringify(g), meta = JSON.stringify(m);
  let old: string | null = null;
  try { old = kv.getItem(key); } catch { /* unreadable: nothing to put back */ }
  let wrote = false;
  try {
    kv.setItem(key, body); wrote = true;
    kv.setItem(mkey, meta);
    return null;
  } catch (e) {
    if (wrote) { // the game went in, its meta did not (the old meta stands): put the old game back, or clear the pair
      try { if (old != null) kv.setItem(key, old); else kv.removeItem(key); } catch { kv.removeItem(key); kv.removeItem(mkey); }
    }
    return saveErrorText(e, body.length);
  }
}

// D-1103 point 1288 (the designer, 2026-12-09: "add an autosave save slot that autosaves at the start of every weeks, and last 3 weeks is
// kept"): three autosave slots beside the manual ones, written when a week starts (the week number goes up), the oldest overwritten.
export const AUTOS = 3;
const AUTO = 'airaider.v5.auto.';
export const autoKey = (n: number): string => `${AUTO}${n}`;
export const autoMetaKey = (n: number): string => `${AUTO}${n}.meta`;
/** Autosaves 1..AUTOS in their slot order (newest first is the caller's sort); an empty one is null. */
export function listAutos(kv: KV): (SlotMeta | null)[] {
  const out: (SlotMeta | null)[] = [];
  for (let n = 1; n <= AUTOS; n++) {
    try {
      const raw = kv.getItem(autoMetaKey(n)), m = raw ? (JSON.parse(raw) as SlotMeta) : null;
      out.push(m && typeof m.week === 'number' ? { ...m, n } : null);
    } catch { out.push(null); }
  }
  return out;
}
/** The autosaves that hold a game, newest first. */
export const autosNewest = (kv: KV): SlotMeta[] => listAutos(kv).filter((m): m is SlotMeta => !!m).sort((a, b) => b.savedAt - a.savedAt);
export function readAuto(kv: KV, n: number): GameState | null {
  if (!(Number.isInteger(n) && n >= 1 && n <= AUTOS)) return null;
  try { const raw = kv.getItem(autoKey(n)), g: unknown = raw ? JSON.parse(raw) : null; return asSave(g); } catch { return null; }
}
/** A week's start: the game goes to an empty autosave slot, else over the oldest, so the last AUTOS weeks are kept. */
export function writeAuto(kv: KV, g: GameState, now = Date.now()): string | null {
  const list = listAutos(kv), empty = list.findIndex(m => !m);
  const n = empty >= 0 ? empty + 1 : list.reduce((a, m, i) => (m!.savedAt < list[a]!.savedAt ? i : a), 0) + 1;
  return writeKeys(kv, autoKey(n), autoMetaKey(n), g, slotMeta(n, g, `Week ${g.week} (autosave)`, now));
}

export function deleteSlot(kv: KV, n: number): void {
  if (!validSlot(n)) return;
  kv.removeItem(slotKey(n)); kv.removeItem(metaKey(n));
}

const two = (x: number): string => String(x).padStart(2, '0');
/** When a slot was saved, in local time: "2026-12-06 14:05". */
export function savedAtText(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
}
/** One slot as a line (the text UI's list; the GUI draws the same facts as chips). */
export function slotLine(n: number, m: SlotMeta | null): string {
  return m ? `${n}. ${m.name} · week ${m.week} · ${m.gold} gold · ${m.mercs} mercs · seed ${m.seed} · saved ${savedAtText(m.savedAt)}` : `${n}. (empty)`;
}
