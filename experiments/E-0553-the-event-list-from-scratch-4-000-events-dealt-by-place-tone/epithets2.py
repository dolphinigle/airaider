"""The epithet events, a merc's and a thrall's apart (FT-163, D-1103 points 3343, 3345, 3346, 3371, 3376, 3469; docs/design/epithets.md "For the event writer"): 271 main events, four stories each, and 4 small news.
A key is "deed|merc" or "deed|thrall"; a skill's is "Cooking|merc", a twenty years' one "stubborn|thrall". The accepted pilot (table/epithets/final.json) is the merc's, Could Have Run the thrall's.
RUN=1 python3 epithets2.py write NAME KEY.. | read NAME | choose NAME ; python3 epithets2.py show NAME | keys   -> table/epithets2/NAME-{raw,read,pick}.jsonl ; mends in table/epithets2/mends.json"""
import collections, glob, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import epithets as E, guide, lands as L
from llm import ask, lines
O = 'table/epithets2/'; os.makedirs(O, exist_ok=True); rd = E.rd; doc = lambda f: open(f'../../docs/design/{f}.md').read()
def put(p, R): open(O + p, 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in R))
SK = {'Melee': 'fighting up close; the weapon is not known', 'Ranged': 'hitting from afar, shooting or throwing; the weapon is not known', 'Magic': 'fighting with magic; which magic is not known', 'Spirit': 'fighting with the power of the spirit: faith, blessings, spirits', 'Nature': 'plants, fields and gardens', 'Athletics': 'running, climbing, lifting and carrying', 'Cooking': 'cooking and baking', 'Crafting': 'making things by hand from wood, leather, clay or glass', 'Tailoring': 'sewing and weaving', 'Mining': 'digging out stone and ore', 'Artistry': 'painting, music and all that is made to be beautiful', 'Negotiation': 'bargaining and talking people round', 'Leadership': 'leading and commanding people', 'Intimidation': 'frightening people into doing something', 'Lore': 'old books, languages and knowledge', 'Smithing': 'working metal', 'Roguery': 'sneaking, stealing, locks and tricks', 'Animal Handling': 'taming, riding and caring for animals', 'Doctor': 'healing the sick and wounded', 'Alchemy': 'brewing potions and powders', 'Survival': 'hunting, tracking and living in the wild'}
FOE = {c[0].strip(): c[1].strip() for c in (l.strip('| \n').split(' | ') for l in doc('enemy-types').split('\n') if l.startswith('| ')) if len(c) >= 3}
BG = {m[1]: f'{m[2].strip()} (covers {m[3].strip()})' for m in re.finditer(r'^\| \*\*(.+?)\*\* \| (.+?) \| (.+?) \|', doc('backgrounds'), re.M)}
MERC = ['the Rental', 'Count to Ten', 'For Rent', 'Never Again']; THRALL = ['Could Have Run']
DEED = [k for k in E.DEED if not k.startswith('(') and k != 'Master of a skill']; OWN = {k: v[1].rstrip('.').split(' against ') for k, v in E.DEED.items() if ' against ' in v[1] and v[1].split(' against ')[0] in BG}
BASE = DEED + list(SK) + E.PERS + list(E.RACE); KEYS = [f'{k}|{w}' for k in BASE for w in ('merc', 'thrall') if not (k in MERC and w == 'thrall' or k in THRALL and w == 'merc')]
DONE = {f'{k}|merc': v for k, v in json.load(open('table/epithets/final.json')).items() if not k.startswith('news:') and k not in THRALL}  # Could Have Run is written anew, celebratory (point 3485)
def event(key):  # what the writer is told
    k, w = key.split('|'); who = f'{{A}} is a {w.upper()}. '
    if k in SK: return who + f"DEED: {{A}} has become one of the few true masters of {k} ({SK[k]}). ALSO TRUE: nearly everybody stops before that. The skill is known: name it or show it, and the story comes from it."
    if k in E.PERS: return who + f'DEED: {E.YEARS} {{A}} is {k}. The story is one that only somebody {k} has, and shows why everybody here knows them for it.'
    if k in E.RACE: return who + f"DEED: {E.YEARS} {{A}} is {E.RACE[k]}. The story comes from their people's ways and shows who {{A}} is among us."
    d = E.DEED[k]
    if k not in OWN: return who + f'DEED: {d[0]}. ALSO TRUE: {d[1]}'
    b, f = OWN[k]; return who + f'DEED: {d[0]}. What {{A}} was in life before: {b}. {BG[b]} The enemy is known here: {f}. {FOE[next(x for x in FOE if x.lower() == f.lower())]} ALSO TRUE: which place it was, how it was done and what their leader looked like are not known.'
RULES = E.RULES[:E.RULES.index('- {A} is a merc or a thrall unless')] + '''- The event says whether {A} is a MERC or a THRALL. The two are different stories, never the same one with another word.
  - A merc is one of the company: drinks and trains with the others, is praised and teased as an equal, may be proud of the name. Never call a merc a hero; the others are used to them.
  - A thrall belongs to the company, and the text says that {A} is our thrall. They did what hardly anybody ever does, and the fort honours them for it: it is their triumph. They stay a thrall, so nobody frees them or pays them, nobody visits them from an old life. Nothing bleak: no hunger, no beating, no trembling, no cage or chains, no being sent back to misery at the end; and no speech about how good we are to them.
- IT MAKES SENSE, and that is the test. In a deed's event the deed CAUSES the story: because of just this deed, somebody now does something that people really do, for a plain reason. Each sentence follows from the one before, and what {A} did and who {A} is matter to it: with another deed the story would fall apart. If it needs an animal, a thing or a person that the deed did not bring, leave that story.
- THE MOOD, for a merc and for a thrall, is any one of these: glad, proud, fun, celebratory, heart-warming. Use all five over the events. Fun means that the people in it have a good time together: a dance, a race, a feast, a contest. NEVER FUNNY OR JOKEY: no joke, no gag, no punchline, no clever or silly last remark, no prank or trick on anybody, no misunderstanding, nobody acting the fool, no animal that acts like a person. Nothing sad or bitter either.
- The last sentence says what came of it, plainly, as in the agreed events of the guide.
- What comes of a deed is as varied as life in a fort. These have been told too often, so at most one in ten stories uses any of them: {A} is asked for lessons, gets a seat, a bunk or the best place, is fetched a beer or cheered at supper, checks everybody's bags, a stranger wants to shake {A}'s hand, somebody who doubted {A} says sorry.
- Twenty years' events have the same moods; there the story comes from who {A} is.
- Where the event gives what {A} was before and who the enemy is, that meeting is the story: something only a person of that trade would do, notice or say about just that enemy, as people really would. Say the enemy plainly in our words ("the leader of the vampires"), and what {A} was. The trade covers many jobs, so say only what is true of all of them.
- In the last sentences it is always clear who "he" and "she" is. Say the deed so that a player understands what was hard about it.
- When a trait stands in the deed (a kind person, somebody quiet), the story shows in one glance why it is so surprising that just this person did it, or so like them.
- Twenty years: the name is about WHO {A} IS, never about age, time or long service, so no feast, toast or gift for the twenty years. The twenty years are said in a few words at most; the story is a moment that shows the one thing everybody here knows about {A}, a personality said as the guide says, a people's way that is really theirs, and not only strength, size or appetite that anybody could have.
- The four stories: 1 {A} is a man and everybody else in it is a man; 2 {A} and everybody else are women; 3 {A} is a man, and a woman has a part; 4 {A} is a woman, and a man has a part. Four different moments, never one moment told again.
- 22 to 36 words, count them, never more, two to four short plain sentences, the last one says what came of it; a title of two to five words, what happened. Do not end every story with the naming: {nickname} may stand anywhere.
- It comes in any week: no season, no weather, no holiday. No quoted speech longer than a few words, no numbers in figures, no child, nobody peeing. Nobody we could be fond of dies. Nobody is maimed for a joke.'''
def standing():  # every story that stands, for the told-already lists
    S = [(k, r['title'], r['text']) for k, v in DONE.items() for r in v]
    for f in sorted(glob.glob(O + '*-pick.jsonl')): S += [(x['key'], x['title'], x['text']) for x in rd(f)]
    return S
def write(name, *K):
    F = rd('table/final/four.jsonl'); B = {x.split('|')[0] for x in K}; told = 'Told already for the same deeds; never their moments again:\n' + '\n'.join(f'{k}: {t}: {x}' for k, t, x in standing() if k.split('|')[0] in B)
    for k in dict.fromkeys(x.split('|')[0] for x in K):
        if k in E.PERS or k in E.RACE: told += f'\n\nWhat the game tells already about somebody {k}, never again:\n' + '\n'.join('- ' + g for g in dict.fromkeys(e['general'] for e in F if e.get('general') and any(w.get('t') in ('personality', 'people') and w.get('is') == k for w in e['when'])))
    q = told + '\n\nThe events to write:\n' + '\n'.join(f'"{k}": {event(k)}' for k in K) + '\n\nFor each event write three stories for each cast ("cast": 1, 2, 3, 4), so that the best can be chosen. Each of them turns on something else.\nOne JSON line a story, nothing else:\n{"key":"' + K[0] + '","cast":1,"title":"...","text":"..."}'
    r, k = ask(guide.text() + '\n\n---\n' + RULES, q, 'medium'); R = lines(r); n = collections.Counter()
    for x in R: n[x['key'], x['cast']] += 1; x['id'] = f"{x['key']}/{x['cast']}{'abcdef'[n[x['key'], x['cast']] - 1]}"
    put(f'{name}-raw.jsonl', R); print(name, 'WRITTEN', len(R), 'of', 12 * len(K), k, 'tokens', flush=True)
say = lambda r: f"{r['id']} {r['title']}: {r['text']}"
def read(name):
    R = rd(f'{O}{name}-raw.jsonl'); SYS = 'You read little story events for a fantasy RPG in which the player runs a mercenary company in a fort. Be strict and fair. Answer only with JSON lines.'; K = list(dict.fromkeys(r['key'] for r in R))
    whole = '\n\n'.join(f'"{k}" [comes when: {event(k)}]\n' + '\n'.join('  ' + say(r) for r in R if r['key'] == k) for k in K)
    sense = 'In each event {A} gets a nickname for a deed; {nickname} becomes one to four plain words that differ from game to game. Cast 1: only men; 2: only women; 3: {A} a man, and a woman has a part; 4: {A} a woman, and a man has a part. A thrall is owned: collar, guards, orders, no pay; a merc is free. Report every story that has a fault, and no other: people would not really do or say that for that reason; a player who sees only this card does not know what {A} did; it says something the event does not know; it is wrong for a merc or for a thrall, or a thrall\'s story does not say so; the deed does not cause what happens, or a sentence does not follow from the one before; it is funny or jokey: a gag, a punchline, a silly last remark, a prank, somebody acting the fool; it is sad or bitter, where the mood should be glad, proud, fun, celebratory or heart-warming; it does not work with some nickname; the point about the trade and the enemy needs knowledge that the text does not give; a twenty years story about age or long service, or one that any other person could have; not clear in one reading; bad English. {"id":"..","fault":"under 20 words","serious":1-5}\n\n' + whole
    near = L.nearest([r['title'] + ': ' + r['text'] for r in R], 4); told = 'Each NEW story stands beside the nearest OLD ones of the same game. Name every NEW one whose moment is really told already, so that a player would say "I have read this". {"id":"..","old":"e0123-2","fault":"under 15 words","serious":1-5}\n\n' + '\n\n'.join('NEW ' + say(r) + '\n' + '\n'.join(f'   old {a} {b}' for a, b in m) for r, m in zip(R, near))
    with ThreadPoolExecutor(2) as ex: Z = [x for z in ex.map(lambda q: lines(ask(SYS, q, 'medium', writes=False)[0]), (sense, told)) for x in z]
    put(f'{name}-read.jsonl', Z); print(name, 'READ', len(Z), 'marks', flush=True)
def choose(name):
    R = rd(f'{O}{name}-raw.jsonl'); M = collections.defaultdict(list); [M[x['id']].append(f"{x['fault']} {x.get('old', '')} ({x.get('serious')})") for x in rd(f'{O}{name}-read.jsonl')]; K = list(dict.fromkeys(r['key'] for r in R))
    q = 'Below are events with three candidates for each cast, some marked by readers. Choose one for each event and cast: it makes sense, reads easily, comes from who these people are and what they did, and warms the player or makes them proud of these people. The one that makes the most sense wins; one that is funny, jokey or odd never does. If all three have a real fault, write a new one with "from":"new". Mend what the readers marked, or take another. The four of an event are four different moments, and no two in the whole table share a plot, an ending or a way to give the name. Change nothing else.\n\n' + '\n\n'.join(f'"{k}" [{event(k)}]\n' + '\n'.join('  ' + say(r) + ''.join(f'\n      READER: {m}' for m in M[r['id']]) for r in R if r['key'] == k) for k in K) + '\n\nOne JSON line a choice, nothing else:\n{"key":"..","cast":1,"from":"the id","title":"...","text":"..."}'
    P = lines(ask(guide.text() + '\n\n---\n' + RULES, q, 'medium')[0]); put(f'{name}-pick.jsonl', P); print(name, 'CHOSEN', len(P), 'of', 4 * len(K), flush=True)
def faults(r):
    t = r['text']; w = len(t.split()); he, she = (bool(re.search(p, t, re.I)) for p in (r'\b(he|his|him|himself|man|men|king|prince|lord|sir|swordsm[ae]n|huntsm[ae]n|noblem[ae]n|husband|brother|father|grandfather|son|priest|nephew|uncle)\b', r'\b(she|her|hers|herself|woman|women|queen|princess|lady|ladies|\w+woman|\w+women|priestess|seamstress|wife|sister|mother|grandmother|daughter|widow|niece|aunt)\b')); c = r['cast']; F = []
    if not 18 <= w <= 41: F.append(f'{w} words')
    if c == 1 and she or c == 2 and he or c == 3 and not she or c == 4 and not he: F.append('cast')
    if t.count('{nickname}') != 1: F.append('name')
    if '{A}' not in t: F.append('{A}')
    if r['key'].endswith('|thrall') and 'thrall' not in t.lower(): F.append('thrall not said')
    if x := re.search(r'\d|nightmare|\bboss\b|\bHP\b|\blevel\b|\b(child|children|boys?|girls?|winter|summer|spring|autumn)\b', t, re.I): F.append(x[0])
    return F
def picks(name):
    M = json.load(open(O + 'mends.json')) if os.path.exists(O + 'mends.json') else {}; return [{**r, **M.get(f"{r['key']}/{r['cast']}", {})} for r in sorted(rd(f'{O}{name}-pick.jsonl'), key=lambda r: KEYS.index(r['key']) * 9 + r['cast'])]
def show(name):
    k = ''
    for r in picks(name):
        if r['key'] != k: k = r['key']; print('\n##', k)
        print(f"  {r['cast']} {r['title']}: {r['text']}", f'!! {f}' if (f := faults(r)) else '')
def groups():  # the events still to write, a deed's merc and thrall side by side, ten a group
    have = set(DONE) | {x['key'] for f in ('pt', 'pm', 'yrs', 'p5', 'p6') for x in rd(f'{O}{f}-pick.jsonl')}; B = {}
    for k in KEYS:
        if k not in have: B.setdefault(k.split('|')[0], []).append(k)
    G, cur, kind = [], [], None
    for b, ks in B.items():
        t = 'skill' if b in SK else 'years' if b in E.PERS or b in E.RACE else 'own' if b in OWN else 'deed'
        if cur and (len(cur) + len(ks) > 6 or t != kind): G.append(cur); cur = []
        cur += ks; kind = t
    return [(f'g{i + 1:02d}', g) for i, g in enumerate(G + [cur])]
def every():  # all groups, four at a time, going on where it stopped
    def one(g):
        n, K = g
        for step, f in ((lambda: write(n, *K), 'raw'), (lambda: read(n), 'read'), (lambda: choose(n), 'pick')):
            if not os.path.exists(f'{O}{n}-{f}.jsonl'): step()
    with ThreadPoolExecutor(5) as ex: list(ex.map(one, groups()[int(os.environ.get('FROM', 0)):int(os.environ.get('TO', 99))]))
    print('ALL DONE', sum(len(rd(f'{O}{n}-pick.jsonl')) for n, _ in groups() if os.path.exists(f'{O}{n}-pick.jsonl')))
if __name__ == '__main__': dict(every=every, groups=lambda: [print(n, len(g), g) for n, g in groups()], write=write, read=read, choose=choose, show=show, keys=lambda: print(len(KEYS), len([k for k in KEYS if k not in DONE]), len(OWN), KEYS))[sys.argv[1]](*sys.argv[2:])
