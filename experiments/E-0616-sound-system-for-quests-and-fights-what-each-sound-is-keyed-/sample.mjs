// Draws the pilot's samples (evenly spaced, no choosing): node sample.mjs
import fs from 'node:fs';
const R = '../../', L = JSON.parse(fs.readFileSync(R + 'v5/src/engine/data/locations.json')).locations;
const every = (a, n) => Array.from({ length: n }, (_, i) => a[Math.floor((i + 0.5) * a.length / n)]);
const types = [...new Set(L.map(l => l.type))];
const locs = types.map((t, i) => { const a = L.filter(l => l.type === t); return a[(i * 11 + 4) % a.length]; });
const rooms = locs.flatMap(l => l.rooms.map(r => ({ loc: l, r })));
const acts = every(L.flatMap(l => l.curios.flatMap(c => Object.entries(c.acts ?? {}).map(([skill, act]) => ({ l, c, skill, act })))), 120);
const foes = every(Object.values(JSON.parse(fs.readFileSync(R + 'docs/design/enemy-concepts-data.json')).types).flatMap(t => t.rows), 80);
const d = R + 'experiments/' + fs.readdirSync(R + 'experiments').find(x => x.startsWith('E-0564')) + '/tables';
const fight = /^(animal-companion|blood|bow|crossbow|dark|draconic|dual-wield|elemental|fae|faith|fire|firearm|frost|holy|lightning|magic-unorthodox|melee-natural-or-beast|melee-unorthodox|polearm|ranged-unorthodox|single-weapon|spirit-nature|spirit-unorthodox|throwing|two-handed-graceful|two-handed-heavy|unarmed|weapon-and-shield)\.json$/;
const mercs = every(fs.readdirSync(d).flatMap(t => { const p = `${d}/${t}/rows`; return fs.existsSync(p) ? fs.readdirSync(p).filter(f => fight.test(f)).flatMap(f => { const j = JSON.parse(fs.readFileSync(`${p}/${f}`)); return (Array.isArray(j) ? j : j.rows ?? Object.values(j)).map(x => ({ t, ...x })); }) : []; }), 40);
const key = { rooms: rooms.map((x, i) => ({ id: `R${i + 1}`, dir: x.loc.dir, type: x.loc.type, slug: x.r.slug, name: x.r.name, cover: x.r.cover })), acts: acts.map((x, i) => ({ id: `A${i + 1}`, dir: x.l.dir, curio: x.c.name, form: x.c.form, type: x.c.type, skill: x.skill, act: x.act })), foes: foes.map((x, i) => ({ id: `F${i + 1}`, type: x.type, arch: x.archetype, rank: x.rank, name: x.name, gear: x.gear, item: x.item, gender: x.gender })), mercs: mercs.map((x, i) => ({ id: `M${i + 1}`, table: x.t, group: x.group, name: x.name, kit: x.kit })) };
fs.writeFileSync('samples/key.json', JSON.stringify(key, null, 1));
let out = '# ROOMS (id | place | room | open air, under a roof edge, or indoors)\n' + rooms.map((x, i) => `R${i + 1} | ${x.loc.name} (${x.loc.type}) | ${x.r.name} | ${x.r.cover}`).join('\n');
out += '\n\n# ACTS (id | the thing, object or person | what the mercenary does)\n' + acts.map((x, i) => `A${i + 1} | ${x.c.name}, ${x.c.form} | ${x.act}`).join('\n');
out += '\n\n# WEAPONS (id | who | what they carry)\n' + foes.map((x, i) => `F${i + 1} | ${x.name} | ${x.gear}; ${x.item}`).join('\n') + '\n' + mercs.map((x, i) => `M${i + 1} | ${x.name} | ${x.kit}`).join('\n') + '\n';
fs.writeFileSync('samples/items.txt', out);
console.log(rooms.length, acts.length, foes.length, mercs.length);
