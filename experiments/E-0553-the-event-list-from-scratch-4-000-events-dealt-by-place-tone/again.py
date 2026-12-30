"""Finished pictures that must be drawn again: python3 again.py ID.. (their prompts are ready or get rebuilt by warm_art.prompts). The old picture is kept in raw/SET/again/, the id leaves drawn.json, men_draw.py takes it up again."""
import json, os, shutil, sys
S = os.environ.setdefault('SET', 'heart')  # SET=pair: the men-only and women-only ones
import men_draw as M
os.makedirs(f'raw/{S}/again', exist_ok=True); PNG = M.PNG + '/'
for i in sys.argv[1:]:
    w = f'{M.B}pics/{i}.webp'
    if os.path.exists(w): shutil.copy2(w, f'raw/{S}/again/{i}.webp')
    if os.path.exists(PNG + i + '.png'): shutil.move(PNG + i + '.png', f'raw/{S}/again/{i}.png')
D = M.load(M.F); [D.pop(i, 0) for i in sys.argv[1:]]; M.save(M.F, D); print(len(sys.argv) - 1, 'to draw again')
