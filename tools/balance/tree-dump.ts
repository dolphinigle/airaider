// Dumps the engine's own content tables as JSON on stdout (run by tools/balance/content.mjs through tsx), so the derivation
// covers every real good, recipe, building, research option and upgrade, and new entries are picked up on a re-run.
import { P } from '../../v5/src/engine/params';
import { LEDGER, JOBS, RESEARCH, NEED_BUILDING } from '../../v5/src/engine/data';
import * as T from '../../v5/src/engine/base/tree';
import * as D from '../../v5/src/engine/data';

const buildings = LEDGER.buildings.map(b => ({
  name: b.name, category: b.category, buildTier: T.buildTier(b.name), production: T.isProduction(b.name), housing: T.isHousing(b.name),
  prestige: T.isPrestigeBuilding(b.name), need: T.NEED_OF[b.name] ?? null, goldBranch: T.hasGoldBranch(b.name), baseGoods: b.base.goods,
  jobs: (JOBS[b.name] ?? []).map((j, k) => ({ name: j.name, skill: j.skill, max: j.max, who: j.who, kind: j.kind, base: T.baseSlots(b.name, k) })),
  nodes: T.treeOf(b.name).map(n => ({ ...n, cost0: T.nodeCost(b.name, n, 0) })),
  build: T.buildCost(b.name), boostGoods: T.boostGoods(b.name),
}));
const out = {
  P, buildings, goods: LEDGER.goods, needs: LEDGER.needs, dreads: LEDGER.dreads, prestigeToggles: LEDGER.prestige,
  needBuilding: NEED_BUILDING, research: RESEARCH.sections, relicNode: T.relicNodeCost(), autoNode: T.autoNodeCost(),
  battleItems: (D as Record<string, unknown>).BATTLE_ITEMS ?? null, dataKeys: Object.keys(D),
};
process.stdout.write(JSON.stringify(out));
