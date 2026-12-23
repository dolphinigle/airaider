"""E-0634: walk drawings from a stick-figure guide whose near and far limbs have different colours, so that the model cannot draw the same leg in front twice.
  python3 -B walk.py template | prompts | draw NAME..   (Codex subscription; files under WORK)"""
import json, math, os, shutil, subprocess, sys, tempfile, threading, time
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = '/mnt/work/airaider-splash/pages/anim'
D = '/home/irvan/airaider/3/experiments/E-0628-v6-sprite-sheet-demo-six-units-the-fourteen-v6-frames-writte'
STYLE = json.load(open(HERE + '/../../v5/src/unitart/sprite-prompt.json'))['style']
UNITS = {'wolf': 'wolfkin-man/two-handed-heavy-2', 'orc': 'orc-man/thrall-cooking-1', 'sabre': 'easterner-woman/dual-wield-2'}
RED, BLUE, OR, LB, GREY = '#d81e1e', '#1e46d8', '#ff9a1e', '#59b8ff', '#c9c9c9'
def limb(d, x, y, a1, a2, l1, l2, c, w, foot=None):
    """two bones from (x, y); angles in degrees from straight down, positive to the right"""
    k = (x + l1 * math.sin(math.radians(a1)), y + l1 * math.cos(math.radians(a1))); e = (k[0] + l2 * math.sin(math.radians(a2)), k[1] + l2 * math.cos(math.radians(a2)))
    for p, q in ((( x, y), k), (k, e)):
        d.line([p, q], fill='black', width=w + 10)
    for p in ((x, y), k, e): d.ellipse([p[0] - w / 2 - 5, p[1] - w / 2 - 5, p[0] + w / 2 + 5, p[1] + w / 2 + 5], fill='black')
    for p, q in (((x, y), k), (k, e)): d.line([p, q], fill=c, width=w)
    for p in ((x, y), k, e): d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=c)
    if foot is not None:
        t = (e[0] + 46 * math.cos(math.radians(foot)), e[1] - 46 * math.sin(math.radians(foot))); d.line([e, t], fill='black', width=w + 8); d.line([e, t], fill=c, width=w - 2)
# near leg (thigh, shin, foot), far leg, near arm, far arm, body lift
STEP = {'a': (42, 26, 18), 'b': (-30, -48, -38)}; PASS_S = (2, -2, 0); PASS_L = (48, -40, -20)
CELLS = [(STEP['a'], STEP['b'], (-38, -14), (40, 62), 0), (PASS_S, PASS_L, (-6, 14), (8, 26), 14), (STEP['b'], STEP['a'], (36, 58), (-38, -16), 0), (PASS_L, PASS_S, (6, 24), (-8, 12), 14)]
def template():
    im = Image.new('RGB', (1024, 1024), '#ff00ff'); d = ImageDraw.Draw(im)
    for i, (n, f, na, fa, up) in enumerate(CELLS):
        ox, oy = (i % 2) * 512, (i // 2) * 512; cx = ox + 250; hip = oy + 340 - up; l1, l2 = 62, 62
        foot = lambda L: L[2]
        limb(d, cx + 26, hip - 118, fa[0], fa[1], 50, 46, LB, 24); limb(d, cx + 12, hip, f[0], f[1], l1, l2, BLUE, 34, foot(f))
        d.rounded_rectangle([cx - 62, hip - 146, cx + 62, hip + 26], 46, fill=GREY, outline='black', width=6)
        limb(d, cx - 12, hip, n[0], n[1], l1, l2, RED, 34, foot(n))
        d.ellipse([cx - 78, hip - 296, cx + 82, hip - 136], fill=GREY, outline='black', width=6); d.polygon([(cx + 76, hip - 226), (cx + 104, hip - 206), (cx + 76, hip - 196)], fill=GREY, outline='black')
        limb(d, cx - 22, hip - 118, na[0], na[1], 50, 46, OR, 24)
    for a in ([(511, 0), (511, 1024)], [(0, 511), (1024, 511)]): d.line(a, fill='#00ffff', width=4)
    im.save(WORK + '/in/template.png')
CARRY = {'wolf': 'His near hand carries the iron maul in every frame, its shaft upright and close to his side; his far arm swings.', 'orc': 'His near hand carries the wooden ladle upright in every frame; his far arm swings.', 'sabre': 'Her near hand carries one curved sabre upright and close to her side in every frame, the second sabre sheathed at her sash; her far arm swings.'}
def prompts():
    P = {x['id']: x for x in json.load(open(D + '/poses.json'))}
    for k, u in UNITS.items():
        x = P[u]; s = 'her' if 'woman' in u else 'his'
        t = f'''Draw a production 2D RPG sprite sheet, 1024 × 1024 pixels, a four-frame walk cycle of ONE adult. Input 1 is the pose guide: four mannequins in a 2 × 2 grid. Copy its thin cyan separators exactly and copy each mannequin's legs and lean exactly, then replace the mannequin with the character. Input 2 is this character's splash. Match face, species, hair, build, palette, clothing and kit, leave out the setting.
Adult {x['who'].rstrip('.')}.
{STYLE['proportions']} {STYLE['rendering']}
The mannequin colours are only labels: the red leg is the character's near leg, in front of the body, closest to us; the blue leg is the far leg, partly hidden behind the near leg.
1 top left, near-leg step: walking to the right with a long stride, the NEAR leg (red) reaches forward to the right with its heel on the ground, the FAR leg (blue) trails behind to the left on its toes.
2 top right, passing: the near leg stands straight under the body, the far leg's knee is lifted and swings forward past it.
3 bottom left, far-leg step: the FAR leg (blue) reaches forward to the right with its heel on the ground and is partly behind the body, the NEAR leg (red) trails behind to the left on its toes. So at the hips the trailing leg on the LEFT is painted in front, whole and unbroken, and the leg reaching RIGHT comes out from behind it, darker in its shade. This is the opposite overlap of picture 1.
4 bottom right, passing: the far leg stands straight under the body, the near leg's knee is lifted and swings forward in front of it.
{CARRY[k]}
The head, face, chest and outfit stay the same size and in the same place in all four frames; only the legs, the arms and the hanging cloth and hair change. Face screen right in three-quarter view, all feet on the same baseline as the mannequins. A calm, confident walk. No lettering, numbers, ground shadows, furniture or extra characters. Sharp clean edges at full resolution.
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Fit the whole body, ears, tail, hems and every weapon inside each cell with generous clear margins all around.
No painted effects, light, motion lines or dust. Keep the cyan dividers intact.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
'''
        open(f'{HERE}/walk-{k}.txt', 'w').write(t); shutil.copy(f'{D}/raw/inputs/{u.replace("/", "--")}.png', f'{WORK}/in/{k}.png')
def draw(n):
    k = n.split('-')[0]; o = f'{WORK}/out/walk-{n}.png'
    if os.path.exists(o): return
    w = tempfile.mkdtemp(prefix='walk-', dir=WORK); tmp = w + '/out.png'; t = time.time()
    b = f'Use the built-in Codex image tool once on the ChatGPT subscription. Read "{HERE}/walk-{k}.txt" and pass its whole text verbatim as the prompt. Size 1024x1024. Set transparent_background false. Pass both attached pictures as the referenced images, in the order attached. Locate the generated PNG from output_hint and copy its unmodified bytes to "{tmp}". Report the saved path or the exact provider error.'
    p = subprocess.run(['timeout', '-k', '30', '900', 'codex', 'exec', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '--ephemeral', '--enable', 'code_mode', '--enable', 'image_generation', '-m', 'gpt-6.2-sol', '-c', 'model_reasoning_effort="low"', '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"', '-s', 'danger-full-access', '-i', WORK + '/in/template.png', '-i', f'{WORK}/in/{k}.png', '--', b], cwd=w, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace')
    ok = os.path.exists(tmp) and os.path.getsize(tmp) > 200000
    if ok: shutil.move(tmp, o)
    else: open(f'{WORK}/logs/{n}.txt', 'w').write(p.stdout[-2000:] + '\n----\n' + p.stderr[-4000:])
    print(n, 'ok' if ok else 'FAILED', int(time.time() - t), 's', flush=True); shutil.rmtree(w, ignore_errors=True)
if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'draw':
        for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)   # never the paid API
        T = [threading.Thread(target=draw, args=(n,)) for n in sys.argv[2:]]; [x.start() for x in T]; [x.join() for x in T]
    else: {'template': template, 'prompts': prompts}[c]()
