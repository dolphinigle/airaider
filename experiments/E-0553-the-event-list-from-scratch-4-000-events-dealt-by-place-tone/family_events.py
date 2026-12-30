"""The 171 family events (docs/design/family.md "The events"; D-1103 points 4001 to 4011). -> table/family/
python3 family_events.py deal | RUN=1 python3 family_events.py write pilot | read pilot | show pilot ; art: plan | prompts, drawn by family_draw.sh
Ids until they join the list: fp (pregnancy), fb (birth), fy (first birthday), fr (return), fw (wedding) and a number."""
import collections, glob, itertools, json, os, re, sys, time
import category as C, guide
from llm import ask, lines
O = 'table/family/'; rd = C.rd; J = lambda f: json.load(open(f)); dump = lambda f, x: json.dump(x, open(f, 'w'), ensure_ascii=False, indent=1)
RACES = ['northerner', 'westerner', 'easterner', 'southerner', 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc']
WHERE = {m[1].lower(): (m[2], m[3]) for m in re.finditer(r'^\| (\w+) \| ([^|]+?) \| ([^|]+?) \|$', re.search(r'### Where each people sends.*?(?=\n## )', open('../../docs/design/family.md').read(), re.S)[0], re.M) if m[1].lower() in RACES}
KIND = {'fp': ('Pregnancy', 2, ['{A} a man, the father; {B} a woman, the mother'] * 2), 'fb': ('Birth', 2, ['{A} a man, the father; {B} a woman, the mother'] * 2), 'fy': ('First birthday', 2, ['{A} a man, the father; {B} a woman, the mother; {C} a girl', '{A} a man, the father; {B} a woman, the mother; {C} a boy']),
        'fr': ('Return', 2, ['{A} a man, the father; {B} a woman, the mother'] * 2), 'fw': ('Wedding', 4, ['{A} a man, {B} a man', '{A} a woman, {B} a woman', '{A} a man, {B} a woman', '{A} a woman, {B} a man'])}
def deal():
    a = lambda x: ('an ' if x[0] in 'aeo' else 'a ') + x; out = []
    def add(k, n, thing, facts): out.append(dict(id=f'{k}{n:02d}', kind=KIND[k][0], thing=thing, facts=facts, who=KIND[k][2]))
    for n, (f, m) in enumerate(itertools.product(RACES, RACES), 1): add('fp', n, [f, m], f'The father {{A}} is {a(f)}; the mother {{B}} is {a(m)}.')
    for n, (s, r) in enumerate(itertools.product(['girl', 'boy'], RACES), 1): add('fb', n, [s, r], f'{{C}} is born: a {s}, {a(r)}.')
    for n, r in enumerate(RACES, 1): add('fy', n, [r], f'{{C}} is {a(r)}, one year old today. The place: {WHERE[r][1]}, in the region of the {WHERE[r][0]}.')
    for n, (s, r) in enumerate(itertools.product(['woman', 'man'], RACES), 1): add('fr', n, [s, r], f'{{C}} is a {s}, {a(r)}, twenty years old. The place they come from: {WHERE[r][1]}, in the region of the {WHERE[r][0]}.')
    for n, (p, q) in enumerate(itertools.combinations_with_replacement(RACES, 2), 1): add('fw', n, [p, q], f'{{A}} is {a(p)}; {{B}} is {a(q)}.')
    dump(O + 'deal.json', out); print(collections.Counter(e['kind'] for e in out), len(out), 'events', sum(len(e['who']) for e in out), 'stories')
    pick = [('fp', ['wolfkin', 'elf']), ('fp', ['southerner', 'orc']), ('fb', ['girl', 'catfolk']), ('fb', ['boy', 'northerner']), ('fy', ['dragonkin']), ('fy', ['easterner']), ('fr', ['woman', 'orc']), ('fr', ['man', 'wolfkin']), ('fw', ['catfolk', 'dragonkin']), ('fw', ['westerner', 'westerner'])]
    P = [next(e for e in out if e['id'][:2] == k and e['thing'] == t) for k, t in pick]; print([e['id'] for e in P])  # pilot-in.json stays as the pilot was read
ABOUT = '\n'.join(f'- {r}: {C.WHO[C.PEOPLE[r]]}' for r in RACES)
RULES = f'''These are the family events of the game: what happens to a couple of our mercs who marry and have a child. They are the warmest moments of the whole game, and the player has waited a long time for each. Every story makes the player happy for these people. It may be funny, tender, proud or a little sad at a goodbye; it is never sugary.

What always holds:
- We are a mercenary company in a stronghold. {{A}} and {{B}} are mercs of ours, a married couple (at a wedding, they marry today). Either of them may be the player's own character: never call one of them the captain, a beginner, or anything else we do not know. We know only what stands in the facts of the event: their peoples, and who is a man and who a woman.
- Birth, birthday and return give only the child's people. The parents may be of any people, and only one of them is of the child's, and we do not know which: say nothing of what people the parents are, and nothing that shows it.
- Nobody else of their families is known: no grandparents, no brothers or sisters, no old sweethearts.
- The peoples come into the story the way people really bring their home with them: what they eat, how they feast, how they show joy, what they are proud of, what their body is like (fur, scales, claws, tusks, long ears, a tail). Use what everybody knows of such a people. Never make up a rite, a saying or an omen that would have to be explained. With two peoples, the small things that differ between them are a good spring for a story; a story that stands without them is good too. No people is the joke.
- Everybody is a grown adult except the baby. A baby is only ever a baby: it sleeps, cries, laughs, holds on to a finger, and somebody carries it. Never say how anybody's body looks at a birth, and no blood, no danger to the mother or the child.
- Relatives are only ever relatives.

The five kinds:
- Pregnancy: {{A}} and {{B}} find out, or tell the others, that they are going to have a child. The words say so plainly. One small thing happens around it, out of who these two are.
- Birth: {{C}} is born today. The story says that {{C}} is here, and that it is a girl or a boy; what this people looks like may show (tiny ears, a tail, little horns). It is one small thing that happens on that day, with the parents or with the whole company.
- First birthday: {{C}} is one year old, and today leaves for the place in the facts, because a mercenary stronghold is no place for a child: it is dangerous here, and there it is safe. The story says three things plainly: that {{C}} goes, where to and why; that time runs much faster there; and that {{C}} will be back in a few years, grown up. In the middle of it stands one small thing people do at such a goodbye. Name the place in simple words, and explain it no further.
- Return: {{C}}, our child of a few years ago, stands at the gate, twenty years old, because time ran so much faster there, and joins our company as a merc. The story says so plainly. In the middle stands one small thing: how they know each other again, what {{C}} brings, does or says first. Never say what {{C}} is good at, or what kind of person {{C}} is: the game decides that.
- Wedding: {{A}} and {{B}} marry today. One small thing happens at the wedding that people will still tell in years. The four stories of one event have four different incidents, and the last sentence makes plain that they are married.

How it is written: 25 to 42 words, two to four short sentences; a first birthday has more to tell and gets 42 to 60 words, a return 32 to 50. The birthdays and the returns are not one text with another detail put in: each opens in its own way (with the thing somebody does, with what somebody says, with the road, with the empty place afterwards), and the facts that all of them must tell (why, where to, the fast time, grown up) come up each time in other words and another order, as somebody there would think or say them. Say what the parents do and feel. When something is said of how they know the child again, it is said outright. All of them:  words that everybody uses, the last sentence a plain fact and never a clever line. Names only as {{A}}, {{B}}, {{C}}. No figures: numbers as words. A title of two to six words that says what happened. All the stories of the table are different incidents: no two turn on the same thing (not two about a cradle, not two about a cake).

The peoples, and where most of them live:
{ABOUT}
'''
SYS = lambda: 'You write the events of a fantasy game about a company of mercenaries. They are read once on a small card, by players for whom English may be a second language.\n\n' + guide.text()
KD = {'bm': 'fb', 'yd': 'fy', 'rm': 'fr', 'rd': 'fr'}; kd = lambda i: KD.get(i[:2], i[:2])  # births by the mother, birthdays by the father, returns by the one or the other (D-1103 point 4025)
ONEP = '''
In these events only ONE parent is in the story, the one given in the facts. It replaces what stands above about both parents and about the child's people:
- A birth is told with {B}, the mother, and the baby {C}. A first birthday is told with {A}, the father, who brings {C} on the way. The other parent is not in the story, not by name and not as "they": we do not know whether the other one is still with us. (Where child and parent are of two peoples, the child has the other parent's people; one may say that the baby has the father's ears, or the mother's scales, and nothing more.)
- Both peoples are given now, the parent's and the child's, and may be said. They are a good spring: what an elf does with a baby that has claws; what an orc mother is proud of. A story that needs neither is good too, about one of three.
- We do not know whether the baby is a girl or a boy: say {C}, "the baby", "the little one", "their child" is wrong, "her child" or "his child" is right. Never girl, boy, son, daughter, and never he, she, his, her of the baby. Build the sentences so that nobody misses it.
- Friends of the company may be there, unnamed: a cook, a smith, the guards, the others in the hall. Never one of them as the other parent.
'''
def told(kinds, but=()):  # the stories of these kinds that exist, so that the new ones are others
    L = [('fw', c['title'], c['text']) for e in rd('table/final/one.jsonl') if e['id'] == 'n0134' for c in e['cards']] + [(c['id'][:2], c['title'], c['text']) for f in sorted(glob.glob(O + '*.jsonl')) for c in rd(f) if (c['id'], c['v']) not in but]
    return '\n'.join(f'- {a}: {b}' for k, a, b in L if kd(k) in {kd(x) for x in kinds})
def fault(c, E):
    t = c['text']; n = len(t.split()); k = kd(c['id']); f = []; one = c['id'][:2] in KD
    if one and c['id'][:2] in ('bm', 'yd') and (m := re.search(r'\b(girls?|boys?|sons?|daughters?)\b', t + c['title'], re.I)): f.append('the word ' + m[0])
    if one and (u := '{A}' if c['id'][:2] in ('bm', 'rm') else '{B}') in t + c['title']: f.append(u + ' is not in it')
    if not (38 if k == 'fy' else 28 if k == 'fr' else 22) <= n <= (62 if k == 'fy' else 52 if k == 'fr' else 44): f.append(f'{n} words')
    if any(u not in t for u in (['{A}', '{B}'] if k in ('fp', 'fw') else ['{C}'])): f.append('a name is missing')
    if re.search(r'\d', t): f.append('a figure')
    if m := re.search(r'\b(favour|morale|terror|xp|lootbox|captain|grandmother|grandfather|giants?|as if|like an? )\b', t, re.I): f.append('the word ' + m[0])
    return f
def write(name, only=''):  # only: the kinds to write again, 'fy,fr'
    S = [e for e in J(f'{O}{name}-in.json') if not only or e['id'][:2] in only.split(',')]; E = {e['id']: e for e in S}; t0 = time.time()
    q = RULES + (ONEP if any(i[:2] in KD for i in E) else '') + '\nTold already; yours are other incidents, and share no title with these:\n' + told({e['id'][:2] for e in S}, {(e['id'], v) for e in S for v in range(1, 5)}) + '\n\nThe events:\n' + '\n'.join(f"{e['id']} | {e['kind']} | {e['facts']} | stories: " + '; '.join(f'{v}: {w}' for v, w in enumerate(e['who'], 1)) for e in S) + '''

First think of three different incidents for every story, from the people in it, and take the one that a player would tell a friend about and believe at once. Then answer with one JSON line a story, in order, nothing else. "sprites" is what each of {A} and {B} who stands in the text does on the screen: rest, talk, surprised, celebrate, sad, work, walk, leisure or idle.
{"id":"fp01","v":1,"title":"...","text":"...","sprites":{"A":"celebrate","B":"talk"}}'''
    t, k = ask(SYS(), q, 'medium'); L = [c for c in lines(t) if c.get('id') in E]; W = L; L = L if not only else sorted([c for c in rd(f'{O}{name}.jsonl') if c['id'] not in E] + L, key=lambda c: (list(KIND).index(c['id'][:2]), c['id'], c['v'])); open(f'{O}{name}.jsonl', 'w').writelines(json.dumps(c, ensure_ascii=False) + '\n' for c in L)
    print(len(W), 'of', sum(len(e['who']) for e in S), k, 'tokens', round(time.time() - t0), 's'); [print(' !', c['id'], c['v'], fault(c, E)) for c in W if fault(c, E)]
SECOND = '''
Each of these events has one story already; you write the second, v 2, and a player may meet both. It must be another moment, not another object in the same scene:
- In most of the first stories {B} tells {A} the news, and he is surprised. So in these somebody else often carries the story: {A}, who has known for a week and cannot keep it; both of them together, telling the hall; a friend, a cook, a smith or a guard of ours who sees it first; or it is a few weeks later, everybody knows, and the two get ready for the child. Spread these over the table, about as many of each. {B} telling {A} may stay in about one of six.
- It is said plainly in every story that they are going to have a child.
- About half of the stories need nothing of the two peoples; where one shows, take another trait than the first story did.
The first stories of the same pairs stand under "Told already" too.
'''
def second():  # the second story of all 81 pregnancies, in three tables, each knowing the ones before (D-1103 point 4022)
    A_ = [e for e in J(O + 'deal.json') if e['id'][:2] == 'fp']; dump(O + 'p2-in.json', A_); E = {e['id']: e for e in A_}; F1 = {c['id']: c for f in ('pilot', 'a1') for c in rd(f'{O}{f}.jsonl') if c['id'][:2] == 'fp'}; out = []
    for k in range(3):
        S = A_[k::3]; t0 = time.time()  # every third pair, so that each table has all the peoples
        q = RULES + SECOND + '\nTold already; yours are other incidents, and share no title with these:\n' + '\n'.join(f"- {c['title']}: {c['text']}" for c in [*F1.values(), *out]) + '\n\nThe events:\n' + '\n'.join(f"{e['id']} | {e['facts']} | the first story: {F1[e['id']]['title']}" for e in S) + '\n\nFirst think of three different incidents for every story, from the people in it, and take the one that a player would tell a friend about and believe at once. Then answer with one JSON line a story, in order, nothing else. "sprites" is what each of {A} and {B} who stands in the text does on the screen: rest, talk, surprised, celebrate, sad, work, walk, leisure or idle.\n{"id":"fp01","v":2,"title":"...","text":"...","sprites":{"A":"celebrate","B":"talk"}}'
        L = [{**c, 'v': 2} for c in lines(ask(SYS(), q, 'medium')[0]) if c.get('id') in {e['id'] for e in S}]; out += L; print(k, len(L), 'of', len(S), round(time.time() - t0), 's', [(c['id'], fault(c, E)) for c in L if fault(c, E)], flush=True)
        open(O + 'p2.jsonl', 'w').writelines(json.dumps(c, ensure_ascii=False) + '\n' for c in sorted(out, key=lambda c: c['id']))
def oneparent():  # the 64 births and 73 birthdays that no picture of the old ones fits, each pair of peoples once
    import art_lean as A; a = lambda x: ('an ' if x[0] in 'aeo' else 'a ') + x; S = {e['id']: e for e in J(O + 'deal.json')}; R = {r['id']: r for r in rd(A.D + 'family/all/set.jsonl')}; H = J(A.D + 'family/all/hand.json'); N = ids(); got = {'fb': set(), 'fy': {('dragonkin', 'northerner')} & set()}
    for i, r in R.items():
        e = next(k for k, v in N.items() if v == i.rsplit('-', 1)[0]); k = e[:2]
        if k not in got: continue
        P = {**r, **H.get(i, {})}['people']; f = next((p[1] for p in P if p[2] == 'man' and 'father' in p[0]), 0); m = next((p[1] for p in P if p[2] == 'woman' and 'mother' in p[0]), 0); c = S[e]['thing'][-1]
        if k == 'fb' and m != c == f: got[k].add((m, c))
        if k == 'fy' and f != c == m: got[k].add((f, c))
    out = {}
    for new, k, kind, who, par in (('bm', 'fb', 'Birth', '{B} a woman, the mother', 'The mother {B}'), ('yd', 'fy', 'First birthday', '{A} a man, the father', 'The father {A}')):
        out[new] = [dict(id=f'{new}{n:02d}', kind=kind, thing=[p, c], facts=f'{par} is {a(p)}; the child {{C}} is {a(c)}' + ('.' if new == 'bm' else f', one year old today. The place: {WHERE[c][1]}, in the region of the {WHERE[c][0]}.'), who=[who]) for n, (p, c) in enumerate(itertools.product(RACES, RACES), 1) if (p, c) not in got[k]]; print(new, len(out[new]))
        for j in (0, 1): dump(f'{O}{new}{j + 1}-in.json', out[new][j::2])
def read(name):  # a fresh reader who knows only the facts
    S = {e['id']: e for e in J(f'{O}{name}-in.json')}; L = rd(f'{O}{name}.jsonl')
    q = '''Each line is a card of a game: an event in the life of a married couple of mercs. You see the facts and the story. Read it once, as a player. Give marks from 1 to 5:
"clear": what happened and why is plain at one read; "sense": these people would really do this, and nothing comes from nowhere; "warm": it touches you or makes you smile, without sugar.
"fault": the worst thing in a few words, "" for none. Also a fault: it says something of the parents' people when only the child's is given; a made-up custom; a sentence that sounds clever; on a first birthday, that it does not say why the child leaves, that time runs faster there, or that it comes back grown up.
One JSON line a card: {"id":"..","v":1,"clear":5,"sense":5,"warm":5,"fault":""}

''' + '\n'.join(f"{c['id']} v{c['v']} | {S[c['id']]['kind']}. {S[c['id']]['facts']} {S[c['id']]['who'][c['v'] - 1]} | {c['title']}: {c['text']}" for c in L)
    V = lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', q, 'medium', writes=False)[0]); dump(f'{O}{name}-read.json', V); print({k: round(sum(v[k] for v in V) / len(V), 2) for k in ('clear', 'sense', 'warm')}); [print(v) for v in V if v['fault']]
def show(name):
    S = {e['id']: e for e in J(f'{O}{name}-in.json')}
    for c in rd(f'{O}{name}.jsonl'): print(f"{c['id']}.{c['v']} [{S[c['id']]['facts']}] {c['title']}: {c['text']} {c['sprites']}")
def rest():  # the 161 after the pilot, in tables that one writer writes in one go
    P = {e['id'] for e in J(O + 'pilot-in.json')}; R = [e for e in J(O + 'deal.json') if e['id'] not in P]; W = [e for e in R if e['id'][:2] == 'fw']; T = {'a1': [e for e in R if e['id'][:2] == 'fp'], 'a2': [e for e in R if e['id'][:2] in ('fb', 'fy', 'fr')], **{f'w{k + 1}': W[k::4] for k in range(4)}}
    for n, L in T.items(): dump(f'{O}{n}-in.json', L); print(n, len(L), 'events', sum(len(e['who']) for e in L), 'stories')
def twins(names):  # stories of one kind that turn on the same thing: a reader sees all of them side by side; the later one goes back
    out = {}; new = {(c['id'], c['v']) for n in names for c in rd(f'{O}{n}.jsonl')}
    for ks in (('fp',), ('fb', 'fy', 'fr', 'bm', 'yd', 'rm', 'rd'), ('fw',)):
        L = [(f"{c['id']}.{c['v']}", c) for f in sorted(glob.glob(O + '*.jsonl')) for c in rd(f) if c['id'][:2] in ks]
        if not any((c['id'], c['v']) in new for _, c in L): continue
        t, _ = ask('You look for repeats among the stories of a game. Answer only with JSON lines.', 'Below are all the stories of one kind. A player reads several of them in one game. Find the pairs that are the same story told twice: the same incident, the same joke, or the same object doing the same job. The same kind of day, the same people or the same ending is no repeat. One JSON line a pair, the clearest first, {"a":"fw01.2","b":"fw07.1","same":"a few words"}. Nothing where there is none.\n\n' + '\n'.join(f"{i} | {c['title']}: {c['text']}" for i, c in L), 'medium', writes=False)
        pos = {i: k for k, (i, _) in enumerate(L)}
        for x in lines(t):
            if x.get('a') in pos and x.get('b') in pos:
                a, b = sorted((x['a'], x['b']), key=pos.get)
                for z in (b, a):
                    if (z[:4], int(z[5:])) in new and z not in out: out[z] = 'the same as "' + L[pos[a if z == b else b]][1]['title'] + '": ' + str(x.get('same')); break
    dump(O + 'twins.json', out); print(len(out), 'twins'); return out
def mend(*names):  # what a reader marked 3 or less, what is a twin and what code found, written once more
    TW = twins(names)
    for name in names:
        S = {e['id']: e for e in J(f'{O}{name}-in.json')}; L = rd(f'{O}{name}.jsonl'); V = {(v['id'], v['v']): v for v in J(f'{O}{name}-read.json')}; W = {}
        for c in L:
            k = c['id'], c['v']; v = V.get(k, {}); r = '; '.join(filter(None, [', '.join(fault(c, S)), TW.get(f'{k[0]}.{k[1]}'), v.get('fault') if min(v.get(m, 5) for m in ('clear', 'sense', 'warm')) <= 3 else '']))
            if r: W[k] = r
        if not W: print(name, 'nothing to mend'); continue
        q = RULES + (ONEP if any(i[:2] in KD for i, _ in W) else '') + '\nTold already; yours are other incidents, and share no title with these:\n' + told({i[:2] for i, _ in W}, set(W)) + '\n\nThese stories did not work. Write each once more: with another incident where it repeats one, with the fault gone where only the words were at fault.\n' + '\n'.join(f"{c['id']} v{c['v']} | {S[c['id']]['kind']} | {S[c['id']]['facts']} | {S[c['id']]['who'][c['v'] - 1]} | fault: {W[c['id'], c['v']]} | {c['title']}: {c['text']}" for c in L if (c['id'], c['v']) in W) + '\n\nOne JSON line a story, nothing else: {"id":"fp01","v":1,"title":"...","text":"...","sprites":{"A":"celebrate","B":"talk"}}'
        N = {(c['id'], c['v']): c for c in lines(ask(SYS(), q, 'medium')[0]) if (c.get('id'), c.get('v')) in W}; L = [N.get((c['id'], c['v']), c) for c in L]; open(f'{O}{name}.jsonl', 'w').writelines(json.dumps(c, ensure_ascii=False) + '\n' for c in L); print(name, len(W), 'to mend,', len(N), 'written; left by code', [(c['id'], c['v'], fault(c, S)) for c in L if fault(c, S)], flush=True)
PICK = {'fp43': 1, 'fp36': 1, 'fb06': 2, 'fb10': 1, 'fy08': 1, 'fy03': 1, 'fr09': 1, 'fr14': 1, 'fw38': 3, 'fw10': 2}  # the one drawn of each in the pilot
NOTE = '''
These are the family events: the warmest moments of the game, so "tone" is "heartwarming" for every one of them. Everybody is fully dressed. Here the facts of each event are given, and they are strict: the peoples named there are the peoples in the picture.
- In a birth, a birthday and a return only the child's people is given: one of the two parents is of that same people, the other of any people that you choose; choose different ones across the table.
- A baby is never listed in "people". Say it with the one who holds it: "Tomas, the father, holding the baby, wrapped up in a blanket". It is always wrapped up in somebody's arms.
- On a return the child is a grown adult of twenty, as tall as grown people are, and stands in "people" with both parents, who are about forty ("build" may be "mature"). They look like a family that has found each other again.
- At a wedding both wear their best: something festive that a merc of their people would marry in.
'''
def art_rows(name):
    S = {e['id']: e for e in J(f'{O}{name}-in.json')}; return [dict(id=f"{c['id']}-{c['v']}", why=S[c['id']]['kind'] + ' in the family', facts=S[c['id']]['facts'], v={1: 1, 2: 2}.get(c['v'], c['v']) if c['id'][:2] == 'fw' else 3, who=S[c['id']]['who'][c['v'] - 1], title=c['title'], text=c['text']) for c in rd(f'{O}{name}.jsonl') if PICK.get(c['id']) == c['v']]
def plan(name):
    import art_lean as A, mixed as X; R = art_rows(name); os.makedirs(A.D + 'family', exist_ok=True); X.dump(A.D + f'family/{name}-in.json', R)
    t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', NOTE + '\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | facts: {e['facts']} | who is in it: {e['who']} | {e['title']}: {e['text']}" for e in R), 'medium', 900, writes=False); L = [r for r in A.lines(t) if r.get('id') in {e['id'] for e in R}]
    X.dump(A.D + f'family/{name}.jsonl', X.LINE({**r, 'tone': 'heartwarming'} for r in L)); S = {e['id']: e for e in R}; print(len(L), 'of', len(R), [(r['id'], X.bad(r, S[r['id']])) for r in L if X.bad(r, S[r['id']])]); [print(json.dumps(r, ensure_ascii=False)) for r in L]
LOOK = {'wolfkin': ' with tiny wolf ears', 'catfolk': ' with tiny cat ears', 'dragonkin': ' with two tiny horns', 'elf': ' with tiny pointed ears', 'orc': ' with green skin', 'northerner': ' with fair skin', 'westerner': ' with olive skin', 'easterner': ', East Asian', 'southerner': ' with dark skin'}
def prompts(name):
    import art_lean as A, mixed as X; from epithets2_art import FLAG
    S = {e['id']: e for e in art_rows(name)}; R = A.load(A.D + f'family/{name}.jsonl'); T = {e['id']: e['thing'][-1] for e in J(f'{O}{name}-in.json')}; P = 'raw/family/prompts/'; A.prompts(f'family/{name}', '', set(S), P + '{id}.txt')
    for r in R:
        f = f"{P}{r['id']}.txt"; t = open(f).read().replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1); k = r['id'][:2]; old = 'Draw only adults between twenty and sixty years old, in the background too, with grown-up faces and full adult height and build.'; assert old in t
        if k in ('fb', 'fy'): t = t.replace(old, f"The only child in the picture is the one baby{LOOK[T[r['id'][:4]]]}, wrapped up in a blanket in somebody's arms, only its face and tiny hands to be seen. Everybody else, in the background too, is an adult between twenty and sixty years old with a grown-up face and full adult height and build.")
        assert not re.search(r'\{\w', t) and 'her own figure' not in t, t; open(f, 'w').write(t)
    X.dump(A.D + 'family/gate.json', [dict(id=r['id'], concept=f"{S[r['id']]['title']}: {S[r['id']]['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']} {r['others']}; {r['mood']}; {r['hour']}; {r['view']}") for r in R])
    X.dump(A.D + 'family/art-table.json', dict(table='gate.json', reader='Claude, all ten, 2026-12-30', approved=dict(point=int(os.environ['POINT']), words='go ahead and pilot the family events')), 0); print(len(R), 'prompts')
# ---- every story drawn (D-1103 point 4019 or so: "draw all of them"); final ids; SET=fam men_draw.py ----
FILES = ('pilot', 'a1', 'a2', 'w1', 'w2', 'w3', 'w4', 'p2'); FIRST = 7116  # e6538 to e7115 are the category events (category.py)
def ids(): return {e['id']: f'e{FIRST + k}' for k, e in enumerate(J(O + 'deal.json'))}
def rows():
    N = ids(); S = {e['id']: e for e in J(O + 'deal.json')}; return [dict(id=f"{N[c['id']]}-{c['v']}", src=f"{c['id']}-{c['v']}", table=f, why=S[c['id']]['kind'] + ' in the family', facts=S[c['id']]['facts'], v=c['v'] if c['id'][:2] == 'fw' else 3, who=S[c['id']]['who'][c['v'] - 1], title=c['title'], text=c['text']) for f in FILES for c in rd(f'{O}{f}.jsonl')]
def drawn(r): return PICK.get(r['src'][:4]) == int(r['src'][5:]) and r['table'] == 'pilot'
BABY = '\nIn these stories (birth, first birthday) there is a baby. That is right: it is always wrapped up in somebody\'s arms, and stands with the one who holds it.\n'
def artplan():
    import art_lean as A, mixed as X; from concurrent.futures import ThreadPoolExecutor; Q = A.D + 'family/all/'; os.makedirs(Q, exist_ok=True); R = [r for r in rows() if not drawn(r)]; T = {}
    for f in FILES:
        L = [r for r in R if r['table'] == f]; k = 2 if f in ('a1', 'a2', 'p2') else 1; m = -(-len(L) // k)
        for j in range(k): T[f'{f}{"xy"[j] if k > 1 else ""}'] = L[j * m:(j + 1) * m]
    def no(got, e):
        if e['id'] not in got: return 'missing'
        r = got[e['id']]; r = json.loads(re.sub(r'\b([Bb]ab(y|ies)|girl|boy)\b', 'bundle', json.dumps(r, ensure_ascii=False))) if e['src'][:2] in ('fb', 'fy') else r; b = X.bad(r, e); return b if b and 'nobody' not in str(b) and 'one sex' not in str(b) else None
    def one(n):
        E = T[n]; f = f'{Q}{n}.jsonl'; got = {r['id']: r for r in A.load(f)} if os.path.exists(f) else {}; t0 = time.time()
        for turn in range(3):
            need = [e for e in E if no(got, e)]
            if not need: break
            t, _ = A.ask(A.SYS, A.RULES.replace('The stories:\n', NOTE + '- Places are ours or on the way: our fort, its rooms, yard, wall and gate, the road, unless the story is somewhere else. No church and no cross.\n\nThe stories:\n') + '\n'.join(f"{e['id']} | {e['why']} | facts: {e['facts']} | who is in it: {e['who']} | {e['title']}: {e['text']}" for e in need), 'medium', 1500, writes=False)
            for r in A.lines(t):
                if r.get('id') in {e['id'] for e in need}: got[r['id']] = {**r, 'tone': 'heartwarming'}
        X.dump(f, X.LINE(got[e['id']] for e in E if e['id'] in got)); print(time.strftime('%H:%M'), n, len(E), 'planned; faulty', [(e['id'], no(got, e)) for e in E if no(got, e)], round(time.time() - t0), 's', flush=True)
        if os.path.exists(f'{Q}{n}-read.json'): return
        S = {e['id']: e for e in E}; q, _ = A.ask(X.S.replace('All people are adults.', 'All people but the babies are adults.'), X.ONE.replace('One line a fault:', BABY + 'The peoples given in "trigger" are strict too. One line a fault:') + '\n'.join(X.say(got[i], {**S[i], 'why': S[i]['why'] + '. ' + S[i]['facts']}) for i in got), 'low', writes=False); Z = [x for x in A.lines(q) if x.get('id') in S]; X.dump(f'{Q}{n}-read.json', Z); print('  ', n, len(Z), 'faults read', flush=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, T))
def artprompts(point):
    import art_lean as A, mixed as X, shutil; from epithets2_art import FLAG; Q = A.D + 'family/all/'; P = 'raw/fam/prompts/'; os.makedirs(P, exist_ok=True); S = {e['id']: e for e in rows()}; TH = {e['id']: e['thing'][-1] for e in J(O + 'deal.json')}; HAND = J(Q + 'hand.json') if os.path.exists(Q + 'hand.json') else {}; ok, left, m = {}, [], 0
    for f in sorted(glob.glob(Q + '*.jsonl')):
        if f.endswith('set.jsonl'): continue
        R = {r['id']: r for r in A.load(f)}
        for x in J(f[:-6] + '-read.json'):
            i = x['id']; s = {k: w for k, w in (x.get('set') or {}).items() if k in X.KEYS}
            if i in HAND: continue
            if s and all(X.good(k, w) for k, w in s.items()) and not X.lead({**R[i], **s}, S[i]): R[i].update(s); m += 1
            else: left.append(x)
        ok.update(R)
    NC = {'northerner': ('Liv', 'Arvid'), 'westerner': ('Clara', 'Hugo'), 'easterner': ('Meilin', 'Jun'), 'southerner': ('Zuri', 'Kofi'), 'wolfkin': ('Vesna', 'Fenn'), 'catfolk': ('Suri', 'Rajan'), 'elf': ('Lirael', 'Elandor'), 'dragonkin': ('Embra', 'Karo'), 'orc': ('Urzha', 'Drogan')}; DEAL = {e['id']: e for e in J(O + 'deal.json')}
    for i, r in ok.items():
        r.update(HAND.get(i, {})); src = S[i]['src']; e = DEAL[src[:4]]
        if src[:2] in ('fb', 'fy', 'fr') and not (r['names'] or {}).get('C'): r['names'] = {**(r['names'] or {}), 'C': NC[e['thing'][-1]][0 if e['thing'][0] in ('girl', 'woman') or src[:2] == 'fy' and src[-1] == '1' else 1]}
        if src[:2] in ('fb', 'fy'): r['people'] = [[re.sub(r'one-year-old (daughter|son|girl|boy)', r'baby \1', p[0]), *p[1:]] for p in r['people']]
        if r['behind'] == 'nobody': r['others'] = []
    X.dump(Q + 'set.jsonl', X.LINE(ok.values())); X.dump(Q + 'set-in.json', [S[i] for i in ok]); A.prompts('family/all/set', '', set(ok), P + '{id}.txt'); old = 'Draw only adults between twenty and sixty years old, in the background too, with grown-up faces and full adult height and build.'
    for i, r in ok.items():
        t = open(P + i + '.txt').read(); t = re.sub(r'\{((?:[Tt]heir|[Oo]ur|[Tt]he) [a-z ]+)\}', r'\1', t).replace('\n\nThe people: ', '\n\n' + FLAG + '\n\nThe people: ', 1); assert old in t, i
        gone = not re.search('bab|wrapped', json.dumps([r['people'], r['place'], r['view']]))
        if gone and S[i]['src'][:2] in ('fb', 'fy'): print('no baby in the picture:', i, S[i]['text'])
        if S[i]['src'][:2] in ('fb', 'fy') and not gone: t = t.replace(old, f"The only child in the picture is the one baby{LOOK[TH[S[i]['src'][:4]]]}, wrapped up in a blanket in somebody's arms, only its face and tiny hands to be seen. Everybody else, in the background too, is an adult between twenty and sixty years old with a grown-up face and full adult height and build.")
        t = t.replace('{C}', (r['names'] or {}).get('C', '{C}')); assert not re.search(r'\{\w', t) and 'her own figure' not in t, (i, t); open(P + i + '.txt', 'w').write(t)
    X.dump(Q + 'gate.json', [dict(id=i, concept=f"{S[i]['title']}: {S[i]['text']}", artConcept=f"{r['place']}; {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; behind: {r['behind']} {r['others']}; {r['mood']}; {r['hour']}; {r['view']}") for i, r in ok.items()]); X.dump(Q + 'art-table.json', dict(table='gate.json', reader=f'A fresh Opus reader for every table, 2026-12-31: {m} mended.', approved=dict(point=int(point), words='draw all of them')), 0); print(len(ok), 'prompts,', m, 'mended, by hand:'); [print(x, S[x['id']]['text']) for x in left]
def file():  # the pilot's ten into the final set
    os.environ['SET'] = 'fam'; import shutil, men_draw as M; os.makedirs(M.PNG, exist_ok=True); N = ids()
    for r in rows():
        if drawn(r) and r['id'] not in M.load(M.F): shutil.copy2(f"raw/family/pics/{r['src']}.png", f"{M.PNG}/{r['id']}.png"); shutil.copy2(f"raw/family/prompts/{r['src']}.txt", f"raw/fam/prompts/{r['id']}.txt"); M.finish(r['id']); print(r['src'], '->', r['id'])
ROW = {'Pregnancy': 'A pregnancy, by the peoples of the parents', 'Birth': 'A birth, by the child\'s people and sex', 'First birthday': 'The first birthday, the child is sent away', 'Return': 'A child of ours comes home', 'Wedding': 'A wedding, by the two peoples'}
def put_in():  # called by finalize.py before slots; safe to run twice: 171 queued events, e7116 to e7286, into one.jsonl; n0134, the older wedding, never fires any more
    N = ids(); T = {}; [T.setdefault(c['id'], []).append(c) for f in FILES for c in rd(f'{O}{f}.jsonl')]; p = 'table/final/one.jsonl'; L = [e for e in rd(p) if not e.get('src', '').startswith('family/')]; new = []
    for e in J(O + 'deal.json'):
        C = sorted(T[e['id']], key=lambda c: c['v']); assert len(C) == len(e['who']); new.append(dict(id=N[e['id']], src='family/' + e['id'], kind='big', cat='Family', row=ROW[e['kind']], thing=' and '.join(e['thing']) if e['kind'] in ('Pregnancy', 'Wedding') else ' '.join(e['thing']), star=1, does=[], cards=[dict(v=c['v'], who=e['who'][c['v'] - 1], title=c['title'], text=c['text'], sprites=c['sprites']) for c in C], slot='queued'))
    LIKE = {'fb06-2': 'B', 'fb10-1': 'A', 'fy03-1': 'A', 'fy08-1': 'A', 'fr09-1': 'A', 'fr14-1': 'B'}; PL = {r['id']: r for r in rd('table/art/family/all/set.jsonl')}; DE = {e['id']: e for e in J(O + 'deal.json')}
    for e in new:  # "like": the parent whose people the child has in the picture (A the father, B the mother); the game takes the story that fits the couple (the designer, 31 December)
        k = e['src'][7:]
        for c in e['cards'] if k[:2] in ('fb', 'fy', 'fr') else []:
            c['like'] = LIKE.get(f"{k}-{c['v']}") or next(u for u, g, w in (('A', 'man', 'father'), ('B', 'woman', 'mother')) if any(p[1] == DE[k]['thing'][-1] and p[2] == g and w in p[0] for p in PL[f"{e['id']}-{c['v']}"]['people']))
    old = [e for e in L if e['id'] == 'n0134']; assert len(old) == 1; old[0]['off'] = 'the 45 weddings took its place (D-1103 point 4011)'; assert not {e['id'] for e in L} & {e['id'] for e in new}
    open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L + new); print(len(new), 'family events in')
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
