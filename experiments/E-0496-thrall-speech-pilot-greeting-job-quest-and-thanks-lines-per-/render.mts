// E-0496: render the thrall-speech writer prompt verbatim (system + two users), from tools/pools/specs.mts. Run from v5: npx tsx ../experiments/E-0496-*/render.mts
import { POOLS } from '../../tools/pools/specs.mts';
const p = POOLS.find(x => x.name === 'thrall-speech')!, ks = p.keys(), ask = Math.ceil(p.size * (p.over ?? 1.15));
console.log(`# system (${p.system.split(/\s+/).length} words)\n\n${p.system}\n`);
for (const k of ks) console.log(`# user: ${k.key}\n\n${p.user(k, ask)}\n`);
