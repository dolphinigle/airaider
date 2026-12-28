"""One sound word for every person's work picture: python3 label_work.py run | show | write. run fills only gaps (new or redrawn people). Answers: raw/work/*.json, keyed by the text too, so a changed work picture asks again."""
import concurrent.futures as cf, glob, hashlib, json, os, re, subprocess, sys, tempfile, random, collections
from pathlib import Path
H = Path(__file__).resolve().parent; X = H.parent; D = H / 'raw/work'; D.mkdir(parents=True, exist_ok=True)
WORDS = {
 'hammer': 'a hammer on metal, an anvil, armour or a blade beaten', 'nail': 'a hammer or mallet on wood, a peg, a post or a barrel', 'pick': 'a pickaxe, chisel or hammer on stone', 'dig': 'a spade or hoe in earth, sand, coal or grain; planting', 'chop': 'an axe or cleaver in wood or a carcass',
 'saw': 'a saw through wood', 'scrape': 'planing, carving, filing, raking, scratching: a dry edge drawn over wood, hide or stone', 'grind': 'a grindstone, a millstone, a mortar and pestle', 'snip': 'scissors or shears', 'slice': 'a knife through food on a board',
 'scrub': 'a brush, broom, cloth or comb: scrubbing, sweeping, polishing, painting', 'cloth': 'sewing, weaving, folding, wrapping, bandaging, hanging or beating cloth, leather, ropes', 'thump': 'a soft heavy blow: kneading, punching a dummy, slapping, a sack dropped, somebody falling', 'spar': 'wood against wood: practice weapons, a staff, a cane, a stick on a table, crates and boxes, a door',
 'blade': 'a sword or other steel swung or clashing', 'whip': 'a whip or a strap cracking', 'bow': 'a bow or crossbow shot', 'gun': 'a gunshot, a bomb, a loud bang', 'heave': 'dragging, hauling, pushing or lifting something heavy', 'crank': 'a winch, wheel, cart, lever, press or clockwork turning', 'chain': 'chains, shackles, keys, locks',
 'pour': 'liquid poured, ladled or milked from one thing to another', 'splash': 'water splashed: washing, bathing, dunking, a pump, a bucket', 'stir': 'a pot, cauldron or flask bubbling or stirred', 'fire': 'flames, sparks, frying, a torch, hot iron', 'dishes': 'plates, pans, pots, spoons, cutlery', 'glass': 'glasses, bottles, flasks clinking', 'coins': 'coins counted or paid, scales, jewels',
 'paper': 'a page, scroll, map or cards turned or unrolled', 'write': 'a quill, pencil or chalk', 'leaves': 'leaves, herbs, hay, fruit picked, weeds pulled, branches', 'bell': 'a bell or a gong', 'drum': 'a drum', 'horn': 'a horn or trumpet blown', 'strings': 'a lute, harp, fiddle; singing or flute too',
 'magic': 'magic at work: a glow, a rune, a spell, a ghost, frost, lightning, a potion with a spell', 'holy': 'a prayer, a blessing, holy light', 'quiet': 'nothing that would make a sound of its own: talking, teaching, posing, looking, an animal stroked or fed, balancing, dancing'}
ASK = ('Each line is one person at work in a fantasy game, drawn as two pictures that alternate: id | the work | the second picture. Give the one word for the sound that this work makes, heard at the second picture. Judge by what is struck, moved or handled there, and by what it is made of. '
 'If two fit, take the louder. If nothing would be heard but a voice or an animal, the word is quiet; do not force a sound.\n\nThe words:\n' + '\n'.join(f'- {k}: {v}' for k, v in WORDS.items()) + '\n\nAnswer with one line for each id, `id word`, in order, and nothing else.\n\n')
def people():
    P = {}
    for f in glob.glob(str(X / 'E-0707-*/sprites/art/*.json')):
        for r in json.load(open(f)): P[r['id']] = ('', r['b'])
    for f in glob.glob(str(X / 'E-0646-*/table/*.json')):
        for r in json.load(open(f)): P[f"{os.path.basename(f)[:-5]}/{r['id']}"] = (r['concept'].get('work', ''), r['art']['b'])
    return {k: ' | '.join(re.sub(r'[\s|]+', ' ', t) for t in v).strip(' |') for k, v in sorted(P.items())}
key = lambda i, t: i + '#' + hashlib.md5(t.encode()).hexdigest()[:8]
def have(): return {k: v for f in D.glob('*.json') for k, v in json.load(open(f)).items()}
def ask(rows):
    p = ASK + '\n'.join(f'{n} | {t}' for n, (_, t) in enumerate(rows, 1))
    with tempfile.TemporaryDirectory() as cwd:
        r = subprocess.run(['claude', '-p', '--model', 'opus', '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You label things for a game exactly in the asked format.'], input=p, capture_output=True, text=True, cwd=cwd, timeout=600)
    j = json.loads(r.stdout); got = {}
    for l in j['result'].split('\n'):
        w = l.strip().replace('|', ' ').replace('`', '').split()
        if len(w) == 2 and w[0].isdigit() and 0 < int(w[0]) <= len(rows) and w[1] in WORDS: got[key(*rows[int(w[0]) - 1])] = w[1]
    (D / f'{hashlib.md5(p.encode()).hexdigest()[:10]}.json').write_text(json.dumps(got)); return len(got), len(rows), j.get('total_cost_usd', 0)
if __name__ == '__main__':
    P = people(); c = (sys.argv[1:] or ['show'])[0]; h = have(); left = [(i, t) for i, t in P.items() if key(i, t) not in h]
    if c == 'run':
        cost = 0; B = [left[i:i + 200] for i in range(0, len(left), 200)]; print(len(P), 'people,', len(left), 'to label,', len(B), 'calls', flush=True)
        with cf.ThreadPoolExecutor(int(os.environ.get('N', 6))) as ex:
            for a, b, d in ex.map(ask, B): cost += d; print(a, 'of', b, f'${cost:.2f}', flush=True)
    W = {i: h[key(i, t)] for i, t in P.items() if key(i, t) in h}
    if c == 'show':
        print(len(P), 'people', len(W), 'labelled'); print(collections.Counter(W.values()).most_common())
        for i in random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1).sample(sorted(W), min(60, len(W))): print(f'{W[i]:8}', P[i][:190])
    if c == 'write':
        assert len(W) == len(P), 'run first'; print(json.dumps(collections.Counter(W.values())))
        O = H.parents[1] / 'v6/apps/game/sound/work.json'; G = collections.defaultdict(dict)
        for i, w in W.items(): a, b = i.split('/'); G[a][b] = w
        O.write_text('{\n' + ',\n'.join(f'"{a}":{json.dumps(b, separators=(",", ":"))}' for a, b in G.items()) + '\n}\n'); print(O.stat().st_size // 1024, 'KB')
