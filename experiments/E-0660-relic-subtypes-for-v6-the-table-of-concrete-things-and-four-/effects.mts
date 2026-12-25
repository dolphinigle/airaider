// Every effect a relic can have in the game today, read from v5's engine, with v6's building names (E-0648 tiers.txt), into raw/page/effects.json.
// Usage, from v5/: npx tsx ../experiments/E-0660-*/effects.mts
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { P, terrorScale } from '../../v5/src/engine/params';
import { ALL_SKILLS, isBattleSkill, SKILL_ATTR, ATTR_NAME } from '../../v5/src/engine/data/content';
import { RELIC_MODS, HALF_STARS, RELIC_MOD_BUILDINGS } from '../../v5/src/engine/data/relicMods';
import { tierOdds, boxIr } from '../../v5/src/engine/loot/table';
import { hasEntry, entryTier, modGate } from '../../v5/src/engine/roster/relics';
import { jobsOf } from '../../v5/src/engine/base';
const H = path.dirname(fileURLToPath(import.meta.url)), X = path.join(H, '..'), KINDS = ['skill', 'building', 'attr', 'morale', 'thrifty', 'damage', 'hp'];
const E48 = fs.readdirSync(X).find(f => f.startsWith('E-0648-'))!;
const v6: Record<string, string[]> = {};
for (const l of fs.readFileSync(path.join(X, E48, 'tiers.txt'), 'utf8').split('\n')) { const m = /^= (.+?) > (.+?) \/ (.+?) \|/.exec(l); if (m) v6[m[1]!] = [m[2]!, m[3]!]; }
// the share of each kind among a relic's bonuses, by the relic's star and Value (drawMod's weights; the 1 in 100 draws over the star left out)
const share = (star: number, val: number) => {
  const o = tierOdds(P.loot.boxCap, boxIr(star)), w: Record<string, number> = {}; let t = 0;
  for (const d of RELIC_MODS) if (val >= modGate(d)) for (const x of HALF_STARS) if (x <= star && hasEntry(d, x)) { const y = (o[entryTier(d, x)] ?? 0) * (P.relic.kindWeight[d.kind] ?? 1); w[d.kind] = (w[d.kind] ?? 0) + y; t += y; }
  return KINDS.map(k => +((100 * (w[k] ?? 0)) / t).toFixed(1));
};
const b = RELIC_MOD_BUILDINGS.map(n => { const j = jobsOf(n).find(j => j.kind === 'worker')!; if (!v6[n]) throw new Error('no v6 name: ' + n); return { was: n, name: v6[n]!, job: j.name, who: j.who ?? 'any', skill: j.skill! }; });
const z = P.relic.size;
const out = {
  counts: Object.fromEntries(KINDS.map(k => [k, RELIC_MODS.filter(d => d.kind === k).length])), total: RELIC_MODS.length,
  gate: Object.fromEntries(KINDS.map(k => [k, modGate({ kind: k as never })])),
  size: { ...z, morale: P.morale.roomRelicPerPoint, terror: P.morale.cellRelicPerPoint * terrorScale() }, minStar: P.relic.minStar,
  share: Object.fromEntries([1, 2, 3, 4].map(v => [v, share(3, v)])), kinds: KINDS, slots: P.relic.count, values: P.relic.valueRows,
  attrs: Object.entries(ATTR_NAME).map(([a, name]) => ({ name, skills: ALL_SKILLS.filter(s => SKILL_ATTR[s] === a) })),
  skills: ALL_SKILLS.map(s => ({ name: s, battle: isBattleSkill(s), buildings: b.filter(x => x.skill === s) })),
};
if (out.skills.reduce((a, s) => a + s.buildings.length, 0) !== b.length) throw new Error('a building fell out');
fs.writeFileSync(path.join(H, 'raw/page/effects.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify({ ...out, skills: out.skills.map(s => `${s.name}: ${s.buildings.map(x => x.name.join('/')).join(', ')}`) }, null, 1));
