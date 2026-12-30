"""The writer of the full list (D-1103 points 2016, 2020): ONE writer does a whole table of about 100, so nothing repeats inside it. Two calls, Opus medium with the guide: it plans two ideas for every seed side by side,
then, with the whole plan in front of it, takes one idea a seed and writes the card. python3 full.py NAME (reads table/p100/NAME-deal.json) -> NAME-ideas.jsonl, NAME-raw.jsonl"""
import glob, json, os, sys, time
import plan, pilot100 as P
from llm import ask, lines
from full_deal import B
from pilot_all import SPRITES
D = os.environ.get('EVD', 'table/p100/')  # the full run writes in table/run/
K = {'drawn': "drawn by chance; {size}; {side}", 'big': "the game sets it off; {size}; {side}", 'small': "small news; {size}"}
rd = lambda f: [json.loads(l) for l in open(f'table/{f}.jsonl')]
def told(name): return [e for f in ('ideas/pairs', 'ideas/mixed', 'ideas/families', 'ideas/tierpairs', 'p100/pilot', 'p100/favour', 'p100/samples', 'p100/small') for e in rd(f)], (rd('p100/all') if name != 'all' else []) + (rd('p100/two-final') if name not in ('all', 'two') else []) + (rd('p100/three-final') if name not in ('all', 'two', 'three') else [])
TRIG = """The trigger, "needs": a list of one to three conditions, everything that must be true for this event to come up (read "The trigger" in your guide again). The seed gives the first; keep it, and add an extra one of your own whenever the story asks for it. Only these exist, because the game knows only these:
- a unit: its personality, body or temper, past, people, or a thrall's disposition; a newcomer or a year with us; its job at a building of ours, or no job this week; high or low spirits; a trainee; in this week's squad
- a pair: friends, best friends, rivals, sworn enemies, lovers, engaged, married, exes, siblings, parent and grown child; or one condition for each of the two
- the company: a building of ours stands (name it), something it has switched on; a good we have plenty of or are almost out of; a need of the mercs met or short; rich or nearly broke; famous; a holy day, a feast, a fight night; a season; the land around the fort (forest, mountains, desert, coast, marsh, snow, plains); captives in training; many thralls
- the quest: where, against whom, the weather, won or lost
- the factions: one trusts, honours, hates us or is owed by us; two of them in a war, a trade war, a cold war or an alliance
Never a trigger: man or woman, an old wound, two units at the same place. Always there, never named: walls, a gate, a yard, a hall with tables, bunks, a cellar, storerooms, a well, a cook at a fire, horses and wagons, a captain, guards, a healer. A good that the effect takes away needs no condition. The story uses nothing else of ours that the trigger does not name: no snow without winter, no priest without a Shrine. An event that names {A} or {B} always says what kind of unit each one is, never only "a merc"; a drawn event about nobody in particular may have an empty list.
Write each condition as a few plain words: "{A} is a craven merc", "{B} is a thrall", "winter", "our Guild Hall has a steward: {A}". For an event that the game sets off and for small news the list is what sets it off."""
size = lambda s: f"as rare as {s['own'].replace(' own', '')} own star, which differs" if s.get('own') else f"you give the star{': 4★ or 5★' if s['pick'].startswith('4') else ''}" if s.get('pick') else f"{s['star']}★"
join = lambda x: '; '.join(x) if isinstance(x, list) else (x or '')
def base(S):
    return ('This table mixes three kinds of event.\n- "drawn by chance": the week\'s event card. It has an effect.\n- "the game sets it off": the week\'s event card too, and it comes because of the thing named. What happened is plain in the words. It has an effect unless its line says no.\n- "small news": not the week\'s event. The newspaper prints one line, and a click opens the card. It brings nothing and costs nothing: never tell of a gain, a loss, a payment or a number that its line does not name. The text says plainly that this thing happened, and shows the one small moment of it that a player is glad to see.\n\nThe seeds:\n'
     + '\n'.join(f"{s['n']}. [{s['cat']}: {s['row']}] ({K[s['kind']].format(**s, size=size(s)).rstrip('; ')}; {s['cast']}). {s['seed']}" for s in S)
     + '\n\nA seed only says where to look and what brings the event; the idea is yours. It is the plain, natural thing such people would really do that day, for a reason that is in the words, so that one read is enough; and it makes a player glad they saw it. The story happens to us and the player sees it: the reason somebody joins, pays or helps is something that happens in the card. Where the seed gives a trait, a past, a people or a feeling, that is the cause of what happens, worked into the sentence. What a seed says of a faction or a place is only background: use one piece of it at most. The feel is a classic fantasy RPG.\n\nThe star: read "What the stars mean" in your guide again. Where a seed says that you give the star, think of the best idea first, whatever its size, and only then ask how big that story is and give it the star it has earned; most natural ideas are 1★ or 2★, and that is right. Where the star is given, find a story of that size. In small news a higher star is only a rarer moment, never a bigger one. The side is a guide: when the best idea wants the other, change it and write what it is.'
     + f"\n\nThis world has only these, never invent another (no giants, no dwarves, no gnomes, no other building of ours):\n- peoples: northerners, westerners, easterners, southerners (humans), wolfkin, catfolk, elves, dragonkin, orcs\n- personalities: {plan.PERS}\n- body and temper: strong, weak, tough, frail, nimble, clumsy, clever, dim, handsome or beautiful, ugly, tall, short, sharp-eyed, scarred, depressive, pessimist, optimist, sanguine\n- pasts: {plan.BACK}\n- a thrall's disposition: {plan.DISP}\n- our buildings: {', '.join(B)}\n\n"
     + TRIG + '\n\n{A} and {B} are units of ours, used only where the seed names them; everybody else is named by what they are (the cook, a trader). A recruit or a captive who comes to us is dealt by the game: the text says only what they were doing (a robber, a young fighter), never he or she, a name, a people or a skill. When our people are unnamed, call them our mercs, the squad, the guards; "our women" or "the men" only where the story turns on it. Everyone is an adult; no children anywhere. No merc dies. The thralls live in a hard world; most of their stories are hard, and a kindness is a small relief. Terror up is good for the player. A faction is named once and shows itself in its people and their manners.\n\nWhat an effect can be (as big as the story, and following plainly from it; not for small news):\n' + P.EFFECTS)
def before(name):
    """the full run: what earlier tables wrote for the same kinds of event and the same things, a line each, so that a later table tells other stories"""
    S = json.load(open(f'{D}{name}-deal.json')); key = lambda s: (s['row'], s.get('thing', '').split(' / ')[0] if s['row'] not in WIDE else ''); K = {key(s) for s in S}; out = {}
    for f in sorted(glob.glob(f'{D}{name[0]}[0-9][0-9]-deal.json')):
        t = f[len(D):-10]; done = next((x for x in ([f'{D}{t}-events.jsonl', f'{D}{t}-plan.jsonl'] if name[0] == 'f' else [f'{D}{t}.jsonl', f'{D}{t}-raw.jsonl']) if os.path.exists(x)), None)
        if t == name or not done: continue
        W = {s['n']: s for s in json.load(open(f))}
        for e in map(json.loads, open(done)):
            if (k := key(W[e['n']])) in K: out.setdefault(k, []).append(f"{e['needs'] or 'any week'}: {e['general']}" if name[0] == 'f' else f"{e['title']}: {e['text']}")
    if name[0] == 'f':
        for e in rd('p100/six-events'): 
            for k in K:
                if k[0] == e['row'] and (not k[1] or k[1].lower() in (e['needs'] + e['general']).lower()): out.setdefault(k, []).append(f"{e['needs'] or 'any week'}: {e['general']}")
    else:
        for e in rd('p100/five-final') + [{**x, 'row': 'A faction does something for us for the first time'} for x in rd('p100/favour')] + [{**x, 'row': x['group']} for x in rd('p100/small')]:
            for k in K:
                if k[0] == e['row'] and (not k[1] or k[1].split(' + ')[0].lower() in e['text'].lower()): out.setdefault(k, []).append(f"{e['title']}: {e['text']}")
    return '\n\nEarlier tables hold these already, for the same kinds of event. Yours are other ones; a loose likeness is no fault, and a plain natural story is worth more than an unusual one.\n' + '\n'.join(f"[{k[0]}{': ' + k[1] if k[1] else ''}]\n" + '\n'.join(f'- {x}' for x in v[-WIDEST:]) for k, v in out.items()) if out else ''
WIDE, WIDEST = {'Two factions start a conflict or an alliance', 'A conflict or an alliance ends', 'A building grows a step', 'A new building stands', 'We make something for the first time'}, 900
RUN = os.environ.get('EVD', '') == 'table/run/'
def near(name, C, top=110):
    """the older cards that share the most rare words with these: only they go to the reader who looks for real copies"""
    import collections, math, re
    old = [e for f in ('five-final', 'six-cards', 'favour', 'small') for e in rd(f'p100/{f}')]
    for f in sorted(glob.glob(f'{D}[fohk][0-9][0-9]*.jsonl')):
        t = f[len(D):]
        if not t.startswith(name) and (t.endswith('-cards.jsonl') or t[0] == 'o' and '-' not in t): old += map(json.loads, open(f))
    bag = lambda e: {w for w in re.findall(r'[a-z]{4,}', (e['title'] + ' ' + e['text']).lower())}; O = [bag(e) for e in old]; N = [bag(c) for c in C]; df = collections.Counter(w for b in O + N for w in b); n = len(O) + len(N); idf = {w: math.log(n / df[w]) for w in df}; size = lambda b: math.sqrt(sum(idf[w] ** 2 for w in b)) or 1; post = collections.defaultdict(list)
    for i, b in enumerate(O):
        for w in b: post[w].append(i)
    SO = [size(b) for b in O]; best = {}
    for b in N:
        s = collections.Counter(); z = size(b)
        for w in b:
            if df[w] < n / 8:
                for i in post[w]: s[i] += idf[w] ** 2
        for i, x in s.most_common(3): best[i] = max(best.get(i, 0), x / z / SO[i])
    return [old[i] for i, x in sorted(best.items(), key=lambda q: -q[1])[:top] if x > .22]
def tale(name):
    if RUN: return before(name)
    a, b = told(name); return '\n\nTold already, none of these moments comes again:\n' + '; '.join(dict.fromkeys(e['title'] for e in a)) + ('.\n\nThe last tables, whole, so that yours is another one:\n' + '\n'.join(f"- {e['title']}: {e['text']}" for e in b) if b else '')
VARY = 'A player reads all of these in one game, so vary the stories across the whole table: what happens, why, who does it, who comes, how it turns out, what it brings and how we come by it (made, found, won, traded, taken, saved, caught, as well as given in thanks), the time of day and the mood. When two feel alike, find another idea for one of them; the new one is just as plain and natural.'
def ideas(S, name):
    q = base(S) + tale(name) + '\n\nToday you only plan the table; the texts come later. For every seed give two different ideas, a and b, each in one plain sentence of 12 to 30 words: who does what, why, and what comes of it. ' + VARY + ' Read the whole plan through before you answer.\n\nOne JSON line a seed and nothing else:\n{"n":seed number,"a":"the idea","a_needs":["its trigger"],"a_star":1-5,"a_brings":"its effect, a few words, or empty","b":"the idea","b_needs":["its trigger"],"b_star":1-5,"b_brings":"its effect, or empty"}'
    return ask(P.SYS, q, 'medium')
def cards(S, I, name):
    q = (base(S) + '\n\nYour plan, two ideas for every seed:\n' + '\n'.join(f"{i['n']}a. {i['a']} [when: {join(i.get('a_needs'))}] [{i.get('a_star', '')}★ {i['a_brings']}]\n{i['n']}b. {i['b']} [when: {join(i.get('b_needs'))}] [{i.get('b_star', '')}★ {i['b_brings']}]" for i in I)
     + '\n\nNow take one idea for every seed and write its card. Take the one that makes the most sense on one read; between two good ones, the one least like the rest of the table. ' + VARY + ' When neither idea of a seed is good enough, write a better one.'
     + '\n\nThe text is 15 to 36 words, two or three short sentences of plain words; the last says plainly what came of it (a moment with no story may simply end). Say each step a reader needs to follow it. The words show the trigger as the reason. Then read each card once as a player who knows nothing: would these people do this, for this reason? Is it clear what happened and what came of it?'
     + '\n\nThe sprites: small animated figures of our units stand in front of the picture, and there are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items())
     + '\n\nOne JSON line a card, every seed once, in order, and nothing else:\n{"n":seed number,"from":"a, b or new","star":1-5,"side":"good or bad, empty for small news or no effect","needs":["the trigger: one to three conditions, a few words each"],"title":"two to five words, what happened","text":"the text","effect":"one or two from the list, a few words; empty for small news","sprites":{"A":"walk"} for each unit the text names, {"all":"work"} when our people are in it but unnamed, {} when none of ours are in it}')
    return ask(P.SYS, q, 'medium')
if __name__ == '__main__':
    name = sys.argv[1]; S = json.load(open(f'{D}{name}-deal.json')); t0 = time.time(); w = lambda f, x: open(f'{D}{name}-{f}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in x))
    t, k = ideas(S, name); I = lines(t); w('ideas', I); print('ideas', len(I), 'of', len(S), k, 'tokens', round(time.time() - t0), 's', flush=True); assert {i['n'] for i in I} == {s['n'] for s in S}
    t, k = cards(S, I, name); E = [dict(e, needs=join(e.get('needs'))) for e in lines(t)]; w('raw', E); print('cards', len(E), 'of', len(S), k, 'tokens', round(time.time() - t0), 's')
