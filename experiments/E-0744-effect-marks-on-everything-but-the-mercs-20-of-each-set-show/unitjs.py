"""fight.js for the page: the accepted fight stage (effect-points/weapons.html, effect-needs/stage_play.js) for any fighter; needs window.UNITS"""
import json, base64; N = '../effect-needs/'; Q = '../effect-points/'
b = lambda p: 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def fight(D):
    A = D['attacks']; w = open(Q + 'weapons.html').read(); i, j = w.index('const load = s =>'), w.index('// ---- one play'); H = w[i:j]; S = open(N + 'stage_play.js').read()
    def r(t, a, c): assert t.count(a) >= 1, a[:80]; return t.replace(a, c)
    H = r(H, "shot = u.leaves.length && !['swing', 'thrust', 'slam', 'lash', 'push', 'strike', 'claw', 'bite'].includes(u.how)", 'shot = !!cur.kind'); H = r(H, "shot || k === 'creature' ? 330", 'shot ? 330'); H = r(H, "k === 'holy'", 'false')
    H = r(H, "if (b.k === 'spark') {", "if (b.k === 'drop') { const v = Math.atan2(b.vy, b.vx); c.translate(b.x, b.y); c.rotate(v); c.fillStyle = b.c; c.beginPath(); c.ellipse(0, 0, s * 1.5, s * .8, 0, 0, 7); c.fill(); c.restore(); continue } if (b.k === 'spark') {")
    H = r(H, "Object.assign(new Image(), { src: IMG[s] })", "Object.assign(new Image(), { src: IMG[s] || window.UPIC[s] })")
    S = S[S.index('const hex = '):S.index('const PN = {')]; S = r(S, "k === 'heavy'", 'U[k].heavy'); S = r(S, "k === 'shield'", "U[k].how === 'push'"); S = r(S, "many = ['star', 'knife'].includes(kd0) ? Math.min(3, Math.max(2, LV.length)) : 1", 'many = Math.min(6, Math.max(1, U[k].count || 1))')
    TY = [dict(n=x['name'], m=x['main'], l=x['light'], d=x['deep'], burst=x['burst']) for x in A['elements']]
    return "window.Fight = (() => { const IMG = " + json.dumps({'room': b(Q + 'i/w-room.webp'), 'foe-idle': b(Q + 'i/w-foe-idle.webp'), 'foe-hurt': b(Q + 'i/w-foe-hurt.webp')}) + ", U = {}, TY = " + json.dumps(TY) + ", W = 1600, H = 900, G = 806, Z = 1.14, FX = 1130, PI = Math.PI, I = {}; let c, cur = {}, T = TY[0], slow = 0, pts = 0, t0 = 0, parts = [], fired = new Set(), pl;\n" + H + S + '''
const pick = u => { U[u.k] = { ...u, idle: u.f.idle, windup: u.f.windup, attack: u.f.attack }; for (const n of ['windup', 'attack', 'idle']) { U[u.k][n].points = U[u.k][n].points || {} } ['idle', 'windup', 'attack'].forEach(n => load(u.k + '-' + n)); cur = { f: u.k, kind: u.kind, way: u.how, path: u.path, own: u.own }; T = TY.find(t => t.n === u.el) || TY[0]; pl = plan(u.k); parts = []; fired = new Set(); t0 = 0 };
return { pick(u, cv) { c = cv.getContext('2d'); pick(u) }, step(dt) { t0 += dt * 1000 / (slow ? 5 : 1); if (t0 > END) { t0 = 0; fired = new Set() } draw(t0, dt / (slow ? 5 : 1)) }, at(ms) { t0 = 0; fired = new Set(); parts = []; for (let t = 0; t <= ms; t += 25) draw(t, .025) }, set slow(v) { slow = v }, set pts(v) { pts = v }, img: load } })();
'''
