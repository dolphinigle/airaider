#!/usr/bin/env node
// D-1103 point 1269's spot check (the designer: "can you spot check by, e.g., trying a few mixec ompany settings and checking everything is
// fine (fine here means sufficeint workers for everything and no egregiously bad balancing)"): a company with f of its non-squad manpower in
// masters with 4 thralls each, the rest merc workers, at z = 0.7 and the staff's service split by weight. A mixed company has all ten
// Prestige buildings (any nine staffed: the staff spread over the ten); f = 0 leaves out the Colosseum, f = 1 the Guild Hall.
import { book, workers, C, PRESTIGE, D, PROD } from './model.mjs';
import { N } from './round2.mjs';
import { REWORK, DREAD_SWAPS, setDreads } from './rework.mjs';
const B = book(() => N, 0), Z = D.thralls.z, th = D.thralls; // Z: the paper's derived share
const keep = JSON.parse(JSON.stringify(C.buildings));
function setup(skip) {
  C.buildings.length = 0; C.buildings.push(...JSON.parse(JSON.stringify(keep)).filter(b => b.name !== skip));
  for (const [bn, list] of Object.entries(REWORK)) { let b = C.buildings.find(x => x.name === bn); if (!b) { b = { name: bn, prestige: true, nodes: [] }; C.buildings.push(b); }
    b.nodes = b.nodes.filter(n => n.kind !== 'toggle').concat(list.map(([label, tier, g]) => ({ id: `toggle:${label}`, label, kind: 'toggle', tier, max: 1, consumes: [g] }))); }
  PRESTIGE.length = 0; PRESTIGE.push(...C.buildings.filter(b => b.prestige).map(b => b.name));
  setDreads(DREAD_SWAPS);
}
const out = [];
for (const L of [11, 16, 21]) for (const f of [0, 0.25, 0.5, 0.75, 1]) {
  setup(f === 0 ? 'Colosseum' : f === 1 ? 'Guild Hall' : null);
  const r = D.rows[L - 1], w = workers(B, L, { thrallShare: f, z: f > 0 ? Z : undefined });
  const need = w.total - r.squad, spare = w.producersHave - need;
  const top = w.rows.slice().sort((a, b) => b.workers - a.workers).slice(0, 3).map(x => `${x.building} ${x.workers.toFixed(2)}`).join(', ');
  // the company's leftover against a merc company's, a manpower point, as a share of the row's production: spare producers x p
  const lead = (spare * r.p) / r.production;
  out.push({ L, f, mercs: +w.mercs.toFixed(1), masters: +w.masters.toFixed(1), thralls: +w.thralls.toFixed(1), need: +need.toFixed(2), have: +w.producersHave.toFixed(2), spare: +spare.toFixed(2), lead: +(lead * 100).toFixed(1),
    mercGoods: +w.mercGoods.toFixed(2), dread: +w.dread.toFixed(2), top, prestige: PRESTIGE.length });
}
if (process.argv.includes('--json')) { console.log(JSON.stringify(out)); process.exit(0); }
for (const o of out) console.log(`Lv ${o.L} f ${String(o.f).padEnd(4)} | mercs ${String(o.mercs).padStart(4)} (masters ${String(o.masters).padStart(4)}) thralls ${String(o.thralls).padStart(4)} | producers need ${o.need.toFixed(2).padStart(5)} have ${o.have.toFixed(2).padStart(5)} spare ${o.spare.toFixed(2).padStart(5)} (${o.lead >= 0 ? '+' : ''}${o.lead}% of production) | a merc's goods ${o.mercGoods}, a thrall's dread ${o.dread} | busiest: ${o.top}`);
