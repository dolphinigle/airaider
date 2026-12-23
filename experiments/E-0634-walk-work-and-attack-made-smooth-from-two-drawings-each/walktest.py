"""E-0634, wider test of the two opposite steps (D-1103 point 2123): six full 14-frame sheets of E-0628's units whose walk cells hold the coloured mannequins, and six harder outfits on the small 2 x 2 sheet.
  python3 -B walktest.py prep | draw N"""
import glob, json, os, queue, re, shutil, subprocess, sys, tempfile, threading, time
import numpy as np
from PIL import Image
import walk as K
sys.path.insert(0, glob.glob(K.HERE + '/../E-0628-*')[0]); import sheet as S
O = '/mnt/work/airaider-splash/pages/walktest'; Q8 = lambda s: s.replace('/', '--')
SMALL = {'westerner-woman/frost-1': 'Her near hand carries the small birdcage at her side in every frame; her far arm swings.', 'westerner-man/fire-2': 'His hands are empty in every frame; both arms swing.', 'elf-man/smithing-2': 'His near hand carries the folded burnishing cloth in every frame; his far arm swings.',
         'orc-woman/two-handed-heavy-1': 'Her near hand carries the huge cleaver upright and close to her side in every frame; her far arm swings.', 'southerner-woman/dual-wield-1': 'Her near hand carries one bone dagger low at her side in every frame, the other sheathed; her far arm swings.', 'southerner-woman/tailoring-3': 'Her hands are empty in every frame; both arms swing.'}
W_A = '11 Walk A, near-leg step. Copy the mannequin\'s legs: walking right with a long stride, the NEAR leg (red) reaches forward to the right, heel down, painted in front, the FAR leg (blue) trails behind to the left on its toes. Carry idle gear close.'
W_B = '12 Walk B, far-leg step. Copy the mannequin\'s legs: the FAR leg (blue) reaches forward to the right, heel down, the NEAR leg (red) trails behind to the left on its toes. So at the hips the trailing leg on the LEFT is painted in front, whole and unbroken, and the leg reaching RIGHT comes out from behind it, darker in its shade: the opposite overlap of Walk A. Same gear, same hand, head and chest in the same place.'
V2_A = "11 Walk A. Walking right in a long stride, legs copied from the mannequin. The bright red leg is the NEAR leg: it reaches forward to the RIGHT, heel down, in full light, whole from hip to boot. The dark blue leg is the FAR leg: it trails back to the LEFT on its toes, painted in deep shadow, clearly darker, its thigh hidden behind the near thigh. Carry idle gear close."
V2_B = "12 Walk B, the next step, the legs have changed places. The dark blue FAR leg now reaches forward to the RIGHT, heel down, painted in deep shadow, clearly darker, its thigh hidden behind the near thigh. The bright red NEAR leg now trails back to the LEFT on its toes, in full light, whole from hip to boot. So the LIT leg is on the right in Walk A and on the left in Walk B. Same gear, same hand, head and chest in the same place."
def prep2():
    """second try: the far leg a dark navy on the guide and in deep shadow on the character"""
    a = np.array(Image.open(O + '/in/template14.png').convert('RGB')).astype(int); b = a[676:]; m = (b[..., 2] > b[..., 0] + 60) & (b[..., 2] > 120) & (b[..., 1] < 200) & (b[..., 0] < 120); m[:, 508:] = False; b[m] = (b[m] * .42).astype(int); Image.fromarray(a.astype('uint8')).save(O + '/in/template14b.png')
    J = json.load(open(O + '/jobs.json')); K2 = {}
    for n in [x for x in J if x.startswith('full-')]:
        p = open(f'{O}/prompts/{n}.txt').read().replace(W_A, V2_A).replace(W_B, V2_B).replace('the red leg is the near leg, closest to us, the blue leg the far leg; the colours are only labels.', 'the bright red leg is the near leg, closest to us and lit, the dark blue leg the far leg, in shadow; the colours are only labels.'); assert V2_A in p and V2_B in p and 'in shadow; the colours' in p
        n2 = n.replace('full-', 'full2-'); open(f'{O}/prompts/{n2}.txt', 'w').write(p); K2[n2] = [O + '/in/template14b.png', J[n][1]]
    json.dump({**J, **K2}, open(O + '/jobs.json', 'w'), indent=1); print(len(K2), int(m.sum()))
def prep():
    for d in ('in', 'prompts', 'out', 'logs'): os.makedirs(f'{O}/{d}', exist_ok=True)
    T = Image.open(S.TEMPLATE).convert('RGB'); G = Image.open(K.WORK + '/in/template.png').convert('RGB')
    for c, (x, y) in enumerate(((0, 0), (0, 512))):                     # guide cells 1 and 3
        m = G.crop((x + 30, y + 4, x + 480, y + 507)); a = np.array(m).astype(int); body = ~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)); ys, xs = np.where(body); m = m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        k = 240 / m.height; m = m.resize((round(m.width * k), 240), Image.LANCZOS); x0, x1 = (0, 250) if c == 0 else (256, 508); T.paste('#ff00ff', (x0, 676, x1, 1008)); T.paste(m, ((x0 + x1 - m.width) // 2, 988 - 240))
    T.save(O + '/in/template14.png'); jobs = {}
    for x in json.load(open(K.D + '/poses.json')):
        n = Q8(x['id']); p = open(glob.glob(K.HERE + '/../E-0628-*')[0] + f'/prompts/{n}.txt').read()
        p, a = re.subn(r'^11 Walk A\..*$', W_A, p, flags=re.M); p, b = re.subn(r'^12 Walk B\..*$', W_B, p, flags=re.M); q = p.replace('Replace every placeholder.', 'Replace every placeholder. In cells 11 and 12 the mannequins are the pose: the red leg is the near leg, closest to us, the blue leg the far leg; the colours are only labels.'); assert a == b == 1 and q != p
        open(f'{O}/prompts/full-{n}.txt', 'w').write(q); jobs['full-' + n] = [O + '/in/template14.png', f'{K.D}/raw/inputs/{n}.png']
    base = open(K.HERE + '/walk-sabre.txt').read(); S.HERE = O
    for s, carry in SMALL.items():
        r, l = S.unit(s); n = Q8(s); S.cut(s); t, g = s.split('/')[0].rsplit('-', 1)
        who = f"{t.replace('westerner', 'Western').replace('southerner', 'Southern')} {g}, {l['look']}; {S.BULGE.sub('', l['out'])}".rstrip('.')
        p = re.sub(r'^Adult Korean woman.*$', lambda _: f'Adult {who}.', base, flags=re.M); q = re.sub(r'^Her near hand carries one curved.*$', lambda _: carry, p, flags=re.M); assert p != base and q != p
        open(f'{O}/prompts/small-{n}.txt', 'w').write(q); jobs['small-' + n] = [K.WORK + '/in/template.png', f'{O}/raw/inputs/{n}.png']
    json.dump(jobs, open(O + '/jobs.json', 'w'), indent=1); print(len(jobs)); print(q[:900])
def one(n, pics):
    o = f'{O}/out/{n}.png'
    if os.path.exists(o): return
    w = tempfile.mkdtemp(prefix='wt-', dir=O); tmp = w + '/out.png'; t = time.time(); size = '1280x1008 (80:63)' if n.startswith('full') else '1024x1024'
    b = f'Use the built-in Codex image tool once on the ChatGPT subscription. Read "{O}/prompts/{n}.txt" and pass its whole text verbatim as the prompt. {size} or the nearest size the tool allows; if the tool has no size setting, leave it out. Set transparent_background false. Pass both attached pictures as the referenced images, in the order attached. Locate the generated PNG from output_hint and copy its unmodified bytes to "{tmp}". Report the saved path or the exact provider error.'
    p = subprocess.run(['timeout', '-k', '30', '900', 'codex', 'exec', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '--ephemeral', '--enable', 'code_mode', '--enable', 'image_generation', '-m', 'gpt-6.2-sol', '-c', 'model_reasoning_effort="low"', '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"', '-s', 'danger-full-access', '-i', pics[0], '-i', pics[1], '--', b], cwd=w, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace')
    ok = os.path.exists(tmp) and os.path.getsize(tmp) > 200000
    if ok: shutil.move(tmp, o)
    else: open(f'{O}/logs/{n}.txt', 'w').write(p.stdout[-2000:] + '\n----\n' + p.stderr[-4000:])
    print(time.strftime('%H:%M'), n, 'ok' if ok else 'FAILED', int(time.time() - t), 's', flush=True); shutil.rmtree(w, ignore_errors=True)
def draw(k):
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)   # never the paid API
    q = queue.Queue(); [q.put(x) for x in json.load(open(O + '/jobs.json')).items()]
    def go():
        while True:
            try: x = q.get_nowait()
            except queue.Empty: return
            one(*x)
    T = [threading.Thread(target=go) for _ in range(k)]; [t.start() for t in T]; [t.join() for t in T]
if __name__ == '__main__': {'prep': prep, 'prep2': prep2}[sys.argv[1]]() if sys.argv[1] != 'draw' else draw(int(sys.argv[2]))
