# E-0606 detail 8 (pt 1901): the page's "Detail 9: foreground redone + parallax" tab: the room foreground painted into the room (F1c),
# redrawn alone on magenta (F1d), and a live demo (layout from compose9.py's raw/parts/layout9.json) where the view pans across the
# Smithy and the room image, the workers and the room foreground follow it a little less than the facade (a small parallax).
# Usage: python3 page-parallax.py (edits E-0602's page/index.html in place; needs page-demo.py's CSS already in the page)
import os, re, json
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
L = json.load(open(f'{here}/raw/parts/layout9.json'))
PICS = json.load(open(f'{here}/raw/parts/pics9.json'))  # [[id, title, caption], ...], written by hand after the reads
s = open(page).read()
esc = lambda t: t.replace("\\", "\\\\").replace("'", "\\'")
pics = '\n'.join(f"      {{ f: '{i}', t: '{esc(t)}', q: '{esc(q)}' }}," for i, t, q in PICS)
tab = f"""  {{
    id: 'detail-9', name: 'Detail 9: foreground redone + parallax (mixed, T3)', demo9: true,
    pics: [
{pics}
    ],
    brief: ['The room foreground redone (pts 1901-1903): drawn with the room image given to it, low at the front, whole inside the picture, its hung pieces on chains from the top edge, a quench trough for dipping hot metal in place of the bucket, scuttle and bars, the hung pieces smaller', 'A small parallax: when the view moves, the room foreground shifts a little against the room image', 'Depth: what layered 2D games use (Hollow Knight, Tails of Iron, Graveyard Keeper, Iron Danger): a shadow where the frame meets the opening, back planes toned down, a dark foreground, parallax by plane', 'The facade stands; the room image a little smaller inside it, so the facade does not cover its edges', 'Claude\\'s: the foreground painted into the room first, then redrawn alone on magenta from that picture; parallax shares room image 0.92, workers 0.94, room foreground 0.97 of the view\\'s move'],
    ask: ['F1g/F1h: everything touching the border but whole; the trough lower; the palm and rack at the rail: right now?', 'Depth (proposed, pt 1903): recess shadow, back wall dimmer, dark rail, wider parallax: switch each off and on in the demo. Which to keep?', 'Parallax: is the shift the right size? (Pan, and switch Parallax off to compare)', 'The room inside the facade: is this the right amount of room showing?'],
  }},
"""
s = re.sub(r"  \{\n    id: 'detail-9'.*?\n  \},\n", '', s, flags=re.S)
anchor = "];\nconst $ = id"
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
slot_old = "  ${r.demo ? '<div class=\"demo\" id=\"demo\"></div>' : ''}\n"
slot_new = slot_old + "  ${r.demo9 ? '<div class=\"demo\" id=\"demo9\"></div>' : ''}\n"
if 'id=\"demo9\"' not in s:
    assert slot_old in s; s = s.replace(slot_old, slot_new, 1)
JS = """
{
const L = %s;
const host = document.getElementById('demo9');
if (host) {
  const base = 'img/detail-9/parts/';
  const lay = L.layers.map(l => `<div class="dl" data-k="${l.key}">${l.items.map(it => {
    const box = `left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${it.h}px`;
    const walk = it.walk ? ` wk" style="--from:${it.walk.from}px;--to:${it.walk.to}px;--dur:${it.walk.dur}s;position:absolute;left:0;top:0;width:${L.W}px;height:${L.H}px` : '';
    if (it.shadow) { const sh = `<i class="sh" style="${box}"></i>`; return it.walk ? `<div class="${walk}">${sh}</div>` : sh; }
    const imgs = it.frames ? it.frames.map((f, j) => `<img class="fr${j}" src="${base}${f}.png" alt="" style="${box}">`).join('') : `<img src="${base}${it.src}" alt="" style="${box}">`;
    return it.walk ? `<div class="${walk}">${imgs}</div>` : imgs;
  }).join('')}</div>`).join('');
  host.innerHTML = `<h2>Demo: the view moving, with a small parallax</h2>
  <div class="dctl">${L.layers.map((l, i) => `<label><input type="checkbox" id="pk-${l.key}" checked>${i + 1}. ${l.name}</label>`).join('')}
  <button id="ppan" aria-pressed="true">Panning</button><button id="ppx" aria-pressed="true">Parallax on</button><button id="pplay" aria-pressed="true">Playing</button></div>
  <div class="dctl"><b>Depth:</b><button id="pdim" aria-pressed="true">Back wall dimmer</button><button id="prail" aria-pressed="true">Dark rail</button><button id="pwide" aria-pressed="true">Wider parallax</button><span>(and switch 4, the recess shadow)</span></div>
  <div class="dview" id="pview"><div class="dworld" id="pworld" style="transition:none">${lay}</div></div>
  <p class="note">The view slides left and right across the Smithy, as when the player scrolls the fort. The facade and everything in front of it move with the view; the room image follows 92%% of the move, the workers 94%%, the room foreground 97%% (Wider parallax: 90%%, 95%%, 95%%), so the room seems to sit a little behind the facade. The room image is a little wider than the opening it shows through, so its edge never comes into view. Switch Parallax off to see the layers move as one. Depth, proposed from what layered 2D games do (each switchable): the facade's soft inner shadow on the room (switch 4), the back wall dimmer and less saturated than the workers, a darker front rail, the parallax spread a little wider.</p>`;
  const view = document.getElementById('pview'), world = document.getElementById('pworld');
  const layers = [...world.children]; layers.forEach(d => d.style.transition = 'none');
  const VW = L.W - 2 * L.pan;
  let dim = true, drail = true, wide = true;
  const look = () => { layers.forEach((d, i) => { const k = L.layers[i].key; d.style.filter = k === 'room' && dim ? 'brightness(.8) saturate(.85)' : k === 'rail' && drail ? 'brightness(.55)' : 'none'; }); };
  let pan = !matchMedia('(prefers-reduced-motion: reduce)').matches, px = true, play = pan, tick = 0, t0 = performance.now(), tPaused = 0, cam = 0;
  const fit = () => { const k = view.clientWidth / VW; view.style.height = (L.H * k) + 'px'; world.style.width = L.W + 'px'; world.style.height = L.H + 'px'; world.style.background = L.bg; world.style.transform = `scale(${k})`; };
  const frame = now => {
    if (pan) cam = L.pan * Math.sin((now - t0) / 8000 * 2 * Math.PI);
    layers.forEach((d, i) => { const f = px ? (wide ? L.layers[i].pxw : L.layers[i].px) : 1; d.style.transform = `translateX(${-L.pan - cam * f}px)`; });
    requestAnimationFrame(frame);
  };
  new ResizeObserver(fit).observe(view); fit(); requestAnimationFrame(frame);
  L.layers.forEach((l, i) => document.getElementById('pk-' + l.key).addEventListener('change', e => layers[i].classList.toggle('off', !e.target.checked)));
  const bp = document.getElementById('ppan'), bx = document.getElementById('ppx'), bl = document.getElementById('pplay');
  const sync = () => { bp.setAttribute('aria-pressed', pan); bp.textContent = pan ? 'Panning' : 'Pan stopped'; bx.setAttribute('aria-pressed', px); bx.textContent = px ? 'Parallax on' : 'Parallax off'; bl.setAttribute('aria-pressed', play); bl.textContent = play ? 'Playing' : 'Paused'; world.classList.toggle('paused', !play); };
  bp.addEventListener('click', () => { if (pan) tPaused = performance.now(); else t0 += performance.now() - tPaused; pan = !pan; sync(); });
  bx.addEventListener('click', () => { px = !px; sync(); });
  bl.addEventListener('click', () => { play = !play; sync(); }); sync();
  const tg = (id, get, set, on, off) => { const b = document.getElementById(id); const u = () => { b.setAttribute('aria-pressed', get()); b.textContent = get() ? on : off; look(); }; b.addEventListener('click', () => { set(!get()); u(); }); u(); };
  tg('pdim', () => dim, v => dim = v, 'Back wall dimmer: on', 'Back wall dimmer: off');
  tg('prail', () => drail, v => drail = v, 'Dark rail: on', 'Dark rail: off');
  tg('pwide', () => wide, v => wide = v, 'Wider parallax: on', 'Wider parallax: off');
  setInterval(() => { if (!play) return; tick++;
    for (const d of world.querySelectorAll('.wk')) d.classList.toggle('b', tick %% 2 === 1);
    if (tick %% 2 === 0) for (const it of world.querySelectorAll('.dl[data-k=workers]')) it.classList.toggle('b'); }, L.tick);
}
}
""" % json.dumps(L, separators=(',', ':'))
s = re.sub(r"\n<script id=\"demojs9\">.*?</script>\n", "\n", s, flags=re.S)
s = s.replace("</body>", f"<script id=\"demojs9\">{JS}</script>\n</body>", 1)
open(page, 'w').write(s)
print('detail-9 tab + parallax demo written,', len(L['layers']), 'layers')
