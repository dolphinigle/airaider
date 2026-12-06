#!/usr/bin/env node
// D-1103 points 1128-1133, the goods shuffle with the magic building (for the page, not code): full.mjs's moves (Lightning Lathes, glassware
// at the Workshop, bombs at the Alchemy Lab) plus mana (T1, gathered at the magic building),
// runestones (T2: stone + mana; jewelry = gems + runestones), potion, magic scrolls and the five essences drawing mana, and the building's
// T2 toggle Scribed Sigils (ink); the Atelier's T3 toggle Glowing Paints draws mana. The building is renamed the Mage Tower (point 1133). BAL_V5=<the proposal's v5> node magic.mjs [--no-magic]
import { C, G, book, workers, moved, ANCHORS } from './model.mjs';
import { N } from './round2.mjs';
const LAB = 'Laboratory', bld = n => C.buildings.find(b => b.name === n), good = n => C.goods.find(g => g.name === n);
bld('Workshop').nodes.find(n => n.kind === 'toggle' && n.tier === 4).consumes = ['lightning essence'];
if (!process.argv.includes('--no-magic')) {
  const mana = { name: 'mana', tier: 1, raw: true, sources: [{ building: LAB, gathered: true, recipes: [] }] };
  C.goods.push(mana); G.mana = mana;
  const runes = { name: 'runestones', tier: 2, raw: false, sources: [{ building: LAB, gathered: false, recipes: [['stone', 'mana']] }] };
  C.goods.push(runes); G.runestones = runes;
  const rec = { jewelry: ['gems', 'runestones'], potion: ['herbs', 'mana', 'glassware'], 'magic scrolls': ['parchment', 'ink', 'mana'], 'frost essence': ['gems', 'runestones', 'mana'], 'lightning essence': ['machinery', 'glassware', 'mana'],
    'fire essence': ['bombs', 'moonshine', 'mana'], 'dark essence': ['poison', 'opium', 'mana'], 'spirit essence': ['holy water', 'incense', 'mana'] };
  for (const [g, r] of Object.entries(rec)) { const x = good(g); if (x.sources[0].recipes.length !== 1) throw new Error(g); x.sources[0].recipes = [r]; }
  const lab = bld(LAB);
  lab.nodes.push({ kind: 'toggle', label: 'Scribed Sigils', tier: 2, consumes: ['ink'] });
  bld('Atelier').nodes.find(n => n.kind === 'toggle' && n.tier === 3).consumes = [process.argv.includes('--dye') ? 'dye' : 'mana']; // Glowing Paints (mana), or with --dye Pigments (dye) again (point 1134)
}
const B = moved(book(() => N, 0), { glassware: 'Workshop', bombs: 'Alchemy Lab', ...(process.argv.includes('--pottery') ? { pottery: 'Atelier' } : {}), ...(process.argv.includes('--dye') ? { dye: 'Alchemy Lab' } : {}) }); // --pottery: the designer's question (point 1134)
const pick = opts => Object.fromEntries(ANCHORS.map(L => { const w = workers(B, L, opts);
  return [L, { ...Object.fromEntries(w.rows.map(r => [r.building, +r.workers.toFixed(3)])), total: +w.total.toFixed(3) }]; }));
console.log(JSON.stringify({ out: pick({ outside: true }), cap: pick({ outside: true, captives: true }) }));
