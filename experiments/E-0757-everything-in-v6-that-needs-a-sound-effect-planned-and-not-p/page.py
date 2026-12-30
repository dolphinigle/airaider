"""list.json + page.html + the sounds we have -> raw/page/.  python3 page.py"""
import json, re, pathlib, shutil
H = pathlib.Path(__file__).resolve().parent; O = H / 'raw/page'; O.mkdir(exist_ok=True)
C = json.loads((H / 'raw/clips.json').read_text()); L = json.loads((H / 'list.json').read_text()); bad = set()
def play(now):  # "swing-blade, land-blade", "cover-burst-iron / -wood", "step-<ground>" -> names that have a clip
    out, last = [], ''
    for x in re.split(r'[,/]| then | and ', now):
        x = x.strip().split(' ')[0].strip('()')
        if x.startswith('-') and last: x = last.rsplit('-', 1)[0] + x
        if '<' in x: out += [k for k in C if re.fullmatch(re.sub(r'<[^>]+>', '[a-z-]+', x), k)]
        elif x in C: out.append(x)
        elif x: bad.add(x)
        last = x or last
    return list(dict.fromkeys(out))
for r in L: r['play'] = play(r['now'])
CONTENT = {'Fort: the land outside', 'Fort: weather', 'Fort: under the ground', 'Fort: a room seen close', 'Fort: people at work', 'Fort: people resting', 'Fort: people talking', 'Fort: people walking', 'Fort: people in the background', 'Fort: people hurt', 'Fort: animals in the rooms', 'Decorations in the fort', 'Quest: walking', 'Quest: weather', 'Quest: the place around you', 'Quest: things in a room', 'Blood Moon, Dread Fog and other conditions', 'A curio: trying it', 'Fight: a hit', 'Fight: weapons', 'Fight: magic', 'Fight: what is struck', 'Fight: lasting harm', 'Fight: abilities', 'Fight: enemy traits', 'Fight: enemy cries', 'Fight: battle items'}
SCREEN = ('The merc walks up', 'Before the try', 'The spark runs', 'It works', 'It fails', 'The one who tried')  # the check's own show, the same at every curio
for r in L: r['side'] = 'content' if (r['where'] in CONTENT and not r['moment'].startswith(SCREEN)) or r['moment'].startswith("A faction's home fills") else 'ui'
GAPS = json.loads((H / 'gaps.json').read_text()); f = lambda v: json.dumps(v, ensure_ascii=False).replace('</', '<\\/')
S = [{k: r[k] for k in ('ch', 'where', 'moment', 'sound', 'status', 'now', 'note', 'play', 'side')} for r in L]
import sys; sys.path.insert(0, str(next(H.parent.glob('E-0758-*')))); import system, sprites, plan, every, listen  # the System tab, and 16 whole people
(O / 'index.html').write_text((H / 'page.html').read_text().replace('<!--SYSTEM-->', system.tab()).replace('/*SYSCSS*/', system.CSS).replace('<!--SPRITES-->', sprites.tab()).replace('/*SPRCSS*/', sprites.CSS).replace('<!--PLAN-->', plan.tab()).replace('/*PLANCSS*/', plan.CSS).replace('<!--EVERY-->', every.tab()).replace('/*EVCSS*/', every.CSS + listen.CSS).replace('<!--REC-->', listen.tab()).replace('/*RECJS*/', listen.JS).replace('/*EVJS*/', every.JS).replace('/*LIST*/[]', f(S)).replace('/*UI*/[]', f(GAPS['ui'])))
used = {p for r in L for p in r['play']} | {x for g in GAPS['ui'] for _, X in g[1] for x in X}; assert used <= set(C), used - set(C); (O / 'clips.json').write_text(json.dumps({k: C[k] for k in used}))
import collections; print(collections.Counter((r['side'], r['status']) for r in L)); print(len(L), 'rows', len(used), 'sounds on the page', 'no clip:', sorted(bad)); print('never used:', sorted(set(C) - used)); print('planned without a clip:', [(r['id'], r['now'], r['moment'][:50]) for r in L if r['status'] == 'planned' and not r['play']])
shutil.copy(next(H.parent.glob('E-0758-*')) / 'raw/demo.json', O / 'demo.json')  # the attack demo, made by E-0758 demo.py
listen.write(O)  # the recordings, a data file for each group
