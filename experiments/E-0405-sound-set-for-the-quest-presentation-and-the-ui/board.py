# E-0405: writes board.html, the sound board, from sounds.json and the files in /home/irvan/airaider-assets/sound/picked/.
# Every sound is embedded as a base64 data string, so the page is one self-contained file. Run: python3 board.py
import base64, html, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
PICKED = '/home/irvan/airaider-assets/sound/picked/'
LIMIT = 15 * 1024 * 1024

SECTIONS = [
    ('fight', 'Fights', 'Hits by material, with a tier layer under them; swings, shots, casts by element, statuses, kills, cries and the boss.'),
    ('check', 'Checks', 'The skill check at a curio: the step up, the roll, pass or fail, and what it opens and drops.'),
    ('walk', 'Walk and world', 'Footsteps by ground, the ambience loop of each location type, the weather over it, and fire.'),
    ('home', 'The board and home', 'Sending a squad out and bringing it home.'),
    ('ui', 'The UI', 'The interface everywhere else.'),
]

def short_source(path):
    p = path.replace('/home/irvan/airaider-assets/sound/', '')
    if p.startswith('kenney-'):
        pack, _, name = p.partition('/Audio/')
        return f'{pack.replace("kenney-", "Kenney ").replace("-", " ")} / {name}'
    if p.startswith('sonniss-extra/') or p.startswith('sonniss-lib/'):
        _, year, rest = p.split('/', 2)
        pack, _, name = rest.partition('/')
        return f'Sonniss {year}: {pack} / {name}'
    p = p.replace('sonniss-gdc2026/', '')
    pack, _, name = p.partition('/')
    return f'Sonniss: {pack} / {name}'

def main():
    rows = json.load(open(os.path.join(HERE, 'sounds.json')))
    data = {}
    for r in rows:
        with open(PICKED + r['file'], 'rb') as f:
            data[r['file']] = base64.b64encode(f.read()).decode('ascii')
    events = {}
    for r in rows:
        events.setdefault((r['section'], r['event']), []).append(r)

    parts = []
    for key, title, blurb in SECTIONS:
        evs = [(e, takes) for (s, e), takes in events.items() if s == key]
        n = sum(len(t) for _, t in evs)
        parts.append(f'<section id="{key}"><h2>{title} <span class="count">{len(evs)} events · {n} files</span></h2><p class="blurb">{html.escape(blurb)}</p><div class="rows">')
        for ev, takes in evs:
            uses = []
            for t in takes:
                if t['use'] not in uses:
                    uses.append(t['use'])
            loop = any(t['loop'] for t in takes)
            btns = []
            tag = lambda i, t: ('candidate ' + t['candidate']) if t.get('candidate') else str(i)
            for i, t in enumerate(takes, 1):
                v = t['vary']
                label = 'loop' if t['loop'] else f'{t["seconds"]:.2f} s'
                btns.append(
                    f'<button class="play" data-file="{t["file"]}" data-loop="{1 if t["loop"] else 0}" '
                    f'data-p="{v["pitch"][0]},{v["pitch"][1]}" data-v="{v["volume"][0]},{v["volume"][1]}" '
                    f'aria-label="Play {html.escape(ev)} {tag(i, t)}"><span class="tri" aria-hidden="true"></span>'
                    f'<span class="tn">{tag(i, t)}</span><span class="tl">{label if not t["loop"] else str(round(t["seconds"])) + " s loop"}</span></button>')
            srcs = ''.join(
                f'<li><span class="tn">{tag(i, t)}</span> {html.escape(short_source(t["source"]))} '
                f'<span class="meta">· {t["seconds"]:.2f} s · pitch {t["vary"]["pitch"][0]}-{t["vary"]["pitch"][1]} · vol {t["vary"]["volume"][0]}-{t["vary"]["volume"][1]}</span></li>'
                for i, t in enumerate(takes, 1))
            looptoggle = (f'<label class="looptog"><input type="checkbox" class="loopbox" checked> loop</label>' if loop else '')
            parts.append(
                f'<div class="row{" amb" if loop else ""}"><div class="head"><code class="ev">{html.escape(ev)}</code>'
                + ('<span class="new">new: pick one</span>' if any(t.get('candidate') for t in takes) else '') +
                f'<span class="use">{html.escape(" / ".join(uses))}</span></div>'
                f'<div class="ctl">{"".join(btns)}{looptoggle}<span class="last" aria-live="polite"></span></div>'
                f'<ul class="src">{srcs}</ul></div>')
        parts.append('</div></section>')

    nav = ''.join(f'<a href="#{k}">{t}</a>' for k, t, _ in SECTIONS)
    total = len(rows)
    page = TEMPLATE.replace('%NAV%', nav).replace('%BODY%', '\n'.join(parts)).replace('%TOTAL%', str(total)) \
        .replace('%EVENTS%', str(len(events))).replace('%DATA%', json.dumps(data))
    out = os.path.join(HERE, 'board.html')
    with open(out, 'w') as f:
        f.write(page)
    size = os.path.getsize(out)
    print(f'board.html {size / 1024 / 1024:.2f} MB, {total} files, {len(events)} events')
    assert size < LIMIT, 'over 15 MB: embed the one-shots and the first 12 s of each ambience'

TEMPLATE = r'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quest Sound Board</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root {
  --bg: #f6f5f2; --surface: #ffffff; --surface-2: #efede8; --text: #1d1c1a; --muted: #6a675f; --line: #dedad2;
  --accent: #2f5fd0; --accent-text: #ffffff; --accent-soft: #e3eaf9; --playing: #c2410c;
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #151514; --surface: #1f1e1c; --surface-2: #2a2926; --text: #ecebe7; --muted: #a29e95; --line: #35332f;
    --accent: #7ea2f2; --accent-text: #0f1420; --accent-soft: #233154; --playing: #fb923c;
    color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --bg: #151514; --surface: #1f1e1c; --surface-2: #2a2926; --text: #ecebe7; --muted: #a29e95; --line: #35332f;
  --accent: #7ea2f2; --accent-text: #0f1420; --accent-soft: #233154; --playing: #fb923c;
  color-scheme: dark;
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--bg); color: var(--text); font: 15px/1.5 Inter, system-ui, sans-serif; }
.wrap { max-width: 980px; margin: 0 auto; padding: 0 16px 64px; }
header { position: sticky; top: 0; z-index: 5; background: var(--bg); border-bottom: 1px solid var(--line); }
header .wrap { padding-top: 14px; padding-bottom: 12px; display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; }
h1 { font-size: 20px; margin: 0; font-weight: 700; letter-spacing: -0.01em; }
.sub { color: var(--muted); font-size: 13px; }
.tools { margin-left: auto; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.tools label { font-size: 13px; color: var(--muted); display: flex; align-items: center; gap: 6px; }
.tools input[type=range] { width: 110px; accent-color: var(--accent); }
.btn { font: inherit; font-size: 13px; font-weight: 500; border: 1px solid var(--line); background: var(--surface); color: var(--text); border-radius: 8px; padding: 6px 10px; cursor: pointer; min-height: 34px; }
.btn:hover { border-color: var(--accent); }
nav { display: flex; flex-wrap: wrap; gap: 6px; width: 100%; }
nav a { font-size: 13px; color: var(--text); text-decoration: none; padding: 3px 10px; border-radius: 999px; background: var(--surface-2); }
nav a:hover { background: var(--accent-soft); }
.intro { color: var(--muted); font-size: 14px; margin: 18px 0 4px; max-width: 70ch; }
section { margin-top: 28px; scroll-margin-top: 120px; }
h2 { font-size: 17px; margin: 0 0 2px; font-weight: 650; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
.count { font-size: 13px; font-weight: 400; color: var(--muted); }
.blurb { color: var(--muted); margin: 0 0 10px; font-size: 14px; }
.rows { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.row { padding: 10px 14px; border-top: 1px solid var(--line); display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 16px; align-items: center; }
.row:first-child { border-top: 0; }
.head { min-width: 0; }
.ev { font: 600 13px/1.3 ui-monospace, SFMono-Regular, Menlo, monospace; background: var(--surface-2); padding: 2px 6px; border-radius: 5px; margin-right: 8px; }
.use { font-size: 14px; }
.new { font-size: 12px; font-weight: 600; color: var(--playing); border: 1px solid currentColor; border-radius: 999px; padding: 0 7px; margin-right: 8px; white-space: nowrap; }
.ctl { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: flex-end; }
.play { font: inherit; font-size: 13px; display: inline-flex; align-items: center; gap: 6px; border: 1px solid transparent; background: var(--accent); color: var(--accent-text); border-radius: 8px; padding: 6px 10px 6px 9px; cursor: pointer; min-height: 34px; }
.play:hover { filter: brightness(1.08); }
.play.on { background: var(--playing); }
.tri { width: 0; height: 0; border-left: 8px solid currentColor; border-top: 5px solid transparent; border-bottom: 5px solid transparent; }
.play.on .tri { width: 8px; height: 8px; border: 0; background: currentColor; }
.play .tn { font-weight: 700; }
.play .tl { opacity: 0.85; font-variant-numeric: tabular-nums; }
.looptog { font-size: 13px; color: var(--muted); display: inline-flex; align-items: center; gap: 4px; margin-left: 2px; }
.last { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; min-width: 9ch; text-align: right; }
.src { grid-column: 1 / -1; margin: 2px 0 0; padding: 0; list-style: none; font-size: 12px; color: var(--muted); }
.src li { overflow-wrap: anywhere; }
.src .tn { display: inline-block; min-width: 1.4em; font-weight: 600; color: var(--text); }
.meta { white-space: nowrap; }
footer { margin-top: 32px; color: var(--muted); font-size: 13px; }
@media (max-width: 640px) {
  .row { grid-template-columns: 1fr; }
  .ctl { justify-content: flex-start; }
  .last { text-align: left; }
  .tools { margin-left: 0; }
  .meta { white-space: normal; }
}
</style>
</head>
<body>
<header><div class="wrap">
  <div><h1>Quest Sound Board</h1><div class="sub">%EVENTS% events · %TOTAL% files · Kenney CC0 and Sonniss GDC 2015-2026</div></div>
  <div class="tools">
    <label>Volume <input id="master" type="range" min="0" max="1" step="0.01" value="0.7"></label>
    <button class="btn" id="stop" type="button">Stop all</button>
    <button class="btn" id="theme" type="button">Theme</button>
  </div>
  <nav>%NAV%</nav>
</div></header>
<main class="wrap">
<p class="intro">Each button plays one take, with a random pitch and volume picked inside that sound's range, as the game would play it, so the same button sounds a little different every press. Loops keep going until you press them again or Stop all. Every one-shot is normalized to about the same loudness; the volume range is its place in the mix. Round 4: rows marked <b>new: pick one</b> carry candidates A to E, picked by measuring the audio (length, attack, loudness, tone, brightness); numbered takes are the ones you kept.</p>
%BODY%
<footer>E-0405. Picked by file name and length only; nobody listened before this page. Licenses: Kenney packs CC0 1.0; Sonniss #GameAudioGDC bundles (2015-2024, 2026) royalty-free for commercial use, no attribution required.</footer>
</main>
<script>
const SND = %DATA%;
let ctx = null, master = null;
const buffers = new Map();
const live = new Map(); // button -> {src, gain}
function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = Number(document.getElementById('master').value) ** 2;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
async function buffer(file) {
  if (buffers.has(file)) return buffers.get(file);
  const bin = atob(SND[file]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const p = audio().decodeAudioData(bytes.buffer);
  buffers.set(file, p);
  return p;
}
const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
function stop(btn) {
  const l = live.get(btn);
  if (!l) return;
  try { l.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05); l.src.stop(ctx.currentTime + 0.25); } catch (e) {}
  live.delete(btn);
  btn.classList.remove('on');
}
async function play(btn) {
  const row = btn.closest('.row');
  const box = row.querySelector('.loopbox');
  const isLoop = btn.dataset.loop === '1' && (!box || box.checked);
  if (live.has(btn) && isLoop) { stop(btn); return; }
  if (isLoop) row.querySelectorAll('.play.on').forEach(stop);
  const ac = audio();
  let buf;
  try { buf = await buffer(btn.dataset.file); } catch (e) { row.querySelector('.last').textContent = 'cannot decode'; return; }
  const [p0, p1] = btn.dataset.p.split(',').map(Number);
  const [v0, v1] = btn.dataset.v.split(',').map(Number);
  const rate = rnd(p0, p1), vol = rnd(v0, v1);
  const src = ac.createBufferSource(), gain = ac.createGain();
  src.buffer = buf; src.playbackRate.value = rate; src.loop = isLoop;
  gain.gain.value = vol;
  src.connect(gain).connect(master);
  src.start();
  row.querySelector('.last').textContent = `×${rate.toFixed(2)} · ${vol.toFixed(2)}`;
  if (live.has(btn)) stop(btn);
  live.set(btn, { src, gain });
  btn.classList.add('on');
  src.onended = () => { if (live.get(btn)?.src === src) { live.delete(btn); btn.classList.remove('on'); } };
}
document.addEventListener('click', e => {
  const b = e.target.closest('.play');
  if (b) play(b);
});
document.querySelectorAll('.loopbox').forEach(box => box.addEventListener('change', () => {
  box.closest('.row').querySelectorAll('.play.on').forEach(b => { const l = live.get(b); if (l) l.src.loop = box.checked; });
}));
document.getElementById('stop').addEventListener('click', () => { [...live.keys()].forEach(stop); });
document.getElementById('master').addEventListener('input', e => { if (master) master.gain.value = Number(e.target.value) ** 2; });
document.getElementById('theme').addEventListener('click', () => {
  const r = document.documentElement;
  const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme = dark ? 'light' : 'dark';
});
</script>
</body>
</html>
'''

if __name__ == '__main__':
    main()
