"""the demo for the designer: 14 of the cast on the new cut-outs (E-0737 raw/cut2) and two characters v5 drew in the game, through the table's columns and one look (tag -d)
  CUT=cut2 python3 -B demo16.py"""
import os; os.environ['CUT'] = 'cut2'
import glob; from table import *; import read, cuts
CAST = ['wolfkin-man--mining-5', 'westerner-man--spirit-unorthodox-4', 'wolfkin-man--doctor-3', 'westerner-woman--leadership-4', 'southerner-man--melee-unorthodox-3', 'westerner-woman--frost-2', 'northerner-woman--animal-handling-1', 'westerner-man--thrall-cooking-5', 'dragonkin-woman--thrall-lore-2', 'westerner-man--thrall-smithing-2', 'southerner-man--thrall-dual-wield-2', 'southerner-woman--thrall-ranged-4', 'dragonkin-man--crossbow-3', 'orc-woman--unarmed-3']
GAME = {'v5--jarg': 'c2081-my5x5zbv', 'v5--faelan': 'm1623-my4oh61y'}; GEN = '/mnt/work/airaider/1/v5/public/img/gen/'; NAME = {'angry': 'serious', 'surprised': 'hurt'}; S = glob.glob('/mnt/work/airaider/airaider-data/experiments/E-0737-*/raw')[0]
os.makedirs(cuts.C, exist_ok=True)
for u in CAST:
    for e in ('png', 'json'): os.path.lexists(f'{cuts.C}/{u}.{e}') or os.symlink(f'{S}/cut2/{u}.{e}', f'{cuts.C}/{u}.{e}')
for u, d in GAME.items():      # the game already cut these out: its 14 pictures go on one sheet, the poses are its own writer's
    a = json.load(open(f'{GEN}{d}/answer.json')); l = json.load(open(f'{GEN}{d}/look.json')); sp = l['look']['spec'] if 'spec' in l['look'] else l['spec']; PEOPLE[u.replace('--', '/', 1)] = {'name': f"{l['input']['name']}, {sp['name']}", 'kit': sp['gear'], 'heightCm': sp['height_cm'], 'art': a, 'sheet': f'{GEN}{d}/sheet.png', 'old': False}
    if os.path.exists(f'{cuts.C}/{u}.json'): continue
    B = {}; F_ = {n: Image.open(f'{GEN}{d}/u-{NAME.get(n, n)}.webp').convert('RGBA') for n in NM}; x = 0; F_ = {n: i.crop(i.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()) for n, i in F_.items()}; W = sum(i.width + 20 for i in F_.values()); sh = Image.new('RGBA', (W, 520))
    for n, i in F_.items(): sh.paste(i, (x, 0)); B[n] = {'box': [x, 0, x + i.width, i.height], 'cell': [x, 0, x + i.width, i.height]}; x += i.width + 20
    sh.save(f'{cuts.C}/{u}.png'); json.dump({'size': [W, 520], 'notes': [], 'frames': B}, open(f'{cuts.C}/{u}.json', 'w'))
ALL = CAST + list(GAME)
if __name__ == '__main__':
    from concurrent.futures import ThreadPoolExecutor as X
    h0 = read.hint; read.hint = lambda u, g: h0(u, g) + told(u, g)
    def one(z):
        try: fields(z[0]); ask(z[0], z[1], load(z[0])[0], '-d'); return 1
        except Exception as e: print('ERR', z, repr(e)[:300], flush=True); return 0
    with X(8) as ex: print('table', len(list(ex.map(fields, ALL))), time.strftime('%H:%M:%S'), flush=True)
    with X(9) as ex: print('read', sum(ex.map(one, [(u, k) for u in ALL for k in range(3)])), time.strftime('%H:%M:%S'), flush=True)
