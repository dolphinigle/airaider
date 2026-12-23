"""v6 pose rules, idle and work first (unit-art.md section 8): Opus low writes the idle and the work from rules.md, lean as prompts.md and unit-art.md section 6 ask; two units a sheet, cells at the shape they would have in the real 14-frame sheet (work cells 1.4 times the idle's width).
  python3 -B poses.py write [ids] | prompts | draw N"""
import glob, json, os, queue, re, shutil, subprocess, sys, tempfile, threading, time
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(HERE + '/../E-0628-*')[0]); import sheet as S
W = '/mnt/work/airaider-splash/pages/pose1'; P = S.P; Q8 = lambda s: s.replace('/', '--')
UNITS = ['catkin-woman/smithing-3', 'wolfkin-man/intimidation-1', 'westerner-woman/negotiation-1', 'elf-man/thrall-lore-3', 'orc-man/doctor-2', 'orc-woman/thrall-cooking-1', 'westerner-woman/thrall-melee-2', 'dragonkin-man/polearm-1', 'catkin-man/two-handed-heavy-3', 'northerner-woman/elemental-2', 'catkin-man/bow-2', 'westerner-woman/holy-3']
RULES = open(HERE + '/rules.md').read()
SYSTEM = '''You pose finished characters of airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world). Each character is fixed: the row says who they are, the splash how they look and what they wear and carry. Each gets three small game sprites, standing on one floor line and turned to the right: the idle, and the start and the finish of one work movement.

''' + RULES + '''
The fields:
- "who": the people they come from, man or woman, the build, and the two or three things that make them recognisable at this size (hair or fur, the main garment, its colour and how it is worn, such as open to the waist), 15 to 25 words.
- "idle": 12 to 20 words.
- "a" and "b": one work movement, 12 to 20 words each. "a" is its start and names the job's one station or thing; "b" is the same movement finished, the stroke landed, with the same hands on the same thing, far enough from a to tell as black shapes.
- "other": who the silhouette is, a grown adult of the same gender as the character, 1 to 3 words without "a" or "the", or "" when they work alone.
Attractive, confident adults, safe for work.'''
F = ['who', 'idle', 'a', 'b', 'other']
def write(only=()):   # with ids: only their work is written again, the rest stays
    ids = list(only) or UNITS; rows = []
    for s in ids:
        r, l = S.unit(s); rows.append(json.dumps({'id': s, 'kind': r['kind'], 'name': r['name'], 'twist': r['twist'], 'personality': r['personality'], 'expression': r['expression'], 'body': r.get('bodyText') or r['body'], 'job': r['job'], 'work': r['work'], 'splash': {'pose': l['pose'], 'faces': l['faces'], 'look': l['look'], 'out': S.BULGE.sub('', l['out']), 'restraints': l.get('res', ''), 'kit': l['kit'], 'ears': l.get('ears', '')}}, ensure_ascii=False))
    msg = '\n'.join(rows) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", ' + ', '.join(f'"{f}"' for f in F) + '}.'
    def go():
        r = P.lastjson(P.ask(SYSTEM, msg, effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids
        for x in r: assert all(x.get(f) for f in F if f != 'other') and not re.search(r'crotch|bulge|genital', json.dumps(x), re.I), x['id']
        return r
    r = P.tries(go, 'poses')
    if only:
        N = {x['id']: x for x in r}; r = json.load(open(HERE + '/poses.json')); [x.update(a=N[x['id']]['a'], b=N[x['id']]['b'], other=N[x['id']]['other']) for x in r if x['id'] in N]
    json.dump(r, open(HERE + '/poses.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: print(x['id'], '|', x['who'], '\n  I:', x['idle'], '\n  A:', x['a'], '\n  B:', x['b'], '| other:', x['other'])
def dot(s): s = s.strip().rstrip('.'); return s[0].upper() + s[1:] + '.'
CELLS = [(0, 336), (342, 808), (814, 1280)]
def template():
    T = Image.open(S.TEMPLATE).convert('RGB'); o = Image.new('RGB', (1280, 1008), '#ff00ff'); d = ImageDraw.Draw(o); k = 1.5
    for r in range(2):
        for c, (x0, x1) in enumerate(CELLS):
            m = T.crop((4, 60, 246, 316)); a = np.array(m).astype(int); b = ~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)); ys, xs = np.where(b); m = m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS)
            y = 504 * r + 478 - m.height; o.paste(m, (((x0 + x1) // 2 if c == 0 else x0 + 125) - m.width // 2, y))
    for x in (336, 808): d.rectangle((x, 0, x + 5, 1007), fill='#00ffff')
    d.rectangle((0, 501, 1279, 506), fill='#00ffff'); os.makedirs(W + '/in', exist_ok=True); o.save(W + '/in/template.png')
def prompts():
    template(); os.makedirs(HERE + '/prompts', exist_ok=True); L = json.load(open(HERE + '/poses.json')); S.HERE = W; J = {}
    for i in range(0, len(L), 2):
        U = L[i:i + 2]; n = f'sheet-{i // 2 + 1}'; [S.cut(x['id']) for x in U]; J[n] = [W + '/in/template.png'] + [f"{W}/raw/inputs/{Q8(x['id'])}.png" for x in U]
        row = lambda k, x: f'''{('Top', 'Bottom')[k]} row, from input {k + 2}: adult {x['who'].strip().rstrip('.')}.
Left, idle. {dot(x['idle'])}
Middle, at work, the movement starts. {dot(x['a'])}
Right, the same movement finished. {dot(x['b'])}'''
        sil = [f"The {x['other'].strip()} is a grown adult {'woman, with a full womanly figure' if 'woman' in x['id'].split('/')[0] else 'man, broad and muscular'}, as tall as {'her' if 'woman' in x['id'].split('/')[0] else 'him'} when standing, drawn as a flat dark grey silhouette." for x in U if x['other'].strip()]
        open(f'{HERE}/prompts/{n}.txt', 'w').write(f'''Draw a 2D RPG sprite sheet, 1280 × 1008 pixels (80:63): two adults, one a row, three full-body pictures of each. Input 1 is the layout: draw its thin cyan lines and its cells as they are, and put the characters in place of the placeholder figures, with the work station in the free space to their right. Input 2 is the splash of the character in the top row, input 3 of the one in the bottom row. Take the face, hair, build, colours, clothes and gear from the splash and leave its scenery out.
{S.STYLE['proportions']} {S.STYLE['rendering']}
{row(0, U[0])}
{row(1, U[1])}
Across a row the face, size and clothes stay the same, the clothes as open or as closed as in the splash. Both characters are turned to the right in three-quarter view, feet on the floor line of the layout. From the middle picture to the right one the feet and the work station stay in place.{''.join(' ' + z for z in sil)}
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Every figure fits inside its own cell with a clear margin all around. The cells hold only the people, their gear and their work station; the game adds sparks, dust and steam later.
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
if __name__ == '__main__': {'write': lambda: write(sys.argv[2:]), 'prompts': prompts, 'draw': lambda: draw(int(sys.argv[2]))}[sys.argv[1]]()
