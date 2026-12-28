"""The pictures of the second events (D-1103 points 3400, 3413): the variant a woman leads (b4), 154 of them; the other five have the region pictures.
python3 tiers8_plan.py build -> table/art/tw1..3-in.json, -note.txt ; RUN=1 python3 art_lean.py write tw1 (tw2, tw3) ; RUN=1 python3 tiers8_plan.py read ; mend -> applies table/tiers8/plan-mends.json ; table ; prompts -> raw/tiers/two/prompts ; show"""
import glob, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, art_run as RU, tiers4 as T, tiers4_art as X
F = json.load(open('table/tiers8/final.json')); NM = ['tw1', 'tw2', 'tw3']; load = lambda n: A.load(A.D + n + '.jsonl'); R = 'raw/tiers/two/'
def build():
    J = [i for i, D in F.items() if not any(D[s].get('was') == 4 for s in ('b3', 'b4'))]; E = {e['id']: e for e in T.STEP}; K = [[], [], []]
    for b in sorted({i[:5] for i in J}): min(K, key=len).extend(i for i in J if i[:5] == b)
    first = {f'{r["id"][:7]}': r for f in glob.glob('table/art/tu?.jsonl') for r in A.load(f)}; note = open(A.D + 'tu1-note.txt').read().replace(' A story of a land shows that land wherever the moment is outdoors or the room is open to it; no land is named for the others, so keep those indoors or close.', ' No land is named, so keep it indoors or close.')
    note += '''- The woman leads: she is the first of "people" and the one the picture is about; the man has his part in the moment, plain to see.
- Say only the colour of the walls ("walls plain sea green from floor to ceiling"), never the stone or brick behind it: the painter shows whichever is named first.
- An animal in the story is seen whole, from the side or the front, a real grown animal; a thing the story turns on is large and in the middle, not in a corner.
- Another picture of the same room exists already; where "there is a picture" is said, take another corner, view, hour and other peoples than that one.
'''
    for n, k in zip(NM, K):
        out = []
        for i in k:
            b, t = i.split('-'); e = E[b]; y = T.BY[e['thing']][1]; c = F[i]['b4']; r = A.row({'id': f'{b}t{t}b', 'cards': [dict(c, v=4)] * 4, 'row': '-'}, 3); r['v'] = 4; r['who'] = 'men and women'; p = first.get(f'{b}t{t}')
            r['why'] = f"{y['tiers'][int(t) - 2]} -> {y['tiers'][int(t) - 1]}, {X.SAY[y['where']]}. What stands in it: {T.ROOM[y['tiers'][int(t) - 1]]}" + (f" There is a picture: {', '.join(q[1] + ' ' + q[2] for q in p['people'])}; {p['hour']}; {p['view']}." if p else ''); out.append(r)
        A.save(n, out); open(A.D + n + '-note.txt', 'w').write(note); print(n, len(out))
    print(out[0])
def rows(): return [(r, S[r['id']]) for n in NM for S in [{e['id']: e for e in json.load(open(A.D + n + '-in.json'))}] for r in load(n)]
def read():
    from llm import ask, lines
    L = rows(); say = lambda r, s: json.dumps(dict(id=r['id'], building=s['why'], story=s['title'] + ': ' + s['text'], **{k: w for k, w in r.items() if k not in ('id', 'tone', 'names')}), ensure_ascii=False); small = lambda r, s: json.dumps(dict(id=r['id'], story=s['title'], place=r['place'], people=[p[0] for p in r['people']], hour=r['hour'], view=r['view']), ensure_ascii=False)
    S = 'You check picture plans for a fantasy game about a mercenary fort. All people are adults. Answer only with JSON lines, one for each fault, nothing for a row that is fine.'
    one = 'Each row is a building of the fort as it stands now, a story, and the plan of its picture: the place, the people in front, others further back, hour, mood, view. The painter sees the story and the plan, never the building\'s text. Report a row when the place says something else than the building (another wall colour, a thing that is not there, its big thing left out though the story plays there), when the picture would contradict its story, when somebody or something the story turns on is missing or would be tiny, when there is not both a man and a woman, when the moment cannot be drawn as one clear picture, or when it hints at a child or at too much bare skin. "set" gives the mended fields whole, ready to use (place, view, hour, mood, behind, or people as a full list in the same form). {"id":"..","fault":"..","set":{"view":"..."},"serious":1-5}\n\n'
    side = 'These are the plans of one set of pictures, seen side by side by the player. Report pictures that would look alike (the same action, view and kind of place), and any hour, view or kind of figure used far too often. {"ids":[..],"alike":"..","serious":1-5}\n\n'
    J = [one + '\n'.join(say(*x) for x in L[k::4]) for k in range(4)] + [side + '\n'.join(small(*x) for x in L)]
    with ThreadPoolExecutor(5) as ex: O = [x for r in ex.map(lambda q: lines(ask(S, q, 'low', writes=False)[0]), J) for x in r]
    json.dump(O, open('table/tiers8/plan-read.json', 'w'), ensure_ascii=False, indent=1); print('READ', len(L), 'rows,', len(O), 'marks')
    for x in sorted(O, key=lambda x: -(x.get('serious') or 0)):
        if (x.get('serious') or 0) >= 2: print(json.dumps(x, ensure_ascii=False))
def mend():
    M = json.load(open('table/tiers8/plan-mends.json')); n = 0
    for f in NM:
        L = load(f)
        for r in L:
            if r['id'] in M: r.update(M[r['id']]); n += 1
        open(A.D + f + '.jsonl', 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in L) + '\n')
    print(n, 'mended')
def show():
    for r, s in rows(): print('\n' + r['id'], RU.fault(r, s) or 'ok', '|', s['title'] + ':', s['text'], '\n  ', r['place'], '|', '; '.join(', '.join(filter(None, p)) for p in r['people']), '|', r['behind'], r['others'], '|', r['tone'], '|', r['mood'], '|', r['hour'], '|', r['view'])
def table():
    P = lambda r: '; '.join(f"{p[0]}: {p[1]} {p[2]}, {p[3]}" + (f' ({p[4]})' if p[4] else '') for p in r['people']); O = lambda r: ', '.join(o if isinstance(o, str) else f'{o[0]} ({o[1]})' for o in r['others'])
    [print(r['id'], RU.fault(r, s)) for r, s in rows() if RU.fault(r, s)]
    L = [dict(id=r['id'], concept=s['title'] + ': ' + s['text'], artConcept=f"{P(r)}. {r['place']}; {r['hour']}; {r['mood']}; {r['view']}." + (f' Further back: {O(r)}.' if r['others'] else '')) for r, s in rows()]
    json.dump(L, open('table/tiers8/art-table.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'rows for the gate')
def prompts():
    os.makedirs(R + 'prompts', exist_ok=True); os.makedirs(R + 'pics', exist_ok=True)
    for n in NM: A.prompts(n, '', [r['id'] for r in load(n)], R + 'prompts/{id}.txt')
    print(len(os.listdir(R + 'prompts')), 'prompts')
if __name__ == '__main__': dict(build=build, read=read, mend=mend, show=show, table=table, prompts=prompts)[sys.argv[1]]()
