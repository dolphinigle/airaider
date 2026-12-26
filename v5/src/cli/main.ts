// Text UI (ARCHITECTURE.md "Text UI"): new / show / do / auto against a save file. Renders state and choices, prints
// events; no rules here. Built for an agent: one command per call, compact screens, numbered choices (D-0322, D-0323).

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mendSave } from '../engine/text/ai';
import { DIFFICULTIES, companyName, P, choices, goodInfo, goodInfoText, difficultyLine, difficultyOf, inventoryView, missingTiles, newGame, pullCards, pullOrRevealText, stallGoods, step } from '../engine/index';
import { BUILDING_NAMES, GOODS } from '../engine/data';
import type { Choice, Command, GameDifficulty, GameEvent, GameState } from '../engine/types';
import { autoPick, setIgnoreOptional } from './policy';
import { applySets, bench } from './bench';
import { baselineBench } from './bench-cache';
import { availableParallelism } from 'node:os';
import { calib, curve } from './calib';
import { eventLine, itemLines, openByName, renderScreen, textChoices, lastReportText } from './screen';
import { endWeekText } from './screens/contracts';
import { aiOptions, printAiLog, renderPrompts, settleAi } from './ai';
import { artCmd, editCmd, epithetCmd, regenCmd } from './unitart';
import type { AiOptions } from '../ai/index';
import { SLOTS, autosNewest, deleteSlot, listSlots, readAuto, readSlot, slotLine, writeAuto, writeSlot, type KV } from '../web/saves';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DEFAULT_SAVE = resolve(ROOT, 'saves/cli.json');
const USAGE = `usage: cli new [--seed N] [--difficulty hard|normal|easy] [--company "name"] [--save path]      start a seeded game (FT-036: Hard the default; Normal and Easy draw 75% / 50% of the needs' goods and add +1 / +2 to the manpower limit)
       cli show [screen] [--json]            the open screen, or open a screen by name (jobs, needs …); --json: the whole state
       cli show ladder                       the Prestige ladder: rungs paid, Prestige held, the rungs ahead and the manpower each adds
       cli show research <building> · cli show research look <id>   a building's own upgrade screen (built or not: its build first), one node in full; the build menu is on the Base screen (show base)
       cli do <id or number...>              apply choices in a row, then show (End week asks first: 'do end' shows the week's summary, 'do end yes' ends it)
       cli auto --weeks N [--quiet false] [--ignore]   the auto-player plays N whole weeks (--ignore: it ignores the pens, BT-011)
       cli bench --seeds N --weeks N [--from S] [--set k=v,k2=v2] [--profile spread|quest|requests] [--ignore] [--dump file.json] [--quick|--full] [--jobs N] [--baseline <commit>]   the balance bench: seeds S..S+N-1 (S 1) offline, progress metrics (balance.md §2); the profile is the auto-player's gold-avenue spec (BT-009); --ignore plays a player who ignores the pens and the forge (BT-011); --quick seeds 1-2 x 60 wk and seed 1 x 120 (the prototype default; --seeds/--from/--weeks ignored), --full 8 x 120 (on request); --jobs seeds in parallel (default min(3, cores-1)); --baseline the same bench of another commit, cached (bench.ts header)
       cli calib --seeds N --weeks N [--every 3] [--runs 40] [--node-runs 6] [--from S] [--set k=v]   shown odds against the real run (calibration bins)
       cli curve --seeds N --weeks N [--every 2] [--from S] [--set k=v]   the board's odds by week, squad size and difficulty (the fighter curve)
       cli theme <building> <text...>        theme a building (free text; the AI writes the rest)
       cli chat <unit> [text...] [--context <text>] [--memory <tokens>] [--clear] [--on]   talk with a merc or thrall as your avatar (the AI answers; --on: say nothing, they go on)
       cli epithet <unit> <number>   display an earned epithet
       cli company [name...]                 show or change the company's name
       cli edit <unit> name|ability|height|archetype|lore|look<Line> <text...>   change a unit's name, its ability's name, height (cm), archetype (one or two, comma-separated), lore (empty clears it)
                                             or a line of its written look (lookName, lookBody, lookClothes, lookPose, lookVignette, lookHappy, ...: the card lists them; empty undoes); no AI call
                                             a thrall's or captive's disposition: edit th1 disposition Docile (one of the thrall table's 20)
                                             a sprite pose line (poseIdle, poseTalk, poseWorkA, poseAttack, ...: the card lists them; empty undoes)
                                             its voice: speechExamples (lines split by " | "), speech, persona, and a merc's voice, greeting, barkJob, barkQuest, barkGift; empty: the stock text
       cli regen <unit> look|lookonly|sprites|splash|poseonly|sheet [2.5|2.6 low|medium|high]   redraw a merc's art (needs the OpenAI key, python3 and the claude CLI): look = a new look, splash and faces, the sprites kept
                                             (about 1 minute, $0.02; a first redraw draws no sprites: the shared ones stay until sprites); lookonly = a new written look into the card's look lines, no picture
                                             (about $0.002); sprites = new poses and sprites on the same look and splash (about 2 minutes, $0.04); splash = the splash and faces from the written look, edits included
                                             (about 1 minute, $0.02); poseonly = new poses into the card's pose lines, no picture (about $0.002); sheet = the sprites from the pose lines, edits included (about 2 minutes, $0.04)
       cli art <unit> new|old                keep the redrawn art or the old art (a unit: its roster number m1, a thrall's th1, a captive's id, or its name)
       cli target <building> <good> <n|off>  make a good until n in stock, its limit (Manual and Auto tiles; quote a building name with spaces)
       cli buy <good|w<n>> <n>               buy n units of a good on the Market's stall (any amount)
       cli open <col> <floor>                open a slot in the hold (dig below ground, frame above; gold by floor; columns 1-5, floor 0 the ground)
       cli move <col>,<floor> <col>,<floor>  move a room to an open slot, or swap it with the room there (free; Farm and Pasture ground only, Mine below)
       cli demolish <col>,<floor>           take down a Dormitory or Prison room (a room's worth of beds free; the slot stays open)
       cli stair <floor> <col>               slide the stair from that floor up to the column (flavour only)
       cli decor <n> <floor> <col> | chest   place or move decoration n on a floor's walkway (ground: columns 0-6, the dirt walk too), or put it in the chest
       cli tile <building> <n|a-b|all> <good|recipe key|none>   paint tiles (free; a good with several recipes is painted by one key, "oil/fish": the card lists them) · cli tile buy <building>   buy the next tile · cli tile buyall   every missing tile (work wasted this week) · cli tile auto <building> on|off   the Auto planner (once its own Auto tiles is bought) · cli tile key <building> <recipe key> on|off   check a recipe tile for Auto · cli tile floor <building> <good> <n|off> · cli tile prio <building> <good> <1-3>   a good's lower limit and priority (Auto tiles II)
       cli inv [n]                           the Inventory (consumables, rarest first); n opens one: its targets, lit or dimmed with the reason, and the odds
       cli use <n> on <k>                    use consumable n of \`inv\` on its target k (as listed by \`inv n\`)
       cli report                             reread last week's end-of-week report
       cli good <name>                        a good's detail: where it is made, what uses it, its week
       cli slots [save <n> [name...] [yes] | load <n> | del <n> [yes] | auto <week>]   the save slots (FT-060, the GUI's) and the 3 week autosaves: list them, save the game to slot n (yes: overwrite),
                                             load slot n as the game (it replaces the --save file), delete one (yes: confirm); files beside the save (saves/slot.N.json)
       cli ailog [--n 20] [--full] [--provider haiku] [--reset]   the AI call log (saves/ai-calls.jsonl); --reset empties it
       cli prompts [--seed 7]                render one prompt of each AI call kind to test/prompts/*.txt
       any command: --save path (default saves/cli.json) · --ai off|luna|sonnet|haiku|codex-luna|codex-sol (default off: the AI answers after each step)
                    · --fights full (print every action with its reason tags; by default a fight prints its start, the clock, who falls and its result table)`;

function parseArgs(argv: string[]): { cmd: string; rest: string[]; flags: Record<string, string> } {
  const flags: Record<string, string> = {}, rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a.startsWith('--')) { const v = argv[i + 1]; if (v != null && !v.startsWith('--')) { flags[a.slice(2)] = v; i++; } else flags[a.slice(2)] = 'true'; }
    else rest.push(a);
  }
  return { cmd: rest.shift() ?? 'show', rest, flags };
}

let loaded: { seed: number; week: number } | null = null; // the game this command loaded (D-1103 point 1288: a week's start autosaves)
const load = (path: string): GameState => {
  if (!existsSync(path)) throw new Error(`No save at ${path}. Run: npm run -s cli -- new --seed 7`);
  const g = mendSave(JSON.parse(readFileSync(path, 'utf8')) as GameState);
  loaded = { seed: g.seed, week: g.week };
  return g;
};
const save = (path: string, s: GameState): void => {
  mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(s));
  if (loaded && loaded.seed === s.seed && s.week === loaded.week + 1) { const err = writeAuto(fileKv(dirname(path)), s); if (err) console.log(`! Week autosave failed: ${err}`); }
  loaded = { seed: s.seed, week: s.week };
};

/** FT-060: the GUI's slot keys as files beside the save (airaider.v5.slot.2 → slot.2.json); setItem may throw like a full localStorage */
const fileKv = (dir: string): KV => {
  const f = (k: string): string => resolve(dir, `${k.replace(/^airaider\.v5\./, '')}.json`);
  return {
    getItem: k => (existsSync(f(k)) ? readFileSync(f(k), 'utf8') : null),
    setItem: (k, v) => { mkdirSync(dir, { recursive: true }); writeFileSync(f(k), v); },
    removeItem: k => rmSync(f(k), { force: true }),
  };
};
function slotsCmd(path: string, rest: string[]): void {
  const kv = fileKv(dirname(path)), [what, nArg, ...more] = rest, n = Number(nArg), list = listSlots(kv);
  const yes = more.at(-1) === 'yes', words = (yes ? more.slice(0, -1) : more).join(' ');
  const show = (): void => {
    console.log(`SAVE SLOTS (${SLOTS}; the game in play is ${path})`); listSlots(kv).forEach((m, i) => console.log(`  ${slotLine(i + 1, m)}`));
    const autos = autosNewest(kv);
    console.log(`AUTOSAVES (the start of each of the last 3 weeks; cli slots auto <week> loads one)${autos.length ? '' : ': none yet'}`);
    for (const m of autos) console.log(`  week ${m.week} · ${m.gold} gold · ${m.mercs} mercs`);
  };
  if (!what) { show(); return; }
  if (what === 'auto') { // D-1103 point 1288
    const m = autosNewest(kv).find(x => x.week === n), g = m ? readAuto(kv, m.n) : null;
    if (!g) { console.log(`! No autosave of week ${nArg ?? '?'}.`); show(); return; }
    loaded = null; save(path, g); console.log(`Loaded the autosave of week ${n}.`); console.log(renderScreen(g, textChoices(g))); return;
  }
  if (!Number.isInteger(n) || n < 1 || n > SLOTS) { console.log(`! Name a slot 1-${SLOTS}: cli slots ${what} <n>`); return; }
  const m = list[n - 1] ?? null;
  if (what === 'save') {
    if (m && !yes) { console.log(`! Slot ${n} holds ${m.name} (week ${m.week}). To overwrite it: cli slots save ${n}${words ? ` ${words}` : ''} yes`); return; }
    const err = writeSlot(kv, n, load(path), words);
    console.log(err ? `! ${err}` : `Saved to slot ${n}.`); show(); return;
  }
  if (what === 'load') {
    const g = readSlot(kv, n);
    if (!g) { console.log(`! Slot ${n} holds no game this version can load.`); return; }
    loaded = null; save(path, g); console.log(`Loaded slot ${n}${m ? `: ${m.name} (week ${m.week})` : ''}.`); console.log(renderScreen(g, textChoices(g))); return;
  }
  if (what === 'del') {
    if (!m) { console.log(`! Slot ${n} is empty.`); return; }
    if (!yes) { console.log(`! Delete slot ${n}, ${m.name} (week ${m.week})? To confirm: cli slots del ${n} yes`); return; }
    deleteSlot(kv, n); console.log(`Deleted slot ${n}.`); show(); return;
  }
  console.log(`! cli slots save|load|del <n>`);
}

/** a choice by id, or by its 1-based list number */
const find = (cs: Choice[], key: string): Choice | undefined => cs.find(c => c.id === key) ?? (/^\d+$/.test(key) ? cs[Number(key) - 1] : undefined);

/** E-0039 playtest: a fight's every action runs to ~60 lines; by default print its start, the clock, who falls and the result table (`--fights full`: every action). */
let FULL_FIGHTS = false;
const BLOW = new Set(['act', 'heal']); // D-0561 item 14: one line an action, with its reason tags (`--fights full`)
const QUIET = new Set(['skillXp']); // D-1020: each gain is summed on the quest-finished and report screens' SKILL XP block
const printEvent = (e: GameEvent): void => {
  if (QUIET.has(e.t)) return;
  // D-1119: a battle item taking effect prints even when the fight's blow-by-blow is off (its own line only)
  if (!FULL_FIGHTS && BLOW.has(e.t)) { for (const l of itemLines(e)) console.log(l.trimStart()); return; }
  const l = eventLine(e); if (l) console.log(l);
};
/**
 * One choice, then the AI's answers (--ai). X2 review: a reveal's result prints after the AI has settled, from the settled state,
 * as the GUI reads its cards live by ref, so a renamed Stranger or a repicked skill shows as it landed.
 */
async function play(s: GameState, c: Choice, print = true): Promise<GameState> {
  const r = step(s, c.cmd);
  if (!print) { for (const e of r.events) if (e.t === 'error') console.log(`! ERROR: ${e.text}`); return settled(r.state, false); }
  console.log(`> ${s.phase}/${s.screen.name}: [${c.id}] ${c.label}`); // D-1143: the screen each choice runs on, so a `do` row from the wrong screen shows
  // X2 (E-0127, text-UI parity): a reveal prints as the GUI shows it: one ticket step by step, several as the result screen
  const pulled = r.events.some(e => e.t === 'reveal');
  for (const e of r.events) if (!pulled || e.t !== 'reveal') printEvent(e);
  const done = await settled(r.state);
  for (const l of pullOrRevealText(pullCards(done, r.events), done.screen.name)) console.log(l);
  return done;
}
/** --ai: the AI answers every waiting request after a step (ui-ai.md "The text UI") */
let AI: AiOptions | null = null;
const settled = (s: GameState, print = true): Promise<GameState> => settleAi(s, AI, print ? printEvent : () => undefined);

/** The auto-player plays whole weeks; quiet prints one summary line per week. */
async function autoWeeks(s: GameState, weeks: number, quiet: boolean): Promise<GameState> {
  const end = s.week + weeks;
  let picks = 0, guard = 0;
  while (s.week < end || s.phase !== 'plan' || s.screen.name !== 'base') { // D-1199: a week opens on the hold
    const c = autoPick(s, choices(s));
    if (!c) { console.log(`! STUCK: no choice at week ${s.week} ${s.phase}/${s.screen.name}`); break; }
    if (++guard > P.week.maxStepsPerWeek) { console.log(`! STUCK: week ${s.week} did not end after ${guard - 1} picks (${s.phase}/${s.screen.name})`); break; }
    const week = s.week;
    s = await play(s, c, !quiet); picks++;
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
      { const d = String(flags.difficulty ?? 'hard') as GameDifficulty;
        if (!DIFFICULTIES.includes(d)) throw new Error(`--difficulty is one of ${DIFFICULTIES.join(', ')}`);
        s = await settled(newGame({ seed: Number(flags.seed ?? 1), difficulty: d, company: String(flags.company ?? '') })); }
      save(path, s);
      console.log(`${companyName(s)} · seed ${s.seed} · ${difficultyLine(difficultyOf(s))}`);
      console.log(renderScreen(s, textChoices(s)));
      return;
    case 'show': {
      s = load(path);
      // `show ladder`: the Prestige screen's ladder alone (every rung paid, held, the rungs ahead and the manpower each adds)
      const name = rest[0] === 'ladder' ? 'prestige' : rest[0]; // ui-ai.md Open details: `show <screen>` opens any screen by name (the same 'open' choice the GUI sends)
      // D-1192: `show research <building>` opens that building's own upgrade screen (the build menu's door); `show research look <id>`
      // shows one node of the open one in full (a render filter for the text view, not engine state)
      const look = name === 'research' && rest[1]?.toLowerCase() === 'look';
      const words = name === 'research' && rest.length > 1 && !look ? rest.slice(1).join(' ').toLowerCase() : '';
      const id = words ? BUILDING_NAMES.find(b => b.toLowerCase() === words) : undefined;
      if (words && !id) { console.log(`! No building "${rest.slice(1).join(' ')}".`); return; }
      const view = look ? rest.slice(1) : rest[0] === 'ladder' ? ['ladder'] : undefined;
      if (name && (name !== s.screen.name || (id && id !== s.screen.id))) {
        const t = await openByName(s, name, (x, c) => play(x, c, false), id);
        if (!t) { console.log(`! Can't open "${name}" from ${s.phase}/${s.screen.name}.${name === 'research' && !id ? ' Name a building: show research <building> (each building has its own upgrade screen).' : ''}`); return; }
        s = t;
        save(path, s);
        console.log(`(now on ${s.phase}/${s.screen.name}${s.screen.id ? ':' + s.screen.id : ''}: \`do\` runs from this screen until you open another; \`show ${s.screen.from ?? (s.phase === 'plan' ? 'base' : s.phase)}\` goes back)`); // D-1143
      }
      console.log(flags.json === 'true' ? JSON.stringify(s, null, 1) : renderScreen(s, textChoices(s), view));
      return;
    }
    case 'do':
      s = load(path);
      if (!rest.length) throw new Error('do <choice id or number> [...]');
      for (let i = 0; i < rest.length; i++) {
        const c = find(textChoices(s), rest[i]!);
        if (!c) { console.log(`! No choice "${rest[i]}" on ${s.phase}/${s.screen.name}${s.screen.id ? ':' + s.screen.id : ''}${i ? ' (the choices before it ran; the screen below is where they left you)' : ''}.`); break; }
        // D-0628: End week asks first: `do end` prints the week's summary and stops; `do end yes` ends it
        if (c.cmd.t === 'endWeek') {
          if (rest[i + 1] !== 'yes') { save(path, s); console.log(endWeekText(s).join('\n')); return; }
          i++;
        }
        s = await play(s, c);
      }
      save(path, s);
      console.log(renderScreen(s, textChoices(s)));
      return;
    case 'auto':
      applySets(flags.set);
      setIgnoreOptional(flags.ignore === 'true'); // BT-011: the player who ignores the pens
      s = await autoWeeks(load(path), Number(flags.weeks ?? 1), flags.quiet !== 'false');
      save(path, s);
      console.log(renderScreen(s, textChoices(s)));
      return;
    case 'bench': { // --quick: seeds 1-2 x 60 and seed 1 x 120 (the prototype balance pass); --full: seeds 1-8 x 120 (on request)
      const quick = flags.quick === 'true', full = flags.full === 'true';
      const a = { seeds: Number(flags.seeds ?? (full ? 8 : 4)), weeks: Number(flags.weeks ?? 120), from: Number(flags.from ?? 1), sets: flags.set, profile: flags.profile, ignore: flags.ignore === 'true', quick, jobs: Number(flags.jobs ?? Math.max(1, Math.min(3, availableParallelism() - 1))) };
      if (flags.baseline) baselineBench(flags.baseline, a, flags.dump);
      else await bench(a.seeds, a.weeks, a.sets, a.from, a.profile, a.ignore, flags.dump, a.jobs, quick);
      return;
    }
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
      console.log(renderScreen(s, textChoices(s)));
      return;
    }
    case 'chat': { // D-1103 point 1446: the talk with a unit (text parity with the GUI's 💬 Talk): set its context or memory, clear it, say a line
      s = load(path);
      const [who, ...words] = rest, k = (who ?? '').toLowerCase();
      const u = [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === who || x.name.toLowerCase().startsWith(k) || x.name.toLowerCase().split(' ').includes(k));
      if (!u) { console.log(`No unit "${who ?? ''}" on the roster.`); return; }
      const cmds: Command[] = [
        ...(flags.clear ? [{ t: 'chatClear', unit: u.id } as const] : []),
        ...(flags.context !== undefined || flags.memory !== undefined ? [{ t: 'chatSet', unit: u.id, ...(flags.context !== undefined ? { context: flags.context } : {}), ...(flags.memory !== undefined ? { memory: Number(flags.memory) } : {}) } as const] : []),
        ...(words.length || flags.on ? [{ t: 'chat', unit: u.id, text: words.join(' ') } as const] : []), // D-1103 point 1453: --on, an empty line
      ];
      for (const c of cmds) { const r = step(s, c); for (const e of r.events) printEvent(e); s = r.state; }
      s = await settled(s);
      save(path, s);
      const m = [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === u.id), av = s.roster.mercs.find(x => x.traits.some(t => t.kind === 'avatar'));
      if (m?.chat?.context) console.log(`(context: ${m.chat.context})`);
      console.log(`(memory: ${m?.chat?.memory ?? P.ai.chatMemory} tokens)`);
      for (const l of m?.chat?.lines.slice(-12) ?? []) console.log(`${l.by === 'you' ? av?.name ?? 'You' : m!.name}${l.face ? ` [${l.face}]` : ''}: ${l.text}`);
      return;
    }
    case 'epithet': {
      s = epithetCmd(load(path), rest, console.log);
      save(path, s);
      return;
    }
    case 'company': { // the company's name (the GUI's ✏️ on the Prestige screen and in the Settings)
      s = load(path);
      if (rest.length) {
        const r = step(s, { t: 'nameCompany', name: rest.join(' ') }), bad = r.events.find(e => e.t === 'error');
        if (bad) throw new Error((bad as { text: string }).text);
        s = r.state; save(path, s);
      }
      console.log(companyName(s));
      return;
    }
    case 'edit': case 'regen': case 'art': { // D-1215, D-1216: the unit art (text parity with the merc card's pencils, the two Redraw buttons (D-1103 point 915), Keep new / Keep old)
      s = load(path);
      const out = (l: string): void => console.log(l);
      s = cmd === 'edit' ? editCmd(s, rest, out) : cmd === 'art' ? artCmd(s, rest, out) : await regenCmd(s, rest, out);
      save(path, s);
      return;
    }
    case 'buy': { // D-1138: any amount of a good on the stall, outside choices (text parity with the Market's amount box): buy <good|w<n>> <n>
      s = load(path);
      const [what, n] = rest, open = stallGoods(s), m = /^w(\d+)$/.exec(what ?? '');
      const good = m ? open[Number(m[1]) - 1] ?? '' : (rest.length > 2 ? rest.slice(0, -1).join(' ') : what ?? '');
      const qty = Number(rest.length > 2 ? rest.at(-1) : n ?? 1);
      if (s.screen.name !== 'market' && s.phase === 'plan') s = { ...s, screen: { name: 'market', from: 'base' } };
      const r = step(s, { t: 'buyGoods', good, qty });
      for (const e of r.events) printEvent(e);
      s = await settled(r.state);
      save(path, s);
      console.log(renderScreen(s, textChoices(s)));
      return;
    }
    case 'target': { // D-0324: a make-until target, any number, outside choices (text parity with the Building card's box)
      s = load(path);
      const [building, good, n] = rest;
      const r = step(s, { t: 'makeUntil', building: building ?? '', good: good ?? '', n: n == null || n === 'off' ? null : Number(n) });
      for (const e of r.events) printEvent(e);
      s = await settled(r.state);
      save(path, s);
      console.log(renderScreen(s, textChoices(s)));
      return;
    }
    case 'tile': { // D-0549: paint tiles (free, outside choices), buy one (the tb choice), the Auto switch (text parity with the Building card's grid)
      s = load(path);
      const cmds: Command[] = [];
      if (rest[0] === 'buyall') cmds.push({ t: 'buyTiles', tiles: missingTiles(s)?.tiles ?? {} }); // D-1103 point 2165: End week's missing tiles
      else if (rest[0] === 'buy') cmds.push({ t: 'buyTile', building: rest[1] ?? '' });
      // D-1103 point 1224: check or uncheck a recipe tile for Auto (Auto tiles); a good's lower limit and priority (Auto tiles II)
      else if (rest[0] === 'key') cmds.push({ t: 'autoKey', building: rest[1] ?? '', key: rest[2] ?? '', on: rest[3] !== 'off' });
      else if (rest[0] === 'floor') cmds.push({ t: 'autoFloor', building: rest[1] ?? '', good: rest[2] ?? '', n: rest[3] === 'off' ? 0 : Number(rest[3]) });
      else if (rest[0] === 'prio') cmds.push({ t: 'autoPrio', building: rest[1] ?? '', good: rest[2] ?? '', n: Number(rest[3]) });
      else if (rest[0] === 'auto') cmds.push({ t: 'tileMode', building: rest[1] ?? '', auto: rest[2] !== 'off' });
      else {
        const [building, which, good] = rest, b = s.base.buildings[building ?? ''];
        const n = b?.tiles.length ?? 0, m = /^(\d+)(?:-(\d+))?$/.exec(which ?? '');
        const idx = which === 'all' ? Array.from({ length: n }, (_, i) => i) : m ? Array.from({ length: Number(m[2] ?? m[1]) - Number(m[1]) + 1 }, (_, i) => Number(m[1]) - 1 + i) : [-1];
        for (const i of idx) cmds.push({ t: 'paint', building: building ?? '', tile: i, good: good == null || good === 'none' ? null : good });
      }
      // the buy and the switch are the building card's listed choices: the text UI stands on that card for them (navigation only)
      if (cmds[0]?.t !== 'paint' && s.phase === 'plan' && s.base.buildings[rest[1] ?? '']) s = { ...s, screen: { name: 'building', id: rest[1]!, from: 'base' } };
      for (const c of cmds) {
        const r = step(s, c);
        for (const e of r.events) printEvent(e);
        s = r.state;
      }
      s = await settled(s);
      save(path, s);
      console.log(renderScreen(s, textChoices(s)));
      return;
    }
    case 'open': case 'move': case 'demolish': case 'stair': case 'decor': { // D-1200: the hold (text parity with Build mode): open a slot (the listed ho choice), move or swap a room, slide a stair, place a decoration
      if (cmd === 'open' && !Number.isFinite(Number(rest[0]))) { console.log(`! cli open takes a column and a floor (open a slot); a screen opens with cli show ${rest[0] ?? '<screen>'}.`); return; }
      s = load(path);
      const cell = (x?: string): string => { const [c, f] = (x ?? '').split(','); return `${Number(c) - 1},${Number(f)}`; }; // columns 1-5 as shown
      const c: Command = cmd === 'open' ? { t: 'openSlot', col: Number(rest[0]) - 1, floor: Number(rest[1]) }
        : cmd === 'move' ? { t: 'move', from: cell(rest[0]), to: cell(rest[1]) }
        : cmd === 'demolish' ? { t: 'demolish', at: cell(rest[0]) }
        : cmd === 'decor' ? { t: 'decor', n: Number(rest[0]), at: rest[1] === 'chest' ? null : { floor: Number(rest[1]), x: Number(rest[2]) - 0.5 } }
        : { t: 'stair', floor: Number(rest[0]), x: Number(rest[1]) - 0.5 };
      if (c.t === 'openSlot' && s.phase === 'plan') s = { ...s, screen: { name: 'base' } }; // a listed choice of the Base screen
      const r = step(s, c);
      for (const e of r.events) printEvent(e);
      s = await settled(r.state);
      save(path, s);
      console.log(renderScreen(s, textChoices(s)));
      return;
    }
    case 'inv': case 'use': { // D-0970, D-0976: the Inventory (text parity with the GUI's tiles and target picker): the same open and use choices
      s = load(path);
      const n = Number(rest[0]), k = cmd === 'use' ? Number(rest[rest[1] === 'on' ? 2 : 1]) : NaN;
      if (s.screen.name !== 'inventory') { const t = await openByName(s, 'inventory', (x, c) => play(x, c, false)); if (!t) { save(path, s); console.log(`! The Inventory can't open from ${s.phase}/${s.screen.name}${s.phase === 'plan' ? ' (build a Warehouse first)' : ''}.`); return; } s = t; }
      if (Number.isFinite(n) && n > 0) {
        const row = inventoryView(s)[n - 1];
        if (!row) { save(path, s); console.log(`! No consumable ${n} (\`cli inv\` lists them).`); return; }
        if (s.screen.id !== row.key) s = await play(s, { id: 'iv', label: `Open ${row.name}`, cmd: { t: 'open', screen: 'inventory', id: row.key } }, false);
        if (cmd === 'use') {
          const c = textChoices(s).find(x => x.id === `iu${k}`);
          if (!c) { save(path, s); console.log(`! Target ${rest[2] ?? '?'} can't take it now (\`cli inv ${n}\` lists the lit targets).`); return; }
          s = await play(s, c);
        }
      }
      save(path, s);
      console.log(renderScreen(s, textChoices(s)));
      return;
    }
    case 'slots': slotsCmd(path, rest); return;
    case 'report': console.log(lastReportText(load(path))); return; // D-1103 point 1296: reread last week's report
    case 'good': { // D-1103 point 1419: a good's detail (parity with the GUI's good card): where it is made, what uses it, its week
      const s = load(path), g = rest.join(' ').toLowerCase();
      if (!GOODS[g]) { console.log(`No good "${g}". Goods: ${Object.keys(GOODS).sort().join(', ')}`); return; }
      console.log(goodInfoText(goodInfo(s, g)).join('\n')); return;
    }
    case 'ailog': printAiLog(flags); return;
    case 'prompts': renderPrompts(Number(flags.seed ?? 7)); return;
    default:
      console.log(USAGE);
  }
}

main().catch(e => { console.error(String(e instanceof Error ? e.message : e)); process.exit(1); });
