# E-0553, D-1103 point 3979: goods (and other over-common rewards) of finished random events become other rewards; the picture stays, the words change.
# RUN=1 python3 swap2.py write JOBS | judge JOBS | count      (the first reading of the good 1 and 2 star events: swap.py)
import json, os, sys, collections, random
import swap as S, llm, guide
T, E = S.T, S.E; O = 'raw/swap/'; Z = collections.Counter
ONE = {s: 'for this one week' for s in range(1, 6)}; W = {1: 'this week', 2: 'this week', 3: 'for two weeks', 4: 'for three weeks', 5: 'for many weeks'}
LAST = dict(output=W, need={1: 'this week', 2: 'this week', 3: 'this week', 4: 'for two weeks', 5: 'for a month'}, work=W, moon={2: 'this week', 3: 'for two weeks', 4: 'for three weeks', 5: 'for a month'})
def mean(name, s):
    out, need, work, moon = (LAST[k].get(s, 'this week') for k in ('output', 'need', 'work', 'moon'))
    M = dict(S.MEAN); M.update({'Somebody works more': f'{{A}}, {{B}}, the mercs, the thralls or everybody get more work done {work}', 'A building makes more': f'one named building of the fort makes more {out}', 'A need met free': f'one need of all mercs or all thralls costs nothing {need}',
     'Gold lost': 'we lose gold: stolen, paid, spent, or not earned', 'Somebody works less': f'{{A}}, {{B}}, the mercs, the thralls or everybody get less work done {work}', 'A building makes less': f'one named building of the fort makes less {out}', 'A need used up faster': f'the goods of one need (food, drink, washing, clothes, medicine, leisure...) are used up faster {need}',
     'Morale down': "somebody's or everybody's Morale goes down", 'Two become rivals': '{A} and {B} become rivals', 'Terror down': 'the thralls fear us less', 'Captives trained later': 'the captives in training take longer to obey', "This week's quest pays less": "the pay for this week's quest is lower", 'Favour down': 'one of the nine factions likes us less',
     'Dread Fog effect: squad at half health, double pay': f'our squad starts its fights worn out, sick or hurt {moon}, and clients pay double for it (the story must give a reason for both)', 'Blood Moon effect: stronger foes, higher pay': f'the enemies on our quests are stronger {moon}, and clients pay more for it (the story must give a reason for both)', 'A land in danger': f'in one kind of land the enemies are stronger {moon}, and quests there pay more'})
    return M[name]
NAMES = {(k, n) for n, k in ()}
def short(side, s):  # what a star has too little of, the largest gap first
    R = [(r[6][s-1] - r[1][s-1], r[0]) for r in T.D[side] if r[4][s-1]]; return [n for g, n in sorted(R, reverse=True) if g > 0], [n for g, n in R if g <= 0 and not n.startswith('Goods')]
has = lambda e, t, by: any(d['t'] == t and d.get('by') == by for d in e['does'])
def pools():
    first = {r['id'] for f in sorted(os.listdir(O + 'propose')) if f.endswith('.txt') and int(f[:3]) < 55 for r in llm.lines(open(O + 'propose/' + f).read()) if r.get('id') in E}
    good = [e for e in T.R if e['side'] == 'good']; bad = [e for e in T.R if e['side'] == 'bad']
    work = [e for e in bad if e['star'] == 1 and has(e, 'work', 'down')]; random.Random(5).shuffle(work)
    return dict(good=[e for e in good if has(e, 'good', 'up') and e['id'] not in first] + [e for e in good if e['star'] >= 4 and has(e, 'gold', 'up') and not has(e, 'good', 'up')],
                bad=[e for e in bad if has(e, 'good', 'down')] + [e for e in bad if e['star'] == 4 and has(e, 'gold', 'down') and not has(e, 'good', 'down')] + work[:75])
MORE = '''

How long it lasts matters: write "this week" only when the reward below says this week; otherwise say it plainly in words ("for the next two weeks", "for a month"). A story may bring two rewards when both follow by themselves; then name the first in "to" and the other one in "second". A building must be one that the trigger or the story already names in {braces}; keep the braces. Keep every {A} and {B}. Vary the closing sentences: never the same one twice in an event, and avoid stock endings such as "our food lasts longer this week".'''
BADROLE = S.ROLE.replace('so that they bring another reward', 'so that they bring another bad outcome instead of losing goods').replace('The new reward must', 'The new outcome must').replace('and the new reward would be', 'and the new outcome would be').replace('must bring the same reward', 'must bring the same outcome').replace('when the reward needs', 'when the outcome needs') + '''

Losing goods often is the small sign of a bigger trouble: a burst pipe, a fire, a flood or thieves stop a building; spoiled stores or hungry guests make a need cost more; an insulted envoy or a broken deal costs a faction's favour; goods that were meant for the client, a late or drunken squad, or a damaged load lower the quest's pay; a bad meal, a cold night or a wild feast wears out the squad; weapons, armour or news in the wrong hands make the enemies stronger. Goods that are gone in the picture may stay gone in the words; the outcome is what the player pays.'''
def write(jobs):
    P = pools(); B = []
    for side, L in P.items():
        for s in range(1, 6): X = sorted((e for e in L if e['star'] == s), key=lambda e: e['id']); B += [(side, s, X[i:i+20]) for i in range(0, len(X), 20)]
    print({k: len(v) for k, v in P.items()}, len(B), 'calls', flush=True)
    def f(b):
        side, s, L = b; need, rest = short(side, s); say = lambda X: '\n'.join(f'- {x}: {mean(x, s)}' for x in X)
        q = f'''Outcomes we have far too few of, the scarcest first; take the one that makes the most perfect sense:\n{say(need)}\n\nOthers, only when none of the first fits perfectly:\n{say(rest)}\n\nAnswer with one JSON line for EVERY event, in order. No change possible: {{"id":"..","to":"no"}}. Possible: {{"id":"..","to":"the name exactly as above","second":"" ,"what":"the outcome in a few words, with who, which building, need or faction","also":["other names of both lists that would make just as perfect sense"],"stories":[{{"v":1,"title":"..","text":"the whole new text"}}, ... all four]}}. Keep the title unless it no longer fits.\n\n''' + '\n\n'.join(map(S.tell, L))
        return llm.ask(guide.text() + '\n\n---\n' + (S.ROLE if side == 'good' else BADROLE) + MORE, q, 'medium')[0]
    S.run('write2', B, f, jobs)
def fits():
    F = {}
    for i, r in S.fits().items():
        if E[i]['star'] <= 2: F[i] = r
    for r in S.got('write2'):
        e = E.get(r.get('id'))
        if e and r.get('to') in T.WANT[e['side']] and len(r.get('stories') or []) == 4 and not r['to'].startswith('Goods'): F[r['id']] = r
    return F
def judge(jobs):
    F = sorted(fits().values(), key=lambda r: r['id']); B = [F[i:i+12] for i in range(0, len(F), 12)]; print(len(F), 'to judge', len(B), 'calls', flush=True)
    J = S.JUDGE + '\nAlso 3 or less: the text says "this week" though the outcome lasts longer, or the other way round; people act as nobody would; the four stories do not all bring the same outcome.'
    f = lambda L: llm.ask(J, '\n\n'.join(f"{r['id']} | {E[r['id']]['star']} stars: {S.SIZE[E[r['id']]['star']]} | when: {E[r['id']].get('needs') or 'any week'} | the outcome: {r['to']}: {mean(r['to'], E[r['id']]['star'])} ({r.get('what')})" + (f"; and {r['second']}" if r.get('second') else '') + '\n' + '\n'.join(f"  {c['v']}. {n['title']}: {n['text']}\n     drawn from: {c['title']}: {c['text']}" for c, n in zip(E[r['id']]['cards'], sorted(r['stories'], key=lambda x: x['v']))) for r in L), 'medium', writes=False)[0]
    S.run('judge2', B, f, jobs)
def judged(): return {r['id']: r for r in S.got('judge2') if len(r.get('marks', [])) == 4}
def count():
    F, J = fits(), judged(); P = pools(); print('read', 1292 + sum(map(len, P.values())), 'written', len(F), 'judged', len(set(F) & set(J))); ok = [i for i in F if i in J and min(J[i]['marks']) >= 4]
    print('pass', len(ok), 'by side and star', sorted(Z((E[i]['side'], E[i]['star']) for i in ok).items())); print('marks', sorted(Z(min(J[i]['marks']) for i in F if i in J).items()))
    C = Z((E[i]['side'], F[i]['to'], E[i]['star']) for i in ok)
    for side in ('good', 'bad'):
        for r in T.D[side]: print(f'{side:4} {r[0][:28]:28}', 'pass', [C[side, r[0], s] for s in range(1, 6)], 'has', r[1], 'target', r[6])
if __name__ == '__main__': dict(write=lambda: write(int(sys.argv[2])), judge=lambda: judge(int(sys.argv[2])), count=count)[sys.argv[1]]()
