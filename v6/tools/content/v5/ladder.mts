// The Prestige ladder as v5 pays it: every rung with its finished reward, the tiers' first rungs, the boxes between.
//   V5=$copy $copy/node_modules/.bin/tsx ladder.mts > ladder.json
const V5 = process.env.V5!, { P } = await import(`${V5}/src/engine/params.ts`), L = await import(`${V5}/src/engine/base/ladder.ts`);
const rungs = P.prestige.ladder.rungs.map((_: unknown, k: number) => {
  const r = L.rung(k);
  return { at: r.at, manpower: L.rungManpower(k), kind: r.kind, star: r.star, worth: r.worth, item: r.item, extra: r.extra };
});
console.log(JSON.stringify({ rungs, boxes: L.boxRungs().map((b: { at: number; star: number; worth: number }) => ({ at: b.at, star: b.star, worth: b.worth })), standings: P.prestige.standings, gate: P.prestige.gate, manpower: P.prestige.manpower, grace: P.prestige.grace, buildingPerW: P.prestige.buildingPerW, bonusEff: P.prestige.bonusEff, difficulty: P.difficulty.manpower }));
