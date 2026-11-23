// E-0398 v17: checks the curio and room files of one location type (curios/BRIEF.md). Usage: node curios/check.mjs curios/out/<type-slug>
import fs from 'node:fs';
import path from 'node:path';

const KEYS = ['gold', 'lootbox', 'recruit', 'captive', 'material', 'goods', 'item', 'healing', 'injure', 'strengthen', 'weaken', 'gate', 'wound'];
const PRIZES = KEYS.slice(0, 7), HAZARDS = KEYS.slice(7);
const SKILLS = ['Melee', 'Ranged', 'Magic', 'Spirit', 'Nature', 'Athletics', 'Cooking', 'Crafting', 'Tailoring', 'Mining', 'Artistry', 'Negotiation',
  'Leadership', 'Intimidation', 'Lore', 'Smithing', 'Roguery', 'Animal Handling', 'Doctor', 'Alchemy', 'Survival'];
const FORMS = ['object', 'person', 'ground'], HOSTS = ['curio', 'fight', 'boss'];
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const dir = process.argv[2];
if (!dir) { console.error('usage: node curios/check.mjs curios/out/<type-slug>'); process.exit(2); }
const here = path.dirname(new URL(import.meta.url).pathname);
const input = JSON.parse(fs.readFileSync(path.join(here, 'input.json'), 'utf8'));
const type = Object.keys(input).find((t) => slug(t) === path.basename(dir));
if (!type) { console.error('no location type with slug ' + path.basename(dir)); process.exit(2); }

const errors = [], skillCount = Object.fromEntries(SKILLS.map((s) => [s, 0]));
let files = 0;

function canPlace(nodes, rooms) { // nodes: list of predicates; distinct rooms
  const used = new Set();
  const go = (i) => {
    if (i === nodes.length) return true;
    for (let r = 0; r < rooms.length; r++) if (!used.has(r) && nodes[i](rooms[r])) { used.add(r); if (go(i + 1)) return true; used.delete(r); }
    return false;
  };
  return go(0);
}

for (const { enemy } of input[type]) {
  const f = path.join(dir, slug(enemy) + '.json');
  const E = (m) => errors.push(`${enemy}: ${m}`);
  if (!fs.existsSync(f)) { E('missing file ' + f); continue; }
  let d;
  try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { E('bad JSON: ' + e.message); continue; }
  files++;
  if (d.enemy !== enemy || d.locationType !== type) E('enemy / locationType fields do not match');
  const used = new Set();
  for (const k of KEYS) {
    const list = d.curios?.[k];
    if (!Array.isArray(list) || list.length < 1 || list.length > 2) { E(`${k}: needs 1 or 2 curios`); continue; }
    for (const c of list) {
      const w = `${k} "${c.name}"`;
      if (!c.name || !c.type || !c.look) E(`${w}: name, type and look are required`);
      if (!FORMS.includes(c.form)) E(`${w}: form must be one of ${FORMS.join(', ')}`);
      if (!Array.isArray(c.skills) || c.skills.length < 1 || c.skills.length > 4) E(`${w}: 1-4 skills`);
      else for (const s of c.skills) { if (!SKILLS.includes(s)) E(`${w}: unknown skill ${s}`); else skillCount[s]++; }
      if (new Set(c.skills).size !== c.skills?.length) E(`${w}: a skill repeats`);
      used.add(c.type);
    }
  }
  const doubled = KEYS.filter((k) => d.curios?.[k]?.length === 2);
  if (doubled.length > 2) E(`at most two keys may have two curios, here ${doubled.length}: ${doubled.join(', ')}`);
  const rooms = d.rooms;
  if (!Array.isArray(rooms) || rooms.length < 12 || rooms.length > 14) { E('12 rooms (up to 14 where the place has more spots)'); continue; }
  for (const r of rooms) {
    if (!r.name || !r.look) E(`room "${r.name}": name and look required`);
    if (!Array.isArray(r.hosts) || !r.hosts.length || r.hosts.some((h) => !HOSTS.includes(h))) E(`room "${r.name}": hosts from ${HOSTS.join(', ')}`);
    if (!Array.isArray(r.curioTypes)) { E(`room "${r.name}": curioTypes list`); r.curioTypes = []; }
    if (r.hosts?.includes('curio') !== r.curioTypes.length > 0) E(`room "${r.name}": lists curio types exactly when it hosts "curio"`);
  }
  for (const t of used) { const n = rooms.filter((r) => r.curioTypes.includes(t)).length; if (n < 2) E(`curio type ${t} stands in ${n} room(s), needs 2`); }
  if (rooms.filter((r) => r.hosts?.includes('fight')).length < 5) E('fewer than 5 fight rooms');
  if (rooms.filter((r) => r.hosts?.includes('boss')).length < 2) E('fewer than 2 boss rooms');
  const cur = (t) => (r) => r.hosts?.includes('curio') && r.curioTypes.includes(t);
  const fight = (r) => r.hosts?.includes('fight'), boss = (r) => r.hosts?.includes('boss');
  const pTypes = [...new Set(PRIZES.flatMap((k) => (d.curios[k] || []).map((c) => c.type)))];
  const hTypes = [...new Set(HAZARDS.flatMap((k) => (d.curios[k] || []).map((c) => c.type)))];
  const bad = [];
  for (const p of pTypes) for (const a of hTypes) for (const b of hTypes)
    if (!canPlace([cur(p), cur(a), cur(b), boss, fight, fight], rooms)) bad.push(`${p} + ${a} + ${b}`);
  if (bad.length) E(`no six different rooms for: ${bad.slice(0, 5).join('; ')}${bad.length > 5 ? ` (+${bad.length - 5} more)` : ''}`);
}

console.log(`${type}: ${files}/${input[type].length} files, ${errors.length} errors`);
for (const e of errors) console.log('  ' + e);
console.log('skill uses: ' + SKILLS.map((s) => `${s} ${skillCount[s]}`).join(', '));
process.exit(errors.length ? 1 : 0);
