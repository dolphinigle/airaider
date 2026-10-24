// prints sample kits (the material roll) and how often each mod is drawn, for a-combat.md
import { squad } from './sim/mercs.mjs';
import { mercUnit } from './sim/engine.mjs';
import { P } from './sim/params.mjs';
import { rng } from './sim/enemies.mjs';
import { rollMods, MODS, profile } from './gear.mjs';
const L = +(process.argv[2] || 6), N = +(process.argv[3] || 300), cnt = new Map(), fitCnt = new Map(); let mercs = 0;
for (let s = 1; s <= N; s++) squad(s, L, 'designed').forEach((d, i) => {
  const u = mercUnit(d, P), r = rollMods(u, rng(s * 7777 + i * 131 + L)), p = profile(u); mercs++;
  for (const m of MODS) if (m.fit(p)) fitCnt.set(m, (fitCnt.get(m) || 0) + 1);
  r.mods.forEach((m, k) => { const c = cnt.get(m) || [0, 0, 0, 0]; c[k]++; cnt.set(m, c); });
  if (s <= 3) console.log(`${d.name} [${Object.keys(d.skills).join(', ')}] traits ${r.traits.join('+')} → ${r.mods.map(m => m.text).join(' | ')}${r.mods.some(m => m.skill) ? ' (skill: ' + r.skillName + ')' : ''}`);
});
console.log(`\nmod draw share over ${mercs} mercs (Lv ${L}): % of mercs whose first 2 / all 4 draws include it · % of mercs it fits`);
const kinds = { combat: [0, 0], approx: [0, 0], none: [0, 0] };
for (const m of MODS) { const c = cnt.get(m) || [0, 0, 0, 0]; kinds[m.kind][0] += c[0] + c[1]; kinds[m.kind][1] += c.reduce((a, b) => a + b);
  console.log(`${m.trait.padEnd(11)} ${m.text.padEnd(70)} ${m.kind.padEnd(6)} ${(100 * (c[0] + c[1]) / mercs).toFixed(1).padStart(5)} ${(100 * c.reduce((a, b) => a + b) / mercs).toFixed(1).padStart(5)}  fits ${(100 * (fitCnt.get(m) || 0) / mercs).toFixed(0)}%`); }
console.log('draws by kind (share of all 4 draws):', Object.entries(kinds).map(([k, v]) => `${k} ${(100 * v[1] / (4 * mercs)).toFixed(1)}%`).join(' · '));
