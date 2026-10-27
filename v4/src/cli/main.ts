// Text UI (ARCHITECTURE.md "Text UI"): new / show / do / auto / play against a save file. Renders choices, prints events; no rules.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { abilityEstimate, choices, levelsReady, levelUpPicks, modLabel, newGame, pickOffer, start, step } from '../engine/index';
import type { Ability, Choice, FightKind, GameEvent, GameState, Mode, Unit } from '../engine/types';
import { autoPick, campaignPick, newMem } from './policy';
import { describe, detailLines, estLine, eventLine, modLines, renderScreen } from './screen';
import { FOE_MODS, splitMod } from '../engine/data/foes';
import { aiRequests } from '../engine/index';
import { settle, type AiOptions, type RecruitSkills } from '../ai/index';
import { logToFile, nodeTransport } from '../ai/node';
import { PROVIDERS, isProvider } from '../ai/providers';
import { ailog, recruitLab, renderPrompts } from './ailab';
import { seedSearch } from './seeds';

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

// ------------------------------------------------------------ AI text (step 4): --ai answers every waiting request after each step
let AI: AiOptions | null = null;
function aiSetup(flags: Record<string, string>): void {
  if (flags.ai !== 'true' && flags.ai !== 'on') return;
  const provider = flags.provider ?? 'luna';
  if (!isProvider(provider)) throw new Error('--provider must be luna, sonnet or haiku');
  const rs = flags['recruit-skills'];
  if (rs && rs !== 'ai' && rs !== 'engine') throw new Error('--recruit-skills must be ai or engine');
  const t = nodeTransport(provider);
  if ('missing' in t) { console.log(`! --ai (${PROVIDERS[provider].label}): ${t.missing}; fallback text only.`); return; }
  AI = { transport: t.transport, provider, onCall: r => logToFile(r), ...(rs ? { recruitSkills: rs as RecruitSkills } : {}) };
}
/** answer the engine's AI text requests (no-op without --ai); prints what the AI changed */
async function withAi(state: GameState, print = true): Promise<GameState> {
  if (!AI || !aiRequests(state).length) return state;
  const r = await settle(state, AI);
  if (print) printEvents(r.events);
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

/** a quest's own line (node, outcome, end), printed even in quiet mode when it comes out of a fight step */
const questLine = (s: GameState, e: GameEvent): boolean => e.t === 'info' && !!(s.campaign?.run?.lines.includes(e.text) || s.campaign?.last?.lines.includes(e.text));
/** auto-play whole campaign weeks; quiet prints only the campaign lines (no fight blow-by-blow) and one summary per week */
async function autoWeeks(state: GameState, weeks: number, quiet: boolean): Promise<GameState> {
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
      else if (!quiet || !inFight || ['fightEnd', 'death', 'check'].includes(e.t) || questLine(r.state, e)) { const l = eventLine(e); if (l) console.log(l); }
    }
    state = await withAi(r.state, !quiet || !inFight); steps++;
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

/** info <key>: a choice id (aN: vs its target), e<k> on an open merc screen, or an ability name (acting merc first, then every unit, roster, recruits) */
function infoAbility(state: GameState, key: string): void {
  const f = state.fight && !state.fight.result ? state.fight : null;
  const ch = /^a\d+$/.test(key) ? choices(state).find(c => c.id === key) : undefined;
  if (ch && ch.cmd.t === 'ability' && f) {
    const u = f.units[ch.cmd.unit]!, a = u.abilities.find(x => x.id === (ch.cmd as { ability: string }).ability)!;
    console.log(detailLines(u, a, state, ch.cmd.target, '').join('\n'));
    return;
  }
  const camp = state.campaign, open = camp?.open?.startsWith('merc:') ? camp.roster.find(u => u.id === camp.open!.slice(5)) : undefined;
  const ek = /^e(\d+)$/.exec(key);
  if (ek && open) { const a = open.abilities[Number(ek[1]) - 1]; if (a) { console.log(detailLines(open, a, state, undefined, '').join('\n')); return; } }
  const units: Unit[] = [];
  if (f?.acting) units.push(f.units[f.acting]!);
  if (f) units.push(...Object.values(f.units));
  if (open) units.push(open);
  if (camp) units.push(...camp.roster, ...(camp.pending ?? []).flatMap(p => (p.unit ? [p.unit] : [])));
  const low = key.toLowerCase();
  for (const u of units) {
    const a: Ability | undefined = u.abilities.find(x => x.name.toLowerCase() === low) ?? u.abilities.find(x => x.name.toLowerCase().includes(low));
    if (a) { console.log(`${u.name}:\n${detailLines(u, a, state, undefined, '').join('\n')}`); return; }
  }
  for (const u of camp?.roster ?? []) { // a level-up pick's cards (the Training Hall shows them, D-0104, D-0244)
    if (!u.career || !levelsReady(u)) continue;
    for (const p of levelUpPicks(u)) for (const a of pickOffer(u, p)?.cards ?? []) {
      if (a.name.toLowerCase() === low || a.name.toLowerCase().includes(low)) { console.log(`${u.name} (Lv ${u.level + 1} pick, ${p}):\n${detailLines(u, a, state, undefined, '').join('\n')}`); return; }
    }
  }
  console.log(`! No ability "${key}" here.`);
}

async function main(): Promise<void> {
  const { cmd, rest, flags } = parseArgs(process.argv.slice(2));
  const path = flags.save ? resolve(process.cwd(), flags.save) : DEFAULT_SAVE;
  aiSetup(flags);
  let state: GameState;
  switch (cmd) {
    case 'new': {
      const r = start(newOpts(flags));
      console.log(`seed ${r.state.seed}${r.state.skirmish ? ' · ' + (r.state.skirmish.pack ?? '') : ' · campaign'}`);
      printEvents(r.events);
      state = await withAi(r.state);
      save(path, state);
      console.log(renderScreen(state, choices(state)));
      return;
    }
    case 'info': { // every unit's full kit and what each foe mod does (a GUI's tooltips, as text); info <ability|aN|eK>: one ability's full details (D-0212)
      state = load(path);
      if (rest.length) { infoAbility(state, rest.join(' ')); return; }
      const f = state.fight;
      if (!f || f.result) { const camp = state.campaign, open = camp?.open?.startsWith('merc:') ? camp.roster.find(u => u.id === camp.open!.slice(5)) : undefined;
        if (open) for (const a of open.abilities) console.log(detailLines(open, a, state).join('\n'));
        else console.log('info <ability name>: an ability\'s full details (open a merc screen, m<n>, for all of its abilities)');
        if (!f) return; }
      for (const u of Object.values(f.units).filter(x => !x.dead || x.corpse)) {
        console.log(`${u.emoji} ${u.name}${u.side === 'foe' ? ` (${u.role}${u.family ? ', ' + u.family : ''}) speed ${u.speed}` : ''} · Defense ${Object.entries(u.resist.defense).filter(([, v]) => v).map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(' ') || 'none'} · resist debuff ${Math.round(u.resist.debuff * 100)}% stun ${Math.round(u.resist.stun * 100)}% move ${Math.round(u.resist.move * 100)}%`);
        for (const m of u.mods ?? []) { const { base, plus } = splitMod(m), d = FOE_MODS[base]; if (d) console.log(`    [${m}] ${plus ? d.text[1] ?? d.text[0] : d.text[0]}`); }
        const kit = u.side === 'merc' ? u.abilities.filter(a => u.equipped.includes(a.id)) : u.abilities;
        for (const a of kit) { const e = estLine(abilityEstimate(u, a, state)); console.log([`    • ${a.name}${a.mods?.length ? ' {' + a.mods.map(modLabel).join(', ') + '}' : ''}: ${describe(a, undefined, u)}${e ? ` · ${e}` : ''}`, ...modLines(a, '        ')].join('\n')); }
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
        state = await withAi(apply(state, c));
      }
      save(path, state);
      console.log(renderScreen(state, choices(state)));
      return;
    }
    case 'rename': { // rename <merc number, id or name> <new name...>: free text, so no listed choice
      state = load(path);
      const [who, ...name] = rest, roster = state.campaign?.roster ?? [];
      const u = /^\d+$/.test(who ?? '') ? roster[Number(who) - 1] : roster.find(x => x.id === who || x.name.toLowerCase() === who?.toLowerCase());
      if (!u || !name.length) throw new Error('rename <merc number, id or name> <new name>');
      const r = step(state, { t: 'rename', merc: u.id, name: name.join(' ') });
      printEvents(r.events);
      save(path, r.state);
      return;
    }
    case 'auto': {
      state = load(path);
      if (flags.weeks) { state = await autoWeeks(state, Number(flags.weeks), flags.quiet !== 'false'); save(path, state); console.log(renderScreen(state, choices(state))); return; }
      const n = Number(rest[0] ?? 1), mem = newMem();
      for (let i = 0; i < n; i++) {
        const cs = choices(state);
        if (flags.stop !== 'false' && i > 0 && (cs.every(c => c.cmd.t === 'newFight') || (state.mode === 'campaign' && state.screen !== 'fight'))) break; // stop at a fight's end unless --stop false
        const c = state.mode === 'campaign' ? campaignPick(state, cs, mem) : autoPick(cs);
        if (!c) break;
        state = await withAi(apply(state, c));
      }
      save(path, state);
      console.log(renderScreen(state, choices(state)));
      return;
    }
    case 'play': {
      state = await withAi(existsSync(path) && !flags.seed ? load(path) : newGame(newOpts(flags)));
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      try {
        for (;;) {
          const cs = choices(state);
          console.log(renderScreen(state, cs));
          const key = (await rl.question('choice (q to quit)> ')).trim();
          if (key === 'q' || key === 'quit') break;
          const c = find(cs, key);
          if (!c) { console.log(`! No choice "${key}".`); continue; }
          state = await withAi(apply(state, c));
          save(path, state);
        }
      } finally { rl.close(); }
      return;
    }
    case 'ai': // answer the save's waiting AI text requests now (with --ai)
      state = await withAi(load(path));
      save(path, state);
      return;
    case 'ailog': ailog(flags); return;
    case 'prompts': renderPrompts(flags); return;
    case 'recruits': await recruitLab(flags, AI); return;
    case 'seeds': seedSearch(flags); return;
    default:
      console.log('usage: cli new [--mode skirmish|campaign] [--seed N] [--level 1-10] [--size 3|4] [--family Bandits|Cult|Undead|Beasts|Constructs] [--kind hallway|room|boss] [--save path]\n       | show | info [ability name | aN | eK] | do <id or number...> | rename <merc number or name> <new name> | auto [n] [--stop false] | auto --weeks N [--quiet false] | play\n       any command + --ai [--provider luna|sonnet|haiku] [--recruit-skills ai|engine]: AI text after each step (luna = gpt-6-luna, the default; sonnet, haiku = the claude CLI) | ai | ailog [--n 20] [--full] [--kind run] [--provider luna|sonnet|haiku]\n       | recruits --ai [--n 12] [--seed 1] [--recruit-skills ai|engine]: pull n recruits and print them\n       | seeds [--star 4] [--race wolfkin] [--gender man|woman] [--skill Two-handed] [--talent STR] [--trait Strong] [--from 1] [--to N] [--n 10]: campaign seeds whose starting squad has such a merc (comma lists: all of them)');
  }
}

main().catch(e => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
