"""The seven covers the page opens, small: raw/page/img/*.webp and raw/art.json. python3 art.py"""
import glob, json
from pathlib import Path
from PIL import Image
H = Path(__file__).resolve().parent; O = H / 'raw/page/img'; C = Path('/mnt/work/airaider/assets/v6/covers'); P = Path(glob.glob(str(H.parent / 'E-0650-*/mock/art'))[0]); SET = json.load(open(C / 'set.json')); R = 420
# id, kind of cover, star, version, who is inside
L = [('cloak', 'catfolk', 3, 'standing', 'catkin-woman--tailoring-4-7'), ('iron', 'negotiation', 4, 'caged', 'southerner-man--thrall-melee-3-5k'), ('wood', 'athletics', 3, 'caged', 'northerner-man--thrall-smithing-2-5k'), ('rope', 'athletics', 3, 'tied', 'elf-man--thrall-lore-3-5k'),
     ('chain', 'negotiation', 5, 'tied', 'dragonkin-man--thrall-smithing-3-5k'), ('bundle', 'relics', 3, 'wrapped', 'leadership-4-1'), ('veil', 'relics', 4, 'veiled', 'magic-4-1'), ('five', 'southern-human', 5, 'standing', 'southerner-woman--dual-wield-2-7')]
def put(f, n, h):
    im = Image.open(f).convert('RGBA'); im = im.resize((round(im.width * h / im.height), round(h)), Image.LANCZOS); im.save(O / f'{n}.webp', quality=86, method=4)
out = []
for i, kind, s, v, who in L:
    rel = kind == 'relics'; size = SET['size'][f'cut/{kind}-{s}-{v}.webp']; per = 0 if rel else SET['person'][f'{kind}-{v}']; e = dict(id=i, s=s, v=v, ch=1 if rel else round(size[1] / per, 3))
    put(C / f'cut/{kind}-{s}-{v}.webp', f'{i}-cover', R * min(1.4, e['ch']))
    o = lambda x: C / f'open/{kind}-{s}-{x}.webp'
    put(o({'standing': 'fly-standing', 'caged': 'cloth', 'tied': 'fly-standing', 'wrapped': 'cloth-wrapped', 'veiled': 'cloth-veiled'}[v]), f'{i}-fly', R * .85)
    if v == 'standing': put(o('thing-standing'), f'{i}-thing', R * .45)
    if v in ('caged', 'tied', 'wrapped'): put(o({'caged': 'burst', 'tied': 'snap', 'wrapped': 'ties'}[v]), f'{i}-bits', R * 1.2)
    if v == 'veiled': put(o('pillar'), f'{i}-pillar', R * .42)
    put(f'/mnt/work/airaider/assets/v6/relics/{who}.webp' if rel else P / f'{who}.webp', f'{i}-body', R * (.7 if v == 'wrapped' else .56 if rel else 1))
    out.append(e)
Image.open(P / 'bg-t3.jpg').convert('RGB').resize((1280, 720)).crop((0, 40, 1280, 720)).save(O / 'bg.webp', quality=78)
json.dump(out, open(H / 'raw/art.json', 'w')); print(out, sum(f.stat().st_size for f in O.iterdir()) // 1024, 'KB')
