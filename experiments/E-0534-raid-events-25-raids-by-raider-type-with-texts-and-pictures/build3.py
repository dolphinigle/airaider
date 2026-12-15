# E-0534 round 3: raids3.py -> v5/src/engine/data/raid-events.json (the engine's raid events, the shape of round 1's build.py) and
# prompts3/<ID>-t<k>.txt (E-0516's prompt form). python3 build3.py; then draw3.sh draws what is missing.
import json, os, re
from raids3 import E
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..'))
PA = open(os.path.join(root, 'experiments', 'E-0516-event-concepts-the-full-list-2-000-by-family-with-variations', 'pics', 'prompts_all.py')).read()
ns = {n: json.loads(re.search(rf'^{n} = (".*")$', PA, re.M).group(1)) for n in ('FRAME', 'SLICE', 'MIDDLE', 'HOT', 'STYLE', 'STYLE_REF', 'BEAST_RULE')}
PEOPLE = {'slice': ns['SLICE'].replace(' A cosy, homely or funny everyday moment.', ''), 'hot': ns['HOT'],
          'middle': 'Every person is a hot, very attractive adult like the cast of a popular modern gacha game, in practical outfits that show a little skin.'}
TAKES = [{'A': None, 'B': None, 'only': w} for w in ('m', 'f', 'mixed', 'mixed')]
GLINE = [' Only men.', ' Only women.', ' Men and women.', ' Men and women.']
out, reuse, bad, titles = [], {}, [], set()
os.makedirs(os.path.join(here, 'prompts3'), exist_ok=True)
for e in E:
    for k, t in enumerate(e['takes']):
        key = f"{e['id']}-t{k + 1}"; w, s = len(t[1].split()), len(t[2].split())
        if not 15 <= w <= 35 or re.search(r'\d', t[1]): bad.append(f'{key} news {w} words')
        if not 50 <= s <= 95: bad.append(f'{key} scene {s} words')
        if re.search(r'\b(child|children|girl|boy|lad|kid|teen)\b', t[1] + ' ' + t[2], re.I) or re.search(r'\bfort\b', t[2], re.I): bad.append(f'{key} a barred word')
        if t[0] in titles: bad.append(f'{key} title twice')
        titles.add(t[0])
        if len(t) > 3: reuse[key] = t[3]
        open(os.path.join(here, 'prompts3', key + '.txt'), 'w').write('\n\n'.join([ns['FRAME'], t[2] + GLINE[k], ns['BEAST_RULE'], PEOPLE[e['tone']], ns['STYLE'], ns['STYLE_REF']]) + '\n')
    out.append({'id': e['id'], 'raiders': e['raiders'], 'tone': e['tone'], 'ai': e['ai'], 'news': [t[1] for t in e['takes']], 'texts': [{'t': t[0], 'l': t[1]} for t in e['takes']], 'takes': TAKES})
assert not bad, bad
json.dump(out, open(os.path.join(root, 'v5', 'src', 'engine', 'data', 'raid-events.json'), 'w'), indent=1, ensure_ascii=False)
json.dump(reuse, open(os.path.join(here, 'reuse3.json'), 'w'), indent=1)
print(len(out), 'events,', sum(len(e['takes']) for e in E), 'prompts,', len(reuse), 'already drawn')
