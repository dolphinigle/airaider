"""The one file for v6: quest-texts.jsonl, a line for each place and enemy: {dir, foe, <faction id>: [2 texts], none: [4 texts]}; straight apostrophes made curly. And raw/quests/sample.json, 60 at random a voice, for the page. python3 final.py"""
import json, os, random
os.chdir(os.path.dirname(os.path.abspath(__file__)))
V = ['jarldom', 'kingdom', 'empire', 'isles', 'tribes', 'bazaar', 'woods', 'throne', 'horde', 'none']
LOC = {l['dir']: l['name'] for l in json.load(open('../../v5/src/engine/data/locations.json'))['locations']}
T, S, n = {}, {}, 0; rnd = random.Random(673)
for v in V:
    R = [json.loads(l) for l in open(f'raw/quests/all/{v}.jsonl')]
    for r in R: r['t'] = r['t'].replace("'", '’').strip(); T.setdefault((r['dir'], r['foe']), {}).setdefault(v, []).append(r['t']); n += 1
    S[v] = [[LOC[r['dir']], r['foe'], r['t']] for r in rnd.sample(R, 60)]
bad = [(k, v) for k, d in T.items() for v in V if len(d.get(v, [])) not in ((4,) if v == 'none' else (0, 2))]
open('quest-texts.jsonl', 'w').write(''.join(json.dumps({'dir': d, 'foe': f, **{v: T[d, f][v] for v in V if v in T[d, f]}}, ensure_ascii=False) + '\n' for d, f in sorted(T)))
json.dump(S, open('raw/quests/sample.json', 'w'), ensure_ascii=False)
print(n, 'texts', len(T), 'lines, wrong counts', bad[:5], os.path.getsize('quest-texts.jsonl') // 1024, 'KB')
