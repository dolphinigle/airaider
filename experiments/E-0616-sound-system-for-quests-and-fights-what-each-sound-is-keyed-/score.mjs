// Scores the pilot: node score.mjs. Agreement of the two taggers, labels outside the lists, v5's step rule against the labels, weapon labels against the drawn shape.
import fs from 'node:fs';
const R = '../../', key = JSON.parse(fs.readFileSync('samples/key.json'));
const rd = p => Object.fromEntries(fs.readFileSync(p, 'utf8').trim().split('\n').map(l => { const [id, ...w] = l.trim().split(/\s+/); return [id, w]; }));
const A = rd('samples/a/labels.txt'), B = rd('samples/b/labels.txt');
const step = (type, cover) => cover !== 'outdoor' && type === 'Settlement' ? 'wood' : cover !== 'outdoor' || ['Caves / Undercity', 'Ruins', 'Stronghold', 'Sanctum'].includes(type) ? 'stone' : type === 'Waterside' ? 'mud' : type === 'Mountains / Frozen North' ? 'snow' : 'dirt'; // stage/sound.ts stepSound, clear weather
const out = {}, dis = [];
const cmp = (name, ids, i = 0) => { const same = ids.filter(d => A[d][i] === B[d][i]); out[name] = `${same.length}/${ids.length}`; for (const d of ids) if (A[d][i] !== B[d][i]) dis.push([name, d, A[d][i], B[d][i]]); };
for (const [k, s] of [['rooms', key.rooms], ['acts', key.acts], ['foes', key.foes], ['mercs', key.mercs]]) for (const x of s) if (!A[x.id] || !B[x.id]) throw Error('missing ' + x.id);
cmp('ground', key.rooms.map(x => x.id)); cmp('action', key.acts.map(x => x.id)); cmp('thing', key.acts.map(x => x.id), 1); cmp('weapon foes', key.foes.map(x => x.id)); cmp('weapon mercs', key.mercs.map(x => x.id));
out.other = Object.entries({ ...A }).concat(Object.entries(B)).filter(([, w]) => w.join(' ').includes('other')).map(([d, w]) => d + ' ' + w.join(' '));
const agreed = key.rooms.filter(x => A[x.id][0] === B[x.id][0]), wrong = agreed.filter(x => step(x.type, x.cover) !== A[x.id][0]);
out['v5 step rule wrong, of the agreed rooms'] = `${wrong.length}/${agreed.length}`;
const inLoc = {}; for (const x of agreed) (inLoc[x.dir] ??= new Set()).add(A[x.id][0]);
out['grounds in one location'] = Object.values(inLoc).map(s => s.size).join(' ');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), D = R + 'v5/public/img/units/foes/arch/';
const OK = { blade: ['blade'], knife: ['blade'], axe: ['haft'], blunt: ['haft', 'shield'], spear: ['point', 'haft'], fists: ['unarmed'], claws: ['natural', 'unarmed'], bite: ['natural', 'companion'], whip: ['flexible', 'natural'], slam: ['natural', 'shield', 'unarmed'], bow: ['launcher'], crossbow: ['launcher'], gun: ['launcher'], throw: ['thrown', 'natural', 'companion'], flask: ['thrown'], net: ['thrown'], machine: ['natural', 'launcher', 'haft', 'blade'], spell: ['focus', 'natural', 'unarmed', 'blade', 'haft'], song: ['focus', 'natural'] };
let n = 0, clash = [];
for (const x of key.foes) { const k = `${slug(x.type)}--${slug(x.arch)}`, f = [`${k}--${x.rank}`, k].map(s => D + s + '.fx.json').find(fs.existsSync); if (!f || A[x.id][0] !== B[x.id][0]) continue; const j = JSON.parse(fs.readFileSync(f)), sh = [...new Set(j.frames.attack?.items?.map(i => i.shape) ?? [])]; if (!sh.length) continue; n++; if (!sh.some(s => OK[A[x.id][0]]?.includes(s))) clash.push(`${x.id} ${x.name}: ${A[x.id][0]} / drawn ${sh}`); }
out['weapon label fits the drawn shape'] = `${n - clash.length}/${n}`;
const cnt = a => Object.entries(a.reduce((m, x) => (m[x] = (m[x] ?? 0) + 1, m), {})).sort((p, q) => q[1] - p[1]).map(p => p.join(' ')).join(', ');
out.grounds = cnt(agreed.map(x => A[x.id][0])); out.actions = cnt(key.acts.map(x => A[x.id][0])); out.things = cnt(key.acts.map(x => A[x.id][1])); out.weapons = cnt([...key.foes, ...key.mercs].map(x => A[x.id][0]));
console.log(out); console.log(clash.join('\n'));
const all = Object.fromEntries(Object.values(key).flat().map(x => [x.id, x]));
console.log(dis.map(([k, d, a, b]) => `${k} ${d} ${a}|${b}: ${all[d].name ?? all[d].curio} ${all[d].act ?? all[d].cover ?? all[d].gear ?? all[d].kit}`).join('\n').slice(0, 9000));
console.log('\nv5 wrong:\n' + wrong.map(x => `${x.dir} ${x.name} (${x.cover}): ${step(x.type, x.cover)} -> ${A[x.id][0]}`).join('\n'));
