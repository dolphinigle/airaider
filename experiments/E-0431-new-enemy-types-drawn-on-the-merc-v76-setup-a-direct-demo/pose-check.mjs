// E-0431: a copy of E-0403's pose-check.mjs run on this folder's table/ and poses/ (the four demo rows); one addition: the attack lines of
// E-0403's 704 rows are loaded first, so a demo attack may not repeat one of theirs word for word.
// E-0403 pose check (D-1103 points 299-300; poses-brief.md, E-0206 pose-writer-rules.md):
//   node pose-check.mjs [slug ...]   checks poses/<slug>.json against table/<slug>.json (all present when none). Exits 1 on any problem.
// What a code check can see: the row match, the slots, word counts, the held things named in every box, the feet, narrow-box reach,
// wind-ups inside the figure's width, no painted effects, the face, tongue-out, splash sameness. The rest is the critic's.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const pdir = path.join(here, 'poses'), tdir = path.join(here, 'table');
const present = fs.existsSync(pdir) ? fs.readdirSync(pdir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)) : [];
const only = process.argv.slice(2);

const SLOTS = ['idle', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'castWindup', 'cast'];
const NARROW = ['idle', 'hurt', 'cry', 'kneel', 'windup', 'corpse', 'castWindup'];
const words = s => (s.match(/[A-Za-z0-9'-]+/g) ?? []).length;
// Where the feet (or the creature's base) are: every standing, kneeling or fallen box shows the whole body.
const FEET = /\b(feet|foot|knees?|legs?|stance|crouch(ed|ing)?|kneel(s|ing)?|toes|heels?|stride|striding|step(s|ped|ping)?|lunge|lunging|squat(ting)?|sitting|seated|planted|braced|haunches|paws?|claws?|talons?|hooves|hoof|base|coils?|roots?|tail|tentacles?|hover(s|ing)?|float(s|ing)?|drift(s|ing)?|limbs|lying|sprawled|heap|slumped|crumpled|collapsed|flat|pool|puddle|mound|tendrils?|stalk|trunk|wings?|on all fours|spread out)\b/i;
// An upright spear or staff standing beside the body may reach past the head; a raised arm or weapon may not.
const HIGH = /\b(overhead|over (his|her|its|their|the) head|above (his|her|its|their|the) head|raised high|held high|high above|thrust high)\b/i;
const SHOULDER_CARRY = /\b((over|across|on|onto) (his|her|its|their|the|one|both) shoulders?)\b/i;
const PERCH = /\b(perch|perched|perching|sits|sitting|clinging|coiled|curled|riding)\b/i; // a companion on the shoulder is fine
const BACK_SWING = /\b(behind (his|her|its|their|the) (hip|hips|back|body)|swung back|drawn back low|pulled back low|cocked back behind)\b/i;
const FX = /\b(glow|glows|glowing|flame|flames|fire|fiery|beam|beams|spark|sparks|sparking|lightning|aura|smoke|smoking|burst|bursts|trail|trails|blast|blasts|ray|rays|sparkle|sparkles|shimmer|shimmering|magic circle|energy|crackling|crackle|light pouring|streams? of)\b/i;
const SMILE = /smil|grin|smirk/i, EVIL = /evil|cruel|wicked|cold|thin|predatory|sadistic|vicious|mocking|sneer|savage|hungry|gloating|malicious|venomous|feral|toothy|triumphant|nasty|wolfish|mad|manic|unhinged|fanged|tusked|sharp/i;
const FRIENDLY = /friendly|cheerful|kindly|\bgentle\b|happy|sweet|warm smile|welcoming|\bwink|beaming|jolly|playful|giggl/i;
const DEAD = /\b(dead|lifeless|limp|blank|unseeing|still|motionless|spilled|deflated|shattered|toppled|broken)\b/i;
const jac = (a, b) => { const A = new Set(a.toLowerCase().match(/[a-z]+/g)), B = new Set(b.toLowerCase().match(/[a-z]+/g)); let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i); };

let bad = 0; const out = []; const allAttacks = new Map();
const E403 = path.join(here, '..', fs.readdirSync(path.join(here, '..')).find(d => d.startsWith('E-0403-')), 'poses');
for (const f of fs.readdirSync(E403).filter(f => f.endsWith('.json'))) for (const q of JSON.parse(fs.readFileSync(path.join(E403, f), 'utf8'))) if (q.poses?.attack) allAttacks.set(q.poses.attack.toLowerCase(), `E-0403 ${f.slice(0, -5)} ${q.name}`);
for (const slug of (only.length ? only : present)) {
  const p = [];
  const tf = path.join(tdir, slug + '.json'), pf = path.join(pdir, slug + '.json');
  if (!fs.existsSync(tf)) { out.push(`${slug}: no table/${slug}.json`); bad++; continue; }
  if (!fs.existsSync(pf)) { out.push(`${slug}: no poses/${slug}.json`); bad++; continue; }
  const T = JSON.parse(fs.readFileSync(tf, 'utf8'));
  let P; try { P = JSON.parse(fs.readFileSync(pf, 'utf8')); } catch (e) { out.push(`${slug}: poses JSON does not parse: ${e.message}`); bad++; continue; }
  if (P.length !== T.length) p.push(`${P.length} pose rows, the table has ${T.length}`);
  let tongues = 0; const splashes = [];
  T.forEach((r, i) => {
    const q = P[i], tag = `#${i} ${r.name}`;
    if (!q) return p.push(`${tag}: missing`);
    if (q.name !== r.name || q.rank !== r.rank || q.archetype !== r.archetype) p.push(`${tag}: row ${i} is "${q.name}" ${q.rank} ${q.archetype}, want the table's order`);
    if (!Array.isArray(q.held)) p.push(`${tag}: held must be a list (empty when nothing is held)`);
    const lines = { ...(q.poses ?? {}) };
    for (const s of SLOTS) if (typeof lines[s] !== 'string' || !lines[s].trim()) p.push(`${tag}: no ${s}`);
    for (const s of Object.keys(lines)) if (!SLOTS.includes(s)) p.push(`${tag}: unknown slot ${s}`);
    if (r.rank === 'boss') {
      if (!q.splash?.pose || !q.splash?.expression) p.push(`${tag}: a boss needs splash.pose and splash.expression`);
      else { splashes.push([tag, q.splash.pose]); const w = words(q.splash.pose); if (w < 15 || w > 40) p.push(`${tag}: splash pose ${w} words, want 15-40`); }
    } else if (q.splash) p.push(`${tag}: a normal foe has no splash (point 244)`);
    const all = [...SLOTS.map(s => [s, lines[s] ?? '']), ...(q.splash?.pose ? [['splash', q.splash.pose]] : [])];
    for (const [s, t] of all) {
      if (!t) continue;
      if (s !== 'splash') { const w = words(t); if (w < 15 || w > 30) p.push(`${tag} ${s}: ${w} words, want 15-30`); }
      if (/slave/i.test(t)) p.push(`${tag} ${s}: the word slave`);
      if (/tongue/i.test(t)) tongues++;
      for (const h of q.held ?? []) if (!t.toLowerCase().includes(h.toLowerCase())) p.push(`${tag} ${s}: does not name the held "${h}"`);
      if (s !== 'splash' && FX.test(t)) p.push(`${tag} ${s}: a painted effect ("${t.match(FX)[0]}"; the game draws every effect)`);
      if (s !== 'splash' && !FEET.test(t)) p.push(`${tag} ${s}: names no feet, base or stance`);
      if (NARROW.includes(s) && HIGH.test(t) && !/\bupright\b/i.test(t)) p.push(`${tag} ${s}: raised above the head in a narrow box ("${t.match(HIGH)[0]}")`);
      if (NARROW.includes(s) && SHOULDER_CARRY.test(t) && !PERCH.test(t)) p.push(`${tag} ${s}: carried over or on the shoulder in a narrow box ("${t.match(SHOULDER_CARRY)[0]}")`);
      if ((s === 'windup' || s === 'castWindup') && BACK_SWING.test(t)) p.push(`${tag} ${s}: drawn back behind the body spills into the box on the left ("${t.match(BACK_SWING)[0]}")`);
      if ((s === 'attack' || s === 'cast') && !/\bright\b/i.test(t)) p.push(`${tag} ${s}: does not say it goes to the right`);
      if (s === 'corpse' && !DEAD.test(t)) p.push(`${tag} corpse: no dead word (dead, lifeless, limp, blank eyes)`);
      if (FRIENDLY.test(t)) p.push(`${tag} ${s}: a friendly face ("${t.match(FRIENDLY)[0]}")`);
      if (r.people && SMILE.test(t) && !EVIL.test(t)) p.push(`${tag} ${s}: a smile or grin with no evil cast`);
    }
    if (q.splash?.expression && FRIENDLY.test(q.splash.expression)) p.push(`${tag} splash expression: friendly`);
    if (lines.attack) { const k = lines.attack.toLowerCase(); if (allAttacks.has(k)) p.push(`${tag}: the same attack line as ${allAttacks.get(k)}`); allAttacks.set(k, `${slug} ${tag}`); }
  });
  if (tongues > 1) p.push(`tongue-out in ${tongues} boxes; at most one row a type`);
  for (let a = 0; a < splashes.length; a++) for (let b = a + 1; b < splashes.length; b++)
    if (jac(splashes[a][1], splashes[b][1]) > 0.5) p.push(`splash poses read alike: ${splashes[a][0]} and ${splashes[b][0]}`);
  if (p.length) { bad++; out.push(`${slug}: ${p.length} problem(s)\n  ` + p.join('\n  ')); } else out.push(`${slug}: ok`);
}
console.log(out.join('\n'));
process.exit(bad ? 1 : 0);
