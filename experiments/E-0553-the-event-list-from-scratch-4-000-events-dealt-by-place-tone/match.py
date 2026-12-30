# E-0553: python3 match.py bonds | read JOBS | show   (friends or lovers never alone from 3 stars up; does the reward of every other event from 3 stars up follow from its story)
import json, sys, swap2 as X, swap as S, llm, guide
E = S.E
def bonds():
    L = [e for e in E.values() if e['star'] >= 3 and {d['t'] for d in e['does']} == {'bond'}]; print(len(L))
    names = [n for n in X.short('good', 3)[0]] + ['Morale up']
    q = 'In each of these events two people become friends or lovers. That stays, but it may not be the only reward of so big an event: add a second reward that follows by itself from the same deed. Choose from:\n' + '\n'.join(f'- {n}: {X.mean(n, 3)}' for n in names) + '\n\nOne JSON line an event. {"id":"..","to":"no"} when nothing follows by itself in all four stories. Else {"id":"..","to":"the added reward\'s name","what":"..","stories":[{"v":1,"title":"..","text":"the whole new text, still saying that they are friends or lovers now"}, ... all four]}\n\n' + '\n\n'.join(map(S.tell, L))
    r, _ = llm.ask(guide.text() + '\n\n---\n' + S.ROLE + X.MORE, q, 'medium'); open('raw/swap/bonds.txt', 'w').write(r)
    for x in llm.lines(r): print(x['id'], x['to'], x.get('what')); [print('    ', s['title'], ':', s['text']) for s in x.get('stories') or []]
def pool(): return sorted((e for e in E.values() if e['star'] >= 3 and not any(d['t'] == 'good' for d in e['does'])), key=lambda e: (e['star'], e['id']))
def read(jobs):
    P = pool(); B = [P[i:i+30] for i in range(0, len(P), 30)]; print(len(P), len(B), flush=True)
    Q = '''You check events of a game. Each has four short stories and one effect, which the player gets. Report an event when, in any of its four stories, the effect does not follow from the text: the text never says it, says something else, brings it to somebody else than the effect does, or its size is far off (the stars: 3 a real gain or loss, 4 rare and huge, 5 the biggest thing of the year). Amounts and weeks need not stand in the text, but "this week" is wrong when the effect says that it lasts longer. Report only real mismatches, not matters of taste. One JSON line for each such event, nothing for the others: {"id":"..","versions":[..],"fault":"..","serious":1-5}'''
    S.run('match', B, lambda L: llm.ask(Q, '\n\n'.join(map(S.tell, L)), 'medium', writes=False)[0], jobs)
def show():
    R = sorted((r for r in S.got('match') if r.get('id') in E), key=lambda r: -r['serious']); print(len(pool()), 'read', len(R), 'marked')
    for r in R: e = E[r['id']]; print(f"\n{r['serious']} {r['id']} {e['star']}* {e['side']} | {e['effect']} | {r['versions']} {r['fault']}"); [print('   ', c['v'], c['text']) for c in e['cards'] if c['v'] in r['versions'] and r['serious'] >= 3]
dict(bonds=bonds, read=lambda: read(int(sys.argv[2])), show=show)[sys.argv[1]]()
