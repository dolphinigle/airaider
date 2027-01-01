"""Second look at the tier-ups' pictures, Haiku. python3 tiers4_zoom.py walls [ID..] : how much of the walls has the planned colour -> raw/tiers/all/walls.jsonl
python3 tiers4_zoom.py zoom ID.. : ears, horns, hands, ages on four enlarged quarters -> raw/tiers/all/zoom.jsonl"""
import glob, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B = os.environ.get('PICS', 'raw/tiers/all/'); W = tempfile.mkdtemp(); R = {r['id']: r for f in glob.glob('table/art/t[uw]?.jsonl') for r in map(json.loads, open(f))}
def ask(q):
    for _ in range(3):
        o = subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', W], stdin=subprocess.DEVNULL, capture_output=True, text=True).stdout; m = re.search(r'\{.*\}', o, re.S)
        try: return json.loads(m[0])
        except Exception: pass
def walls(i):
    p = f'{W}/{i}.jpg'; Image.open(f'{B}pics/{i}.png').convert('RGB').resize((1152, 768)).save(p); return ask(f'''Look at the picture {p}. The place should be: "{R[i]['place']}". Look only at the surface of the walls themselves, never at banners, curtains, carpets or light. Answer with one JSON line only: {{"walls":"the colour of the wall surface you see, under 8 words","wanted":"the wall colour the text asks for, or none","share":how much of the visible wall surface has the wanted colour, 0-100 (100 when the text asks for none or the place is outdoors without walls)}}''')
def zoom(i):
    m = Image.open(f'{B}pics/{i}.png').convert('RGB'); w, h = m.size; P = []
    for k, (x, y) in enumerate(((0, 0), (.44, 0), (0, .44), (.44, .44))): p = f'{W}/{i}-{k}.jpg'; m.crop((int(x * w), int(y * h), int((x + .56) * w), int((y + .56) * h))).resize((int(.56 * w * 1.7), int(.56 * h * 1.7)), Image.LANCZOS).save(p); P.append(p)
    return ask(f'''These four files are the overlapping quarters of one anime-style picture, enlarged: top left {P[0]}, top right {P[1]}, bottom left {P[2]}, bottom right {P[3]}. Read all four. Report only what you see clearly:
- "ear": a person with animal ears or with horns who has only ONE of them, though the spot where the other belongs is in full view (not turned away, not under hair, hat or the picture's edge).
- "hand": a hand or arm that belongs to nobody, or a person with three.
- "young": somebody whose body and face are really a child's or a young teenager's; big anime eyes on a grown body are no fault.
- "bare": bare buttocks, nipples of a woman, or a crotch.
Answer with one JSON line only: {{"ear":"who and where, or empty","hand":"","young":"","bare":"","sure":0-10}}''')
def ears(i):
    m = Image.open(f'{B}pics/{i}.png').convert('RGB'); w, h = m.size; P = []
    for k, x in enumerate((0, .3, .6)): p = f'{W}/{i}-e{k}.jpg'; m.crop((int(x * w), 0, int((x + .4) * w), int(.75 * h))).resize((int(.4 * w * 2), int(.75 * h * 2)), Image.LANCZOS).save(p); P.append(p)
    return ask(f'''These three files are the left, middle and right part of one anime-style picture, enlarged; they overlap: {P[0]}, {P[1]}, {P[2]}. Read all three. List every person or beast-man whose HEAD is large enough to judge and who has animal ears (wolf, dog, fox, cat, tiger, lion) or dragon horns. For each one COUNT the ears (or horns) you can really see on that head: look at the left side of the head, then at the right side. Do not assume the second one: many of these pictures are faulty and have only one. Then say what is at the place where the missing one should be.
Answer with one JSON line only: {{"heads":[{{"who":"white wolf man, middle","left":true,"right":false,"missing_place":"bare round fur in full view | behind hair | turned away | cut by the edge | behind something"}}]}}''')
if __name__ == '__main__':
    k = sys.argv[1]; I = sys.argv[2:] or sorted(R); F = B + k + '.jsonl'; f = open(F, 'a'); have = {json.loads(l)['id'] for l in open(F)}
    def go(i):
        a = dict(walls=walls, zoom=zoom, ears=ears)[k](i)
        if a: f.write(json.dumps(dict(id=i, **a), ensure_ascii=False) + '\n'); f.flush()
        else: print('no answer', i)
    with ThreadPoolExecutor(3) as ex: list(ex.map(go, [i for i in I if i not in have]))
    print(k, 'done')
