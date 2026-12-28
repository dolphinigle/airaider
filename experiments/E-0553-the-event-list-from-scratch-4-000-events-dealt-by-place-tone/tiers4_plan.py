"""The picture plan of the tier-ups: one mixed picture an event, the third story (D-1103 point 3322). Kept: a mixed picture whose story and room still stand, and the demo's.
python3 tiers4_plan.py build                   -> table/art/tu1..tuN-in.json, -note.txt (about 45 a table, whole buildings together)
RUN=1 python3 art_lean.py write tu1 (and tu2 ..)
RUN=1 python3 tiers4_plan.py read              fresh readers: each row against its story and room; all side by side -> table/tiers/plan-read.json
python3 tiers4_plan.py show | prompts"""
import glob, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, art_run as RU, tiers4 as T, tiers4_rest as R, tiers4_art as X, tiers4_in as I
ALL = json.load(open('table/tiers/all.json')); DR = json.load(open('table/art/drawn.json')); DEMO = X.DEMO; N = 3
def todo():
    keep = [i for i, L in ALL.items() if i not in DEMO and I.stays(i, L[2])]
    return [i for i in ALL if i not in DEMO and i not in keep], keep
def names(): return sorted((os.path.basename(f)[:-8] for f in glob.glob(A.D + 'tu?-in.json')))
def build():
    J, keep = todo(); E = {e['id']: e for e in T.STEP}; B = sorted({i[:5] for i in J}); K = [[] for _ in range(N)]
    for b in B: min(K, key=len).extend(i for i in J if i[:5] == b)
    note = open(A.D + 'tiers-demo-note.txt').read().replace('The four stories of one building show four different corners, moments and people of it.', 'Stories of one building at two or three tiers show different corners, moments and people of it.')
    note += '''- What this set must never lack: the building is known at a glance, by its walls' colour and its big thing, unless the story happens elsewhere.
- Everybody is a grown adult: give each main person an age from twenty-five up, the slender and round-faced ones from thirty. Two arms each, two ears or horns in full view. Somebody asleep is under a blanket or in ordinary clothes. An enemy, blood or a wound is not shown.
'''
    for n, k in enumerate(K, 1):
        out = []
        for i in k:
            b, t = i.split('-'); e = E[b]; y = T.BY[e['thing']][1]; c = ALL[i][2]; r = A.row({'id': f'{b}t{t}', 'cards': [c] * 3, 'row': '-'}, 2); r['v'] = 3; r['who'] = 'men and women'; r['why'] = f"{y['tiers'][int(t) - 2]} -> {y['tiers'][int(t) - 1]}, {X.SAY[y['where']]}. What stands in it: {T.ROOM[y['tiers'][int(t) - 1]]}"; out.append(r)
        A.save(f'tu{n}', out); open(A.D + f'tu{n}-note.txt', 'w').write(note)
    print('to draw', len(J), 'kept', len(keep), 'demo', len(DEMO)); print(out[0])
def rows(): return [(r, s) for n in names() for S in [{e['id']: e for e in json.load(open(A.D + n + '-in.json'))}] for r in A.load(A.D + n + '.jsonl') for s in [S[r['id']]]]
def read():
    from llm import ask, lines
    L = rows(); say = lambda r, s: json.dumps(dict(id=r['id'], building=s['why'], story=s['title'] + ': ' + s['text'], **{k: w for k, w in r.items() if k not in ('id', 'tone', 'names')}), ensure_ascii=False); small = lambda r, s: json.dumps(dict(id=r['id'], story=s['title'], place=r['place'], people=[p[0] for p in r['people']], hour=r['hour'], view=r['view']), ensure_ascii=False)
    S = 'You check picture plans for a fantasy game about a mercenary fort. All people are adults. Answer only with JSON lines, one for each fault, nothing for a row that is fine.'
    one = 'Each row is a building of the fort as it stands now, a story, and the plan of its picture: the place, the people in front, others further back, hour, mood, view. The painter sees the story and the plan, never the building\'s text. Report a row when the place says something else than the building (another wall colour, a thing that is not there, its big thing left out though the story plays there), when the picture would contradict its story, when somebody or something the story turns on is missing, when there is not both a man and a woman, when the moment cannot be drawn as one clear picture, or when it hints at a child. {"id":..,"fault":..,"better":"the field and its new words",serious:1-5}\n\n'
    side = 'These are the plans of one set of pictures, seen side by side by the player. Report pictures that would look alike (the same action, view and kind of place), and any hour, view or kind of figure used far too often. {"ids":[..],"alike":..,"serious":1-5}\n\n'
    J = [one + '\n'.join(say(*x) for x in L[k::4]) for k in range(4)] + [side + '\n'.join(small(*x) for x in L)]
    with ThreadPoolExecutor(5) as ex: O = [x for r in ex.map(lambda q: lines(ask(S, q, 'low', writes=False)[0]), J) for x in r]
    json.dump(O, open('table/tiers/plan-read.json', 'w'), ensure_ascii=False, indent=1); print('READ', len(L), 'rows,', len(O), 'marks')
    for x in sorted(O, key=lambda x: -(x.get('serious') or 0)):
        if (x.get('serious') or 0) >= 3: print(json.dumps(x, ensure_ascii=False))
def show():
    for r, s in rows(): print('\n' + r['id'], RU.fault(r, s) or 'ok', '|', s['title'] + ':', s['text'], '\n  ', r['place'], '|', '; '.join(', '.join(filter(None, p)) for p in r['people']), '|', r['behind'], r['others'], '|', r['tone'], '|', r['mood'], '|', r['hour'], '|', r['view'])
def concept(r): return '; '.join(f"{p[0]}: {p[1]} {p[2]}, {p[3]}" + (f' ({p[4]})' if p[4] else '') for p in r['people'])
def around(r): return ', '.join(o if isinstance(o, str) else f'{o[0]} ({o[1]})' for o in r['others'])
def table():
    """what tools/art-gate.mjs reads"""
    L = [dict(id=r['id'], concept=s['title'] + ': ' + s['text'], artConcept=f"{concept(r)}. {r['place']}; {r['hour']}; {r['mood']}; {r['view']}." + (f' Further back: {around(r)}.' if r['others'] else '')) for r, s in rows()]
    json.dump(L, open('table/tiers/art-table.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'rows for the gate')
def prompts():
    os.makedirs('raw/tiers/all/prompts', exist_ok=True); os.makedirs('raw/tiers/all/pics', exist_ok=True)
    for n in names(): A.prompts(n, '', [r['id'] for r in A.load(A.D + n + '.jsonl')], 'raw/tiers/all/prompts/{id}.txt')
    print(len(os.listdir('raw/tiers/all/prompts')), 'prompts')
if __name__ == '__main__': dict(build=build, read=read, show=show, table=table, prompts=prompts)[sys.argv[1]]()
