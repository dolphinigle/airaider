"""How many people stand behind, for every planned picture that is not drawn yet: nobody, a few or a crowd (D-1103 point 3261). Drawn pictures keep their rows and prompts.
python3 behind.py deal            the undrawn stories with a plan row, 120 a batch -> table/art/behind/deal.json
RUN=1 python3 behind.py run A B   batches A to B-1, four at once -> table/art/behind/bNNN.json; finished ones are skipped, a missing or faulty line is asked again
python3 behind.py count ; python3 behind.py show N SEED ; python3 behind.py apply (writes "behind", and "others" where they change, into the plan files)"""
import collections, glob, json, os, random, sys, time
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, llm
O = A.D + 'behind/'; os.makedirs(O, exist_ok=True); SAY = {'nobody': 'nobody', 'few': 'a few', 'crowd': 'a crowd'}
def files(): return [f for d in ('run', 'rest', 'places') for f in sorted(glob.glob(f'{A.D}{d}/*.jsonl'))] + [A.D + f for f in ('both.jsonl', 'both2.jsonl', 'cats.jsonl', 'steps2.jsonl') if os.path.exists(A.D + f)]
def plans():
    D = json.load(open(A.D + 'drawn.json')); T = {f"{e['id']}-{k + 1}" for e in A.everything() for k in range(len(e.get('cards') or [e]))}  # a cut event's row is left alone
    return {r['id']: r for f in files() for r in A.load(f) if r['id'] not in D and r['id'] in T}
S = 'You are the art director of a fantasy RPG about a mercenary company, its mercs and its thralls. Every picture of its events is planned; you decide only how many people stand behind the main ones. Answer with JSON lines only.'
R = '''For every picture below choose how many other people stand behind the main ones: what makes most sense for this story, at this place, at this moment. Judge each by itself; there is no share to aim for.
- "nobody": somebody is alone, or two or three are among themselves: a private talk, a secret, a night watch, a sickbed, a lonely road, a small or closed place; or others there would contradict the story (nobody saw the thief).
- "few": two to five others who have a reason to be there: they work there, wait, pass by, watch or lend a hand.
- "crowd": the moment itself is one: a feast, a fair, a market day, a match, a battle, a show, a festival, the whole company together.
We are a mercenary company of many people. When a story is about the whole company ("our mercs", "everybody", "the whole fort"), several people are in the picture: "few" when some of them do it, "crowd" when all of them do.

One line a picture, in the same order: ["id","few"]. The line ends with the peoples who may stand behind. Where it says "behind: none planned" and you choose few or crowd, name one to three peoples who fit, as a third part: ["id","few",["orc","easterner"]]; for a beast people give three animals or colours unlike the main people's: ["catfolk","lion, black panther, orange tiger"], ["wolfkin","husky, grey wolf, red fox"], ["dragonkin","red, black, teal"]. The nine peoples: northerner, westerner, easterner, southerner, elf, orc, wolfkin, catfolk, dragonkin; use all of them about equally.

The pictures:
'''
def lines_of(ids, P, E):
    for i in ids:
        r = P[i]; e, k = i.rsplit('-', 1); x = A.row(E[e], int(k) - 1); yield f"{i} | {x['title']}: {x['text']} | place: {r['place']}, {r['hour']} | main: {'; '.join(f'{p[0]} ({p[1]} {p[2]})' for p in r['people']) or 'no people'} | behind: {', '.join(o if isinstance(o, str) else o[0] for o in r['others']) or 'none planned'}"
def tidy(x):  # the kinds of a beast people sometimes stand one place too far: ["id","few",["orc","wolfkin"],"husky, grey wolf, red fox"]
    if not isinstance(x, list) or len(x) < 3 or not isinstance(x[2], list): return x
    if len(x[2]) == 2 and x[2][0] in A.ANIMAL and isinstance(x[2][1], str) and ',' in x[2][1]: return [x[0], x[1], [x[2]]]
    more = [y for y in x[3:]]; out = []
    for o in x[2]:
        if o in A.ANIMAL if isinstance(o, str) else False:
            k = next((y for y in more if isinstance(y, str) and ',' in y), None)
            if k: more.remove(k); out.append([o, k])
            elif len(x[2]) > 1: continue  # no kinds given: the other peoples stand there
            else: out.append(o)
        else: out.append(o)
    return [x[0], x[1], out]
def fault(x, P):
    if not isinstance(x, list) or len(x) < 2 or x[0] not in P or x[1] not in SAY: return 'line'
    r = P[x[0]]
    if x[1] != 'nobody' and not r['others']:
        if len(x) < 3 or not x[2]: return 'peoples'
        for o in x[2]:
            if isinstance(o, str):
                if o not in A.MANY: return 'people'
            elif o[0] not in A.ANIMAL or len(set(o[1].split(', '))) < 3: return 'kinds'
def batch(k, P, E, ids):
    f = f'{O}b{k:03}.json'
    if os.path.exists(f): return
    t0 = time.time(); got = {}
    for _ in range(4):
        need = [i for i in ids if i not in got]
        if not need: break
        for l in llm.ask(S, R + '\n'.join(lines_of(need, P, E)), effort='low', writes=False)[0].splitlines():
            try: x = tidy(json.loads(l.strip().rstrip(',')))
            except Exception: continue
            if not fault(x, P): got[x[0]] = x
    miss = [i for i in ids if i not in got]
    if miss: print(k, 'MISSING', miss[:5], len(miss), flush=True); return
    json.dump([got[i] for i in ids], open(f, 'w'), ensure_ascii=False); print(time.strftime('%H:%M'), k, dict(collections.Counter(x[1] for x in got.values())), round(time.time() - t0), 's', flush=True)
def done(P): return [x for f in sorted(glob.glob(O + 'b*.json')) for x in json.load(open(f)) if x[0] in P]
def main(c, *a):
    P = plans()
    if c == 'deal': ids = list(P); T = [ids[k:k + 120] for k in range(0, len(ids), 120)]; json.dump(T, open(O + 'deal.json', 'w')); return print(len(ids), 'pictures', len(T), 'batches')
    if c == 'run':
        T = json.load(open(O + 'deal.json')); E = {e['id']: e for e in A.everything()}
        with ThreadPoolExecutor(4) as ex: return list(ex.map(lambda k: batch(k, P, E, [i for i in T[k] if i in P]), range(int(a[0]), min(int(a[1]), len(T)))))
    L = done(P)
    if c == 'count': n = collections.Counter(x[1] for x in L); return print(len(L), dict(n), 'were alone in the plan:', dict(collections.Counter(x[1] for x in L if not P[x[0]]['others'])))
    if c == 'show':
        E = {e['id']: e for e in A.everything()}
        for x in random.Random(int(a[1])).sample(L, int(a[0])): print(x[1].upper(), x[2:] or '', next(lines_of([x[0]], P, E)))
    if c == 'apply':
        W = {x[0]: x for x in L}; n = 0
        for f in files():
            rows = A.load(f); ch = 0
            for r in rows:
                x = W.get(r['id'])
                if x and r['id'] in P: r['behind'] = SAY[x[1]]; r['others'] = [] if x[1] == 'nobody' else r['others'] or (x[2] if len(x) > 2 else P[r['id']]['others']); ch += 1  # an older row of the same story may name nobody
            if ch: open(f + '.tmp', 'w').writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in rows); os.replace(f + '.tmp', f); n += ch
        print(n, 'rows')
if __name__ == '__main__': main(*sys.argv[1:])
