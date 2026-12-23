"""The second step with the OTHER leg in front: two ways tried on the twelve. python3 -B walkfix.py prep | draw N
  full-*: the whole sheet again, coloured walking mannequins (E-0634) in the two walk cells; pair-*: three finished first steps on the left, the painter adds only the second steps."""
import json, os, re, sys, threading, queue, numpy as np
from PIL import Image, ImageDraw
import poses as Q
W = Q.W; Q.S.HERE = W; G = '/mnt/work/airaider-splash/pages/walktest/in/template14b.png'
def mann(i):   # 0: near leg (red) forward, 1: far leg (dark blue) forward
    x0, x1 = ((0, 250), (256, 508))[i]; m = Image.open(G).convert('RGB').crop((x0, 676, x1, 1008)); a = np.array(m).astype(int); b = ~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)) & ~((a[..., 0] < 60) & (a[..., 1] > 200) & (a[..., 2] > 200)); ys, xs = np.where(b); return m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
A = 'Walking, a long step with the near leg in front. '; B = 'Walking, the next step, the same bearing with the far leg in front.'
HAND = {'wolfkin-man/intimidation-1': 'whip in the near hand', 'catkin-man/bow-2': 'bow in the far hand, the near hand on the string', 'westerner-woman/thrall-melee-2': 'one hatchet in each hand', 'northerner-woman/elemental-2': ''}   # every other one: both hands
def hand(s):
    h = HAND.get(s, 'both hands on the weapon, the near hand lower on the grip'); return f' In the wind-up and in the attack alike: {h}. No hand changes over; the near hand is the one closest to us.' if h else ''
def prep():
    T = Image.open(W + '/in/template.png').convert('RGB'); H = 240
    for i, (x0, x1) in enumerate(((0, 250), (256, 506))):
        m = mann(i); m = m.resize((round(m.width * H / m.height), H), Image.LANCZOS); T.paste('#ff00ff', (x0, 676, x1, 1008)); T.paste(m, ((x0 + x1 - m.width) // 2, 988 - H))
    T.save(W + '/in/template-walk.png'); J = {}; L = json.load(open(Q.HERE + '/poses.json')); os.makedirs(Q.HERE + '/prompts-walk', exist_ok=True)
    for x in L:
        n = Q.Q8(x['id']); p = open(f'{Q.HERE}/prompts/{n}.txt').read(); assert A in p and B in p
        p = p.replace(A + Q.dot(x['walk']), 'Walking, first step. ' + Q.dot(x['walk']) + ' The legs are those of the placeholder there: the near leg, bright red on it, reaches forward to the right, whole from hip to boot and in full light; the far leg, dark blue on it, trails back on its toes in deep shadow, its thigh hidden behind the near one. The free arm swings back.')
        p = p.replace(B, 'Walking, second step, the same bearing, and the legs have changed places. The far leg, dark blue on the placeholder, now reaches forward to the right in deep shadow, coming out from behind; the near leg, bright red on it, now trails back to the left on its toes, whole from hip to boot and in full light. The free arm swings forward. So the lit leg is on the right in the first step and on the left in the second.')
        p = p.replace('The placeholder shows how tall the character is.', 'The placeholder shows how tall the character is; the red and blue legs of the two walking ones are only labels for near and far.')
        k = 'reaching to the right through its wide cell. ' + Q.dot(x['attack']); assert k in p; p = p.replace(k, k + hand(x['id']))
        open(f'{Q.HERE}/prompts-walk/full-{n}.txt', 'w').write(p); J['full-' + n] = [W + '/in/template-walk.png', f'{W}/raw/inputs/{n}.png']
    for k in range(4):
        U = L[3 * k:3 * k + 3]; o = Image.new('RGB', (1024, 1536), '#ff00ff'); d = ImageDraw.Draw(o)
        for r, x in enumerate(U):
            m = Image.open(f"{W}/pub/s/{Q.Q8(x['id'])}-10.webp").convert('RGBA'); f = min(440 / m.height, 480 / m.width); m = m.resize((round(m.width * f), round(m.height * f)), Image.LANCZOS); a = m.getchannel('A').point(lambda v: 255 if v > 110 else 0); o.paste(m.convert('RGB'), (256 - m.width // 2, 512 * r + 486 - m.height), a)
            g = mann(1); h = min(430, m.height); g = g.resize((round(g.width * h / g.height), h), Image.LANCZOS); o.paste(g, (768 - g.width // 2, 512 * r + 486 - h))
        d.rectangle((509, 0, 514, 1535), fill='#00ffff'); [d.rectangle((0, y, 1023, y + 5), fill='#00ffff') for y in (509, 1021)]; o.save(f'{W}/in/pair-{k}.png')
        open(f'{Q.HERE}/prompts-walk/pair-{k}.txt', 'w').write(f'''The input is a 2D RPG sprite sheet, 1024 × 1536 pixels (2:3), three rows of two cells split by cyan lines. The left cell of each row holds a finished character in the first step of a walk. The right cell holds a mannequin in the second step. Draw the same sheet with each mannequin replaced by the character of its row, taking the second step. The left column and the cyan lines stay exactly as they are.
{Q.S.STYLE['proportions']} {Q.S.STYLE['rendering']}
The second step: the character walks on to the right with the same bearing, the same face, clothes, size and gear, everything carried in the same hand, and the legs have changed places. Copy the mannequin's legs; its colours are only labels. The far leg, dark blue on the mannequin, reaches forward to the right, painted in deep shadow, coming out from behind the other. The near leg, bright red on the mannequin, trails back to the left on its toes, painted in front, whole from hip to boot and in full light. The free arm swings the other way.
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Every figure fits inside its own cell with a clear margin all around.
Effects: only the characters. No motion lines, dust or shadow on the ground.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
'''); J[f'pair-{k}'] = [f'{W}/in/pair-{k}.png']
    json.dump(J, open(W + '/jobs-walk.json', 'w'), indent=1); print(len(J))
def draw(k):
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)
    q = queue.Queue(); J = json.load(open(W + '/jobs-walk.json')); [q.put(x) for x in sorted(J.items(), key=lambda z: z[0][0] != 'p')]
    def go():
        while True:
            try: n, p = q.get_nowait()
            except queue.Empty: return
            Q.one(n, p)
    T = [threading.Thread(target=go) for _ in range(k)]; [t.start() for t in T]; [t.join() for t in T]
if __name__ == '__main__': prep() if sys.argv[1] == 'prep' else draw(int(sys.argv[2]))
