"""A fresh reader (Opus medium) judges answers taken by chance.  python3 -B judge.py -> raw/judge.json"""
import sys, json, random, concurrent.futures as cf; sys.argv = ['x', 'count']
import importlib; p = importlib.import_module('pass'); import final; T = p.things(); F = final.load(); random.seed(29); N = {'people': 70, 'enemies': 45, 'curios': 45, 'quest rooms': 30, 'fort rooms': 15, 'places': 15, 'decorations': 20, 'lands': 10}
def job(k):
    t = dict(T[k][2]); I = random.sample([i for i in F[k] if i in t], N[k]); S = '\n\n'.join(f'{n}. {t[i][:1500]}\nSOUNDS: {json.dumps({a: b for a, b in F[k][i].items() if b}, ensure_ascii=False)}' for n, i in enumerate(I))
    a, u = p.r.call(f'''A painted 2D fantasy game gives everything sounds, picked by name from fixed lists out of the text below ({k}). An attack is built of layers: how it starts, how it lands ("blow"), what the striking part is made of ("touches"), what rattles along. "struck"/"under": what a blow on their chest meets. Human voices, footsteps of enemies and the magic's element come from elsewhere and are left out on purpose; silence is a fine answer. Judge only what a player would notice.
Answer with only one JSON list, one object for every number: {{"n": 0, "verdict": "good" | "passable" | "wrong", "field": "<the field that is wrong or weak, else empty>", "why": "<at most 14 words, else empty>"}}

{S}''', 'medium'); return k, [{**x, 'id': I[x['n']], 'got': F[k][I[x['n']]]} for x in a], u
import collections; R = {}
with cf.ThreadPoolExecutor(5) as X:
    for k, a, u in X.map(job, N): R[k] = a; print(k, dict(collections.Counter(x['verdict'] for x in a))); [print('   ', x['verdict'], x['field'], '|', x['why'], '|', json.dumps(x['got'].get(x['field'].split('.')[0].split(' ')[0], ''), ensure_ascii=False)[:150]) for x in a if x['verdict'] != 'good']
json.dump(R, open(p.w.H + '/raw/judge.json', 'w'), ensure_ascii=False, indent=1)
