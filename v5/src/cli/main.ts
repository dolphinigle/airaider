// Text UI (ARCHITECTURE.md "Text UI"): new / show / do / auto against a save file. Renders state and choices, prints
// events; no rules here. Built for an agent: one command per call, compact screens, numbered choices (D-0322, D-0323).

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, choices, migrationNotes, newGame, step, upgradeSave } from '../engine/index';
import type { Choice, GameEvent, GameState } from '../engine/types';
import { autoPick, setIgnoreOptional } from './policy';
import { applySets, bench } from './bench';
import { calib, curve } from './calib';
import { eventLine, renderScreen } from './screen';
import { aiOptions, printAiLog, renderPrompts, settleAi } from './ai';
import type { AiOptions } from '../ai/index';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_SAVE = resolve(ROOT, 'saves/cli.json');
const USAGE = `usage: cli new [--seed N] [--save path]      start a seeded game
       cli show [screen] [--json]            the open screen, or open a screen by name (jobs, needs …); --json: the whole state
       cli do <id or number...>              apply choices in a row, then show
       cli auto --weeks N [--quiet false] [--ignore]   the auto-player plays N whole weeks (--ignore: it ignores the pens and the forge, BT-011)
       cli bench --seeds N --weeks N [--from S] [--set k=v,k2=v2] [--profile spread|quest|requests] [--ignore]   the balance bench: seeds S..S+N-1 (S 1) offline, progress metrics (balance.md §2); the profile is the auto-player's gold-avenue spec (BT-009); --ignore plays a player who ignores the pens and the forge (BT-011)
       cli calib --seeds N --weeks N [--every 3] [--runs 40] [--node-runs 6] [--from S] [--set k=v]   shown odds against the real run (calibration bins)
       cli curve --seeds N --weeks N [--every 2] [--from S] [--set k=v]   the board's odds by week, squad size and difficulty (the fighter curve)
       cli theme <building> <text...>        theme a building (free text; the AI writes the rest, D-0303)
       cli retreat [second]                  retreat from the run; with a second, the next fight plays up to it and the squad leaves there (D-0326)
       cli target <building> <good> <n|off>  make a ticked good until n in stock (D-0324; quote a building name with spaces)
       cli ailog [--n 20] [--full] [--provider haiku]   the AI call log (saves/ai-calls.jsonl)
       cli prompts [--seed 7]                render one prompt of each AI call kind to test/prompts/*.txt
       any command: --save path (default saves/cli.json) · --ai off|luna|sonnet|haiku|codex-luna|codex-sol (default off: the AI answers after each step)
                    · --fights full (print every hit; by default a fight prints who falls and its result)`;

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
  const raw = readFileSync(path, 'utf8');
  const old = JSON.parse(raw) as GameState, notes = migrationNotes(raw, old);
  const g = upgradeSave(old); // D-0331: an older save gets its weak abilities
  if (notes.length) { // D-0410, D-0390: a migration that changes the save: keep the old file as <save>.bak-<n>, then write the migrated one
    let n = 1;
    while (existsSync(`${path}.bak-${n}`)) n++;
    copyFileSync(path, `${path}.bak-${n}`);
    writeFileSync(path, JSON.stringify(g));
    console.error(`Save migrated; the old file is kept as ${path}.bak-${n}\n${notes.map(x => `  ${x}`).join('\n')}`);
  }
  return g;
};
const save = (path: string, s: GameState): void => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(s)); };

/** a choice by id, or by its 1-based list number */
const find = (cs: Choice[], key: string): Choice | undefined => cs.find(c => c.id === key) ?? (/^\d+$/.test(key) ? cs[Number(key) - 1] : undefined);

/** E-0039 playtest: a fight's every hit runs to ~150 lines; by default print only who falls and the result (`--fights full`: every hit). */
let FULL_FIGHTS = false;
const BLOW = new Set(['hit', 'heal', 'token']);
const printEvent = (e: GameEvent): void => { if (!FULL_FIGHTS && BLOW.has(e.t)) return; const l = eventLine(e); if (l) console.log(l); };
function apply(s: GameState, c: Choice, print = true): GameState {
  const r = step(s, c.cmd);
  if (print) { console.log(`> [${c.id}] ${c.label}`); for (const e of r.events) printEvent(e); }
  else for (const e of r.events) if (e.t === 'error') console.log(`! ERROR: ${e.text}`);
  return r.state;
}
/** --ai: the AI answers every waiting request after a step (ui-ai.md "The text UI") */
let AI: AiOptions | null = null;
const settled = (s: GameState, print = true): Promise<GameState> => settleAi(s, AI, print ? printEvent : () => undefined);

/** The auto-player plays whole weeks; quiet prints one summary line per week. */
async function autoWeeks(s: GameState, weeks: number, quiet: boolean): Promise<GameState> {
  const end = s.week + weeks;
  let picks = 0, guard = 0;
  while (s.week < end || s.phase !== 'plan' || s.screen.name !== 'board') {
    const c = autoPick(s, choices(s));
    if (!c) { console.log(`! STUCK: no choice at week ${s.week} ${s.phase}/${s.screen.name}`); break; }
    if (++guard > P.week.maxStepsPerWeek) { console.log(`! STUCK: week ${s.week} did not end after ${guard - 1} picks (${s.phase}/${s.screen.name})`); break; }
    const week = s.week;
    s = await settled(apply(s, c, !quiet), !quiet); picks++;
    if (s.week !== week) {
      guard = 0;
      const h = s.history.at(-1)!;
      console.log(`=== week ${h.week}: gold ${h.gold} · Prestige ${h.prestigeHeld}/${h.prestigeInUse} · ${h.mercs} mercs (Lv sum ${h.levelSum}) · quest ${h.quest ? `${h.quest.difficulty} Lv${h.quest.level} ${h.quest.outcome}` : 'none'}`);
    }
  }
  console.log(`=== ${picks} picks`);
  return s;
}

async function main(): Promise<void> {
  const { cmd, rest, flags } = parseArgs(process.argv.slice(2));
  FULL_FIGHTS = flags.fights === 'full';
  // a closed pipe (`| head`) ends the run quietly; the save is written before anything prints
  process.stdout.on('error', e => { if ((e as NodeJS.ErrnoException).code === 'EPIPE') process.exit(0); throw e; });
  if (!['bench', 'calib', 'curve', 'ailog', 'prompts'].includes(cmd)) AI = aiOptions(flags.ai); // the bench always runs offline (D-0323)
  const path = flags.save ? resolve(process.cwd(), flags.save) : DEFAULT_SAVE;
  let s: GameState;
  switch (cmd) {
    case 'new':
      s = await settled(newGame({ seed: Number(flags.seed ?? 1) }));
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
        s = await settled(apply(s, c, false));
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
        s = await settled(apply(s, c));
      }
      save(path, s);
      console.log(renderScreen(s, choices(s)));
      return;
    case 'auto':
      applySets(flags.set);
      setIgnoreOptional(flags.ignore === 'true'); // BT-011: the player who ignores the pens and the forge
      s = await autoWeeks(load(path), Number(flags.weeks ?? 1), flags.quiet !== 'false');
      save(path, s);
      console.log(renderScreen(s, choices(s)));
      return;
    case 'bench':
      bench(Number(flags.seeds ?? 4), Number(flags.weeks ?? 120), flags.set, Number(flags.from ?? 1), flags.profile, flags.ignore === 'true');
      return;
    case 'curve':
      curve(Number(flags.seeds ?? 3), Number(flags.weeks ?? 120), { every: Number(flags.every ?? 2), from: Number(flags.from ?? 1), set: flags.set });
      return;
    case 'calib':
      calib(Number(flags.seeds ?? 3), Number(flags.weeks ?? 60), { every: Number(flags.every ?? 3), runs: Number(flags.runs ?? 40), nodeRuns: Number(flags['node-runs'] ?? 6), from: Number(flags.from ?? 1), set: flags.set });
      return;
    case 'theme': { // D-0303: free text, outside choices (text parity with the GUI's theme box)
      s = load(path);
      const [building, ...words] = rest;
      const r = step(s, { t: 'theme', building: building ?? '', text: words.join(' ') });
      for (const e of r.events) printEvent(e);
      s = await settled(r.state);
      save(path, s);
      console.log(renderScreen(s, choices(s)));
      return;
    }
    case 'retreat': { // D-0326: a Retreat pressed mid-fight, at a chosen second (text parity with the GUI's Retreat button)
      s = load(path);
      const r = step(s, { t: 'retreat', ...(rest[0] != null ? { at: Number(rest[0]) } : {}) });
      console.log(`> retreat${rest[0] != null ? ` at ${rest[0]}s` : ''}`);
      for (const e of r.events) printEvent(e);
      s = await settled(r.state);
      save(path, s);
      console.log(renderScreen(s, choices(s)));
      return;
    }
    case 'target': { // D-0324: a make-until target, any number, outside choices (text parity with the Building card's box)
      s = load(path);
      const [building, good, n] = rest;
      const r = step(s, { t: 'makeUntil', building: building ?? '', good: good ?? '', n: n == null || n === 'off' ? null : Number(n) });
      for (const e of r.events) printEvent(e);
      s = await settled(r.state);
      save(path, s);
      console.log(renderScreen(s, choices(s)));
      return;
    }
    case 'ailog': printAiLog(flags); return;
    case 'prompts': renderPrompts(Number(flags.seed ?? 7)); return;
    default:
      console.log(USAGE);
  }
}

main().catch(e => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
