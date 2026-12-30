# E-0553, D-1103 point 3979: the second try. Events with one or two weak stories get those stories written again, then a fresh reader marks all four.
# RUN=1 python3 swap3.py write JOBS | judge JOBS | count
import sys, collections
import swap as S, swap2 as X, llm, guide
E, T = S.E, X.T; Z = collections.Counter; st = lambda r: sorted(r['stories'], key=lambda x: x['v'])
def weak():
    F, J = X.fits(), X.judged(); return sorted(((F[i], J[i]) for i in F if i in J and 1 <= sum(m < 4 for m in J[i]['marks']) <= 2), key=lambda p: (E[p[0]['id']]['side'], E[p[0]['id']]['star'], p[0]['id']))
TASK = '''

Your task now: a strict reader has marked new versions of these stories from 1 to 5. Write again only the stories marked 3 or less, so that a stranger who reads the new text beside the old picture finds that it makes perfect sense. The outcome stays the same for all four stories. The usual faults: the outcome is tacked on at the end instead of following from what happened; the picture shows a prize or a loss that the text leaves out; the size is wrong; people do something nobody would do. Often the cure is to change the middle of the story and not only its last sentence. What the old picture shows must still be true. If a story cannot be made perfect with this outcome, answer {"id":"..","to":"no"}; that is a good answer.'''
def write(jobs):
    P = weak(); B = [P[i:i+15] for i in range(0, len(P), 15)]; print(len(P), 'weak', len(B), 'calls', flush=True)
    def tell(r, j):
        e = E[r['id']]; s = e['star']
        return f"{r['id']} | {s} stars: {S.SIZE[s]} | when: {e.get('needs') or 'any week'} | the outcome: {r['to']}: {X.mean(r['to'], s)} ({r.get('what')})" + (f"; and {r['second']}" if r.get('second') else '') + f"\n  the reader: {j.get('worst')}\n" + '\n'.join(f"  {c['v']}. mark {m}{' WRITE AGAIN' if m < 4 else ''}. {n['title']}: {n['text']}\n     the picture was drawn from: {c['title']}: {c['text']}" for c, n, m in zip(e['cards'], st(r), j['marks']))
    def f(L):
        side = E[L[0][0]['id']]['side']
        q = 'One JSON line for EVERY event, in order: {"id":"..","stories":[{"v":2,"title":"..","text":"the whole new text"}]} with only the stories to write again, or {"id":"..","to":"no"}.\n\n' + '\n\n'.join(tell(*p) for p in L)
        return llm.ask(guide.text() + '\n\n---\n' + (S.ROLE if side == 'good' else X.BADROLE) + X.MORE + TASK, q, 'medium')[0]
    S.run('write3', B, f, jobs)
def fits():  # the whole event with its weak stories replaced
    W = {r['id']: (r, j) for r, j in weak()}; F = {}
    for n in S.got('write3'):
        if n.get('id') not in W or not n.get('stories'): continue
        r, j = W[n['id']]; new = {x['v']: x for x in n['stories']}
        if all(v in new for v, m in enumerate(j['marks'], 1) if m < 4): F[n['id']] = {**r, 'stories': [new.get(s['v'], s) if j['marks'][s['v']-1] < 4 else s for s in st(r)]}
    return F
def judge(jobs):
    F = [r for i, r in sorted(fits().items())]; B = [F[i:i+12] for i in range(0, len(F), 12)]; print(len(F), 'to judge', len(B), 'calls', flush=True)
    J = S.JUDGE + '\nAlso 3 or less: the text says "this week" though the outcome lasts longer, or the other way round; people act as nobody would; the four stories do not all bring the same outcome.'
    f = lambda L: llm.ask(J, '\n\n'.join(f"{r['id']} | {E[r['id']]['star']} stars: {S.SIZE[E[r['id']]['star']]} | when: {E[r['id']].get('needs') or 'any week'} | the outcome: {r['to']}: {X.mean(r['to'], E[r['id']]['star'])} ({r.get('what')})" + (f"; and {r['second']}" if r.get('second') else '') + '\n' + '\n'.join(f"  {c['v']}. {n['title']}: {n['text']}\n     drawn from: {c['title']}: {c['text']}" for c, n in zip(E[r['id']]['cards'], st(r))) for r in L), 'medium', writes=False)[0]
    S.run('judge3', B, f, jobs)
def passed():  # every event whose four stories all have a 4 or 5, from either try
    F, J = X.fits(), X.judged(); P = {i: {**r, 'marks': J[i]['marks'], 'try': 1} for i, r in F.items() if i in J and min(J[i]['marks']) >= 4}; G = fits()
    for r in S.got('judge3'):
        if len(r.get('marks', [])) == 4 and r['id'] in G and min(r['marks']) >= 4: P[r['id']] = {**G[r['id']], 'marks': r['marks'], 'try': 2}
    return P
def count():
    P = passed(); print('weak', len(weak()), 'written again', len(fits()), 'pass', len(P), Z(p['try'] for p in P.values())); print(sorted(Z((E[i]['side'], E[i]['star']) for i in P).items()))
if __name__ == '__main__': dict(write=lambda: write(int(sys.argv[2])), judge=lambda: judge(int(sys.argv[2])), count=count)[sys.argv[1]]()
