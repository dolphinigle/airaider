// build.mjs <race>: old E-0041 rows + patch -> E-0208 table/<race>-woman.json
import fs from 'node:fs';
const EXP = '/home/irvan/airaider/experiments/';
const E41 = EXP + 'E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made/';
const E208 = EXP + 'E-0208-unit-art-table-v3-45-rows-per-race-and-gender-for-the-new-fi/';
const race = process.argv[2], t = race + '-woman';
const Q = JSON.parse(fs.readFileSync(E208 + 'quotas-v3.json', 'utf8'));
const oldRows = JSON.parse(fs.readFileSync(E41 + 'table/redo-v2.json', 'utf8')).tables[t].rows;
const specs = JSON.parse(fs.readFileSync(E41 + 'specs/' + t + '.json', 'utf8'));
const P = (await import(`./${race}.mjs?${Date.now()}`)).default;
import { existsSync } from 'node:fs';
const here = new URL('.', import.meta.url).pathname;
const POSTS = [];
for (const suf of ['-post', '-post2']) if (existsSync(here + race + suf + '.mjs')) POSTS.push((await import(`./${race}${suf}.mjs?${Date.now()}`)).default);
const FAMMAP = { 'brat': 'smug tease', 'dojikko': 'klutz', 'dojikko / anxious klutz': 'klutz', 'recluse (otaku / NEET adapted)': 'recluse', 'otaku / NEET': 'recluse' };
const note = (row, w) => { if (row.action === 'new') return; if (row.action === 'keep') { row.action = 'edit'; row.change = w; } else row.change += '; ' + w; };
const applyPost = row => {
  for (const POST of POSTS) { const p = POST[row.key];
  if (p) {
    const { why, rep, ...f } = p;
    for (const [field, pairs] of Object.entries(rep ?? {})) for (const [a, b] of pairs) {
      if (!row[field].includes(a)) throw new Error(`${row.key}.${field}: no "${a}"`);
      row[field] = row[field].split(a).join(b);
    }
    Object.assign(row, f);
    if (!why) throw new Error('post without why ' + row.key);
    note(row, why);
  } }
  const to = FAMMAP[row.archetype_family];
  if (to) { note(row, `family label ${row.archetype_family} -> ${to}`); row.archetype_family = to; }
};
for (const POST of POSTS) for (const k of Object.keys(POST)) if (!Q.keys.some(q => q.key === k)) throw new Error('post: unknown key ' + k);
const FUR = { catkin: 'ears', wolfkin: 'ears', dragonkin: 'horns' }[race] ?? 'none';
const keys = Q.keys.filter(k => !k.races || k.races.includes(race));
const used = new Set();
const out = [];
for (const k of keys) {
  const o = P.old[k.key], n = P.new.find(r => r.key === k.key);
  if (o && n) throw new Error('both old and new for ' + k.key);
  let row;
  if (o) {
    const r = oldRows.find(x => x.skill === o.from), s = specs.find(x => x.skill === o.from);
    if (!r || !s) throw new Error('no old row ' + o.from);
    if (used.has(o.from)) throw new Error('old row used twice ' + o.from); used.add(o.from);
    row = { key: k.key, skill: k.skill, class: k.class, from: o.from, action: o.action ?? 'keep',
      name: s.name, body: r.body, archetype_family: r.archetype_family, twist: r.twist,
      personality: s.personality, expression: s.expression, clothing_family: r.clothing_family,
      clothing_subtype: o.sub, clothing: s.clothes, colors: s.colors, furry: FUR, gear: s.gear, change: o.change ?? '' };
    Object.assign(row, o.set ?? {});
    if (row.action === 'keep' && row.change) throw new Error('keep with change ' + k.key);
    if (row.action === 'edit' && !row.change) throw new Error('edit without change ' + k.key);
  } else if (n) {
    row = { key: k.key, skill: k.skill, class: k.class, from: null, action: 'new', name: n.name, body: n.body,
      archetype_family: n.archetype_family, twist: n.twist, personality: n.personality, expression: n.expression,
      clothing_family: n.clothing_family, clothing_subtype: n.clothing_subtype, clothing: n.clothing, colors: n.colors,
      furry: FUR, gear: n.gear, change: n.change };
  } else throw new Error('no row for ' + k.key);
  for (const f of Object.keys(row)) if (row[f] === undefined || row[f] === '' && f !== 'change') throw new Error(`${k.key}: empty ${f}`);
  applyPost(row);
  out.push(row);
}
const unused = oldRows.map(r => r.skill).filter(s => !used.has(s));
if (unused.length) console.log('UNUSED OLD ROWS:', unused.join(', '));
// extra checks: distinct color schemes, counts summary
const hex = out.map(r => r.colors.map(c => c[1].toLowerCase()).sort().join(','));
hex.forEach((h, i) => { const j = hex.indexOf(h); if (j !== i) console.log('SAME COLORS', out[i].key, out[j].key); });
const cnt = f => { const c = {}; for (const r of out) c[r[f]] = (c[r[f]] ?? 0) + 1; return c; };
const q = Q.tables[t];
console.log('body', Object.entries(q.body).map(([k, n]) => `${k} ${cnt('body')[k] ?? 0}/${n}`).join(', '));
console.log('cloth', Object.entries(q.clothing).map(([k, n]) => `${k} ${cnt('clothing_family')[k] ?? 0}/${n}`).join(', '));
console.log('fam', JSON.stringify(Object.entries(cnt('archetype_family')).sort((a, b) => b[1] - a[1])));
console.log('actions', JSON.stringify(cnt('action')));
fs.writeFileSync(E208 + 'table/' + t + '.json', JSON.stringify(out, null, 1) + '\n');
console.log('wrote', out.length, 'rows');
