"""Which thrall stories can be seen as cruelty (the designer, 2026-12-31: a toggle in the settings leaves them out). Sonnet reads (the designer: "sonnet for tagging").
RUN=1 python3 cruel.py read 1|2 [N batches]   two reads, the batches mixed differently -> raw/cruel/read1.jsonl, read2.jsonl (goes on after a stop)
RUN=1 python3 cruel.py third                  where the two differ about the tag -> raw/cruel/read3.jsonl
RUN=1 python3 cruel.py pictures               the clean stories whose drawn scene has a hard word (whip, kneel, terrified ..) -> raw/cruel/read4.jsonl
RUN=1 python3 cruel.py join                   -> table/cruel/tags.json {story: {g, why, kind}}
put_in() called by finalize.py: every tagged story gets "cruel": 1 (mild) or 2 (plain), its event "cruel": "some" or "all" of its stories. The switch off = a story with the tag is never shown."""
import collections, concurrent.futures as cf, json, os, random, re, sys, threading
from llm import ask, lines
K = re.compile(r'\b(thralls?|captives?|slaves?|slavery|slavers?|prisoners?|cells?|cage[sd]?|whip\w*|chain(s|ed)|collars?|pillory|shackle\w*|dungeon|pit|trafficker|jailer)\b', re.I); O = 'raw/cruel/'
def stories():
    S = {}
    for f in ('four', 'one'):
        for e in map(json.loads, open(f'table/final/{f}.jsonl')):
            T = ' '.join(str(e.get(k) or '') for k in ('row', 'thing', 'needs', 'effect', 'when')) + ' '.join(c['title'] + ' ' + c['text'] for c in e['cards'])
            if K.search(T):
                for k, c in enumerate(e['cards'], 1): S[f"{e['id']}-{c.get('v') or k}"] = (e, c)
    return S
SYS = '''You tag short stories for a content setting in a fantasy game about a company of mercenaries. The company also owns thralls (slaves) and holds captives. In the settings a player can switch off "Cruelty to thralls"; the stories you tag then never come up. The player who switches it off accepts that the company has thralls, but does not want to see them treated cruelly.

Give each story a grade:
Cruelty needs somebody who does it: a merc, a guard, the captain, "we", a trader, a former owner, another thrall. That person hurts, humiliates, frightens or neglects a thrall or captive on purpose, or knowingly lets them suffer.

0 = no cruelty to a thrall or captive. Ordinary life and work, friendship, a kindness, a friendly joke, a quarrel or a fair fight. Also 0:
- an accident, bad luck, an illness or a mishap that nobody caused on purpose, even when a thrall is hurt or frightened by it
- the plain fact that somebody is a thrall, wears a collar or a chain, is guarded, locked up, trained, bought or sold, when nobody is shown to suffer from it
- thralls who are only said to fear us, to work harder or to obey sooner, when what caused it is not cruel
- a frightening or bad-tempered thrall, a thrall who fights in the arena and is cheered, a thrall who does wrong
- cruelty that only touches free people, animals or enemies in battle.
1 = mild, but a sensitive player could see it as cruelty: a thrall or captive is humiliated, mocked or stared at against their will, threatened, scared on purpose, punished lightly, worked too hard or left without food, warmth or rest by somebody's order or neglect, parted from family, made to kneel or beg, controlled by a spell so that they come to harm or lose themselves, or their suffering is played as funny or useful to us. It counts when told in passing, when it happened in the past, and when the thrall smiles about it.
2 = plain cruelty: whipping, beating, branding, wounds given on purpose, torture, starving, terror, breaking somebody's mind or will, deliberate torment.
Judge what is done to the thrall or captive, not the mood of the story and not whether the end is good for us. A kindness that answers a cruelty shown in the story still leaves that cruelty in it.

Answer with one JSON line for EVERY story, in the order given, nothing else: {"id":"e0006-2","g":1,"why":"mocked"}. "why" is one to four plain words for grades 1 and 2, and "" for grade 0.'''
HARD = re.compile(r'\b(whip\w*|lash\w*|beat(s|en|ing)?|blood\w*|bruis\w*|gag\w*|stocks|pillory|yoke\w*|muzzle\w*|cower\w*|terrified|kneel\w*|hung up|in tears|crying|branding)\b', re.I)
def scene(i):
    for d in ('raw/cat/prompts/', 'raw/fam/prompts/', '/mnt/work/airaider-events/prompts/', 'raw/pair/prompts/'):
        if os.path.exists(d + i + '.txt'): t = open(d + i + '.txt').read(); return re.sub(r'\s+', ' ', t[t.index('The event:'):].split('Style:')[0]).split('Attractive people in')[0]
    return ''
def run(jobs, out, n=None, text=None):
    text = text or (lambda i: f"what it does: {S[i][0].get('effect') or S[i][0]['row']} | {S[i][1]['title']}: {S[i][1]['text']}")
    done = {json.loads(l)['id'] for l in open(out)} if os.path.exists(out) else set(); L = [i for i in jobs if i not in done]; S = stories(); B = [L[i:i + 130] for i in range(0, len(L), 130)][:n]; lock = threading.Lock(); print(len(L), 'stories', len(B), 'batches', flush=True)
    def one(b):
        t, _ = ask(SYS, '\n'.join(f'{i} | {text(i)}' for i in b), 'low', model='sonnet', writes=False)
        R = {x['id']: x for x in lines(t) if x.get('id') in b and x.get('g') in (0, 1, 2)}
        with lock: open(out, 'a').writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in R.values()); print(len(R), 'of', len(b), flush=True)
    with cf.ThreadPoolExecutor(10) as p: list(p.map(one, B))
rd = lambda n: {x['id']: x for x in map(json.loads, open(f'{O}read{n}.jsonl'))}
KINDS = ['pain', 'hunger, cold or no rest', 'overwork', 'fear', 'humiliation', 'punishment', 'mind control', 'parted or sold', 'neglect']
def tags():
    a, b, c, S, T = rd(1), rd(2), rd(3), stories(), {}
    for i in S:
        g, w = (max(a[i]['g'], b[i]['g']), a[i]['why'] or b[i]['why']) if (a[i]['g'] > 0) == (b[i]['g'] > 0) else (c[i]['g'], c[i]['why'])
        if g: T[i] = {'g': g, 'why': w}
    return T
def put_in():  # called by finalize.py just before weights.py: the tags, and the stories the designer took out (table/cruel/out.json, D-1103) go to removed.jsonl
    T = json.load(open('table/cruel/tags.json')); X = json.load(open('table/cruel/out.json')); OUT = set(X['out']) - set(X['keep']); EV = set(X.get('events', [])); n = collections.Counter(); gone = []
    for f in ('four', 'one'):
        p = f'table/final/{f}.jsonl'; L = [json.loads(l) for l in open(p)]; N = []
        for e in L:
            e.pop('cruel', None); sid = [f"{e['id']}-{c.get('v') or j}" for j, c in enumerate(e['cards'], 1)]
            if e['id'] in EV: OUT |= set(sid)  # the whole event goes, the good stories too (point 4063)
            if OUT & set(sid):
                for i, c in zip(sid, e['cards']): c.setdefault('v', int(i.rsplit('-', 1)[1]))  # the number is the picture's name, so it stays when a story before it goes
                a = [c for i, c in zip(sid, e['cards']) if i in OUT]; gone.append({**e, 'cards': a}); e['cards'] = [c for i, c in zip(sid, e['cards']) if i not in OUT]; sid = [i for i in sid if i not in OUT]; n['stories out'] += len(a)
                if not e['cards']: n['events out'] += 1; continue
            k = 0
            for i, c in zip(sid, e['cards']):
                c.pop('cruel', None); x = T.get(i)
                if x: c['cruel'] = x['g']; k += 1
            if k: e['cruel'] = 'all' if k == len(e['cards']) else 'some'; n[e['cruel']] += 1; n['tagged stories'] += k
            N.append(e)
        open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in N)
    open('table/cruel/removed.jsonl', 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in gone)
    print('cruelty:', dict(n))
if __name__ == '__main__':
    m = sys.argv[1]; S = stories()
    if m == 'read': L = list(S); random.Random(int(sys.argv[2])).shuffle(L); run(L, f'{O}read{sys.argv[2]}.jsonl', int(sys.argv[3]) if len(sys.argv) > 3 else None)
    if m == 'third': a, b = rd(1), rd(2); run([i for i in S if (a[i]['g'] > 0) != (b[i]['g'] > 0)], O + 'read3.jsonl')
    if m == 'pictures':
        T = tags(); L = [i for i in S if i not in T and HARD.search(scene(i))]; print(len(L), 'scenes'); run(L, O + 'read4.jsonl', text=lambda i: 'the story and the picture drawn for it (tag what the picture shows, too) | ' + scene(i))
    if m == 'join':
        T = tags(); P = rd(4) if os.path.exists(O + 'read4.jsonl') else {}
        for i, x in P.items():
            if x['g'] and i not in T: T[i] = {'g': x['g'], 'why': x['why'], 'pic': 1}
        W = sorted({x['why'].lower() for x in T.values()}); KIND = {}
        def kinds(b):
            t, _ = ask('You sort short notes. Answer only with JSON lines.', 'Each note says what cruelty a thrall or captive meets in a story. Give each the ONE kind that fits best: ' + '; '.join(KINDS) + '.\nOne line for each note: {"n":3,"k":"fear"}\n\n' + '\n'.join(f'{k} {w}' for k, w in enumerate(b)), 'low', model='sonnet', writes=False)
            for x in lines(t):
                if x.get('k') in KINDS and int(x['n']) < len(b): KIND[b[int(x['n'])]] = x['k']
        with cf.ThreadPoolExecutor(6) as p: list(p.map(kinds, [W[k:k + 200] for k in range(0, len(W), 200)]))
        for x in T.values(): x['kind'] = KIND.get(x['why'].lower(), 'other')
        json.dump(T, open('table/cruel/tags.json', 'w'), ensure_ascii=False, indent=0); print(len(T), 'of', len(S), collections.Counter(x['g'] for x in T.values()), collections.Counter(x['kind'] for x in T.values()))
