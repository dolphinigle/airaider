"""New stories for the cruel ones (D-1103 points 4048 to 4053): what the designer took out (`out.json`; an event that went whole comes back only as part of a set: BACK), and every story where a merc who is not Cruel makes a thrall or captive suffer (`merc.json`). The pilot of 12 was accepted 2026-12-31 ("yes they are good"). No old picture is used again.
RUN=1 python3 gentle.py write | read | mend   -> table/cruel/gentle.jsonl {id, title, text, scene, either}, raw/cruel/gentle-read.jsonl ; python3 gentle.py show [N]. Opus writes and reads."""
import collections, concurrent.futures as cf, json, os, random, re, sys, threading
import guide
from llm import ask, lines
BACK = {'e1537', 'e4513', 'e4761'}; OUTF, RD = 'table/cruel/gentle.jsonl', 'raw/cruel/gentle-read.jsonl'; ev = lambda i: i.rsplit('-', 1)[0]; lock = threading.Lock()
rd = lambda f: [json.loads(l) for l in open(f)] if os.path.exists(f) else []
LIVE = {e['id']: e for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl')}; GONE = {e['id']: e for e in rd('table/cruel/removed.jsonl')}; X = json.load(open('table/cruel/out.json')); M = json.load(open('table/cruel/merc.json'))
EITHER = {i for i in json.load(open('table/cruel/either.json')) if i in LIVE}
def old():  # story -> (event, card), the ones to write
    T = {}
    for e in GONE.values():
        if e['id'] in LIVE or e['id'] in BACK:
            for c in e['cards']: T[f"{e['id']}-{c['v']}"] = (e, c)
    for i in M:
        if M[i]['both'] and i not in X['keep'] and i not in X['out'] and ev(i) in LIVE:
            e = LIVE[ev(i)]; T[i] = (e, next(c for k, c in enumerate(e['cards'], 1) if (c.get('v') or k) == int(i.rsplit('-', 1)[1])))
    return T
T = old(); has = lambda e, k: any(w.get('is') == k for w in e.get('when') or []); needs = lambda e: (re.sub(r'\{B\} is a thrall', '{B} is a merc or a thrall', e['needs']) if e['id'] in EITHER and '{B} is a thrall' in e['needs'] else re.sub(r'\{B\} is an? (\w+) thrall', r'{B} is \1, a merc or a thrall', e['needs']) if e['id'] in EITHER else e.get('needs') or e['row'] + ': ' + str(e['thing']))
RULE = '''The rules on cruelty, the designer's own:
- Cruelty is mild in these events, and against a woman thrall always. The test: no player goes "eww".
- Nobody helpless (weak, sick, frail, frightened, docile, begging) is made to suffer by our people.
- Only a merc whose need says "cruel" is cruel. A greedy, cynical, lazy, hot-tempered, proud, deceitful, fickle or pious merc is not, and neither is one whose job or old job is punisher, torturer, trafficker, trainer, handler, jailer or officer; nor are our guards and our captain.
- Where the merc IS a cruel one, hint at it and never show it: who the merc is, the small reason, what came of it. The victim is somebody strong, stubborn or cheeky, best a man. The designer's example: "The thrall {B} polished {A}'s saddle and missed one small spot. She is cruel, and glad of any reason to use her whip. The healer has to treat his back all week, and our medicine is running down fast."
'''
Q = '''Write new stories for the events below. Each event has a fixed need (who is in it) and a fixed outcome (what the game does), and one to four stories, one for each cast. The old stories were taken out because they were cruel. Do not mend them: think of a new incident for each.

''' + RULE + '''
How to write them:
- The need and the outcome stay exactly. The trait, the job or the building the need names makes the story happen, and the outcome follows from the incident plainly and for a good reason. Nothing else of the game's (no pay, no other gain) is added.
- What to reach for: something funny, clever, stubborn, warm or simply human. The lazy one is caught out, the greedy one makes a bad bargain, the hothead shouts at a door, the punisher has an odd day at work. If the thralls' fear or obedience goes up, it comes from a rumour, a misunderstanding, an impressive sight, a reputation. If a thrall works less, the reason is harmless: busy with something else, laughing, asleep in the sun, helping somebody, a silly small mishap of their own. If medicine or food runs down, something ordinary used it up.
- Where the need says "a merc or a thrall", the story must be true for both: never call {B} a merc or a thrall, say nothing of chains, collars, cells, guards or orders to {B}.
- An event's stories are different incidents, also different from the ones that stay, which are shown.
- 25 to 45 words, two to four plain sentences, read alone on a card. {A} and {B} in braces, he and she as the cast says. Buildings stay in braces as in the need. The last sentence tells what came of it. A new title of two to five words.
- "scene": one plain sentence for the painter: the one moment to show, who does what, where; without names, and "a thrall" only where the need has one.

One JSON line for every story, nothing else: {"id":"e0006-2","title":"...","text":"...","scene":"..."}

'''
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
def save(R):
    with lock: G = {x['id']: x for x in rd(OUTF)}; G.update(R); open(OUTF, 'w').writelines(json.dumps(G[i], ensure_ascii=False) + '\n' for i in sorted(G))
def fault(i, x):
    e, c = T[i]; t = x['title'] + ' ' + x['text']; a = set(re.findall(r'\{([AB])\}', needs(e))) or set(re.findall(r'\{([AB])\}', c['text'])); f = []
    if a - set(re.findall(r'\{([AB])\}', x['text'])): f.append('{A} or {B} is missing')
    if re.search(r'\{(?![AB]\})[^}]*$|\{\}', t): f.append('a broken brace')
    if not 20 <= len(x['text'].split()) <= 48: f.append(f"{len(x['text'].split())} words")
    if ev(i) in EITHER and re.search(r'\b(thralls?|collar|chains?|cell|merc \{B\})\b', t): f.append('it must be true for a merc and for a thrall: do not say thrall, collar, chain or cell')
    if re.search(r'\b(favour|morale|terror|xp|lootbox)\b', t, re.I): f.append('a word of the game screen')
    return f
def write():
    done = {x['id'] for x in rd(OUTF)}; es = sorted({ev(i) for i in T if i not in done}); random.Random(5).shuffle(es); B = batches(es); print(len(T), 'stories,', len(done), 'done,', len(B), 'calls', flush=True)
    def one(b): R = {x['id']: {k: x[k] for k in ('id', 'title', 'text', 'scene')} for x in lines(ask(WHO + guide.text(), Q + tell(b), 'medium')[0]) if x.get('id') in T and x.get('text') and x.get('scene') and x.get('title')}; save(R); print(len(R), flush=True)
    with cf.ThreadPoolExecutor(6) as p: list(p.map(one, B))
def read(only=None):
    G = {x['id']: x for x in rd(OUTF)}; L = [i for i in G if i in T and (not only or i in only)]; random.Random(3).shuffle(L); P = [L[k:k + 40] for k in range(0, len(L), 40)]
    def one(b):
        q = 'You read event cards of a fantasy game about a mercenary company (it also has thralls, who are slaves, and captives) for the first time. Mark each from 1 to 5: "clear" (understood at one read), "sense" (each step and the outcome follow from what is told), "good" (a real little story worth reading, not a filler). And "cruel": "none", "mild", or "harsh" (somebody helpless or a woman is really made to suffer, or it leaves a bad taste). "note": under 15 words on what is wrong, for a mark of 3 or less or for any cruelty; else "".\nOne JSON line for every story, nothing else: {"id":"e0006-2","clear":5,"sense":4,"good":4,"cruel":"none","note":""}\n\n' + '\n'.join(f"{i} | who: {needs(T[i][0])} | outcome: {T[i][0].get('effect') or T[i][0]['row']} | {G[i]['title']}: {G[i]['text']}" for i in b)
        return [x for x in lines(ask('You are a careful first-time reader.', q, 'low', writes=False)[0]) if x.get('id') in b]
    with cf.ThreadPoolExecutor(6) as p: R = [x for xs in p.map(one, P) for x in xs]
    O = {x['id']: x for x in rd(RD)}; O.update({x['id']: x for x in R}); open(RD, 'w').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in O.values()); V = [O[i] for i in G if i in O]
    print(len(R), 'read;', {k: round(sum(x[k] for x in V) / len(V), 2) for k in ('clear', 'sense', 'good')}, collections.Counter(x['cruel'] for x in V), 'to mend', len(weak(G, O)), flush=True)
def weak(G, O):
    n = {}; C = collections.Counter(x['title'].lower() for x in G.values()); old_t = {c['title'].lower() for e in LIVE.values() for k, c in enumerate(e['cards'], 1) if f"{e['id']}-{c.get('v') or k}" not in T}
    for i, x in G.items():
        if i not in T: continue
        f = fault(i, x); r = O.get(i)
        if r and min(r['clear'], r['sense'], r['good']) <= 3: f.append(f"a reader: {r['note'] or 'weak'}")
        if r and (r['cruel'] == 'harsh' or r['cruel'] == 'mild' and not has(T[i][0], 'cruel')): f.append('still cruel: ' + r['note'])
        if C[x['title'].lower()] > 1 or x['title'].lower() in old_t: f.append('the title is used already')
        if f: n[i] = f"\n     your last try: {x['title']}: {x['text']}\n     WRONG WITH IT: {'; '.join(f)}"
    return n
def mend():
    G = {x['id']: x for x in rd(OUTF)}; O = {x['id']: x for x in rd(RD)}; n = weak(G, O); B = batches(sorted({ev(i) for i in n}), 14); print('mending', len(n), flush=True)
    def one(b):
        k = {i: n[i] for i in n if ev(i) in b}; R = {x['id']: {q: x[q] for q in ('id', 'title', 'text', 'scene')} for x in lines(ask(WHO + guide.text(), Q + '\nThis is the second try. Only the stories marked WRITE are written again; where only the title or a word is wrong, change only that.\n' + tell(b, k), 'medium')[0]) if x.get('id') in k and x.get('text') and x.get('scene') and x.get('title')}; save(R)
    with cf.ThreadPoolExecutor(6) as p: list(p.map(one, B))
    read(set(n))
def show(n='12'):
    G = [x for x in rd(OUTF) if x['id'] in T]; print(len(G), 'of', len(T))
    for x in random.Random(8).sample(G, min(int(n), len(G))): e, c = T[x['id']]; print(f"\n{x['id']} {needs(e)} => {e.get('effect')}\n  {x['title']}: {x['text']}\n  [{x['scene']}]")
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
