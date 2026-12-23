"""Round 3: the second walk picture is the knee lift (the front leg of the stride now stands straight, the other knee swings up high in front), so the two outlines cannot be alike; plain grey dummies, no word on shade (the designer: "you forcing shade is bad"). Fighters at their workplace.  python3 -B walkknee.py prep | draw N"""
import glob, json, os, queue, sys, threading, numpy as np
from PIL import Image, ImageDraw
import poses as Q, walkfix as F
sys.path.insert(0, glob.glob(Q.HERE + '/../E-0634-*')[0]); import walk as K
W = Q.W; G = '#c9c9c9'
def mann(n, f, na, fa, up):
    im = Image.new('RGB', (512, 512), '#ff00ff'); d = ImageDraw.Draw(im); cx, hip = 250, 340 - up; far = '#a8a8a8'
    K.limb(d, cx + 26, hip - 118, *fa, 50, 46, far, 24); K.limb(d, cx + 12, hip, f[0], f[1], 62, 62, far, 34, f[2]); d.rounded_rectangle([cx - 62, hip - 146, cx + 62, hip + 26], 46, fill=G, outline='black', width=6); K.limb(d, cx - 12, hip, n[0], n[1], 62, 62, G, 34, n[2])
    d.ellipse([cx - 78, hip - 296, cx + 82, hip - 136], fill=G, outline='black', width=6); d.polygon([(cx + 76, hip - 226), (cx + 104, hip - 206), (cx + 76, hip - 196)], fill=G, outline='black'); K.limb(d, cx - 22, hip - 118, *na, 50, 46, G, 24)
    a = np.asarray(im).astype(int); ys, xs = np.where(~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200))); return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
STRIDE = ((42, 26, 18), (-30, -48, -38), (-38, -14), (40, 62), 0); KNEE = ((0, -4, 0), (88, -12, 12), (30, 50), (-34, -10), 14)
A = 'Walking, a long step with the near leg in front. '; B = 'Walking, the next step, the same bearing with the far leg in front.'
def prep():
    Q.prompts(); T = Image.open(W + '/in/template.png').convert('RGB'); H = 240; J = {}
    for (x0, x1), p in (((0, 250), STRIDE), ((256, 506), KNEE)):
        m = mann(*p); m = m.resize((round(m.width * H / m.height), H), Image.LANCZOS); T.paste('#ff00ff', (x0, 676, x1, 1008)); T.paste(m, ((x0 + x1 - m.width) // 2, 988 - H))
    T.save(W + '/in/template-knee.png')
    for x in json.load(open(Q.HERE + '/poses.json')):
        n = Q.Q8(x['id']); p = open(f'{Q.HERE}/prompts/{n}.txt').read(); k = 'reaching to the right through its wide cell. ' + Q.dot(x['attack']); assert A in p and B in p and k in p
        p = p.replace(A, 'Walking, the long step: legs wide apart, front heel landing, back foot pushing off. ').replace(B, 'Walking, the moment after, the same bearing: one leg now stands straight under the body and carries the weight, and the other knee swings up high in front, its foot well off the ground, the arms swung the other way.').replace(k, k + F.hand(x['id']))
        p = p.replace('The placeholder shows how tall the character is.', 'The placeholder shows how tall the character is, and in the two walking cells also how the legs go.')
        open(f'{Q.HERE}/prompts-walk/knee-{n}.txt', 'w').write(p); J['knee-' + n] = [W + '/in/template-knee.png', f'{W}/raw/inputs/{n}.png']
    json.dump(J, open(W + '/jobs-knee.json', 'w'), indent=1); print(len(J))
def prep_leg():
    """the opposite stride again, the dummies' near leg red and far leg blue, no word on light or shade"""
    T = Image.open(W + '/in/template.png').convert('RGB'); H = 240; J = {}; g = Image.open('/mnt/work/airaider-splash/pages/walktest/in/template14.png').convert('RGB')
    for x0, x1 in ((0, 250), (256, 506)):
        m = g.crop((x0 + 3, 676, x1 - 3, 1003)); a = np.asarray(m).astype(int); ys, xs = np.where(~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200))); m = m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); m = m.resize((round(m.width * H / m.height), H), Image.LANCZOS); T.paste('#ff00ff', (x0, 676, x1, 1008)); T.paste(m, ((x0 + x1 - m.width) // 2, 988 - H))
    T.save(W + '/in/template-leg.png')
    for x in json.load(open(Q.HERE + '/poses.json')):
        n = Q.Q8(x['id']); p = open(f'{Q.HERE}/prompts-walk/knee-{n}.txt').read(); i = p.index('Walking, the long step'); j = p.index('The wind-up. ')
        p = p[:i] + 'Walking, first step. ' + Q.dot(x['walk']) + ' The leg nearest to us, red on the placeholder, strides forward to the right; the other, blue, pushes off behind.\nWalking, second step, the same bearing, the legs changed over: the leg nearest to us, red on the placeholder, now pushes off behind on the left, whole from hip to foot; the other, blue, strides forward to the right from behind it. The arms swing the other way.\n' + p[j:]
        p = p.replace('and in the two walking cells also how the legs go.', 'and in the two walking cells also how the legs go; red and blue only mark which leg is which, the character keeps their own colours and even light.')
        open(f'{Q.HERE}/prompts-walk/leg-{n}.txt', 'w').write(p); J['leg-' + n] = [W + '/in/template-leg.png', f'{W}/raw/inputs/{n}.png']
    json.dump(J, open(W + '/jobs-leg.json', 'w'), indent=1); print(len(J))
def draw(k, what='knee'):
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)
    q = queue.Queue(); [q.put(x) for x in json.load(open(W + f'/jobs-{what}.json')).items()]
    def go():
        while True:
            try: x = q.get_nowait()
            except queue.Empty: return
            Q.one(*x)
    T = [threading.Thread(target=go) for _ in range(k)]; [t.start() for t in T]; [t.join() for t in T]
if __name__ == '__main__': {'prep': prep, 'prep_leg': prep_leg}[sys.argv[1]]() if sys.argv[1] != 'draw' else draw(int(sys.argv[2]), *sys.argv[3:])
