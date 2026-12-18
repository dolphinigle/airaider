# E-0553 (the designer 2026-12-18: "for EVERY category of events, pls give samples, like 2-3 samples. including images", "yea just 2"):
# two written events of each source, one telling each, its picture prompt. python3 samples.py -> raw/samples/ids.txt, prompts/<id>-<k>.txt;
# then draw.sh on each id; python3 samples.py page -> raw/samples/index.html
import json, glob, os, random, sys, collections
from check import D
from prompts import prompt
here = os.path.dirname(os.path.abspath(__file__)); S = here + '/raw/samples'; os.makedirs(S, exist_ok=True)
W = {e['id']: e for f in sorted(glob.glob(here + '/written/*.jsonl')) for e in map(json.loads, open(f))}
src = lambda d: d.get('source') or ('gift' if 'gives' in d else '?')
dark = lambda d: src(d) in ('thrall', 'merc and thrall') or 'has a thrall' in str(d.get('trigger'))
if sys.argv[1:] == ['write']:  # the designer: "for the samples do write them as if they re the final, after all rewritings etc": written fresh with today's brief
    import write; from concurrent.futures import ThreadPoolExecutor
    for f in sorted(glob.glob(here + '/written/[bhpu]*.jsonl')): [write.learn(e) for e in map(json.loads, open(f)) if e['id'] not in {x.rsplit('-', 1)[0] for _, x in json.load(open(S + '/ids.json'))}]
    write.W = S + '/written'; os.makedirs(write.W, exist_ok=True); ids = [x.rsplit('-', 1)[0] for _, x in json.load(open(S + '/ids.json'))]
    with ThreadPoolExecutor(5) as ex: list(ex.map(lambda k: write.job(f's{k + 1}', ids[k * 10:k * 10 + 10]), range(5)))
    sys.exit()
if sys.argv[1:] != ['page']:
    R = random.Random(1728); by = collections.defaultdict(list)
    for i, e in W.items():
        if i in D and not e.get('bad'): by[src(D[i])].append(i)
    ids = []
    HARD = {'menacing', 'fierce', 'tense', 'eerie'}  # the designer: "for the two do pick two different tones if it exists for the category"
    for s, xs in sorted(by.items()):
        xs.sort(); R.shuffle(xs); opts = [(i, j) for i in xs for j in range(1, len(D[i]['tellings']) + 1) if W[i]['tellings'][j - 1]]
        a = opts[0]; ta = D[a[0]]['tellings'][a[1] - 1]['tone']
        rest = [o for o in opts if o[0] != a[0] and D[o[0]]['tellings'][o[1] - 1]['tone'] != ta]
        pref = [o for o in rest if (D[o[0]]['tellings'][o[1] - 1]['tone'] in HARD) != (ta in HARD) and D[o[0]].get('side') != D[a[0]].get('side')] or [o for o in rest if (D[o[0]]['tellings'][o[1] - 1]['tone'] in HARD) != (ta in HARD)] or rest or [o for o in opts if o[0] != a[0]]
        for i, j in (a, pref[0]):
            d, t = D[i]['tellings'][j - 1], W[i]['tellings'][j - 1]
            open(f'{here}/prompts/{i}-{j}.txt', 'w').write(prompt({**d, **({'place': t['place']} if t.get('place') else {})}, t, dark(D[i]))); ids.append((s, f'{i}-{j}'))
    json.dump(ids, open(S + '/ids.json', 'w')); open(S + '/ids.txt', 'w').write(''.join(f'{x}\n' for _, x in ids))
    print(len(ids), 'samples,', len(by), 'sources; drawn already', sum(os.path.exists(f'{here}/raw/pics/{x}.png') for _, x in ids))
