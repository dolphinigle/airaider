"""E-0628: the v6 sprite sheet (unit-art.md section 8: fourteen frames, Shaded Mini G), demo of six units. An Opus low writer writes each unit's fourteen poses from its table row and splash line; the sheet is drawn on the E-0608 template with the unit's splash as the reference.
  python3 -B sheet.py write      one Opus low call for the six -> poses.json
  python3 -B sheet.py prompts    -> prompts/TABLE--ID.txt, raw/inputs/TABLE--ID.png (the splash cut at its cyan line)
  python3 -B sheet.py draw N     on the Codex subscription, N at once -> raw/pics/TABLE--ID.png"""
import glob, importlib.util, json, os, re, shutil, subprocess, sys, tempfile, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); X = HERE + '/..'; g = lambda p: glob.glob(f'{X}/{p}')[0]
UNITS = ['wolfkin-man/two-handed-heavy-2', 'elf-woman/mining-1', 'dragonkin-man/bow-1', 'easterner-woman/dual-wield-2', 'catkin-woman/thrall-magic-2', 'orc-man/thrall-cooking-1']
PICS = {'/mnt/work/airaider-splash/pics', '/mnt/work/airaider-bulge/pics'}   # read only
TEMPLATE = g('E-0608-*') + '/raw/inputs/template.png'; STYLE = json.load(open(g('../v5/src/unitart') + '/sprite-prompt.json'))['style']
BULGE = re.compile(r',? ?whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape')
FRAMES = ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate', 'workA', 'workB', 'windup', 'attack']
def load(name, f, argv):
    A = sys.argv; sys.argv = ['x'] + argv; s = importlib.util.spec_from_file_location(name, f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); sys.argv = A; return m
def unit(s):
    t, i = s.split('/'); R = {x['id']: x for f in glob.glob(g('E-0564-*') + f'/tables/{t}/rows/*.json') for x in json.load(open(f))}; r = R[i]
    if t == 'wolfkin-man': L = {x['id']: x for f in glob.glob(g('E-0614-*' if r['kind'] == 'merc' else 'E-0619-*') + '/batches/*.json') for x in json.load(open(f))}
    else: L = {x['id']: x for f in glob.glob(g('E-0620-*') + f'/{t}-{r["kind"]}/batches/*.json') for x in json.load(open(f))}
    return r, L[i]
P = load('w20', g('E-0620-*') + '/write.py', ['elf-woman', 'merc']).P
SYSTEM = '''You write the fourteen-frame sprite sheet poses of finished characters in airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world: swords, crossbows, flintlocks, magic; nothing modern). Each character is fixed: the table row says who they are, the splash line how they look and what they wear and carry. Their sprite is a small super-deformed anime figure, 2.5 heads tall, who stands in the game's camp, walks its rooms, works its buildings, fights and tells its stories. The frames are what the game plays when this person idles, is sad, rests, talks, is angry, is hit, celebrates, works, walks and attacks; every one is this person, in their own way.

THE SHEET. Three rows of narrow cells, taller than wide; only the attack spans two cells, reaching right. The figure stands side-on, facing right, feet on one baseline. Every pose fits its one cell with the weapon and any companion: a long weapon stands upright, planted point-down, held upright at the side or slung on the back; it goes level or over the shoulder only in the attack. Raised hands and tools stay at head height or below. The figure is alone: no second person, no foe (a blow comes "from the right"). Every pose names where the feet are, where each hand is, where the weapon or tool is, and the look on the face. The same clothes in every frame; only "surprised" adds damage. No drawn effects anywhere (no glow, spark, trail, smoke or burst): magic and attacks are the pose and the weapon alone; the game adds the effects.

THE FRAMES, each one line of 15 to 30 words, written as what the eye sees:
- "idle": the battle stance, weapon named and placed; the walk copies this carry, so one hand holds the weapon and the other can swing.
- "sad": low spirits, standing: shoulders and head down, eyes down, in this person's own way (a sulk, a long sigh, a wet eye, a glum stare at the ground); the weapon hangs low or is planted. Never seated, so it reads apart from rest.
- "leisure": this person's own off-duty moment, held, from what they like: one thing in hand at most, said how many.
- "rest": seated or propped, catching breath, eating, dozing; also used for the ill, the wounded, the worn out. Compact, about as wide as the figure standing; never lying flat. A long weapon stands upright against the body or is left out.
- "talk": mid-sentence, one open hand held out, mouth open, in this person's own way; the weapon where the idle has it.
- "angry": anger that reads at a glance, held, in their own way; on a calm person a hard stare and a set jaw. Not everyone with arms crossed.
- "surprised": one pose that reads both as startled and as taking a blow: thrown back from the right, weight on the back foot, arms flung up no higher than the head, eyes wide, mouth open; never a calm "oh". Torn clothes: for a man the top bursts open on the chest (a bare-chested man's straps and cords tear instead), more tears on sleeves and trouser legs, a belt holding up the lower garment stays tied; for a woman tears on sleeves, outer layers and below the knee, the top whole over the bust and the skirt, shorts or trousers whole from waist to knee.
- "celebrate": joy of any kind, not only a won fight, in their own way, feet planted.
- "workA", "workB": the two ends of one repeating motion of the row's "work", the real job in its building, with the building's props at full size on the ground in front of or beside the body or held (an anvil, a water trough, a chopping stump, an ore cart, a cauldron), inside the cell. Name the tool and every prop in both lines, so they stay; clearly moved between A and B. A weapon not in use is slung, sheathed or leaning upright against a prop.
- "windup": matched to the attack, the weapon or spell drawn back upright or across the body, inside the figure's width (never trailing back low behind the hip, which leaves the cell).
- "attack": the signature move to the right, the body on the left of a double-wide cell and the strike reaching right; one clear line of action.
Also:
- "who": the figure's identity for the painter, 30 to 50 words, read after "Adult": the race and people, build, skin or fur, hair, face marks, then the outfit with its colours as the splash line has it, then what they carry. Never crotch or bulge words.
- "props": the work props, a few words, as named in workA and workB.

FOR THRALLS (captives working for the company): the restraints the splash line gives are worn in EVERY frame and every piece is named in every line (a collar, each cuff, a chain between); fixings to walls or posts are left out. Their work is the row's "work"; a combat thrall's work is a gladiator's drill with a training post or practice weapon. Their leisure and rest are moments of thrall life (a tin bowl, a straw pallet, a pebble game).

Hot but safe for work: attractive, confident, adult; no flirting with the viewer; a woman in a skirt sits with legs folded to one side or crossed at the ankle, never knees up or apart toward the viewer. At most one tongue-out pose, only where it is truly in character. No writing on anything. Blood magic is crimson light from an open palm, never a cut.'''
def write():
    rows = []
    for s in UNITS:
        r, l = unit(s)
        rows.append(json.dumps({'id': s, 'kind': r['kind'], 'name': r['name'], 'twist': r['twist'], 'personality': r['personality'], 'expression': r['expression'], 'body': r.get('bodyText') or r['body'], 'job': r['job'], 'work': r['work'], 'splash': {'look': l['look'], 'out': BULGE.sub('', l['out']), 'restraints': l.get('res', ''), 'kit': l['kit'], 'ears': l.get('ears', '')}}, ensure_ascii=False))
    msg = '\n'.join(rows) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", "who", "props", ' + ', '.join(f'"{f}"' for f in FRAMES) + '}.'
    def go():
        r = P.lastjson(P.ask(SYSTEM, msg, effort='low', writes=False)[0], len(UNITS)); assert [x['id'] for x in r] == UNITS
        for x in r: assert all(x.get(f) for f in FRAMES + ['who', 'props']) and not re.search(r'crotch|bulge|genital', json.dumps(x), re.I), x['id']
        return r
    r = P.tries(go, 'poses'); json.dump(r, open(HERE + '/poses.json', 'w'), indent=1, ensure_ascii=False)
    for x in r: print(json.dumps(x, ensure_ascii=False, indent=1))
def cut(s):
    """the splash's painted panel: left of its cyan line"""
    from PIL import Image
    src = next(f'{d}/{s}.{e}' for d in PICS for e in ('webp', 'png') if os.path.exists(f'{d}/{s}.{e}')); im = Image.open(src).convert('RGB'); w, h = im.size; px = im.load()
    cy = [x for x in range(w // 2, w) if sum(1 for y in range(0, h, 8) if px[x, y][0] < 90 and px[x, y][1] > 170 and px[x, y][2] > 170) > h / 8 * .6]
    x0 = cy[0] if cy else round(w * .75); os.makedirs(HERE + '/raw/inputs', exist_ok=True); im.crop((0, 0, x0 - 2, h)).save(f'{HERE}/raw/inputs/{s.replace("/", "--")}.png'); return x0
def dot(s): return s.strip().rstrip('.') + '.'
def prompts():
    os.makedirs(HERE + '/prompts', exist_ok=True)
    for x in json.load(open(HERE + '/poses.json')):
        s = x['id']; f = {k: dot(x[k][0].upper() + x[k][1:]) for k in FRAMES}; print(s, 'cyan at', cut(s))
        p = f'''Draw a production 2D RPG sprite sheet, 1280 × 1008 pixels (80:63), fourteen full-body animation frames of ONE adult. Input 1 is only a positioning template. Copy its thin cyan separators exactly, 3 rows of equal height, 5 + 5 + 4 cells with the final attack double width. Replace every placeholder. Input 2 is this character's splash. Match face, species, hair, build, palette, clothing and kit, leave out the setting.
Adult {dot(x['who'])}
{STYLE['proportions']} {STYLE['rendering']}
Top row left to right:
1 Idle. {f['idle']}
2 Sad. {f['sad']}
3 Leisure. {f['leisure']}
4 Rest. {f['rest']}
5 Talk. {f['talk']}
Middle row left to right:
6 Angry. {f['angry']}
7 Surprised, hit from the right. {f['surprised']}
8 Celebrate. {f['celebrate']}
9 Work A. {f['workA']}
10 Work B. {f['workB']}
Bottom row left to right:
11 Walk A. Carry idle gear close, moving right with a long stride, front heel down and trailing toes down.
12 Walk B. Same gear, passing step right, one leg straight under torso, other knee lifted and bent, feet close, arms reversed.
13 Wind-up. {f['windup']}
14 Attack, wide cell. Body on left. {f['attack']}
Keep adult face, outfit and scale consistent. Face screen right in three-quarter view, feet on the template baseline. For the work and walk pairs change the pose clearly while keeping the body anchored. Only Surprised has clothing damage. No lettering, numbers, ground shadows or extra characters; the only furniture and props are {x['props'].strip().rstrip('.')}, in Work A and B. Sharp clean edges at full resolution.
Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes. Fit whole bodies, ears, tails, hems and every weapon inside their individual cells with generous clear margins all around. Keep all characters entirely separate.
No painted effects, light, motion lines, sparks, impacts or bursts. Show attack by pose and weapon alone. Remove template's burst and leave the cyan dividers intact.
Background: solid uniform vivid magenta #FF00FF edge to edge behind every sprite, no magenta on any character.
'''
        open(f'{HERE}/prompts/{s.replace("/", "--")}.txt', 'w').write(p)
def draw1(n):
    o = f'{HERE}/raw/pics/{n}.png'; os.makedirs(os.path.dirname(o), exist_ok=True); os.makedirs(HERE + '/raw/logs', exist_ok=True)
    if os.path.exists(o): return
    w = tempfile.mkdtemp(prefix='sheet-'); tmp = w + '/out.png'; t = time.time()
    b = f'Use the built-in Codex image tool once on the ChatGPT subscription. Read "{HERE}/prompts/{n}.txt" and pass its whole text verbatim as the prompt. 1280x1008 (80:63) or the nearest size the tool allows. Set transparent_background false. Pass both attached pictures as the referenced images, in the order attached. Locate the generated PNG from output_hint and copy its unmodified bytes to "{tmp}". Report the saved path or the exact provider error.'
    p = subprocess.run(['timeout', '-k', '30', '900', 'codex', 'exec', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '--ephemeral', '--enable', 'code_mode', '--enable', 'image_generation', '-m', 'gpt-6.2-sol', '-c', 'model_reasoning_effort="low"', '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"', '-s', 'danger-full-access', '-i', TEMPLATE, '-i', f'{HERE}/raw/inputs/{n}.png', '--', b], cwd=w, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace')
    ok = os.path.exists(tmp) and os.path.getsize(tmp) > 300000
    if ok: shutil.move(tmp, o)
    else: open(f'{HERE}/raw/logs/{n}.txt', 'w').write(p.stdout[-2000:] + '\n----\n' + p.stderr[-4000:])
    print(time.strftime('%H:%M'), n, 'ok' if ok else 'FAILED', int(time.time() - t), 's', flush=True); shutil.rmtree(w, ignore_errors=True)
def draw(k):
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)   # never the paid API
    Q = [os.path.basename(f)[:-4] for f in sorted(glob.glob(HERE + '/prompts/*.txt'))]; mu = threading.Lock()
    def worker():
        while True:
            with mu: n = Q.pop(0) if Q else None
            if not n: return
            draw1(n)
    W = [threading.Thread(target=worker) for _ in range(k)]; [w.start() for w in W]; [w.join() for w in W]
if __name__ == '__main__':
    c = sys.argv[1]; {'write': write, 'prompts': prompts, 'draw': lambda: draw(int(sys.argv[2]))}[c]()
