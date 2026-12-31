"""The thrall dispositions of 29 December over the finished stories (D-1103; docs/design/archetypes.md): Willing is out (its 9 events are Content in slavery), Captured noble is out (24 events are for a thrall who was a noble, 4 are the new Still in charge), e2127 is the new Protector's. The words that changed: table/dispo/edits.json. The pictures stay.
new events: table/dispo/new.jsonl (dispo_new.py).    put_in() called by finalize.py, safe to run twice;  python3 dispositions.py = the counts"""
import collections, json, os, re
rd = lambda f: [json.loads(l) for l in open(f)]; O = 'table/dispo/'; CHARGE = {'e0131', 'e0255', 'e3129', 'n0360'}; P = 'table/final/'
OUT = {'gagged obedient', 'gagged defiant', 'broken will'}  # removed on 2026-12-31 with their 40 events; those are kept in table/dispo/removed.jsonl, their pictures too
gone = lambda e: e.get('thing', '').lower() in OUT or any(w.get('is') in OUT for w in e.get('when') or [])
NEEDS = [(r'(is a thrall|is a thrall,) (and )?a captured noble', '{n}'), (r'is a captured noble thrall', '{n}')]
def one(e, M):
    i = e['id']; e = {**e, 'cards': [{**c, **M.get(f"{i}-{c.get('v') or k}", {})} for k, c in enumerate(e['cards'], 1)]}
    if i in M: e['general'] = M[i]['text']
    was = {'willing', 'captured noble'} | ({'enduring'} if i == 'e2127' else set())
    if e.get('thing', '').lower() in was: e['thing'] = 'Content in slavery' if e['thing'] == 'Willing' else 'Still in charge' if i in CHARGE else 'Noble'
    if e['thing'] == 'Noble': e['row'] = e['row'].replace('disposition', 'background')
    if 'when' not in e: return e
    def w(x):
        if x.get('t') != 'disposition' or x['is'] not in was: return x
        if x['is'] == 'captured noble' and i not in CHARGE: return {'t': 'past', 'u': x['u'], 'is': 'noble'}
        return {**x, 'is': {'willing': 'content in slavery', 'enduring': 'protector', 'captured noble': 'still in charge'}[x['is']]}
    n = e['needs'].replace('is a willing thrall', 'is a thrall, content in slavery'); n = n.replace('is an enduring thrall', 'is a thrall, a protector') if i == 'e2127' else n
    n = re.sub(r'is a (?:thrall(?:,| and) a captured noble|captured noble thrall)', 'is a thrall, still in charge' if i in CHARGE else 'is a thrall who was a noble', n)
    return {**e, 'when': [w(x) for x in e['when']], 'needs': n}
def put_in():
    M = {**json.load(open(O + 'edits.json')), **json.load(open(O + 'brainwashed.json'))}; n = collections.Counter(); R = []
    for f in ('four', 'one'):
        L = rd(f'{P}{f}.jsonl'); R += [e for e in L if gone(e)]; L = [e for e in L if not gone(e)]; N = [one(e, M) for e in L]; n[f] = sum(a != b for a, b in zip(L, N)); open(f'{P}{f}.jsonl', 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in N)
        for e in N: assert not re.search(r'captured noble|\bwilling thrall', json.dumps([e.get('needs'), e.get('when'), e.get('thing')]), re.I), e['id']
    if len(R) > 30: open(O + 'removed.jsonl', 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in R)
    print(len(R), 'events of removed dispositions out;', 'dispositions:', dict(n), 'events changed')
if __name__ == '__main__': print(collections.Counter(x['is'] for e in rd(P + 'four.jsonl') for x in e['when'] if x.get('t') == 'disposition').most_common())
