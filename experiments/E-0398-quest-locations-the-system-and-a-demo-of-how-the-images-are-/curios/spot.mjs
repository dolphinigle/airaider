// E-0398 v34: a text spot-check of a location type's designs against the brief rules that check.mjs does not test.
//   node curios/spot.mjs curios/out/<type-slug>
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2], files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
const names = {}, warn = [], persons = { man: 0, woman: 0, unsaid: 0 };
const W = (f, m) => warn.push(`${f}: ${m}`);
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const c of d.curios) {
    (names[c.name.toLowerCase()] ||= []).push(f);
    const txt = (c.look + ' ' + c.opened).toLowerCase();
    if (/\b(stream|river|puddle|creek|brook|pond|strip of|patch of mud|spreading pool|across the path|across the road)\b/.test(c.look.toLowerCase())) W(f, `"${c.name}" may be a ground curio: ${c.look.slice(0, 90)}`);
    if (c.form === 'person') {
      const m = /\b(man|he|his|him|bara|hunk)\b/.test(txt), w = /\b(woman|she|her|hers)\b/.test(txt);
      persons[m && !w ? 'man' : w && !m ? 'woman' : 'unsaid']++;
    }
    if (c.holds.includes('captive') && !/\b(bound|tied|roped|gagged|shackled|chained|manacled|trussed|lashed)\b/.test(c.opened.toLowerCase())) W(f, `"${c.name}" holds captive but its opened state is not the person tied up: ${c.opened.slice(0, 90)}`);
    if (/\b(running|fleeing|falling|leaping|mid-swing|charging|swinging)\b/.test(c.look.toLowerCase())) W(f, `"${c.name}" has motion: ${c.look.slice(0, 80)}`);
    if (/\b(crossbow|loaded|aimed|arrow trap|spear trap)\b/.test(c.look.toLowerCase())) W(f, `"${c.name}" a rigged weapon (moderation): ${c.look.slice(0, 80)}`);
    if (c.look.length < 60) W(f, `"${c.name}" a thin look (${c.look.length} chars)`);
  }
  for (const r of d.rooms) if (!/walking ground/i.test(r.look)) W(f, `room "${r.name}" look does not start from the walking ground`);
}
const dup = Object.entries(names).filter(([, fs]) => fs.length > 1);
// the same name in another location type's files (curios belong to one LOCATION, point 242)
const root = path.dirname(dir);
for (const t of fs.readdirSync(root)) if (path.join(root, t) !== path.resolve(dir) && path.join(root, t) !== dir)
  for (const f of fs.readdirSync(path.join(root, t)).filter((x) => x.endsWith('.json')))
    for (const c of JSON.parse(fs.readFileSync(path.join(root, t, f), 'utf8')).curios) if (names[c.name.toLowerCase()]) W(names[c.name.toLowerCase()][0], `"${c.name}" also in ${t}/${f}`);
console.log(`${files.length} files; persons ${JSON.stringify(persons)}; names used in more than one LOCATION: ${dup.length}`);
for (const [n, fs] of dup) console.log(`  repeat: "${n}" in ${fs.join(', ')}`);
for (const w of warn) console.log('  ' + w);
