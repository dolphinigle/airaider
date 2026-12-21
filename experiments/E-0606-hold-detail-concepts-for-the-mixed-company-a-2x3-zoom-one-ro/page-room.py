# E-0606 detail 11 (pt 1908): the page's "Detail 11: Broker's Hall demo" tab: the Broker's Hall built like the Smithy (room image, work
# sprites, room foreground painted in then cut out) and stacked live with the shared T3 pieces: recess shadow only (softer), the pt 1901
# parallax. Layout from compose-room.py (raw/parts/layout-broker.json), pieces under img/detail-11/parts/, captions raw/parts/pics11.json.
# Derived from page-parallax.py by a text patch. Usage: python3 page-room.py
import os, re, json
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
L = json.load(open(f'{here}/raw/parts/layout-broker.json'))
PICS = json.load(open(f'{here}/raw/parts/pics11.json'))  # [[id, title, caption], ...], written by hand after the reads
s = open(page).read()
esc = lambda t: t.replace("\\", "\\\\").replace("'", "\\'")
pics = '\n'.join(f"      {{ f: '{i}', t: '{esc(t)}', q: '{esc(q)}' }}," for i, t, q in PICS)
tab = f"""  {{
    id: 'detail-11', name: 'Detail 11: Broker\\'s Hall demo (mixed, T3)', demo11: true,
    pics: [
{pics}
    ],
    brief: ['A second room built the Smithy\\'s way (pt 1908), redone (pts 1909-1912): a section with a corridor of cells, captives as people with generic faces, hall props, agents training thralls, a tools table', 'Concept arts differ (pts 1913, 1914): this room without the facade\\'s archway and at T4, the Smithy with its archway at T3', 'Depth: only the recess shadow, softer (pt 1908); off here with the facade that casts it', 'Claude\\'s: T4 by scene-art.md\\'s T4 materials; a lion for the stag (cross risk); the table at 60% and to the right, the silhouettes dark slate, so the pairs show'],
    ask: ['The Broker\\'s Hall at T4 without the archway: right?', 'The T4 pieces (walkway, rail, stair, urn, lion): right for T4?'],
  }},
"""
s = re.sub(r"  \{\n    id: 'detail-11'.*?\n  \},\n", '', s, flags=re.S)
anchor = "];\nconst $ = id"
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
slot_old = "  ${r.demo ? '<div class=\"demo\" id=\"demo\"></div>' : ''}\n"
slot_new = slot_old + "  ${r.demo11 ? '<div class=\"demo\" id=\"demo11\"></div>' : ''}\n"
if 'id=\"demo11\"' not in s:
    assert slot_old in s; s = s.replace(slot_old, slot_new, 1)
JS = """
{
const L = %s;
const host = document.getElementById('demo11');
if (host) {
  const base = 'img/detail-11/parts/';
  const lay = L.layers.map(l => `<div class="dl${l.off ? ' off' : ''}" data-k="${l.key}">${l.items.map(it => {
    const box = `left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${it.h}px`;
    const walk = it.walk ? ` wk" style="--from:${it.walk.from}px;--to:${it.walk.to}px;--dur:${it.walk.dur}s;position:absolute;left:0;top:0;width:${L.W}px;height:${L.H}px` : '';
    if (it.shadow) { const sh = `<i class="sh" style="${box}"></i>`; return it.walk ? `<div class="${walk}">${sh}</div>` : sh; }
    const imgs = it.frames ? it.frames.map((f, j) => `<img class="fr${j}" src="${base}${f}.png" alt="" style="${box}">`).join('') : `<img src="${base}${it.src}" alt="" style="${box}">`;
    return it.walk ? `<div class="${walk}">${imgs}</div>` : imgs;
  }).join('')}</div>`).join('');
  host.innerHTML = `<h2>Demo: the Broker\'s Hall built from its layers</h2>
  <div class="dctl">${L.layers.map((l, i) => `<label><input type="checkbox" id="qk-${l.key}"${l.off ? '' : ' checked'}>${i + 1}. ${l.name}</label>`).join('')}
  <button id="qpan" aria-pressed="true">Panning</button><button id="qpx" aria-pressed="true">Parallax on</button><button id="qplay" aria-pressed="true">Playing</button></div>
  <div class="dview" id="qview"><div class="dworld" id="qworld" style="transition:none">${lay}</div></div>
  <p class="note">The view slides left and right across the Broker\'s Hall, as when the player scrolls the fort. The facade and everything in front of it move with the view; the room image follows 92%% of the move, the workers 94%%, the room foreground 97%%, so the room seems to sit a little behind the facade. The room image is a little wider than the opening it shows through, so its edge never comes into view. Switch Parallax off to see the layers move as one. Depth: only the facade's soft recess shadow on the room (switch 4), 40%% at the stone's edge fading over about 120 px.</p>`;
  const view = document.getElementById('qview'), world = document.getElementById('qworld');
  const layers = [...world.children]; layers.forEach(d => d.style.transition = 'none');
  const VW = L.W - 2 * L.pan;
  const wide = false;
  let pan = !matchMedia('(prefers-reduced-motion: reduce)').matches, px = true, play = pan, tick = 0, t0 = performance.now(), tPaused = 0, cam = 0;
  const fit = () => { const k = view.clientWidth / VW; view.style.height = (L.H * k) + 'px'; world.style.width = L.W + 'px'; world.style.height = L.H + 'px'; world.style.background = L.bg; world.style.transform = `scale(${k})`; };
  const frame = now => {
    if (pan) cam = L.pan * Math.sin((now - t0) / 8000 * 2 * Math.PI);
    layers.forEach((d, i) => { const f = px ? (wide ? L.layers[i].pxw : L.layers[i].px) : 1; d.style.transform = `translateX(${-L.pan - cam * f}px)`; });
    requestAnimationFrame(frame);
  };
  new ResizeObserver(fit).observe(view); fit(); requestAnimationFrame(frame);
  L.layers.forEach((l, i) => document.getElementById('qk-' + l.key).addEventListener('change', e => layers[i].classList.toggle('off', !e.target.checked)));
  const bp = document.getElementById('qpan'), bx = document.getElementById('qpx'), bl = document.getElementById('qplay');
  const sync = () => { bp.setAttribute('aria-pressed', pan); bp.textContent = pan ? 'Panning' : 'Pan stopped'; bx.setAttribute('aria-pressed', px); bx.textContent = px ? 'Parallax on' : 'Parallax off'; bl.setAttribute('aria-pressed', play); bl.textContent = play ? 'Playing' : 'Paused'; world.classList.toggle('paused', !play); };
  bp.addEventListener('click', () => { if (pan) tPaused = performance.now(); else t0 += performance.now() - tPaused; pan = !pan; sync(); });
  bx.addEventListener('click', () => { px = !px; sync(); });
  bl.addEventListener('click', () => { play = !play; sync(); }); sync();
  setInterval(() => { if (!play) return; tick++;
    for (const d of world.querySelectorAll('.wk')) d.classList.toggle('b', tick %% 2 === 1);
    if (tick %% 2 === 0) for (const it of world.querySelectorAll('.dl[data-k=workers]')) it.classList.toggle('b'); }, L.tick);
}
}
""" % json.dumps(L, separators=(',', ':'))
s = re.sub(r"\n<script id=\"demojs11\">.*?</script>\n", "\n", s, flags=re.S)
s = s.replace("</body>", f"<script id=\"demojs11\">{JS}</script>\n</body>", 1)
open(page, 'w').write(s)
print('detail-11 tab + Broker demo written,', len(L['layers']), 'layers')
