"""What has to change by the rules on cruelty (D-1103 point 4062), counted: python3 change_list.py -> table/cruel/changes.json, and the numbers"""
import collections, json, os, re
rd = lambda f: [json.loads(l) for l in open(f)]; C = collections.Counter; ev = lambda i: i.rsplit('-', 1)[0]
LIVE = {e['id']: e for f in ('four', 'one') for e in rd(f'table/final/{f}.jsonl')}; GONE = {e['id']: e for e in rd('table/cruel/removed.jsonl')}; X = json.load(open('table/cruel/out.json')); W = json.load(open('table/cruel/marks.json'))
card = {f"{e['id']}-{c.get('v') or k}": (e, c) for e in LIVE.values() for k, c in enumerate(e['cards'], 1)}; gone = {f"{e['id']}-{c['v']}": (e, c) for e in GONE.values() for c in e['cards']}; ALL = {**gone, **card}
# a Cruel merc is cruel to another merc of ours: "should all be rewritten", also the four marked to stay
CM = 'e0661-3 e0661-4 e0917-1 e0917-2 e0917-3 e1874-1 e1874-2 e1874-3 e1874-4 e2377-1 e2377-4 e3552-1 e3552-2 e3552-3 e3552-4 e3780-1 e3780-3 e4329-1 e4329-2 e4329-4 e4397-1 e4397-2 e4397-3 e4397-4 e4484-1 e4484-3 e4484-4 e5259-1 e5259-2 e5259-3 e5259-4 e5707-3'.split()
ASK = ['e2785-1', 'e2785-2', 'e2785-3', 'e2785-4', 'e5707-4']; TWO = ['e1321-1', 'e2095-4']; ANY = 'e2356 e2652 e3190 e3280 e4450 e4528 e6142'.split()
out, th, no = set(X['out']), set(W['thrall new']), set(W['rest new']); assert not out & (th | no) and all(i in ALL for i in list(th | no) + CM + TWO) and not set(CM) & (th | no)
bad = out | th | no | set(CM) | set(TWO) | set(ASK); size = C(map(ev, ALL)); n = C(map(ev, bad)); full = {e for e in n if n[e] == size[e]}; most = {e for e in n if size[e] == 4 and n[e] == 3}; cme = {ev(i) for i in CM}
mix = re.compile(r'any mix|by the merc|by disposition|by the thrall|Two traits|Opposite|Personality|by people|by past|by body', re.I)
src = lambda x: LIVE.get(x) or GONE[x]; isset = lambda x: not mix.search(src(x)['row'])  # a job at a building, a need, a switch, all the thralls, an epithet, news, family: a category event always stays (the designer: "only random ones get thronw out")
key = lambda e: (e['row'], e.get('thing'), e.get('side')); rest = C(key(e) for e in LIVE.values() if e['id'] not in full | {x for x in most if not isset(x)})
TWO_OUT = set('e0288 e0686 e0765 e1033 e1180 e1639 e1878 e2139 e2949 e3363 e3366 e3479 e3663 e4127 e4504'.split())  # two of four rejected, and the designer removes them (point 4068)
KEEP3 = {'e0124', 'e0710', 'e2211', 'e2450', 'e4528'}  # the designer brings these back (point 4067)
MOVE = {'e2450-4': 'e4703-4'}  # Chained to the Post joins Punished at Sunset: a cruel merc and a thrall, Terror up; One Spot on the Saddle is the other of the two
drop, back = [x for x in sorted(most) if not isset(x) and x not in KEEP3], []; three = list(drop); drop += sorted(TWO_OUT)  # three of four rejected, and in no set: the whole event goes (point 4063)
for x in sorted(full):
    e = src(x)
    if x in cme: back.append(x); continue  # the designer: rewritten
    if isset(x): back.append(x)
    else: drop.append(x)
new = sorted(i for i in bad if ev(i) not in drop and i not in MOVE); lost = sorted(i for i in bad if ev(i) in drop); good = sorted(i for i in ALL if ev(i) in drop and i not in bad and i not in MOVE.values()); half = sorted(e for e in n if size[e] == 4 and n[e] == 2 and not isset(e)); one = sorted(e for e in n if size[e] == 4 and n[e] == 1 and not isset(e)); assert TWO_OUT <= set(half); P = '/mnt/work/airaider-events/pics/'; has = lambda i: os.path.exists(P + i + '.webp')
anyc = sorted(i for i in card if ev(i) in ANY and ev(i) not in drop and i not in bad)
if __name__ == '__main__':
    print('stories bad', len(bad), {'out': len(out), 'thrall': len(th), 'rest': len(no), 'cruel vs merc': len(CM), 'two': 2}); print('new stories', len(new), 'in', len({ev(i) for i in new}), 'events'); print('lost for good', len(lost), 'in', len(drop), 'events'); print('sets back', [(b, src(b)['row'], src(b).get('thing')) for b in back if b not in cme])
    [print('  drop', x, src(x)['row'], '|', src(x).get('thing'), '|', src(x).get('needs'), '|', 'already gone' if x not in LIVE else '') for x in drop]
    print('pictures: of the new', sum(map(has, new)), 'of the lost', sum(map(has, lost)), 'never drawn', sum(not has(i) for i in bad)); [print('  ', k, len(v), 'pictures', sum(map(has, v))) for k, v in (('out', out), ('thrall', th), ('rest', no), ('cm', CM), ('two', TWO))]
    v = lambda i: ALL[i][1].get('who') or ''; print('anybody texts', len(anyc), 'pictures', sum(map(has, anyc))); print('by who', C('in new' for i in new)); nn = LIVE['n0062']; print('n0062', len(nn['cards']), sum(has(f"n0062-{c.get('v') or k}") for k, c in enumerate(nn['cards'], 1)), [i for i in out if ev(i) == 'n0062'])
    print('good stories lost', len(good), 'pictures', sum(map(has, good))); json.dump({'new': new, 'lost': lost, 'good': good, 'three': three, 'half': half, 'one': one, 'drop': drop, 'back': back, 'anybody': anyc}, open('table/cruel/changes.json', 'w'), indent=0)
