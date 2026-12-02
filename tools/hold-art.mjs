// The hold's placeholder pack (build plan WP3): copies the E-0428 slice's cut art into the game's names under v5/public/img/hold (a
// gitignored link to airaider-assets/hold), as WebP, and writes anchors.json from the slice's stair reads. A file already there is kept
// (the full set, E-0430, wins); --force overwrites. The slice draws three buildings (Dormitory, Kitchen, Smithy) in one place each, so
// each room picture serves both places.
//   node tools/hold-art.mjs [--force]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SLICE = fs.readdirSync(path.join(ROOT, 'experiments')).find(d => d.startsWith('E-0428-'));
const CUT = path.join(ROOT, 'experiments', SLICE, 'cut'), DATA = path.join(ROOT, 'experiments', SLICE, 'page', 'data.json');
const OUT = path.join(ROOT, 'v5', 'public', 'img', 'hold');
const force = process.argv.includes('--force');

const have = new Map(fs.readdirSync(CUT).map(f => [f.replace(/\.(png|jpg|webp)$/, ''), f]));
const pairs = []; // [source file, game key]
const add = (from, to) => { const f = have.get(from); if (f) pairs.push([f, to]); else console.warn(`missing in the slice: ${from}`); };
for (const b of ['dormitory', 'kitchen', 'smithy']) for (let t = 1; t <= 6; t++) {
  for (const p of ['above', 'below']) add(`room-${b}-t${t}`, `rooms/${b}-${p}-t${t}`);
  add(`chibi-${b}-t${t}`, `chibi/${b}-t${t}`);
}
for (let t = 1; t <= 6; t++) {
  add(`stairs12-${t}`, `parts/stairs-above-t${t}`); add(`stairs12-${t + 6}`, `parts/stairs-below-t${t}`);
  for (const p of ['above', 'below']) { add(`pillars6-${p}-${t}`, `parts/pillar-${p}-t${t}`); add(`corridor6-${p}-${t}`, `parts/corridor-${p}-t${t}`); }
  add(`roof6-${t}`, `parts/roof-t${t}`);
  ['roof', 'upper', 'ground', 'below'].forEach((k, row) => add(`edges-${row * 6 + t}`, `parts/edge-${k}-t${t}`));
}
for (let s = 1; s <= 4; s++) { add(`dirtwalk-${s}`, `parts/dirtwalk-s${s}`); add(`pano-s${s}`, `pano/plains-s${s}`); }
add('open-t1', 'open/open-above'); add('open-t2', 'open/open-below');
for (let n = 1; n <= 12; n++) add(`decor-${n}`, `decor/decor-${n}`);

const todo = pairs.filter(([, to]) => force || !fs.existsSync(path.join(OUT, `${to}.webp`)));
for (const [, to] of todo) fs.mkdirSync(path.dirname(path.join(OUT, to)), { recursive: true });
// one Python run converts them all (a cut-out keeps its alpha; a room is opaque)
const PY = `
import sys, json
from PIL import Image
for src, dst in json.loads(sys.stdin.read()):
    im = Image.open(src); im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
    im.save(dst, 'WEBP', quality=88, method=4)
`;
if (todo.length) execFileSync('python3', ['-c', PY], { input: JSON.stringify(todo.map(([f, to]) => [path.join(CUT, f), path.join(OUT, `${to}.webp`)])), stdio: ['pipe', 'inherit', 'inherit'] });

// the stair reads: data.json's anchor-stairs12-k, under the game's keys (rows already there kept unless --force)
const dims = JSON.parse(fs.readFileSync(DATA, 'utf8')).dims, af = path.join(OUT, 'anchors.json');
const anchors = fs.existsSync(af) ? JSON.parse(fs.readFileSync(af, 'utf8')) : {};
let rows = 0;
for (let k = 1; k <= 12; k++) {
  const key = `parts/stairs-${k <= 6 ? 'above' : 'below'}-t${k <= 6 ? k : k - 6}`, a = dims[`anchor-stairs12-${k}`];
  if (a && (force || !anchors[key])) { anchors[key] = a; rows++; }
}
fs.writeFileSync(af, JSON.stringify(anchors, null, 1));
console.log(`${todo.length} of ${pairs.length} pictures written (${pairs.length - todo.length} kept), ${rows} stair anchors -> ${OUT}`);
