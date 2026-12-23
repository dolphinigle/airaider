"""The second step made from the first: code mirrors the legs under the hips (so the near leg trails, still in front), the painter only repairs feet, hem and arms. python3 -B walkflip.py prep | draw N"""
import json, os, sys, threading, queue, numpy as np
from PIL import Image, ImageDraw
import poses as Q
W = Q.W; HIP = {'orc-man--doctor-2': .62, 'catkin-man--two-handed-heavy-3': .68, 'catkin-man--bow-2': .68}
def load(u):
    m = Image.open(f'{W}/pub/s/{u}-10.webp').convert('RGBA'); return m.crop(m.getbbox())
def hybrid(u):
    m = load(u); a = np.asarray(m).copy(); h = a.shape[0]; y = int(h * HIP.get(u, .66)); al = a[..., 3] > 110
    row = np.where(al[y - 3:y + 4].any(0))[0]; foot = np.where(al[-int(h * .1):].any(0))[0]; lo = a[y:]; c = (foot.min() + foot.max()) / 2   # mirrored about the middle of the stride
    P = 80; o = np.zeros((h, a.shape[1] + 2 * P, 4), 'uint8'); fl = lo[:, ::-1]; dx = P + round(2 * c - (a.shape[1] - 1)); x0 = max(0, dx); w = min(fl.shape[1], o.shape[1] - x0); s = x0 - dx; w = min(w, fl.shape[1] - s); o[y:, x0:x0 + w] = fl[:, s:s + w]
    up = a[:y]; t = o[:y, P:P + a.shape[1]]; k = up[..., 3:] > 110; t[:] = np.where(k, up, t); o = Image.fromarray(o, 'RGBA'); return o.crop(o.getbbox())
def prep():
    U = [Q.Q8(x['id']) for x in json.load(open(Q.HERE + '/poses.json'))]; J = {}
    for k in range(3):
        o = Image.new('RGB', (1024, 1024), '#ff00ff'); d = ImageDraw.Draw(o)
        for i, u in enumerate(U[4 * k:4 * k + 4]):
            m = hybrid(u); f = min(430 / m.height, 460 / m.width); m = m.resize((round(m.width * f), round(m.height * f)), Image.LANCZOS); cx, cy = 256 + 512 * (i % 2), 512 * (i // 2) + 484; o.paste(m.convert('RGB'), (cx - m.width // 2, cy - m.height), m.getchannel('A').point(lambda v: 255 if v > 110 else 0))
        d.rectangle((509, 0, 514, 1023), fill='#00ffff'); d.rectangle((0, 509, 1023, 514), fill='#00ffff'); o.save(f'{W}/in/flip-{k}.png')
        open(f'{Q.HERE}/prompts-walk/flip-{k}.txt', 'w').write(f'''The input is a 2D RPG sprite sheet, 1024 × 1024 pixels, four cells split by cyan lines, each with a character walking to the right. Their legs were pasted in roughly and need repair: the feet point the wrong way and the hips do not join. Draw the same sheet with the legs repaired. Face, hair, body, clothes, gear, size and place stay exactly as they are.
{Q.S.STYLE['proportions']} {Q.S.STYLE['rendering']}
The repaired legs: both knees bend and both feet point to the RIGHT, the way the character walks, heel of the right-hand foot down, the left-hand foot pushing off on its toes. The leg on the LEFT of the picture stays the one in front of the other, nearest to us: its thigh is whole and unbroken from hip to foot, in full light. The leg on the RIGHT comes out from behind it, in deep shadow. Skirts, belts and tails join the hips cleanly.
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Every figure fits inside its own cell with a clear margin all around.
Effects: only the characters. No motion lines, dust or shadow on the ground.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
'''); J[f'flip-{k}'] = [f'{W}/in/flip-{k}.png']
    json.dump(J, open(W + '/jobs-flip.json', 'w'), indent=1); print(len(J))
def draw(k):
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)
    T = [threading.Thread(target=Q.one, args=x) for x in json.load(open(W + '/jobs-flip.json')).items()]; [t.start() for t in T]; [t.join() for t in T]
if __name__ == '__main__': prep() if sys.argv[1] == 'prep' else draw(3)
