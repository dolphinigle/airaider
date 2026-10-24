// Text UI (ARCHITECTURE.md "Text UI"): new / show / do / auto / play against a save file. Renders choices, prints events; no rules.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { choices, newGame, start, step } from '../engine/index';
import type { Choice, FightKind, GameEvent, GameState, Mode } from '../engine/types';
import { autoPick, campaignPick, newMem } from './policy';
import { describe, eventLine, renderScreen } from './screen';
import { FOE_MODS, splitMod } from '../engine/data/foes';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_SAVE = resolve(ROOT, 'saves/cli.json');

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
const printEvents = (evs: GameEvent[]): void => { for (const e of evs) { const l = eventLine(e); if (l) console.log(l); } };

/** a choice by id, or by its 1-based list number */
function find(cs: Choice[], key: string): Choice | undefined {
  return cs.find(c => c.id === key) ?? (/^\d+$/.test(key) ? cs[Number(key) - 1] : undefined);
}

function apply(state: GameState, c: Choice): GameState {
  console.log(`> [${c.id}] ${c.label}`);
  const r = step(state, c.cmd);
  printEvents(r.events);
  return r.state;
}

function newOpts(flags: Record<string, string>): Parameters<typeof newGame>[0] {
  const kind = flags.kind as FightKind | undefined;
  if (kind && !['hallway', 'room', 'boss'].includes(kind)) throw new Error(`--kind must be hallway, room or boss`);
  const fam = flags.family ? flags.family[0]!.toUpperCase() + flags.family.slice(1).toLowerCase() : undefined;
  return {
    seed: Number(flags.seed ?? Date.now() % 100000), mode: (flags.mode as Mode) ?? 'skirmish', level: Number(flags.level ?? 1),
    size: flags.size === '3' ? 3 : 4, family: fam, kind,
  };
}

/** auto-play whole campaign weeks; quiet prints only the campaign lines (no fight blow-by-blow) and one summary per week */
function autoWeeks(state: GameState, weeks: number, quiet: boolean): GameState {
  const camp = () => state.campaign!, end = camp().week + weeks, mem = newMem();
  let steps = 0, weekSteps = 0, week = camp().week;
  while (camp().week < end) {
    const cs = choices(state), c = campaignPick(state, cs, mem);
    if (!c) { console.log(`! STUCK: no choice at week ${camp().week} ${camp().phase} ${state.screen}`); break; }
    if (++weekSteps > 4000) { console.log(`! STUCK: week ${camp().week} did not end after 4000 picks (${camp().phase} ${state.screen}, open ${camp().open})`); break; }
    const r = step(state, c.cmd), fight = state.screen === 'fight';
    if (!quiet || !fight || c.cmd.t === 'retreat') console.log(`> [${c.id}] ${c.label}`);
    const inFight = fight || r.state.screen === 'fight';
    for (const e of r.events) {
      if (e.t === 'error') console.log(`! ERROR: ${e.text}`);
      else if (!quiet || !inFight || ['fightEnd', 'death', 'check'].includes(e.t)) { const l = eventLine(e); if (l) console.log(l); }
    }
    state = r.state; steps++;
    if (camp().week !== week) {
      const k = camp(), alive = k.roster.filter(u => !u.dead);
      console.log(`=== end of week ${week}: ${k.gold} gold · Prestige ${k.tier} · ${alive.length} mercs (${alive.map(u => `${u.name} Lv${u.level} ${u.stress}s${u.injuries.length ? ' ' + u.injuries.length + 'inj' : ''}`).join(', ')}) · fallen ${k.roster.length - alive.length} · last: ${k.history.at(-1)?.week === week ? k.history.at(-1)!.outcome : 'no quest'}\n`);
      week = k.week; weekSteps = 0;
    }
  }
  const h = camp().history;
  console.log(`=== ${steps} picks · quests ${h.length}: ${['win', 'retreat', 'wipe'].map(o => `${h.filter(x => x.outcome === o).length} ${o}`).join(', ')}`);
  return state;
}

async function main(): Promise<void> {
  const { cmd, rest, flags } = parseArgs(process.argv.slice(2));
  const path = flags.save ? resolve(process.cwd(), flags.save) : DEFAULT_SAVE;
  let state: GameState;
  switch (cmd) {
    case 'new': {
      const r = start(newOpts(flags));
      state = r.state;
      save(path, state);
      console.log(`seed ${state.seed}${state.skirmish ? ' · ' + (state.skirmish.pack ?? '') : ' · campaign'}`);
      printEvents(r.events);
      console.log(renderScreen(state, choices(state)));
      return;
    }
    case 'info': { // every unit's full kit and what each foe mod does (a GUI's tooltips, as text)
      state = load(path);
      const f = state.fight;
      if (!f) return;
      for (const u of Object.values(f.units).filter(x => !x.dead || x.corpse)) {
        console.log(`${u.emoji} ${u.name}${u.side === 'foe' ? ` (${u.role}${u.family ? ', ' + u.family : ''}) speed ${u.speed}` : ''} · Defense ${Object.entries(u.resist.defense).filter(([, v]) => v).map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(' ') || 'none'} · resist debuff ${Math.round(u.resist.debuff * 100)}% stun ${Math.round(u.resist.stun * 100)}% move ${Math.round(u.resist.move * 100)}%`);
        for (const m of u.mods ?? []) { const { base, plus } = splitMod(m), d = FOE_MODS[base]; if (d) console.log(`    [${m}] ${plus ? d.text[1] ?? d.text[0] : d.text[0]}`); }
        const kit = u.side === 'merc' ? u.abilities.filter(a => u.equipped.includes(a.id)) : u.abilities;
        for (const a of kit) console.log(`    • ${a.name}${a.mods?.length ? ' {' + a.mods.join(', ') + '}' : ''}: ${describe(a)}`);
      }
      return;
    }
    case 'show':
      state = load(path);
      console.log(renderScreen(state, choices(state)));
      return;
    case 'do': {
      state = load(path);
      if (!rest.length) throw new Error('do <choice id or number> [...]');
      for (const key of rest) {
        const c = find(choices(state), key);
        if (!c) { console.log(`! No choice "${key}" now.`); break; }
        state = apply(state, c);
      }
      save(path, state);
      console.log(renderScreen(state, choices(state)));
      return;
    }
    case 'auto': {
      state = load(path);
      if (flags.weeks) { state = autoWeeks(state, Number(flags.weeks), flags.quiet !== 'false'); save(path, state); console.log(renderScreen(state, choices(state))); return; }
      const n = Number(rest[0] ?? 1), mem = newMem();
      for (let i = 0; i < n; i++) {
        const cs = choices(state);
        if (flags.stop !== 'false' && i > 0 && (cs.every(c => c.cmd.t === 'newFight') || (state.mode === 'campaign' && state.screen !== 'fight'))) break; // stop at a fight's end unless --stop false
        const c = state.mode === 'campaign' ? campaignPick(state, cs, mem) : autoPick(cs);
        if (!c) break;
        state = apply(state, c);
      }
      save(path, state);
      console.log(renderScreen(state, choices(state)));
      return;
    }
    case 'play': {
      state = existsSync(path) && !flags.seed ? load(path) : newGame(newOpts(flags));
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      try {
        for (;;) {
          const cs = choices(state);
          console.log(renderScreen(state, cs));
          const key = (await rl.question('choice (q to quit)> ')).trim();
          if (key === 'q' || key === 'quit') break;
          const c = find(cs, key);
          if (!c) { console.log(`! No choice "${key}".`); continue; }
          state = apply(state, c);
          save(path, state);
        }
      } finally { rl.close(); }
      return;
    }
    default:
      console.log('usage: cli new [--mode skirmish|campaign] [--seed N] [--level 1-10] [--size 3|4] [--family Bandits|Cult|Undead|Beasts|Constructs] [--kind hallway|room|boss] [--save path]\n       | show | info | do <id or number...> | auto [n] [--stop false] | auto --weeks N [--quiet false] | play');
  }
}

main().catch(e => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
