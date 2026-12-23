"""The clean-up after the full writing (D-1103 point 2062), over table/run/ in place (git keeps what was there). python3 finish.py STEP [dry]
 triggers  events whose stories are about {A} while the trigger does not say what kind of merc {A} is: a fitting trait or past, and the few words the stories need for it
 general   general lines that say he or she of a unit whose sex differs by variant
 copies    stories still marked "the same story as ...": a strict judge keeps only the real copies (a loose likeness is no fault), those get a new incident, read again by a fresh reader
 titles    a title used twice: the later card gets a new one
Every changed card or event carries "mended": the step."""
import collections, glob, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import plan, full_check as F, pilot100 as P, four_check as K
from full import SPRITES, VARY, TRIG, before
from four import sexes
from llm import ask, lines
D = 'table/run/'; rd = lambda f: [json.loads(l) for l in open(f)]; J = 'Answer only with JSON lines.'
T4 = sorted(f[len(D):-13] for f in glob.glob(D + 'f??-events.jsonl')); T1 = sorted(f[len(D):-6] for f in glob.glob(D + 'o??.jsonl'))
E = {(t, e['n']): e for t in T4 for e in rd(f'{D}{t}-events.jsonl')}; C = {(t, c['n'], c['v']): c for t in T4 for c in rd(f'{D}{t}-cards.jsonl')}; O = {(t, e['n']): e for t in T1 for e in rd(f'{D}{t}.jsonl')}
W = {(t, s['n']): s for t in T4 for s in json.load(open(f'{D}{t}-deal.json'))}
of = lambda k: [C[k + (v,)] for v in (1, 2, 3, 4) if k + (v,) in C]
def save():
    w = lambda f, L: open(f, 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in L))
    for t in T4: w(f'{D}{t}-events.jsonl', [e for k, e in E.items() if k[0] == t]); w(f'{D}{t}-cards.jsonl', [c for k, c in C.items() if k[0] == t])
    for t in T1: w(f'{D}{t}.jsonl', [e for k, e in O.items() if k[0] == t])
def side(jobs, n=3):
    with ThreadPoolExecutor(n) as ex: return list(ex.map(lambda f: f(), jobs))
cut = lambda L, n: [L[i:i + n] for i in range(0, len(L), n)]
SP = '; '.join(f'{k} ({v})' for k, v in SPRITES.items())
def code(k, c):  # the code rules of one card; the sex rule and the length included
    e = E[k[:2]]; return [x for x in K.code(c, W[k[:2]], e, set(), collections.Counter()) if 'effect' not in x]
def put(k, m, step):  # a rewritten card goes in when it keeps the code rules at least as well as the old one
    old = C[k]; new = {**old, **{q: m[q] for q in ('title', 'text', 'sprites') if q in m}}; a, b = code(k, dict(new)), code(k, dict(old))
    if len(a) > len(b): print('   not taken', k, a, new['title'], '|', new['text']); return False
    C[k] = {**new, 'left': [], 'mended': step}; return True

def triggers(dry):
    B = [(a.split('/')[0], int(a.split('/')[1])) for a in sys.argv[2:] if '/' in a]
    for k, e in E.items():
        if k in B: continue
        x = ' '.join(c['text'] for c in of(k)); q = [s.strip() for s in e['needs'].split(';')]
        for u in 'AB':
            if '{%s}' % u in x and (not any('{%s}' % u in s for s in q) or sum('{%s}' % u in s for s in q) == 1 and '{%s} is a merc' % u in q): B.append(k); break
    print(len(B), 'events'); 
    if dry: return
    def one(L):
        q = ('Each event below comes up when its trigger is true; the game then puts any merc that fits in the place of {A}. The stories are about {A}, but the trigger does not say what kind of merc {A} is, so any merc at all could be in it. ' + TRIG + '\n\nFor each event choose the ONE trait or past for {A} that all four stories bear out best, and add it to the trigger as one more condition (at most three in all; keep the others word for word, but drop one that names no trait or past of the game). Use only these. Traits: ' + plan.PERS + '; strong, weak, tough, frail, nimble, clumsy, clever, dim, handsome or beautiful, ugly, tall, short, sharp-eyed, scarred, an optimist, a pessimist. Pasts, always written "{A} is a merc who was a ...": ' + plan.BACK + '. Peoples: orc, elf, wolfkin, catfolk, dragonkin, northerner, westerner, easterner, southerner. He or she in each story follows who is in it. Then change each story only as far as it must so that a reader sees that trait or past as the reason, worked into the sentence, 15 to 36 words, the same incident, the same outcome. Mend the general line too where it needs it; it never says he or she.\n\n'
             + '\n\n'.join(f"{t}/{n}. Trigger: {E[t, n]['needs'] or 'none'}. Effect: {E[t, n]['effect']}. General line: {E[t, n]['general']}\n" + '\n'.join(f"  {c['v']} (in it: {sexes(W[t, n])[c['v'] - 1]}) {c['title']}: {c['text']}" for c in of((t, n))) for t, n in L)
             + '\n\nOne JSON line an event and nothing else: {"id":"f04/63","needs":["condition","condition"],"general":"...","cards":[{"v":1,"title":"...","text":"..."},...all four]}')
        return lines(ask(P.SYS, q, 'medium')[0])
    for m in [m for r in side([lambda L=L: one(L) for L in cut(B, 10)]) for m in r]:
        t, n = m['id'].split('/'); k = (t, int(n)); c = '; '.join(m['needs'])
        if k not in E or len(m['needs']) > 3 or not re.search(r'\{A\} (is|was) (?!a merc(;|$))', c): print('   not taken', m['id'], c); continue
        print(m['id'], E[k]['needs'], '->', c); E[k].update(needs=c, general=m['general'], mended='triggers')
        for x in m['cards']: put(k + (x['v'],), x, 'triggers')

def general(dry):
    B = [k for k, e in E.items() if re.search(r'\b(he|she|his|hers?|him|himself|herself)\b', e['general'], re.I) and '{A}' in e['needs'] and len(set(sexes(W[k]))) > 1]; print(len(B), 'events')
    if dry: return
    def one(L):
        q = 'Each line below says in general what an event of a fantasy RPG is about. Its four stories differ in who is a man and who is a woman, so the line must not say he, she, his, her or him of a unit of ours. Say the same again in plain words without them (6 to 18 words; "their" is fine where it reads naturally). One JSON line each and nothing else: {"id":"f04/13","general":"..."}\n\n' + '\n'.join(f"{t}/{n}. {E[t, n]['general']} (trigger: {E[t, n]['needs']}; effect: {E[t, n]['effect']})" for t, n in L)
        return lines(ask('You are a careful editor of plain English. ' + J, q, 'low', writes=False)[0])
    for m in [m for r in side([lambda L=L: one(L) for L in cut(B, 60)]) for m in r]:
        t, n = m['id'].split('/'); k = (t, int(n)); print(m['id'], E[k]['general'], '->', m['general']); E[k].update(general=m['general'], mended='general')

def copies(dry):
    by = collections.defaultdict(list)
    for k, c in {**C, **O}.items(): by[c['title']].append((k, c))
    for f in ('five-final', 'six-cards', 'favour', 'small'):
        for c in rd(f'table/p100/{f}.jsonl'): by[c['title']].append((('old', f), c))
    L = []
    for k, c in {**C, **O}.items():
        for x in c.get('left') or []:
            if m := re.match(r'the same story as variant (\d) of this event', x): L.append((k, k[:2] + (int(m[1]),), C[k[:2] + (int(m[1]),)]))
            elif m := re.match(r'the same story as "(.+?)": ', x):
                o = [(a, b) for a, b in by[m[1]] if a != k]
                if o: L.append((k, *min(o, key=lambda q: (q[0][0] != k[0], q[0][0] != 'old', q[0][0]))))
    print(len(L), 'pairs')
    if dry: return
    def judge(X):
        q = ('Pairs of stories from one game with 23,000 of them. A player meets both, months apart. "copy" is true only when it is really the same story told again: the same thing done, for the same reason, with the same outcome, so that a player would say "I have read this one already". The same subject, place, trade or kind of trick with another incident is NOT a copy. Be strict: when in doubt, false. One JSON line a pair and nothing else: {"i":0,"copy":true}\n\n' + '\n\n'.join(f"{i}. a) {C[k]['title'] if k in C else O[k]['title']}: {(C.get(k) or O.get(k))['text']}\n   b) {o['title']}: {o['text']}" for i, (k, _, o) in X))
        return lines(ask('You are a careful editor. ' + J, q, 'low', writes=False)[0])
    N = list(enumerate(L)); real = {r['i'] for x in side([lambda X=X: judge(X) for X in cut(N, 45)], 4) for r in x if r.get('copy') is True}; B = collections.OrderedDict()
    for i in sorted(real): B.setdefault(L[i][0], []).append(L[i][2])
    print(len(real), 'real copies,', len(B), 'cards'); 
    for i, (k, _, _) in N:
        if i not in real and k not in B: (C.get(k) or O.get(k))['left'] = [x for x in (C.get(k) or O.get(k))['left'] if 'the same story as' not in x]  # a loose likeness is no fault
    def write(X):
        r = lambda k: (f"trigger: {E[k[:2]]['needs'] or 'any week'}; {E[k[:2]]['star']}★ {E[k[:2]]['side']}; effect: {E[k[:2]]['effect']}; general line: {E[k[:2]]['general']}\n  in it: {sexes(W[k[:2]])[k[2] - 1]}\n  its three sisters: " + ' / '.join(f"{c['title']}: {c['text']}" for c in of(k[:2]) if c['v'] != k[2])) if k in C else (f"trigger: {O[k]['needs']}; {O[k]['star']}★; effect: {O[k]['effect'] or 'none, small news'}; in it: " + ('the same units as now, the same men and women' if '{A}' in O[k]['text'] else 'nobody named'))
        q = ('Each story below has already been told elsewhere in the game (the "told" lines). Write each again with a NEW incident: plain and natural, unlike the told ones, its sisters and the other stories here. It keeps its trigger, star and effect, and fits its general line. ' + VARY + ' 15 to 36 words, two or three short sentences; the trait or past of the trigger is the reason, worked into the sentence; the last sentence says plainly what came of it.\n\nThe sprites, only these: ' + SP + '\n\n'
             + '\n\n'.join(f"{'/'.join(map(str, k))}. {r(k)}\n  now: {(C.get(k) or O.get(k))['title']}: {(C.get(k) or O.get(k))['text']}\n  told: " + ' / '.join(f"{o['title']}: {o['text']}" for o in os_) for k, os_ in X)
             + '\n\nOne JSON line a story and nothing else: {"id":"f01/8/1","title":"two to five words, what happened","text":"the text","sprites":{"A":"walk"} for each unit the text names, {"all":"work"} when our people are in it but unnamed, {} when none of ours are in it}')
        return lines(ask(P.SYS, q, 'medium')[0])
    M = {tuple(int(x) if x.isdigit() else x for x in m['id'].split('/')): m for r in side([lambda X=X: write(X) for X in cut(list(B.items()), 30)]) for m in r}
    def read(X):
        q = 'You play a fantasy RPG about a mercenary company for the first time. {A} and {B} stand for names; thralls are its captive workers (their Terror going up is good for you). For each card: "clear" 1-5, is it plain on one reading what happened and why; "sense" 1-5, would such people do this for this reason and does it lead to its effect. Be honest and strict. One JSON line each and nothing else: {"id":"f01/8/1","clear":5,"sense":5}\n\n' + '\n'.join(f"{'/'.join(map(str, k))}. [comes up when: {(E.get(k[:2]) if k in C else O[k])['needs']}] {m['title']}: {m['text']} Effect: {(E.get(k[:2]) if k in C else O[k])['effect'] or 'none, only news'}" for k, m in X)
        return lines(ask('You are a player and an honest reader. ' + J, q, 'low', writes=False)[0])
    G = {r['id']: min(r['clear'], r['sense']) for x in side([lambda X=X: read(X) for X in cut([(k, m) for k, m in M.items() if k in B], 60)], 4) for r in x}; done = 0
    for k, m in M.items():
        if k not in B: continue
        if G.get('/'.join(map(str, k)), 0) < 4: print('   not taken, a reader:', k, m['title'], '|', m['text']); continue
        if k in C: done += put(k, m, 'copies')
        elif 15 <= len(m['text'].split()) <= 40: O[k].update(title=m['title'], text=m['text'], sprites=m['sprites'], left=[], mended='copies'); done += 1
    print(done, 'told anew')

def titles(dry):
    A = [(('old', f, i), c) for f in ('five-final', 'six-cards', 'favour', 'small') for i, c in enumerate(rd(f'table/p100/{f}.jsonl'))] if 0 else []; seen = {c['title'].lower() for f in ('six-cards', 'favour', 'small') for c in rd(f'table/p100/{f}.jsonl')} | {c['title'].lower() for c in rd('table/tiers/full.jsonl') if 'title' in c}; B = []
    for k, c in {**C, **O}.items():
        t = c['title'].lower(); (B.append((k, c)) if t in seen else seen.add(t))
    print(len(B), 'titles used before')
    if dry: return
    def one(X):
        q = 'Each story below needs a new title: another story has the same one. Two to five plain words that say what happened in this story and nothing cleverer; name the thing that is only in this one. Not the old title. No digits, no {A}. One JSON line each and nothing else: {"id":"f01/8/1","title":"..."}\n\n' + '\n'.join(f"{'/'.join(map(str, k))}. (old: {c['title']}) {c['text']}" for k, c in X)
        return lines(ask('You are a careful editor of plain English. ' + J, q, 'low', writes=False)[0])
    for again in range(3):
        if not B: break
        M = {m['id']: m['title'].strip() for r in side([lambda X=X: one(X) for X in cut(B, 70)], 4) for m in r if 'title' in m}; left = []
        for k, c in B:
            t = M.get('/'.join(map(str, k)), '')
            if not t or t.lower() in seen or not 2 <= len(t.split()) <= 6 or re.search(r'\d|\{', t): left.append((k, c)); continue
            seen.add(t.lower()); c['title'] = t; c['mended'] = c.get('mended') or 'titles'
        print('  still:', len(left)); B = left
if __name__ == '__main__':
    dry = 'dry' in sys.argv; os.environ['RUN'] = '1'; {'triggers': triggers, 'general': general, 'copies': copies, 'titles': titles}[sys.argv[1]](dry)
    if not dry: save()
