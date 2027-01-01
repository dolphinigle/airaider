#!/usr/bin/env python3
"""E-0795: how tall every enemy stands. A writer reads what each one is and gives its height; code only counts and draws.
heights.py ask trial|all     heights.json: sheet -> cm, from the ground to the top of the head, as it stands
heights.py bent trial|all    bent.json: how much of its full height each has in its picture (Haiku looks)
heights.py page DIR          the trial's page: each beside the merc, as it is now and as it would be"""
import json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[1]; SHEETS = Path('/mnt/work/airaider/airaider-sprites-v6/enemy')
ALL = {e['key']: e for e in map(json.loads, (REPO / 'v6/content/fight/enemies.jsonl').read_text().splitlines())}
SYSTEM = 'You set the sizes of the enemies in a fantasy game.'
ASK = '''A fight in our game is seen from the side: three mercenaries of about 180 cm on the left, one to four enemies on the right. Give each enemy below its height in centimetres, from the ground to the top of its head: people and everything that walks on two legs as if they stood upright, all others as they are.

What counts is that it looks right beside a man of 180, and that one sees at once what it is:
- People have the height of their people. Men and women: human 180 and 168, elf 184 and 174, orc 192 and 180, catfolk 182 and 170, wolfkin 188 and 172, dragonkin 190 and 178; a few up or down for a slight or a mighty one.
- Small folk are clearly small, but never so small that one can't see them fight: a goblin 125, a kobold 115, a dwarf 135, a gnome or imp 100.
- Animals, insects, slimes, plants and the like are bigger than life, for they are monsters: make them big, big is right whenever in doubt. What would be knee-high or smaller in life is about 145, a wolf 155, a boar or a bear on all fours 180, a bear upright 245.
- What is known to be big is big: an ogre 235, a troll 245, a golem 240, a true dragon 260, a giant 260. 260 is the most the screen holds.
- Who rides, leads or carries an animal: the height of the person, as they stand or sit there.
- An elite is a little larger than an ordinary one of its kind, about 8%. A boss is the largest of its kind by far: people 215 to 232, small folk 160 to 180, big monsters 260.

Answer with one line each and nothing else: number | height

'''
def line(n, e): return f"{n} | {e['rank']} | {e['kind']}, {e.get('member') or ''} | {e.get('sex') or ''} | {e['class'].replace('-', ' ')} | {e['about']}"
def ask(keys):
    say = ASK + '\n'.join(line(n + 1, ALL[k]) for n, k in enumerate(keys))
    with tempfile.TemporaryDirectory() as away:
        r = subprocess.run(['claude', '-p', '--model', 'claude-opus-5-6', '--effort', 'low', '--system-prompt', SYSTEM, '--output-format', 'json', '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--no-session-persistence'], input=say, capture_output=True, text=True, cwd=away, env={**os.environ, 'DISABLE_PROMPT_CACHING': '1'}, timeout=280)
    d = json.loads(r.stdout); got = {keys[int(a) - 1]: int(b) for a, b in re.findall(r'^\s*(\d+)\s*\|\s*(\d+)', d['result'], re.M)}
    assert set(got) == set(keys) and all(80 <= v <= 262 for v in got.values()), (len(got), len(keys), [v for v in got.values() if not 80 <= v <= 262]); print(len(got), 'heights', round(d['total_cost_usd'], 3), '$', flush=True); return got
def bent(k):
    i, _, _, _ = body(k); g = Image.new('RGB', (i.width + 40, i.height + 40), (122, 130, 138)); g.paste(i, (20, 20), i); g.thumbnail((700, 700)); f = HERE / f'raw/look/{k}.jpg'; f.parent.mkdir(exist_ok=True); g.save(f, quality=88)
    say = f'Read the picture {f}. It is an enemy of a game: {ALL[k]["about"]} How does the body itself stand? Answer with one word only: UPRIGHT (legs nearly straight, back nearly straight), BENT (knees clearly bent or back clearly stooped), CROUCHED (deep in the knees, kneeling, sitting or doubled over), OTHER (no body on two legs: an animal on all fours, a slime, a plant, something that floats or crawls).'
    out = subprocess.run(['claude', '-p', '--model', 'claude-haiku-5-5', '--allowedTools', 'Read', '--setting-sources', '', '--strict-mcp-config', '--no-session-persistence', '--add-dir', str(f.parent)], input=say, capture_output=True, text=True, cwd=f.parent, timeout=90).stdout
    w = re.findall(r'UPRIGHT|BENT|CROUCHED|OTHER', out); return k, w[-1] if w else None
SHARE = {'UPRIGHT': 1, 'BENT': .9, 'CROUCHED': .74, 'OTHER': 1}
def bends(): p = HERE / 'bent.json'; return json.loads(p.read_text()) if p.exists() else {}
def many(what): return json.loads((HERE / 'trial.json').read_text()) if what == 'trial' else list(ALL)
def have(): p = HERE / 'heights.json'; return json.loads(p.read_text()) if p.exists() else {}
def save(h): (HERE / 'heights.json').write_text('{\n' + ',\n'.join(f'{json.dumps(k)}: {h[k]}' for k in ALL if k in h) + '\n}\n')
# ---- pictures: the game's stage
CM, FLOOR, STRIP = 2.45, 815, 905
def body(k):
    d = json.loads((SHEETS / f'{k}.json').read_text()); p = d['poses']['idle']; x0, y0, x1, y1 = p['box']; i = Image.open(SHEETS / f'{k}.webp').convert('RGBA').crop((x0, y0, x1, y1)); high = i.height
    return i, (p['low'] - p['points'].get('crown', [0, 0])[1]) * high, p['low'] * high, p['points'].get('ground', [.5])[0] * i.width
def scene(k, cm, room):
    s = room.copy(); merc = Image.open('/mnt/work/airaider/airaider-data/curio-size-page-bulk/img/merc.webp').convert('RGBA'); z = 448 / merc.height; merc = merc.resize((round(merc.width * z), 448), Image.LANCZOS)
    i, tall, low, feet = body(k); z = cm * CM / tall; e = i.resize((round(i.width * z), round(i.height * z)), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT); w = max(330, e.width); X = 330 + 40; at = X + (w - e.width) // 2
    shade = Image.new('L', s.size, 0); q = ImageDraw.Draw(shade)
    for c, r in ((190, 100), (at + e.width - feet * z, max(90, e.width * .3))): q.ellipse((c - r, FLOOR - r * .17, c + r, FLOOR + r * .17), fill=190)
    s.paste(Image.new('RGB', s.size, (12, 9, 20)), (0, 0), shade.filter(ImageFilter.GaussianBlur(8))); s.paste(merc, (190 - merc.width // 2, FLOOR - 448), merc); s.paste(e, (at, round(FLOOR - low * z)), e); return s.crop((0, 90, 1000, STRIP))
def page(folder):
    folder = Path(folder); (folder / 'img').mkdir(parents=True, exist_ok=True); h = have(); room = Image.open(next((REPO / 'experiments').glob('E-0676-*')) / 'raw/pics/q030-r10.webp').convert('RGB').resize((2160, 1080), Image.LANCZOS)
    r = Image.new('RGB', (1920, 1080)); r.paste(room.crop((400, 0, 2160, 1080)), (0, FLOOR - round(.93 * 1080))); rows = []
    for n, k in enumerate(many('trial')):
        _, tall, _, _ = body(k); was = tall / 2.06 * {'boss': 1.45, 'elite': 1.1}.get(ALL[k]['rank'], 1); was = min(was, max(640 / CM, tall / 2.06))
        b = bends(); cm1 = round(h[k] * SHARE[b[k]])
        for name, cm in (('was', was), ('now', cm1)): scene(k, cm, r).save(folder / f'img/{n + 1}-{name}.webp', quality=88)
        rows.append((n + 1, ALL[k], round(was), cm1)); print(b[k], h[k])
    (HERE / 'raw/rows.json').write_text(json.dumps(rows)); print('\n'.join(f"{n} {e['rank']} {e['member']}: {a} -> {b}" for n, e, a, b in rows))
if __name__ == '__main__':
    if sys.argv[1] == 'ask':
        h = have(); todo = [k for k in many(sys.argv[2]) if k not in h]; parts = [todo[i:i + 96] for i in range(0, len(todo), 96)]
        with ThreadPoolExecutor(3) as pool:
            for got in pool.map(ask, parts): h.update(got); save(h)
        print(len(h), 'of', len(ALL))
    elif sys.argv[1] == 'bent':
        b = bends(); todo = [k for k in many(sys.argv[2]) if k not in b]
        def safe(k):
            try: return bent(k)
            except Exception: return k, None
        with ThreadPoolExecutor(int(os.environ.get('LANES', 3))) as pool:
            for n, (k, v) in enumerate(pool.map(safe, todo), 1):
                if v: b[k] = v
                if n % 50 == 0 or n == len(todo): (HERE / 'bent.tmp').write_text(json.dumps(b, indent=0)); os.replace(HERE / 'bent.tmp', HERE / 'bent.json'); print(len(b), 'looked at', flush=True)
    else: page(sys.argv[2])
