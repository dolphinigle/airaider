"""one accepted enemy's sheet drawn again from drawn/ (its prompt is written anew, the old picture stays beside it as old-*.png):
  PILOT=pilot-rest python3 -B again4.py ID [FIELD "new line of table 4"]      then: twenty.py draw sheet 1 sheet-ID"""
import os, sys, json, twenty as T; from PIL import Image
E, i = T.E, sys.argv[1]; f = f"{T.HERE}/drawn/{next(t['id'] for t in E.DATA if i.startswith(t['id'] + '-'))}.json"; D = json.load(open(f)); x = D[i]
if len(sys.argv) > 3: x['art'][sys.argv[2]] = sys.argv[3]; json.dump(D, open(f, 'w'), indent=1, ensure_ascii=False); a = f.replace('/drawn/', '/art/'); A = json.load(open(a)); [r.update({sys.argv[2]: sys.argv[3]}) for r in A if i.endswith('-' + r['id']) and r['who'] == x['art']['who']]; json.dump(A, open(a, 'w'), indent=1, ensure_ascii=False)
open(f'{E.HERE}/prompts/sheet-{i}.txt', 'w').write(E.text({**x['art'], 'id': i}, x['concept'])); s, o = f'{T.W}/out/splash-{i}.png', f'{T.W}/out/sheet-{i}.png'
if not os.path.exists(s): Image.open(f'/mnt/work/airaider-enemies-v6/splash/{i}.webp').save(s)
if os.path.exists(o): os.replace(o, f'{T.W}/out/old-{os.path.getmtime(o):.0f}-sheet-{i}.png')
print(open(f'{E.HERE}/prompts/sheet-{i}.txt').read())
