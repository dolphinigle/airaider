// E-0161: the golden generator for the WP refactor (D-0498). Plays the CLI auto-player (AI off, default habits) on seeds 1-6 for
// 60 weeks and snapshots, per week, the figures the refactor must not move: every building's output and efficiency, the Prestige
// held / in use / per source, each merc's Morale and needs, gold, and the stock of every good (all rounded to 1e-6).
//   regenerate:  npx tsx test/wp-golden-gen.ts --write      (writes test/wp-golden.json; only from a tree whose numbers you mean to keep)
//   inspect:     npx tsx test/wp-golden-gen.ts --dump <seed> <week> [start|end|done]
// Snapshots per week W (W = the game's week number): start = the first state of the week, before any action; end = the state at the
// End week pick (after the player's actions, before the week resolves); done = the state right after the week resolved.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { choices, newGame, step } from '../src/engine/index';
import type { GameState } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';

export const SEEDS = [1, 2, 3, 4, 5, 6];
export const WEEKS = 60;
export const FULL_WEEKS = [1, 2, 5, 10, 20, 40, 60];
export const KINDS = ['start', 'end', 'done'] as const;
export type Kind = (typeof KINDS)[number];
export type Snap = Record<string, unknown>;

const r6 = (x: number): number => { const v = Math.round(x * 1e6) / 1e6; return v === 0 ? 0 : v; };
/** Round every number to 1e-6 and sort every object's keys, so the same figures always serialize the same. */
export function norm(x: unknown): unknown {
  if (typeof x === 'number') return Number.isFinite(x) ? r6(x) : String(x);
  if (Array.isArray(x)) return x.map(norm);
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => [k, norm(v)]));
  return x;
}

/** The figures a WP refactor must keep: per building output and eff, Prestige, each merc's Morale and needs, gold, stock. */
export function snapshot(s: GameState): Snap {
  const b = s.base;
  return norm({
    week: s.week,
    gold: s.gold,
    stock: s.stock,
    buildings: Object.fromEntries(Object.values(b.buildings).map(x => [x.name, { output: b.output[x.name] ?? null, eff: x.eff, tier: x.tier }])),
    prestige: {
      held: b.prestige.held,
      inUse: b.prestige.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0),
      sources: b.prestige.sources,
      entries: b.prestige.entries.map(e => ({ id: e.id, cost: e.cost, disabled: e.disabled, eff: e.eff })),
    },
    mercs: Object.fromEntries(s.roster.mercs.map(m => [m.id, { morale: m.morale, level: m.moraleLevel, needs: m.needs }])),
  }) as Snap;
}

export const hashOf = (x: unknown): string => createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 12);

export interface WeekRec { hash: Record<Kind, string>; full?: Record<Kind, Snap> }
export interface SeedGolden { weeks: Record<string, WeekRec>; stuck: string | null }

/** Play one seed; the snapshots by week number. */
export function playGolden(seed: number, weeks = WEEKS): { snaps: Record<number, Partial<Record<Kind, Snap>>>; stuck: string | null } {
  let s = newGame({ seed });
  const snaps: Record<number, Partial<Record<Kind, Snap>>> = {};
  const put = (w: number, k: Kind, st: GameState): void => { (snaps[w] ??= {})[k] = snapshot(st); };
  let stuck: string | null = null, guard = 0, startedFor = -1; // the End week 'go' resolves the week (history grows) while s.week still shows it: start = the first plan-phase state of a week
  while (s.history.length < weeks) {
    if (s.phase === 'plan' && s.week !== startedFor) { put(s.week, 'start', s); startedFor = s.week; guard = 0; }
    const cs = choices(s), c = autoPick(s, cs);
    if (!c) { stuck = `no choice at week ${s.week} ${s.phase}/${s.screen.name}`; break; }
    if (++guard > 600) { stuck = `week ${s.week} did not end after ${guard} picks`; break; }
    const week = s.week, hist = s.history.length;
    if (c.id === 'end') put(week, 'end', s);
    s = step(s, c.cmd).state;
    if (s.history.length > hist) put(week, 'done', s);
  }
  return { snaps, stuck };
}

export function buildGolden(): { meta: Record<string, unknown>; seeds: Record<string, SeedGolden> } {
  const seeds: Record<string, SeedGolden> = {};
  for (const seed of SEEDS) {
    const { snaps, stuck } = playGolden(seed);
    const weeks: Record<string, WeekRec> = {};
    for (const [w, by] of Object.entries(snaps)) {
      const hash = Object.fromEntries(KINDS.map(k => [k, by[k] ? hashOf(by[k]) : ''])) as Record<Kind, string>;
      weeks[w] = { hash };
      if (FULL_WEEKS.includes(Number(w))) weeks[w]!.full = Object.fromEntries(KINDS.filter(k => by[k]).map(k => [k, by[k]!])) as Record<Kind, Snap>;
    }
    seeds[String(seed)] = { weeks, stuck };
  }
  return { meta: { about: 'E-0161 golden for the WP refactor (D-0498); regenerate only by choice: npx tsx test/wp-golden-gen.ts --write', seeds: SEEDS, weeks: WEEKS, fullWeeks: FULL_WEEKS, kinds: KINDS, rounding: 1e-6 }, seeds };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const a = process.argv.slice(2);
  if (a[0] === '--write') {
    const g = buildGolden();
    const path = fileURLToPath(new URL('./wp-golden.json', import.meta.url));
    writeFileSync(path, JSON.stringify(g) + '\n');
    console.log(`wrote ${path}`);
  } else if (a[0] === '--dump') {
    const seed = Number(a[1]), week = Number(a[2]), kind = (a[3] ?? 'end') as Kind;
    const { snaps } = playGolden(seed, week);
    console.log(JSON.stringify(snaps[week]?.[kind], null, 1));
  } else console.log('usage: --write | --dump <seed> <week> [start|end|done]');
}
