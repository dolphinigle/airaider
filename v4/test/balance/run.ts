// Balance runner (v4-scope owed item 2): the campaign auto-player (src/cli/policy.ts) plays N seeds × W weeks in-process,
// and this prints the measures the balance pass reads. Usage:
//   npx tsx test/balance/run.ts [--seeds 10] [--weeks 20] [--seed0 1] [--label name]   (--label also writes test/balance/out/<name>.json)
// Engine only, no AI. One process, one core. Debug: BAL_VERBOSE=1 (a line per quest or skip), BAL_FIGHTLOG=1 (the field at each lost hallway), BAL_DEBUG=1 (unclassified stress).

import './set';
import { mkdirSync, writeFileSync } from 'node:fs';
import { choices, newGame, step } from '../../src/engine/index';
import { campaignPick, newMem } from '../../src/cli/policy';
import type { GameEvent, GameState, Unit } from '../../src/engine/types';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1]! : d; };
const SEEDS = Number(arg('seeds', '10')), WEEKS_ARG = Number(arg('weeks', '20')), SEED0 = Number(arg('seed0', '1')), LABEL = arg('label', '');

type Kind = 'hallway' | 'room' | 'boss';
const KIND: Record<string, Kind> = { fight: 'hallway', room: 'room', boss: 'boss' };
/** merc level band of a fight: the squad's mean level at round 1 */
export const bandOf = (L: number): string => (L < 3.5 ? 'Lv 1-3' : L < 6.5 ? 'Lv 4-6' : 'Lv 7-10');

export interface Tally {
  quests: { len: string; tier: number; outcome: string; where: string; week: number }[];
  fights: { kind: Kind; rounds: number; result: string; foeFirstR1: boolean; band: string }[];
  rounds: { all: number; foeFirst: number };
  weeks: { week: number; gold: number; roster: number; stress: number[]; locked: number; skipped: boolean; lowQuest: boolean }[];
  deaths: number; dd: number; ddDeaths: number;
  stress: Record<string, number>; relief: Record<string, number>;
  firstWins: number; firstMissed: number;
  goldSpent: Record<string, number>; income: number;
}

function play(seed: number, WEEKS = WEEKS_ARG): Tally {
  let s: GameState = newGame({ seed, mode: 'campaign' });
  const mem = newMem();
  const T: Tally = { quests: [], fights: [], rounds: { all: 0, foeFirst: 0 }, weeks: [], deaths: 0, dd: 0, ddDeaths: 0, stress: {}, relief: {}, firstWins: 0, firstMissed: 0, goldSpent: {}, income: 0 };
  const snap = (skipped = false): void => {
    const k = s.campaign!, live = k.roster.filter(u => !u.dead);
    const top = live.map(u => u.level).sort((a, b) => b - a).slice(0, 3); // a board quest that the three best mercs would all take as Beneath me (D-0105)
    T.weeks.push({ week: k.week, gold: k.gold, roster: live.length, stress: live.map(u => u.stress), locked: live.filter(u => u.stress >= 100).length, skipped,
      lowQuest: top.length === 3 && k.board.some(q => top.every(L => L - q.level >= 3)) });
  };
  snap();
  let fight: { kind: Kind; round: number; foeFirstR1: boolean; band: string } | null = null;
  let ddUnits = new Set<string>();
  let guard = 0;
  while (s.campaign!.week <= WEEKS) {
    const before = s, k0 = s.campaign!;
    const c = campaignPick(s, choices(s), mem);
    if (!c) throw new Error(`seed ${seed}: no choice at week ${k0.week} ${k0.phase}`);
    if (++guard > 200000) throw new Error(`seed ${seed}: stuck`);
    // gold spent by kind of command (shop and week actions)
    const r = step(s, c.cmd);
    s = r.state;
    const k = s.campaign!;
    const spent = k0.gold - k.gold;
    if (spent > 0 && k0.phase !== 'quest') T.goldSpent[c.cmd.t] = (T.goldSpent[c.cmd.t] ?? 0) + spent;
    if (c.cmd.t === 'skipQuest') {
      T.weeks[T.weeks.length - 1]!.skipped = true;
      if (process.env.BAL_VERBOSE) console.log(`s${seed} w${k0.week} SKIP | board ${k0.board.map(q => `${q.length[0]}L${q.level}${q.star}★`).join(' ')} | roster ${k0.roster.filter(u => !u.dead).map(u => `L${u.level} s${u.stress} i${u.injuries.length}${u.stress >= 100 ? '!' : ''}`).join(', ')} gold ${k0.gold}`);
    }
    const units = (): Record<string, Unit> => s.fight?.units ?? k.endedFight?.units ?? {};
    const isMerc = (id: string): boolean => units()[id]?.side === 'merc' || k.roster.some(u => u.id === id);
    let prev: GameEvent | null = null, ddAt: string | null = null, inFight = before.screen === 'fight';
    for (const e of r.events) {
      if (e.t === 'round') inFight = true;
      if (e.t === 'fightEnd') inFight = false;
      if (e.t === 'round') {
        if (e.round === 1) {
          const ms = Object.values(units()).filter(u => u.side === 'merc' && !u.dead), lvl = ms.reduce((a, u) => a + u.level, 0) / Math.max(1, ms.length);
          fight = { kind: KIND[k0.run?.quest.nodes[k0.run.at]?.kind ?? 'fight'] ?? 'hallway', round: 1, foeFirstR1: false, band: bandOf(lvl) };
        }
        if (fight) fight.round = e.round;
      } else if (e.t === 'turnOrder') {
        const first = e.order[0];
        const foeFirst = !!first && !isMerc(first);
        T.rounds.all++; if (foeFirst) T.rounds.foeFirst++;
        if (fight && fight.round === 1) fight.foeFirstR1 = foeFirst;
      } else if (e.t === 'fightEnd') {
        if (process.env.BAL_FIGHTLOG && e.result !== 'win' && fight?.kind === 'hallway') {
          console.log(`--- s${seed} w${k0.week} ${e.result} round ${fight.round}`);
          for (const [id, u] of Object.entries(units())) if (!u.dead || u.side === 'merc') console.log(`   ${u.side} ${u.name} ${u.hp}/${u.maxHp}${u.deathsDoor ? ' DD' : ''}${u.corpse ? ' corpse' : ''}${u.dead ? ' dead' : ''} inj ${u.injuries.length} stacks ${u.stacks.map(x => x.kind).join('+')} ${id}`);
        }
        if (fight) T.fights.push({ kind: fight.kind, rounds: fight.round, result: e.result, foeFirstR1: fight.foeFirstR1, band: fight.band });
        fight = null;
      } else if (e.t === 'deathsDoor' && isMerc(e.unit)) { T.dd++; ddUnits.add(e.unit); ddAt = e.unit; }
      else if (e.t === 'death' && isMerc(e.unit)) { T.deaths++; if (ddUnits.has(e.unit)) T.ddDeaths++; }
      else if (e.t === 'stress') {
        const src = /retreat/.test(e.text) ? 'retreat'
          : e.amount < 0 ? (inFight ? 'in-fight relief' : 'week relief')
          : ddAt ? (e.unit === ddAt ? 'downed' : 'ally downed')
          : prev?.t === 'damage' && prev.crit && prev.unit === e.unit ? 'crit taken'
          : prev?.t === 'damage' && prev.unit === e.unit && !prev.dot ? 'foe stress on hit (cards, Cult, Dreadful)'
          : r.events.some(x => x.t === 'check') ? 'check fail'
          : prev?.t === 'use' ? 'foe stress attack'
          : prev?.t === 'round' || prev?.t === 'info' ? 'fight start / node'
          : !prev && inFight ? 'own card cost (Dark)'
          : !prev && !inFight ? 'Beneath me (node)'
          : prev?.t === 'status' && inFight ? 'Cult / Dreadful on hit'
          : 'other';
        if ((src === 'other' || src.startsWith('hit')) && process.env.BAL_DEBUG) console.log('OTHER', prev?.t, prev?.text, '|', e.text);
        const bag = e.amount < 0 ? T.relief : T.stress;
        bag[src] = (bag[src] ?? 0) + Math.abs(e.amount);
      }
      if (e.t !== 'stress') { prev = e; if (e.t !== 'deathsDoor') ddAt = e.t === 'damage' || e.t === 'injury' ? ddAt : null; }
    }
    if (k0.phase !== 'result' && k.phase === 'result' && k.last) {
      const q = k.last.quest, where = k0.run ? `${k0.run.at}/${q.nodes.length}${s.screen === 'fight' || before.screen === 'fight' ? ' fight' : ''}` : '';
      T.income += k.last.gold;
      T.quests.push({ len: q.length, tier: k0.tier, outcome: k.last.outcome, where, week: k.week });
      if (process.env.BAL_VERBOSE) {
        const sq = k.last.squad.map(id => k.roster.find(u => u.id === id)!);
        console.log(`s${seed} w${k.week} T${k0.tier} ${q.length} L${q.level} ${q.star}★ → ${k.last.outcome} @${where} | ${sq.map(u => `${u.name.slice(0, 6)} L${u.level} ${u.dead ? 'DEAD' : `${u.hp}/${u.maxHp}${u.deathsDoor ? 'DD' : ''} i${u.injuries.length} s${u.stress}`}`).join(', ')} | gold ${k.gold} roster ${k.roster.filter(u => !u.dead).length}`);
      }
      // first level up: mercs whose first won quest was on level
      if (k.last.outcome === 'win') for (const [id, xp] of Object.entries(k.last.xp)) {
        const u = k.roster.find(x => x.id === id)!;
        if (u.career!.quests === 1 && u.level === q.level && u.level === 1) { T.firstWins++; if (u.career!.xp < 100) T.firstMissed++; }
      }
      ddUnits = new Set();
    }
    if (k.week !== k0.week && k.week <= WEEKS) snap();
  }
  return T;
}

// ------------------------------------------------------------ summary

const mean = (a: number[]): number => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const pct = (a: number[], p: number): number => { if (!a.length) return NaN; const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]!; };
const f0 = (x: number): string => (Number.isFinite(x) ? x.toFixed(0) : '-'), f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : '-');
const pc = (n: number, d: number): string => (d ? `${Math.round((100 * n) / d)}%` : '-');

export function summarize(all: Tally[], weeks: number): Record<string, unknown> {
  const Q = all.flatMap(t => t.quests), F = all.flatMap(t => t.fights);
  const out: Record<string, unknown> = {};
  const lines: string[] = [];
  const say = (x = ''): void => { lines.push(x); };
  say(`## ${all.length} seeds × ${weeks} weeks`);
  say('\n### Quests by length (win / retreat / wipe)');
  say('| length | n | win | retreat | wipe |'); say('|---|---|---|---|---|');
  const byLen: Record<string, unknown> = {};
  for (const len of ['Short', 'Medium', 'Marathon']) {
    const q = Q.filter(x => x.len === len); if (!q.length) continue;
    const w = q.filter(x => x.outcome === 'win').length, r = q.filter(x => x.outcome === 'retreat').length, x = q.filter(x => x.outcome === 'wipe').length;
    byLen[len] = { n: q.length, win: w / q.length, retreat: r / q.length, wipe: x / q.length };
    say(`| ${len} | ${q.length} | ${pc(w, q.length)} | ${pc(r, q.length)} | ${pc(x, q.length)} |`);
  }
  out.byLen = byLen;
  say('\n### Quests by Prestige tier');
  say('| tier | n | win | retreat | wipe |'); say('|---|---|---|---|---|');
  for (const tier of [...new Set(Q.map(q => q.tier))].sort((a, b) => a - b)) {
    const q = Q.filter(x => x.tier === tier);
    const w = q.filter(x => x.outcome === 'win').length, r = q.filter(x => x.outcome === 'retreat').length, x = q.filter(x => x.outcome === 'wipe').length;
    say(`| ${tier} | ${q.length} | ${pc(w, q.length)} | ${pc(r, q.length)} | ${pc(x, q.length)} |`);
  }
  const retreats = Q.filter(q => q.outcome === 'retreat');
  const where: Record<string, number> = {};
  for (const q of retreats) where[q.where] = (where[q.where] ?? 0) + 1;
  say(`\nRetreats at (next node index / nodes, "fight" = inside a fight): ${Object.entries(where).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(', ')}`);
  const deaths = all.reduce((a, t) => a + t.deaths, 0), dd = all.reduce((a, t) => a + t.dd, 0), ddd = all.reduce((a, t) => a + t.ddDeaths, 0);
  out.deathsPer10 = (10 * deaths) / (all.length * weeks);
  say(`\n**Deaths:** ${deaths} = ${f1(out.deathsPer10 as number)} per 10 weeks (one every ${f1((all.length * weeks) / Math.max(1, deaths))} weeks). Death's Door entries ${dd}, ${pc(ddd, dd)} of them died later the same quest.`);
  const fw = all.reduce((a, t) => a + t.firstWins, 0), fm = all.reduce((a, t) => a + t.firstMissed, 0);
  say(`First on-level win at Lv 1 that missed the level up (XP < 100): ${fm}/${fw} (${pc(fm, fw)}).`);
  say('\n### By week (all seeds): stress mean / p90 / locked at 100, gold, living roster');
  say('| week | stress mean | p90 | at 100 | gold mean | gold min | roster | skipped |'); say('|---|---|---|---|---|---|---|---|');
  const wk: Record<number, unknown> = {};
  for (let w = 1; w <= weeks; w++) {
    const rows = all.map(t => t.weeks.find(x => x.week === w)).filter(Boolean) as Tally['weeks'];
    if (!rows.length) continue;
    const st = rows.flatMap(r => r.stress);
    wk[w] = { stress: mean(st), p90: pct(st, 0.9), locked: rows.reduce((a, r) => a + r.locked, 0) / rows.length, gold: mean(rows.map(r => r.gold)), roster: mean(rows.map(r => r.roster)) };
    if (w === 1 || w % 2 === 1 || w === weeks) say(`| ${w} | ${f0(mean(st))} | ${f0(pct(st, 0.9))} | ${f1(rows.reduce((a, r) => a + r.locked, 0) / rows.length)} | ${f0(mean(rows.map(r => r.gold)))} | ${f0(Math.min(...rows.map(r => r.gold)))} | ${f1(mean(rows.map(r => r.roster)))} | ${rows.filter(r => r.skipped).length} |`);
  }
  out.weeks = wk;
  const skipped = all.reduce((a, t) => a + t.weeks.filter(w => w.skipped).length, 0);
  out.skipped = skipped / (all.length * weeks);
  const lowQ = all.reduce((a, t) => a + t.weeks.filter(w => w.lowQuest).length, 0);
  say(`\nBoards with a quest 3+ levels under the three best mercs (Beneath me for all of them): ${lowQ}/${all.length * weeks} weeks (${pc(lowQ, all.length * weeks)}).`);
  say(`Weeks skipped: ${skipped}/${all.length * weeks} (${pc(skipped, all.length * weeks)}).`);
  say('\n### Fights');
  say('| kind | n | rounds mean | p10 | p90 | win | foes first in round 1 |'); say('|---|---|---|---|---|---|---|');
  const fk: Record<string, unknown> = {};
  for (const kind of ['hallway', 'room', 'boss'] as Kind[]) {
    const f = F.filter(x => x.kind === kind); if (!f.length) continue;
    const r = f.map(x => x.rounds);
    fk[kind] = { n: f.length, rounds: mean(r), win: f.filter(x => x.result === 'win').length / f.length, foeFirst: f.filter(x => x.foeFirstR1).length / f.length };
    say(`| ${kind} | ${f.length} | ${f1(mean(r))} | ${pct(r, 0.1)} | ${pct(r, 0.9)} | ${pc(f.filter(x => x.result === 'win').length, f.length)} | ${pc(f.filter(x => x.foeFirstR1).length, f.length)} |`);
  }
  out.fights = fk;
  say('\n| kind × squad level band | n | rounds mean | win |'); say('|---|---|---|---|');
  const fb: Record<string, unknown> = {};
  for (const kind of ['hallway', 'room', 'boss'] as Kind[]) for (const band of ['Lv 1-3', 'Lv 4-6', 'Lv 7-10']) {
    const f = F.filter(x => x.kind === kind && x.band === band); if (!f.length) continue;
    const r = f.map(x => x.rounds), w = f.filter(x => x.result === 'win').length;
    fb[`${kind} ${band}`] = { n: f.length, rounds: mean(r), win: w / f.length };
    say(`| ${kind} ${band} | ${f.length} | ${f1(mean(r))} | ${pc(w, f.length)} |`);
  }
  out.fightsByBand = fb;
  const ra = all.reduce((a, t) => a + t.rounds.all, 0), rf = all.reduce((a, t) => a + t.rounds.foeFirst, 0);
  out.foeFirstAll = rf / ra;
  say(`Foe acts first, all rounds: ${pc(rf, ra)}; round 1: ${pc(F.filter(x => x.foeFirstR1).length, F.length)}.`);
  const sum = (bags: Record<string, number>[]): [string, number][] => { const o: Record<string, number> = {}; for (const b of bags) for (const [k, v] of Object.entries(b)) o[k] = (o[k] ?? 0) + v; return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const per = (v: number): string => f0(v / (all.length * weeks));
  say(`\nStress gained per week (whole roster), by source: ${sum(all.map(t => t.stress)).map(([k, v]) => `${k} ${per(v)}`).join(', ')}`);
  say(`Stress removed per week: ${sum(all.map(t => t.relief)).map(([k, v]) => `${k} ${per(v)}`).join(', ')}`);
  say(`Quest income per week: ${per(all.reduce((a, t) => a + t.income, 0))}.`);
  say(`Gold spent per week by command: ${sum(all.map(t => t.goldSpent)).map(([k, v]) => `${k} ${per(v)}`).join(', ')}`);
  out.text = lines.join('\n');
  return out;
}

if (process.argv[1]?.endsWith('run.ts')) {
  const t0 = Date.now(), all: Tally[] = [];
  for (let i = 0; i < SEEDS; i++) all.push(play(SEED0 + i));
  const sum = summarize(all, WEEKS_ARG);
  console.log(sum.text);
  console.log(`\n(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (LABEL) { mkdirSync(new URL('./out/', import.meta.url), { recursive: true }); writeFileSync(new URL(`./out/${LABEL}.json`, import.meta.url), JSON.stringify({ ...sum, text: undefined, label: LABEL, text_md: sum.text }, null, 1)); }
}

export { play };
