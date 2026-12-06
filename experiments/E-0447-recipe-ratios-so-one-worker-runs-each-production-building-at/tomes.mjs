#!/usr/bin/env node
// D-1103 point 1128 (the goods shuffle, for the designer's review before any code): workers each production building needs at Lv 11 /
// 16 / 21, the live book (round 2: N units a recipe, no bonus), every toggle on: `out` the buildings outside the rows too, `cap` the captive ones
// as well. Run once per checkout: BAL_V5=<a v5 folder> node tomes.mjs  -> one JSON line.
import { book, workers, ANCHORS } from './model.mjs';
import { N } from './round2.mjs';
const B = book(() => N, 0); // the live book (round 2, applied): every recipe makes N units, no chain bonus
const pick = opts => Object.fromEntries(ANCHORS.map(L => { const w = workers(B, L, opts);
  return [L, { ...Object.fromEntries(w.rows.map(r => [r.building, +r.workers.toFixed(3)])), total: +w.total.toFixed(3) }]; }));
console.log(JSON.stringify({ out: pick({ outside: true }), cap: pick({ outside: true, captives: true }) }));
