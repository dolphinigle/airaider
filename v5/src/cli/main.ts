// Text UI (ARCHITECTURE.md "Text UI"): new / show / do / auto against a save file. Renders state and choices, prints
// events; no rules here. Built for an agent: one command per call, compact screens, numbered choices (D-0322, D-0323).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, choices, newGame, step } from '../engine/index';
import type { Choice, GameState } from '../engine/types';
import { autoPick } from './policy';
import { applySets, bench } from './bench';
import { eventLine, renderScreen } from './screen';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_SAVE = resolve(ROOT, 'saves/cli.json');
const USAGE = `usage: cli new [--seed N] [--save path]      start a seeded game
       cli show [screen] [--json]            the open screen, or open a screen by name (jobs, needs …); --json: the whole state
       cli do <id or number...>              apply choices in a row, then show
       cli auto --weeks N [--quiet false]    the auto-player plays N whole weeks
       cli bench --seeds N --weeks N [--set k=v,k2=v2]   the balance bench: seeds 1..N offline, progress metrics (balance.md §2)
       any command: --save path (default saves/cli.json)`;

function parseArgs(argv: string[]): { cmd: string; rest: string[]; flags: Record<string, string> } {
  const flags: Record<string, string> = {}, rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a.startsWith('--')) { const v = argv[i + 1]; if (v != null && !v.startsWith('--')) { flags[a.slice(2)] = v; i++; } else flags[a.slice(2)] = 'true'; }
    else rest.push(a);
  }
  return { cmd: rest.shift() ?? 'show', rest, flags };
}

const load = (path: string): GameState => {
  if (!existsSync(path)) throw new Error(`No save at ${path}. Run: npm run -s cli -- new --seed 7`);
  return JSON.parse(readFileSync(path, 'utf8')) as GameState;
};
const save = (path: string, s: GameState): void => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(s)); };

/** a choice by id, or by its 1-based list number */
const find = (cs: Choice[], key: string): Choice | undefined => cs.find(c => c.id === key) ?? (/^\d+$/.test(key) ? cs[Number(key) - 1] : undefined);

function apply(s: GameState, c: Choice, print = true): GameState {
  const r = step(s, c.cmd);
  if (print) { console.log(`> [${c.id}] ${c.label}`); for (const e of r.events) { const l = eventLine(e); if (l) console.log(l); } }
  else for (const e of r.events) if (e.t === 'error') console.log(`! ERROR: ${e.text}`);
  return r.state;
}

/** The auto-player plays whole weeks; quiet prints one summary line per week. */
function autoWeeks(s: GameState, weeks: number, quiet: boolean): GameState {
  const end = s.week + weeks;
  let picks = 0, guard = 0;
  while (s.week < end || s.phase !== 'plan' || s.screen.name !== 'board') {
    const c = autoPick(s, choices(s));
    if (!c) { console.log(`! STUCK: no choice at week ${s.week} ${s.phase}/${s.screen.name}`); break; }
    if (++guard > P.week.maxStepsPerWeek) { console.log(`! STUCK: week ${s.week} did not end after ${guard - 1} picks (${s.phase}/${s.screen.name})`); break; }
    const week = s.week;
    s = apply(s, c, !quiet); picks++;
    if (s.week !== week) {
      guard = 0;
      const h = s.history.at(-1)!;
      console.log(`=== week ${h.week}: gold ${h.gold} · Prestige ${h.prestigeHeld}/${h.prestigeInUse} · ${h.mercs} mercs (Lv sum ${h.levelSum}) · quest ${h.quest ? `${h.quest.difficulty} Lv${h.quest.level} ${h.quest.outcome}` : 'none'}`);
    }
  }
  console.log(`=== ${picks} picks`);
  return s;
}

function main(): void {
  const { cmd, rest, flags } = parseArgs(process.argv.slice(2));
  const path = flags.save ? resolve(process.cwd(), flags.save) : DEFAULT_SAVE;
  let s: GameState;
  switch (cmd) {
    case 'new':
      s = newGame({ seed: Number(flags.seed ?? 1) });
      save(path, s);
      console.log(`seed ${s.seed}`);
      console.log(renderScreen(s, choices(s)));
      return;
    case 'show': {
      s = load(path);
      const name = rest[0]; // ui-ai.md Open details: `show <screen>` opens any screen by name (the same 'open' choice the GUI sends)
      if (name && name !== s.screen.name) {
        const cs = choices(s), home = s.screen.from ?? (s.phase === 'plan' ? 'base' : s.phase); // `show base` from a base screen: back
        const c = (name === home ? cs.find(x => x.cmd.t === 'back') : undefined)
          ?? cs.find(x => x.cmd.t === 'open' && x.cmd.screen === name && !x.cmd.id) ?? cs.find(x => x.id === name && x.cmd.t === 'open');
        if (!c) { console.log(`! Can't open "${name}" from ${s.phase}/${s.screen.name}.`); return; }
        s = apply(s, c, false);
        save(path, s);
      }
      console.log(flags.json === 'true' ? JSON.stringify(s, null, 1) : renderScreen(s, choices(s)));
      return;
    }
    case 'do':
      s = load(path);
      if (!rest.length) throw new Error('do <choice id or number> [...]');
      for (const key of rest) {
        const c = find(choices(s), key);
        if (!c) { console.log(`! No choice "${key}" now.`); break; }
        s = apply(s, c);
      }
      save(path, s);
      console.log(renderScreen(s, choices(s)));
      return;
    case 'auto':
      applySets(flags.set);
      s = autoWeeks(load(path), Number(flags.weeks ?? 1), flags.quiet !== 'false');
      save(path, s);
      console.log(renderScreen(s, choices(s)));
      return;
    case 'bench':
      bench(Number(flags.seeds ?? 4), Number(flags.weeks ?? 120), flags.set);
      return;
    default:
      console.log(USAGE);
  }
}

try { main(); } catch (e) { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); }
