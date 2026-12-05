"""E-0462 follow-up (magenta, no effects drawn): the prompts, in raw/noeffects/prompts/ and prompt-noeffects-<merc>.txt.
Both on t-v76 with magenta cells (the half-size first line), as WK in the magenta follow-up:
  wolfkin  magprompt.py's W-half (prompt-nobg.txt + the Background line) with the edits below
  woman    the southerner woman m17-mx6cg20h's own live "== sheet" prompt with prompt-nobg's five removals (magprompt.nobg), the
           half-size first line it already has, the same edits
Edits (every one asserted to hit):
  1. the first line: the stand-in's burst marks only the attack's reach, and is not drawn
  2. the pose idea's effect words: wolfkin "a bright arc ending inside the cell" -> the blade's end; woman "a brief blade glint, " out
  3. the A/B line's "at most a short burst ..." sentence -> the attack shown by the pose and the weapon alone
  4. a new "Effects:" line before the Background line: no effect drawn anywhere, the game adds them
  5. the Background line: "and every effect" out; the colour ban narrowed to magenta itself (pinks and purples allowed). Still last.
  python3 nfprompt.py"""
import os
from magprompt import nobg, sub, GEN
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'raw/noeffects/prompts'; os.makedirs(OUT, exist_ok=True)

OLD_BG = open('raw/magenta/prompts/BG.txt').read().strip()
BG = ("Background: every cell's background is one plain, flat, pure magenta (#FF00FF), with nothing else behind the figure; every "
      "figure, with everything it holds, is enclosed by a continuous, bold, solid near-black (#000000 to #1A1A1A) outline that "
      "separates it from the magenta all the way round; the character, its clothes and items use no magenta (#FF00FF) and no "
      "near-magenta hot pink.")
FX = ("Effects: every cell shows only the character and what it holds. Draw no spell, magic, glow, aura, burst, slash trail, motion "
      "line, impact flash, sparks, smoke, projectile trail or any other effect anywhere; attacks are shown by the pose and the "
      "weapon alone, and the game adds every effect later.")
E1 = ("Each cell holds a plain stand-in figure that shows the size, where the feet go and, in the wide cell, how far the attack's burst reaches: replace it with the character in that cell's pose, and leave no stand-in.",
      "Each cell holds a plain stand-in figure that shows the size, where the feet go and, in the wide cell, how far the attack reaches (its burst shape only marks that reach): replace it with the character in that cell's pose, and leave no stand-in and no burst.")
E3 = ("The wind-up and the attack show at most a short burst just leaving the hand or weapon, well inside the cell, like the wide cell's stand-in burst; the game adds the big effects later.",
      "The wind-up and the attack are shown by the pose and the weapon alone, well inside the cell.")
E2 = {'wolfkin': ("laughing, a bright arc ending inside the cell,", "laughing, the greatsword's tip ending inside the cell,"),
      'woman': ("at full reach, a brief blade glint, jaw set.", "at full reach, jaw set.")}


def edit(s, merc):
    s = sub(s, *E1); s = sub(s, *E2[merc]); s = sub(s, *E3)
    lines = s.rstrip().split('\n'); assert lines[-1] == OLD_BG, lines[-1][:60]
    return '\n'.join(lines[:-1] + [FX, BG])


w = open('raw/magenta/prompts/W-half.txt').read().rstrip()
t = open(f'{GEN}/m17-mx6cg20h/prompts.txt').read(); x = t[t.index('== sheet\n') + 9:].rstrip()
x = nobg(x) + '\n' + OLD_BG
P = {'wolfkin': edit(w, 'wolfkin'), 'woman': edit(x, 'woman')}
WORDS = ('burst', 'spell', 'effect', 'glow', 'magic', 'flash', 'spark', 'trail', 'aura', 'arc ', 'glint', 'bright', 'shine', 'smoke', 'light')
for k, v in P.items():
    open(f'{OUT}/{k}.txt', 'w').write(v + '\n'); open(f'prompt-noeffects-{k}.txt', 'w').write(v + '\n')
    print(k, len(v.split()), 'words; last line:', v.split('\n')[-1][:50])
    for i, l in enumerate(v.split('\n')):
        for wd in WORDS:
            j = l.lower().find(wd)
            while j >= 0:
                print(f'   L{i+1} {wd!r}: ...{l[max(0, j-50):j+60]}...'); j = l.lower().find(wd, j + 1)
