// E-0398 v34 (D-1103 point 247: "do mark indoor/outdoor"): marks every room of every LOCATION file indoor or outdoor
// (rooms[].indoor), read from its look by Haiku (one text-only call a LOCATION, the cheap model), then checked against the drawn
// room's keyed sky share (bulk/<type>/<enemy>/cut/report.json) where it exists. Indoor: under a roof or rock, no open sky over the
// walking ground (weather shows only through its windows). Files that already have every mark are skipped.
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
    if (f === 'slavers.json' && !process.env.SLAVERS) continue; // its agent is still writing it
    const p = path.join(here, 'curios/out', t, f), d = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (d.rooms.every((r) => typeof r.indoor === 'boolean')) continue;
    jobs.push({ t, e: f.replace('.json', ''), p, d });
  }
}
const ask = (d) => new Promise((res) => {
  const list = d.rooms.map((r, i) => `${i + 1}. ${r.name}: ${r.look}`).join('\n');
  const prompt = `These are the rooms of one place in a 2D side-view fantasy game (${d.location}, a ${d.locationType} place). For each room, say whether it is indoors: under a roof, a ceiling or rock, with no open sky over the walking ground (a hall, a cellar, a cave, a mine tunnel, a covered market). A courtyard, a street, a deck, a clearing, a rooftop or a ruin open to the sky is outdoors. Answer with only a JSON array of ${d.rooms.length} booleans, true for indoors, in order.\n\n${list}`;
  const ch = execFile('claude', ['-p', '--model', 'haiku', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'text',
    '--system-prompt', 'You classify game rooms and answer with JSON only.'], { cwd: work, encoding: 'utf8', timeout: 120000 }, (err, out) => {
    if (err) return res(null);
    try { const a = JSON.parse(out.match(/\[[\s\S]*\]/)[0]); res(a.length === d.rooms.length && a.every((x) => typeof x === 'boolean') ? a : null); } catch { res(null); }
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
    j.d.rooms.forEach((r, i) => { r.indoor = a[i]; });
    fs.writeFileSync(j.p, JSON.stringify(j.d, null, 2) + '\n');
    ok++;
    const rp = path.join(here, 'bulk', j.t, j.e, 'cut', 'report.json');
    if (fs.existsSync(rp)) {
      const rep = JSON.parse(fs.readFileSync(rp, 'utf8')).rooms;
      for (const r of j.d.rooms) {
        const sk = rep[`room-${slug(r.name)}.png`]?.sky_share;
        if (sk == null) continue;
        if (r.indoor && sk > 0.2) flags.push(`${j.t}/${j.e} "${r.name}" marked indoor, but ${Math.round(sk * 100)}% of its picture is sky`);
        if (!r.indoor && sk < 0.01) flags.push(`${j.t}/${j.e} "${r.name}" marked outdoor, but no sky was drawn`);
      }
    }
  }
}));
fs.rmSync(work, { recursive: true, force: true });
console.log(`marked ${ok} LOCATIONs, ${bad} failed; ${flags.length} disagree with the drawn sky:`);
for (const f of flags) console.log('  ' + f);
