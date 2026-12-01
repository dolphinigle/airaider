// Writes a game for test/gui/unit-art.mjs (D-1215, D-1216): `npx tsx test/gui/unit-art-save.ts <path>` a new game, seed 4, and the name
// of its first merc with a dealt height (the one the check edits and redraws), saved on that merc's card. AI off.
import { writeFileSync } from 'node:fs';
import { artTable, newGame, step } from '../../src/engine';

const g = newGame({ seed: 4 }), m = g.roster.mercs.find(x => x.heightCm != null && !x.thrall)!;
const s = step(g, { t: 'open', screen: 'merc', id: m.id }).state;
const t = artTable(m.traits.find(x => x.kind === 'race')!.name, m.traits.find(x => x.kind === 'gender')!.name)!;
writeFileSync(process.argv[2]!, JSON.stringify({ save: s, merc: { id: m.id, name: m.name, heightCm: m.heightCm, minCm: t.minCm, maxCm: t.maxCm } }));
console.log(`week ${s.week}: ${m.name} (${m.id}), ${m.heightCm} cm (${t.minCm} to ${t.maxCm})`);
