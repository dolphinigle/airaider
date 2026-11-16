// E-0356: the soft manpower cap's "always over" comparison (D-0839, D-0840). Plays the auto-player on the golden seeds with its manpower
// line at the limit (HABITS.overManpower 0) and one point over it (1), and prints, per seed at weeks 20 and 60: quests won so far,
// gold, the mercs' mean working level (their level held to what Morale supports, after the overage), their mean level, Prestige rungs
// paid, manpower used / limit, the levels lost, the weeks spent over the limit so far.
// Run from v5/: npx tsx ../experiments/E-0356-*/compare.ts [--weeks 60] [--seeds 1,2,3,4,5,6] [--set prestige.manpower.overLevels=4]
// (inside the heavy lock; one process plays both arms, serially).
import { choices, newGame, step, P, rungsPaid, workingLevel, manpowerUsed, manpowerLimit, levelsLost } from '../../v5/src/engine/index';
import type { GameState } from '../../v5/src/engine/types';
import { writeFileSync } from 'node:fs';
import { HABITS, autoPick } from '../../v5/src/cli/policy';

const arg = (k: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const WEEKS = Number(arg('--weeks') ?? 60), SEEDS = (arg('--seeds') ?? '1,2,3,4,5,6').split(',').map(Number), AT = [20, 60].filter(w => w <= WEEKS);
for (const kv of (arg('--set') ?? '').split(',').filter(Boolean)) {
  const [path, v] = kv.split('='), keys = path!.split('.');
  let o = P as unknown as Record<string, unknown>;
  for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
  o[keys.at(-1)!] = JSON.parse(v!);
}

interface Row { wins: number; quests: number; qgold: number; hard: number; gold: number; work: number; level: number; rungs: number; used: number; limit: number; lost: number; overWeeks: number; mercs: number; thralls: number }
function snap(s: GameState, overWeeks: number): Row {
  const ms = s.roster.mercs, avg = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const qs = s.history.filter(h => h.quest);
  return {
    wins: qs.filter(h => h.quest!.outcome === 'win').length, quests: qs.length, qgold: qs.reduce((a, h) => a + (h.quest!.gold ?? 0), 0), hard: qs.filter(h => h.quest!.difficulty === 'hard').length, gold: s.gold, work: avg(ms.map(workingLevel)), level: avg(ms.map(m => m.level)),
    rungs: rungsPaid(s), used: manpowerUsed(s), limit: manpowerLimit(s), lost: levelsLost(s), overWeeks, mercs: ms.length, thralls: s.roster.thralls.length,
  };
}
function play(seed: number, over: number): { rows: Record<number, Row>; stuck: string | null } {
  HABITS.overManpower = over;
  let s = newGame({ seed }), guard = 0, lastHist = 0, overWeeks = 0, stuck: string | null = null;
  const rows: Record<number, Row> = {};
  while (s.history.length < WEEKS) {
    const c = autoPick(s, choices(s));
    if (!c) { stuck = `no choice at week ${s.week}`; break; }
    if (++guard > 600) { stuck = `week ${s.week} stuck`; break; }
    s = step(s, c.cmd).state;
    if (s.history.length > lastHist) {
      lastHist = s.history.length; guard = 0;
      if (levelsLost(s) > 0) overWeeks++;
      if (AT.includes(lastHist)) rows[lastHist] = snap(s, overWeeks);
    }
  }
  return { rows, stuck };
}

const f1 = (x: number): string => (Math.round(x * 10) / 10).toFixed(1);
const line = (r: Row | undefined): string => (r ? `won ${r.wins}/${r.quests} (${r.hard} hard, quest gold ${r.qgold}) · gold ${r.gold} · work Lv ${f1(r.work)} (Lv ${f1(r.level)}) · rungs ${r.rungs} · ${r.used}/${r.limit} −${r.lost} · over ${r.overWeeks} wk · ${r.mercs}m ${r.thralls}t` : '-');
console.log(`overLevels ${P.prestige.manpower.overLevels}, thrallHousing ${P.base.thrallHousing}, ${WEEKS} weeks`);
const out: Record<string, unknown> = {};
for (const seed of SEEDS) {
  const a = play(seed, 0), b = play(seed, 1);
  out[seed] = { at: a, over: b };
  for (const w of AT) {
    console.log(`seed ${seed} wk${w}  at limit: ${line(a.rows[w])}`);
    console.log(`seed ${seed} wk${w}  one over: ${line(b.rows[w])}`);
  }
  if (a.stuck || b.stuck) console.log(`seed ${seed} stuck: at ${a.stuck ?? '-'} · over ${b.stuck ?? '-'}`);
}
if (arg('--json')) writeFileSync(arg('--json')!, JSON.stringify(out, null, 1));
