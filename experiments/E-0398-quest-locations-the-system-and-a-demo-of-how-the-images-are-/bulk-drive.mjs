// E-0398 version 34: drives the bulk run overnight, one pass a call (run it in a loop).
// For each location type: once Claude has spot-checked its designs (bulk/<type>/approved exists), submit its batches; poll;
// when every batch is saved, cut and key (bulk.py cut), read the particles of every room and sheet with Haiku, map the sheet reads
// onto the cuts (bulk.py map), and mark it done (bulk/<type>/done). Never views an image (D-1103 point 242).
//   node bulk-drive.mjs            (one pass)      while node bulk-drive.mjs; do sleep 300; done
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const read = path.join(here, '../../tools/particles-read.mjs');
const SHEET = 'prop sheet: four separate game props in a 2 × 2 grid on a plain grey background (each row is one prop, unopened in the left cell and opened in the right cell; a person in a cell gets their own breath source)';
const run = (cmd, args) => execFileSync(cmd, args, { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26 });
const log = (m) => { const l = `${new Date().toISOString()} ${m}`; console.log(l); fs.appendFileSync(path.join(here, 'bulk', 'drive.log'), l + '\n'); };
fs.mkdirSync(path.join(here, 'bulk'), { recursive: true });
const types = JSON.parse(fs.readFileSync(path.join(here, 'curios/input.json'), 'utf8'));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let busy = false;
for (const t of Object.keys(types).map(slug)) {
  const d = path.join(here, 'bulk', t), has = (f) => fs.existsSync(path.join(d, f));
  if (!has('approved') || has('done')) continue;
  busy = true;
  try { // one type's failure never stops the others (v34: an empty read list threw and stalled every type after it)
  if (!has('batches.json')) { log(`${t}: submit\n` + run('node', ['bulk.mjs', 'submit', t])); continue; }
  const out = run('node', ['bulk.mjs', 'poll', t]);
  log(`${t}: poll ${out.trim().split('\n').at(-1)}`);
  if (!/open batches 0/.test(out)) continue;
  log(`${t}: cut\n` + run('python3', ['bulk.py', 'cut', t]));
  for (const [what, kind] of [['rooms', 'room background'], ['sheets', SHEET]]) {
    const list = path.join(d, `todo-${what}.txt`);
    const todo = run('python3', ['bulk.py', 'list', t, what]);
    fs.writeFileSync(list, todo);
    if (!todo.trim()) { log(`${t}: read ${what}: nothing to read`); continue; }
    const r = run('node', [read, kind, '--list', list]);
    log(`${t}: read ${what}: ${r.split('\n').filter((l) => l.startsWith('ok')).length} ok, ${r.split('\n').filter((l) => l.startsWith('fail')).length} failed; ${r.trim().split('\n').at(-1).slice(0, 80)}`);
  }
  log(`${t}: map\n` + run('python3', ['bulk.py', 'map', t]));
  fs.writeFileSync(path.join(d, 'done'), new Date().toISOString());
  log(`${t}: done`);
  } catch (e) { log(`${t}: ERROR ${String(e.message || e).split('\n')[0].slice(0, 200)}`); }
}
process.exit(busy ? 0 : 3); // 3: nothing left to drive
