"""Step 2b. The same accepted picture with its hanging cloth filled in flat green: its exact shape, where the difference of the two paintings is not clean.
  python3 -B mask.py ROOM..  -> prompts/<room>-mask.txt; then bash pic.sh ROOM-mask "" <the accepted picture>; cut.py takes raw/pics/<room>-mask.png when it is there"""
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); from make import rows, where; from rooms import W, HH, SET
def prompt(r):
    P = 'place' if SET == 'quest' else 'room'; return f'''Edit the attached picture, a {P} in a 2D side-view fantasy game, into a cut-out guide. The very same picture, with only some cloth coloured in.

Filled completely with one flat pure green, #00FF00: {'; '.join(f"the {o['name']} ({where(o['box'])})" for o in rows(r))}. The whole silhouette of each cloth is green: also its gold or coloured border, its fringe down to the last tip, its emblem, folds and black outline. One even color without shading, in exactly the shape and place the cloth has now, so that nothing of it is left to see. The poles, rods, rings, cords and hooks that hold it keep their own look, and so does everything in front of it.

Everything else in the picture stays exactly as it is: same place, size, shape and colors, same framing, {W} × {HH} pixels, filled edge to edge. Flat magenta, #FF00FF, stays flat magenta. No text, letters or numbers.
'''
if __name__ == '__main__':
    for r in sys.argv[1:]: open(f'{H}/prompts/{r}-mask.txt', 'w').write(prompt(r))
