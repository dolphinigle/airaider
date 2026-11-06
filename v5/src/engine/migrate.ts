// Save migrations (pure: no IO). A loader reads `migrationNotes(raw, save)` on the loaded save first: when it is not empty the
// loader makes its own backup copy (the CLI a .bak-<n> file, the GUI a localStorage backup key), shows the notes, then
// runs `upgradeSave` (index.ts) and writes the result.
import { P } from './params';
import type { GameState, Merc } from './types';

/** D-0410: the skill Performance is now Artistry (the old name is only ever the skill in a save). */
export const RENAMED_SKILLS: Readonly<Record<string, string>> = { Performance: 'Artistry' };

const WORDS = new RegExp(`\\b(${Object.keys(RENAMED_SKILLS).join('|')})\\b`, 'g');
const swap = (text: string): string => text.replace(WORDS, w => RENAMED_SKILLS[w]!);

/** True when the save text still holds an old skill name (the loaders back it up before migrating). */
export const needsRename = (raw: string): boolean => { WORDS.lastIndex = 0; return WORDS.test(raw); };

/**
 * A copy of the value with every old skill name renamed, in object keys (a merc's `skills`, requests' maps, history sums) and in
 * strings (jobs, goals, requests, AI requests, history lines): whole words only, so other text is left alone.
 */
export function renameSkills<T>(value: T): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return swap(v);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [swap(k), walk(x)]));
    return v;
  };
  return walk(value) as T;
}

// ------------------------------------------------------------ D-0390: the XP bar holds one level

export interface XpClamp { unit: string; name: string; skill: string | null; from: number; to: number }

/**
 * D-0390: every XP bar in a save that holds more than one full bar (merc XP before D-0390 banked without limit): the unit, the
 * skill (null for the merc's own bar), what it held and what the bar keeps. Captives and mercs; the top level has no bar.
 */
export function xpExcess(s: GameState): XpClamp[] {
  const out: XpClamp[] = [], room = (need: number | undefined): number => (need ?? Infinity) * P.roster.xpBank;
  for (const m of [...s.roster.mercs, ...s.roster.captives] as Merc[]) {
    if (m.level < P.roster.maxLevel && m.xp > room(P.roster.xpToNext[m.level])) out.push({ unit: m.id, name: m.name, skill: null, from: m.xp, to: room(P.roster.xpToNext[m.level]) });
    for (const [k, sk] of Object.entries(m.skills)) {
      if (sk && sk.level < P.roster.maxLevel && sk.xp > room(P.roster.skillXpToNext[sk.level])) out.push({ unit: m.id, name: m.name, skill: k, from: sk.xp, to: room(P.roster.skillXpToNext[sk.level]) });
    }
  }
  return out;
}

/** A copy with those bars cut to one full bar (the excess is only in the backup the loader made). */
export function clampXp(s: GameState): GameState {
  const cuts = xpExcess(s);
  if (!cuts.length) return s;
  const c = JSON.parse(JSON.stringify(s)) as GameState;
  for (const m of [...c.roster.mercs, ...c.roster.captives]) {
    for (const x of cuts) if (x.unit === m.id) { if (x.skill == null) m.xp = x.to; else m.skills[x.skill as keyof Merc['skills']]!.xp = x.to; }
  }
  return c;
}

/**
 * What a save needs a backup for, as ready lines (empty: nothing to migrate). The loader backs the file up and shows these.
 * `raw` is the save text (the rename is found in it), `s` the parsed save.
 */
export function migrationNotes(raw: string, s: GameState): string[] {
  const notes: string[] = [];
  if (needsRename(raw)) notes.push('Performance is now Artistry (D-0410).');
  const cuts = xpExcess(s);
  if (cuts.length) {
    const lost = Math.round(cuts.reduce((a, x) => a + x.from - x.to, 0));
    notes.push(`The XP bar holds one level (D-0390): ${cuts.length} bar${cuts.length === 1 ? '' : 's'} cut to a full bar, ${lost} XP dropped: ${cuts.slice(0, 6).map(x => `${x.name}${x.skill ? ` ${x.skill}` : ''} ${Math.round(x.from)} to ${x.to}`).join('; ')}${cuts.length > 6 ? `; and ${cuts.length - 6} more` : ''}.`);
  }
  return notes;
}
