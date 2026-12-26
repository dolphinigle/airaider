"""Accepted redraws take the old pictures' place: python3 pictures_take.py ID .. | rooms. The old picture and prompt stay in redraw/old/ (a second old one as ID-2).
The set holds WebP since 2026-12-26: the new picture goes in as PNG and the old WebP leaves; /to-webp makes the new one."""
import json, os, shutil, sys
from final_pic import final
B = '/mnt/work/airaider/airaider-events/'; R = B + 'redraw/'
def free(folder, i, ext): return next(p for p in [f'{folder}{i}{ext}'] + [f'{folder}{i}-{n}{ext}' for n in range(2, 9)] if not os.path.exists(p))
L = list(json.load(open('table/art/rooms.json'))) if sys.argv[1:] == ['rooms'] else sys.argv[1:]; os.makedirs(R + 'old/prompts', exist_ok=True)
def taken(i):  # the same file, or the WebP made from it (it carries its PNG's time, and the PNG the redraw's)
    a, b = f'{R}{i}.png', final(i); return os.stat(a).st_mtime_ns == os.stat(b).st_mtime_ns if b.endswith('.webp') else open(a, 'rb').read() == open(b, 'rb').read()
L = [i for i in L if os.path.exists(f'{R}{i}.png') and not taken(i)]
for i in L:
    old = final(i); shutil.copy2(old, free(R + 'old/', i, os.path.splitext(old)[1])); shutil.copy2(f'{R}{i}.png', f'{B}pics/{i}.tmp'); os.replace(f'{B}pics/{i}.tmp', f'{B}pics/{i}.png')
    if os.path.exists(f'{B}pics/{i}.webp'): os.remove(f'{B}pics/{i}.webp')
    if os.path.exists(f'{R}prompts/{i}.txt'):
        if os.path.exists(f'{B}prompts/{i}.txt'): shutil.copy2(f'{B}prompts/{i}.txt', free(R + 'old/prompts/', i, '.txt'))
        shutil.copy2(f'{R}prompts/{i}.txt', f'{B}prompts/{i}.txt')
print(len(L), 'taken over')
