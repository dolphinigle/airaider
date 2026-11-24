// E-0398 v35: every room and curio sheet read again for the sources' strength (D-1103 point 259: "yes it should have brightness").
// The read prompt (docs/design/particles.js READ_PROMPT) now asks each source's strength, 1 faint, 2 normal, 3 bright. For each
// location type: the old reads are kept beside the new as <image>.particles-v1.json (rooms in cut/, sheets in raw/), the rooms and
// sheets are read again with tools/particles-read.mjs (the lean Haiku call), and bulk.py maps the sheet reads onto the curio cuts.
// Never views an image (D-1103 point 242). A type already redone has bulk/<type>/restrength; a rerun picks up where it stopped.
//   node restrength.mjs            READS=n (default 6) reads at once
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const read = path.join(here, '../../tools/particles-read.mjs');
const SHEET = 'prop sheet: four separate game props in a 2 × 2 grid on a plain grey background (each row is one prop, unopened in the left cell and opened in the right cell; a person in a cell gets their own breath source)';
const run = (cmd, args) => execFileSync(cmd, args, { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26, env: { ...process.env, READS: process.env.READS || '6' } });
const log = (m) => { const l = `${new Date().toISOString()} ${m}`; console.log(l); fs.appendFileSync(path.join(here, 'bulk', 'restrength.log'), l + '\n'); };
let spent = 0;
for (const t of fs.readdirSync(path.join(here, 'bulk')).filter((f) => fs.existsSync(path.join(here, 'bulk', f, 'done')))) {
  const d = path.join(here, 'bulk', t);
  if (fs.existsSync(path.join(d, 'restrength'))) continue;
  // keep the old reads (once): rooms in cut/, sheets in raw/
  for (const e of fs.readdirSync(d).filter((f) => fs.statSync(path.join(d, f)).isDirectory())) {
    for (const [sub, pre] of [['cut', 'room-'], ['raw', 'sheet-']]) {
      const dir = path.join(d, e, sub); if (!fs.existsSync(dir)) continue;
      for (const f of fs.readdirSync(dir)) if (f.startsWith(pre) && f.endsWith('.particles.json') && !fs.existsSync(path.join(dir, f.replace('.particles.json', '.particles-v1.json')))) fs.renameSync(path.join(dir, f), path.join(dir, f.replace('.particles.json', '.particles-v1.json')));
    }
  }
  try {
    for (const [what, kind] of [['rooms', 'room background'], ['sheets', SHEET]]) {
      const list = path.join(d, `todo-${what}.txt`);
      fs.writeFileSync(list, run('python3', ['bulk.py', 'list', t, what]));
      if (!fs.readFileSync(list, 'utf8').trim()) { log(`${t}: ${what}: nothing to read`); continue; }
      const r = run('node', [read, kind, '--list', list]), last = r.trim().split('\n').filter((l) => l.startsWith('ok')).at(-1) || '';
      spent += +(last.match(/\$([\d.]+)/)?.[1] || 0);
      log(`${t}: ${what}: ${r.split('\n').filter((l) => l.startsWith('ok')).length} ok, ${r.split('\n').filter((l) => l.startsWith('fail')).length} failed`);
    }
    log(`${t}: map\n` + run('python3', ['bulk.py', 'map', t]).trim());
    fs.writeFileSync(path.join(d, 'restrength'), new Date().toISOString());
  } catch (e) { log(`${t}: ERROR ${String(e.message || e).split('\n')[0].slice(0, 200)}`); }
}
log(`restrength pass over, about $${spent.toFixed(2)} this pass`);
