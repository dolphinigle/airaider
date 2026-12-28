"""The epithet events (FT-163, D-1103 points 3297, 3305; docs/design/epithets.md "For the event writer").
50 main events: 17 deeds + twenty years for each of 24 personalities and 9 peoples, four stories each; 4 small news items for the epithets that several can earn, two stories each.
RUN=1 python3 epithets.py write NAME KEY...  candidates, three a cast -> table/epithets/NAME.jsonl
RUN=1 python3 epithets.py read NAME          fresh readers -> table/epithets/NAME-read.jsonl
python3 epithets.py show NAME"""
import collections, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import guide, lands as L
from llm import ask, lines
O = 'table/epithets/'; os.makedirs(O, exist_ok=True); DOC = open('../../docs/design/epithets.md').read()
DEED = {c[0].strip(): (c[1].strip().replace('**', ''), c[2].strip(), c[3].strip()) for c in (l.strip('| \n').split(' | ') for l in DOC.split('\n') if l.startswith('| ')) if len(c) == 4 and c[3].strip() in ('once', 'several')}
PERS = 'brave craven calm wrathful humble proud patient reckless gregarious quiet kind cruel stubborn fickle zealous cynical chaste lustful honest deceitful temperate greedy diligent lazy'.split()
RACE = {'northerner': 'a northerner: a human from the cold north', 'southerner': 'a southerner: a human from the warm south and its isles', 'easterner': 'an easterner: a human from the empire in the east', 'westerner': 'a westerner: a human from the kingdom in the west', 'orc': 'an orc', 'elf': 'an elf', 'dragonkin': 'a dragonkin', 'catfolk': 'a catfolk', 'wolfkin': 'a wolfkin'}
YEARS = 'Served the company for twenty years, and gets the name that sums up who they are.'
def event(k):  # key -> what the writer is told
    if k.startswith('news:'):
        d = DEED[k[5:]] if k[5:] in DEED else (YEARS, '', ''); return f'SMALL NEWS. Somebody before {{A}} has done it already, so it is a fine thing and no longer the first. DEED: {d[0]} ALSO TRUE: {d[1]}' + (' Fits any personality and any people.' if k == 'news:twenty years' else ' Fits any skill: never say which.' if 'Master' in k or 'Genius' in k else '')
    if k in PERS: return f'MAIN. DEED: {YEARS} {{A}} is {k}. The story is one that only somebody {k} has, and shows why everybody here knows them for it.'
    if k in RACE: return f"MAIN. DEED: {YEARS} {{A}} is {RACE[k]}. The story comes from their people's ways and shows who {{A}} is among us."
    d = DEED[k]; return f'MAIN. DEED: {d[0]} ALSO TRUE: {d[1]}' + (' {A} is a thrall.' if k == 'Could Have Run' else ' {A} is a merc.' if k == 'the Rental' else '') + (' Fits any skill: never say which.' if 'Master' in k or 'Genius' in k else '')
KEYS = [k for k in DEED if not k.startswith('(')] + PERS + list(RACE); NEWS = ['news:Late Bloomer', 'news:Master of a skill', 'news:the Genius', 'news:twenty years']
RULES = '''Epithets. {A}, one of our people, has just earned a nickname by one rare deed, and this is the event in which the company gives it to them. The first time anybody does such a deed is a MAIN event, seen once in a whole game. A SMALL NEWS item is one line in the week's newspaper, for somebody after the first.
- The deed is why the event comes, and it is said plainly in the text, in our own words: a player who sees only this card knows what {A} did. Never the game's words (Nightmare, boss, HP, skill check, level, star): say "the most dangerous quest there is", "a quest that nobody expected to come back from", "the hardest quest we ever took", "their leader", "the last and strongest of them", worded differently from event to event.
- The story is one small true moment around the deed: what the others saw, said, asked or did, how {A} took it. Use only what the deed and "also true" say. What the failed or passed tasks were is not known either (no spilled soup for a failed task). Which quest, land, enemy, weapon, building, season or helper it was changes from game to game, so none of it is named or guessed; the enemy may be a beast, a dead king or a wizard, so say nothing that is wrong for one of them.
- The nickname itself is in the text once, as {nickname}: the game puts the real one there. It is one to four plain words, different in every game ("Frying Pan", "Nobody Upstairs", "Where's My Shirt"), so the sentence works with any: "Now everybody calls her {nickname}." Never explain the name, and never make the story hang on its words. Vary where it stands and who says it first.
- {A} is a merc or a thrall unless the event says which, and the story is true for both: no pay, no collar, no word about being free or owned. {A} is one of ours and the others look up to them, tease them or shake their heads.
- A thrall who earns one is still a thrall: owned, guarded, with a hard life, and known by everybody now.
- Twenty years: the name is about WHO {A} IS, never about age, time or long service. The twenty years are said in a few words at most; the story is a moment that shows the one thing everybody here knows about {A}, a personality said as the guide says, a people's way that is really theirs, and not only strength, size or appetite that anybody could have.
- The four stories: 1 {A} is a man and everybody else in it is a man; 2 {A} and everybody else are women; 3 {A} is a man among men and women; 4 {A} is a woman among men and women. Four different moments, never one moment told again. Where nobody else's sex is said, that is fine.
- 22 to 38 words, never more, two to four short plain sentences, the last one says what came of it; a title of two to five words, what happened. SMALL NEWS: 15 to 28 words, and only casts 1 and 2.
- It comes in any week: no season, no weather, no holiday. Nobody we could be fond of dies. Nobody is maimed for a joke.'''
rd = lambda p: [json.loads(l) for l in open(p)] if os.path.exists(p) else []
def put(p, R): open(O + p, 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in R))
def write(name, *K):
    K = K or KEYS + NEWS; old = [r for r in rd('table/tiers/taken-out.jsonl') if 'nickname' in r['row']]
    told = 'Older nickname stories, told already, never again:\n' + '\n'.join(f"{c['title']}: {c['text']}" for r in old for c in r['cards'])
    F = rd('table/final/four.jsonl')
    for k in K:
        if k in PERS or k in RACE: told += f'\n\nWhat the game tells already about somebody {k}, never again:\n' + '\n'.join('- ' + g for g in dict.fromkeys(e['general'] for e in F if e.get('general') and any(w.get('t') in ('personality', 'people') and w.get('is') == k for w in e['when'])))
    P = {l.split('|')[0].strip(): l.split('|')[1].split() for l in open(O + 'choice.txt') if '|' in l and l[0] != '#'}; A = {r['id']: r for n in ('pilot', 'p2-deeds', 'p2-pers', 'p2-race') for r in rd(f'{O}{n}.jsonl')}
    told += '\n\nThese stand for other events of this table, and are the level to reach; never their moments again:\n' + '\n'.join(f"{k}: {A[k + '/' + x]['title']}: {A[k + '/' + x]['text']}" for k, X in P.items() for x in X if k + '/' + x in A)
    q = told + '\n\nThe events to write:\n' + '\n'.join(f'"{k}": {event(k)}' for k in K) + '\n\nFor each event write three stories for each cast ("cast": 1, 2, 3, 4; SMALL NEWS: 1, 2), so that the best can be chosen. Each of them turns on something else.\nOne JSON line a story, nothing else:\n{"key":"Frying Pan","cast":1,"title":"...","text":"..."}'
    r, k = ask(guide.text() + '\n\n---\n' + RULES, q, 'medium'); R = lines(r); n = collections.Counter()
    for x in R: n[x['key'], x['cast']] += 1; x['id'] = f"{x['key']}/{x['cast']}{'abcdef'[n[x['key'], x['cast']] - 1]}"
    put(f'{name}.jsonl', R); print('WRITTEN', len(R), k, 'tokens')
def read(name):
    R = rd(f'{O}{name}.jsonl'); SYS = 'You read little story events for a fantasy RPG in which the player runs a mercenary company in a fort. Be strict and fair. Answer only with JSON lines.'; K = list(dict.fromkeys(r['key'] for r in R)); say = lambda r: f"{r['id']} {r['title']}: {r['text']}"
    whole = '\n\n'.join(f'"{k}" [comes when: {event(k)}]\n' + '\n'.join('  ' + say(r) for r in R if r['key'] == k) for k in K)
    sense = 'In each event {A} gets a nickname for a deed; {nickname} becomes one to four plain words that differ from game to game. Cast 1: only men; 2: only women; 3: {A} a man, the rest mixed; 4: {A} a woman, the rest mixed. {A} can be a merc or a thrall (a captive who works for us) unless it is said. Report every story that has a fault, and no other: people would not really do or say that for that reason; a player who sees only this card does not know what {A} did; it says something the event does not know (what enemy, weapon, land, building, season, skill); it is wrong for a merc or wrong for a thrall; it does not work with some nickname; a twenty years story about age or long service, or one that any other person could have; a joke tacked on; not clear in one reading; bad English. {"id":"Frying Pan/1a","fault":"under 20 words","serious":1-5}\n\n' + whole
    best = 'For each event and cast, name the best story for a player: it makes sense, is easy to read, comes from who these people are, is worth telling a friend. {"key":"...","cast":1,"best":"Frying Pan/1a","why":"under 12 words"}\n\n' + whole
    near = L.nearest([r['title'] + ': ' + r['text'] for r in R], 5); told = 'Each NEW story stands beside the nearest OLD ones of the same game. Name every NEW one whose moment is really told already, so that a player would say "I have read this". {"id":"Frying Pan/1a","old":"e0123-2","fault":"under 15 words","serious":1-5}\n\n' + '\n\n'.join('NEW ' + say(r) + '\n' + '\n'.join(f'   old {a} {b}' for a, b in m) for r, m in zip(R, near))
    J = [('sense', sense), ('sense', sense), ('best', best), ('told', told)]
    with ThreadPoolExecutor(4) as ex: Z = list(ex.map(lambda j: [dict(kind=j[0], **x) for x in lines(ask(SYS, j[1], 'medium', writes=False)[0])], J))
    put(f'{name}-read.jsonl', [x for z in Z for x in z]); print('READ')
def show(name):
    R = rd(f'{O}{name}.jsonl'); M = collections.defaultdict(list)
    for x in rd(f'{O}{name}-read.jsonl'):
        if x['kind'] == 'best': M[x['best']].append('BEST ' + x['why'])
        elif x.get('serious', 5) >= 2: M[x['id']].append(f"{x['kind']}{x['serious']} {x['fault']} {x.get('old', '')}")
    k = None
    for r in R:
        if r['key'] != k: k = r['key']; print('\n##', k)
        w = len(r['text'].split()); he, she = (bool(re.search(p, r['text'], re.I)) for p in (r'\b(he|his|him|man|men)\b', r'\b(she|her|woman|women)\b')); bad = (r['cast'] == 1 and she) or (r['cast'] == 2 and he)
        print(f" {r['id'].split('/')[1]}{'' if 15 <= w <= 40 else f' {w}W'}{' CAST' if bad else ''}{'' if '{nickname}' in r['text'] else ' NONAME'}: {r['title']}: {r['text']}" + ''.join('\n     ! ' + m for m in M[r['id']]))
if __name__ == '__main__': dict(write=write, read=read, show=show, keys=lambda: print(len(KEYS), KEYS, NEWS))[sys.argv[1]](*sys.argv[2:])
