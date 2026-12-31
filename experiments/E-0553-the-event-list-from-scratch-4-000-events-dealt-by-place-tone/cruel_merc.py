"""Merc against thrall: only a Cruel merc is cruel (the designer, 2026-12-31). Which tagged stories have another merc do it? RUN=1 python3 cruel_merc.py -> table/cruel/merc.json"""
import collections, concurrent.futures as cf, json, re
import cruel
from llm import ask, lines
S = cruel.stories(); T = json.load(open('table/cruel/tags.json')); X = json.load(open('table/cruel/out.json')); C = collections.Counter
wh = lambda e, t: {w['u']: w.get('is') for w in e.get('when') or [] if w.get('t') == t and w.get('u')}
def merc(e):  # the merc's letters that are not Cruel
    k = wh(e, 'kind'); c = {w['u'] for w in e.get('when') or [] if w.get('is') == 'cruel' and w.get('u')}; return [u for u in 'AB' if '{%s}' % u in str(e['cards']) and k.get(u) != 'thrall' and u not in c and k.get(u) != 'captive']
L = [i for i in T if i in S and merc(S[i][0])]
Q = '''Each story is from a fantasy game about a company of mercenaries with thralls (slaves) and captives. Given: who the characters are. Does the named MERC (not a thrall, not a nameless guard) do something cruel or unkind to a thrall or captive, on purpose or by selfishness or carelessness that makes them suffer?
"does": "yes" (the merc makes a thrall or captive suffer), "light" (a tease, a scolding, a fair small punishment, a harmless trick), "no" (somebody else does it, or the merc helps, or nobody suffers)
"why": the one word for what makes the merc do it in this story: greedy, lazy, pious, hot-tempered, jailer, officer, job, dutiful, joking and so on; "cruel" only if the story itself calls the merc cruel
One JSON line for every story, nothing else: {"id":"e0006-2","does":"yes","why":"greedy"}

'''
def one(b): return [x for x in lines(ask('You sort short stories. Answer only with JSON lines.', Q + '\n'.join(f"{i} | {S[i][0].get('needs')} | {S[i][1]['title']}: {S[i][1]['text']}" for i in b), 'low', model='sonnet', writes=False)[0]) if x.get('id') in b and x.get('does') in ('yes', 'light', 'no')]
def read(_):
    R = {}
    for _ in range(3):
        M = [i for i in L if i not in R]
        with cf.ThreadPoolExecutor(6) as p:
            for xs in p.map(one, [M[k:k + 50] for k in range(0, len(M), 50)]): R.update({x['id']: x for x in xs})
    return R
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(2) as p: a, b = p.map(read, (1, 2))
    R = {i: {'why': a[i]['why'].lower(), 'both': a[i]['does'] == b[i]['does'] == 'yes', 'job': bool(re.search(r'\{[a-z]', S[i][0].get('needs') or '')) or bool(wh(S[i][0], 'job'))} for i in L if 'yes' in (a[i]['does'], b[i]['does'])}
    json.dump(R, open('table/cruel/merc.json', 'w'), indent=0); ev = lambda i: i.rsplit('-', 1)[0]; seen = set(re.findall(r'<article id="([^"]+)', open('raw/cruel/kinds/index.html').read())); w = json.load(open('table/cruel/women.json'))
    print(len(L), 'read;', len(R), 'yes in one, both', sum(x['both'] for x in R.values()), 'events', len({ev(i) for i in R if R[i]['both']})); B = [i for i in R if R[i]['both']]
    print('job', sum(R[i]['job'] for i in B), 'on the page being read', sum(i in seen for i in B), 'in the 60', sum(i in w for i in B), 'kept by the designer', [i for i in B if i in X['keep']]); print(C(R[i]['why'] for i in B if not R[i]['job']).most_common(30)); print(C(R[i]['why'] for i in B if R[i]['job']).most_common(10))
    import random; random.seed(2)
    for i in random.sample(B, min(26, len(B))): print(i, R[i]['why'], R[i]['job'], S[i][0].get('needs'), '|', S[i][1]['title'], ':', S[i][1]['text'])
