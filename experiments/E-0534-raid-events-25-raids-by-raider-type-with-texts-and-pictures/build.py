# E-0534: raids.py -> v5/src/engine/data/raid-events.json (the engine's raid events) and prompts/<ID>-t<k>.txt (E-0516's prompt form:
# the frame, the take's scene with its gender line, the beastfolk rule, the people line by tone, the style line, the style reference;
# the lines verbatim from E-0516 pics/prompts_all.py). Takes in the castless order of point 1586: men only, women only, mixed, mixed.
import json, os, re
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..'))
from raids import RAIDS
PA = open(os.path.join(root, 'experiments', 'E-0516-event-concepts-the-full-list-2-000-by-family-with-variations', 'pics', 'prompts_all.py')).read()
ns = {}
for name in ('FRAME', 'SLICE', 'MIDDLE', 'HOT', 'STYLE', 'STYLE_REF', 'BEAST_RULE'):
    ns[name] = re.search(rf'^{name} = (".*")$', PA, re.M).group(1); ns[name] = json.loads(ns[name])
ns['PEOPLE'] = {'slice': ns['SLICE'], 'middle': ns['MIDDLE'], 'hot': ns['HOT']}
TAKES = [{'A': None, 'B': None, 'only': 'm'}, {'A': None, 'B': None, 'only': 'f'}, {'A': None, 'B': None, 'only': 'mixed'}, {'A': None, 'B': None, 'only': 'mixed'}]
GLINE = [' Only men.', ' Only women.', ' Men and women.', ' Men and women.']
TYPES = ['Bandits', 'Slavers', 'Soldiers', 'Tribesmen', 'Beasts']
out, problems = [], []
os.makedirs(os.path.join(here, 'prompts'), exist_ok=True)
for r in RAIDS:
    assert r['raiders'] in TYPES and r['tone'] in ('slice', 'middle', 'hot') and len(r['news']) == 4 and len(r['takes']) == 4, r['id']
    for n in r['news']:
        w = len(n.split())
        if not 15 <= w <= 35 or re.search(r'\d', n): problems.append(f"{r['id']} news ({w} words): {n}")
    for k, (title, scene) in enumerate(r['takes']):
        w = len(scene.split())
        if not 25 <= w <= 90: problems.append(f"{r['id']}-t{k+1} scene {w} words")
        open(os.path.join(here, 'prompts', f"{r['id']}-t{k+1}.txt"), 'w').write('\n\n'.join([ns['FRAME'], scene + GLINE[k], ns['BEAST_RULE'], ns['PEOPLE'][r['tone']], ns['STYLE'], ns['STYLE_REF']]) + '\n')
    out.append({'id': r['id'], 'raiders': r['raiders'], 'tone': r['tone'], 'ai': r['ai'], 'news': r['news'],
                'texts': [{'t': t, 'l': r['news'][k]} for k, (t, _) in enumerate(r['takes'])], 'takes': TAKES})
by = {t: sum(1 for r in RAIDS if r['raiders'] == t) for t in TYPES}
assert all(v == 5 for v in by.values()), by
json.dump(out, open(os.path.join(root, 'v5', 'src', 'engine', 'data', 'raid-events.json'), 'w'), indent=1, ensure_ascii=False)
print(f'{len(out)} raid events, {4 * len(out)} prompts; by raiders {by}; problems {len(problems)}', *problems, sep='\n  ')
