"""Four stories for every tier-up of a building, tiers 2 to 4 (D-1103 point 3263, FT-128): three generic, one tied to the land round the fort. table/tiers/
RUN=1 python3 tiers4.py lands            for all 159 tier-ups side by side: the three lands that fit best, one idea each -> lands.jsonl (one Opus medium call)
python3 tiers4.py pick                   one land each: the writer's own order first, the lands spread where it costs nothing -> picked.jsonl
RUN=1 python3 tiers4.py generic NAME B.. the missing generic stories of these buildings, three to choose from -> NAME-generic.jsonl
RUN=1 python3 tiers4.py story NAME B..   the land stories of these buildings, two to choose from -> NAME-land.jsonl"""
import collections, json, re, sys, time
import buildings_steps as S, buildings as Z, guide, lands as L
from llm import ask, lines
O = 'table/tiers/'; rd = L.rd; put = lambda f, R: open(O + f, 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in R))
LAND = {**{k: v for k, v in L.LOOK.items()},
 'waterside': 'the open sea, white cliffs, a lighthouse on a headland, a sandy bay with fishing boats. Weather: rain, thunderstorm, fog, snow.',
 'forest': 'old oaks and beeches rising hill behind hill, a clearing with a small lake, moss and ferns, sunbeams through the leaves. Weather: rain, thunderstorm, fog, snow.'}
NAMES = dict(waterside='on the coast', forest='in the forest', plains='on the plains', tundra='on the tundra', volcanic='in volcanic land', **{k: f'in the {k}' for k in ('wasteland', 'taiga', 'jungle', 'savanna', 'desert', 'riverlands', 'hills', 'marsh', 'mountains')})
OUT = 'table/tiers/taken-out.jsonl'; ONE = [json.loads(l) for l in open(OUT if __import__('os').path.exists(OUT) else 'table/final/one.jsonl')]; STEP = [e for e in ONE if e.get('row') == S.STEP]; BY = {b['first']: (v, b) for v, b in Z.B.items()}
ROOM = {}; cur = None  # what stands in each building at each tier: the ACCEPTED layouts (E-0691 layouts.txt, points 3222, 3228), never the older notes of E-0648 tiers.txt
import glob
for f in ('layouts-below.txt', 'layouts.txt'):  # a building that only stands below has its row there
    for l in open(glob.glob('../E-0691*/' + f)[0]):
        if l.startswith('= '): cur = l[2:].strip()
        elif cur in Z.B and re.match(r'[1-4] \| ', l):
            k, space, main, walls, *more = [re.sub(r' \([A-Z ,a-z^]{1,9}\)(?=[ .;|]|$)', '', x).strip() for x in l.split(' | ')]; ROOM[Z.B[cur]['tiers'][int(k) - 1]] = f"{space}. {main.replace(' ; ', '. ')}. Walls: {walls}." + ''.join(f" Small things: {x[8:].strip()}." for x in more if x.startswith('things: '))
GOODS = sorted({d['is'] for l in open('table/final/four.jsonl') for d in json.loads(l)['does'] if d['t'] == 'good'})
def card(e, k):  # one tier-up: what the building is, what it becomes and what is in it now
    v, b = BY[e['thing']]; a, z = b['tiers'][k - 2], b['tiers'][k - 1]
    return f"{e['id']}-{k}: {a} -> {z}. {b['what']} It is {S.WHERE[b['where']]}. Now it has: {ROOM.get(z, '')} New in it: {', '.join(S.ups(v).get(k, [])) or 'nothing named'}."
RULES = '''A line of news comes when a building of our fort grows a tier, with a little story; nobody in it is named. Every player sees these in every game, so they must be varied and good.
- The story's text names the NEW name of the building once, exactly as given ("Our Arena is a Stone Arena now", "We have a Stone Arena now"); the old name may be said too. Vary how it is said and where in the text it stands; mind plural names.
- One small moment that could only happen at this building: what our people do or feel now that it is better. It hangs on what the building is for, who uses it, or something it has now. What it "has now" may be used and nothing else of the room.
- The four stories of a tier-up have four casts, as every event (points 1755, 3263): 1 only men, 2 only women, 3 and 4 both (one led by a man, one by a woman); 4 is the land's. He and she follow. Where one is about a single man, another may be about a single woman, about as often.
- Tier 2 is the plain, sturdy, proper version, when the company is still small; tier 3 is a proud one; tier 4 is rich and grand.
- Thralls are our captive workers with a hard life, captives are prisoners: they appear only at the buildings that are theirs. Mercs are our free fighters, men and women: about half of the people in the table are women.
- 20 to 38 words, two or three short plain sentences, ending on a fact; a title of two to five words, what happened. An everyday moment, light, that makes sense at once. No two stories of the table, and none that stands already, turn on the same thing.
- No season, no snow, no harvest, no holiday: it can come in any week. No young animals, no children, and nobody and nothing we could be fond of dies.'''
LANDS = 'The lands a fort can stand in:\n' + '\n'.join(f'- {k} ("{NAMES[k]}"): {re.sub(r" (Spring|Summer|Autumn|Winter):[^.]*[.]", "", v)}' for k, v in LAND.items())
def told(): return '\n\nTold already, never again:\n' + '\n'.join(f"{e['id']} {c['to']}: {c['title']}: {c['text']}" for e in STEP for c in e['cards'])
def make_lands():
    q = LANDS + f'''

Every tier-up below gets one extra story that comes only when our fort stands in one certain land. The designer: "one extra event tied to where your fort biome is. Pls do try to make sense of that last story, for example, maybe hunter lodge upgrade nets you a lot of fish because your biome is on the coast, things like that. Try, but dont force yourself, to balance between all the biomes."
Today you only plan. For every tier-up name the three lands it fits best, the best first, each with one plain idea of 12 to 28 words: what the better building does or gets BECAUSE it stands in that land, and what comes of it. Test: in another land it could not happen, and at another building it could not happen; a player says "of course".
- The land gives something this building really uses (its water, stone, sand, animals, plants, wind, warmth, travellers, old ruins), or the land's daily trouble is what the better building now solves.
- Each may bring a small gift that comes out of the story: one good of this list, or gold, or Morale, or "none" where a gift would be forced: {', '.join(GOODS)}.
- The three tier-ups of one building should not all lie in the same land. Over the whole table all fourteen lands should come up, as evenly as comes naturally, never forced.
- No season, no snow, no harvest: any week. No fish in a desert, no camels at sea: true to the land.

The tier-ups:
''' + '\n'.join(card(e, k) for e in STEP for k in (2, 3, 4)) + '\n\nOne JSON line a tier-up, in this order, nothing else:\n{"id":"n0001-2","ideas":[["land","the idea","gift"],["land","the idea","gift"],["land","the idea","gift"]]}'
    t = time.time(); r, k = ask(guide.text() + '\n\n---\n' + RULES, q, 'medium'); R = [x for x in lines(r) if len(x.get('ideas', [])) == 3]; put('lands.jsonl', R); print(len(R), 'of', 3 * len(STEP), k, 'tokens', round(time.time() - t), 's')
def pick():
    R = rd(O + 'lands.jsonl'); n = collections.Counter(); out = {}; bad = [(x['id'], i[0]) for x in R for i in x['ideas'] if i[0] not in LAND]; assert not bad, bad
    for _ in range(6):  # again and again: a tier-up moves to its second or third land only when that land has clearly fewer
        for x in R:
            b = x['id'][:5]; o = out.pop(x['id'], None)
            if o: n[o['land']] -= 1
            mine = [v['land'] for i, v in out.items() if i[:5] == b]
            r = min(range(3), key=lambda k: n[x['ideas'][k][0]] + 5 * k + 6 * (x['ideas'][k][0] in mine)); l, t, g = x['ideas'][r]; out[x['id']] = dict(id=x['id'], land=l, idea=t, gift=g, rank=r + 1); n[l] += 1
    put('picked.jsonl', [out[x['id']] for x in R]); print(+n); print('rank', collections.Counter(v['rank'] for v in out.values()), 'gifts', collections.Counter(v['gift'] for v in out.values()).most_common(30))
def some(B): return [e for e in STEP if e['thing'] in B]
def generic(name, *B):
    need = [(e, k, (2, 1, 2)[k - 2]) for e in some(B) for k in (2, 3, 4)]
    q = told() + '\n\nThe tier-ups that need more stories, with how many are missing. They have no land and no trigger: they fit every fort.\n' + '\n'.join(card(e, k) + f' MISSING: {n}' for e, k, n in need) + '\n\nWrite for each one two different stories more than are missing, so that the best can be chosen; each turns on something else.\nOne JSON line a story, nothing else:\n{"id":"n0001-2","title":"...","text":"..."}'
    r, k = ask(guide.text() + '\n\n---\n' + RULES, q, 'medium'); put(f'{name}-generic.jsonl', lines(r)); print(k, 'tokens'); show(f'{name}-generic.jsonl')
def story(name, *B):
    P = {p['id']: p for p in rd(O + 'picked.jsonl')}; T = [(e, k, P[f"{e['id']}-{k}"]) for e in some(B) for k in (2, 3, 4)]
    q = LANDS + told() + '\n\nThe stories to write come only when our fort stands in the land named. The land is the cause, plain in the words (say the land or the thing of it that matters), and the story says plainly what comes of it. The gift, where there is one, is what our people bring home or get: say it as things, never as a number.\n' + '\n'.join(f"{card(e, k)}\n   LAND: our fort stands {NAMES[p['land']]}. IDEA: {p['idea']} GIFT: {p['gift']}" for e, k, p in T) + '\n\nWrite two different tellings of each: the idea as it stands, made as good as it can be, and a better moment of the same land and building if you know one (its gift may be another).\nOne JSON line a story, nothing else:\n{"id":"n0001-2","gift":"+ fish","title":"...","text":"..."}'
    r, k = ask(guide.text() + '\n\n---\n' + RULES, q, 'medium'); put(f'{name}-land.jsonl', lines(r)); print(k, 'tokens'); show(f'{name}-land.jsonl')
def show(f):
    N = {f"{e['id']}-{k}": BY[e['thing']][1]['tiers'][k - 1] for e in STEP for k in (2, 3, 4)}
    for r in rd(O + f): w = len(r['text'].split()); print(r['id'], '|', N[r['id']], '' if N[r['id']] in r['text'] else 'NAME MISSING', '' if 18 <= w <= 40 else f'{w} WORDS', r.get('gift', ''), '|', r['title'] + ':', r['text'])
if __name__ == '__main__': dict(lands=make_lands, pick=pick, generic=generic, story=story, show=show)[sys.argv[1]](*sys.argv[2:])
