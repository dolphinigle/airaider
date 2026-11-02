// The odds calibration harness (E-0043 round 8a; D-0321 "trust the shown odds"): do the odds the player is shown match what
// the run does? `npm run -s cli -- calib --seeds 3 --weeks 60 [--every 3] [--runs 40] [--node-runs 6] [--from S] [--set k=v]`.
// Plays seeds offline with the auto-player; at every `every`-th board it takes each quest with the squad a player would send
// (the auto-player's pick, and the board's default squad when it differs), at their current HP, and plays the real run
// (quest/run.ts: startRun + advanceRun on a copy of the state, HP carried, injuries, D-0324's heal, deaths) `runs` times from
// fresh rng seeds. Checks stay in but never end the run (their fail turns to a shrink), so the run's clear rate is the fight
// odds' truth. Prints calibration bins (shown → sim): the board's quest odds, the run screen's next-fight odds (nextFight
// before each fight, on the first `node-runs` runs of each quest), and the shown injuries against the sim's.

import { P, choices, clone, estimateQuest, newGame, nextFight, power, resting, step } from '../engine/index';
import { advanceRun, startRun } from '../engine/quest';
import { seedRng } from '../engine/rng';
import type { GameEvent, GameState, Quest } from '../engine/types';
import { autoPick, bestSquad } from './policy';
import { applySets } from './bench';

interface Bin { n: number; shown: number; sim: number }
const bins = (): Bin[] => Array.from({ length: 10 }, () => ({ n: 0, shown: 0, sim: 0 }));
const addBin = (b: Bin[], shown: number, sim: number): void => { const x = b[Math.min(9, Math.floor(shown * 10))]!; x.n++; x.shown += shown; x.sim += sim; };
interface Group { n: number; shown: number; sim: number; downsShown: number; downsSim: number; anySim: number }

/** The squad the board shows odds for when nothing is planned: the strongest by Power, Patients left out (cli/screens/fight.ts). */
const boardSquad = (s: GameState, size: number): string[] =>
  [...s.roster.mercs].filter(m => !resting(s, m.id)).sort((a, b) => power(s, b) - power(s, a)).slice(0, size).map(m => m.id);

/** One real run of `q` with `squad` from state `s` (a copy), rng from `seed`; checks never end it. */
function playRun(s0: GameState, q: Quest, squad: string[], seed: number, nodeOdds: [number, number][] | null): { win: boolean; injuries: number } {
  const s: GameState = { ...s0, rng: seedRng(seed), roster: clone(s0.roster), base: clone(s0.base), quest: clone(s0.quest), ai: { requests: [] }, tally: {} };
  const board = s.quest.board.find(x => x.id === q.id)!;
  for (const n of board.nodes) if (n.kind === 'check' && n.fail.kind === 'fail') n.fail = { kind: 'shrink', amount: 0 };
  s.quest.plan = { quest: q.id, squad: [...squad] };
  const ev: GameEvent[] = [];
  startRun(s, ev);
  const run = s.quest.run!;
  let injuries = 0;
  while (!run.result) {
    const f = nodeOdds ? nextFight(s) : null, won = run.fightsWon, from = ev.length;
    advanceRun(s, ev);
    injuries += ev.slice(from).filter(e => e.t === 'injury').length;
    if (f && nodeOdds) nodeOdds.push([f.estimate.win, run.fightsWon > won ? 1 : 0]);
  }
  return { win: run.result === 'win', injuries };
}

const pct = (x: number): string => `${Math.round(x * 100)}%`.padStart(4);
function printBins(title: string, b: Bin[]): void {
  console.log(`\n${title}\n  shown     n   shown   sim   sim−shown`);
  for (let i = 0; i < 10; i++) {
    const x = b[i]!;
    if (!x.n) continue;
    const sh = x.shown / x.n, sim = x.sim / x.n;
    console.log(`  ${String(i * 10).padStart(2)}–${String(i * 10 + 10).padEnd(3)}  ${String(x.n).padStart(5)}  ${pct(sh)}  ${pct(sim)}   ${(sim - sh >= 0 ? '+' : '') + Math.round((sim - sh) * 100)}`);
  }
  const all = b.reduce((a, x) => ({ n: a.n + x.n, shown: a.shown + x.shown, sim: a.sim + x.sim }), { n: 0, shown: 0, sim: 0 });
  const worst = b.filter(x => x.n >= 10).reduce((a, x) => Math.max(a, Math.abs(x.sim / x.n - x.shown / x.n)), 0);
  console.log(`  all     ${String(all.n).padStart(5)}  ${pct(all.shown / Math.max(1, all.n))}  ${pct(all.sim / Math.max(1, all.n))}   worst bin (n ≥ 10) off by ${Math.round(worst * 100)} points`);
}

export function calib(seeds: number, weeks: number, opts: { every: number; runs: number; nodeRuns: number; from: number; set?: string }): void {
  const sets = applySets(opts.set);
  const t0 = performance.now();
  const quest = bins(), node = bins(), groups = new Map<string, Group>();
  let quests = 0;
  for (let seed = opts.from; seed < opts.from + seeds; seed++) {
    let s = newGame({ seed }), last = 0, guard = 0;
    while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
      if (s.phase === 'plan' && s.screen.name === 'board' && !s.quest.plan.quest && s.week !== last) {
        last = s.week;
        if (s.week % opts.every === 0) for (const q of s.quest.board) {
          if (s.roster.mercs.length < q.size) continue;
          const picked = bestSquad(s, q, false)?.squad, shown = boardSquad(s, q.size);
          const squads = [picked, shown].filter((x, i, a): x is string[] => !!x && x.length === q.size && a.findIndex(y => y && y.join() === x.join()) === i);
          for (const squad of squads) {
            const e = estimateQuest(s, q, squad), nodeOdds: [number, number][] = [];
            let wins = 0, inj = 0, any = 0;
            for (let k = 0; k < opts.runs; k++) {
              const r = playRun(s, q, squad, seed * 1_000_003 + s.week * 1009 + quests * 101 + k, k < opts.nodeRuns ? nodeOdds : null);
              wins += r.win ? 1 : 0; inj += r.injuries; any += r.injuries ? 1 : 0;
            }
            quests++;
            const sim = wins / opts.runs;
            addBin(quest, e.win, sim);
            for (const [shownOdds, won] of nodeOdds) addBin(node, shownOdds, won);
            for (const key of [`squad ${q.size} ${q.difficulty}`, `squad ${q.size} all`, 'all']) {
              const g = groups.get(key) ?? { n: 0, shown: 0, sim: 0, downsShown: 0, downsSim: 0, anySim: 0 };
              g.n++; g.shown += e.win; g.sim += sim; g.downsShown += e.downs; g.downsSim += inj / opts.runs; g.anySim += any / opts.runs;
              groups.set(key, g);
            }
          }
        }
      }
      const c = autoPick(s, choices(s));
      if (!c) break;
      s = step(s, c.cmd).state;
    }
    console.error(`seed ${seed}: ${s.history.length} weeks, ${quests} quest-squads so far`);
  }
  console.log(`calib: seeds ${opts.from}..${opts.from + seeds - 1}, ${weeks} weeks, every ${opts.every}th board, ${opts.runs} runs a quest${sets.length ? ` · set ${sets.join(', ')}` : ''}`);
  printBins('Board: the quest odds (estimateQuest, fights only) against the run cleared', quest);
  printBins('Run screen: the next fight\'s odds (nextFight, HP carried) against that fight won', node);
  console.log('\nBy squad and difficulty   n   shown   sim   injuries shown / sim   someone hurt (sim)');
  for (const [k, g] of [...groups].sort()) console.log(`  ${k.padEnd(22)} ${String(g.n).padStart(4)}  ${pct(g.shown / g.n)}  ${pct(g.sim / g.n)}   ${(g.downsShown / g.n).toFixed(2).padStart(5)} / ${(g.downsSim / g.n).toFixed(2)}          ${pct(g.anySim / g.n)}`);
  console.log(`\n${((performance.now() - t0) / 1000).toFixed(0)} s`);
}

/**
 * The fighter curve (E-0043 round 8b): `npm run -s cli -- curve --seeds 6 --weeks 120 [--every 2] [--from S] [--set k=v]`.
 * Plays seeds offline with the auto-player; at every `every`-th board it reads each quest's shown odds (estimateQuest, which
 * round 8a calibrated against the real run) for the squad the auto-player would send, and prints them by week band, squad
 * size and difficulty: the mean, the share a player can take (≥ 50%), the share out of reach (< 10%), the injuries a run,
 * and the weeks around each squad-size step. A board where medium and hard sit out of reach week after week is the cliff.
 */
export function curve(seeds: number, weeks: number, opts: { every: number; from: number; set?: string }): void {
  const sets = applySets(opts.set);
  const t0 = performance.now();
  interface Row { n: number; win: number; take: number; out: number; downs: number }
  const rows = new Map<string, Row>();
  const add = (k: string, win: number, downs: number): void => {
    const r = rows.get(k) ?? { n: 0, win: 0, take: 0, out: 0, downs: 0 };
    r.n++; r.win += win; r.take += win >= 0.5 ? 1 : 0; r.out += win < 0.1 ? 1 : 0; r.downs += downs;
    rows.set(k, r);
  };
  const band = (w: number): string => (w <= 10 ? '001–010' : w <= 20 ? '011–020' : w <= 40 ? '021–040' : w <= 80 ? '041–080' : w <= 160 ? '081–160' : '161–240');
  const steps: string[] = [];
  for (let seed = opts.from; seed < opts.from + seeds; seed++) {
    let s = newGame({ seed }), last = 0, guard = 0, size = 0;
    const around: { week: number; size: number; odds: string }[] = [];
    while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
      if (s.phase === 'plan' && s.screen.name === 'board' && !s.quest.plan.quest && s.week !== last) {
        last = s.week;
        const sz = s.quest.board[0]?.size ?? 1;
        if (sz !== size) { steps.push(`seed ${seed} week ${s.week}: squad ${size} → ${sz}`); size = sz; }
        if (s.week % opts.every === 0 || around.length < 99) {
          const odds: string[] = [];
          for (const q of s.quest.board) {
            if (s.roster.mercs.length < q.size) continue;
            const b = bestSquad(s, q, false);
            const win = b?.win ?? 0, downs = b?.downs ?? 0;
            odds.push(`${q.difficulty[0]}${Math.round(win * 100)}`);
            if (s.week % opts.every) continue;
            for (const k of [`week ${band(s.week)} ${q.difficulty}`, `squad ${q.size} ${q.difficulty}`]) add(k, win, downs);
          }
          around.push({ week: s.week, size: sz, odds: odds.join(' ') });
        }
      }
      const c = autoPick(s, choices(s));
      if (!c) break;
      s = step(s, c.cmd).state;
    }
    // the four boards on each side of every squad-size step
    for (let i = 1; i < around.length; i++) if (around[i]!.size !== around[i - 1]!.size)
      steps.push(`  seed ${seed} around week ${around[i]!.week}: ${around.slice(Math.max(0, i - 4), i + 4).map(a => `w${a.week}/${a.size}[${a.odds}]`).join(' ')}`);
    console.error(`seed ${seed}: ${s.history.length} weeks`);
  }
  console.log(`curve: seeds ${opts.from}..${opts.from + seeds - 1}, ${weeks} weeks, every ${opts.every}th board, the auto-player's squad${sets.length ? ` · set ${sets.join(', ')}` : ''}`);
  console.log('\n                          n   mean   ≥50%   <10%   injuries');
  for (const [k, r] of [...rows].sort()) console.log(`  ${k.padEnd(22)} ${String(r.n).padStart(4)}  ${pct(r.win / r.n)}   ${pct(r.take / r.n)}   ${pct(r.out / r.n)}    ${(r.downs / r.n).toFixed(2)}`);
  console.log('\nSquad-size steps (first 99 boards a seed; odds e/m/h for the auto-player\'s squad)');
  for (const l of steps) console.log(l);
  console.log(`\n${((performance.now() - t0) / 1000).toFixed(0)} s`);
}
