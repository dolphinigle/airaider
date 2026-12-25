"""Accepted redraws take the old pictures' place: python3 pictures_take.py ID .. | rooms. The old picture and prompt stay in redraw/old/ (a second old one as ID-2)."""
import json, os, shutil, sys
B = '/mnt/work/airaider/airaider-events/'; R = B + 'redraw/'
def free(folder, i, ext): return next(p for p in [f'{folder}{i}{ext}'] + [f'{folder}{i}-{n}{ext}' for n in range(2, 9)] if not os.path.exists(p))
L = list(json.load(open('table/art/rooms.json'))) if sys.argv[1:] == ['rooms'] else sys.argv[1:]; os.makedirs(R + 'old/prompts', exist_ok=True)
L = [i for i in L if os.path.exists(f'{R}{i}.png') and open(f'{R}{i}.png', 'rb').read() != open(f'{B}pics/{i}.png', 'rb').read()]
for i in L:
    shutil.copy2(f'{B}pics/{i}.png', free(R + 'old/', i, '.png')); shutil.copy2(f'{R}{i}.png', f'{B}pics/{i}.tmp'); os.replace(f'{B}pics/{i}.tmp', f'{B}pics/{i}.png')
    if os.path.exists(f'{R}prompts/{i}.txt'):
        if os.path.exists(f'{B}prompts/{i}.txt'): shutil.copy2(f'{B}prompts/{i}.txt', free(R + 'old/prompts/', i, '.txt'))
        shutil.copy2(f'{R}prompts/{i}.txt', f'{B}prompts/{i}.txt')
print(len(L), 'taken over')
