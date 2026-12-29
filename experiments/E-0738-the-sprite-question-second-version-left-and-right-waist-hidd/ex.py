"""the people whose pictures explain the additions on the designer's page"""
import os, glob; from read import *
EX = ['westerner-man--thrall-smithing-2', 'wolfkin-man--smithing-4', 'catkin-man--single-weapon-3', 'orc-man--intimidation-7', 'catkin-man--fae-1', 'northerner-man--cooking-2', 'wolfkin-man--thrall-cooking-2', 'northerner-woman--two-handed-graceful-2', 'northerner-woman--thrall-melee-1', 'catkin-man--thrall-intimidation-5', 'westerner-woman--leadership-4', 'wolfkin-woman--cooking-6']
S = glob.glob('/mnt/work/airaider/airaider-data/experiments/E-0737-*/raw')[0]
for u in EX:
    for e in ('png', 'json'):
        q = f'{FX}/cut/{u}.{e}'; os.path.lexists(q) or os.symlink(f'{S}/cut/{u}.{e}', q)
if __name__ == '__main__':
    bulk(EX, 7)
    for u in EX: build(u)
