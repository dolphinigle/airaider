"""Small news for the important memories that had none (D-1103 points 3432, 3433, 3436): 22 events, four variants each (the first injury's five, one for each kind of injury, are written by first_injury.py).
RUN=1 EVD=table/run/ python3 memories.py write | read | choose ; python3 memories.py join (code checks) ; put_in() is called by finalize.py once table/memories/accepted.txt exists -> n0865 on"""
import collections, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
O = 'table/memories/'; rd = lambda f: [json.loads(l) for l in open(f)]
W = {'1': 'men only: everybody in it is a man', '2': 'women only: everybody in it is a woman', '3': 'men × women: the lead is a man, and a woman has a part', '4': 'women × men: the lead is a woman, and a man has a part'}; WHO = ['men', 'women', 'men and women', 'men and women']
ROWS = [  # key, row, category, star, events, what is true, who
 ('injury', 'The first injury', 'One unit', 2, 5, '', 'A'),  # first_injury.py
 ('lost', 'A hard or nightmare quest is lost', 'Quests and raids', 3, 3, 'The squad has lost a hard or a nightmare quest, not the first one it ever lost. Everybody came home alive. The story says that it was a very hard quest and that they lost it. "The squad" or "one of the squad"; nobody has a name.', ''),
 ('nightmare', 'Another nightmare quest is won', 'Quests and raids', 4, 6, 'The squad has won a nightmare quest again; hardly any other company ever wins one. The story says so in words ("another nightmare quest"). It is never the first. What comes of it: how people, clients, rivals, the fort or the squad themselves take it. Name no enemy, no place and no treasure. "The squad" or "one of the squad"; nobody has a name.', ''),
 ('captive', 'A rare captive is taken (4★ or 5★)', 'People come and go', 4, 4, 'The squad has brought home a captive, {A}, one of the most gifted people alive (at what, the game does not say: never a fighter, a mage or a cook; say famous, gifted, one of the best there is). {A} is now in our cells: not a thrall, and not one of us. {A} is the lead.', 'A'),
 ('skill', "A merc's skill reaches 4★", 'One unit', 3, 4, '{A}, a merc of ours, has become really good at what {A} does; few people anywhere are better. The game does not say at what: never name the skill or a craft, tool or weapon that belongs to one. What others notice, or do because of it. {A} is the lead.', 'A')]
KEYS = [(k, n) for k, *r in ROWS for n in range(1, r[3] + 1)]; ROW = {r[0]: r for r in ROWS}; NEW = ROWS[1:]; PARTS = ['arm', 'leg', 'head', 'face', 'chest']
def near(): return '\n'.join(f"{c['title']}: {c['text']}" for e in rd('table/final/one.jsonl') if e['row'] in ('The first win at each difficulty', 'The first lost quest', 'Somebody comes home hurt', 'A wound has healed', 'Somebody rare joins (4★ or 5★)', 'A captive agrees to join us as a merc', 'A captive becomes a thrall, by disposition', 'The squad brings home something rare (4★ and 5★ only)', 'How an escape ended') for c in e['cards'])
SHAPE = '''Small news: a little story in the newspaper of a fantasy mercenary company in its fort, 20 to 40 words, two or three short sentences, plain, with a title of two to five words that does not give the end away. It gives nothing and costs nothing. It says in words what happened, so that a player who reads only this knows it. Then one small human moment that comes from it, and it ends on a plain fact. No quoted speech, no numbers in figures, no child, no animal of ours hurt, no season or land named, no name but {A}. When a story has {A}, use {A} once at the first mention, then he or she.
The four variants of an event: ''' + '; '.join(f'{k} {v}' for k, v in W.items()) + '. They are four different little stories about the same fact, never one story with the people swapped.'
def write():
    from llm import ask, lines; import guide; N = near()
    def one(r):
        k, row, cat, star, n, true, who = r; q = f'These stand already; tell none of them again:\n{N}\n\nThe event: {row}. {true}\nWrite {n * 2 if n > 1 else 3} events of it, four variants each. No two stories, in any event, share a plot or a joke.\nOne JSON line a story, nothing else:\n{{"event":1,"v":1,"title":"...","text":"...","pose":"idle|talk|angry|surprised|celebrate|sad|walk|work|rest|leisure|attack"}}'
        o, t = ask(guide.text() + '\n\n---\n' + SHAPE, q, 'medium'); L = [dict(x, key=k) for x in lines(o)]; print(k, len(L), t, 'tokens', flush=True); return L
    with ThreadPoolExecutor(5) as ex: L = [x for r in ex.map(one, NEW) for x in r]
    os.makedirs(O, exist_ok=True); open(O + 'raw.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in L))
sid = lambda x: f"{x['key']}{x['event']}-{x['v']}"
def say(L): return '\n'.join(f"{sid(x)} {x['title']}: {x['text']}" for x in L)
def read():
    from llm import ask, lines; L = rd(O + 'raw.jsonl'); S = 'You read little stories for a fantasy game. Answer only with JSON lines, one for each fault, nothing for a story that is fine.'
    facts = '\n'.join(f'{r[0]}: {r[1]}. {r[5]}' for r in NEW)
    Q = ['A stranger reads each once. Report a story when something is unclear, contradicts itself or the fact it tells, is not what people would do, has a joke that needs explaining, or when its end does not follow. {"id":"..","fault":"..","serious":1-5}\nThe facts:\n' + facts + '\n\n' + say([x for x in L if x['key'] in ks]) for ks in (('lost', 'skill'), ('nightmare', 'captive'))]
    Q.append('The first list stands already, the second is new. Report every new story that tells the same little plot or joke as another one, old or new. {"id":"new one that should go","fault":"same as ..","serious":1-5}\nSTANDING:\n' + near() + '\n\nNEW:\n' + say(L))
    with ThreadPoolExecutor(3) as ex: R = [x for r in ex.map(lambda q: lines(ask(S, q, 'medium', writes=False)[0]), Q) for x in r]
    open(O + 'read.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in R)); print(len(R), 'marks')
def choose():
    from llm import ask, lines; import guide; L = rd(O + 'raw.jsonl'); F = collections.defaultdict(list); [F[x['id']].append(f"{x['fault']} ({x['serious']})") for x in rd(O + 'read.jsonl')]
    def one(r):
        k, n = r[0], r[4]; q = f'The event: {r[1]}. {r[5]}\nReaders marked some of these candidates. Put together the best {n} event(s) of four variants each. You may take a variant from another candidate event if its people fit (variant 1 men only, 2 women only, 3 a man leads and a woman has a part, 4 a woman leads and a man has a part). Mend what the readers marked, or leave the story out. No two may share a plot.\n\n' + '\n'.join(f"{sid(x)} [{x['pose']}] {x['title']}: {x['text']}" + (f"\n    READERS: {'; '.join(F[sid(x)])}" if sid(x) in F else '') for x in L if x['key'] == k) + '\n\nOne JSON line a story, nothing else:\n{"event":1,"v":1,"from":"' + k + '1-1","title":"...","text":"...","pose":"..."}'
        return [dict(x, key=k) for x in lines(ask(guide.text() + '\n\n---\n' + SHAPE, q, 'medium')[0])]
    with ThreadPoolExecutor(5) as ex: P = [x for r in ex.map(one, NEW) for x in r]
    open(O + 'pick.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in P)); print(len(P), 'chosen')
def events():
    P = {(x['key'], x['event'], str(x['v'])): x for x in rd(O + 'pick.jsonl') if x['key'] != 'injury'}; P.update({('injury', PARTS.index(x['part']) + 1, str(x['v'])): x for x in rd(O + 'injury/pick.jsonl')}); M = json.load(open(O + 'mends.json')) if os.path.exists(O + 'mends.json') else {}; out = []
    for i, (k, n) in enumerate(KEYS):
        r = ROW[k]; C = []
        for v in '1234': x = {**P[k, n, v], **M.get(f'{k}{n}-{v}', {})}; C.append(dict(v=int(v), who=WHO[int(v) - 1], title=x['title'], text=x['text'], sprites={'A' if r[6] else 'all': x['pose']}))
        out.append(dict(id=f'n{865 + i:04d}', kind='small', cat=r[2], row=r[1], thing=PARTS[n - 1] if k == 'injury' else '', star=r[3], does=[], cards=C))
    return out
def join():
    from pilot_all import SPRITES; E = events(); old = {c['title'].lower() for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl') if not 'n0865' <= e['id'] <= 'n0886' for c in e['cards']}; seen = collections.Counter(c['title'].lower() for e in E for c in e['cards'])
    for (k, n), e in zip(KEYS, E):
        print(f"\n{e['id']} {k}{n} {e['row']} {e['thing']} {e['star']}★")
        for c in e['cards']:
            t = c['text']; b = []; w = len(t.split())
            if not 18 <= w <= 41: b.append(f'{w} words')
            if c['title'].lower() in old or seen[c['title'].lower()] > 1: b.append('title twice')
            if ROW[k][6] and '{A}' not in t or not ROW[k][6] and '{' in t: b.append('{A}')
            f, m = re.search(r'\b(she|her|hers|woman|women|lady)\b', t, re.I), re.search(r'\b(he|him|his|man|men)\b', t, re.I)
            if c['v'] == 1 and f or c['v'] == 2 and m or c['v'] > 2 and not (f and m): b.append('sexes')
            if x := re.search(r'\d|\b(child|children|boy|girl|giants?|winter|summer|spring|autumn|snow\w*|blood\w*)\b|["“]', t, re.I): b.append(x[0])
            if k == 'injury' and e['thing'] not in t: b.append('part')
            if set(c['sprites'].values()) - set(SPRITES): b.append('pose')
            print(f"  {c['v']} {c['title']}: {t} {list(c['sprites'].values())} {'!! ' + str(b) if b else ''}")
def put_in():
    if not os.path.exists(O + 'accepted.txt'): return
    p = 'table/final/one.jsonl'; L = rd(p); assert max(e['id'] for e in L if 't' not in e['id']) == 'n0864', 'ids have moved'; E = events()
    open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L + E)); print('memories:', len(E), 'lines of minor news')
if __name__ == '__main__': dict(write=write, read=read, choose=choose, join=join)[sys.argv[1]]()
