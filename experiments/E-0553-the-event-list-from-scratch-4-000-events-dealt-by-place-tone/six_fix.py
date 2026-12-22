"""My read of the second four-variant pilot (D-1103 point 2052): small mends, then the sprites picked again with "sad" (point 2054). six-events + six-cards -> six-final.jsonl (an event a line, its four cards inside). python3 six_fix.py"""
import json, sys, collections
import six_check as Q, four_check as K
from full import told
rd = lambda f: [json.loads(l) for l in open(f'table/p100/six-{f}.jsonl')]
E = {e['n']: e for e in rd('events')}; C = {(c['n'], c['v']): c for c in rd('cards')}; W = {s['n']: s for s in json.load(open('table/p100/six-deal.json'))}
for e in E.values(): e['needs'] = '' if e['needs'] == 'any week' else e['needs']; e['agreed'] = 'keep' in W[e['n']]
for n, s in {64: 1, 72: 1, 94: 1, 73: 3}.items(): E[n]['star'] = s  # ties of the blind readers go to the writer; 73 and 94 are the readers'
E[73]['effect'] = '- a lot of armour'
FIX = {
 (24, 3): dict(text='{A}, our scribe, spent all day copying a contract ten times. When the client came to fetch them, she found her name spelled wrong in every one. All that parchment is wasted, and he must start again.'),
 (63, 2): dict(title='Two Sacks at a Time', text='{A}, once an officer, ordered every thrall to carry two sacks at a time. {B} could not manage it, but she is far too docile to say so. Now her back is hurt, and she can hardly work.', concept='A thrall woman bends under two huge sacks while a stern merc woman gives orders with her hands behind her back.', sprites={'A': 'talk', 'B': 'rest'}),
 (66, 3): dict(text='{A} told the whole hall the silly name their family has for his sister {B}. Now everybody calls her that. She is hurt, and he wishes that he had kept quiet.'),
 (81, 1): dict(text='At drill, {A} had to wrestle the heaviest man in the company. He slipped and landed on top of her, and she is far too slender for such a weight. Now she is bruised and has to rest.'),
}
for k, f in FIX.items(): C[k].update(f)
out = lambda: open('table/p100/six-final.jsonl', 'w').write(''.join(json.dumps({**E[n], 'cards': [{k: v for k, v in C[n, v].items() if k not in ('left', 'keep')} | {'agreed': bool(W[n].get('keep', {}).get('v') == v)} for v in range(1, 5)]}, ensure_ascii=False) + '\n' for n in sorted(E)))
if __name__ == '__main__':
    out(); L = [C[k] for k in sorted(C)]; a, b = told('six'); T = collections.Counter(c['title'].lower() for c in L); old = {e['title'].lower() for e in a + b}
    for c in L:
        if (o := K.code(c, W[c['n']], E[c['n']], old, T)) and c['title'] not in [k['title'] for k in [W[c['n']].get('keep', {})] if k]: print('code', c['n'], c['v'], c['title'], o)
    print('same trigger and effect as agreed:', all(E[n]['needs'] == s['keep']['needs'] and E[n]['effect'] == s['keep']['effect'] and E[n]['star'] == s['star'] and C[n, s['keep']['v']]['text'] == s['keep']['text'] for n, s in W.items() if 'keep' in s))
    print(sorted(collections.Counter(e['star'] for e in E.values() if e['kind'] == 'drawn').items()), collections.Counter(e['side'] for e in E.values()))
