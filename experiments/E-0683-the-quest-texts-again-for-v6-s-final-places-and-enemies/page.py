"""The reading page: 60 texts at random a voice, and 36 places (one an enemy) with every text -> airaider-splash/pages/quest-texts/. python3 page.py (after final.py)"""
import json, os, random, shutil, glob
H = os.path.dirname(os.path.abspath(__file__)); O = '/mnt/work/airaider/airaider-splash/pages/quest-texts'; os.makedirs(O, exist_ok=True)
import quests as q
COL = dict(jarldom=('#9ec7dc', '#1c3452'), kingdom=('#233468', '#efe2c0'), empire=('#af3328', '#f3dfb4'), isles=('#f3a310', '#3a2410'), tribes=('#775441', '#f0e2c4'), bazaar=('#704063', '#f0dcb0'), woods=('#b2d67e', '#22461e'), throne=('#2c2828', '#e8a83a'), horde=('#1e4a2c', '#e8d6aa'), none=('#cdb98f', '#2f2015'))
T = [json.loads(l) for l in open(H + '/quest-texts.jsonl')]; g = random.Random(5); byfoe = {}
for r in T: byfoe.setdefault(r['enemy'], []).append(r)
P = [g.choice(byfoe[e]) for e in sorted(byfoe)]; g.shuffle(P)
for v in COL:
    if v != 'none': shutil.copy(glob.glob(H + f'/../E-0673-*/raw/marks/mark-{v}.webp')[0], O)
D = dict(f=[dict(id=v, n=q.FN[v]['name'] if v != 'none' else 'Ordinary people', c=c, i=i) for v, (c, i) in COL.items()], s=json.load(open(H + '/raw/quests/sample.json')), p=[dict(place=r['place'], enemy=r['enemy'], look=q.LOOK[r['id']], t={v: r[v] for v in COL if v in r}) for r in P])
n = sum(len(r[v]) for r in T for v in COL if v in r)
open(O + '/index.html', 'w').write(open(H + '/page.html').read().replace('<!--N-->', f'{n:,}').replace('/*DATA*/', json.dumps(D, ensure_ascii=False).replace('</', '<\\/'))); print(n, os.listdir(O), os.path.getsize(O + '/index.html') // 1024, 'KB')
