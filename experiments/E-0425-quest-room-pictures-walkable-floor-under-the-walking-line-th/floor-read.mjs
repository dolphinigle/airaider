// E-0425 step 2, the cheap vision check (never Claude reading the pictures): one lean Haiku call a room, the call of
// tools/particles-read.mjs (`claude -p --model haiku`, stream-json, no tools, settings or MCP), one question about the strip under
// the stage's walking line (0.865 of the height). The image sent is the room's lower part (from 0.55 of the height), at two thirds size,
// transparent pixels on a grey checkerboard, the walking line drawn in red. Answers land in raw/floor/<type>--<enemy>--<room>.json.
//   node floor-read.mjs <locations root> [list of ids: type/enemy/room-slug]      READS=4 parallel calls
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname);
const [root, listFile] = process.argv.slice(2);
const outDir = path.join(here, 'raw/floor');
fs.mkdirSync(outDir, { recursive: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-'));
const crop = path.join(here, 'crop.py');
const ids = listFile ? fs.readFileSync(listFile, 'utf8').split('\n').filter(Boolean)
  : JSON.parse(fs.readFileSync(path.join(here, 'raw/measure.json'), 'utf8')).map((r) => r.id);

const PROMPT = `This is the lower part of a background painting for a side-view 2D game. Characters stand with their feet on the red line and walk left and right along it. Grey-and-white checkerboard means empty, see-through space.

Look at the strip just BELOW the red line, down to the bottom edge. Good: the flat top surface of the ground the characters walk on (floor, earth, rock, planks, sand, grass, snow) carries on below the line, so their feet rest on it. Bad: the ground's top surface ends at or above the line, and below the line you see something else: the ground's front face or edge (a cliff face, a wall, a pier or deck front with posts, a stone lip), water, a pit or darkness, checkerboard, or a heap of rocks or rubble. Characters standing on the line over that would look like they float.

Answer with only JSON: {"floats": true or false, "share": the percent of the line's width where feet would float (0 to 100), "what": "a few words naming what is below the line"}`;

function ask(id) {
  return new Promise((resolve) => {
    const [t, e, r] = id.split('/'), png = path.join(root, t, e, 'cut', r + '.png'), jpg = path.join(work, id.replaceAll('/', '--') + '.jpg');
    execFileSync('python3', [crop, png, jpg]);
    const msg = { type: 'user', message: { role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: fs.readFileSync(jpg).toString('base64') } },
      { type: 'text', text: PROMPT }] } };
    const ch = execFile('claude', ['-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '',
      '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game background paintings and answer with JSON only.'],
      { cwd: work, encoding: 'utf8', timeout: 180000, maxBuffer: 1 << 24 }, (err, out) => {
        fs.rmSync(jpg, { force: true });
        if (err) return resolve({ error: String(err.message || err).slice(0, 200) });
        try {
          const res = out.trim().split('\n').map((l) => JSON.parse(l)).filter((o) => o.type === 'result').at(-1);
          const m = String(res.result).match(/\{[\s\S]*\}/);
          resolve({ ...JSON.parse(m[0]), cost: res.total_cost_usd });
        } catch { resolve({ error: 'no JSON: ' + out.slice(-200) }); }
      });
    ch.stdin.on('error', () => {}); ch.stdin.end(JSON.stringify(msg) + '\n');
  });
}

const queue = ids.filter((id) => !fs.existsSync(path.join(outDir, id.replaceAll('/', '--') + '.json')));
let spent = 0, done = 0, bad = 0; const total = queue.length;
await Promise.all(Array.from({ length: +(process.env.READS || 4) }, async () => {
  while (queue.length) {
    const id = queue.shift();
    let a = await ask(id);
    if (a.error) a = await ask(id); // one retry (a timeout or a rate limit)
    if (a.error) { console.log('fail', id, a.error); continue; }
    spent += a.cost || 0; done++; if (a.floats === true) bad++;
    fs.writeFileSync(path.join(outDir, id.replaceAll('/', '--') + '.json'), JSON.stringify({ id, ...a }));
    if (done % 25 === 0 || a.floats === true) console.log(done + '/' + total, '$' + spent.toFixed(3), 'floats', bad, id, a.share, a.what);
  }
}));
fs.rmSync(work, { recursive: true, force: true });
console.log('done', done, 'of', total, '$' + spent.toFixed(3), 'floats', bad);
