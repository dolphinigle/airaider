// Carries v5's sounds and sound words into the v6 game: node v6/tools/sound/export.mjs [--check]
// (and E-0729's own, for the moments only v6 has)
// Writes v6/apps/game/sound/{sounds,places,units}.json and SOURCES.json, and copies the audio they name into v6/apps/game/sound/audio (the
// assets repo: commit and push it there). --check writes nothing and exits 1 when a file differs from what v5 gives now. Guide: README.md.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = join(import.meta.dirname, '../../..'), OUT = join(ROOT, 'v6/apps/game/sound'), PICKED = join(ROOT, 'v5/public/sound'), CHECK = process.argv.includes('--check');
const json = p => JSON.parse(readFileSync(join(ROOT, p), 'utf8')), exp = (id, f) => json(`experiments/${readdirSync(join(ROOT, 'experiments')).find(d => d.startsWith(id))}/${f}`);
// E-0729: the covers, the fort's workers, buildings put up. Only v6 has these moments, so v5's table does not name them
const own = exp('E-0729', 'final.json');
const table = { ...json('v5/src/web/audio/sounds.json'), ...Object.fromEntries(own.map(r => [r.event, { file: r.file, more: r.more, pitch: r.vary.pitch, volume: r.vary.volume, tune: r.tune }])) }, places = json('v5/src/web/audio/places.json'), units = json('v5/src/web/audio/units.json');
const locations = json('v5/src/engine/data/locations.json').locations;
const installed = json('v6/tools/merc-looks/installed.json'), amb = exp('E-0405', 'ambience.json');

// v5's leftovers: replaced by the weapon, body and room sounds
const OLD = new Set(['hit-jelly', 'hit-bone', 'hit-small', 'hit-medium', 'hit-big', 'swing-light', 'swing-heavy', 'shot-bow', 'shot-gun', 'throw', 'fire', 'roll-tick', 'bag']);
const sounds = {}, copy = new Map(), sources = {};
const from = {}; for (const r of [...exp('E-0405', 'sounds.json'), ...exp('E-0610', 'final.json'), ...exp('E-0617', 'quest.json'), ...own]) from[r.event] = r;
const licence = s => (/kenney/.test(s) ? 'CC0 1.0 (Kenney)' : /bigsoundbank/.test(s) ? 'CC0 1.0 (BigSoundBank)' : /^vsco2/.test(s) ? 'CC0 1.0 (VSCO 2 CE)' : /sonniss/.test(s) ? 'Sonniss #GameAudioGDC: royalty-free, commercial use, no credit; not to be sold as sounds or used to train AI'
  : /^raw\//.test(s) ? 'made for the game in E-0610 from CC0 (VSCO 2 CE, BigSoundBank, Kenney) and Sonniss recordings' : /^picked\//.test(s) ? 'a take already in this list (E-0405)' : null);
for (const [name, t] of Object.entries(table)) {
  if (OLD.has(name)) continue;
  const files = [t.file, ...(t.more ?? [])], r = from[name];
  for (const f of files) copy.set(f, f);
  sounds[name] = { files, bus: t.loop ? 'ambience' : 'effects', pitch: t.pitch, volume: t.volume, ...(t.loop ? { loop: true } : {}), ...(t.tune ? { tune: true } : {}) };
  const src = [r.source].flat().map(s => String(s).replace(/^.*airaider-assets\/sound\//, '')), lic = [...new Set(src.map(s => { const l = licence(s); if (!l) throw Error(`no licence known for ${s}`); return l; }))];
  sources[name] = { source: src, licence: lic };
}
// beds and weather: one file each, a shared recording once
const byHash = new Map(), bed = (name, dir, row) => {
  const f = `amb/${dir}/1.ogg`, h = createHash('md5').update(readFileSync(join(PICKED, f))).digest('hex'), to = byHash.get(h) ?? `${name.startsWith('wx:') ? 'weather' : 'bed'}-${dir.replace('/', '--')}.ogg`;
  byHash.set(h, to); copy.set(f, to); sounds[name] = { files: [to], bus: 'ambience', pitch: [1, 1], volume: [1, 1], loop: true };
  const src = Array.isArray(row.source) ? row.source : null; sources[name] = src ? { source: src, licence: [...new Set(src.map(licence))] } : { source: [[row.source.year, row.source.pack, row.source.file].join('/')], licence: [licence('sonniss')] };
};
// a room's one quiet loop, by what its picture's particle read found, the strongest first
const outPlaces = {}, DETAIL = [['lava', ['lava']], ['fire', ['flame', 'embers']], ['water', ['water', 'flow', 'spray']], ['steam', ['steam']], ['bubbles', ['bubbles']], ['drips', ['drips']], ['swarm', ['swarm']], ['arcs', ['arcs', 'sparks']]];
let unread = 0;
const detailOf = (dir, room) => { const f = join(ROOT, 'v5/public/loc', dir, `cut/room-${room}.particles.json`); if (!existsSync(f)) { unread++; return {}; }
  const seen = JSON.parse(readFileSync(f, 'utf8')).sources, d = DETAIL.find(([, types]) => seen.some(x => types.includes(x.type))); return d ? { detail: `room-${d[0]}` } : {}; };
for (const l of locations) {
  const b = l.ambienceDir ?? l.dir; if (!sounds[`amb:${b}`]) bed(`amb:${b}`, b, amb.locations[b]);
  const p = places[l.dir];
  outPlaces[l.dir] = { bed: `amb:${b}`, open_air: l.rooms.filter(r => r.cover === 'indoor').length * 2 < l.rooms.length,
    rooms: Object.fromEntries(l.rooms.map(r => [r.slug, { cover: r.cover, ground: p.rooms[r.slug], ...detailOf(l.dir, r.slug) }])),
    curios: Object.fromEntries(l.curios.map(c => [c.slug, { thing: p.curios[c.slug][0], acts: p.curios[c.slug][1] }])) };
}
for (const [w, row] of Object.entries({ ...amb.weather, ...exp('E-0729', 'weather.json') })) bed(`wx:${w}`, w, row);
const outUnits = { foes: Object.fromEntries(Object.entries(units.foes).map(([k, [weapon, body, voice]]) => [k, { weapon, body, voice }])),
  looks: Object.fromEntries(Object.entries(installed).map(([id, x]) => { const [weapon, body] = units.mercs[x.base.replace('img/units/', '')]; return [id, { weapon, body }]; })) };

// every word has its sound
const need = n => { if (!sounds[n]) throw Error(`no sound for ${n}`); };
for (const p of Object.values(outPlaces)) { for (const r of Object.values(p.rooms)) { need(`step-${r.ground}`); if (r.detail) need(r.detail); } for (const c of Object.values(p.curios)) { if (!/^(wo)?man$/.test(c.thing)) { need(`open-${c.thing}`); need(`shut-${c.thing}`); } for (const a of Object.values(c.acts)) if (a !== 'talk' && a !== 'threaten') need(`act-${a}`); } }
for (const u of [...Object.values(outUnits.foes), ...Object.values(outUnits.looks)]) { if (u.weapon !== 'spell') { need(`swing-${u.weapon}`); need(`land-${u.weapon}`); } need(`body-${u.body}`); if (u.voice && !/^(wo)?man$/.test(u.voice)) { need(`voice-${u.voice}-cry`); need(`voice-${u.voice}-hurt`); } }

// the words of E-0729, written by its final.py and label_work.py: each must have its sound too
const word = f => json(`v6/apps/game/sound/${f}.json`), work = Object.values(word('work')).flatMap(x => Object.values(x));
for (const w of new Set(work)) if (w !== 'quiet') need(`work-${w}`);
for (const c of Object.values(word('covers'))) for (const m of [c.caged, ...Object.values(c.tied)]) { need(`cover-shake-${m}`); need(`cover-burst-${m}`); }
for (const l of Object.values(word('land-beds'))) for (const b of Object.values(l)) need(b);

const lines = o => '{\n' + Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n';
const files = { 'sounds.json': lines(sounds), 'places.json': lines(outPlaces), 'units.json': `{\n"foes":${lines(outUnits.foes).trim()},\n"looks":${lines(outUnits.looks).trim()}\n}\n`, 'SOURCES.json': lines(sources) };
let stale = 0;
if (!CHECK) mkdirSync(join(OUT, 'audio'), { recursive: true });
for (const [f, text] of Object.entries(files)) { const p = join(OUT, f); if (CHECK) { if (!existsSync(p) || readFileSync(p, 'utf8') !== text) { stale++; console.log('stale:', f); } } else writeFileSync(p, text); }
for (const [f, to] of copy) { const a = join(PICKED, f), b = join(OUT, 'audio', to), same = existsSync(b) && readFileSync(a).equals(readFileSync(b)); if (same) continue; if (CHECK) { stale++; console.log('stale: audio/' + to); } else copyFileSync(a, b); }
const kept = new Set(copy.values()); for (const f of existsSync(join(OUT, 'audio')) ? readdirSync(join(OUT, 'audio')) : []) if (!kept.has(f)) console.log('no longer named by any sound:', f);
console.log(`${Object.keys(sounds).length} sounds in ${kept.size} files, ${Object.keys(outPlaces).length} locations, ${Object.keys(outUnits.foes).length} enemies, ${Object.keys(outUnits.looks).length} looks, ${work.length} people at work${unread ? `, ${unread} rooms with no particle read` : ''}${CHECK ? (stale ? `, ${stale} stale` : ', up to date') : ''}`);
process.exit(stale ? 1 : 0);
