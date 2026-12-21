# E-0606 detail 7: the page's "Detail 7: layering + demo" tab: the redrawn layering sheet (L5) and a live demo stacking the cut-out
# pieces (raw/parts, layout from compose.py's raw/parts/layout.json). Usage: python3 page-demo.py (edits E-0602's page/index.html in place)
import os, re, json
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
L = json.load(open(f'{here}/raw/parts/layout.json'))
s = open(page).read()
esc = lambda t: t.replace("\\", "\\\\").replace("'", "\\'")
PICS = [
  ('L5', 'The Smithy taken apart, in the ruled order', "The accepted Smithy pulled apart into its eight layers, back (left) to front (right), in the order ruled after the first sheet (pts 1879, 1880): ROOM (the accepted room image with its particles, L3, pt 1886), WORKERS (each with his station inside his sprite, pt 1835), ROOM FOREGROUND (loose pieces low at the floor's front and hung from the ceiling), FACADE (the tier's arch and piers; its place here is Claude's reading), STAIRS (behind the walkway and walkers), WALKWAY with its walker, DECORATIONS (in front of walkers), RAIL (the front layer, over the walkers' feet and the decorations' bases)."),
  ('stacked', 'The demo pieces stacked', "The demo's cut-out pieces stacked by code in that order, frozen at one moment: the same picture the demo below plays."),
]
pics = '\n'.join(f"      {{ f: '{i}', t: '{esc(t)}', q: '{esc(q)}' }}," for i, t, q in PICS)
tab = f"""  {{
    id: 'detail-7', name: 'Detail 7: layering + demo (mixed, T3)', demo: true,
    pics: [
{pics}
    ],
    brief: ['The layering sheet redrawn in the ruled order (pts 1879, 1880, 1886), from the accepted room image with particles', 'The demo (pt 1898, Claude\\'s): every piece drawn on flat magenta and cut out by the game\\'s own sprite key, then stacked by code; workers loop their two work frames, the walker walks', 'Back to front: room image, workers, room foreground, facade, stairs, walkway with walkers, decorations, rail; the facade\\'s place is Claude\\'s reading'],
    ask: ['Does the demo read as one room? Switch layers off and pull the stack apart to check the order', 'Is the facade right between the room foreground and the stairs?', 'Next: full-size concepts of the other layers (room foreground, facade, ...), or something else?'],
  }},
"""
s = re.sub(r"  \{\n    id: 'detail-7'.*?\n  \},\n", '', s, flags=re.S)
anchor = "];\nconst $ = id"
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
# the renderer: a demo slot in a round that asks for one (added once)
slot_old = "  <div class=\"thumbs\">${r.pics.map"
slot_new = "  ${r.demo ? '<div class=\"demo\" id=\"demo\"></div>' : ''}\n  <div class=\"thumbs\">${r.pics.map"
if 'class="demo" id="demo"' not in s:
    assert slot_old in s; s = s.replace(slot_old, slot_new, 1)
CSS = """
.demo{margin:0 0 24px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:12px}
.demo .dctl{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-bottom:10px}
.demo .dctl label{display:flex;gap:6px;align-items:center;min-height:44px;cursor:pointer;font-weight:700}
.demo .dctl input{width:20px;height:20px;accent-color:var(--gold)}
.demo .dctl button{font:700 15px "Nunito Sans",sans-serif;min-height:44px;padding:0 16px;border-radius:8px;border:2px solid var(--gold);background:var(--panel);color:var(--ink);cursor:pointer}
.demo .dctl button[aria-pressed=true]{background:var(--gold);color:#16120a}
.demo .dview{position:relative;overflow:hidden;border-radius:8px;background:#0c1220;perspective:7000px}
.demo .dl .sh{position:absolute;display:block;border-radius:50%;background:radial-gradient(closest-side,#000a,#0000)}
.demo .dworld{position:absolute;left:0;top:0;transform-origin:0 0;transform-style:preserve-3d;transition:transform .9s ease}
.demo .dl{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .9s ease,opacity .3s}
.demo .dl.off{opacity:0}
.demo .dl img{position:absolute;display:block;user-select:none;-webkit-user-drag:none}
.demo .dl .anc{position:absolute;left:0;top:0;width:1px;height:1px}
.demo .dtags{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s}.demo .dtags.on{opacity:1}
.demo .dtags span{position:absolute;font:700 14px "Nunito Sans",sans-serif;color:#fff;background:#000c;padding:3px 8px;border-radius:6px;white-space:nowrap;border-left:3px solid var(--gold)}
.demo .split .dl{outline:3px solid #fff6}
.demo .fr1,.demo .b .fr0{visibility:hidden}.demo .b .fr1{visibility:visible}
.demo .wk{animation:walk var(--dur) linear infinite}
@keyframes walk{from{transform:translateX(var(--from))}to{transform:translateX(var(--to))}}
.demo .paused .wk{animation-play-state:paused}
.demo .note{color:var(--dim);margin:8px 0 0;font-size:15px}
@media(max-width:600px){.demo .dtags{display:none}}
@media(prefers-reduced-motion:reduce){.demo .wk{animation:none}.demo .dworld,.demo .dl{transition:none}}
"""
s = re.sub(r"\n/\* demo \*/.*?/\* demo end \*/\n", "\n", s, flags=re.S)
s = s.replace("</style>", "/* demo */" + CSS + "/* demo end */\n</style>", 1)
JS = """
{
const L = %s;
const host = document.getElementById('demo');
if (host) {
  const lay = L.layers.map((l, i) => `<div class="dl" data-k="${l.key}"><span class="anc"></span>${l.items.map(it => {
    const box = `left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${it.h}px`;
    const walk = it.walk ? ` wk" style="--from:${it.walk.from}px;--to:${it.walk.to}px;--dur:${it.walk.dur}s;position:absolute;left:0;top:0;width:${L.W}px;height:${L.H}px` : '';
    if (it.shadow) { const sh = `<i class="sh" style="${box}"></i>`; return it.walk ? `<div class="${walk}">${sh}</div>` : sh; }
    const imgs = it.frames ? it.frames.map((f, j) => `<img class="fr${j}" src="img/detail-7/parts/${f}.png" alt="" style="${box}">`).join('') : `<img src="img/detail-7/parts/${it.src}" alt="" style="${box}">`;
    return it.walk ? `<div class="${walk}">${imgs}</div>` : imgs;
  }).join('')}</div>`).join('');
  host.innerHTML = `<h2>Demo: the Smithy built from its layers</h2>
  <div class="dctl">${L.layers.map((l, i) => `<label><input type="checkbox" id="dk-${l.key}" checked>${i + 1}. ${l.name}</label>`).join('')}
  <button id="dsplit" aria-pressed="false">Pull apart</button><button id="dplay" aria-pressed="true">Playing</button></div>
  <div class="dview" id="dview"><div class="dworld" id="dworld">${lay}</div><div class="dtags" id="dtags">${L.layers.map((l, i) => `<span>${i + 1}. ${l.name}</span>`).join('')}</div></div>
  <p class="note">Every piece here was drawn alone on flat magenta and cut out by the game's own sprite key (v5 magenta_key.py), then placed by code, as the game would. The workers loop their two work frames, the walker walks the walkway. Switch layers off, or pull the stack apart to see the order.</p>`;
  const view = document.getElementById('dview'), world = document.getElementById('dworld');
  const layers = [...world.children];
  let split = false, play = !matchMedia('(prefers-reduced-motion: reduce)').matches, tick = 0;
  const fit = () => {
    const k = view.clientWidth / L.W;
    view.style.height = (L.H * k) + 'px';
    world.style.width = L.W + 'px'; world.style.height = L.H + 'px'; world.style.background = split ? 'none' : L.bg;
    view.style.height = (L.H * k * (split ? 1.1 : 1)) + 'px';
    world.style.transform = split ? `translate(${view.clientWidth * .01}px, ${L.H * k * .22}px) scale(${k * .465}) rotateY(42deg) rotateX(-8deg)` : `scale(${k})`;
    layers.forEach((d, i) => d.style.transform = split ? `translateZ(${i * 420}px)` : 'none');
    clearTimeout(fit.t); tags.classList.remove('on'); if (split) fit.t = setTimeout(place, 950);
  };
  // the labels stay upright: each set over its layer's top-left corner as projected, stepped down so neighbours never overlap
  const tags = document.getElementById('dtags');
  const place = () => {
    const v = view.getBoundingClientRect();
    const boxes = layers.map(d => { const rs = [...d.querySelectorAll('img')].filter(e => !e.closest('.wk')).map(e => e.getBoundingClientRect());
      return { l: Math.min(...rs.map(r => r.left)) - v.left, t: Math.min(...rs.map(r => r.top)) - v.top }; });
    const put = [];
    [...tags.children].forEach((t, i) => { const w = t.offsetWidth, h = t.offsetHeight; let x = Math.min(Math.max(4, boxes[i].l), v.width - w - 4), y = Math.max(4, boxes[i].t - h - 4);
      // step up past any label already set where this one would land
      for (let k = 0; k < 12 && put.some(q => x < q.x + q.w + 4 && q.x < x + w + 4 && y < q.y + q.h + 3 && q.y < y + h + 3); k++) y = Math.max(4, y - h - 3) === y ? y + h + 3 : Math.max(4, y - h - 3);
      put.push({ x, y, w, h }); t.style.left = x + 'px'; t.style.top = y + 'px'; });
    tags.classList.add('on');
  };
  const ro = new ResizeObserver(() => fit()); ro.observe(view);
  L.layers.forEach((l, i) => document.getElementById('dk-' + l.key).addEventListener('change', e => layers[i].classList.toggle('off', !e.target.checked)));
  document.getElementById('dsplit').addEventListener('click', e => { split = !split; e.target.setAttribute('aria-pressed', split); e.target.textContent = split ? 'Put together' : 'Pull apart'; world.classList.toggle('split', split); fit(); });
  const pb = document.getElementById('dplay');
  const setPlay = () => { pb.setAttribute('aria-pressed', play); pb.textContent = play ? 'Playing' : 'Paused'; world.classList.toggle('paused', !play); };
  pb.addEventListener('click', () => { play = !play; setPlay(); }); setPlay();
  setInterval(() => { if (!play) return; tick++;
    for (const d of world.querySelectorAll('.wk')) d.classList.toggle('b', tick %% 2 === 1);
    if (tick %% 2 === 0) for (const it of world.querySelectorAll('.dl[data-k=workers]')) it.classList.toggle('b'); }, L.tick);
}
}
""" % json.dumps(L, separators=(',', ':'))
s = re.sub(r"\n<script id=\"demojs\">.*?</script>\n", "\n", s, flags=re.S)
s = s.replace("</body>", f"<script id=\"demojs\">{JS}</script>\n</body>", 1)
open(page, 'w').write(s)
print('detail-7 tab + demo written,', len(L['layers']), 'layers')
