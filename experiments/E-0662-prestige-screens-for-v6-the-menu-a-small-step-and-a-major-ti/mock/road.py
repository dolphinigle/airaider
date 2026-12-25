"""The ladder's stretch from tier 8 to tier 10 as cards on a road, from v5's own ladder and the game's own art -> raw/refs/road.png (the plan for the drawings), and the gift alone -> gift.png. Usage: road.py"""
import sys, os, glob
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, glob.glob(H + '/../E-0661*/mock')[0]); import sheet as S
S.R = os.path.realpath(H + '/raw/refs')
B = S.P + 'box-2{}c.webp'; S.ART.update(box2a=B.format(1), box2b=B.format(2), box2c=B.format(3), relic4=S.A + 'r-bundle-4.webp' if os.path.exists(S.A + 'r-bundle-4.webp') else S.ART['relic'], orb='', cage4=S.A + 'cage-4.webp', book2=S.P + 'f-farming.webp')
ST = {1: '★', 2: '★★', 2.5: '★★½', 3: '★★★', 4: '★★★★'}
def card(a, c, n, done=0, scale=1):
    x = S.item('a', a, c, ST[n])
    if a == 'orb': x = x.replace('background-image:url(file://);', 'width:92px;height:92px;margin:6px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff,#bfe6e0 22%,#5aa7a8 55%,#2c5d6b 85%);box-shadow:inset -6px -8px 14px #1b3c48')
    return f'<div class="k {"done" if done else ""}">{x}{"<u>✓</u>" if done else ""}</div>'
#  Prestige, cards, paid, manpower to, tier name
T = [(160, [('cage4', 'purple', 4)], 1, 14, 'Reputable'), (169, [('box2a', 'green', 2)], 1, 0, 0), (178, [('potion', 'blue', 2.5)], 1, 0, 0), (189, [('box2b', 'green', 2)], 0, 0, 0), (200, [('orb', 'green', 2)], 0, 0, 0), (212, [('relic4', 'purple', 4), ('book', 'blue', 2.5)], 0, 15, 'Respected'), (224, [('potion', 'blue', 2.5)], 0, 0, 0), (236, [('book2', 'blue', 1)], 0, 0, 0), (249, [('box2c', 'green', 2)], 0, 16, 0)]
CSS = S.CSS % (S.P, 205) + '''body{width:1900px;height:520px;padding:0;background:#241d2b;position:relative}.s{position:absolute;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;bottom:130px}.g2{display:flex;gap:6px}.k{position:relative}.done .a{filter:grayscale(.6) brightness(.6)}.k u{position:absolute;right:-8px;top:-10px;width:44px;height:44px;border-radius:50%;background:#3f9a4a;color:#fff;text-align:center;line-height:44px;text-decoration:none;font-size:30px}
.s h3{margin:0 0 6px;color:#ffd76a;font-size:36px}.s p{margin:0 0 8px;color:#fff;font-size:26px}.bar{position:absolute;left:30px;right:30px;bottom:84px;height:26px;border-radius:13px;background:#0d0a12;box-shadow:0 0 0 3px #b98b3a}.bar i{position:absolute;inset:0 auto 0 0;background:#8a5be0;border-radius:13px}.n{position:absolute;bottom:26px;transform:translateX(-50%);color:#fff;font-size:34px}'''
X = [110, 300, 490, 680, 870, 1130, 1390, 1580, 1770]
s = ''.join(f'<div class=s style="left:{x}px">{f"<h3>{t}</h3>" if t else ""}{f"<p>👥 {m}</p>" if m else ""}<div class=g2>{"".join(card(*c, d) for c in cs)}</div></div><div class=n style="left:{x}px">{p}</div>' for x, (p, cs, d, m, t) in zip(X, T))
if __name__ == '__main__':
    S.shot(f'<meta charset=utf-8><style>{CSS}</style>{s}<div class=bar><i style="width:{490 + 190 * 8 / 11 - 30:.0f}px"></i></div>', 'road', 1900, 520)
    S.shot(f'<meta charset=utf-8><style>{CSS}body{{width:700px;height:360px}}.g2{{position:absolute;left:60px;top:40px;zoom:1.6}}</style><div class=g2>{card("box2b", "green", 2)}</div>', 'step', 700, 360)
