"""The table of 2,112 finished relics: 66 effects x 2, 3, 4, 5 stars x 8 (D-1103 points 2591, 2595 and after).
python3 table.py write [id ..]   one Opus call an effect (effect-sheet.txt), its 32 relics side by side -> raw/table/ID.txt; a written one is skipped
python3 table.py check           the code checks over everything written
python3 table.py show N [id ..]  N random relics to read"""
import collections, json, os, random, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); T = 'raw/table'
SHEET = [l.strip().split(' | ') for l in open('effect-sheet.txt') if l.strip() and l[0] != '#']; EFF = {r[0]: r for r in SHEET}
POOL = '../../v5/src/engine/data/pools/'
def sparks(k):  # each effect's own hand of people and happenings, so 66 writers do not all reach for the same few (nothing dealt twice)
    r = random.Random(7); tr = json.load(open(POOL + 'trades.json')); who = [r.choice(v) for v in tr.values() for _ in range(45)]; who = list(dict.fromkeys(who)); r.shuffle(who); wh = json.load(open(POOL + 'themes.json'))['what'][:]; r.shuffle(wh); i = [x[0] for x in SHEET].index(k)
    return who[i * 18:i * 18 + 18], wh[i * 7:i * 7 + 7]
def prompt(k):
    _, name, does, world, apart = EFF[k]; who, what = sparks(k)
    return f'''You write the relics of Fort Misfits, a fantasy game about a mercenary company that lives in its own fort. A relic is an old, special thing that one member of the company carries, and it makes them better at something. The player reads its name and its short story on a card, beside its picture. This is the finished text of the game.

The world: fantasy, about 1600, with swords, early guns, magic and monsters, and no country, people or title of our own world. Its peoples are northerners, easterners, southerners, westerners, elves, orcs, wolfkin, catfolk and dragonkin.

Write the 32 relics of ONE effect: {name}. Its holder {does}.
Things from its world: {world}. Use these and others like them.
Keep it apart from its neighbours: {apart}.

Eight relics at each quality:
2 stars: a plain, honest, everyday thing, well used.
3 stars: a fine thing, made with skill or owned by somebody who was good at this.
4 stars: a rare and magical thing. Its magic is simple and easy to see.
5 stars: a legend, splendid to look at, the thing of a hero, a ruler, a master or a great beast.

For each relic give four things:
type: what it is, in one to four plain words, as a shop would call it: Cooking Pot, Hand Axe, Enchanted Greatsword. At 4 stars about half say Enchanted; the others say what the magic is: Frost Axe, Flying Broom.
name: its own name, two to five words. At 2 and 3 stars plain and warm, often from its owner or its past: Ferryman's Stew Pot. At 4 and 5 stars it may be a proud name of its own: Gatebreaker. A person hears it once and remembers it.
story: one or two plain sentences, 12 to 30 words, about its past before the company had it: who had it and what happened. It must make sense: the thing is used for what it is really for, each part follows from the one before, and a reader sees at once why this thing would make somebody better at this. Say it the way a person would tell it at a table, with everyday words, every word literal, and end on a plain fact. People are called by their trade, their people or their family, as "a ferryman" or "an orc cook". Some stories are warm, some funny, some brave, a few dark.
look: for the artist, 12 to 35 words: its shape, its parts, its material, two or three main colours, and one thing that makes it this one and no other. One single solid object, or a few parts joined or lying together, easy to know by its outline. The look fits the story and the quality.

The 32 belong together as a set: plan them side by side before you write. Popular things may come more than once (a set about fighting has several swords), when each differs plainly in shape and in story. Use at least twenty different kinds of thing in the 32, and at least seven in the eight of one quality, so a higher quality brings new things and not the same list made grander. Let the owners, places and happenings differ all through the set. Let the shape of the stories differ too: a wager, a trick, a rescue, a gift, a quarrel, a mistake, a first try, a habit. At most five of the 32 say how many years something lasted.
Put first in each eight the one that is most typical of {name} and easiest to know at a glance: it gets drawn first. The four that stand first are four quite different things, as a pot, a rack, a knife and a stove.

People and happenings you may draw on where they fit a thing naturally (leave out the rest): {", ".join(who)}; {", ".join(what)}.

Write everything for a game shown to all: threatening things are shown lying ready, with no blood and nobody hurt in the look. Things that hold a captive are iron, rope, hide or wood.

Answer with exactly 32 lines and nothing else, in the order 2, 2, 2 ... 5, each:
stars | type | name | story | look'''
def write(k):
    f = f'{T}/{k}.txt'
    if os.path.exists(f): return
    t = time.time(); r = subprocess.run(['/home/irvan/.local/bin/claude', '-p', '--model', 'opus', '--effort', 'medium', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--system-prompt', 'You are a writer for a finished fantasy game. You write plain, warm, sensible English.'], input=prompt(k), capture_output=True, text=True, timeout=560, cwd='/tmp').stdout
    L = [l.strip() for l in r.splitlines() if re.match(r'^[2-5] \|', l.strip())]; n = collections.Counter(l[0] for l in L)
    if any(n[s] != 8 for s in '2345') or any(len(l.split(' | ')) != 5 for l in L): open(f + '.bad', 'w').write(r); return print(k, 'BAD', dict(n), f'{time.time() - t:.0f}s', flush=True)
    open(f, 'w').write('\n'.join(L) + '\n'); print(k, f'{time.time() - t:.0f}s', flush=True)
def rows(ks=None):
    for k in ks or EFF:
        if os.path.exists(f'{T}/{k}.txt'):
            c = collections.Counter()
            for l in open(f'{T}/{k}.txt'): s, *x = l.strip().split(' | '); c[s] += 1; yield (k, int(s), c[s], *x)
STOP = set('the a an of and in on at to for from with it its his her their was were had has that this they he she who by as so until when after before into out one two up down over all no not but then them him is be been every still never only once under off across through back while about could would did done made kept'.split())
def check():
    R = list(rows()); print(len(R), 'relics of', len({r[0] for r in R}), 'effects'); bad = []
    nm = collections.Counter(r[4].lower() for r in R); print('names twice:', [n for n, c in nm.items() if c > 1])
    for r in R:
        k, s, n, ty, name, story, look = r; w = len(story.split())
        if not 10 <= w <= 34: bad.append((k, s, n, 'story words', w))
        if len(ty.split()) > 5 or len(name.split()) > 6: bad.append((k, s, n, 'long', ty, name))
        if re.search(r'\d', name + story): bad.append((k, s, n, 'digit', story))
        if re.search(r'\b(star|stars|effectiveness|bonus|level|relic|thrall)\b', story.lower()) and 'star' not in ty.lower(): bad.append((k, s, n, 'game word?', story))
        if re.search(r'—|;', story): bad.append((k, s, n, 'dash', story))
        if re.search(r'\bletters? (spelling|reading)|\bwords? (reading|carved|written)|inscri|engraved with (the )?words', look.lower()): bad.append((k, s, n, 'lettering', look))
    print(len(bad), 'to look at'); [print('  ', *b) for b in bad[:60]]
    W = collections.Counter(w for r in R for w in set(re.findall(r"[a-z']+", r[5].lower())) - STOP); print('story words, % of stories:', [(w, round(100 * c / len(R), 1)) for w, c in W.most_common(40)])
    print('name words:', collections.Counter(w for r in R for w in set(re.findall(r"[a-z']+", r[4].lower())) - STOP).most_common(40)); print('last word of the type:', collections.Counter(r[3].lower().split()[-1] for r in R).most_common(40))
    S = [(r, set(re.findall(r'[a-z]+', (r[3] + ' ' + r[6]).lower())) - STOP) for r in R]; by = collections.defaultdict(list); [by[r[3].lower().split()[-1]].append((r, x)) for r, x in S]; print('alike looks (same object, more than 45% shared words):')
    for v in by.values():
        for i, (a, x) in enumerate(v):
            for b, y in v[i + 1:]:
                j = len(x & y) / len(x | y)
                if j > .45: print('  ', round(j, 2), a[:3], a[4], '=', b[:3], b[4])
if __name__ == '__main__':
    c, a = sys.argv[1], sys.argv[2:]
    if c == 'write':
        with ThreadPoolExecutor(8) as ex: list(ex.map(write, a or list(EFF)))
    if c == 'check': check()
    if c == 'page':
        tg = {k: open(f'{T}/{k}.tags').read().split('\n') for k in EFF if os.path.exists(f'{T}/{k}.tags')}; i = collections.Counter(); O = []
        for r in rows(): O.append([*r, tg[r[0]][i[r[0]]]]); i[r[0]] += 1
        open('raw/page/table.json', 'w').write('{"effects":' + json.dumps([[r[0], r[1]] for r in SHEET]) + ',"rows":[\n' + ',\n'.join(json.dumps(o, ensure_ascii=False) for o in O) + '\n]}'); print(len(O))
    if c == 'show':
        R = list(rows(a[1:] or None)); [print(f'{r[1]}* {r[0]} #{r[2]} {r[3]} | {r[4]} | {r[5]}\n      {r[6]}') for r in sorted(random.sample(R, min(int(a[0]), len(R))))]
