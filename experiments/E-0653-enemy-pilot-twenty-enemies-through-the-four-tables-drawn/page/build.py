"""the pilot's page -> /mnt/work/airaider-splash/pages/enemy1/p"""
import json, os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); W = '/mnt/work/airaider-splash/pages/enemy1'; O = W + '/p'; os.makedirs(O, exist_ok=True); T = lambda k: {x['id']: x for x in json.load(open(f'{H}/../table/{k}.json'))}; K, L, I, A = map(T, ('concept', 'splash', 'sprite', 'art')); D = []
order = sorted(K, key=lambda i: (['normal', 'elite', 'boss'].index(K[i]['rank']), list(K).index(i)))
strip = Image.new('RGB', (160 * 20, 160)); Q = {'splash': 's', 'sheet': 'a', 'words': 'w'}
for j, i in enumerate(order):
    for k, q in Q.items():
        s = f'{W}/out/{k}-{i}.png'
        if os.path.exists(s):
            m = Image.open(s).convert('RGB'); m.save(f'{O}/{q}{j}.webp', quality=90, method=4)
            if k == 'splash': strip.paste(m.resize((160, 160)), (160 * j, 0))
    D.append(K[i] | {k: L[i][k] for k in ('pose', 'place')} | {'n': j, 'idea': I[i], 'art': A[i], 'words': os.path.exists(f'{W}/out/words-{i}.png')})
strip.save(O + '/t.webp', quality=82)
open(O + '/index.html', 'w').write(open(H + '/template.html').read().replace('/*DATA*/', json.dumps(D, ensure_ascii=False).replace('</', '<\\/'))); print(len(D), [f for f in sorted(os.listdir(O))])
