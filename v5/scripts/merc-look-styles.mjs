// D-1103 point 1204: each shared battle look's fighting style, so a fighter is shown a look drawn for its own style (E-0450's looks are
// grouped by race, gender and class; the archetype alone picked one, whatever weapon it holds). Reads v6/tools/merc-looks/looks.json
// (E-0450's build) and writes src/unitart/data/look-styles.json: { lookId: style }. A look with no legacy style takes the style its kit
// names (the fresh sling and hand-crossbow looks). Rerun after the look table is rebuilt:  node scripts/merc-look-styles.mjs
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const looks = JSON.parse(fs.readFileSync(path.join(here, '../../v6/tools/merc-looks/looks.json'), 'utf8'));
const KIT = [[/crossbow/i, 'Crossbow'], [/\bsling\b|throwing|javelin/i, 'Throwing'], [/musket|pistol|arquebus|firearm/i, 'Firearm'], [/\bbow\b/i, 'Bow']];
const out = {}, unknown = [];
for (const [id, x] of Object.entries(looks)) {
  if (!['Melee', 'Ranged', 'Magic', 'Spirit'].includes(x.skill)) continue;
  const style = x.legacyStyle ?? KIT.find(([re]) => re.test(String(x.kit ?? '')))?.[1];
  if (style) out[id] = style; else unknown.push(id);
}
fs.writeFileSync(path.join(here, '../src/unitart/data/look-styles.json'), JSON.stringify(out, null, 0) + '\n');
console.log(Object.keys(out).length, 'battle looks with a style;', unknown.length, 'without:', unknown.slice(0, 5).join(', '));
