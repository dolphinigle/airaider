"""E-0652 step 6: enemy ideas out of the study (the designer: "from that research also get enemy ideas").
  RUN=1 python3 -B ideas.py spark [LANES]   the borrowable idea in each described enemy, in our own words -> ideas/spark-NN.json
  RUN=1 python3 -B ideas.py type [LANES]    24 ideas a faction from the sparks tagged with it -> ideas/type-ID.json
  RUN=1 python3 -B ideas.py fill [LANES]    the places still empty, so all 48 role x rank of a faction have one -> ideas/fill-ID.json
  python3 -B ideas.py merge                 -> ideas.json"""
import collections, glob, json, os, random, re, sys
from concurrent.futures import ThreadPoolExecutor as Pool
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0, glob.glob('../E-0646-*')[0]); import table as T; ask = T.P.ask; import count as K
D = json.load(open('../../docs/design/enemy-concepts-data.json')); TY = {t['id']: t for t in D['types']}; os.makedirs('ideas', exist_ok=True)
WORLD = 'airaider is a turn-based mercenary-company game in a medieval-fantasy world (swords, crossbows, early firearms, magic; nothing modern). '
RULES = '''Rules for every idea:
- One plain sentence of 8 to 16 words: who or what it is, and the one thing that makes it dangerous or memorable. Plain words, no poetry, few details.
- Ours, never a copy: no name, costume or signature of the game's character; keep only the idea underneath and put it in our world.
- Person-shaped enemies are grown adults and hot: strong or beautiful, dangerous and sure of themselves. Monsters are cool, scary, eerie, beautiful or cute (a cute one is still spiteful). Never goofy, never disgusting.
- Nobody rides anything. Dogs and hounds only among the Beasts. True dragons only as bosses. No real religion's signs. No guns later than muskets. No missing limbs on people. No gore.'''
KEYS = 'look: hot | cool | scary | eerie | beautiful | cute (first impression; a person may be hot with another one in second place)'
def lines(txt, need):
    r = []
    for m in re.finditer(r'^\s*(\{.*\}),?\s*$', txt, re.M):
        try: x = json.loads(m.group(1))
        except Exception: continue
        if all(x.get(k) for k in need): r.append(x)
    return r
def spark(k):
    f = f'ideas/spark-{k:02}.json'
    if os.path.exists(f): return
    R = [r for r in K.R if r['look'] != 'plain' or r['rank'] == 'boss']; random.Random(652).shuffle(R); B = R[k::16]
    types = '\n'.join(f"{i}: {t['name']}, {t['look']}" for i, t in TY.items())
    s = WORLD + 'You read short descriptions of enemies from other games and pick out the ideas worth having.\n\n' + RULES
    u = 'Our enemy factions:\n' + types + '\n\nThe descriptions (name | what makes it dangerous | what is seen):\n' + '\n'.join(f"{n}. {r['name']} | {r['scariest']} | {r['words']}" for n, r in enumerate(B, 1)) + f'''\n\nTake the 45 best ideas underneath these, all different from each other: skip common soldiers, plain beasts and anything generic. For each, one JSON object on its own line, nothing else:
{{"n": number of the description, "idea": "the sentence", "types": ["one to three faction ids it fits best"], "look": "", "dead": "what is left of it when it is beaten, 4 to 10 words"}}
{KEYS}'''
    r = lines(ask(s, u, effort='low', writes=False)[0], ('idea', 'types', 'look')); assert len(r) >= 30, (k, len(r))
    for x in r: b = B[x['n'] - 1] if 0 < x.get('n', 0) <= len(B) else None; x['from'] = f"{b['game']}: {b['name']}" if b else ''; x['types'] = [t for t in x['types'] if t in TY]
    json.dump(r, open(f, 'w'), indent=0, ensure_ascii=False); print('spark', k, len(r), flush=True)
def sparks(): return [x for f in sorted(glob.glob('ideas/spark-*.json')) for x in json.load(open(f))]
def typ(i):
    f = f'ideas/type-{i}.json'
    if os.path.exists(f): return
    t = TY[i]; p = round(24 * sum(r['people'] for r in t['rows']) / len(t['rows'])); S = [x for x in sparks() if i in x['types']]; random.Random(i).shuffle(S); O = [x for x in sparks() if i not in x['types']]; S = S[:60] + random.Random(i).sample(O, max(0, 30 - len(S[:60])))
    s = WORLD + 'You think up the enemies of one faction. The sentences become the seeds of a character table; the pictures come later.\n\n' + RULES
    u = f"The faction: {t['name']}. {t['look']}.\nWho belongs to it:\n" + '\n'.join(f'- {m[0]}: {m[2]}' for m in t['members']) + '\n\nThe sixteen fighting roles:\n' + '\n'.join(f'- {a[1]} ({a[0]}): {a[2]}' for a in D['arch']) + '\n\nIdeas found in other games, to pick from, change or be set thinking by:\n' + '\n'.join(f"{n}. {x['idea']}" for n, x in enumerate(S, 1)) + f'''\n\nWrite 24 enemies of this faction: 10 normal ones, 8 elites, 6 bosses; {p} of them people or person-shaped, {24 - p} monsters or creatures. Each one a different idea, a different kind of threat and a different silhouette; the sixteen roles all used. An elite is its own character, never a normal one with more armour. A boss is a ruler, a champion or the one great beast. People: men and women in equal number.
One JSON object per line, nothing else:
{{"rank": "normal|elite|boss", "role": "one of the sixteen", "who": "man|woman|monster", "idea": "the sentence", "look": "", "debuffed": "how it stands while weakened, dazed or sick, 4 to 10 words", "defeated": "what is left lying there, 4 to 10 words, varied: fallen, slumped, a heap with its one well-known thing on top, or its own remains", "from": number of the idea it grew from, or 0}}
{KEYS}'''
    r = lines(ask(s, u, effort='low', writes=False)[0], ('rank', 'role', 'who', 'idea', 'look', 'debuffed', 'defeated')); assert len(r) == 24, (i, len(r))
    for x in r: n = x.pop('from', 0); x['from'] = S[n - 1]['from'] if isinstance(n, int) and 0 < n <= len(S) else ''
    json.dump(r, open(f, 'w'), indent=0, ensure_ascii=False); print('type', i, len(r), flush=True)
def fill(i):   # every role at every rank has its idea (the designer: one enemy per faction x archetype x rank): the first 24 keep their places, the rest are written round them
    f = f'ideas/fill-{i}.json'
    if os.path.exists(f): return
    mix = {t['name']: t for t in json.load(open('mix.json'))['types']}[TY[i]['name']]; t = TY[i]; roles = [a[1] for a in D['arch']]; have = {}
    for x in json.load(open(f'ideas/type-{i}.json')): have.setdefault((x['role'], x['rank']), x)
    miss = [(a, k) for a in roles for k in ('normal', 'elite', 'boss') if (a, k) not in have]; p = max(0, mix['people'] - sum(x['who'] != 'monster' for x in have.values())); S = [x for x in sparks() if i in x['types']]; random.Random(i + 'f').shuffle(S); S = S[:50]
    s = WORLD + 'You think up the enemies of one faction. The sentences become the seeds of a character table; the pictures come later.\n\n' + RULES
    u = f"The faction: {t['name']}. {t['look']}.\nHow it feels: {mix['feel']}\nWhat it wears: {mix['wear']}\nWho belongs to it:\n" + '\n'.join(f'- {m[0]}: {m[2]}' for m in t['members']) + '\n\nThe fighting roles:\n' + '\n'.join(f'- {a[1]} ({a[0]}): {a[2]}' for a in D['arch']) + '\n\nAlready there:\n' + '\n'.join(f"- {k[1]} {k[0]}, {x['who']}: {x['idea']}" for k, x in have.items()) + '\n\nIdeas found in other games, to be set thinking by where one fits:\n' + '\n'.join(f"{n}. {x['idea']}" for n, x in enumerate(S, 1)) + '\n\nStill missing:\n' + '\n'.join(f'{n}. {k} {a}' for n, (a, k) in enumerate(miss, 1)) + f"""

Write one enemy for each missing place, in that order. About {p} of these {len(miss)} are people or person-shaped, men and women about equal, the rest monsters or creatures. Whoever makes sense in this faction in that role: it should fit, never forced. Each one a different idea and silhouette from all the others, the ones already there included. An elite is its own character, never a normal one with more armour. A boss is a ruler, a champion or a great beast.
One JSON object per line, nothing else:
{{"n": number of the place, "who": "man|woman|monster", "idea": "the sentence", "look": "", "debuffed": "how it stands while weakened, dazed or sick, 4 to 10 words", "defeated": "what is left lying there, 4 to 10 words, whatever suits it: fallen, slumped, a heap with its one well-known thing on top, or its own remains", "from": number of the idea it grew from, or 0}}
{KEYS}"""
    r = {x['n']: x for x in lines(ask(s, u, effort='low', writes=False)[0], ('n', 'who', 'idea', 'look', 'debuffed', 'defeated'))}; assert set(r) == set(range(1, len(miss) + 1)), (i, len(r), len(miss))
    for n, x in r.items(): x['role'], x['rank'] = miss[x.pop('n') - 1]; m = x.pop('from', 0); x['from'] = S[m - 1]['from'] if isinstance(m, int) and 0 < m <= len(S) else ''
    json.dump(list(have.values()) + list(r.values()), open(f, 'w'), indent=0, ensure_ascii=False); print('fill', i, len(have), '+', len(r), 'people', sum(x['who'] != 'monster' for x in have.values()) + sum(x['who'] != 'monster' for x in r.values()), 'of', mix['people'], flush=True)
def run(fn, J, k):
    def go(j):
        for a in range(3):
            try: return fn(j)
            except Exception as e: print('AGAIN', j, str(e)[:120], flush=True)
    list(Pool(k).map(go, J)); print('END', flush=True)
if __name__ == '__main__':
    k = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    if sys.argv[1] == 'spark': run(spark, range(16), k)
    if sys.argv[1] == 'type': run(typ, list(TY), k)
    if sys.argv[1] == 'fill': run(fill, list(TY), k)
    if sys.argv[1] == 'merge': r = {i: json.load(open(f'ideas/fill-{i}.json')) for i in TY}; O = [a[1] for a in D['arch']]; [v.sort(key=lambda x: (O.index(x['role']), ('normal', 'elite', 'boss').index(x['rank']))) for v in r.values()]; assert all(len({(x['role'], x['rank']) for x in v}) == len(v) == 48 for v in r.values()); [x.update(idea=re.sub(r'^A (?=[aeiou])', 'An ', x['idea'].replace(' young ', ' '))) for v in r.values() for x in v if x['who'] != 'monster' and ' young ' in x['idea']]; json.dump(r, open('ideas.json', 'w'), indent=0, ensure_ascii=False); print(len(r), sum(map(len, r.values())))
