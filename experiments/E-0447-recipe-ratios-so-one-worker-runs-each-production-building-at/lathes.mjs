#!/usr/bin/env node
// D-1103 point 1131 (the designer: "moving workshop to lightning is a good idea, its basically electricity"): tomes.mjs's numbers with
// the Workshop's T4 toggle drawing lightning essence instead of steel tools (and tea, which no one draws, gone: no work moves).
// BAL_V5=<the proposal's v5> node lathes.mjs -> one JSON line, tomes.mjs's shape.
import { C, book, workers, ANCHORS } from './model.mjs';
import { N } from './round2.mjs';
const node = C.buildings.find(b => b.name === 'Workshop').nodes.find(n => n.kind === 'toggle' && n.tier === 4);
if (node.consumes[0] !== 'steel tools') throw new Error(`the Workshop's T4 toggle draws ${node.consumes[0]}`);
node.consumes = ['lightning essence']; node.label = 'Lightning Lathes';
const B = book(() => N, 0);
const pick = opts => Object.fromEntries(ANCHORS.map(L => { const w = workers(B, L, opts);
  return [L, { ...Object.fromEntries(w.rows.map(r => [r.building, +r.workers.toFixed(3)])), total: +w.total.toFixed(3) }]; }));
console.log(JSON.stringify({ out: pick({ outside: true }), cap: pick({ outside: true, captives: true }) }));
