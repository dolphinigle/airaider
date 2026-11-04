// E-0041: checks specs/<key>.json against the table redo (table/redo-v2.json) and the v1 specs (raw/specs-v1/): prints JSON {ok, issues}.
// Keep rows keep every look field; regen and new rows are rewritten whole; fur matches the table; every entry renders a prompt.
//   node spec-check.mjs <race>-<gender>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { subject } from './units.mjs';
import { sheet } from './prompt.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const key = process.argv[2], [race, gender] = key.split('-');
const rows = JSON.parse(fs.readFileSync(path.join(here, 'table', 'redo-v2.json'), 'utf8')).tables[key].rows;
const specs = JSON.parse(fs.readFileSync(path.join(here, 'specs', `${key}.json`), 'utf8'));
const old = JSON.parse(fs.readFileSync(path.join(here, 'raw', 'specs-v1', `${key}.json`), 'utf8'));
const LOOK = ['body', 'face', 'expression', 'colors', 'clothes', 'gear', 'details', 'poses', 'furry', 'build', 'posture'];
const TEXT = ['name', 'archetype', 'persona', 'build', 'body', 'face', 'personality', 'expression', 'clothes', 'gear', 'details'];
const POSES = ['splash', 'idle', 'attack', 'hurt', 'cheer', 'work'];
const FUR = { furry: true, ears: false, none: false, horns: false, scales: 'scales' };
const issues = [];
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
if (specs.length !== rows.length) issues.push(`${specs.length} specs for ${rows.length} table rows`);
for (const r of rows) {
  const hits = specs.filter(s => s.skill === r.skill);
  if (hits.length !== 1) { issues.push(`${r.skill}: ${hits.length} specs (want 1)`); continue; }
  const s = hits[0], o = old.find(x => x.skill === r.skill);
  if (s.race !== race || s.gender !== gender) issues.push(`${r.skill}: race/gender ${s.race}/${s.gender}`);
  if (r.action === 'keep') {
    for (const f of LOOK) if (!same(s[f], o?.[f])) issues.push(`${r.skill} (keep): look field "${f}" changed from the v1 spec; a kept sheet keeps its look`);
    continue;
  }
  for (const f of TEXT) if (typeof s[f] !== 'string' || !s[f].trim()) issues.push(`${r.skill} (${r.action}): field "${f}" missing`);
  for (const p of POSES) if (typeof s.poses?.[p] !== 'string' || !s.poses[p].trim()) issues.push(`${r.skill} (${r.action}): pose "${p}" missing`);
  if (!Array.isArray(s.colors) || s.colors.length < 2 || s.colors.some(c => !Array.isArray(c) || !/^#[0-9a-f]{6}$/i.test(c[1] || ''))) issues.push(`${r.skill}: colors must be [[name, "#rrggbb"], ...], 2-4 of them`);
  if (s.furry !== FUR[r.furry]) issues.push(`${r.skill}: furry is ${JSON.stringify(s.furry)}, the table says ${r.furry} (want ${JSON.stringify(FUR[r.furry])})`);
  if (gender === 'woman' && s.furry === true) issues.push(`${r.skill}: women are never furry`);
  if (o && r.action === 'regen' && same(s.clothes, o.clothes) && same(s.body, o.body) && same(s.poses, o.poses)) issues.push(`${r.skill} (regen): spec unchanged from v1`);
  if (s.posture && !['kneeling', 'crouching', 'sitting'].includes(s.posture)) issues.push(`${r.skill}: posture "${s.posture}" (kneeling|crouching|sitting or absent)`);
  if (/\b(torn|ripped|tattered|shredded)\b/i.test([s.clothes, s.details, s.poses?.splash, s.poses?.idle, s.poses?.attack, s.poses?.cheer, s.poses?.work].join(' '))) issues.push(`${r.skill}: torn clothes outside the hurt pose`);
  try { sheet({ who: subject(s), furry: s.furry, posture: s.posture, race, gender, ...s.poses }); } catch (e) { issues.push(`${r.skill}: prompt fails to render: ${e.message}`); }
}
console.log(JSON.stringify({ ok: issues.length === 0, issues }, null, 1));
