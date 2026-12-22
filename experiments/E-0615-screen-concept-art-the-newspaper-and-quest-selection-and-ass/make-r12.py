# E-0615 round 12 (D-1103 pt 2031): the win stamp raised to overlap the window's bottom-right corner, the injury heart under it beside the
# name and foes row; the route on its own full-width row, the rewards under it.
import os, re
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r11.py')).read())
STAMP2 = ("Every poster has the same fixed layout: its banner across its top (or the grey \"Company work\" chip, or, for a quest with neither, "
          "its timer chip); a painted 5:2 window of its place in the first picture's finish, the painting filling the window edge to edge, "
          "its difficulty pill on the window's top-left and its seats, small hollow brass circles on a dark plate, on the window's top-right; "
          "the win chance as a big round red wax stamp, upright, its number large and bold, pressed over the window's bottom-right corner so "
          "it overlaps the painting a little; under the window, at the right, right under the stamp, its cracked red heart with the injury "
          "chance; at the left, beside the heart, its name in bold serif and under it the foes row, always in this order, its weak icon, its "
          "resist icon, then its mod chips; then its route as a row of small round icons running across the poster's whole width; then its "
          "reward icons with their counts.")
QC12, n = re.subn(r"Every poster has the same fixed layout: its banner across its top.*?and its reward icons with their counts\.", STAMP2, QC11, flags=re.S)
assert n == 1, 'stamp2'
open(os.path.join(here, 'prompts', 'QC12.txt'), 'w').write(QC12 + "\n")
print('QC12', len(QC12.split()), 'words')
