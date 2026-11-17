// Read-only budget audit (D-0791). Run from /home/irvan/airaider-rebal/v5: npx tsx <this file>
import { P } from '/home/irvan/airaider-rebal/v5/src/engine/params';
import { LEDGER, GOODS, BUILDINGS, NEEDS, DREADS, NEED_BUILDING, BASIC_NEEDS } from '/home/irvan/airaider-rebal/v5/src/engine/data';
import { goodValue, unitWork, itemDrawShare, needItems, treeOf, NEED_OF, isPrestigeBuilding, isProduction } from '/home/irvan/airaider-rebal/v5/src/engine/base/tree';

const Q = P.morale.basketQ, f2 = (x: number) => x.toFixed(2), f3 = (x: number) => x.toFixed(3);
const isDur = (g: string) => P.base.durableGoods.includes(g);
const frame = (g: string) => P.base.goodValueWp[(GOODS[g]?.tier ?? 1) - 1]!;

// cheapest real making cost: own work (unitWork, the tile's divisor whatever recipe it runs) + the cheapest recipe at any source
const minMemo = new Map<string, number>();
function minCost(g: string, seen = new Set<string>()): number {
  if (minMemo.has(g)) return minMemo.get(g)!;
  if (seen.has(g)) return Infinity;
  seen.add(g);
  let best = Infinity;
  for (const src of GOODS[g]?.sources ?? []) {
    const alts = src.recipes.length ? src.recipes : [[]];
    for (const r of alts) best = Math.min(best, r.reduce((a, x) => a + minCost(x, new Set(seen)), 0));
  }
  const v = (best === Infinity ? 0 : best) + unitWork(g);
  minMemo.set(g, v);
  return v;
}

console.log('=== params ===');
console.log({ basketQ: Q, itemWp: P.morale.itemWp, itemPoints: P.morale.itemPoints, dreadFactor: P.morale.dreadFactor, durableRate: P.base.durableRate, durableGoods: P.base.durableGoods, goodValueWp: P.base.goodValueWp, toggleMod: P.base.toggleMod, toggleInputShare: P.base.toggleInputShare, needStanding: P.base.needStanding, buildingPerW: P.prestige.buildingPerW, servicePerWp: P.morale.servicePerWp });

// ---------------------------------------------------------------- 1, 3: need and dread items
console.log('\n=== 1/3. need and dread items (draw = basket share x itemDrawShare; "alone" = the only goods item on; "full" = every goods item of the need on) ===');
const head = ['need', 'building', 'item', 'T', 'good', 'gT', 'value', 'frame', 'minCost', 'dur', 'units alone', 'units full', 'WP alone', 'budget', 'pts', 'pts/WP alone', 'x tier median', 'flags'];
console.log(head.join('\t'));
type Row = { need: string; tier: number; good: string; ptsPerWp: number; dur: boolean };
const rows: Row[] = [];
const out: string[][] = [];
for (const need of [...NEEDS, ...DREADS]) {
  const dread = (DREADS as readonly string[]).includes(need), fct = dread ? P.morale.dreadFactor : 1;
  const items = needItems(need), nFull = items.filter(i => i.goods.length).length;
  for (const it of items) {
    // node check: tier>1 items must map to a card upgrade, else they come free with Build
    const nodeFlag = it.tier > 1 && !it.node ? 'NO NODE (free with Build)' : '';
    if (!it.goods.length) { out.push([need, NEED_BUILDING[need as keyof typeof NEED_BUILDING]!, it.label, String(it.tier), '(none)', '', '', '', '', '', '0', '0', '0', '0', String(P.morale.itemPoints[it.tier - 1]! * fct), 'inf', '', ['no goods: free points', nodeFlag].filter(Boolean).join('; ')]); continue; }
    for (const g of it.goods) {
      const v = goodValue(g), sh = itemDrawShare(g, it.tier), ua = Q * fct * sh, uf = ua / nFull, wp = ua * v;
      const budget = Q * fct * P.morale.itemWp[it.tier - 1]! * (isDur(g) ? P.base.durableRate : 1);
      const pts = P.morale.itemPoints[it.tier - 1]! * fct;
      const flags: string[] = [];
      if (Math.abs(wp - budget) > 1e-9) flags.push(`OFF BUDGET (${f3(wp)} vs ${f3(budget)})`);
      if (nodeFlag) flags.push(nodeFlag);
      const gt = GOODS[g]?.tier ?? 0;
      if (gt > it.tier) flags.push(`good tier ${gt} > item tier`);
      if (gt < it.tier - 1) flags.push(`good tier ${gt} << item tier`);
      if (v / frame(g) > 1.5) flags.push(`value ${f2(v / frame(g))}x frame`);
      const mc = minCost(g);
      if (mc < v - 1e-9) flags.push(`cheaper recipe: ${f2(mc)} vs value ${f2(v)}`);
      if (!GOODS[g]) flags.push('UNKNOWN GOOD');
      rows.push({ need, tier: it.tier, good: g, ptsPerWp: pts / wp, dur: isDur(g) });
      out.push([need, NEED_BUILDING[need as keyof typeof NEED_BUILDING]!, it.label, String(it.tier), g, String(gt), f2(v), f2(frame(g)), f2(mc), isDur(g) ? 'D' : '', f3(ua), f3(uf), f3(wp), f3(budget), String(pts), f2(pts / wp), '', flags.join('; ')]);
    }
  }
}
// tier medians of pts/WP over consumables (mercs and thralls are the same by construction; compute per tier)
const med = (xs: number[]) => { const a = [...xs].sort((x, y) => x - y); return a.length ? (a[Math.floor((a.length - 1) / 2)]! + a[Math.ceil((a.length - 1) / 2)]!) / 2 : NaN; };
const tierMed: Record<number, number> = {};
for (const t of [1, 2, 3, 4]) tierMed[t] = med(rows.filter(r => r.tier === t).map(r => r.ptsPerWp));
for (const r of out) { if (r[4] === '(none)') continue; const t = Number(r[3]); r[16] = f2(Number(r[15]) / tierMed[t]!); }
for (const r of out) console.log(r.join('\t'));
console.log('\ntier median pts/WP (alone, all goods items incl. durables):', tierMed);
for (const t of [1, 2, 3, 4]) {
  const cons = rows.filter(r => r.tier === t && !r.dur).map(r => r.ptsPerWp), dur = rows.filter(r => r.tier === t && r.dur).map(r => r.ptsPerWp);
  console.log(`T${t}: consumables pts/WP min ${f2(Math.min(...cons))} max ${f2(Math.max(...cons))}; durables ${dur.length ? `${f2(Math.min(...dur))}-${f2(Math.max(...dur))}` : 'none'}`);
}

// re-derive itemWp: mean goodValue of the consumed item goods per tier (mercs' needs; and with dreads), as D-0791 says it was set
console.log('\n=== 5. itemWp vs tier means of item goods values (consumed only) ===');
for (const scope of ['needs', 'needs+dreads']) {
  const ns = scope === 'needs' ? [...NEEDS] : [...NEEDS, ...DREADS];
  const means = [1, 2, 3, 4].map(t => { const vs = ns.flatMap(n => needItems(n).filter(i => i.tier === t).flatMap(i => i.goods.filter(g => !isDur(g)).map(goodValue))); return vs.length ? vs.reduce((a, x) => a + x, 0) / vs.length : NaN; });
  console.log(scope, means.map(f2).join(' / '));
}
const ppw = [1, 2, 3, 4].map(t => P.morale.itemPoints[t - 1]! / (Q * P.morale.itemWp[t - 1]!));
console.log('points per WP alone by tier (consumable):', ppw.map(f2).join(' / '), '| ratio to T1:', ppw.map(x => f2(x / ppw[0]!)).join(' / '));
console.log('cost ratio itemWp / T1:', P.morale.itemWp.map(x => f2(x / P.morale.itemWp[0]!)).join(' / '), '| points ratio:', P.morale.itemPoints.map(x => f2(x / P.morale.itemPoints[0]!)).join(' / '));
// full-basket view: a merc with every goods item of a need up to tier T on: WP a week and points
console.log('\nfull basket per merc-week (every goods item to tier T on; points from goods items only):');
for (const need of [...NEEDS, ...DREADS]) {
  const fct = (DREADS as readonly string[]).includes(need) ? P.morale.dreadFactor : 1;
  const line: string[] = [];
  for (const T of [1, 2, 3, 4]) {
    const its = needItems(need).filter(i => i.tier <= T && i.goods.length);
    if (!its.length) { line.push(`T${T} -`); continue; }
    const wp = its.reduce((a, i) => a + (Q * fct / its.length) * itemDrawShare(i.goods[0]!, i.tier) * goodValue(i.goods[0]!), 0);
    const pts = its.reduce((a, i) => a + P.morale.itemPoints[i.tier - 1]! * fct, 0);
    line.push(`T${T} ${its.length} items ${f3(wp)} WP ${pts} pts (${f2(pts / wp)}/WP)`);
  }
  console.log(`  ${need}: ${line.join(' | ')}`);
}

// within-need duplicate goods (wantedAccess's items.find picks the first)
console.log('\nwithin-need duplicate goods:');
for (const need of [...NEEDS, ...DREADS]) { const c: Record<string, number[]> = {}; for (const i of needItems(need)) for (const g of i.goods) (c[g] ??= []).push(i.tier); for (const [g, ts] of Object.entries(c)) if (ts.length > 1) console.log(`  ${need}: ${g} at tiers ${ts}`); }
console.log('multi-good items:', [...NEEDS, ...DREADS].flatMap(n => needItems(n).filter(i => i.goods.length > 1).map(i => `${n}/${i.label}: ${i.goods}`)));
// need-building toggles that are NOT items (would run as output toggles)
console.log('need/dread-building toggles without an item:', Object.keys(NEED_OF).flatMap(b => treeOf(b).filter(n => n.kind === 'toggle' && !n.item).map(n => `${b}/${n.label}`)));
console.log('ration goods (tier-1, basic needs):', BASIC_NEEDS.map(n => { const i = needItems(n).filter(x => x.tier === 1 && x.goods.length); return `${n}: ${i.map(x => `${x.goods[0]} value ${goodValue(x.goods[0]!)} draw ${f3(Q * itemDrawShare(x.goods[0]!, 1))}`).join(', ')} (${i.length} tier-1 goods items)`; }));

// ---------------------------------------------------------------- 2: building output toggles
console.log('\n=== 2. output toggles (production, Prestige, other). units/wk = 0.5 x raw x 0.25 x eff / value; cost WP = units x value; gain = base x 0.25 x eff ===');
const W = 1 + P.base.wpPerLevel * 3; // a skill-4 worker, W = 2.05
console.log(`a worker at skill 4: W = ${f2(W)}; eff (Prestige-short) 1, node eff 1, tiles not capping`);
console.log(['building', 'cat', 'toggle', 'T', 'good', 'gT', 'value', 'minCost', 'dur', 'units/wk @1/2/4', 'cost WP @1/2/4', 'gain WP @1/2/4', 'gain/cost', 'gain in kind @2', 'flags'].join('\t'));
for (const b of LEDGER.buildings) {
  const tree = treeOf(b.name);
  for (const n of tree.filter(x => x.kind === 'toggle' && !x.item)) {
    for (const g of n.consumes ?? []) {
      const v = goodValue(g), mc = minCost(g);
      const at = (k: number) => { const raw = k * W, extra = raw * P.base.toggleMod; const units = (P.base.toggleInputShare * extra) / v; const standing = NEED_OF[b.name] ? P.base.needStanding : 0; const base = raw + standing; return { units, cost: units * v, gain: base * P.base.toggleMod }; };
      const a = [1, 2, 4].map(at);
      const kind = isPrestigeBuilding(b.name) ? `+${(a[1]!.gain * P.prestige.buildingPerW).toFixed(1)} Prestige held` : isProduction(b.name) ? `+${f2(a[1]!.gain)} WP of goods` : `+${f2(a[1]!.gain)} output WP (${b.name})`;
      const flags: string[] = [];
      if ((GOODS[g]?.tier ?? 0) > n.tier) flags.push(`good tier ${GOODS[g]!.tier} > toggle tier`);
      if (v / frame(g) > 1.5) flags.push(`value ${f2(v / frame(g))}x frame`);
      if (mc < v - 1e-9) flags.push(`cheaper recipe ${f2(mc)}`);
      if (isDur(g)) flags.push('durable: toggle pays full value (items pay 1/4)');
      console.log([b.name, b.category, n.label, n.tier, g, GOODS[g]?.tier, f2(v), f2(mc), isDur(g) ? 'D' : '', a.map(x => f3(x.units)).join('/'), a.map(x => f3(x.cost)).join('/'), a.map(x => f3(x.gain)).join('/'), f2(a[1]!.gain / a[1]!.cost), kind, flags.join('; ')].join('\t'));
    }
  }
}

// ---------------------------------------------------------------- 4: frame-valued readers vs goodValue (materials, bench wpOf)
console.log('\n=== 4. goods whose goodValue != tier frame (policy goodValueOf / bench wpOf use the frame) ===');
const mats = [...new Set(P.base.costMaterials.flat())];
console.log('cost materials:', mats.map(g => `${g} value ${f2(goodValue(g))} frame ${f2(frame(g))}`).join(', '));
const diff = LEDGER.goods.filter(g => Math.abs(goodValue(g.name) - frame(g.name)) > 1e-9).map(g => `${g.name} ${f2(goodValue(g.name))}/${f2(frame(g.name))}`);
console.log(`${diff.length} of ${LEDGER.goods.length} goods differ:`, diff.join(', '));
console.log('goods with a cheaper alternative recipe than goodValue:', LEDGER.goods.filter(g => minCost(g.name) < goodValue(g.name) - 1e-9).map(g => `${g.name} ${f2(minCost(g.name))}<${f2(goodValue(g.name))}`).join(', ') || 'none');
