"""All fourteen v6 poses on one real sheet, posed from E-0639's pools (unit-art.md section 8). The four feelings are E-0638's, approved.
  python3 -B poses.py write [ids [fields]] | prompts | draw N"""
import glob, json, os, queue, random, re, shutil, subprocess, sys, tempfile, threading, time
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(HERE + f'/../E-0{n}-*')[0]; sys.path.insert(0, X(628)); import sheet as S
W = '/mnt/work/airaider-splash/pages/pose4'; P = S.P; Q8 = lambda s: s.replace('/', '--'); POOL = X(639) + '/pool/'
D638 = {x['id']: x for x in json.load(open(X(638) + '/poses.json'))}; UNITS = list(D638); FEEL = ['sad', 'angry', 'surprised', 'torn', 'celebrate']
O635 = {x['id']: x for x in json.load(open(X(635) + '/poses.json'))}
SYSTEM = '''You pose finished characters of airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world). Each character is fixed: the row says who they are, the splash how they look and what they wear and carry. Each gets a sheet of small game sprites, turned to the right.

''' + open(HERE + '/rules.md').read()
F = ['idle', 'walk', 'rest', 'leisure', 'talk', 'a', 'b', 'other', 'windup', 'attack']
FIELDS = '''

The fields:
- every picture: 12 to 20 words. "a" and "b" are the two ends of the work movement; "a" names the job's one station or thing, "b" is far enough from "a" to tell as black shapes.
- "other": who the silhouette at work is, a grown adult of the same gender as the character, 1 to 3 words without "a" or "the", or "" when they work alone.
Everyone else is alone in their pictures. Attractive, confident adults, safe for work.'''
def ideas(ids, k=20):   # new ones for every batch of people; for work, the trades these people have
    r = random.Random(ids[0]); J = lambda f: json.load(open(POOL + f + '.json')); o = ''
    for f in ('idle', 'walk', 'rest', 'leisure', 'talk'): o += f'\n\n{f.upper()}:\n' + '\n'.join('- ' + x['idea'] for x in r.sample(J(f), k))
    T = J('work'); jobs = sorted({S.unit(s)[0]['work'].split(':')[0].strip().lower().replace('-', ' ') for s in ids})
    o += '\n\nWORK, start / finish:\n' + '\n'.join(f"- {t}: {x['a']} / {x['b']}" for t in jobs for x in r.sample(T[t], min(5, len(T[t]))))
    return o + '\n\nWIND-UP / ATTACK:\n' + '\n'.join(f"- {x['windup']} / {x['attack']}" for L in J('blows').values() for x in r.sample(L, 8))
def write(only=(), keys=()):
    ids = list(only) or UNITS; rows = []
    for s in ids:
        r, l = S.unit(s); rows.append(json.dumps({'id': s, 'kind': r['kind'], 'name': r['name'], 'twist': r['twist'], 'personality': r['personality'], 'expression': r['expression'], 'body': r.get('bodyText') or r['body'], 'job': r['job'], 'work': r['work'], 'splash': {'pose': l['pose'], 'faces': l['faces'], 'look': l['look'], 'out': S.BULGE.sub('', l['out']), 'restraints': l.get('res', ''), 'kit': l['kit'], 'ears': l.get('ears', '')}, 'already': {k: D638[s][k] for k in FEEL if k != 'torn'}}, ensure_ascii=False))
    msg = '\n'.join(rows) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", ' + ', '.join(f'"{f}"' for f in F) + '}.'
    def go():
        r = P.lastjson(P.ask(SYSTEM + ideas(ids) + FIELDS, msg, effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids
        for x in r: assert all(x.get(f) for f in F if f != 'other') and 'other' in x and not re.search(r'crotch|bulge|genital', json.dumps(x), re.I), x['id']
        return r
    r = P.tries(go, 'poses')
    if only:
        N = {x['id']: x for x in r}; r = json.load(open(HERE + '/poses.json')); [x.update({k: N[x['id']][k] for k in keys or F}) for x in r if x['id'] in N]
    json.dump(r, open(HERE + '/poses.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: print(x['id'], *[f'\n  {k}: {x[k]}' for k in F])
def dot(s): s = s.strip().rstrip('.'); return s[0].upper() + s[1:] + '.'
ROWS = [[216, 216, 230, 330, 264], [215, 225, 220, 298, 298], [250, 250, 290, 472]]; G = 6
def template():
    T = Image.open(S.TEMPLATE).convert('RGB'); o = Image.new('RGB', (1280, 1008), '#ff00ff'); d = ImageDraw.Draw(o); k = 1.4 / 1.5
    m = T.crop((4, 60, 246, 316)); a = np.array(m).astype(int); b = ~((a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)); ys, xs = np.where(b); m = m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS)
    for r, R in enumerate(ROWS):
        x = 0; y = 336 * r + 316 - m.height
        for c, w in enumerate(R):
            o.paste(m, (x + 20 if r == 2 and c == 3 else x + (w - m.width) // 2 if not (r == 1 and c > 2) else x + 24, y)); x += w
            if c < len(R) - 1: d.rectangle((x, 336 * r, x + G - 1, 336 * r + 335), fill='#00ffff'); x += G
    for y in (333, 669): d.rectangle((0, y, 1279, y + G - 1), fill='#00ffff')
    os.makedirs(W + '/in', exist_ok=True); o.save(W + '/in/template.png')
def prompts():
    template(); os.makedirs(HERE + '/prompts', exist_ok=True); S.HERE = W; J = {}; WHO = {k: v['who'] for k, v in O635.items()}
    for x in json.load(open(HERE + '/poses.json')):
        s = x['id']; n = Q8(s); f = D638[s]; S.cut(s); J[n] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']; g = 'woman' if '-woman/' in s else 'man'
        sil = f" The {x['other']} in the two work pictures is a flat dark silhouette without a face, a grown adult {g}, touching the character or the work." if x['other'] else ''
        open(f'{HERE}/prompts/{n}.txt', 'w').write(f'''Draw a 2D RPG sprite sheet, 1280 × 1008 pixels (80:63): fourteen full-body pictures of one adult. Input 1 is the layout: draw its thin cyan lines and its cells as they are, and put the character in place of the placeholder figures. The placeholder shows how tall the character is. The rest cell and the two work cells are wide, the attack cell is the widest; keep the cyan lines exactly where the layout has them, and leave free magenta on both sides of every figure. Input 2 is the splash of the character: take the face, hair, build, colours, clothes and gear from it and leave its scenery out.
{S.STYLE['proportions']} {S.STYLE['rendering']}
The character: adult {WHO[s].strip().rstrip('.')}.
Top row, five pictures, left to right.
Idle. {dot(x['idle'])}
Sad. {dot(f['sad'])}
At leisure. {dot(x['leisure'])}
Resting. {dot(x['rest'])}
Talking. {dot(x['talk'])}
Middle row, five pictures, left to right.
Angry. {dot(f['angry'])}
Struck by a blow and shocked, clothes torn. {dot(f['surprised'])} Torn, plain to see: {f['torn'].strip().rstrip('.')}.
Celebrating. {dot(f['celebrate'])}
At work, the movement starts. {dot(x['a'])}
At work, the same movement finished. {dot(x['b'])}
Bottom row, four pictures, left to right.
Walking, a long step with the near leg in front. {dot(x['walk'])}
Walking, the next step, the same bearing with the far leg in front.
The wind-up. {dot(x['windup'])}
The attack, the same blow landing, reaching to the right through its wide cell. {dot(x['attack'])}
In every picture the face, the size, the clothes and the weapon stay the same, the clothes as open or as closed as in the splash; only the shocked picture has them torn. The character is turned to the right in three-quarter view, and the layout's floor line is the ground. From the first work picture to the second the feet and the work station stay in place.{sil}
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Every figure fits inside its own cell with a clear margin all around.
Effects: every cell shows only the character and the things named here. Draw no sleep letters, speech lines, anger marks, shock lines, motion lines, slashes, steam, flying scraps, sparkles or any other effect; the game adds every effect later.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
''')
    json.dump(J, open(W + '/jobs.json', 'w'), indent=1); print(len(J), 'prompts')
def one(n, pics):
    o = f'{W}/out/{n}.png'
    if os.path.exists(o): return
    w = tempfile.mkdtemp(prefix='po-', dir=W); tmp = w + '/out.png'; t = time.time()
    folder = 'prompts-walk' if n[:4] in ('full', 'pair', 'flip', 'knee', 'leg-', 'leg2', 'leg3', 'leg4', 'sid3', 'sid4', 'sid5', 'sid6', 'sid7', 'sid8', 'hld1', 'hld2', 'arm1', 'arm2', 'twi1', 'twi2', 'twi3', 'twi4', 'twi5', 'hip1', 'hip2', 'hip3') else 'prompts'; size = '1024x1536 (2:3)' if n.startswith('pair-') else '1024x1024' if n.startswith('flip-') else '1280x1008 (80:63)'
    b = f'Use the built-in Codex image tool once on the ChatGPT subscription. Read "{HERE}/{folder}/{n}.txt" and pass its whole text verbatim as the prompt. {size} or the nearest size the tool allows; if the tool has no size setting, leave it out. Set transparent_background false. Pass every attached picture as a referenced image, in the order attached. Locate the generated PNG from output_hint and copy its unmodified bytes to "{tmp}". Report the saved path or the exact provider error.'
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
