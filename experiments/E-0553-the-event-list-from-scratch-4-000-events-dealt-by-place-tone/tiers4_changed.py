"""Fresh readers over the tier-up stories changed after tiers4_last.py: python3 tiers4_changed.py keep (before the change: what stood) / RUN=1 python3 tiers4_changed.py -> table/tiers/changed.jsonl"""
import json, sys; from concurrent.futures import ThreadPoolExecutor
import tiers4 as T, tiers4_rest as R, lands as L; from llm import ask, lines
A = json.load(open('table/tiers/all.json')); B = {tuple(x) for x in json.load(open('raw/tiers/before.json'))}; N = [(i, r) for i in A for r in A[i] if (i, r['text']) not in B]
SYS = 'You read little stories for a fantasy RPG in which the player runs a mercenary company in a fort. Each comes when a building grows a tier: three for any fort (1 only men, 2 only women, 3 men and women), the fourth only in one land. Be strict and fair. Answer only with JSON lines.'
say = lambda i, r: f"{i}/{r['v']}" + (f" [only {T.NAMES[r['land']]}; gift: {r['gift']}]" if 'land' in r else '') + f" {r['title']}: {r['text']}"
half = lambda n: '\n'.join(R.CARD[i] + '\n   ' + say(i, r) for i, r in N[n::2])
sense = 'Report every story that has a fault, and no other: people would not really do that for that reason; it does not work so in nature or in a simple fantasy world; it uses something that the building does not have; a story of a land could happen in any land; somebody in it is not of its cast (a person whose sex is not said is no fault); a reader does not get it in one reading; bad English. {"id":"n0010-2/1","fault":"under 20 words","serious":1-5}\n\n'
same = 'Every player meets most of these in one game. The first list is NEW. Name each NEW story that turns on really the same moment, joke or ending as another NEW one or one that STANDS, so that a player would notice. The same kind of place or person is not enough. {"id":"n0010-2/1","other":"n0020-3/2","fault":"under 15 words","serious":1-5}\n\nNEW\n'
near = L.nearest([r['title'] + ': ' + r['text'] for _, r in N], 10); told = 'Each NEW story stands beside the nearest OLD ones of the same game. Name every NEW one whose moment is really told already: the same thing happens for the same reason, so that a player would say "I have read this". {"id":"n0010-2/1","old":"e0123-2","fault":"under 15 words","serious":1-5}\n\n' + '\n\n'.join('NEW ' + say(i, r) + '\n' + '\n'.join(f'   old {a} {b}' for a, b in m) for (i, r), m in zip(N, near))
new = lambda n: '\n'.join(say(i, r) for i, r in N[n::2]); rest = '\n\nSTANDS\n' + '\n'.join(say(i, r) for i in A for r in A[i])
J = [('sense', sense + half(0)), ('sense', sense + half(1)), ('same', same + new(0) + rest), ('same', same + new(1) + rest), ('told', told)]
with ThreadPoolExecutor(5) as ex: O = list(ex.map(lambda j: [dict(kind=j[0], **x) for x in lines(ask(SYS, j[1], 'medium', writes=False)[0])], J))
T.put('changed.jsonl', [x for o in O for x in o]); print('READ', len(N), [len(o) for o in O]); D = {f"{i}/{r['v']}": r for i in A for r in A[i]}
for o in O:
    for x in o:
        if x.get('serious', 5) >= 3: print(x['kind'], x['serious'], x['id'], D.get(x['id'], {}).get('title'), '|', x['fault'], '|', x.get('old') or (x.get('other', '') + ' ' + D.get(x.get('other'), {}).get('title', '')))
