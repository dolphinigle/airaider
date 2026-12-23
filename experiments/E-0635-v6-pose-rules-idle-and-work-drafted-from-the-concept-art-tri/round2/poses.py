"""v6 pose rules, idle and work first (unit-art.md section 8): Opus low writes idle, work A and work B from RULES; two units a sheet, cells at the shape they would have in the real 14-frame sheet (work cells 1.4 times the idle's width).
  python3 -B poses.py write | prompts | draw N"""
import glob, json, os, queue, re, shutil, subprocess, sys, tempfile, threading, time
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(HERE + '/../E-0628-*')[0]); import sheet as S
W = '/mnt/work/airaider-splash/pages/pose1'; P = S.P; Q8 = lambda s: s.replace('/', '--')
UNITS = ['catkin-woman/smithing-3', 'wolfkin-man/intimidation-1', 'westerner-woman/negotiation-1', 'elf-man/thrall-lore-3', 'orc-man/doctor-2', 'orc-woman/thrall-cooking-1', 'westerner-woman/thrall-melee-2', 'dragonkin-man/polearm-1', 'catkin-man/two-handed-heavy-3', 'northerner-woman/elemental-2', 'catkin-man/bow-2', 'westerner-woman/holy-3']
RULES = open(HERE + '/rules.md').read()
SYSTEM = '''You pose finished characters of airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world; nothing modern). Each character is fixed: the table row says who they are, the splash lines how they look and what they wear and carry. Their sprite is a small super-deformed anime figure, 2.5 heads tall, facing right, standing on one floor line. You write three pictures of each: the idle, and the two ends of their work.

''' + RULES + '''

Write each picture as one line of 15 to 30 words, what the eye sees, in plain words. Also:
- "who": the figure's identity for the painter, 30 to 50 words, read after "Adult": the race and people, build, skin or fur, hair, face marks, then the outfit with its colours as the splash line has it. Never crotch or bulge words. No weapon and no tool here.
- "station": the work station, 3 to 12 words, the same words as in workA and workB.
- "backdrop": for a second version of the two work pictures: one low piece of the workplace that would stand right behind them, no taller than they are, 5 to 14 words, plain things (a rack hung with tongs and hammers, a shelf of jars). Do not name it in workA or workB.
Attractive, confident adults, safe for work.'''
F = ['who', 'station', 'backdrop', 'idle', 'workA', 'workB']
def write():
    rows = []
    for s in UNITS:
        r, l = S.unit(s); rows.append(json.dumps({'id': s, 'kind': r['kind'], 'name': r['name'], 'twist': r['twist'], 'personality': r['personality'], 'expression': r['expression'], 'body': r.get('bodyText') or r['body'], 'job': r['job'], 'work': r['work'], 'splash': {'pose': l['pose'], 'faces': l['faces'], 'look': l['look'], 'out': S.BULGE.sub('', l['out']), 'restraints': l.get('res', ''), 'kit': l['kit'], 'ears': l.get('ears', '')}}, ensure_ascii=False))
    msg = '\n'.join(rows) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", ' + ', '.join(f'"{f}"' for f in F) + '}.'
    def go():
        r = P.lastjson(P.ask(SYSTEM, msg, effort='low', writes=False)[0], len(UNITS)); assert [x['id'] for x in r] == UNITS
        for x in r: assert all(x.get(f) for f in F) and not re.search(r'crotch|bulge|genital', json.dumps(x), re.I), x['id']
        return r
    r = P.tries(go, 'poses'); json.dump(r, open(HERE + '/poses.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: print(x['id'], '| ST', x['station'], '| BD', x['backdrop'], '\n  I:', x['idle'], '\n  A:', x['workA'], '\n  B:', x['workB'], '\n  who:', x['who'])
def dot(s): s = s.strip().rstrip('.'); return s[0].upper() + s[1:] + '.'
CELLS = [(0, 336), (342, 808), (814, 1280)]
def template():
    T = Image.open(S.TEMPLATE).convert('RGB'); o = Image.new('RGB', (1280, 1008), '#ff00ff'); d = ImageDraw.Draw(o); k = 1.5
    for r in range(2):
        for c, (x0, x1) in enumerate(CELLS):
            m = T.crop((4, 60, 246, 316)); a = np.array(m).astype(int); b = ~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)); ys, xs = np.where(b); m = m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS)
            y = 504 * r + 478 - m.height; o.paste(m, (((x0 + x1) // 2 if c == 0 else x0 + 125) - m.width // 2, y))
            if c: d.rectangle((x0 + 235, 504 * r + 330, x1 - 45, 504 * r + 477), fill='#9a9a9a', outline='#222222', width=4)
    for x in (336, 808): d.rectangle((x, 0, x + 5, 1007), fill='#00ffff')
    d.rectangle((0, 501, 1279, 506), fill='#00ffff'); os.makedirs(W + '/in', exist_ok=True); o.save(W + '/in/template.png')
def prompts():
    template(); os.makedirs(HERE + '/prompts', exist_ok=True); L = json.load(open(HERE + '/poses.json')); S.HERE = W; J = {}
    for i in range(0, len(L), 2):
        U = L[i:i + 2]; [S.cut(x['id']) for x in U]
        for V in 'ab':
         n = f'sheet-{i // 2 + 1}{V}'; J[n] = [W + '/in/template.png'] + [f"{W}/raw/inputs/{Q8(x['id'])}.png" for x in U]
         row = lambda k, x: f'''{('Top', 'Bottom')[k]} row, the character of input {k + 2}: adult {x['who'].strip().rstrip('.')}.
Left cell, idle, turned to the right. {dot(x['idle'])}
Middle cell, work A. {dot(x['workA'])}
Right cell, work B. {dot(x['workB'])}''' + (f"\nIn the middle and right cells only, right behind {'the worker'}, no taller than them, the same in both cells and drawn in quieter, darker colours so the worker stands out: {dot(x['backdrop'])}" if V == 'b' else '')
         open(f'{HERE}/prompts/{n}.txt', 'w').write(f'''Draw a production 2D RPG sprite sheet, 1280 × 1008 pixels (80:63): two adults, one a row, three full-body animation frames each. Input 1 is only a positioning template: copy its thin cyan separators exactly, 2 rows of equal height, a narrow left cell and two wide cells; replace every placeholder, the grey boxes show where a work station stands. Input 2 is the splash of the character in the top row, input 3 of the one in the bottom row. Match each one's face, species, hair, build, palette and clothing, leave out the setting.
{S.STYLE['proportions']} {S.STYLE['rendering']}
{row(0, U[0])}
{row(1, U[1])}
In each row keep face, outfit and size the same in all three cells. In all three cells, the idle too, everyone is turned to screen right: chest, feet and nose point right in three-quarter view. Feet on the template baseline. In work A and work B the feet and any work station stay in the same place at the same size, and the body and the tool change clearly. A silhouette is one flat dark grey shape with no face and no detail. No lettering, numbers or ground shadows.
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Fit whole bodies, ears, tails, hems, tools and stations inside their own cells with clear margins all around. Sharp clean edges at full resolution.
No painted effects, light, motion lines, sparks, steam or smoke. Leave the cyan dividers intact.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
''')
    json.dump(J, open(W + '/jobs.json', 'w'), indent=1); print(len(J), 'prompts')
def one(n, pics):
    o = f'{W}/out/{n}.png'
    if os.path.exists(o): return
    w = tempfile.mkdtemp(prefix='po-', dir=W); tmp = w + '/out.png'; t = time.time()
    b = f'Use the built-in Codex image tool once on the ChatGPT subscription. Read "{HERE}/prompts/{n}.txt" and pass its whole text verbatim as the prompt. 1280x1008 (80:63) or the nearest size the tool allows; if the tool has no size setting, leave it out. Set transparent_background false. Pass all three attached pictures as the referenced images, in the order attached. Locate the generated PNG from output_hint and copy its unmodified bytes to "{tmp}". Report the saved path or the exact provider error.'
    p = subprocess.run(['timeout', '-k', '30', '900', 'codex', 'exec', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '--ephemeral', '--enable', 'code_mode', '--enable', 'image_generation', '-m', 'gpt-6.2-sol', '-c', 'model_reasoning_effort="low"', '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"', '-s', 'danger-full-access'] + [y for q in pics for y in ('-i', q)] + ['--', b], cwd=w, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace')
    ok = os.path.exists(tmp) and os.path.getsize(tmp) > 200000
    if ok: shutil.move(tmp, o)
    else: open(f'{W}/logs/{n}.txt', 'w').write(p.stdout[-2000:] + '\n----\n' + p.stderr[-4000:])
    print(time.strftime('%H:%M'), n, 'ok' if ok else 'FAILED', int(time.time() - t), 's', flush=True); shutil.rmtree(w, ignore_errors=True)
def draw(k):
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)   # never the paid API
    for d in ('out', 'logs'): os.makedirs(f'{W}/{d}', exist_ok=True)
    q = queue.Queue(); [q.put(x) for x in json.load(open(W + '/jobs.json')).items()]
    def go():
        while True:
            try: x = q.get_nowait()
            except queue.Empty: return
            one(*x)
    T = [threading.Thread(target=go) for _ in range(k)]; [t.start() for t in T]; [t.join() for t in T]
if __name__ == '__main__': {'write': write, 'prompts': prompts, 'draw': lambda: draw(int(sys.argv[2]))}[sys.argv[1]]()
