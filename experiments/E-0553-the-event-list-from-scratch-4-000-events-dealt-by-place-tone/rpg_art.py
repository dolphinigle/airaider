"""Pictures of the classic RPG events (D-1103 points 4317, 4320), by the steps of rest_art.py. Ids e8204 to e8267, in the order of table/rpg/written.jsonl and written2.jsonl.
python3 rpg_art.py prompts SET ID..   plan, reader, prompts -> table/art/gentle/SET, raw/gentle/prompts/ID.txt (SET never starts with r and a figure: rest_draw.py would draw it)
python3 rpg_art.py draw SET [LANES]   -> raw/gentle/pics/ID.png"""
import glob, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import rest_art as R
FIRST = 8204; PT, WORDS = (4322, 'the 4 pictures look ok') if not os.environ.get('PILOT') else {'1': (4325, 'pilot some images pls'), '2': (4328, 'create one piecture from ALL of thoese'), '3': (4329, 'pls add a 3* event'), '4': (4331, 'some of them are stil missing sample images'), '5': (4332, 'it should be obvious the bystanders are gawking at their bodies'), '6': (4334, 'go ahead and write and draw them all')}[os.environ['PILOT']]
EV = [{'id': f'e{FIRST + n}', 'kind': 'drawn', 'cat': 'Classic adventures', 'row': 'One of our company', 'thing': '', **json.loads(l)} for n, l in enumerate(list(open('table/rpg/written.jsonl')) + list(open('table/rpg/written2.jsonl')) + list(open('table/rpg/written3.jsonl')))]
R.ALL = R.ALL + EV; R.E.update({e['id']: R.free(e) for e in EV})
NOTE = ". A classic of role-playing games, light, warm and a little sexy, safe for work. Our own people are the picture: grown, very attractive adults of popular peoples with hot bodies, seen from head to knee at least. Who is bare-chested or in underclothes is so because the story says it, and everything that must be covered is covered by opaque cloth. Simple poses: every person has their own two arms free of the others'"
old = R.G.rows
def rows(ids):
    out = old(ids)
    for r in out: r['why'] += NOTE
    return out
R.G.rows = rows
# The picture shows the moment itself, the thing the title names while it happens, never what came after (the designer on e8205-1: "it should be mid drinking potion, the clothes visibly tearing").
# table/rpg/moments.json: ID -> [the moment, in one or two sentences; how many of the story's sentences the prompt keeps]. The planner gets it too.
MO = json.load(open('table/rpg/moments.json')) if os.path.exists('table/rpg/moments.json') else {}
old_scene = R.G.scene; R.G.scene = lambda: {**old_scene(), **{i: m[0] for i, m in MO.items()}}
GROWN = ' Everybody is visibly a mature, fully grown adult: the people in front are in their thirties or older, with grown-up faces, strong cheekbones and adult proportions. Every person has exactly two arms, and both are easy to follow from the shoulder to the hand.'
CROWD = {'e8269-3': 'women', 'e8268-4': 'men', 'e8294-4': 'men', 'e8242-3': 'men'}
def moments(SET, ids):
    for i in ids:
        if i not in MO: continue
        f = f'raw/gentle/prompts/{i}.txt'; t = open(f).read(); m, n = MO[i]; names = next(json.loads(l) for l in open(glob.glob(f'{R.D}{SET}/set.jsonl')[0]) if json.loads(l)['id'] == i).get('names') or {}; m = re.sub(r'\{([AB])\}', lambda k: names[k[1]], m); a = t.index('The event: '); b = t.index('\n', a); q = t[a:b].split('". ', 1); st = re.split(r'(?<=[.!?]) ', q[1])
        t = t[:a] + q[0] + '". ' + ' '.join(st[:n]) + '\n\nThe moment shown, happening right now: ' + m + GROWN + t[b:]
        if i[:5] in ('e8230', 'e8231'): t = t.replace('between twenty and sixty years old', 'between thirty and ninety years old')  # the old heroes
        if i in CROWD and (w := re.search(r'further back, [^.]*? of(?: these)?: ', t)):  # the scene's crowd is of one sex
            a = w.start(); b = t.index('.', a); h, q = w[0][:-2], t[w.end():b]; q = '; '.join((x.split(' and grown women ')[0] if CROWD[i] == 'men' else 'grown women ' + x.split(' and grown women ')[1]) if ' and grown women ' in x else x.split(' and ')[CROWD[i] == 'women'] for x in q.split('; ')); t = t[:a] + h + ': ' + q + '. Nobody in the crowd is a ' + {'men': 'woman', 'women': 'man'}[CROWD[i]] + t[b:]
        open(f, 'w').write(t)
ASK = """You write, for an illustrator, the ONE moment that each event card of a fantasy mercenary game shows. The picture shows the thing that the story is about WHILE IT HAPPENS, never what came after: a man who drank a strength potion is drawn mid-gulp, his shirt tearing on him right now.
For each card: two to four plain sentences, 35 to 75 words. Say what {A} (and {B}) does at this very second with the hands and the body, what the face shows, the one or two objects that make the story clear at a glance, and what the one or two other people do. Somebody who sees only the picture should guess the story.
- Only what the card says or plainly needs. Keep {A} and {B} as they are. Do not say which people or race they are, their hair or their build: somebody else casts them. The sexes as the card gives them (version 1 only men, 2 only women).
- Simple poses that can be drawn without mistakes: each person has their own two arms, free of the others'; at most three people who matter; nobody lies on anybody.
- Hot where the story is: the clothes that the story takes off are off, and what must be covered is covered by opaque cloth, a towel, a prop or the view from behind (a man or a woman whose back is a map lies face down with a sheet over the hips). Safe for work. Dreams of an incubus or succubus: a handsome winged adult sits on the edge of the bed and smiles at the blushing sleeper under the blanket.
- An injury: the moment of the accident, startled, no blood and no wound.
- No writing anywhere. All are grown adults.
- Somebody who is being caught never smiles. A dead or cooked dragon or lizard shows no head.
- A captive is furious and ashamed and strains against the rope, while our own people are hot, busy and in charge. People who gawk are drawn with their faces to us and their eyes fixed on the bodies.
- Hips and backsides are always covered by trousers, a skirt or a thick towel, and you say so when somebody is half dressed. Nobody is tiny or childlike: a small demon or sprite has an old, bearded or plainly grown-up face and body.
- Where the card says that a figure is always a woman or a man (the Lady of the Lake, the witch), keep it.
- "Already drawn" under a card tells you the picture of a sister version: same story, same things in it, but choose another view or another second of it.
- The four versions of one event: the same story, each another moment or view of it, so that the pictures differ.
Answer only with JSON lines: {"id": "...", "moment": "...", "keep": N}, where N is how many of the story's first sentences the picture needs (usually up to the one that tells the moment; leave off what came after and what it paid).
The cards:
"""
def ask_moments(*want):
    """python3 rpg_art.py ask_moments [ID..]  -> moments.json for every story without one, or only for these"""
    L = [(f"{e['id']}-{c['v']}", c, e) for e in EV for c in e['cards'] if f"{e['id']}-{c['v']}" not in MO and (not want or f"{e['id']}-{c['v']}" in want) and not os.path.exists(f"raw/gentle/pics/{e['id']}-{c['v']}.png")]
    ev = list(dict.fromkeys(e['id'] for i, c, e in L)); half = [[x for x in L if x[2]['id'] in ev[k:k + 8]] for k in range(0, len(ev), 8)]
    def sis(e): return ''.join(f"\n   Already drawn, {e['id']}-{c['v']}: {MO[e['id'] + '-' + str(c['v'])][0]}" for c in e['cards'] if f"{e['id']}-{c['v']}" in MO)
    def go(X): return subprocess.run(['claude', '-p', '--no-session-persistence', '--model', 'opus', '--effort', 'medium'], input=ASK + '\n'.join(f"{i} | {c['who']} | {c['title']}: {c['text']}" + (sis(e) if n + 1 == len(X) or X[n + 1][2] is not e else '') for n, (i, c, e) in enumerate(X)), capture_output=True, text=True).stdout
    with ThreadPoolExecutor(4) as ex: out = '\n'.join(ex.map(go, half))
    for l in out.split('\n'):
        if l.strip().startswith('{"id"'): r = json.loads(l); MO[r['id']] = [r['moment'], r['keep']]
    json.dump(MO, open('table/rpg/moments.json', 'w'), indent=1, ensure_ascii=False); print(len(L), 'asked,', [i for i, c, e in L if i not in MO], 'missing')
def prompts(s, *ids):
    os.makedirs(R.D + s, exist_ok=True); json.dump(list(ids), open(f'{R.D}{s}/ids.json', 'w')); R.A.AP.SEEN.at = s
    if not os.path.exists(f'{R.D}{s}/read.json'): R.G.plan(s, *ids)
    json.dump(R.G.rows(list(ids)), open(f'{R.D}{s}/in.json', 'w'), ensure_ascii=False)  # the story as it is now
    R.G.prompts(s, PT, WORDS); moments(s, ids)
def draw(s, lanes='4', *only):
    P, O = os.path.abspath('raw/gentle/prompts'), os.path.abspath('raw/gentle/pics')
    def one(i):
        if os.path.exists(f'{O}/{i}.png'): return
        if subprocess.run(['node', '../../tools/art-gate.mjs', f'{R.D}{s}', i]).returncode: return
        print(subprocess.run(['./draw.sh', i], env={**os.environ, 'P': P, 'O': O}, capture_output=True, text=True).stdout.strip()[:400], flush=True)
    with ThreadPoolExecutor(int(lanes)) as ex: list(ex.map(one, [i for i in json.load(open(f'{R.D}{s}/ids.json')) if not only or i in only]))
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
