// The designer's approved content changes that the engine does not carry yet (paper first: the designer, 2026-12-10, "we will do both
// eventually but for now definitely (1)"). Laid over the engine's content the paper reads, so the core table and the sizes show them;
// each entry leaves this file when the engine has it (balance.md section 6 lists them as waiting on the engine).
//
// D-1103 point 1349: two T1 items a need, (2/2/3/3) items a tier (was 1/3/3/3), so the T1 rows draw the table's Morale (the 5 -> 17 goods
// cliff at Lv 6 -> 7 gone). The designer: "maybe change to (2/2/3/3)?"; "cut bath oil instead. moving hats to T1 is a good idea ... pls
// replace splints with candle, then add planks instead for T1 quarters"; "fruit is open from the start, mess ahll just make it give
// morale. this is for starting pressure"; "soup is fine to have no use in this scenario". The other T1 seconds open by a T1 purchase at
// their need building.
const NEEDS = {
  Food: [[1, 'Vegetables', ['vegetables']], [1, 'Fruit', ['fruit']], [2, 'Meal', ['meal']], [2, 'Meat', ['meat']]],
  Drink: [[1, 'Water', ['water']], [1, 'Milk', ['milk']], [2, 'Juice', ['juice']], [2, 'Grog', ['grog']]],
  Hygiene: [[1, 'Hot bath', ['wood']], [1, 'Salt scrub', ['salt']], [2, 'Very hot bath', ['coal']], [2, 'Lye wash', ['lye']]],
  Clothing: [[1, 'Linen', ['linen']], [1, 'Hats', ['hats']], [2, 'Basic clothes', ['basic clothes']], [2, 'Boots', ['boots']]],
  Medicine: [[1, 'Herbs', ['herbs']], [1, 'Bandages', ['bandages']], [2, 'Salve', ['salve']], [2, 'Candles', ['candles']]],
  Entertainment: [[1, 'Smokeleaf', ['smokeleaf']], [1, 'Games', ['games']], [2, 'Art', ['art']], [2, 'Pipeweed', ['pipeweed']]],
  Quarters: [[1, 'Hides', ['hides']], [1, 'Plank bunks', ['planks']], [2, 'Furniture', ['furniture']]],
};
const GOOD_TIER = { hats: 1, honey: 1, charms: 2 }; // hats from grain at T1 (its wool recipe stays T2); honey the Shrine's T1, charms T2 (point 1352)
// the Farm's T3 toggle drew hats, a T1 good now: the designer, "rat poison sounds good", then "pesticides instead or something to that
// effect" (point 1350): Pesticides, drawing poison
// point 1352, the designer: "moving honey to Shrine is a good idea but you have to swap shrine honey toggle, since the rule says no building
// can supply its own toggle. we can then move charms to T2 (its not used as a T1 anywhere)": honey is the Shrine's T1 good (bees), charms
// T2, and the Shrine's T2 toggle draws parchment (Prayer Scrolls, Claude's pick)
const TOGGLES = { Farm: { 'Straw Hats': { label: 'Pesticides', consumes: ['poison'] } }, Shrine: { 'Honey Offerings': { label: 'Prayer Scrolls', consumes: ['parchment'] } } };
const MOVES = { honey: 'Shrine' };
// point 1353, the thrall Apothecary at 2.21 workers at Lv 21 (the designer's target 2.0): "what i mean is change one of thralls needs from a
// apothecary item to something esle"; "rugs for sleeping is good idea replacing bandages"; "because two wellbing T4 are apotehcary items
// which should be changed"; "frost essence is good, use that"
const DREADS = { Wellbeing: { Bandages: { label: 'Sleeping rugs', goods: ['rugs'] }, 'Balm for the lash': { label: 'Cooling compresses', goods: ['frost essence'] } } };

export const PROPOSED = { needs: NEEDS, goodTier: GOOD_TIER, toggles: TOGGLES, moves: MOVES, dreads: DREADS };

/** the content with the proposed changes laid over (T1 and T2 of each merc need replaced; T3-T4 as the engine has them) */
export function applyProposed(C) {
  const needs = {};
  for (const [n, items] of Object.entries(C.needs)) {
    const low = NEEDS[n]; if (!low) { needs[n] = items; continue; }
    needs[n] = [...low.map(([tier, label, goods]) => ({ tier, label, goods })), ...items.filter(i => i.tier >= 3)];
  }
  const goods = C.goods.map(g => { let x = GOOD_TIER[g.name] ? { ...g, tier: GOOD_TIER[g.name] } : g;
    if (MOVES[g.name]) x = { ...x, sources: x.sources.map((s, i) => (i ? s : { ...s, building: MOVES[g.name] })) };
    return x; });
  const buildings = C.buildings.map(b => (TOGGLES[b.name] ? { ...b, nodes: b.nodes.map(n => { const t = TOGGLES[b.name][n.label]; return t ? { ...n, id: `toggle:${t.label}`, ...t } : n; }) } : b));
  const dreads = Object.fromEntries(Object.entries(C.dreads).map(([n, items]) => [n, items.map(i => (DREADS[n]?.[i.label] ? { ...i, ...DREADS[n][i.label] } : i))]));
  return { ...C, needs, goods, buildings, dreads, proposed: true };
}
