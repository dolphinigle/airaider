// Small shared helpers for every module. Pure.

import type { Choice, Command, GameEvent, GameState, Merc, TallyKey } from './types';

/** D-1103 point 1279: gold coming in (a quest's pay, an offer or request paid, a sale, a box's gold, a faction's step): added to the purse and
 *  to the game's running total (s.goldEarned, the Port's bonus). Returns the gold. */
export function earnGold(s: GameState, gold: number): number {
  s.gold += gold;
  if (gold > 0) s.goldEarned = (s.goldEarned ?? 0) + gold;
  return gold;
}

/** A deep copy that is exactly JSON.parse(JSON.stringify(x)) for the plain data a state holds (undefined fields dropped, undefined
 *  in arrays → null, NaN/±Infinity → null, -0 → 0, keys in the same order), walked directly: the bench's top cost was the JSON round trip. */
export const clone = <T>(x: T): T => jsonCopy(x) as T;
function jsonCopy(x: unknown): unknown {
  if (typeof x === 'number') return Number.isFinite(x) ? (x === 0 ? 0 : x) : null;
  if (x === null || typeof x !== 'object') return x;
  if (typeof (x as { toJSON?: unknown }).toJSON === 'function') return JSON.parse(JSON.stringify(x)); // never in a state; kept exact
  if (Array.isArray(x)) {
    const out = new Array(x.length);
    for (let i = 0; i < x.length; i++) { const v = x[i]; out[i] = v === undefined || typeof v === 'function' || typeof v === 'symbol' ? null : jsonCopy(v); }
    return out;
  }
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(x)) {
    const v = (x as Record<string, unknown>)[k];
    if (v === undefined || typeof v === 'function' || typeof v === 'symbol') continue;
    if (k === '__proto__') Object.defineProperty(out, k, { value: jsonCopy(v), enumerable: true, writable: true, configurable: true });
    else out[k] = jsonCopy(v);
  }
  return out;
}

/** A fresh id for anything the game makes: prefix + the state's counter (deterministic, survives the save). */
export function newId(s: GameState, prefix: string): string {
  return `${prefix}${s.nextId++}`;
}
/** An id's number (newId's counter, unique across prefixes): stable choice ids for lists that shrink as the player acts (E-0039 playtest r4). */
export const idNum = (id: string): string => id.replace(/^\D+/, '');

/** Commands compare as JSON with keys sorted at every depth and undefined fields dropped. */
const norm = (x: unknown): unknown =>
  Array.isArray(x) ? x.map(norm)
  : x && typeof x === 'object' ? Object.entries(x).filter(([, v]) => v !== undefined).sort(([p], [q]) => (p < q ? -1 : p > q ? 1 : 0)).map(([k, v]) => [k, norm(v)])
  : x;
/** A command's canonical text (sameCmd's form): compare many choices against one command by computing this once. */
export const cmdKey = (c: Command): string => JSON.stringify(norm(c));
export function sameCmd(a: Command, b: Command): boolean {
  return a.t === b.t && cmdKey(a) === cmdKey(b);
}

/** Count one of this week's progress events (balance.md §2; types/core.ts TallyKey). */
export function tally(s: GameState, key: TallyKey, n = 1): void {
  if (n) s.tally[key] = (s.tally[key] ?? 0) + n;
}

export const err = (ev: GameEvent[], text: string): void => { ev.push({ t: 'error', text }); };
export const info = (ev: GameEvent[], text: string): void => { ev.push({ t: 'info', text }); };

/** Mercs then thralls. */
export const allUnits = (s: GameState): Merc[] => [...s.roster.mercs, ...s.roster.thralls];
export const findUnit = (s: GameState, id: string): Merc | undefined => allUnits(s).find(u => u.id === id);
/** Why a squad cannot go on a quest of `size`, in words; null when it can. D-1103 point 2200 (the designer: "at least one of the
 *  participants must be a merc", "so cannot be all thralls"): full, and never all thralls. Every reader of "the squad goes" asks this. */
export function squadLack(s: GameState, size: number, squad: string[] = s.quest.plan.squad): string | null {
  if (squad.length !== size) return 'the squad is not full';
  return squad.some(id => s.roster.mercs.some(m => m.id === id)) ? null : 'the squad is all thralls: at least one merc must go';
}
export const findMerc = (s: GameState, id: string): Merc | undefined => s.roster.mercs.find(u => u.id === id);

/** A choice list helper: drop duplicates by id (first wins) so one module's slip never breaks a UI. */
export function uniqueChoices(cs: Choice[]): Choice[] {
  const seen = new Set<string>();
  return cs.filter(c => (seen.has(c.id) ? false : (seen.add(c.id), true)));
}

/** A string hash (FNV-1a) for picks that must not draw from the game's rng (fallback text, ui-ai.md). */
export function hash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
export const hashPick = <T>(key: string, xs: readonly T[]): T => xs[hash(key) % xs.length]!;

export const round1 = (x: number): number => Math.round(x * 10) / 10 || 0; // never -0 (state is plain JSON)
/** D-0457: a value stored as whole tenths, shown with one decimal (113 → "11.3"); the only place a tenth is divided for display. */
export const tenths = (t: number): string => (t / 10).toFixed(1);
/** D-0457: a signed tenths shift for display (5 → "+0.5", -40 → "−4.0"). */
export const signedTenths = (t: number): string => (t > 0 ? `+${tenths(t)}` : t < 0 ? `−${tenths(-t)}` : '±0');
/**
 * D-0542 (Prestige's 'held → after', for a unit's Morale or Terror): now and after this week as both UIs print it, '4.2 → 5.1'.
 * Rounded to one decimal; `after` is null when the two match there (one number, no arrow), `dir` colours the after value.
 */
export interface ArrowParts { now: number; after: number | null; dir: 'up' | 'down' | 'same' }
export function moraleArrow(now: number, after: number): ArrowParts {
  const a = round1(now) || 0, b = round1(after) || 0; // || 0: no "-0"
  return a === b ? { now: a, after: null, dir: 'same' } : { now: a, after: b, dir: b > a ? 'up' : 'down' };
}
/** The text UI's form of moraleArrow: "4.2 → 5.1", or "4.2" when the two match at one decimal. */
export const moraleArrowText = (now: number, after: number): string => {
  const p = moraleArrow(now, after);
  return p.after == null ? String(p.now) : `${p.now} → ${p.after}`;
};
export const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);
export const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/** D-0361: a unit's two short remarks. Treat as read-only. */
export const voiceExamples = (m: Pick<Merc, 'speechExamples'>): string[] => m.speechExamples ?? [];
