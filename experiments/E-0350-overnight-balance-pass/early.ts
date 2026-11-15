// E-0241: the opening's Morale path on one seed: each week the need buildings standing (tier), a merc's need scores, unmet needs, traits, gold, Prestige held / in use, what was bought.
// Run from v5/: npx tsx ../experiments/E-0241-*/early.ts --seed 4 [--weeks 30] [--set k=v]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import { NEED_OF } from '../../v5/src/engine/base';
import { prestigeInUse } from '../../v5/src/engine/base/rules';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const weeks = Number(arg('weeks', '30')), seed = Number(arg('seed', '4'));
let s: GameState = newGame({ seed }), guard = 0, bought: string[] = [];
while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.cmd.t !== 'endWeek' && !['assign', 'unassign'].includes(c.cmd.t)) bought.push(c.label.slice(0, 40));
  const r = step(s, c.cmd);
  if (r.state.history.length > s.history.length) {
    const ns = r.state, ms = ns.roster.mercs;
    const needs = Object.entries(NEED_OF).filter(([b]) => ns.base.buildings[b]).map(([b, n]) => `${n.slice(0, 5)}T${ns.base.buildings[b]!.tier}`).join(' ');
    const avg = (n: string) => (ms.reduce((a, m) => a + (m.needs[n] ?? 0), 0) / Math.max(1, ms.length)).toFixed(1);
    const unmet = ms.reduce((a, m) => a + (m.unmet?.length ?? 0), 0);
    console.log(`wk ${ns.history.length} mercs ${ms.length} Mo ${(ms.reduce((a, m) => a + m.morale, 0) / ms.length).toFixed(1)} [F ${avg('Food')} D ${avg('Drink')} H ${avg('Hygiene')} C ${avg('Clothing')} M ${avg('Medicine')} E ${avg('Entertainment')}] unmet ${unmet} | ${needs} | g ${ns.gold} ◆ ${ns.base.prestige.held}/${prestigeInUse(ns)} | ${bought.filter(b => !/^(Send|Skip|Pick|Take)/.test(b)).join('; ')}`);
    bought = [];
  }
  s = r.state;
}
