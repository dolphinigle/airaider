"""v6 pose rules, sad, angry, surprised and celebrate (unit-art.md section 8), the way E-0637 did rest, leisure and talk; four cells a row, as wide as planned for the real sheet.
  python3 -B poses.py write [ids [fields]] | prompts | draw N"""
import glob, json, os, queue, random, re, shutil, subprocess, sys, tempfile, threading, time
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(HERE + '/../E-0628-*')[0]); import sheet as S
W = '/mnt/work/airaider-splash/pages/pose3'; P = S.P; Q8 = lambda s: s.replace('/', '--')
UNITS = ['catkin-woman/smithing-3', 'wolfkin-man/intimidation-1', 'westerner-woman/negotiation-1', 'elf-man/thrall-lore-3', 'orc-man/doctor-2', 'orc-woman/thrall-cooking-1', 'westerner-woman/thrall-melee-2', 'dragonkin-man/polearm-1', 'catkin-man/two-handed-heavy-3', 'northerner-woman/elemental-2', 'catkin-man/bow-2', 'westerner-woman/holy-3']
RULES = open(HERE + '/rules.md').read()
SYSTEM = '''You pose finished characters of airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world). Each character is fixed: the row says who they are, the splash how they look and what they wear and carry. Each gets four small game sprites, turned to the right: sad, angry, surprised and celebrating.

''' + RULES + '''@IDEAS

The fields:
- "sad", "angry", "surprised", "celebrate": 12 to 20 words each.
- "torn": what has torn on their clothes in the surprised picture, 6 to 14 words. The chest of a woman and the hips of everyone stay covered; skin is unhurt.
Everyone is alone in their pictures. Attractive, confident adults, safe for work.'''
WHO = {x['id']: x['who'] for x in json.load(open(glob.glob(HERE + '/../E-0635-*/poses.json')[0]))}
F = ['sad', 'angry', 'surprised', 'torn', 'celebrate']
def ideas(seed, k=30):   # E-0639's pools; k of the 60 for each feeling, new ones for every batch of people
    r = random.Random(seed); return ''.join(f'\n\n{f.upper()}:\n' + '\n'.join('- ' + x['idea'] for x in r.sample(json.load(open(glob.glob(HERE + '/../E-0639-*')[0] + f'/pool/{f}.json')), k)) for f in ('sad', 'angry', 'surprised', 'celebrate'))
def write(only=(), keys=()):   # write id,id rest,talk: only those lines of those ids are written again
    ids = list(only) or UNITS; rows = []
    for s in ids:
        r, l = S.unit(s); rows.append(json.dumps({'id': s, 'kind': r['kind'], 'name': r['name'], 'twist': r['twist'], 'personality': r['personality'], 'expression': r['expression'], 'body': r.get('bodyText') or r['body'], 'job': r['job'], 'work': r['work'], 'splash': {'pose': l['pose'], 'faces': l['faces'], 'look': l['look'], 'out': S.BULGE.sub('', l['out']), 'restraints': l.get('res', ''), 'kit': l['kit'], 'ears': l.get('ears', '')}}, ensure_ascii=False))
    msg = '\n'.join(rows) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", ' + ', '.join(f'"{f}"' for f in F) + '}.'
    def go():
        r = P.lastjson(P.ask(SYSTEM.replace('@IDEAS', ideas(ids[0])), msg, effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids
        for x in r: assert all(x.get(f) for f in F) and not re.search(r'crotch|bulge|genital', json.dumps(x), re.I), x['id']
        return r
    r = P.tries(go, 'poses')
    
    if only:
        N = {x['id']: x for x in r}; r = json.load(open(HERE + '/poses.json')); [x.update({k: N[x['id']][k] for k in keys or F}) for x in r if x['id'] in N]
    json.dump(r, open(HERE + '/poses.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: print(x['id'], *[f'\n  {k}: {x[k]}' for k in F])
def dot(s): s = s.strip().rstrip('.'); return s[0].upper() + s[1:] + '.'
CELLS = [(0, 290), (297, 592), (599, 914), (921, 1216)]   # 216, 220, 235 and 220 of the real sheet's 1280, at the same figure size
def template():
    T = Image.open(S.TEMPLATE).convert('RGB'); o = Image.new('RGB', (1216, 1008), '#ff00ff'); d = ImageDraw.Draw(o); k = 1.4
    for r in range(2):
        for c, (x0, x1) in enumerate(CELLS):
            m = T.crop((4, 60, 246, 316)); a = np.array(m).astype(int); b = ~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)); ys, xs = np.where(b); m = m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS)
            y = 504 * r + 478 - m.height; o.paste(m, ((x0 + x1) // 2 - m.width // 2, y))
    for x in (291, 593, 915): d.rectangle((x, 0, x + 5, 1007), fill='#00ffff')
    d.rectangle((0, 501, 1215, 506), fill='#00ffff'); os.makedirs(W + '/in', exist_ok=True); o.save(W + '/in/template.png')
def prompts():
    template(); os.makedirs(HERE + '/prompts', exist_ok=True); L = json.load(open(HERE + '/poses.json')); S.HERE = W; J = {}
    for i in range(0, len(L), 2):
        U = L[i:i + 2]; n = f'sheet-{i // 2 + 1}'; [S.cut(x['id']) for x in U]; J[n] = [W + '/in/template.png'] + [f"{W}/raw/inputs/{Q8(x['id'])}.png" for x in U]
        row = lambda k, x: f'''{('Top', 'Bottom')[k]} row, from input {k + 2}: adult {WHO[x['id']].strip().rstrip('.')}.
First, sad. {dot(x['sad'])}
Second, angry. {dot(x['angry'])}
Third, struck by a blow and shocked, clothes torn. {dot(x['surprised'])} Torn, plain to see: {x['torn'].strip().rstrip('.')}.
Fourth, celebrating. {dot(x['celebrate'])}'''
        open(f'{HERE}/prompts/{n}.txt', 'w').write(f'''Draw a 2D RPG sprite sheet, 1216 × 1008 pixels (76:63): two adults, one a row, four full-body pictures of each. Input 1 is the layout: draw its thin cyan lines and its cells as they are, and put the characters in place of the placeholder figures. The placeholder shows how tall the character is. Keep the cyan lines exactly where the layout has them, and leave free magenta on both sides of every figure. Input 2 is the splash of the character in the top row, input 3 of the one in the bottom row. Take the face, hair, build, colours, clothes and gear from the splash and leave its scenery out.
{S.STYLE['proportions']} {S.STYLE['rendering']}
{row(0, U[0])}
{row(1, U[1])}
Across a row the face, size and clothes stay the same, the clothes as open or as closed as in the splash; only the third picture has them torn. Everyone is turned to the right in three-quarter view, and the layout's floor line is the ground.
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Every figure fits inside its own cell with a clear margin all around.
Effects: every cell shows only the character and the things named here. Draw no anger marks, shock lines, motion lines, steam, flying scraps, sparkles or any other effect; the game adds every effect later.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
''')
    json.dump(J, open(W + '/jobs.json', 'w'), indent=1); print(len(J), 'prompts')
def one(n, pics):
    o = f'{W}/out/{n}.png'
    if os.path.exists(o): return
    w = tempfile.mkdtemp(prefix='po-', dir=W); tmp = w + '/out.png'; t = time.time()
    b = f'Use the built-in Codex image tool once on the ChatGPT subscription. Read "{HERE}/prompts/{n}.txt" and pass its whole text verbatim as the prompt. 1216x1008 (76:63) or the nearest size the tool allows; if the tool has no size setting, leave it out. Set transparent_background false. Pass all three attached pictures as the referenced images, in the order attached. Locate the generated PNG from output_hint and copy its unmodified bytes to "{tmp}". Report the saved path or the exact provider error.'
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
if __name__ == '__main__': {'write': lambda: write(*[a.split(',') for a in sys.argv[2:]]), 'prompts': prompts, 'draw': lambda: draw(int(sys.argv[2]))}[sys.argv[1]]()
