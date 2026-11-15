// E-0241: weeks a ration good ends at zero on one seed: its flow (made / used), the switched-on toggles that eat it, its makers' staffing.
// Run from v5/: npx tsx ../experiments/E-0241-*/short.ts --seed 3 --good herbs [--weeks 120]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import { treeOf } from '../../v5/src/engine/base/tree';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
const weeks = Number(arg('weeks', '120')), seed = Number(arg('seed', '3')), good = arg('good', 'herbs');
let s: GameState = newGame({ seed }), guard = 0;
while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  const r = step(s, c.cmd);
  if (r.state.history.length > s.history.length) {
    const ns = r.state, f = ns.base.flows[good];
    if (!((ns.stock[good] ?? 0) > 1e-9)) {
      const eats = Object.values(ns.base.buildings).flatMap(b => treeOf(b.name).filter(n => n.kind === 'toggle' && b.toggles[n.id] && (n.consumes ?? []).includes(good)).map(n => `${b.name}:${n.label}${n.item ? ' (item)' : ''}`));
      console.log(`wk ${ns.history.length}: ${good} made ${f?.made?.toFixed(2)} used ${f?.used?.toFixed(2)} · mercs ${ns.roster.mercs.length} thralls ${ns.roster.thralls.length} · toggles on eating it: ${eats.join(', ') || '-'}`);
    }
  }
  s = r.state;
}
