// Evens the shared merc looks: in every group each picture covers floor(n/k) or ceil(n/k) of its n eligible archetypes.
// Reads (never writes) v6/tools/merc-looks/{mapping,intimidation-mapping,style-mapping,looks}.json and v5/src/engine/data/archetypes.json,
// writes src/unitart/data/even-looks.json, the table src/unitart/shared.ts reads in their place.
//   node scripts/even-looks.mjs          write the table and print the before / after split
//   node scripts/even-looks.mjs --check  fail if the file on disk is not what the sources give now
//
// A group is one race-gender with a work skill, or one race-gender with a fighting class and style. Its pictures are the looks left
// after the Intimidation expansion; a null id (a style's stock art) is a picture too. Start: the sources' assignment. Pictures over
// their share give their worst-fitting archetypes to pictures under it, so the fewest archetypes move. Fit of an archetype with a
// picture = the mean, over the archetypes already on it, of the personality traits they share (the 24 trait pools of archetypes.json
// plus the same temperament). Deterministic: ties go to the lower name or index.
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const src = f => JSON.parse(fs.readFileSync(path.join(here, '../../v6/tools/merc-looks', f), 'utf8'));
const OUT = path.join(here, '../src/unitart/data/even-looks.json');
const MAP = src('mapping.json'), INTIM = src('intimidation-mapping.json'), STYLE = src('style-mapping.json'), LOOKS = src('looks.json');
const ARCH = JSON.parse(fs.readFileSync(path.join(here, '../src/engine/data/archetypes.json'), 'utf8'));
const NAMES = ARCH.archetypes.map(a => a.name), AT = new Map(NAMES.map((n, i) => [n, i]));
const BATTLE = ['melee', 'ranged', 'magic', 'spirit'];

// D-1103 point 1204: archetypes added after the table was drawn took the look of the nearest archetype in it. They are rows of their own
// now (so they can be evened), starting on that look.
const LOOK_AS = {
  berserker: 'wild barbarian', 'born leader': 'proud warrior', rival: 'hot-blooded', penitent: 'silent protector', 'haunted veteran': 'tough survivor',
  'blind loyalist': 'loyal retainer', 'reluctant hero': 'jaded', ambitious: 'schemer', 'hero worshipper': 'earnest rookie', joker: 'genki',
  'old hand': 'consummate professional', 'ruthless pragmatist': 'mercenary professional', 'free spirit': 'thrill-seeker', aesthete: 'snob',
  brainwashed: 'stepford smiler',
};
// D-1103 point 1386: brainwashed and the stepford smiler keep one too-bright fixed smile, so neither moves.
const PINNED = new Set(['brainwashed', 'stepford smiler']);

// fit data
const traitsOf = NAMES.map(() => new Set());
for (const [t, list] of Object.entries(ARCH.byTrait)) for (const n of list) traitsOf[AT.get(n)]?.add('p:' + t);
ARCH.archetypes.forEach((a, i) => traitsOf[i].add('t:' + a.temperament));
const SIM = NAMES.map((_, i) => NAMES.map((_, j) => i === j ? 0 : [...traitsOf[i]].filter(x => traitsOf[j].has(x)).length));

/** rows: [{a: archetype index, pic: start picture, pin}], k pictures. Returns the new picture of every row. */
function even(rows, k) {
  const pic = rows.map(r => r.pic), n = rows.length;
  const count = Array.from({ length: k }, (_, p) => pic.filter(x => x === p).length);
  const share = Math.floor(n / k), extra = n % k;
  const target = Array(k).fill(share);
  [...count.keys()].sort((p, q) => count[q] - count[p] || p - q).slice(0, extra).forEach(p => target[p]++);
  const fit = (r, p, self) => {
    let sum = 0, m = 0;
    rows.forEach((o, j) => { if (pic[j] === p && j !== self) { sum += SIM[rows[r].a][o.a]; m++; } });
    return m ? sum / m : 0;
  };
  for (;;) {
    const under = [...count.keys()].filter(p => count[p] < target[p]);
    let best = null;
    rows.forEach((row, r) => {
      if (row.pin || count[pic[r]] <= target[pic[r]] || !under.length) return;
      const own = fit(r, pic[r], r);
      for (const u of under) {
        const f = fit(r, u, -1), cost = own - f;
        const better = !best || cost < best.cost || (cost === best.cost && (f > best.f || (f === best.f && NAMES[row.a] < NAMES[rows[best.r].a])));
        if (better) best = { r, u, cost, f };
      }
    });
    if (!best) break;
    count[pic[best.r]]--; count[best.u]++; pic[best.r] = best.u;
  }
  return pic;
}

const out = { archetypes: NAMES, work: {}, style: {} };
const stats = { moved: 0, rows: 0, groups: 0, over1: [] };
const pinsOf = id => new Set(LOOKS[id]?.designerApproved ? LOOKS[id].archetypes ?? [] : []);
const digits = (rows, pic) => {
  const s = Array(NAMES.length).fill('-');
  rows.forEach((r, i) => { s[r.a] = String(pic[i]); });
  return s.join('');
};
function run(key, ids, rows, put) {
  const approved = ids.map(id => (id ? pinsOf(id) : new Set()));
  for (const r of rows) {
    const name = NAMES[r.a], at = approved.findIndex(s => s.has(name) || s.has(LOOK_AS[name]));
    if (at >= 0) { r.pin = true; if (r.pic !== at) console.log('approved look is not the start picture:', key, name); }
    if (PINNED.has(name)) r.pin = true;
  }
  const pic = even(rows, ids.length);
  const moved = rows.filter((r, i) => r.pic !== pic[i]).length;
  const c = ids.map((_, p) => pic.filter(x => x === p).length);
  stats.moved += moved; stats.rows += rows.length; stats.groups++;
  if (Math.max(...c) - Math.min(...c) > 1) stats.over1.push(`${key} ${c.join('/')}`);
  put(digits(rows, pic));
}

// work groups: race-gender / skill, not the four fighting classes
for (const [table, skills] of Object.entries(MAP)) {
  for (const [skill, row] of Object.entries(skills)) {
    if (BATTLE.includes(skill)) continue;
    const group = `${table}/${skill}`, final = {};
    for (const [a, id] of Object.entries(row)) {
      const e = skill === 'intimidation' ? INTIM[table]?.[a] : undefined;
      final[a] = e && e.previous === id ? e.id : id;
    }
    for (const [a, as] of Object.entries(LOOK_AS)) if (!(a in final) && as in final) final[a] = final[as];
    const ids = [...new Set(Object.values(final))].sort((x, y) => Number(x.split('-').pop()) - Number(y.split('-').pop()));
    const rows = Object.entries(final).map(([a, id]) => ({ a: AT.get(a), pic: ids.indexOf(id) }));
    run(group, ids, rows, d => { out.work[group] = [ids.map(id => Number(id.split('-').pop())), d]; });
  }
}
// style groups: race-gender / class / style; ids stay the style table's own
for (const [table, classes] of Object.entries(STYLE.tables)) {
  for (const [cls, styles] of Object.entries(classes)) {
    for (const [style, [ids, assigned]] of Object.entries(styles)) {
      const rows = [];
      NAMES.forEach((name, a) => {
        const i = STYLE.archetypes.indexOf(name), d = i >= 0 ? assigned[i] : assigned[STYLE.archetypes.indexOf(LOOK_AS[name])];
        if (d !== undefined && d !== '-') rows.push({ a, pic: Number(d) });
      });
      run(`${table}/${cls}/${style}`, ids, rows, d => { out.style[`${table}/${cls}/${style}`] = d; });
    }
  }
}

const text = '{"archetypes":' + JSON.stringify(out.archetypes) + ',\n"work":{\n' +
  Object.entries(out.work).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n},\n"style":{\n' +
  Object.entries(out.style).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}}\n';
if (process.argv.includes('--check')) {
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) { console.error('even-looks.json is out of date: run node scripts/even-looks.mjs'); process.exit(1); }
  console.log('even-looks.json is current');
} else fs.writeFileSync(OUT, text);
console.log(`${stats.groups} groups, ${stats.rows} assignments, ${stats.moved} moved; groups not within 1 of even: ${stats.over1.length}`, stats.over1.slice(0, 8));
