"""one fighter for each way of attacking, read for the weapon effects shown to the designer (rows 1 and 3 of the sheet)"""
import os, glob; from read import *
W = {'sword': 'easterner-woman--single-weapon-4', 'dual': 'catkin-man--dual-wield-2', 'dual2': 'orc-man--dual-wield-3', 'heavy': 'northerner-man--two-handed-heavy-1', 'graceful': 'catkin-woman--two-handed-graceful-4', 'spear': 'southerner-man--weapon-and-shield-3', 'shield': 'dragonkin-man--weapon-and-shield-5', 'whip': 'elf-woman--blood-1', 'bow': 'catkin-man--bow-1', 'crossbow': 'catkin-woman--crossbow-2', 'gun': 'dragonkin-woman--firearm-3', 'throw': 'easterner-woman--throwing-2', 'fist': 'orc-woman--unarmed-3', 'claw': 'catkin-woman--melee-natural-or-beast-3', 'breath': 'dragonkin-man--frost-2', 'ball': 'catkin-woman--frost-2', 'shards': 'catkin-man--blood-2', 'creature': 'dragonkin-woman--draconic-2', 'holy': 'dragonkin-woman--holy-2'}
S = glob.glob('/mnt/work/airaider/airaider-data/experiments/E-0737-*/raw')[0]
for u in W.values():
    for e in ('png', 'json'):
        q = f'{FX}/cut/{u}.{e}'
        if not os.path.exists(f'{S}/cut/{u}.{e}'): continue
        os.path.lexists(q) or os.symlink(f'{S}/cut/{u}.{e}', q)
if __name__ == '__main__':
    T = [threading.Thread(target=lambda u=u, k=k: ask(u, k, load(u)[0], '-w')) for u in W.values() for k in (2, 0)]
    for i in range(0, len(T), 9): [t.start() for t in T[i:i + 9]]; [t.join() for t in T[i:i + 9]]
    print('done', len(T))
