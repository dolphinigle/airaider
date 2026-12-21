# E-0606 detail 10 (pt 1905): the page's "Detail 10: depth, one by one" tab: one live demo per proposed depth effect, each with
# only that effect, switching it on and off by itself every 2 s (or by hand); layout from compose9.py's raw/parts/layout9.json,
# pieces under img/detail-9/parts/. Stills (raw/parts/pics10.json) go in the tab's carousel. Usage: python3 page-depth.py
import os, re, json
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
L = json.load(open(f'{here}/raw/parts/layout9.json'))
PICS = json.load(open(f'{here}/raw/parts/pics10.json'))
EFFECTS = [
  ('shade', 'Recess shadow', "The arch and piers cast a soft shadow onto everything behind them, so the room reads set back behind the stone. Games put a shadow where a frame meets an opening (the survey's first pick). Here: a shade 55% dark at the stone's edge, fading over about 150 px (a sixth of the room's height), the arch's a little stronger than the piers', inside the opening only."),
  ('dim', 'Back wall dimmer', "The room image a little darker and less colourful than the workers in front of it, so they stand out from the wall, as Hollow Knight tones down the planes behind the one you play on. Here: brightness 80%, saturation 85%, on the room image only."),
  ('rail', 'Dark rail', "The front rail darkened, a near foreground pushed toward silhouette, as Hollow Knight and Iron Danger do. Here: brightness 55% on the rail only."),
  ('wide', 'Wider parallax', "When the view moves, the back layers move less than the front ones. Here the room image follows 90% of the move (92% before), the workers and the room foreground 95% (94%, 97% before); the facade, walkway, decorations and rail move with the view. The view pans in this demo."),
]
s = open(page).read()
esc = lambda t: t.replace("\\", "\\\\").replace("'", "\\'")
pics = '\n'.join(f"      {{ f: '{i}', t: '{esc(t)}', q: '{esc(q)}' }}," for i, t, q in PICS)
tab = f"""  {{
    id: 'detail-10', name: 'Detail 10: depth, one by one (mixed, T3)', demo10: true,
    pics: [
{pics}
    ],
    brief: ['The trough accepted (pt 1905)', 'Each depth effect alone, one at a time (pt 1905): recess shadow, back wall dimmer, dark rail, wider parallax', 'The palm and spear rack touching the rail from behind, their pots\\' bottoms behind the balusters (pt 1905)', 'Claude\\'s: effects and strengths from the survey of layered 2D games (pt 1903); no source gave numbers'],
    ask: ['Which effects to keep? Stronger or weaker for any?', 'The palm and rack at the rail: right now?'],
  }},
"""
s = re.sub(r"  \{\n    id: 'detail-10'.*?\n  \},\n", '', s, flags=re.S)
anchor = "];\nconst $ = id"
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
slot_old = "  ${r.demo9 ? '<div class=\"demo\" id=\"demo9\"></div>' : ''}\n"
slot_new = slot_old + "  ${r.demo10 ? '<div id=\"demo10\"></div>' : ''}\n"
if 'id=\"demo10\"' not in s:
    assert slot_old in s; s = s.replace(slot_old, slot_new, 1)
JS = """
{
const L = %s, FX = %s;
const host = document.getElementById('demo10');
if (host) {
  const base = 'img/detail-9/parts/';
  const build = () => L.layers.map(l => `<div class="dl" data-k="${l.key}">${l.items.map(it => {
    const box = `left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${it.h}px`;
    const walk = it.walk ? ` wk" style="--from:${it.walk.from}px;--to:${it.walk.to}px;--dur:${it.walk.dur}s;position:absolute;left:0;top:0;width:${L.W}px;height:${L.H}px` : '';
    if (it.shadow) { const sh = `<i class="sh" style="${box}"></i>`; return it.walk ? `<div class="${walk}">${sh}</div>` : sh; }
    const imgs = it.frames ? it.frames.map((f, j) => `<img class="fr${j}" src="${base}${f}.png" alt="" style="${box}">`).join('') : `<img src="${base}${it.src}" alt="" style="${box}">`;
    return it.walk ? `<div class="${walk}">${imgs}</div>` : imgs;
  }).join('')}</div>`).join('');
  host.innerHTML = FX.map(([k, name, note], n) => `<div class="demo" data-fx="${k}"><h2>${n + 1}. ${name}</h2>
    <div class="dctl"><button class="fxon" aria-pressed="true">${name}: on</button><button class="fxauto" aria-pressed="true">Flipping every 2 s</button>${k === 'wide' ? '<button class="fxpan" aria-pressed="true">Panning</button>' : ''}<span class="fxstate"></span></div>
    <div class="dview"><div class="dworld" style="transition:none">${build()}</div></div><p class="note">${note}</p></div>`).join('');
  const VW = L.W - 2 * L.pan, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panels = [...host.querySelectorAll('.demo')].map(el => {
    const k = el.dataset.fx, view = el.querySelector('.dview'), world = el.querySelector('.dworld'), layers = [...world.children];
    const P = { k, el, view, world, layers, on: true, auto: !reduce, pan: k === 'wide' && !reduce, t0: performance.now(), cam: 0 };
    const btn = el.querySelector('.fxon'), ab = el.querySelector('.fxauto'), pb = el.querySelector('.fxpan'), st = el.querySelector('.fxstate');
    P.paint = () => {
      layers.forEach((d, i) => { const key = L.layers[i].key;
        d.style.filter = P.on && k === 'dim' && key === 'room' ? 'brightness(.8) saturate(.85)' : P.on && k === 'rail' && key === 'rail' ? 'brightness(.55)' : 'none';
        if (key === 'shade') d.classList.toggle('off', !(P.on && k === 'shade')); });
      btn.setAttribute('aria-pressed', P.on); btn.textContent = `${FX.find(f => f[0] === k)[1]}: ${P.on ? 'on' : 'off'}`;
      ab.setAttribute('aria-pressed', P.auto); ab.textContent = P.auto ? 'Flipping every 2 s' : 'Flip stopped';
      if (pb) { pb.setAttribute('aria-pressed', P.pan); pb.textContent = P.pan ? 'Panning' : 'Pan stopped'; }
      st.textContent = P.on ? 'showing: WITH the effect' : 'showing: without';
    };
    btn.addEventListener('click', () => { P.on = !P.on; P.auto = false; P.paint(); });
    ab.addEventListener('click', () => { P.auto = !P.auto; P.paint(); });
    if (pb) pb.addEventListener('click', () => { P.pan = !P.pan; P.paint(); });
    const fit = () => { const s = view.clientWidth / VW; view.style.height = (L.H * s) + 'px'; world.style.width = L.W + 'px'; world.style.height = L.H + 'px'; world.style.background = L.bg; world.style.transform = `scale(${s})`; };
    new ResizeObserver(fit).observe(view); fit(); P.paint();
    return P;
  });
  const frame = now => {
    for (const P of panels) {
      if (P.pan) P.cam = L.pan * Math.sin((now - P.t0) / 8000 * 2 * Math.PI);
      P.layers.forEach((d, i) => { const l = L.layers[i]; const f = P.k === 'wide' && P.on ? l.pxw : P.k === 'wide' ? l.px : 1; d.style.transform = `translateX(${-L.pan - P.cam * f}px)`; });
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  let tick = 0;
  setInterval(() => { tick++;
    for (const P of panels) {
      for (const d of P.world.querySelectorAll('.wk')) d.classList.toggle('b', tick %% 2 === 1);
      if (tick %% 2 === 0) for (const it of P.world.querySelectorAll('.dl[data-k=workers]')) it.classList.toggle('b');
      if (P.auto && tick %% 7 === 0) { P.on = !P.on; P.paint(); }
    } }, L.tick);
}
}
""" % (json.dumps(L, separators=(',', ':')), json.dumps(EFFECTS))
s = re.sub(r"\n<script id=\"demojs10\">.*?</script>\n", "\n", s, flags=re.S)
s = s.replace("</body>", f"<script id=\"demojs10\">{JS}</script>\n</body>", 1)
open(page, 'w').write(s)
print('detail-10 tab with', len(EFFECTS), 'demos')
