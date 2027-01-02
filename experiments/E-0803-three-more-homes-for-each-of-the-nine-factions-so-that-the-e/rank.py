"""rank.py [faction ...]: the homes of a faction in one sheet in mixed order, without saying which is the accepted one: Haiku scores how grand each is -> raw/look/rank-<faction>.txt.   rank.py people <id:x:y> ...: a 768 x 512 piece at twice its size: who are these people"""
import pathlib, random, re, subprocess, sys
from PIL import Image
from look_names import NAME
h = pathlib.Path(__file__).resolve().parent; eye = next(h.parent.glob('E-0792*')) / 'look.py'
def ask(im, q):
    f = h / f'raw/look/tmp-{random.random()}.png'; im.save(f); t = subprocess.run(['nice', '-n', '19', 'python3', str(eye), str(f), q], capture_output=True, text=True).stdout.strip(); f.unlink(); return t
def pic(i): return Image.open(f'/mnt/work/airaider/assets/v6/faction-homes/{NAME[i[:-2]]}.webp' if i.endswith('-1') else h / f'raw/pics/{i}.png').convert('RGB')
if sys.argv[1:2] == ['people']:
    for a in sys.argv[2:]:
        i, x, y = a.split(':'); im = pic(i).crop((int(x), int(y), int(x) + 768, int(y) + 512)).resize((1536, 1024), Image.LANCZOS)
        print(f'== {a}\n' + ask(im, 'A piece of a fantasy painting, enlarged. Look at every living figure. For the nearest eight: who are they (plain human, furry wolf man, woman with wolf ears, furry cat man, woman with cat ears, scaled dragon man, orc ...)? How many are plain humans with nothing animal about them? Any malformed body, wrong head, odd or doubled tail? Anybody who is clearly a child? Short lines.'), flush=True)
else:
    from table import T
    for k in sys.argv[1:] or NAME:
        o = [1] + [r[0] for r in T[k][1]]; random.Random(k).shuffle(o); s = Image.new('RGB', (1560, 524 * ((len(o) + 1) // 2)))
        for n, j in enumerate(o): s.paste(pic(f'{k}-{j}').resize((768, 512), Image.LANCZOS), ((n % 2) * 792, (n // 2) * 524))
        t = ask(s, f'{len(o)} fantasy paintings of places of one people, in rows of two: A top left, B top right, C and D in the second row' + (', E alone in the third row' if len(o) > 4 else '') + '. For each, score from 1 to 10 how GRAND the place is (size, height, depth, awe; halls and caves count the same as cities), with a reason of at most 12 words. Write each as "A: 8, reason". Then: which is clearly the least grand, if any? Do any two look like the same place? Does any one not belong to the same people as the others, by buildings and colours?')
        key = ' '.join(f'{"ABCDE"[n]}={k}-{j}' for n, j in enumerate(o)); (h / f'raw/look/rank-{k}.txt').write_text(key + '\n' + t); print(f'== {key}\n{t}', flush=True)
