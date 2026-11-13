// E-0208 code check for the v3 unit-art tables: node table-check.mjs [race-gender ...]   (default: every file in table/)
// Prints problems per table and exits 1 when any table has one. Counts are checked against quotas-v3.json (+-1 per category).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const Q = JSON.parse(fs.readFileSync(path.join(here, 'quotas-v3.json'), 'utf8'));
const keysFor = t => Q.keys.filter(k => !k.races || k.races.includes(t.split('-')[0])).map(k => k.key); // D-0580: natural-weapons for beasts, beast-form for the others
const FIELDS = ['key', 'skill', 'class', 'from', 'action', 'name', 'body', 'archetype_family', 'twist', 'personality', 'expression', 'clothing_family', 'clothing_subtype', 'clothing', 'colors', 'furry', 'gear', 'work', 'transform', 'height_cm', 'change'];
const FUR = { 'catkin-man': ['furry', 'ears'], 'wolfkin-man': ['furry', 'ears'], 'dragonkin-man': ['scales'], 'catkin-woman': ['ears'], 'wolfkin-woman': ['ears'], 'dragonkin-woman': ['horns'] };
const WORK = Q.keys.filter(k => k.class === 'Work').map(k => k.key);
// D-0586 sheet rules: the work trade, the Beast form look, companions up to tiger size, one cell (no shoulder carries), whole clothes
const BIG = /\b(bears?|stags?|elks?|moose|horses?|mammoths?|boars?|oxen|ox|bulls?|towering|vast|giant|rearing|colossal|enormous)\b/i;
const SHOULDER = /\b(on|over|across|from) (his|her|one|both|the) shoulders?\b/i;
const WORN = /\b(torn|tattered|ragged|frayed|shredded|scorched|slashed|rent|threadbare|moth-eaten)\b/i;
// heights (designer, 2026-11-14): per race and gender, in cm
const HEIGHT = { 'human-man': [165, 190], 'human-woman': [155, 180], 'elf-man': [165, 195], 'elf-woman': [160, 185], 'orc-man': [170, 200], 'orc-woman': [165, 190],
  'catkin-man': [165, 195], 'catkin-woman': [155, 180], 'wolfkin-man': [170, 198], 'wolfkin-woman': [155, 180], 'dragonkin-man': [170, 200], 'dragonkin-woman': [165, 185] };
const want = process.argv.slice(2);
const files = (want.length ? want : fs.readdirSync(path.join(here, 'table')).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')));
let bad = 0;
const twists = {};
for (const t of files) {
  const p = [], file = path.join(here, 'table', t + '.json');
  if (!fs.existsSync(file)) { console.log(t, 'MISSING'); bad++; continue; }
  let rows;
  try { rows = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.log(t, 'BAD JSON', e.message); bad++; continue; }
  if (!Array.isArray(rows)) rows = rows.rows;
  const q = Q.tables[t];
  if (!q) { console.log(t, 'no quota for this table'); bad++; continue; }
  const KEYS = keysFor(t), keys = rows.map(r => r.key);
  for (const k of KEYS) if (!keys.includes(k)) p.push(`missing key ${k}`);
  for (const k of keys) if (!KEYS.includes(k)) p.push(`unknown key ${k}`);
  if (rows.length !== 45) p.push(`${rows.length} rows, want 45`);
  if (new Set(keys).size !== keys.length) p.push('duplicate keys');
  for (const r of rows) {
    for (const f of FIELDS) if (!(f in r)) p.push(`${r.key}: no field ${f}`);
    const def = Q.keys.find(k => k.key === r.key);
    if (def && (r.skill !== def.skill || r.class !== def.class)) p.push(`${r.key}: skill/class should be ${def.skill}/${def.class}`);
    if (!(r.body in q.body)) p.push(`${r.key}: body "${r.body}" not one of ${Object.keys(q.body).join(', ')}`);
    if (!(r.clothing_family in q.clothing)) p.push(`${r.key}: clothing_family "${r.clothing_family}" not one of ${Object.keys(q.clothing).join(', ')}`);
    if (!Array.isArray(r.colors) || r.colors.length !== 3 || r.colors.some(c => !Array.isArray(c) || !/^#[0-9a-f]{6}$/i.test(c[1] ?? ''))) p.push(`${r.key}: colors must be three [name, "#rrggbb"]`);
    const fur = FUR[t] ?? ['none'];
    if (!fur.includes(r.furry)) p.push(`${r.key}: furry "${r.furry}" not allowed here (${fur.join('/')})`);
    if (!['keep', 'edit', 'new'].includes(r.action)) p.push(`${r.key}: action must be keep, edit or new`);
    if (/petite|loli|child|teen|young girl|young boy|hatchling|novice|schoolgirl|pleated skirt|\bcute\b|giggl|\bpout|runaway (girl|novice|apprentice)|\bapprentice\b/i.test(JSON.stringify({ ...r, change: '' }))) p.push(`${r.key}: youthful word`);
    (twists[(r.twist ?? '').toLowerCase().trim()] ??= []).push(`${t}/${r.key}`);
    if (HEIGHT[t] && !(r.height_cm >= HEIGHT[t][0] && r.height_cm <= HEIGHT[t][1])) p.push(`${r.key}: height_cm ${r.height_cm} outside ${HEIGHT[t].join('-')}`);
    if (!WORK.includes(r.work)) p.push(`${r.key}: work "${r.work}" not a work skill`);
    else if (WORK.includes(r.key) && r.work !== r.key) p.push(`${r.key}: a work-skill row's work is its own key`);
    if (r.key === 'beast-form' ? !(r.transform ?? '').trim() : (r.transform ?? '') !== '') p.push(`${r.key}: transform is for the beast-form row only (and required there)`);
    if (BIG.test((r.gear ?? '').replace(/horse bow|boar spear/ig, ''))) p.push(`${r.key}: gear names a companion or spirit bigger than a tiger? "${(r.gear.match(BIG) ?? [])[0]}"`);
    if (SHOULDER.test((r.gear ?? '').replace(/perch\w* (on|at) (his|her) shoulder|scales? \w+ (across|on|over) (his|her) shoulders/ig, ''))) p.push(`${r.key}: gear carries something on the shoulder (one cell: say what it is, the pose places it)`);
    if (WORN.test(r.clothing ?? '') && !/ragged/i.test(r.clothing_subtype ?? '')) p.push(`${r.key}: clothing reads worn out ("${r.clothing.match(WORN)[0]}"); only a row with clothing_subtype "ragged" wears worn clothes`);
  }
  if (/^(catkin|wolfkin)-man$/.test(t)) { const e = rows.filter(r => r.furry === 'ears').length; if (e > 2) p.push(`${e} ears-only men, max 2`); }
  if (/^(catkin|wolfkin|dragonkin)-man$/.test(t) && rows.some(r => r.body === 'mature')) p.push('no mature kemono');
  for (const [f, qq] of [['body', q.body], ['clothing_family', q.clothing]]) {
    const c = {}; for (const r of rows) c[r[f]] = (c[r[f]] ?? 0) + 1;
    for (const [k, n] of Object.entries(qq)) if (Math.abs((c[k] ?? 0) - n) > 1) p.push(`${f} ${k}: ${c[k] ?? 0}, want ${n} (+-1)`);
  }
  const fam = {}; for (const r of rows) fam[r.archetype_family] = (fam[r.archetype_family] ?? 0) + 1;
  for (const [k, n] of Object.entries(fam)) if (n > 6) p.push(`archetype ${k}: ${n}, max 6`);
  const rg = rows.filter(r => /ragged/i.test(r.clothing_subtype ?? '')).length; // D-0586: ragged clothing is a clothing choice, about 1 per table
  if (rg < 1 || rg > 2) p.push(`${rg} ragged-clothing rows, want 1 (2 at most)`);
  const wc = {}; for (const r of rows) if (!WORK.includes(r.key)) wc[r.work] = (wc[r.work] ?? 0) + 1;
  for (const [k, n] of Object.entries(wc)) if (n > 3) p.push(`work ${k}: ${n} fight-style rows, max 3`);
  const names = rows.map(r => r.name); if (new Set(names).size !== names.length) p.push('duplicate names');
  console.log(t, p.length ? `${p.length} problem(s)` : 'ok'); for (const x of p) console.log('  ' + x);
  bad += p.length ? 1 : 0;
}
// rule 7: one key's archetype family in at most 2 of a gender's 6 races
const byGender = {};
for (const t of fs.readdirSync(path.join(here, 'table')).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, ''))) {
  let rows; try { rows = JSON.parse(fs.readFileSync(path.join(here, 'table', t + '.json'), 'utf8')); } catch { continue; }
  if (!Array.isArray(rows)) rows = rows.rows;
  const g = t.split('-')[1];
  for (const r of rows) ((byGender[g] ??= {})[`${r.key}|${r.archetype_family}`] ??= []).push(t.split('-')[0]);
}
const spread = Object.entries(byGender).flatMap(([g, m]) => Object.entries(m).filter(([, v]) => v.length > 2).map(([k, v]) => `${g}: ${k.replace('|', ' is ')} in ${v.length} races (${v.join(', ')})`));
if (spread.length) { console.log('one key, one archetype family in more than 2 races:'); for (const x of spread) console.log('  ' + x); bad++; }
const dup = Object.entries(twists).filter(([k, v]) => k && v.length > 1);
if (dup.length) { console.log('twists repeated word for word:'); for (const [k, v] of dup) console.log(`  "${k}": ${v.join(', ')}`); bad++; }
process.exit(bad ? 1 : 0);
