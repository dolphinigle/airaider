# Copies v5's work sprites (two frames each) for round 4's stages into spr/. Usage: build-spr.py
import os, shutil
H = os.path.dirname(os.path.abspath(__file__)); U = os.path.abspath(f'{H}/../../../v5/public/img/units'); os.makedirs(f'{H}/spr', exist_ok=True)
S = {'f': ['orc-woman/nature', 'southerner-man/nature', 'orc-man/thrall-nature', 'wolfkin-man/thrall-nature', 'westerner-man/nature', 'dragonkin-man/nature'],
     's': ['orc-woman/smithing', 'northerner-man/smithing', 'elf-man/thrall-smithing', 'wolfkin-man/thrall-smithing', 'northerner-man/thrall-smithing', 'orc-man/thrall-smithing', 'westerner-man/thrall-smithing']}
for k, L in S.items():
    for i, u in enumerate(L):
        for a, b in (('work', 'a'), ('work-b', 'b')): shutil.copy(f'{U}/{u}-{a}.webp', f'{H}/spr/{k}{i}-{b}.webp')
print(len(os.listdir(f'{H}/spr')), 'files')
