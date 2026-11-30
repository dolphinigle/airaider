// Build the other-games blocklist raw/foc-names.json: every whole name in Fort of Chains' list files (most are Elder Scrolls lore
// names) plus the whole-name lists inside lua-namegen's creatures.cfg (Forgotten Realms, Elder Scrolls and Tolkien names among
// them). Used only to keep such names OUT of our lists; nothing here is copied into them.
// usage: node scripts/foc-names.mjs <fort-of-chains clone> [<lua-namegen clone>]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
const [foc, lua] = process.argv.slice(2);
const out = new Set();
const dir = foc + '/src/scripts/names/';
for (const f of readdirSync(dir).filter(f => f.startsWith('_') && !f.startsWith('_team'))) {
  const t = readFileSync(dir + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  if (/function\s*\(/.test(t)) continue; // part tables, not whole names
  for (const m of t.matchAll(/["']([^"'\n]+)["']/g)) { const n = m[1].trim(); if (/^[A-Za-z][A-Za-z' -]+$/.test(n)) out.add(n); }
}
if (lua && existsSync(lua + '/data/creatures.cfg')) {
  const t = readFileSync(lua + '/data/creatures.cfg', 'utf8');
  for (const m of t.matchAll(/syllablesMiddle\s*=\s*"([^"]*)"/g)) for (const n of m[1].split(',').map(s => s.trim())) if (/^[A-Z][a-z]{3,}$/.test(n)) out.add(n);
}
writeFileSync(new URL('../raw/foc-names.json', import.meta.url).pathname, JSON.stringify([...out]));
console.log('blocklist names', out.size);
