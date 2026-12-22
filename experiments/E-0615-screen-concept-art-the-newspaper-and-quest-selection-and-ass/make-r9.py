# E-0615 round 9 (D-1103 pt 2024).
#   PFD  the paper for a week with no events, same layout as the other weeks: an ordinary unrelated story in the usual lead frame (a brown
#        ink drawing, its title over it), no merc comment (mercs comment only on events), the right column only This Week, Coming Up and
#        the button, filler only in the empty minor-news column.
#   QC9  quest selection with each card rearranged: the squad size on the window's top-right, the win seal beside the name, the bottom row
#        only the injury chance and the reward.
import os, re
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r8.py')).read())

CENTRE2 = ("The centre column, from 27% to 73% of the width: the week's lead slot, laid out as in any week, holds an ordinary unrelated "
           "story: its picture across the column's whole width, filling its frame edge to edge in a 3:2 shape, but drawn by hand in brown ink "
           "on the paper's own cream like an old newspaper illustration, no colour, shaded with parallel lines only and no cross-hatching: an "
           "old stone watermill on a river bank turning again, its wooden wheel solid and round with plain flat paddles and no spokes, water "
           "spilling off it, a grown miller in his fifties in an apron standing in its doorway, ducks on the water. Its title over the "
           "picture's top-left in large bold white serif letters with a dark outline, \"The Old Mill at Ashford Turns Again\", no stars. Under "
           "the picture, its story in a few short lines of brown serif: \"After three dry summers the river is back, and so is the bread.\" "
           "No merc comments on it: mercs speak only about the company's own events.")
PFD, n = re.subn(r"The centre column, from 27% to 73% of the width: a big unrelated story fills it.*?\"Twice the milk\? No\. Twice the trouble\.\"", CENTRE2, PFC, flags=re.S)
assert n == 1, 'centre2'
PFD, n = re.subn(r" Then, filling the spare space, a boxed advertisement with a thin brown ink border, a tiny engraving of a round wooden bathtub.*?no body text\.", "", PFD, flags=re.S)
assert n == 1, 'right filler'
PFD = PFD.replace("This week nothing happened to the company: there are no events and no story pictures, only the paper's own filler;",
                  "This week nothing happened to the company: there are no events, so the lead slot holds an unrelated story and the empty minor-news column holds the paper's own filler;")

QC9 = fix('QC9', QC8, [
    ("its difficulty pill on the window's top-left; its name in bold serif; a row with its weak and resist icons and its mod chips; its route as a row of small round icons; one row with its seal and heart at the left and its reward and seats at the right.",
     "its difficulty pill on the window's top-left and its seats, small hollow brass circles on a dark plate, on the window's top-right; then one row with its name in bold serif at the left and its round red wax win seal at the right; then a row with its weak and resist icons and its mod chips; then its route as a row of small round icons; then the bottom row, roomy, with only its cracked red heart and injury chance at the left and its reward icons with their counts at the right."),
])

for k, v in dict(PFD=PFD, QC9=QC9).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
