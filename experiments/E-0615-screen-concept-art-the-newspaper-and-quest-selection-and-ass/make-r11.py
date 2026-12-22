# E-0615 round 11 (D-1103 pt 2028): quest cards with the win chance as a big stamp on the right, the injury heart under it; the rest of
# the body stacked at the left beside it.
import os, re
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r10.py')).read())

STAMP = ("Every poster has the same fixed layout: its banner across its top (or the grey \"Company work\" chip, or, for a quest with neither, "
         "its timer chip); a painted 5:2 window of its place in the first picture's finish, the painting filling the window edge to edge, "
         "its difficulty pill on the window's top-left and its seats, small hollow brass circles on a dark plate, on the window's top-right; "
         "then the body under the window, in two parts side by side. At the body's right, about a third of the poster's width: the win "
         "chance as a big round red wax stamp, upright, its number large and bold in the middle, like a seal pressed onto the notice, and "
         "right under the stamp its cracked red heart with the injury chance. At the body's left, stacked: its name in bold serif; the foes "
         "row, always in this order, its weak icon, its resist icon, then its mod chips; its route as a row of small round icons; and its "
         "reward icons with their counts.")
QC11, n = re.subn(r"Every poster has the same fixed layout, each fact always in the same place.*?then the bottom row with only its reward icons and their counts\.", STAMP, QC10, flags=re.S)
assert n == 1, 'stamp'
open(os.path.join(here, 'prompts', 'QC11.txt'), 'w').write(QC11 + "\n")
print('QC11', len(QC11.split()), 'words', QC11.count('"') // 2, 'quoted')
