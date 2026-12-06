// D-1103 point 1149 (the designer: "prestige ladder should give more lootboes instead of gneric rewards"; asked which, "All Skill XP"):
// every Skill XP rung of P.prestige.ladder.rewards becomes a lootbox, 'box:<star>:<worth gold>': worth the Skill XP item it replaces
// (itemValue: the ladder pays the same value), its star by the level the paper reaches that rung (derive.mjs lo.rungStar, the prize
// boxes' rule: 1★ Lv 1, 2★ 6, 3★ 11, 4★ 16, 5★ 21). Edits only those entries of v5/src/engine/params.ts.
// Run from v5: npx tsx ../experiments/E-0406-prestige-ladder-rewards-table/xpboxes.mts [--dry-run]
import { readFileSync, writeFileSync } from 'node:fs';
import { loadContent } from '../../tools/balance/content.mjs';
import { derive } from '../../tools/balance/derive.mjs';
import { itemValue, parseItem } from '../../v5/src/engine/loot/table';
import { P } from '../../v5/src/engine/params';

const D = derive(loadContent({ fresh: true })), stars: number[] = D.loot.rungStar;
const file = new URL('../../v5/src/engine/params.ts', import.meta.url);
let src = readFileSync(file, 'utf8'), n = 0;
const out: [number, string][] = [];
for (const [k, x] of P.prestige.ladder.rewards as [number, string][]) {
  if (!x.startsWith('item:skillXp:') || x.startsWith('item:skillXp:generic')) continue; // D-1103 point 1152: any-skill Skill XP stays itself
  const it = parseItem(x)!, star = stars[k] ?? stars.at(-1)!, worth = itemValue(it), to = `box:${star}:${worth}`;
  const from = `[${k}, '${x}']`;
  if (src.split(from).length !== 2) throw new Error(`rung ${k}: ${from} not found once`);
  src = src.replace(from, `[${k}, '${to}']`); n++; out.push([k, to]);
}
console.log(`${n} Skill XP rungs -> boxes:`, out.map(([k, x]) => `${k} ${x}`).join(', '));
if (!process.argv.includes('--dry-run')) writeFileSync(file, src);
