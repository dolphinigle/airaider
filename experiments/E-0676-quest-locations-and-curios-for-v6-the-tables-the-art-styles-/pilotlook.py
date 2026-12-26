"""E-0676: Haiku's look at a pilot (watch.py's question, floor.py, a free description), from art/. pilotlook.py ; answers in raw/play/check/pilot.json"""
import json, os, sys, yaml, runpy, re, watch as W, floor as FL, artprompt as AP
from look import ask
from concurrent.futures import ThreadPoolExecutor
LOC = dict(robb='the-robbers-woods', haun='the-haunted-castle', upsi='the-upside-down-castle', howl='the-howling-rock', cove='the-pirate-cove')
if os.path.exists('pilots.json'): LOC |= json.load(open('pilots.json'))['loc']
def rows(i):
    l = LOC[i[:4]]; d = yaml.safe_load(open(f'final/{l}.yaml')); A = runpy.run_path(f'art/{l}.py'); N = [int(x) for x in re.findall(r'\d+', i[5:])]
    if i[5] == 'r': r = d['rooms'][N[0] - 1]; v = A['R'][r['name']]; return dict(rooms=[dict(r, picture=i, words=v if isinstance(v, str) else v[0])], curios=[])
    return dict(rooms=[], curios=[dict(c, picture=i, words=dict(before=AP.kin(A['C'][c['name']][0]), after=AP.kin(A['C'][c['name']][1]))) for c in (d['curios'][n - 1] for n in N)])
W.X.sheet_of = lambda p: p
if __name__ == '__main__':
    I = sys.argv[1:] or json.load(open('art-table.json'))['pilot']['ids']; E = ThreadPoolExecutor(10)
    L = {i: E.submit(W.look, i, rows(i)) for i in I}; F = {i: E.submit(FL.go, i) for i in I if i[5] == 'r'}; O = {}
    for i in I: O[i] = dict(look=L[i].result(), floor=F[i].result() if i in F else ''); print(i, O[i]['look'][:420], '|', O[i]['floor'][:110])
    D = {i: E.submit(ask, 'Describe what is drawn here in two short sentences' + ('.' if i[5] == 'r' else ', the left and the right picture of each row.') + ' Then one sentence: what would strike a player as wrong, ugly or distorted? Say "nothing" if nothing does.', f'raw/play/check/{i}.jpg') for i in I}
    for i in I: O[i]['free'] = D[i].result().strip(); print('\n' + i, O[i]['free'][:700])
    json.dump(O, open(f'raw/play/check/pilot-{I[0]}.json', 'w'), indent=1)
