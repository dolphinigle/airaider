// E-0357: what decays on one seed: at chosen weeks the week's decay by good (WP), the stock behind it, the Market's tier and the Guild
// Vaults node's state and cost against what a level saves a week.   npx tsx ../experiments/E-0357-*/decayby.ts --seed 1 --weeks 30,60,90,120
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step, nodeState, activeNodes, treeOf, DECAY_NODE, goodValue } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '30,60,90,120').split(',').map(Number), seed = Number(arg('seed', '1')), last = Math.max(...at);
let s: GameState = newGame({ seed }), guard = 0;
const done = new Set<number>();
while (s.history.length < last && guard++ < last * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  s = step(s, c.cmd).state;
  if (s.phase === 'report' && at.includes(s.week - 1) && s.report?.decay && !done.has(s.week)) {
    done.add(s.week);
    const d = s.report.decay, rows = Object.entries(d.goods).map(([g, n]) => [g, n * goodValue(g), s.stock[g] ?? 0] as const).sort((a, b) => b[1] - a[1]);
    const made = Object.entries(s.base.flows).reduce((a, [g, f]) => a + f.made * goodValue(g), 0);
    const m = s.base.buildings.Market, n = m && treeOf('Market').find(x => x.id === DECAY_NODE);
    const st = m && n ? nodeState(s, m, n, activeNodes(s, m)) : null;
    console.log(`wk ${s.week - 1}: decayed ${rows.reduce((a, r) => a + r[1], 0).toFixed(1)} WP of ${made.toFixed(1)} made, gold -${d.gold} · top: ${rows.slice(0, 6).map(r => `${r[0]} ${r[1].toFixed(2)} (stock ${r[2].toFixed(0)})`).join(', ')} · Market T${m?.tier ?? '-'} Vaults ${st ? JSON.stringify({ blocked: st.blocked, cost: st.cost }) : '-'}`);
  }
}
