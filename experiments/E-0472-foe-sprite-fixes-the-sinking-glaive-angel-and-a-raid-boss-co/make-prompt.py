"""E-0472: an E-0433 normal sheet prompt brought to the current sprite-sheet rule (D-1245, D-1103 points 1057, 1077): opaque on the
magenta template, INK_SHEET, the Effects line and the magenta Background line last; E-0439's held-item line.
python3 make-prompt.py <E-0433 prompt.txt> <out.txt>"""
import sys
src = open(sys.argv[1]).read().rstrip('\n').split('\n')
INK = "Ink and paint: finished cel-animation ink and paint: every shape outlined in a bold, solid, near-black ink line, the whole outer silhouette traced by the thickest line; flat color fills with one hard-edged shadow tone and a glossy highlight."
NOFX = "Effects: every cell shows only the character and what it holds. Draw no spell, magic, glow, aura, burst, slash trail, motion line, impact flash, sparks, smoke, projectile trail or any other effect anywhere; attacks are shown by the pose and the weapon alone, and the game adds every effect later. The figure's own eyes and markings keep the colours the subject names."
MAG = "Background: every cell's background is one plain, flat, pure magenta (#FF00FF), with nothing else behind the figure; every figure, with everything it holds, is enclosed by a continuous, bold, solid near-black (#000000 to #1A1A1A) outline that separates it from the magenta all the way round; the character, its clothes and items use no magenta (#FF00FF) and no near-magenta hot pink."
out = []
for l in src:
    if l.startswith('The first input image'): l = l.replace(" exactly where they are and the cells' backgrounds transparent.", " exactly where they are.")
    elif l.startswith('Every held weapon, tool'): l = "Keep each held item whole and clear. In narrow cells, including the hurt pose, tuck all gear close to the body so it fits inside the separators."
    elif l.startswith('No effects are painted') or l.startswith('Background:'): continue
    out.append(l)
p = '\n'.join(out + [INK, NOFX, MAG]) + '\n'
assert 'transparent' not in p
open(sys.argv[2], 'w').write(p); print(len(p.split()), 'words')
