"""The Attacks tab: atk() -> (html, js). The drawing helpers come from ../effect-points/weapons.html, the play from stage_play.js, the fighters from atk.json (new) and ../effect-points/weapons.json (accepted)."""
import json, base64, os, html; e = html.escape; Q = '../effect-points/'
def b(p): return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
OLD = {'sword': 'sword', 'dual': 'dual', 'heavy': 'heavy', 'spear': 'spear', 'whip0': 'whip', 'shield': 'shield', 'fist': 'fist', 'claw': 'claw', 'bow': 'bow', 'crossbow': 'crossbow', 'gun': 'gun', 'throw': 'throw', 'ball': 'ball', 'shards': 'shards'}
def atk(D):
    A = D['attacks']; N = json.load(open('atk.json')); O = json.load(open(Q + 'weapons.json')); U, IMG = {}, {'room': b(Q + 'i/w-room.webp'), 'foe-idle': b(Q + 'i/w-foe-idle.webp'), 'foe-hurt': b(Q + 'i/w-foe-hurt.webp')}
    for k, v in {**{k: (O[o], f'{Q}i/w-{o}') for k, o in OLD.items()}, **{k: (v, f'i/a-{k}') for k, v in N.items() if k != 'smith'}}.items():
        U[k] = {q: v[0][q] for q in ('shift', 'how', 'leaves', 'idle', 'windup', 'attack')}
        for n in ('idle', 'windup', 'attack'): IMG[f'{k}-{n}'] = b(f'{v[1]}-{n}.webp')
    w = open(Q + 'weapons.html').read(); i, j = w.index('const load = s =>'), w.index('// ---- one play'); H = w[i:j]
    def r(a, c):
        nonlocal H; assert H.count(a) == 1, (H.count(a), a[:70]); H = H.replace(a, c)
    r("shot = u.leaves.length && !['swing', 'thrust', 'slam', 'lash', 'push', 'strike', 'claw', 'bite'].includes(u.how)", 'shot = !!cur.kind'); r("shot || k === 'creature' ? 330", 'shot ? 330')
    r("if (b.k === 'spark') {", "if (b.k === 'drop') { const v = Math.atan2(b.vy, b.vx); c.translate(b.x, b.y); c.rotate(v); c.fillStyle = b.c; c.beginPath(); c.ellipse(0, 0, s * 1.5, s * .8, 0, 0, 7); c.fill(); c.restore(); continue } if (b.k === 'spark') {")
    TY = [dict(n=x['name'], m=x['main'], l=x['light'], d=x['deep'], burst=x['burst']) for x in A['elements']]; ATT = {g: {x['name']: dict(hint=x['hint'][:1].upper() + x['hint'][1:], seen=x['seen']) for x in A[g]} for g in ('ways', 'flies')}
    js = "window.ATT = " + json.dumps(ATT, ensure_ascii=False) + ";\n(() => { const IMG = " + json.dumps(IMG) + ", U = " + json.dumps(U, separators=(',', ':')) + ", TY = " + json.dumps(TY) + ", W = 1600, H = 900, G = 806, Z = 1.14, FX = 1130, PI = Math.PI, c = document.getElementById('wc').getContext('2d'), I = {}, $ = i => document.getElementById(i);\n" + H + open('stage_play.js').read()
    s = N['smith']; SM = {'work': {**s['work'], 'src': b('i/a-smith-work.webp')}, 'b': {**s['work-b'], 'src': b('i/a-smith-work-b.webp')}, 'at': (s['work-b'].get('contact') or {}).get('at')}; SM['shift'] = s.get('workshift') or [0, 0]
    js += "\nconst SMITH = " + json.dumps(SM, separators=(',', ':')) + ";\n" + open('smith.js').read()
    h = f'''<div id="t2" hidden><p>An attack is one list too. The table picks <b>how it is done</b>, <b>what flies</b> and <b>how it gets there</b>. The <b>element</b> comes from the fighter or the weapon and goes over all of them, so a sword, an arrow or a wave can each be fire, frost or any other. Try them on our own people:</p>
<h4>What flies at the enemy</h4><div class="bar" id="flies"></div><h4>Or what strikes, when nothing flies</h4><div class="bar" id="ways"></div><h4>Element</h4><div class="bar" id="els"></div><h4 id="pathl">How it gets there</h4><div class="bar" id="paths"></div>
<div id="wst"><canvas id="wc" width="1600" height="900"></canvas></div><div class="bar" id="opt"></div><div class="tw"><table class="say"><tbody id="say"></tbody></table></div>
<p>Two colours can meet: red pepper stays red and tea stays green, while the element colours the edge, the bits that fly off and the burst.</p>
<h2>The same for work: a blow on the anvil</h2><div class="duo"><canvas id="sm" width="760" height="620"></canvas><div class="tw"><table class="say"><tbody><tr><td>The table says</td><td>holds a <b>hammer</b>, strikes <b>hot iron</b>, <b>sparks</b> fly up, sound <b>hammer</b></td></tr><tr><td>Haiku marks</td><td>where the hammer is held, its head, and the spot it hits</td></tr><tr><td>You see and hear</td><td>a faint sweep, sparks and one ring of the hammer, on every blow</td></tr></tbody></table></div></div></div>'''
    return h, js
