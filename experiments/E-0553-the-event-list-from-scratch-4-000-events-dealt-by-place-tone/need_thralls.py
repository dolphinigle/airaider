"""D-1103 point (2026-12-23): an event that touches our thralls, by its effect or in its story, needs at least one thrall. Adds the condition to table/final/ (run once; a second run changes nothing)."""
import json, re
import thrall_count as T
W = re.compile(r'\bthralls?\b', re.I); LINE = 'we have at least one thrall'; n = 0
def touches(e):
    if T.need(e) == 'thrall': return False
    if re.search('terror|thrall', str(e.get('effect')), re.I): return True
    return T.need(e) in ('building', 'captive') and any(W.search(c['title'] + ' ' + c['text']) for c in e.get('cards') or [e])
for f in ('four', 'one', 'fame'):
    p = f'table/final/{f}.jsonl'; L = [json.loads(l) for l in open(p).read().split('\n') if l]; out = []
    for e in L:
        if e['id'] == 'n0021' and not e.get('when'): e = {**e, 'needs': '{A} is a merc; {B} is a thrall', 'when': [{'t': 'kind', 'u': 'A', 'is': 'merc'}, {'t': 'kind', 'u': 'B', 'is': 'thrall'}]}; n += 1
        elif touches(e): e = {**e, 'needs': '; '.join(filter(None, [e.get('needs'), LINE])), 'when': (e.get('when') or []) + [{'t': 'have_thralls'}]}; n += 1
        if e['id'] == 'n0218':
            for c in e['cards']: c['text'] = c['text'].replace('The thralls stopped to watch as the smith hammered', 'Everybody in the smithy stopped to watch as the smith hammered')
        out.append(e)
    open(p, 'w').write('\n'.join(json.dumps(e, ensure_ascii=False) for e in out) + '\n')
print(n, 'events changed')
