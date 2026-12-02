// The central particle system's vision read (D-1103 points 228-229, 231; v5/src/web/stage/particles.js):
// once per image, a cheap vision model (Haiku, through the Claude CLI on the subscription) lists the image's particle sources;
// code checks them, and the answer is saved beside the image as <image>.particles.json. No AI runs while the game plays.
// Always a CHEAP model (D-1103 point 233): Haiku here; in the shipped game the provider's cheapest vision model, never the quest-text model.
// Cost (measured, E-0398): one read $0.0037 at API rates; our prompt ~1k tokens, the image ~1.5k, the CLI's own overhead ~49k (mostly cached),
// the answer ~1.1k (745 of it thinking). At scale (thousands of images): call the API directly (no CLI overhead), cache the fixed prompt,
// no thinking; the type lines stay, they are what tells a torch from a lit window (D-1103 point 240).
// The lean call (E-0398 v34): the gridded image goes inline to `claude -p --model haiku` as a stream-json message, with no tools,
// no settings, no MCP and a one-line system prompt: ~3.6k tokens, ~$0.0013 and ~8 s a read (was ~49k tokens through the Read tool).
//   node tools/particles-read.mjs <kind> <image.png>... | --list <file of paths>     kind: "room background" | "prop on a transparent background" (D-1103 point 283; older props were on magenta)
//     | "character sprite" | "prop sheet: ..." (a curio sheet, read once for its four cells; the cutter maps the sources to each cut)
// An image that already has its .particles.json is skipped. READS=n sets how many run at once (default 4: they wait on the network).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const Particles = require('../v5/src/web/stage/particles.js');
const luna = process.env.AIRAIDER_VISION === 'luna' || Boolean(process.env.CODEX_THREAD_ID);
const vision = fileURLToPath(new URL('./art_vision.py', import.meta.url));
const system = 'You locate particle-effect sources in game images and answer with JSON only.';

const [kind, ...rest] = process.argv.slice(2);
const imgs = (rest[0] === '--list' ? fs.readFileSync(rest[1], 'utf8').split('\n').filter(Boolean) : rest).map((f) => path.resolve(f));
if (!kind || !imgs.length) { console.error('usage: node tools/particles-read.mjs <kind> <image.png>...'); process.exit(2); }
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'particles-read-'));

// 1. a gridded copy: lines every tenth, numbered 0-10 (E-0396's method for reading points)
const GRID = `
import sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src)
if im.mode in ('RGBA', 'LA', 'P'):
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im.convert('RGBA')); im = bg  # a cut-out prop on mid grey
im = im.convert('RGB'); W, H = im.size
s = 1400 / max(W, H)
im = im.resize((round(W * s), round(H * s))); W, H = im.size
d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: f = ImageFont.load_default()
for i in range(11):
    x, y = round(i * (W - 1) / 10), round(i * (H - 1) / 10)
    d.line([(x, 0), (x, H)], fill=(0, 255, 255), width=2); d.line([(0, y), (W, y)], fill=(0, 255, 255), width=2)
    for (tx, ty) in [(x + 4, 4), (x + 4, H - 28)]: d.text((tx, ty), str(i), fill=(0, 255, 255), font=f, stroke_width=3, stroke_fill=(0, 0, 0))
    for (tx, ty) in [(4, y + 2), (W - 30, y + 2)]: d.text((tx, ty), str(i), fill=(0, 255, 255), font=f, stroke_width=3, stroke_fill=(0, 0, 0))
im.save(out, quality=85)
`;
const gridPy = path.join(work, 'grid.py'); fs.writeFileSync(gridPy, GRID);

// 2. the code check: a real type, inside the image, a sensible size; a glowing point source must sit on a bright or warm pixel
const STATS = `
import sys, json
from PIL import Image
im = Image.open(sys.argv[1])
if im.mode in ('RGBA', 'LA', 'P'):
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im.convert('RGBA')); im = bg
im = im.convert('RGB'); W, H = im.size
out = []
for b in json.loads(sys.argv[2]):
    x0, y0 = max(0, int((b[0] - b[2] / 2) * W)), max(0, int((b[1] - b[3] / 2) * H))
    x1, y1 = min(W, int((b[0] + b[2] / 2) * W) + 2), min(H, int((b[1] + b[3] / 2) * H) + 2)
    px = list(im.crop((x0, y0, x1, y1)).resize((16, 16)).getdata())
    lum = max(0.2126 * r + 0.7152 * g + 0.0722 * bb for r, g, bb in px) / 255
    mag = sum(1 for r, g, bb in px if r > 220 and bb > 220 and g < 60) / len(px)
    warm = max((r - bb) / 255 if r > 170 else 0 for r, g, bb in px)  # a flame, an ember, a lit window: bright red-orange-yellow
    sat = max((max(r, g, bb) - min(r, g, bb)) / 255 if max(r, g, bb) > 150 else 0 for r, g, bb in px)  # a glowing crystal or mushroom
    out.append([round(lum, 3), round(mag, 3), round(warm, 3), round(sat, 3)])
print(json.dumps(out))
`;
const statsPy = path.join(work, 'stats.py'); fs.writeFileSync(statsPy, STATS);

function check(img, sources) {
  const kept = [], dropped = [];
  // the strength (D-1103 point 259): 1 faint, 2 normal, 3 bright; anything else is read as normal
  for (const s of sources) s.strength = [1, 2, 3].includes(Math.round(+s.strength)) ? Math.round(+s.strength) : 2;
  const ok0 = sources.filter((s) => {
    const why = !Particles.TYPES[s.type] ? 'unknown type'
      : /^prop/.test(kind) && ['fireflies', 'leaves', 'motes', 'mist', 'ash', 'snow', 'petals', 'flock', 'rays'].includes(s.type) ? 'an ambient room effect on a prop' : ![s.x, s.y, s.w, s.h].every((v) => typeof v === 'number' && v >= 0 && v <= 1) ? 'out of the image'
      : s.w * s.h > 0.6 ? 'too large' : !/^#[0-9a-f]{6}$/i.test(s.color || '') ? 'bad colour' : '';
    if (why) dropped.push({ ...s, why });
    return !why;
  });
  if (!ok0.length) return { kept, dropped };
  const st = JSON.parse(execFileSync('python3', ['-I', statsPy, img, JSON.stringify(ok0.map((s) => [s.x, s.y, Math.max(s.w, 0.02), Math.max(s.h, 0.02)]))], { encoding: 'utf8' }));
  ok0.forEach((s, i) => {
    const [lum, mag, warm, sat] = st[i], T = Particles.TYPES[s.type];
    const fiery = ['flame', 'embers', 'window', 'lava'].includes(s.type), cool = ['magic', 'fungi'].includes(s.type);
    const why = mag > 0.9 && !T.area ? 'on the empty background'
      : fiery && (warm < 0.45 || lum < 0.55) ? 'no bright warm pixel there'
      : cool && (sat < 0.4 || lum < 0.45) ? 'no bright coloured pixel there'
      : s.type === 'glint' && lum < 0.6 ? 'no bright shine there' : '';
    if (why) dropped.push({ ...s, why }); else kept.push(s);
  });
  return { kept, dropped };
}

function ask(img) {
  return new Promise((resolve) => {
    const grid = path.join(work, path.basename(img).replace(/\.\w+$/, '') + '-grid.jpg');
    execFileSync('python3', ['-I', gridPy, img, grid]);
    if (luna) {
      const ch = execFile('python3', [vision, system, grid], { encoding: 'utf8', timeout: 190000 }, (err, out) => {
        fs.rmSync(grid, { force: true });
        if (err) return resolve({ error: String(err.message || err).slice(-200) });
        try { resolve(JSON.parse(out.match(/\{[\s\S]*\}/)[0])); }
        catch { resolve({ error: 'no JSON: ' + out.slice(-200) }); }
      });
      ch.stdin.on('error', () => {}); ch.stdin.end(Particles.READ_PROMPT(kind));
      return;
    }
    const msg = { type: 'user', message: { role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: fs.readFileSync(grid).toString('base64') } },
      { type: 'text', text: Particles.READ_PROMPT(kind) }] } };
    // run outside the repo with no tools, settings or MCP, so nothing but the image and the prompt is sent; Haiku is the cheap reader
    const ch = execFile('claude', ['-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '',
      '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You locate particle-effect sources in game images and answer with JSON only.'],
      { cwd: work, encoding: 'utf8', timeout: 180000, maxBuffer: 1 << 24 }, (err, out) => {
        fs.rmSync(grid, { force: true });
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

const queue = imgs.filter((f) => !fs.existsSync(f.replace(/\.\w+$/, '.particles.json')));
let spent = 0, done = 0; const total = queue.length;
await Promise.all(Array.from({ length: +(process.env.READS || 4) }, async () => {
  while (queue.length) {
    const img = queue.shift(), out = img.replace(/\.\w+$/, '.particles.json');
    let a = await ask(img);
    if (a.error) a = await ask(img); // one retry (a timeout or a rate limit)
    if (a.error) { console.log('fail', path.basename(img), a.error); continue; }
    spent += a.cost || 0; done++;
    const { kept, dropped } = check(img, a.sources || []);
    fs.writeFileSync(out, JSON.stringify({ _doc: `Particle sources read by ${luna ? 'Luna' : 'Haiku'} (tools/particles-read.mjs, kind "${kind}"), checked by code; x/y centre, w/h size, fractions of the image; strength 1 faint, 2 normal, 3 bright.`, sources: kept, dropped }, null, 1));
    console.log('ok', done + '/' + total, '$' + spent.toFixed(3), path.basename(img), kept.map((s) => s.type).join(' ') || '(none)', dropped.length ? `dropped ${dropped.length}: ${dropped.map((d) => d.type + ' ' + d.why).join('; ')}` : '');
  }
}));
fs.rmSync(work, { recursive: true, force: true });
