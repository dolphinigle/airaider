"""Fresh readers of the picture plan (tables.md: a fresh reader has read every row against its story, and all side by side). RUN=1 python3 lands_art_read.py -> table/lands/art-read.json"""
import json, concurrent.futures as cf
import llm
T = {e['id']: e for e in map(json.loads, open('table/lands/new.jsonl'))}; R = [json.loads(l) for l in open('table/art/lands65.jsonl')]
def row(r):
    i, v = r['id'].rsplit('-', 1); c = T[i]['cards'][int(v) - 1]
    return json.dumps(dict(id=r['id'], story=c['title'] + ': ' + c['text'], **{k: w for k, w in r.items() if k not in ('id', 'tone')}), ensure_ascii=False)
S = 'You check picture plans for a fantasy game about a mercenary fort. All people are adults. Answer only with JSON lines, one for each fault, nothing for a row that is fine.'
one = 'Each row is a story and the plan of its picture: the people in front, others further back, place, hour, mood, view. Report a row when the picture would contradict its story (wrong place, season, hour, weather, person, man or woman, people of the region), when somebody or something the story turns on is missing, when the moment cannot be drawn as one clear picture, or when it hints at a child or an animal\'s young. {"id":..,"fault":..,"better":..,"serious":1-5}\n\n'
side = 'These are the plans of one set of pictures, seen side by side by the player. Report pictures that would look alike (the same place, view and action), and any place, hour or kind of figure used far too often. {"ids":[..],"alike":..,"serious":1-5}\n\n'
jobs = [('row', one + '\n'.join(map(row, R[k::4]))) for k in range(4)] + [('side', side + '\n'.join(map(row, R)))]
def go(j): return j[0], llm.lines(llm.ask(S, j[1], effort='low', writes=False)[0])
with cf.ThreadPoolExecutor(5) as ex: out = list(ex.map(go, jobs))
json.dump(out, open('table/lands/art-read.json', 'w'), ensure_ascii=False, indent=1)
for k, L in out:
    print(k, len(L))
    for x in L: print('  ', json.dumps(x, ensure_ascii=False))
