// E-0398 v34 (D-1103 points 247, 249: "classify locations to outdoors, indoors, and sheltered"): marks every room of every LOCATION
// file with its cover (rooms[].cover: outdoor, sheltered or indoor; it replaces the old rooms[].indoor), read from its look by Haiku
// (one text-only call a LOCATION, the cheap model), then checked against the drawn room's keyed sky share
// (bulk/<type>/<enemy>/cut/report.json) where it exists. Outdoor: open sky over the walking ground. Sheltered: a roof or rock overhead
// that lets the weather in (drips, blown snow). Indoor: closed in, the weather only through its windows. Files already marked are skipped.
//   node curios/indoor.mjs [type-slug]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
const here = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const only = process.argv[2];
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'indoor-'));
const jobs = [];
for (const t of fs.readdirSync(path.join(here, 'curios/out'))) {
  if (only && t !== only) continue;
  for (const f of fs.readdirSync(path.join(here, 'curios/out', t))) {
    const p = path.join(here, 'curios/out', t, f), d = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (d.rooms.every((r) => ['outdoor', 'sheltered', 'indoor'].includes(r.cover))) continue;
    jobs.push({ t, e: f.replace('.json', ''), p, d });
  }
}
const ask = (d) => new Promise((res) => {
  const list = d.rooms.map((r, i) => `${i + 1}. ${r.name}: ${r.look}`).join('\n');
  const prompt = `These are the rooms of one place in a 2D side-view fantasy game (${d.location}, a ${d.locationType} place). For each room, say how it is covered, which decides what the weather does there. "outdoor": open sky over the walking ground (a courtyard, a street, a deck, a clearing, a rooftop, a roofless ruin): the rain falls on it. "sheltered": a roof or rock overhead that lets the weather in (a hall with holes in its roof, a cave mouth, a porch, a lean-to, an open-sided shed or market, a mine entrance, a gatehouse passage): rain drips through, snow blows in. "indoor": closed in under a sound roof or deep rock (a hall, a cellar, a deep cave, a mine tunnel, a cabin, a cabin of a ship): the weather shows only through its windows. Answer with only a JSON array of ${d.rooms.length} strings, each "outdoor", "sheltered" or "indoor", in order.\n\n${list}`;
  const ch = execFile('claude', ['-p', '--model', 'haiku', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'text',
    '--system-prompt', 'You classify game rooms and answer with JSON only.'], { cwd: work, encoding: 'utf8', timeout: 120000 }, (err, out) => {
    if (err) return res(null);
    try { const a = JSON.parse(out.match(/\[[\s\S]*\]/)[0]); res(a.length === d.rooms.length && a.every((x) => ['outdoor', 'sheltered', 'indoor'].includes(x)) ? a : null); } catch { res(null); }
  });
  ch.stdin.end(prompt);
});
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let ok = 0, bad = 0; const flags = [];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (jobs.length) {
    const j = jobs.shift();
    let a = await ask(j.d); if (!a) a = await ask(j.d);
    if (!a) { bad++; console.log('fail', j.t, j.e); continue; }
    j.d.rooms.forEach((r, i) => { r.cover = a[i]; delete r.indoor; });
    fs.writeFileSync(j.p, JSON.stringify(j.d, null, 2) + '\n');
    ok++;
    const rp = path.join(here, 'bulk', j.t, j.e, 'cut', 'report.json');
    if (fs.existsSync(rp)) {
      const rep = JSON.parse(fs.readFileSync(rp, 'utf8')).rooms;
      for (const r of j.d.rooms) {
        const sk = rep[`room-${slug(r.name)}.png`]?.sky_share;
        if (sk == null) continue;
        if (r.cover === 'indoor' && sk > 0.2) flags.push(`${j.t}/${j.e} "${r.name}" marked indoor, but ${Math.round(sk * 100)}% of its picture is sky`);
        if (r.cover === 'outdoor' && sk < 0.01) flags.push(`${j.t}/${j.e} "${r.name}" marked outdoor, but no sky was drawn`);
      }
    }
  }
}));
fs.rmSync(work, { recursive: true, force: true });
const n = { outdoor: 0, sheltered: 0, indoor: 0 }; for (const t of fs.readdirSync(path.join(here, 'curios/out'))) for (const f of fs.readdirSync(path.join(here, 'curios/out', t))) for (const r of JSON.parse(fs.readFileSync(path.join(here, 'curios/out', t, f), 'utf8')).rooms) n[r.cover] = (n[r.cover] || 0) + 1;
console.log(`marked ${ok} LOCATIONs, ${bad} failed; rooms ${JSON.stringify(n)}; ${flags.length} disagree with the drawn sky:`);
for (const f of flags) console.log('  ' + f);
