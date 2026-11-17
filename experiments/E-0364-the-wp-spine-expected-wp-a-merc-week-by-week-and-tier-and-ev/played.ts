// E-0364: one auto-played game, read only: at every 5th week, each worker in a worker Job with its merc level, the trained level of
// its Job skill, its work (W x worker mods) and its building's Effectiveness by source. It answers two things the bench dump does
// not hold: the Job skill a merc level implies in play, and the Effectiveness a sensible player's buildings run at.
//   cd v5 && npx tsx ../experiments/E-0364-*/played.ts --seed 1 --weeks 120 > ../experiments/E-0364-*/raw/played-s1-120.txt
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import { buildingWp, staffOf, wpCtx } from '../../v5/src/engine/base/wp';
import { activeNodes, buildingModParts, jobsOf } from '../../v5/src/engine/base/rules';
import { BUILDINGS } from '../../v5/src/engine/data';
import { trainedLevel } from '../../v5/src/engine/roster';
import type { GameState } from '../../v5/src/engine/types';
import type { SkillName } from '../../v5/src/engine/data';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
const seed = Number(arg('seed', '1')), last = Number(arg('weeks', '120')), every = Number(arg('every', '5'));
const W = (lv: number): number => P.base.wpBase + P.base.wpPerLevel * (lv - 1);

interface Row { wk: number; building: string; cat: string; tier: number; unit: 'merc' | 'thrall'; level: number; skill: number; star: number; power: number; E: number; gold: number; steps: number; toggles: number; relic: number }
const rows: Row[] = [];
const roster: { wk: number; mercs: number; meanLv: number; topLv: number; thralls: number }[] = [];

let s: GameState = newGame({ seed }), guard = 0;
while (s.history.length < last && guard++ < last * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.cmd.t === 'endWeek' && (s.week % every === 0 || s.week === 1)) {
    const ctx = wpCtx(s);
    for (const b of Object.values(s.base.buildings)) {
      const job = jobsOf(b.name).find(j => j.kind === 'worker'); if (!job?.skill) continue;
      const act = activeNodes(s, b), st = staffOf(s, b, ctx, act); if (!st.present.length) continue;
      const wp = buildingWp(s, b.name, { ctx, act, staff: st });
      const part = (l: string): number => wp.parts.find(p => p.kind === 'eff' && p.label === l)?.value ?? 0;
      void buildingModParts;
      st.present.forEach((m, i) => rows.push({
        wk: s.week, building: b.name, cat: BUILDINGS[b.name]?.category ?? '?', tier: b.tier, unit: m.thrall ? 'thrall' : 'merc', level: m.level,
        skill: trainedLevel(m, job.skill as SkillName), star: m.skills[job.skill as SkillName]?.star ?? 0, power: st.powers[i]!, E: wp.eff,
        gold: part('Gold levels'), steps: part('Tier steps'), toggles: part('Switched-on goods'), relic: part('Relic'),
      }));
    }
    const ms = s.roster.mercs;
    roster.push({ wk: s.week, mercs: ms.length, meanLv: ms.reduce((a, m) => a + m.level, 0) / Math.max(1, ms.length), topLv: Math.max(...ms.map(m => m.level)), thralls: s.roster.thralls.length });
  }
  s = step(s, c.cmd).state;
}

const r = (x: number, d = 2): string => (Number.isFinite(x) ? x.toFixed(d) : '-');
const mean = (a: number[]): number => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const group = <T>(xs: T[], key: (x: T) => string | number): Map<string | number, T[]> => { const m = new Map<string | number, T[]>(); for (const x of xs) { const k = key(x); m.set(k, [...(m.get(k) ?? []), x]); } return m; };

console.log(`# played.ts seed ${seed}, ${s.history.length} weeks, sampled every ${every} weeks: ${rows.length} worker-weeks\n`);
console.log('## The roster by week\n| wk | mercs | mean Lv | top Lv | thralls |\n|---|---|---|---|---|');
for (const x of roster) console.log(`| ${x.wk} | ${x.mercs} | ${r(x.meanLv, 1)} | ${x.topLv} | ${x.thralls} |`);

console.log('\n## Mercs in a worker Job, by merc level (thralls apart below)\n| merc Lv | worker-weeks | Job skill level (mean) | skill ÷ level | W at merc Lv | work (W x worker mods, mean) | work ÷ W(Lv) | building E (mean) | gold levels | tier steps | toggles | relic |\n|---|---|---|---|---|---|---|---|---|---|---|---|');
const ml = group(rows.filter(x => x.unit === 'merc'), x => x.level);
for (const lv of [...ml.keys()].sort((a, b) => Number(a) - Number(b))) {
  const g = ml.get(lv)!;
  console.log(`| ${lv} | ${g.length} | ${r(mean(g.map(x => x.skill)), 1)} | ${r(mean(g.map(x => x.skill)) / Number(lv))} | ${r(W(Number(lv)))} | ${r(mean(g.map(x => x.power)))} | ${r(mean(g.map(x => x.power)) / W(Number(lv)))} | ${r(mean(g.map(x => x.E)))} | ${r(mean(g.map(x => x.gold)))} | ${r(mean(g.map(x => x.steps)))} | ${r(mean(g.map(x => x.toggles)))} | ${r(mean(g.map(x => x.relic)))} |`);
}
console.log('\n## Thralls in a worker Job, by level\n| Lv | worker-weeks | Job skill (mean) | work (mean) | building E (mean) |\n|---|---|---|---|---|');
const tl = group(rows.filter(x => x.unit === 'thrall'), x => x.level);
for (const lv of [...tl.keys()].sort((a, b) => Number(a) - Number(b))) { const g = tl.get(lv)!; console.log(`| ${lv} | ${g.length} | ${r(mean(g.map(x => x.skill)), 1)} | ${r(mean(g.map(x => x.power)))} | ${r(mean(g.map(x => x.E)))} |`); }

console.log('\n## Effectiveness by building group and tier (worker-weeks; each mod the mean it adds)\n| group | tier | worker-weeks | E (mean) | gold levels | tier steps | toggles | relic | mean merc Lv of its workers | mean work a worker |\n|---|---|---|---|---|---|---|---|---|---|');
const bt = group(rows, x => `${x.cat}|${x.tier}`);
for (const k of [...bt.keys()].sort()) { const g = bt.get(k)!, [cat, tier] = String(k).split('|'); console.log(`| ${cat} | ${tier} | ${g.length} | ${r(mean(g.map(x => x.E)))} | ${r(mean(g.map(x => x.gold)))} | ${r(mean(g.map(x => x.steps)))} | ${r(mean(g.map(x => x.toggles)))} | ${r(mean(g.map(x => x.relic)))} | ${r(mean(g.map(x => x.level)), 1)} | ${r(mean(g.map(x => x.power)))} |`); }

console.log('\n## By building group and week band: who works where\n| group | weeks | worker-weeks | mean merc Lv | Job skill | skill star | work a worker | E |\n|---|---|---|---|---|---|---|---|');
const band = (w: number): string => (w <= 30 ? '001-30' : w <= 60 ? '031-60' : w <= 90 ? '061-90' : w <= 120 ? '091-120' : w <= 180 ? '121-180' : '181-240');
const cb = group(rows, x => `${x.cat}|${band(x.wk)}`);
for (const k of [...cb.keys()].sort()) { const g = cb.get(k)!, [cat, bd] = String(k).split('|'); console.log(`| ${cat} | ${bd} | ${g.length} | ${r(mean(g.map(x => x.level)), 1)} | ${r(mean(g.map(x => x.skill)), 1)} | ${r(mean(g.map(x => x.star)), 1)} | ${r(mean(g.map(x => x.power)))} | ${r(mean(g.map(x => x.E)))} |`); }
