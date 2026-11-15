// E-0230: why late Morale is lower: at week 100 of seeds 1-2, each need's mean score, its building's tier, output and items served,
// and the toggles the base runs. Run from v5/: npx tsx ../experiments/E-0230-*/morale.ts [--weeks 100] [--set k=v]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import { NEED_OF, servedItems } from '../../v5/src/engine/base';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const weeks = Number(arg('weeks', '100'));
for (const seed of [1, 2]) {
  let s: GameState = newGame({ seed }), guard = 0;
  while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
  const ms = s.roster.mercs, mean = (f: (m: typeof ms[0]) => number) => Math.round((10 * ms.reduce((a, m) => a + f(m), 0)) / Math.max(1, ms.length)) / 10;
  const rows = Object.entries(NEED_OF).filter(([b]) => s.base.buildings[b]).map(([b, need]) => `${need} ${mean(m => m.needs[need] ?? 0)} (T${s.base.buildings[b]!.tier}, out ${Math.round(10 * (s.base.output[b] ?? 0)) / 10}, items ${servedItems(s, need).length})`);
  const tog = Object.values(s.base.buildings).flatMap(b => Object.entries(b.toggles).filter(([, on]) => on).map(([id]) => `${b.name}:${id}`)).filter(x => !x.includes('item'));
  console.log(`seed ${seed} wk ${s.week}: Morale ${mean(m => m.morale)} · mercs ${ms.length} · ${rows.join(' · ')}\n  toggles on: ${tog.length}`);
}
