// E-0432: E-0403's check.mjs over the union of E-0403's 22 tables and this folder's new ones. quotas = E-0403 quotas.json + this
// folder's quotas-*.json (new types), with D-1218's Weak/Resist on every type and Spirit's weak colour (v5 stage fx.ts EL.Spirit, Claude's pick).
// Per-type rules run on this folder's tables (or the slugs named); the cross-type rules over all 35.
// E-0403 enemy table check (the mercs' table-check.mjs and color-check.mjs rules for enemy rows; notes.md):
//   node check.mjs [slug ...]   per-type rules for the named types (all present when none), then the cross-type rules over every table present.
// Exits 1 on any problem. Prints the set-wide body, gender and tone spread for information (point 288: the mercs' body spread is an inspiration, not a quota).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const OLD = path.join(here, '..', 'E-0403-enemy-art-table-704-rows-22-faction-types-x-16-archetypes-x-normal-and-boss');
const Q = JSON.parse(fs.readFileSync(path.join(OLD, 'quotas.json'), 'utf8'));
for (const f of fs.readdirSync(here).filter(f => /^quotas-.*\.json$/.test(f))) Object.assign(Q.types, JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')));
Q.weakColor.Spirit = '#ffe7a0';
const FACTION_RACE = { 'northern-jarldom': 'northerner', 'western-kingdom': 'westerner', 'eastern-empire': 'easterner', 'southern-isles': 'southerner',
  'wolfkin-tribes': 'wolfkin', 'catfolk-bazaar': 'catkin', 'elven-woods': 'elf', 'dragon-throne': 'dragonkin', 'orc-horde': 'orc' };
const D1218 = JSON.parse(fs.readFileSync(path.join(here, 'd1218-pairs.json'), 'utf8'));
for (const [slug, q] of Object.entries(Q.types)) if (D1218[q.name]) { q.resist = D1218[q.name][0]; q.weak = D1218[q.name][1]; }
const dir = path.join(here, 'table'), odir = path.join(OLD, 'table');
const mine = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)) : [];
const theirs = fs.readdirSync(odir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
const present = mine;
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const T = Object.fromEntries([...theirs.map(s => [s, path.join(odir, s + '.json')]), ...mine.map(s => [s, path.join(dir, s + '.json')])].map(([s, f]) => [s, JSON.parse(fs.readFileSync(f, 'utf8'))]));

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const sd = (s, t) => Math.min(...PERMS.map(p => (dist(s[0][1], t[p[0]][1]) + dist(s[1][1], t[p[1]][1]) + dist(s[2][1], t[p[2]][1])) / 3));

const BODY = { man: ['hunk', 'bara', 'musclegut', 'bear', 'lean', 'mature', 'slender'], woman: ['curvy', 'slender', 'voluptuous', 'athletic', 'thick'] };
const CLOTH = ['military', 'revealing', 'skimpy', 'non-revealing, body-hugging', 'armored', 'skintight', 'non-revealing, plain', 'uniform, plain', 'uniform, body-hugging', 'costume', 'ragged'];
const HUMAN = ['northerner', 'westerner', 'easterner', 'southerner'];
const HERITAGE = ['nordic', 'slavic', 'european', 'roman', 'japanese', 'chinese', 'korean', 'desert', 'beach', 'tribal', 'indian', 'mediterranean'];
const TONES = ['fearsome', 'cool', 'attractive', 'cute'];
const YOUTH = /petite|loli|child|teen|young girl|young boy|hatchling|novice|schoolgirl|pleated skirt|giggl|\bpout|\bapprentice\b|\bkid\b|youngster|\blittle (girl|boy)\b/i;
const MODERN = /zipper|latex|denim|hoodie|t-shirt|tank top|sneaker|lab coat|safety orange|plastic|neon|\bjeans\b|sunglasses/i;
const GOOFY = /goofy|cartoon|silly|comic(al)?\b|derp|googly|dopey|clownish|bumbling|wacky|adorable/i;
const FRIENDLY = /friendly|cheerful|kindly|\bgentle\b|happy|sweet smile|warm smile|welcoming|\bwink|beaming|jolly/i;
const SMILE = /smil|grin|smirk/i, EVIL = /evil|cruel|wicked|cold|thin|predatory|sadistic|vicious|mocking|sneer|savage|hungry|gloating|malicious|venomous|feral|toothy|knowing|triumphant/i;
const RIDER = /\b(riding|rides|rider|riders|mounted|astride|saddled?|steed|on horseback|cavalry)\b/i;
const COVER = /\b(hakama|kimono|robe|robes|skirt|kilt|long tunic|tabard|apron|sarong|hanfu|dhoti|lungi|loincloth flap|front flap)\b/i;
const WORN = /\b(torn|tattered|ragged|frayed|shredded|scorched|slashed|rent|threadbare|moth-eaten)\b/i;
const norm = s => (s ?? '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();

let bad = 0; const out = [];
for (const slug of (only.length ? only : present)) {
  const q = Q.types[slug], rows = T[slug], p = [];
  if (!q) { out.push(`${slug}: not in quotas.json`); bad++; continue; }
  if (!rows) { out.push(`${slug}: no table/${slug}.json`); bad++; continue; }
  if (rows.length !== 32) p.push(`${rows.length} rows, want 32`);
  const seen = new Set();
  for (const a of Q.archetypes) for (const rk of ['normal', 'boss']) if (!rows.some(r => r.archetype === a && r.rank === rk)) p.push(`missing ${a} ${rk}`);
  const members = q.members.map(m => m[0]);
  for (const r of rows) {
    const id = `${r.archetype}/${r.rank}`;
    if (seen.has(id)) p.push(`${id}: twice`); seen.add(id);
    if (r.type !== q.name) p.push(`${id}: type "${r.type}" is not "${q.name}"`);
    for (const f of ['name', 'member', 'race', 'build', 'body', 'face', 'expression', 'archetype_family', 'twist', 'personality', 'clothes', 'details', 'gear', 'item']) if (!r[f] || typeof r[f] !== 'string') p.push(`${id}: no ${f}`);
    if (typeof r.people !== 'boolean') p.push(`${id}: people must be true or false`);
    if (!Number.isFinite(r.height_cm) || r.height_cm < 90 || r.height_cm > 460) p.push(`${id}: height_cm ${r.height_cm} outside 90-460`);
    if (r.member && !members.includes(r.member)) p.push(`${id}: member "${r.member}" not one of ${members.join(', ')}`);
    if (!Array.isArray(r.colors) || r.colors.length !== 3 || r.colors.some(c => !Array.isArray(c) || !/^#[0-9a-f]{6}$/i.test(c[1] ?? ''))) p.push(`${id}: colors must be three [name, "#rrggbb"]`);
    else if (!r.colors.some(c => q.palette.some(s => dist(c[1], s[1]) < 45))) p.push(`${id}: no colour within 45 of a faction swatch`);
    // a faction type is its faction's own forces: every row a person of the faction's one race (D-1103 points 875, 882)
    if (FACTION_RACE[slug] && (!r.people || r.race !== FACTION_RACE[slug])) p.push(`${id}: a ${q.name} row must be a ${FACTION_RACE[slug]} person (race "${r.race}", people ${r.people})`);
    const text = JSON.stringify({ ...r, change: '' });
    if (r.people) {
      if (!['man', 'woman'].includes(r.gender)) p.push(`${id}: a person needs gender man or woman`);
      else if (!BODY[r.gender].includes(r.build)) p.push(`${id}: build "${r.build}" not a ${r.gender}'s body word (${BODY[r.gender].join(', ')})`);
      if (!CLOTH.includes(r.clothing_family)) p.push(`${id}: clothing_family "${r.clothing_family}" not one of the mercs' families`);
      if (HUMAN.includes(r.race)) {
        if (!HERITAGE.includes(r.heritage)) p.push(`${id}: a human row needs heritage (${HERITAGE.join(', ')})`);
        if (!/skin/i.test(r.face ?? '')) p.push(`${id}: a human face line must name the skin`);
      }
      if (/\bcute\b/i.test(text)) p.push(`${id}: "cute" on a person`);
      if (r.tone || r.look) p.push(`${id}: tone and look are for monsters`);
      if (FRIENDLY.test(r.expression ?? '')) p.push(`${id}: friendly expression ("${r.expression.match(FRIENDLY)[0]}"); enemies are never friendly`);
    } else {
      if (r.gender && r.gender !== 'none') p.push(`${id}: a monster has gender none`);
      if (!TONES.includes(r.tone)) p.push(`${id}: tone must be ${TONES.join(' | ')}`);
      if (!/^An? /.test(r.look ?? '')) p.push(`${id}: a monster's look line opens "A ..." and names its aim`);
    }
    if ('bulge' in r) p.push(`${id}: no bulge field on enemies (point 288)`);
    if (SMILE.test(r.expression ?? '') && !EVIL.test(r.expression)) p.push(`${id}: a smile or grin must be an evil one ("${r.expression}"), point 288`);
    if (GOOFY.test(text)) p.push(`${id}: goofy word ("${text.match(GOOFY)[0]}")`);
    if (YOUTH.test(text)) p.push(`${id}: youthful word ("${text.match(YOUTH)[0]}")`);
    if (MODERN.test(text)) p.push(`${id}: modern word ("${text.match(MODERN)[0]}")`);
    if (/\bslaves?\b/i.test([r.name, r.body, r.face, r.clothes, r.details, r.gear, r.look].join(' '))) p.push(`${id}: the word "slave" in a look field (point 245)`);
    if (WORN.test(r.clothes ?? '') && r.clothing_family !== 'ragged') p.push(`${id}: clothes read worn ("${r.clothes.match(WORN)[0]}"); only clothing_family "ragged" wears worn clothes`);
    if (RIDER.test([r.name, r.body, r.clothes, r.gear, r.signature, r.look].join(' '))) p.push(`${id}: a rider or mount ("${[r.name, r.body, r.clothes, r.gear, r.signature, r.look].join(' ').match(RIDER)[0]}"); none anywhere (point 289)`);
    if (slug === 'slavers' && /leather/i.test(text)) p.push(`${id}: "leather" near restraints; say hide (D-0861; leather is allowed only on Ensorcelled thralls, point 291)`);
    if (/\bbrand(ed|s)?\b/i.test([r.body, r.details, r.clothes].join(' ')) && ['ensorcelled-thralls', 'slavers'].includes(slug)) p.push(`${id}: a brand on a thrall (D-0913: brands are out)`);
    if (slug !== 'beasts' && /\b(dogs?|hounds?|mastiffs?|wolfhounds?|puppy|pups?)\b/i.test(text)) p.push(`${id}: a dog or hound outside the Beasts (point 288)`);
    if (r.rank === 'boss' && !r.signature) p.push(`${id}: a boss needs its signature (what no common has)`);
  }
  // the pair: a boss stands 15% or more above its normal; the creature may change
  for (const a of Q.archetypes) {
    const n = rows.find(r => r.archetype === a && r.rank === 'normal'), b = rows.find(r => r.archetype === a && r.rank === 'boss');
    if (n && b && b.height_cm < n.height_cm * 1.15) p.push(`${a}: boss ${b.height_cm} cm under 1.15 x the normal's ${n.height_cm}`);
  }
  // faction mix (point 289): no shares; a minor member about a tenth (at most 5 rows), a bossonly member on bosses only, every member used, mains on most bosses
  for (const [m, role] of q.members) {
    const n = rows.filter(r => r.member === m).length, cap = role === 'minor' ? 5 : 32;
    if (role === 'bossonly' && rows.some(r => r.member === m && r.rank !== 'boss')) p.push(`member "${m}" is for bosses only (point 290)`);
    if (!n) p.push(`member "${m}" unused`); else if (n > cap) p.push(`minor member "${m}" on ${n} rows, at most ${cap}`);
  }
  const mains = q.members.filter(m => m[1] === 'main' || m[1] === 'bossonly').map(m => m[0]), bMain = rows.filter(r => r.rank === 'boss' && mains.includes(r.member)).length;
  if (bMain < 10) p.push(`main members on ${bMain} of 16 bosses, want 10 or more`);
  const ppl = rows.filter(r => r.people);
  for (const g of ['man', 'woman']) { const gs = ppl.filter(r => r.gender === g); const kinds = new Set(gs.map(r => r.build)); if (gs.length >= 6 && kinds.size < 3) p.push(`${g}: only ${kinds.size} body types over ${gs.length} rows`); }
  const fam = {}; for (const r of rows) fam[norm(r.archetype_family)] = (fam[norm(r.archetype_family)] ?? 0) + 1;
  for (const [f, n] of Object.entries(fam)) if (n > 8) p.push(`family "${f}" on ${n} rows, at most 8`);
  const smiles = rows.filter(r => SMILE.test(r.expression ?? '')).length; if (smiles > 3) p.push(`${smiles} smiles or grins, at most 3 (point 288: smiles are rare)`);
  const tw = {}; for (const r of rows) { const k = norm(r.twist); if (tw[k]) p.push(`twist repeated: ${tw[k]} and ${r.archetype}/${r.rank}`); tw[k] = `${r.archetype}/${r.rank}`; }
  if (rows.filter(r => /tongue/i.test(r.expression ?? '')).length > 1) p.push('tongue-out on more than one row');
  if (rows.filter(r => r.tone === 'cute').length > 4) p.push('more than 4 cute monsters (point 298)');
  if (rows.filter(r => r.clothing_family === 'ragged').length > 2) p.push('more than 2 ragged outfits');
  // colours (point 288): a scheme may be shared within the faction (two schemes under 35 apart are one shared scheme) by at most 3 units
  const ok3 = r => r.colors?.length === 3 && r.colors.every(c => /^#[0-9a-f]{6}$/i.test(c?.[1] ?? ''));
  for (const r of rows) if (ok3(r)) {
    const near = rows.filter(o => o !== r && ok3(o) && sd(r.colors, o.colors) < 35);
    if (near.length > 2) p.push(`colours ${r.archetype}/${r.rank} shared with ${near.length} others (${near.map(o => o.archetype + '/' + o.rank).join(', ')}), at most 3 units a scheme`);
  }
  out.push(`${slug}: ${p.length ? p.length + ' problem(s)' : 'ok'}  (${ppl.length} people)`); for (const x of p) out.push('  ' + x);
  if (p.length) bad++;
}
// cross-type: twists unique everywhere; one archetype-and-rank's persona family in at most 4 types (brief rule 3: no one idea per archetype across types)
const all = Object.entries(T).flatMap(([s, rows]) => rows.map(r => [s, r])), cp = [];
const tw = {}; for (const [s, r] of all) { const k = norm(r.twist); if (tw[k] && tw[k][0] !== s) cp.push(`twist repeated across types: ${tw[k].join('/')} and ${s}/${r.archetype}/${r.rank}`); tw[k] = [s, r.archetype, r.rank]; }
const af = {}; for (const [s, r] of all) { const k = `${r.archetype}/${r.rank}/${norm(r.archetype_family)}`; (af[k] ??= []).push(s); }
for (const [k, ss] of Object.entries(af)) if (ss.length > 4) cp.push(`${k}: family in ${ss.length} types (${ss.join(', ')}), at most 4`);
out.push(`across ${Object.keys(T).length} types: ${cp.length ? cp.length + ' problem(s)' : 'ok'}`); for (const x of cp) out.push('  ' + x);
if (cp.length) bad++;
// info: the set-wide spread against the mercs'
const ppl = all.map(([, r]) => r).filter(r => r.people);
for (const g of ['man', 'woman']) {
  const gs = ppl.filter(r => r.gender === g), c = {}; for (const r of gs) c[r.build] = (c[r.build] ?? 0) + 1;
  out.push(`info ${g} (${gs.length}): ` + BODY[g].map(b => `${b} ${gs.length ? Math.round(100 * (c[b] ?? 0) / gs.length) : 0}% (mercs ${Q.mercBodySpread[g][b]}%)`).join(', '));
}
out.push(`info people: ${ppl.filter(r => r.gender === 'man').length} men, ${ppl.filter(r => r.gender === 'woman').length} women`);
const mons = all.map(([, r]) => r).filter(r => !r.people), tc = {}; for (const r of mons) tc[r.tone] = (tc[r.tone] ?? 0) + 1;
out.push(`info monsters (${mons.length}): ${JSON.stringify(tc)}; people ${ppl.length} (point 298 targets: attractive ~15%, cute ~10%; women athletic ~10%)`);
console.log(out.join('\n'));
process.exit(bad ? 1 : 0);
