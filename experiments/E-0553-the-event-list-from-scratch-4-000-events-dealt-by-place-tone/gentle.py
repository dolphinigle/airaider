"""New stories for the rejected ones, by the designer's final rules (D-1103 points 4062 to 4068; `prompts.md`, "Writing events", rule 7, comes in by guide.text()). The list: change_list.py -> table/cruel/changes.json. Every event keeps its need, its effect and its casts; no old picture is used again.
RUN=1 python3 gentle.py pilot | write | read | mend   -> table/cruel/gentle.jsonl {id, title, text, scene}, raw/cruel/gentle-read.jsonl ; python3 gentle.py show [N]. Opus writes and reads."""
import collections, concurrent.futures as cf, json, os, random, re, sys, threading
import guide
from full import SPRITES
from llm import ask, lines
OUTF, RD = 'table/cruel/gentle.jsonl', 'raw/cruel/gentle-read.jsonl'; lock = threading.Lock()
import change_list as CL
ev = CL.ev; rd = lambda f: [json.loads(l) for l in open(f)] if os.path.exists(f) else []; LIVE = CL.LIVE; J = json.load(open('table/cruel/changes.json'))
OPEN = 'e0917 e3552 e4329 e4397 e4484 e5259'.split()  # 1★ with all four stories out: the whole event is new, its need and outcome too (point 4070); fresh()
T = {i: CL.ALL[i] for i in J['new'] if ev(i) != 'n0062' and ev(i) not in OPEN}  # n0062: handed_over.py
from gentle_in import ANY
EITHER = set(ANY); CC = set(CL.CM) | {i for i in T if ev(i) in CL.cme}  # a Cruel merc and another merc of ours
has = lambda e, k: any(w.get('is') == k for w in e.get('when') or []); needs = lambda e: ANY.get(e['id']) or e.get('needs') or e['row'] + ': ' + str(e.get('thing') or '')
Q = '''Write new stories for the events below. Each event has a fixed need (who is in it) and a fixed outcome (what the game does), and one story for each cast. The old stories were taken out, most of them because of who is cruel to whom. Do not mend them. For each one, first think of a moment that these people would really have together, one worth seeing; then let the outcome come out of it. It can be a little story, or just a slice of life in which nothing much happens (they talk while they work, and that is all). Reach for that often, above all at 1★. The guide's rule 7 (cruelty) decides what may happen; most of these need no cruelty at all.

- The need and the outcome stay exactly. The trait, the job, the building or the thing the need names is why the moment is as it is, and the outcome follows from it plainly and for a good reason, never by a chain of accidents. Nothing else of the game's (no pay, no other gain) is added.
- Where a Cruel merc and another merc of ours are in it, the Cruel one is never cruel to the other. Their cruelty goes to somebody who deserves it, an enemy, a robber, a cheat, and the other merc is upset, scared, angry or worn out by what comes of it, as the outcome says.
- Where the need says "a merc or a thrall", the story must be true for both: never call {B} a merc or a thrall, and say nothing of chains, collars, cells, guards or orders to {B}.
- If a thrall works less, the reason is mostly harmless: busy with something else, laughing, helping somebody, a silly small mishap. If the thralls fear us more or obey, it comes from a sight, a rumour, a reputation, a misunderstanding, or somebody who earned the punishment.
- An event's stories are different moments, also different from the ones that stay, which are shown.
- 25 to 45 words, two to four plain sentences, read alone on a card. {A} and {B} in braces, he and she as the cast says. Buildings stay in braces as in the need. The text says the trait or the job in plain words, as the reason. The last sentence tells what came of it, in the simplest words. A new title of two to five words.
- Moods: at 1★ about half warm or quiet (kind, cosy, tender, calm, a memory, a fine sight) and a good part funny, wherever the outcome allows it; dark only where the need is.
- The designer called these two very good; that is the level, never told again: "Two of our guards carry cudgels to keep the thralls in line. They were bored on duty, so they fought a duel with them, like two knights. The thralls stopped to watch and cheer, and wanted another duel every day. They got less work done this week." and "A guard heated a branding iron in our {whipping yard}, just to burn our mark into her new wooden buckets. The thralls outside heard the hiss and saw the smoke, and nobody told them about the buckets. Now they are more afraid of us."
- "sprites": how the little figures on the card move, for {A} and {B} if they are in it, else for "all": %SPRITES%.
- "scene": one plain sentence for the painter: the one moment to show, who does what, where; without names, and "a thrall" only where the need has one.

One JSON line for every story marked WRITE, nothing else: {"id":"e0006-2","title":"...","text":"...","sprites":{"A":"talk"},"scene":"..."}

'''
Q = Q.replace('%SPRITES%', ', '.join(SPRITES))
def tell(es, note={}):
    out = ''
    for e in es:
        ids = [i for i in T if ev(i) == e]; b = T[ids[0]][0]; stay = [c for k, c in enumerate((LIVE.get(e) or {'cards': []})['cards'], 1) if f"{e}-{c.get('v') or k}" not in T]
        out += f"\nEVENT {e} | need: {needs(b)} | outcome: {b.get('effect') or b['row']} | {b['star']}★\n" + ''.join(f"  stays: {c['title']}: {c['text']}\n" for c in stay) + ''.join(f"  WRITE {i} | cast: {T[i][1].get('who')} | the old one, taken out: {T[i][1]['title']}: {T[i][1]['text']}{note.get(i, '')}\n" for i in ids if not note or i in note)
    return out
WHO = 'You write the events of a fantasy game about a company of mercenaries. They are read once on a small card, by players for whom English may be a second language.\n\n'
def batches(es, n=12):
    B = [[]]
    for e in es:
        if sum(ev(i) in B[-1] for i in T) + sum(ev(i) == e for i in T) > n and B[-1]: B.append([])
        B[-1].append(e)
    return [b for b in B if b]
pick = lambda x: {k: x.get(k) for k in ('id', 'title', 'text', 'sprites', 'scene')}
def save(R):  # a story that is in already is written over only by a mend; the ten of the pilot never
    with lock: G = {x['id']: x for x in rd(OUTF)}; G.update({i: x for i, x in R.items() if i not in PILOT or i not in G}); open(OUTF, 'w').writelines(json.dumps(G[i], ensure_ascii=False) + '\n' for i in sorted(G))
def fault(i, x):
    e, c = T[i]; t = x['title'] + ' ' + x['text']; a = set(re.findall(r'\{([AB])\}', needs(e))) or set(re.findall(r'\{([AB])\}', c['text'])); f = []
    if a - set(re.findall(r'\{([AB])\}', x['text'])): f.append('{A} or {B} is missing')
    if re.search(r'\{(?![AB]\})[^}]*$|\{\}', t): f.append('a broken brace')
    if not 20 <= len(x['text'].split()) <= 48: f.append(f"{len(x['text'].split())} words")
    if ev(i) in EITHER and re.search(r'\b(thralls?|collar|chains?|cell|merc \{B\})\b', t): f.append('it must be true for a merc and for a thrall: do not say thrall, collar, chain or cell')
    if re.search(r'\d', t): f.append('a figure: write the number as a word')
    if re.search(r'\b(child|children|kids?|boys?|girls?|baby|giants?)\b', t, re.I): f.append('somebody young, or a giant')
    if set((x.get('sprites') or {}).values()) - set(SPRITES) or not x.get('sprites') or set(re.findall(r'\{([AB])\}', x['text'])) - set(x['sprites']): f.append('the sprites are missing or not in the list')
    if re.search(r'\{(?!A\}|B\})', x['title']): f.append('a building in braces in the title: say it another way')
    if re.search(r'\b(favour|morale|terror|xp|lootbox)\b', t, re.I): f.append('a word of the game screen')
    return f
PILOT = 'e1874-2 e3780-1 e2377-1 e0710-1 e4528-3 e4513-1 e4761-3 e0063-3 e1321-1 e2069-2'.split()
def pilot():
    global T; T = {i: T[i] for i in PILOT}
    def one(b): return [x for x in lines(ask(WHO + guide.text(), Q + tell(b), 'medium')[0]) if x.get('id') in T]
    B = batches([ev(i) for i in PILOT], 5)
    with cf.ThreadPoolExecutor(3) as p: R = [x for xs in p.map(one, B) for x in xs]
    open('raw/cruel/pilot10.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in R)
    for x in R: e, c = T[x['id']]; print(f"\n{x['id']} {needs(e)} => {e.get('effect')}\n  OLD {c['title']}: {c['text']}\n  NEW {x['title']}: {x['text']}\n  [{x['scene']}] {fault(x['id'], x)}")
def write():
    done = {x['id'] for x in rd(OUTF)}; es = sorted({ev(i) for i in T if i not in done}); random.Random(5).shuffle(es); B = batches(es); print(len(T), 'stories,', len(done), 'done,', len(B), 'calls', flush=True)
    def one(b): R = {x['id']: pick(x) for x in lines(ask(WHO + guide.text(), Q + tell(b), 'medium')[0]) if x.get('id') in T and x.get('text') and x.get('scene') and x.get('title')}; save(R); print(len(R), flush=True)
    with cf.ThreadPoolExecutor(5) as p: list(p.map(one, B))
def read(only=None):
    G = {x['id']: x for x in rd(OUTF)}; L = [i for i in G if i in T and (not only or i in only)]; random.Random(3).shuffle(L); P = [L[k:k + 25] for k in range(0, len(L), 25)]
    def one(b):
        q = 'You read event cards of a fantasy game about a mercenary company (it also has thralls, who are slaves, and captives) for the first time. Mark each from 1 to 5: "clear" (understood at one read), "sense" (each step and the outcome follow from what is told), "good" (worth reading: these people come alive in it; a quiet moment in which little happens is as good as a story, a filler or a far-fetched chain of accidents is not). "fits": the man or woman of {A} and {B} is as the cast says, the trait, job or thing of the need is said in the text as the reason, and the outcome is what the text ends on (5 = all true). And "cruel": "none", "mild", or "harsh" (somebody helpless or a woman is really made to suffer, or it leaves a bad taste). "note": under 15 words on what is wrong, for a mark of 3 or less or for any cruelty; else "".\nOne JSON line for every story, nothing else: {"id":"e0006-2","clear":5,"sense":4,"good":4,"fits":5,"cruel":"none","note":""}\n\n' + '\n'.join(f"{i} | who: {needs(T[i][0])} | cast: {T[i][1].get('who')} | outcome: {T[i][0].get('effect') or T[i][0]['row']} | {G[i]['title']}: {G[i]['text']}" for i in b)
        return [x for x in lines(ask('You are a careful first-time reader.', q, 'medium', writes=False)[0]) if x.get('id') in b]
    with cf.ThreadPoolExecutor(5) as p: R = [x for xs in p.map(one, P) for x in xs]
    O = {x['id']: x for x in rd(RD)}; O.update({x['id']: x for x in R}); open(RD, 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in O.values()); V = [O[i] for i in G if i in O]
    print(len(R), 'read;', {k: round(sum(x[k] for x in V) / len(V), 2) for k in ('clear', 'sense', 'good', 'fits')}, collections.Counter(x['cruel'] for x in V), 'to mend', len(weak(G, O)), flush=True)
TWF = 'raw/cruel/gentle-twins.json'; TW = {}
def twins():  # the same story told already, in the whole list or among the new ones
    from warm_twins import vectors, JUDGE
    G = {x['id']: x for x in rd(OUTF) if x['id'] in T}; N = list(G); L = [(i, c['title'], c['text']) for i, (e, c) in CL.card.items() if i not in T] + [(i, G[i]['title'], G[i]['text']) for i in N]; V = vectors(L); inv = collections.defaultdict(list); base = len(L) - len(N); out = {}
    for j, v in enumerate(V): [inv[w].append((j, x)) for w, x in v.items()]
    for k, i in enumerate(N):
        s = collections.Counter()
        for w, x in V[base + k].items():
            for j, y in inv[w]: s[j] += x * y
        S = [L[j] for j, q in s.most_common(9) if q > .2 and j < base + k and L[j][0] != i][:4]
        if S: out[i] = S
    ids = list(out); B = [ids[k:k + 45] for k in range(0, len(ids), 45)]
    def one(b): return [(b[x['id']], x) for x in lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', JUDGE + '\n\n'.join(f"NEW {n}. {G[i]['title']}: {G[i]['text']}\n" + '\n'.join(f'   {a} {t}: {q}' for a, t, q in out[i]) for n, i in enumerate(b)), 'medium', writes=False)[0]) if isinstance(x.get('id'), int) and x['id'] < len(b)]
    with cf.ThreadPoolExecutor(5) as p: R = [x for xs in p.map(one, B) for x in xs]
    txt = {a: f'{t}: {q}' for a, t, q in L}; X = {i: {'what': x.get('what'), 'as': x.get('as'), 'old': txt.get(x.get('as'), '')} for i, x in R}; json.dump(X, open(TWF, 'w'), ensure_ascii=False, indent=0); print('told already', len(X), 'of', len(N), flush=True)
def weak(G, O):
    TW.clear(); TW.update(json.load(open(TWF)) if os.path.exists(TWF) else {})
    n = {}; C = collections.Counter(x['title'].lower() for x in G.values()); old_t = {c['title'].lower() for e in LIVE.values() for k, c in enumerate(e['cards'], 1) if f"{e['id']}-{c.get('v') or k}" not in T}
    for i, x in G.items():
        if i not in T or i in PILOT: continue  # the ten of the pilot are accepted
        f = fault(i, x); r = O.get(i)
        if r and min(r['clear'], r['sense'], r['good'], r.get('fits', 5)) <= 3: f.append(f"a reader: {r['note'] or 'weak'}")
        if r and (r['cruel'] == 'harsh' or r['cruel'] == 'mild' and not has(T[i][0], 'cruel')): f.append('still cruel: ' + r['note'])
        if i in TW: f.append(f"told already ({TW[i]['what']}): {TW[i]['old']} -> think of quite another moment")
        if C[x['title'].lower()] > 1 or x['title'].lower() in old_t: f.append('the title is used already')
        if f: n[i] = f"\n     your last try: {x['title']}: {x['text']}\n     WRONG WITH IT: {'; '.join(f)}"
        if i in LEVEL and x['title'] == 'Soup on His Boots': n[i] = f"\n     your last try: {x['title']}: {x['text']}\n     WRONG WITH IT: {LEVEL[i]}"
    return n
def mend():
    G = {x['id']: x for x in rd(OUTF)}; O = {x['id']: x for x in rd(RD)}; n = weak(G, O); B = batches(sorted({ev(i) for i in n}), 14); print('mending', len(n), flush=True)
    def one(b):
        k = {i: n[i] for i in n if ev(i) in b}; R = {x['id']: pick(x) for x in lines(ask(WHO + guide.text(), Q + '\nThis is the second try. Only the stories marked WRITE are written again; where only the title or a word is wrong, change only that.\n' + tell(b, k), 'medium')[0]) if x.get('id') in k and x.get('text') and x.get('scene') and x.get('title')}; save(R)
    with cf.ThreadPoolExecutor(5) as p: list(p.map(one, B))
    read(set(n))
def allof():  # write, read, then up to three rounds of twins and mends
    write(); write(); read()
    for _ in range(3): twins(); mend()
    twins(); G = {x['id']: x for x in rd(OUTF)}; O = {x['id']: x for x in rd(RD)}; n = weak(G, O); json.dump(n, open('raw/cruel/gentle-left.json', 'w'), ensure_ascii=False, indent=0); print('LEFT', len(n), 'missing', len([i for i in T if i not in G]), flush=True)
def more(n='2'):  # further rounds for what is still marked
    for _ in range(int(n)): mend(); twins()
    G = {x['id']: x for x in rd(OUTF)}; O = {x['id']: x for x in rd(RD)}; w = weak(G, O); json.dump(w, open('raw/cruel/gentle-left.json', 'w'), ensure_ascii=False, indent=0); print('LEFT', len(w), flush=True)
LEVEL = {'e0518-2': 'a woman is made to stand in the rain until midnight: too harsh. Hint at it, or let the thralls misunderstand something'}
def last():  # the pilot's ten back as accepted, everything read against them, one more mend
    P = {x['id']: x for x in rd('table/cruel/pilot10.jsonl')}; G = {x['id']: x for x in rd(OUTF)}; G.update(P); open(OUTF, 'w').writelines(json.dumps(G[i], ensure_ascii=False) + '\n' for i in sorted(G)); print('pilot back', len(P))
    read(set(P)); more(1)
def pick_on(*a):  # one more idea for these only: ID or ID=why
    why = dict(x.partition('=')[::2] for x in a); ids = list(why)
    G = {x['id']: x for x in rd(OUTF)}; O = {x['id']: x for x in rd(RD)}; W = weak(G, O); globals()['weak'] = lambda *a: {i: W[i] if not why[i] else f"\n     your last try: {G[i]['title']}: {G[i]['text']}\n     WRONG WITH IT: {why[i]} -> think of quite another moment" for i in ids}; mend(); globals()['weak'] = WEAK; twins(); X = json.load(open(TWF)); G = {x['id']: x for x in rd(OUTF)}; O = {x['id']: x for x in rd(RD)}
    for i in ids: r = O.get(i, {}); print('#', i, G[i]['title'], ':', G[i]['text'], fault(i, G[i]), [r.get(k) for k in ('clear', 'sense', 'good', 'fits', 'cruel', 'note')], 'LIKE ' + X[i]['old'] if i in X else '', flush=True)
WEAK = weak
def fresh():  # six new 1★ events -> table/cruel/fresh.jsonl
    q = '''Write six new 1★ events, each with four stories (variant 1: only men; 2: only women; 3: {A} a man, {B} a woman; 4: {A} a woman, {B} a man). They take the place of events in which a Cruel merc hurt another merc of ours.

- Start from the moment: two mercs of ours whose natures make something small happen between them, one worth seeing. Mostly quiet or warm slices of life (they talk while they work and that is all), one or two funny ones. Nobody is cruel to a merc of ours.
- Event 1 is about one merc alone, {A}, who is a cruel merc, and it is a bad event: an ordinary day in which a cruel nature costs something small, with the cruelty only hinted at, or aimed at an enemy or a cheat; no {B}. Events 2 to 6 are about two mercs with one trait each, no trait used twice, none of them cruel.
- Then the outcome that comes out of it by itself, small. One of: Morale up for both | {A}'s Morale up | {B}'s Morale up | {A} and {B} become friends | {A} works more this week | {A} works less this week | {B} works less this week | {A} gains XP | {B} gains XP | Morale down (event 1 only: everybody's) . Three or four different ones over the six events; four of events 2 to 6 are good.
- The traits: kind, lazy, proud, gregarious, craven, greedy, reckless, wrathful, stubborn, diligent, deceitful, brave, honest, patient, quiet, cynical, zealous, humble, fickle, calm, temperate, depressive.
- The four stories of an event are four different moments with the same need and the same outcome. 25 to 45 words each, plain sentences, the trait said in plain words as the reason (a synonym is fine), the outcome last in the simplest words. "sprites" and "scene" as above.

One JSON line for each event: {"n":1,"needs":"{A} is a cruel merc","side":"bad","effect":"...","general":"the event in one sentence","cards":[{"v":1,"title":"...","text":"...","sprites":{"A":"talk"},"scene":"..."}, ...]}'''
    rules = Q[Q.index('- Moods:'):Q.index('One JSON line')]
    R = [x for x in lines(ask(WHO + guide.text(), q + '\n\nAlso:\n' + rules, 'high')[0]) if len(x.get('cards', [])) == 4]; assert len(R) == 6, len(R)
    open('table/cruel/fresh.jsonl', 'w').writelines(json.dumps({'id': i, **x}, ensure_ascii=False) + '\n' for i, x in zip(['e3552', 'e0917', 'e4329', 'e4397', 'e4484', 'e5259'], R)); print('fresh', len(R), flush=True)
def neutral():  # the good stories of the six "a merc or a thrall" events, made true for both -> table/cruel/neutral.jsonl
    q = '''These little event stories stay, but their people change: where they said "a thrall", it can now be a merc or a thrall. Change only the words that need it, so that every sentence is true for both: no "thrall", nobody brought up, ordered or guarded. Trait and past stay said. All else word for word; still 20 to 45 words, simple and smooth to read. Where a story cannot be true for a merc, change its middle a little; the outcome stays.
One JSON line for each: {"id":"e0001-1","title":"...","text":"..."}

''' + '\n'.join(f"{i} | need now: {ANY.get(ev(i)) or needs(CL.ALL[i][0])} | outcome: {CL.ALL[i][0].get('effect')} | cast: {CL.ALL[i][1]['who']} | {CL.ALL[i][1]['title']}: {CL.ALL[i][1]['text']}" for i in J['anybody'])
    R = [x for x in lines(ask(WHO + guide.text(), q, 'medium')[0]) if x.get('id') in J['anybody']]; assert len(R) == len(J['anybody'])
    open('table/cruel/neutral.jsonl', 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in R); print('neutral', len(R), flush=True)
def show(n='12'):
    G = [x for x in rd(OUTF) if x['id'] in T]; print(len(G), 'of', len(T))
    for x in random.Random(8).sample(G, min(int(n), len(G))): e, c = T[x['id']]; print(f"\n{x['id']} {needs(e)} => {e.get('effect')}\n  {x['title']}: {x['text']}\n  [{x['scene']}]")
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
