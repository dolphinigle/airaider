// E-0230: what each consumed-goods toggle costs a week against what it adds, on real auto-played games.
// At weeks 15, 40 and 90 of each seed, every built building with an output toggle (not a need item) and workers present: its
// workers' work (raw), the Base WP its tiles took (base), its Prestige efficiency, and for each toggle in its tree at a toggle
// value M (default 0.25): the good's units drawn a week (toggleInputShare x raw x M x eff / goodValue, as week.ts draws it), their
// home value and Market price in gold, and the gain: M x base x eff WP (x 10 gold at the peg) on a goods or service building, or
// the Prestige held it adds on a Prestige building (buildingPerW x M x base x eff / the Job's max slots). Also whether the auto-player
// owns it, has it on and ran it, the good's stock and whether the base makes it.
// Run from v5/: npx tsx ../experiments/E-0230-*/toggles.ts [--from 1] [--seeds 3] [--weeks 90] [--m 0.25] [--json f.json]
import { writeFileSync } from 'node:fs';
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
import { activeNodes, activeTier, jobsOf } from '../../v5/src/engine/base/rules';
import { goodValue, isPrestigeBuilding, treeOf } from '../../v5/src/engine/base/tree';
import { unlockedGoods } from '../../v5/src/engine/base/tiles';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
const from = Number(arg('from', '1')), seeds = Number(arg('seeds', '3')), weeks = Number(arg('weeks', '90')), M = Number(arg('m', '0.25'));
const at = [15, 40, 90].filter(w => w <= weeks);
interface Row { seed: number; week: number; building: string; tier: number; workers: number; raw: number; base: number; eff: number; toggle: string; ttier: number; good: string; gv: number;
  units: number; homeGold: number; marketGold: number; gainWp: number; gainGold: number; gainPrestige: number; owned: boolean; on: boolean; ran: boolean; stock: number; made: boolean }
const rows: Row[] = [];
const r1 = (x: number): number => Math.round(x * 100) / 100;

function snap(s: GameState, seed: number): void {
  const made = new Set(Object.values(s.base.buildings).flatMap(b => (b.jobs.length ? unlockedGoods(s, b) : [])));
  for (const [name, b] of Object.entries(s.base.buildings)) {
    const ts = treeOf(name).filter(n => n.kind === 'toggle' && !n.item && n.consumes?.length);
    const w = s.base.wp[name];
    if (!ts.length || !w || w.work <= 0) continue;
    const act = activeNodes(s, b), drawn = s.base.flows;
    for (const t of ts) {
      const good = t.consumes!.find(g => (s.stock[g] ?? 0) > 0) ?? t.consumes![0]!, gv = goodValue(good);
      const units = (P.base.toggleInputShare * w.work * M * b.eff) / gv, gainWp = M * w.base * b.eff;
      const max = jobsOf(name)[0]?.max ?? 1;
      rows.push({
        seed, week: s.week, building: name, tier: activeTier(act), workers: w.parts.filter(p => p.kind === 'base' && p.label !== 'Standing' && p.label !== 'No tile').length,
        raw: r1(w.work), base: r1(w.base), eff: r1(b.eff), toggle: t.label, ttier: t.tier, good, gv: r1(gv), units: r1(units), homeGold: r1(units * gv * P.base.wpToGold),
        marketGold: r1(units * gv * P.base.wpToGold * P.quest.marketMarkup), gainWp: r1(gainWp), gainGold: isPrestigeBuilding(name) ? 0 : r1(gainWp * P.base.wpToGold),
        gainPrestige: isPrestigeBuilding(name) ? r1((P.prestige.buildingPerW * gainWp) / max) : 0,
        owned: !!b.nodes[t.id], on: !!act[t.id] && !!b.toggles[t.id], ran: !!act[t.id] && !!b.toggles[t.id] && (drawn[good]?.drawn ?? 0) > 0, stock: r1(s.stock[good] ?? 0), made: made.has(good),
      });
    }
  }
}

for (let seed = from; seed < from + seeds; seed++) {
  let s: GameState = newGame({ seed }), guard = 0, seen = 0;
  while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
    if (s.history.length !== seen) { seen = s.history.length; if (at.includes(seen)) snap(s, seed); }
    const c = autoPick(s, choices(s));
    if (!c) break;
    s = step(s, c.cmd).state;
  }
  if (at.includes(s.history.length) && seen !== s.history.length) snap(s, seed);
}
if (arg('json', '')) writeFileSync(arg('json', ''), JSON.stringify(rows));

// the report: per week band, per building and toggle, the mean over seeds where the building is staffed
console.log(`toggle value M = ${M}; seeds ${from}-${from + seeds - 1}; snapshots at weeks ${at.join(', ')}`);
for (const wk of at) {
  console.log(`\n## week ${wk}`);
  console.log('building (tier, workers) | toggle (T) | good (value) | units/wk | cost home g / market g | gain WP / gold or Prestige | owned / ran | stock, made');
  const keys = [...new Set(rows.filter(r => r.week === wk).map(r => `${r.building}|${r.toggle}`))];
  for (const k of keys) {
    const xs = rows.filter(r => r.week === wk && `${r.building}|${r.toggle}` === k), n = xs.length, m = (f: (r: Row) => number): number => r1(xs.reduce((a, r) => a + f(r), 0) / n);
    const x = xs[0]!;
    console.log(`${x.building} (T${m(r => r.tier)}, ${m(r => r.workers)} w, raw ${m(r => r.raw)}, base ${m(r => r.base)}) | ${x.toggle} (T${x.ttier}) | ${x.good} (${x.gv}) | ${m(r => r.units)} | ${m(r => r.homeGold)} / ${m(r => r.marketGold)} | ${m(r => r.gainWp)} WP / ${isPrestigeBuilding(x.building) ? `${m(r => r.gainPrestige)} ◆` : `${m(r => r.gainGold)} g`} | ${xs.filter(r => r.owned).length}/${n} / ${xs.filter(r => r.ran).length}/${n} | ${m(r => r.stock)}, made ${xs.filter(r => r.made).length}/${n}`);
  }
}
