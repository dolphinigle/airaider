// E-0122: pull the real research sections, every building's mini tree (engine treeOf) and the cost tables (params.ts) into
// research-mock.html, between the /*DATA*/ markers. Run from v5/: npx tsx ../experiments/E-0122-*/data.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { P } from '../../v5/src/engine/params';
import { treeOf, buildTier, goodValue } from '../../v5/src/engine/base/tree';
import { BUILDINGS, GOODS, JOBS, RESEARCH } from '../../v5/src/engine/data';

const sections = RESEARCH.sections.map(s => ({ name: s.name, nodes: s.nodes.map(n => ({ id: n.id, parents: n.parents, sub: n.subtitle, start: !!n.start })) }));
const b: Record<string, unknown> = {};
const goods = new Set<string>();
for (const s of sections) for (const n of s.nodes) {
  const d = BUILDINGS[n.id];
  if (!d) continue;
  const tree = treeOf(n.id).map(x => ({ id: x.id, label: x.label, kind: x.kind, tier: x.tier, parent: x.parent, max: x.max, good: x.good, uses: x.consumes, copyTiers: x.copyTiers }));
  tree.forEach(x => x.good && goods.add(x.good));
  d.base.goods.forEach(g => goods.add(g));
  b[n.id] = { cat: d.category, base: d.base.goods, bt: buildTier(n.id), jobs: (JOBS[n.id] ?? []).map(j => ({ name: j.name, skill: j.skill, max: j.max })), tree };
}
for (const m of P.base.costMaterials.flat()) goods.add(m);
const gd = Object.fromEntries([...goods].map(g => [g, { tier: GOODS[g]?.tier ?? 1, wp: goodValue(g), raw: (GOODS[g]?.sources ?? []).filter(x => x.gathered && !x.recipes.length).map(x => x.building) }]));
const params = { cost: P.base.cost, mats: P.base.costMaterials, slotStep: P.base.slotCopyStep, roomStep: P.base.roomCopyStep, seed: P.base.seedUnits,
  pr: { tierStep: P.prestige.tierStep, other: P.prestige.otherNode, slotBase: P.prestige.slotBase, relic: P.prestige.relicSlotNode, research: P.prestige.research }, wpToGold: P.base.wpToGold, tierMod: P.base.tierStepMod, eff1Mod: P.base.eff1Mod, toggleMod: P.base.toggleMod };

const here = dirname(fileURLToPath(import.meta.url)), file = join(here, 'research-mock.html');
const html = readFileSync(file, 'utf8');
const blob = `/*DATA*/${JSON.stringify({ sections, b, goods: gd, params })}/*END*/`;
writeFileSync(file, html.replace(/\/\*DATA\*\/[\s\S]*?\/\*END\*\//, blob));
console.log('injected', blob.length, 'chars');
