// E-0350 part B: how hard each consumer's good is to reach at the step that asks for it. For a good: its cheapest making path
// (min over sources and recipe alternatives of: the highest building step, then the fewest buildings): the buildings on it, the highest
// tile skill gate on it (P.base.tile.minSkill, D-0552), and the deepest research among those buildings (parents to a start node).
// Every toggle (production, Prestige, need-building output), need item, dread item, and the cost materials by tier. Flag: the step's tier
// is below the good's making tier, or the path needs more buildings than the step's tier + 1, or a skill gate over 2 x the step's tier.
// Run from v5/: npx tsx ../experiments/E-0350-*/reach.ts
import { P } from '../../v5/src/engine/params';
import { LEDGER, GOODS, BUILDINGS, NEEDS, DREADS, RESEARCH_NODES } from '../../v5/src/engine/data';
import { needItems, buildTier } from '../../v5/src/engine/base/tree';
type Path = { tier: number; blds: Set<string>; skill: number; via: string[] };
const gate = (b: string, g: string): number => P.base.tile.minSkill[`${b}:${g}`] ?? P.base.tile.minSkill[g] ?? 0;
const depth = (id: string, seen = new Set<string>()): number => { const n = RESEARCH_NODES[id]; if (!n || n.start || seen.has(id)) return 0; seen.add(id); return 1 + Math.max(0, ...n.parents.map(p => depth(p, seen))); };
const memo = new Map<string, Path>();
function path(g: string, seen = new Set<string>()): Path {
  if (memo.has(g)) return memo.get(g)!;
  if (seen.has(g)) return { tier: 99, blds: new Set(), skill: 99, via: ['loop'] };
  seen.add(g); let best: Path = { tier: 99, blds: new Set(), skill: 99, via: ['none'] };
  for (const src of GOODS[g]?.sources ?? []) {
    const b = BUILDINGS[src.building]; if (!b) continue;
    const up = b.upgrades.find(u => u.kind === 'yield' && u.good === g), step = Math.max(buildTier(src.building), b.base.goods.includes(g) ? 1 : up ? up.tier : 1);
    for (const alt of src.recipes.length ? src.recipes : [[]]) {
      const ins = alt.map(x => path(x, new Set(seen)));
      const p: Path = { tier: Math.max(step, ...ins.map(x => x.tier)), blds: new Set([src.building, ...ins.flatMap(x => [...x.blds])]), skill: Math.max(gate(src.building, g), ...ins.map(x => x.skill)), via: [`${g}@${src.building}T${step}`, ...ins.flatMap(x => x.via)] };
      if (p.tier < best.tier || (p.tier === best.tier && (p.blds.size < best.blds.size || (p.blds.size === best.blds.size && p.skill < best.skill)))) best = p;
    }
  }
  memo.set(g, best); return best;
}
const rows: { what: string; tier: number; g: string; p: Path; rd: number; flag: string }[] = [];
const check = (what: string, tier: number, g: string): void => {
  const p = path(g), rd = Math.max(0, ...[...p.blds].map(b => depth(b)));
  const f = [p.tier > tier ? `made at T${p.tier}` : '', p.blds.size > tier + 1 ? `${p.blds.size} buildings` : '', p.skill > 2 * tier ? `skill ${p.skill}` : ''].filter(Boolean).join(', ');
  rows.push({ what, tier, g, p, rd, flag: f });
};
for (const b of LEDGER.buildings) for (const u of b.upgrades) if (u.kind === 'toggle') for (const g of u.consumes) check(`${b.name}: ${u.name} (toggle)`, u.tier, g);
for (const need of [...NEEDS, ...DREADS]) for (const i of needItems(need)) for (const g of i.goods.slice(0, 1)) if (i.tier > 1) check(`${need}: ${i.label} (item)`, i.tier, g);
P.base.costMaterials.forEach((ms, k) => ms.forEach(g => check(`a tier-${k + 1} build or step (material)`, k + 1, g)));
const only = process.argv.includes('--all') ? rows : rows.filter(r => r.flag);
for (const r of only) console.log(`${r.flag ? '! ' : '  '}${r.what} T${r.tier}: ${r.g} · made at T${r.p.tier} · ${r.p.blds.size} buildings (${[...r.p.blds].join(', ')}) · skill gate ${r.p.skill} · research depth ${r.rd}${r.flag ? ` · ${r.flag}` : ''}`);
