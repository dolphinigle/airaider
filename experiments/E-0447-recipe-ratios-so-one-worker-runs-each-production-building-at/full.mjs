#!/usr/bin/env node
// D-1103 points 1128-1132, the whole goods shuffle under review: tomes.mjs's numbers on the proposal's checkout, with the Workshop's T4
// toggle drawing lightning essence (Lightning Lathes), glassware made at the Workshop and bombs at the Alchemy Lab (the magic building's
// new T1-T2 goods and T2 toggle have no buyer in the mercenary scenario, so they move no work). BAL_V5=<the proposal's v5> node full.mjs
import { C, book, workers, moved, ANCHORS } from './model.mjs';
import { N } from './round2.mjs';
const node = C.buildings.find(b => b.name === 'Workshop').nodes.find(n => n.kind === 'toggle' && n.tier === 4);
node.consumes = ['lightning essence'];
const B = moved(book(() => N, 0), { glassware: 'Workshop', bombs: 'Alchemy Lab' });
const pick = opts => Object.fromEntries(ANCHORS.map(L => { const w = workers(B, L, opts);
  return [L, { ...Object.fromEntries(w.rows.map(r => [r.building, +r.workers.toFixed(3)])), total: +w.total.toFixed(3) }]; }));
console.log(JSON.stringify({ out: pick({ outside: true }), cap: pick({ outside: true, captives: true }) }));
