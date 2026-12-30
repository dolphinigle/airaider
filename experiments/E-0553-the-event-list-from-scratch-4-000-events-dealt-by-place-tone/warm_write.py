"""760 heartwarming events (D-1103 point 3853): 500 of 1★, 200 of 2★, 50 of 3★, 10 of 4★; one that needs a thrall to about 3.5 without. The writer, the readers and the mending of the main list (six.py, six_check.py), with one rule more and one reader more.
python3 warm_write.py deal                              -> table/run/h00-deal.json (the pilot, 9), h01.. (about 94 each)
RUN=1 EVD=table/run/ python3 warm_write.py run h00      writes, checks and mends one table; goes on after a stop
python3 warm_write.py show h00 | count"""
import collections, glob, json, os, random, re, sys
os.environ.setdefault('EVD', 'table/run/')
from concurrent.futures import ThreadPoolExecutor
D = 'table/run/'; C = collections.Counter; rd = lambda f: [json.loads(l) for l in open(f)]
import plan
# ---- the deal
AN = lambda x: ('an ' if x[0].lower() in 'aeiou' else 'a ') + x
PERS = {p.lower(): 1 for p in plan.PERS.split(', ') if p != 'Cruel'}; PERS['kind'] = .4  # kind ones are more than half heartwarming already
PAST = {p.lower(): 1 for p in plan.BACK.split(', ') if p != 'Mercenary'}
PEOPLE = {p: 1 for p in ('northerner', 'westerner', 'easterner', 'southerner', 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc')}
BODY = {b: 1 for b in ('strong', 'weak', 'tough', 'frail', 'nimble', 'clumsy', 'clever', 'dim', 'handsome or beautiful', 'ugly', 'tall', 'short', 'sharp-eyed', 'scarred')}; TEMPER = {t: 1 for t in ('depressive', 'pessimist', 'optimist', 'sanguine')}
DISPO = {**{d: 1 for d in ('fearful', 'cheerful survivor', 'defiant', 'dramatic', 'longing', 'charmer', 'earnest worker', 'obsessive', 'resentful', 'content in slavery', 'schemer', 'docile', 'cold', 'devoted', 'shy', 'perfectly trained', 'resigned', 'unruffled', 'serene', 'enduring', 'protector', 'still in charge', 'repentant', 'seasoned', 'oathbound')}, **{d: .4 for d in ('menacing', 'gagged obedient', 'gagged defiant', 'violent', 'broken will', 'blind loyalty', 'masochistic', 'brainwashed', 'snitch')}}
LAND = ['forest', 'jungle', 'marsh', 'taiga', 'tundra', 'desert', 'savanna', 'plains', 'hills', 'mountains', 'riverlands', 'waterside', 'volcanic land', 'wasteland']; SEASON = ['spring', 'summer', 'autumn', 'winter']
BOND = ['siblings', 'a parent and a grown child', 'best friends', 'friends', 'married', 'engaged', 'lovers', 'rivals', 'exes', 'sworn enemies']; LIFE = ['a newcomer', 'a year with us today', 'in low spirits', 'in high spirits', 'without a job this week', 'the only one of their people here']
#            one, two, tie, life, world, merc+thrall, two thralls, one thrall
N = {1: (140, 160, 20, 20, 50, 60, 30, 20), 2: (60, 65, 10, 6, 15, 26, 12, 6), 3: (17, 17, 3, 0, 2, 8, 3, 0), 4: (5, 3, 0, 0, 0, 2, 0, 0)}; BAD = {1: .25, 2: .25, 3: .2, 4: 0}
class Bag:  # deals a list evenly by weight: whoever is furthest behind comes next
    def __init__(s, w, r): s.w, s.n, s.r = w, C(), r
    def __call__(s): k = min(s.w, key=lambda k: ((s.n[k] + 1) / s.w[k], s.r.random())); s.n[k] += 1; return k
def deal():
    assert not glob.glob(D + 'h*-plan.jsonl'), 'the writing has started: the deal stays'
    r = random.Random(3853); bag = {k: Bag(w, r) for k, w in dict(personality=PERS, past=PAST, people=PEOPLE, body=BODY, temper=TEMPER, dispo=DISPO, tpast=PAST, tbody=BODY, tpeople=PEOPLE, land=dict.fromkeys(LAND, 1), season=dict.fromkeys(SEASON, 1), bond=dict.fromkeys(BOND, 1), life=dict.fromkeys(LIFE, 1), mk=dict(personality=40, past=33, people=12, body=10, temper=5), tk=dict(dispo=65, tpast=12, tbody=13, tpeople=10)).items()}
    def merc():
        k = bag['mk'](); x = bag[k](); say = {'past': 'a merc who is a freed thrall' if x == 'freed thrall' else f'a merc who was {AN(x)}'}.get(k, f'{AN(x)} merc'); return k, x, say
    def thrall():
        k = bag['tk'](); x = bag[k](); return k, x, {'dispo': f'a thrall whose disposition is "{x}"', 'tpast': f'a thrall who was {AN(x)}'}.get(k, f'{AN(x)} thrall')
    S = []
    for star, n in N.items():
        L = []; add = lambda cat, row, cast, seed, thing: L.append(dict(kind='drawn', cat=cat, row=row, star=star, side='good', cast=cast, seed=seed, pick='', own='', thing=thing))
        for _ in range(n[0]): k, x, s = merc(); add("One unit's own nature", dict(personality='Personality', past='What they were before', people='Two traits together', body='Body and looks', temper='Temper')[k], '{A} a merc', f'{s[0].upper()}{s[1:]}. That is the cause.', x)
        for _ in range(n[1]): k, x, s = merc(); add('Two units', 'Two mercs, any mix that makes a good story', '{A} a merc, {B} a merc', f'Two mercs: one is {s}. Choose one thing about the other from the lists, the one that makes the truest story when these two meet.', x)
        for _ in range(n[2]): x = bag['bond'](); add('Two units', 'What two units are to each other', '{A} a merc, {B} a merc', f'Two mercs who are {x}. That is the cause.', x)
        for _ in range(n[3]): x = bag['life'](); add("One unit's own nature", 'Where they are in life', '{A} a merc', f'A merc who is {x}. That is the cause.', x)
        for i in range(n[4]):
            sea = i % 2; x = bag['season' if sea else 'land'](); w = f'{x[0].upper()}{x[1:]}.' if sea else f'Our fort stands in the {x}.' if x != 'waterside' else 'Our fort stands by the water.'
            if i % 4 < 2: add('Anybody, any week', 'In each season (4 seasons × 2)' if sea else 'The land around the fort', 'nobody named', w + ' It is what brings people close or lets them be good to each other.', x)
            else: k, y, s = merc(); add('Anybody, any week', 'In each season (4 seasons × 2)' if sea else 'The land around the fort', '{A} a merc', f'{w} And {s}. Both are needed for what happens.', x)
        for i in range(n[5]):
            if i % 2: k, x, s = thrall(); add('Two units', "A merc and a thrall, by the thrall's disposition" if k == 'dispo' else 'A merc and a thrall, any mix', '{A} a merc, {B} a thrall', f'A merc and a thrall: the thrall, {{B}}, is {s}. Choose one thing about the merc from the lists.', x)
            else: k, x, s = merc(); add('Two units', "A merc and a thrall, by the merc's personality" if k == 'personality' else 'A merc and a thrall, any mix', '{A} a merc, {B} a thrall', f'A merc and a thrall: the merc, {{A}}, is {s}. Choose one thing about the thrall from the lists.', x)
        for _ in range(n[6]): k, x, s = thrall(); add('Two units', 'Two thralls, any mix', '{A} a thrall, {B} a thrall', f'Two thralls: one is {s}. Choose one thing about the other from the lists.', x)
        for _ in range(n[7]): x = bag['dispo'](); add('The thralls', 'One thrall, by disposition', '{A} a thrall', f'A thrall whose disposition is "{x}". That is the cause.', x)
        assert len(L) == sum(n); r.shuffle(L)
        for s in L[:round(len(L) * BAD[star])]: s['side'] = 'bad'
        S += L
    r.shuffle(S); want = [(1, 'good', '{A} a merc', 'proud'), (1, 'good', '{A} a merc, {B} a merc', 'lazy'), (1, 'bad', '{A} a merc, {B} a merc', None), (1, 'good', 'nobody named', 'winter'), (1, 'good', '{A} a merc, {B} a thrall', None), (2, 'good', '{A} a merc', None), (2, 'bad', '{A} a thrall, {B} a thrall', None), (3, 'good', '{A} a merc, {B} a merc', None), (4, 'good', '{A} a merc', None)]; P = []
    for st, sd, ca, th in want: x = next((s for s in S if (s['star'], s['side'], s['cast']) == (st, sd, ca) and th in (None, s['thing'])), None) or next(s for s in S if (s['star'], s['cast']) == (st, ca) and s['side'] == sd); S.remove(x); P.append(x)
    S.sort(key=lambda s: s['star']); T = [S[i::8] for i in range(8)]
    for name, t in [('h00', P)] + [(f'h{i:02d}', t) for i, t in enumerate(T, 1)]:
        if name != 'h00': r.shuffle(t)
        json.dump([{**s, 'n': n} for n, s in enumerate(t, 1)], open(f'{D}{name}-deal.json', 'w'), indent=0, ensure_ascii=False)
    A = P + S; print(len(A), 'seeds;', 'stars', C(s['star'] for s in A), 'sides', C(s['side'] for s in A), 'thrall', sum('thrall' in s['cast'] for s in A), [len(t) for t in T]); [print(s['star'], s['side'], s['cast'], '|', s['seed']) for s in P]
# ---- the one rule more
WARM = '''

EVERY EVENT OF THIS TABLE IS HEARTWARMING. The player reads it and feels warm inside, because somebody is good to somebody, or two people are close: comfort, gratitude, friendship, family, a reunion, somebody taken care of, somebody made welcome, loyalty, forgiveness, an animal loved.
- The trait is the reason for the good deed, and it is that person's own way of being good. A proud merc is good in a proud way, a lazy one in a lazy way, a greedy, stubborn or hot-tempered one in theirs; a former trade does what only that trade would think of. Nobody turns into another person, and nobody is good only because they are "kind": when you choose the trait of the other one, "kind" is the last choice, it is told very often already.
- What is done is one small, plain, useful thing that people really do, and the other one needed it. Show the deed and what it did. Never say that it was kind, touching or that hearts were warmed; no speech, no wise saying, no tears on order, no hug to end the story; it ends on a plain fact.
- It is not a joke and not a gag, though people may laugh and tease each other. It is not a business: a present given as payment, a good price or a job well done is not heartwarming in itself.
- Told very often already, so that at most one story in twenty uses any one of them: soup or bread for a hungry one, sitting beside a sick bed, a blanket or a cloak for a cold one, bandaging a hand, a sad one cheered up with a song or a joke, somebody new shown around.
- "bad" means that the good deed cost US something and nobody is sorry: what we gave away, the work left undone, the night without sleep. The heart of the story stays warm.
- THE STORY ENDS ON THE PEOPLE, never on a profit. The last sentence shows the one who was helped, or the two together, and the effect is already in it. So choose the effect LAST, and only one that the kindness itself plainly is or costs: the good that was given away, cooked, made or shared; a present that somebody brings back out of love; rest, sleep, a bath, clothes, a warm room (a need met for free this week); a day's work left undone for somebody; two who become friends or lovers; Morale up. Those last two together are at most half of the table, and goods and needs are most of the rest. "Works more", XP, gold, a recruit or a relic only where it is the heart of the story itself: somebody stays with us because of how they were treated; an old teacher passes on what he knows to one he is fond of. Never add it as a payoff: "and learned to climb", "and gets more done now", "and gave us a relic" spoil the story.
- When a trait gives only a forced story, take another one from the same list, name it in the trigger, and write the plain, true one instead.
- A thrall's world stays hard, and the good in it is small and real: between two thralls, or from a merc, or from a thrall to a merc. A thrall is never freed, never paid and never told how good we are. The guards look away at most. The last sentence stays with the two of them; never end on more work out of a thrall, and "they fear us less" only where the story is about just that.
- A bigger star is a bigger deed: at 1★ a small thing on an ordinary day; at 2★ one that people talk about at supper; at 3★ somebody risks or gives up a lot for somebody; at 4★ a whole city, a ruler or a creature of legend is moved by it, and there too it is about two people one can see and care for, not about a clever invention.
- The thrall dispositions of today, for the lists above ("captured noble" and "willing" are gone): ''' + ', '.join(DISPO) + '.'
def told(name):  # the heartwarming happenings the game has for the traits of this table, one line each
    import warm; T = warm.tags(); S = json.load(open(f'{D}{name}-deal.json')); W = {s['thing'].split(' or ')[0].replace('volcanic land', 'volcanic') for s in S}; out = []
    for e in rd('table/final/four.jsonl'):
        if sum(T.get(f"{e['id']}-{c['v']}", 0) == 2 for c in e['cards']) >= 2 and any(w.get('is') in W for w in e['when']): out.append(f"{e['needs']}: {e['general']}")
    for f in sorted(glob.glob(D + 'h??-plan.jsonl')):
        if name not in f: out += [f"{p['needs']}: {p['general']}" for p in rd(f)]
    return '\n\nThe game has these happenings already. Yours are other ones; a loose likeness is no fault, and a plain natural story is worth more than an unusual one.\n' + '\n'.join('- ' + x for x in dict.fromkeys(out)) if out else ''
HEART = '''Small stories from the newspaper of a mercenary company in a fantasy game. All of them are meant to be heartwarming: the player feels warm inside, because somebody is good to somebody or two people are close. Judge each strictly by itself:
"warm": 1 to 5; 5 = I felt it, and I believed these people; 3 = nice, but it is really about something else (a joke, work, a trade, a win); 1 = not at all.
"fault": "" or, under 20 words, what spoils it: sentimental or preachy, a speech, a saying, a gag at the end, a deed nobody would really do, a trait that has nothing to do with the deed, or unclear.
One JSON line a story and nothing else: {"n":11,"warm":5,"fault":""}

'''
def setup():
    import six, six_check, four_check as K; from llm import ask, lines
    import types; six.fcntl = types.SimpleNamespace(flock=lambda *x: None, LOCK_EX=0)  # small tables planned side by side; twins are caught by the readers and by near()
    for m in (six, six_check, K): b = m.base; m.base = (lambda b: lambda S: b(S) + WARM)(b); m.tale = told
    was = K.faults
    def faults(Cs, W, PL, titles):
        def heart(i): return lines(ask('You are an honest reader of a fantasy game. Answer only with JSON lines.', HEART + '\n'.join(f"{c['n'] * 10 + c['v']}. [{PL[c['n']]['needs'] or 'any week'}] {c['title']}: {c['text']}" for c in Cs[i::3]), 'medium', writes=False)[0])
        with ThreadPoolExecutor(4) as ex: h = [ex.submit(heart, i) for i in range(3)]; X, R = was(Cs, W, PL, titles); H = {x['n']: x for f in h for x in f.result() if 'n' in x}
        for c in Cs:
            x = H.get(c['n'] * 10 + c['v'], {}); c['warm'] = x.get('warm')
            if x.get('warm', 5) < 4: X.setdefault((c['n'], c['v']), []).append(f"not heartwarming enough for a reader ({x['warm']} of 5): {x.get('fault') or 'its heart is something else'}")
        print('   heartwarming 4 or 5:', sum((x.get('warm') or 0) >= 4 for x in H.values()), 'of', len(H), flush=True); return X, R
    K.faults = faults; return six, K
def run(name):
    six, K = setup(); assert os.environ.get('RUN'), 'RUN=1'
    if not os.path.exists(f'{D}{name}-raw.jsonl'): six.run(name, 2)
    if not os.path.exists(f'{D}{name}-events.jsonl'): K.run(name, 2)
def show(name):
    E = {e['n']: e for e in rd(f'{D}{name}-events.jsonl')}; n = None
    for c in rd(f'{D}{name}-cards.jsonl'):
        if c['n'] != n: n = c['n']; e = E[n]; print(f"\n{n}. {e['star']}★ {e['side']} [{e['needs'] or 'any week'}] [{e['effect']}] {e['general']}")
        print(f"   {c['v']} {c.get('read')} {c['title']}: {c['text']}", '!! ' + '; '.join(c['left']) if c.get('left') else '')
if __name__ == '__main__': dict(deal=deal, run=run, show=show)[sys.argv[1]](*sys.argv[2:])
