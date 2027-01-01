"""Which thrall splashes can be seen as cruelty (the designer, 2026-12-31; Sonnet looks, by the designer's word). python3 cruel_pics.py [N calls] -> raw/cruel/pics.jsonl {id, g, why, held}; goes on after a stop. The newest version of each splash: tmp-splash-new, then tmp-splash-53, then airaider-splash-v6/pics. Only reads the splashes."""
import collections, concurrent.futures as cf, glob, json, os, random, re, subprocess, sys, threading, time
from PIL import Image
B = '/mnt/work/airaider/'; W = os.path.abspath('raw/cruel/small'); OUT = 'raw/cruel/pics.jsonl'; os.makedirs(W, exist_ok=True); lock = threading.Lock()
P = {}
for d in ('airaider-splash-v6/pics', 'airaider-data/tmp-splash-53', 'airaider-data/tmp-splash-new'):
    for x in ('png', 'webp'):
        for p in glob.glob(f'{B}{d}/*/thrall*.{x}'): P['/'.join(p.split('/')[-2:]).rsplit('.', 1)[0]] = p
Q = '''Read these %d pictures, each one by itself:
%s

Each is a picture of a character of a fantasy game: a thrall (a slave) of a company of mercenaries. In the settings a player can switch off "Cruelty to thralls"; the pictures you tag are then not used. That player accepts that the company has thralls and that they wear a collar or a chain, but does not want to see them treated cruelly.

Grade what the picture itself shows:
0 = no cruelty. The thrall works, rests, plays, fights, jokes, looks proud, bored, tired, sad or angry. A collar, cuffs, a rope or a chain worn like a part of the clothes is 0, and so are poor or torn clothes, bare skin, old scars and dirt.
1 = mild, but a sensitive player could see it as cruelty: the restraint is heavy or humiliating or clearly makes them suffer (a yoke, stocks, a gag or muzzle, a leash held by somebody, chained to a wall, hung up by the arms, locked in a small cage), or they cower, beg, kneel in fear, cry in chains, are starved, worked to collapse, threatened or mocked.
2 = plain cruelty: being whipped, beaten or tortured, fresh whip marks, bruises or bleeding wounds given by a keeper, plain terror of somebody who hurts them. Wounds from a battle or an accident are not this.
Also say what holds them: "none", "collar" (a collar or cuffs, no chain), "chain" (a chain, rope or manacles) or "heavy" (yoke, stocks, cage, gag, muzzle, chained to something).

For grades 1 and 2 say where it is: "self" (it happens to the main character) or "behind" (only to other people in the scene).

Answer with one JSON line for each picture, nothing else: {"n":1,"g":0,"held":"collar","where":"","why":""}. "why" is two to eight plain words saying what is seen, for grades 1 and 2 only.'''
def small(i):
    o = f"{W}/{i.replace('/', '_')}.jpg"
    if not os.path.exists(o): m = Image.open(P[i]).convert('RGB'); w, h = m.size; m = m.crop((0, 0, int(w * .75), h)); m.thumbnail((800, 800)); m.save(o, quality=82)
    return o
def call(b):
    q = Q % (len(b), '\n'.join(f'{k}. {small(i)}' for k, i in enumerate(b, 1))); env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    for _ in range(5):
        try: o = subprocess.run(['claude', '-p', '--no-session-persistence', q, '--model', 'sonnet', '--allowedTools', 'Read', '--add-dir', W], stdin=subprocess.DEVNULL, capture_output=True, text=True, cwd=W, timeout=400, env=env).stdout
        except subprocess.TimeoutExpired: continue
        R = {}
        for l in re.findall(r'\{[^{}]*\}', o):
            try: x = json.loads(l); R[b[int(x['n']) - 1]] = x
            except Exception: pass
        if len(R) == len(b):
            with lock: open(OUT, 'a').writelines(json.dumps({'id': i, 'g': x['g'], 'held': x.get('held'), 'where': x.get('where', ''), 'why': x.get('why', '')}) + '\n' for i, x in R.items())
            return print(time.strftime('%H:%M'), len(R), flush=True)
        time.sleep(300 if re.search('limit', o[:300]) else 5)
    print('FAILED', b, o[-200:], flush=True)
if __name__ == '__main__':
    done = {json.loads(l)['id'] for l in open(OUT)} if os.path.exists(OUT) else set(); L = [i for i in P if i not in done]; random.Random(7).shuffle(L); G = [L[k:k + 10] for k in range(0, len(L), 10)][:int(sys.argv[1]) if sys.argv[1:] else None]; print(len(P), 'splashes,', len(G), 'calls', flush=True)
    with cf.ThreadPoolExecutor(5) as p: list(p.map(call, G))
