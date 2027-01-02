"""E-0809: crosses.py: a second look for Christian crosses, piece by piece and large, in every place whose prompt asks for none -> raw/crosses.json"""
import json, os; from concurrent.futures import ThreadPoolExecutor; from PIL import Image
from onlook import ask, R, here; import prompts
F = here + '/raw/crosses.json'; K = json.load(open(F)) if os.path.exists(F) else {}
def one(i):
    P = [f'{here}/raw/cut/{i}-{n}.webp' for n in (1, 2, 3)]; m = [os.path.getsize(p) for p in P]
    if K.get(i, [0])[0] == m: return i, K[i]
    I = [Image.open(p).convert('RGBA') for p in P]; b = Image.new('RGBA', (sum(x.width for x in I) + 80, max(x.height for x in I) + 40), (120, 120, 130, 255)); x = 20
    for q in I: b.alpha_composite(q, (x, 20)); x += q.width + 20
    f = f'{here}/raw/looks/cross-{i}.png'; b.convert('RGB').save(f); a = ask(f, 'Three woodcut cut-outs. Is there a Christian cross anywhere on them: on a roof, spire, gable, grave, wall, shield, banner or crown, or as a grave marker? Look at every tip of every roof. Round knobs, balls, spikes, flags, weather vanes, window bars, crossed beams, ropes and swords are not crosses. Answer first with one word, NONE, CROSS or UNSURE, then, if not NONE, one line: on which cut-out (left, middle, right), where and what exactly.'); os.remove(f); return i, [m, a]
if __name__ == '__main__':
    todo = [i for i, r in R.items() if 'no cross anywhere' in prompts.text(r)]
    with ThreadPoolExecutor(2) as p:
        for i, v in p.map(one, todo): K[i] = v; json.dump(K, open(F, 'w'), indent=0)
    print(len(todo), 'looked at'); [print('===', i, K[i][1]) for i in todo if not K[i][1].startswith('NONE')]
