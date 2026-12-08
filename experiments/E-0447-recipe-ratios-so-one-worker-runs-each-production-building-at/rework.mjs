#!/usr/bin/env node
// D-1103 point 1268 (the Prestige rework, for the designer's review on the Production Chains page): workers each production building
// needs at Lv 11 / 16 / 21 for a merc company (no Colosseum, the designer: "for merc company, assume colosseum is never built") and a
// thrall company (no Guild Hall: "for thrall comapny, assume great hall is never built"), today against the rework (the Museum's new
// toggles, the Armory and the Port). Core demand only (the row's Morale or dread goods, the Prestige toggles, the producers' own toggles,
// a thrall company's masters' toggles); the quest buildings' toggles are outside the row (shown apart). The live book (round 2: N units a
// recipe, no bonus). Run: BAL_V5=<a v5 folder> node rework.mjs -> one JSON line.
import { book, workers, C, PRESTIGE, D } from './model.mjs';
import { N } from './round2.mjs';
const B = book(() => N, 0);
// D-1103 point 1269: a thrall's upkeep share derived from parity (the lowest parity at Lv 11 / 16 / 21, 0.752, rounded down to the tenth),
// the Morale staff's service split by weight; "today" is the paper's ¾ with the merc company's slice
const Z = D.thralls.z; // the paper's derived share (D-1103 point 1269; 0.7 at the acceptance)
export const REWORK = {
  Museum: [['Sketches', 2, 'art'], ['Runestone Hall', 3, 'runestones'], ['Portrait Gallery', 4, 'fine art']],
  Armory: [['Oiling', 2, 'oil'], ['Weapon Racks', 3, 'armaments'], ['Armour Fittings', 4, 'armour']],
  Port: [['Sailor Charms', 2, 'charms'], ['Salted Cargo', 3, 'preserved food'], ['Tea Clippers', 4, 'tea']],
};
// D-1103 point 1270 (the designer: "basic clothes -> candles good. leather -> parchment good.", then "actually can you use ink instead of parchment? eg branding"): two thrall dread items move off the Tailor
export const DREAD_SWAPS = [['Leather straps', 'ink'], ['Basic clothes', 'candles']];
const keepD = JSON.parse(JSON.stringify(C.dreads));
export function setDreads(swaps) { const dr = JSON.parse(JSON.stringify(keepD));
  for (const [label, good] of swaps) for (const items of Object.values(dr)) for (const i of items) if (i.label === label) i.goods = [good];
  for (const k of Object.keys(C.dreads)) delete C.dreads[k]; Object.assign(C.dreads, dr); }
const keep = JSON.parse(JSON.stringify(C.buildings)), base = PRESTIGE.slice();
function at(skip, set, company, outside = false, z) {
  C.buildings.length = 0; C.buildings.push(...JSON.parse(JSON.stringify(keep)).filter(b => b.name !== skip));
  for (const [bn, list] of Object.entries(set)) { let b = C.buildings.find(x => x.name === bn); if (!b) { b = { name: bn, prestige: true, nodes: [] }; C.buildings.push(b); }
    b.nodes = b.nodes.filter(n => n.kind !== 'toggle').concat(list.map(([label, tier, g]) => ({ id: `toggle:${label}`, label, kind: 'toggle', tier, max: 1, consumes: [g] }))); }
  PRESTIGE.length = 0; PRESTIGE.push(...C.buildings.filter(b => b.prestige).map(b => b.name));
  setDreads(skip ? DREAD_SWAPS : []); // the rework's thrall items; today's as the game has them
  const out = {};
  for (const L of [11, 16, 21]) { const w = workers(B, L, { company, outside, captives: outside && company === 'thrall', z });
    out[L] = { ...Object.fromEntries(w.rows.map(r => [r.building, +r.workers.toFixed(3)])), total: +w.total.toFixed(3), squad: w.squad, have: +w.producersHave.toFixed(2),
      mercs: +w.mercs.toFixed(2), masters: +w.masters.toFixed(2), thralls: +w.thralls.toFixed(2), prestigeBuildings: PRESTIGE.length }; }
  C.buildings.length = 0; C.buildings.push(...JSON.parse(JSON.stringify(keep))); PRESTIGE.length = 0; PRESTIGE.push(...base);
  return out;
}
const res = {
  merc: { today: at(null, {}, 'merc'), rework: at('Colosseum', REWORK, 'merc'), reworkOut: at('Colosseum', REWORK, 'merc', true) },
  thrall: { today: at(null, {}, 'thrall'), rework: at('Guild Hall', REWORK, 'thrall', false, Z), reworkOut: at('Guild Hall', REWORK, 'thrall', true, Z) },
};
if (process.argv[1]?.endsWith('rework.mjs')) console.log(JSON.stringify(res)); // only when run, not when imported (mix.mjs)
