// E-0201: gold the auto-player put into the base by kind (builds, tile buys, worker slot copies, other upgrades) at weeks 30/60/90/120,
// under the new prices or main's (`old`). Run from v5/: npx tsx ../experiments/E-0201-*/spend.ts new|old <seed> [weeks]
import { P, choices, newGame, step, treeOf, nodeCost, tileTotals } from '../../v5/src/engine';
import { buildCost } from '../../v5/src/engine/base';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const [mode = 'new', seedS = '1', weeksS = '120'] = process.argv.slice(2);
if (mode === 'old') { P.base.tile.start = 3; (P.base.tile as { gold: unknown }).gold = [20, 20, 20, 20]; P.base.tile.growth = 1.25; P.base.slotCopyGrowth = 1.5; }
function spend(s: GameState) {
  let build = 0, slot = 0, other = 0, slots = 0;
  for (const b of Object.values(s.base.buildings)) {
    if (!['Dormitory', 'War Room'].includes(b.name)) build += buildCost(b.name).gold;
    for (const n of treeOf(b.name)) {
      const k = b.nodes[n.id] ?? 0;
      for (let c = 0; c < k; c++) { const g = nodeCost(b.name, n, c).gold; if (n.kind === 'slot') { slot += g; slots++; } else other += g; }
    }
  }
  const t = tileTotals(s);
  const all = build + slot + other + t.gold;
  return `wk ${s.week}: base gold ${all} = build ${build} + upgrades ${other} + slots ${slot} (${slots} copies) + tiles ${t.gold} (${t.tiles} bought) · tiles+slots ${Math.round((100 * (slot + t.gold)) / all)}%`;
}
let s = newGame({ seed: Number(seedS) }); let guard = 0, wk = s.history.length;
while (s.history.length < Number(weeksS)) {
  const c = autoPick(s, choices(s)); if (!c || ++guard > 600) { console.log('stuck', s.week); break; }
  s = step(s, c.cmd).state;
  if (s.history.length > wk) { wk = s.history.length; guard = 0; if (wk % 30 === 0) console.log(`${mode} seed ${seedS} ${spend(s)}`); }
}
