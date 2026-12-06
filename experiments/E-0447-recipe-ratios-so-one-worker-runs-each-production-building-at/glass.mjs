#!/usr/bin/env node
// D-1103 point 1128, the designer's open question on glassware ("i want to see if glassware should be moved instead, it feels weird
// there"): workers at Lv 21 (every toggle on, outside buildings too) with glassware made at each candidate instead of the Laboratory.
// BAL_V5=<a v5 folder> node glass.mjs -> one JSON line { to: { lab, to, toBefore } }.
import { C, book, workers, moved } from './model.mjs';
import { N } from './round2.mjs';
if (process.env.LATHES) { const n = C.buildings.find(b => b.name === 'Workshop').nodes.find(n => n.kind === 'toggle' && n.tier === 4); n.consumes = ['lightning essence']; } // lathes.mjs's change
const B = book(() => N, 0), by = (w, b) => w.rows.find(x => x.building === b).workers, w0 = workers(B, 21, { outside: true });
const out = {};
for (const to of ['Workshop', 'Smithy', 'Alchemy Lab']) { const w = workers(moved(B, { glassware: to }), 21, { outside: true });
  out[to] = { lab: by(w, 'Laboratory'), to: by(w, to), toBefore: by(w0, to) }; }
console.log(JSON.stringify(out));
