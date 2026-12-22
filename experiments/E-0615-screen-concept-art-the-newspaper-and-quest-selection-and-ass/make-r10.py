# E-0615 round 10 (D-1103 pt 2025).
#   PFE   the no-events week: the unrelated story as a picture only, no title, no text, placeholder bars where text would go.
#   QC10  quest selection: every card on one fixed layout; the win seal and the injury heart side by side; weak, resist and mods in one row.
import os, re
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, 'make-r9.py')).read())

CENTRE3 = ("The centre column, from 27% to 73% of the width: the week's lead slot, laid out as in any week, holds an unrelated story shown "
           "as a picture only: the picture across the column's whole width, filling its frame edge to edge in a 3:2 shape, drawn by hand in "
           "brown ink on the paper's own cream like an old newspaper illustration, no colour, shaded with parallel lines only and no "
           "cross-hatching: an old stone watermill on a river bank, its wooden wheel solid and round with plain flat paddles and no spokes, "
           "water spilling off it, a grown miller in his fifties in an apron in its doorway, ducks on the water. It has no title over it and "
           "no words anywhere: under the picture, where its text would be, four short rows of plain soft grey placeholder bars, rounded, "
           "of slightly different lengths, standing in for lines of print.")
PFE, n = re.subn(r"The centre column, from 27% to 73% of the width: the week's lead slot.*?mercs speak only about the company's own events\.", CENTRE3, PFD, flags=re.S)
assert n == 1, 'centre3'
PFE = PFE.replace("there are no placeholder lines, grey strokes or blurred lines of fake print anywhere: a place with no quoted words stays empty.",
                  "there are no placeholder lines anywhere except the grey bars under the centre picture, which stand in for its text.")
assert "except the grey bars" in PFE

FIXED = ("Every poster has the same fixed layout, each fact always in the same place, so the eye finds it on any card: its banner across "
         "its top (or the grey \"Company work\" chip, or, for a quest with neither, its timer chip); a painted 5:2 window of its place in "
         "the first picture's finish, the painting filling the window edge to edge, its difficulty pill on the window's top-left and its "
         "seats, small hollow brass circles on a dark plate, on the window's top-right; its name in bold serif on its own line; then the "
         "odds row, always directly under the name: its round red wax win seal and, right beside it, its cracked red heart with the injury "
         "chance, the two side by side at the row's left; then the foes row, always in this order from the left: its weak icon, its resist "
         "icon, then its mod chips after them on the same row (a quest with no mods leaves the rest of the row empty); then its route as a "
         "row of small round icons; then the bottom row with only its reward icons and their counts.")
QC10, n = re.subn(r"Each poster, top to bottom: its faction banner across its top.*?its reward icons with their counts at the right\.", FIXED, QC9, flags=re.S)
assert n == 1, 'fixed'

for k, v in dict(PFE=PFE, QC10=QC10).items():
    open(os.path.join(here, 'prompts', f'{k}.txt'), 'w').write(v + "\n")
    print(k, len(v.split()), 'words', v.count('"') // 2, 'quoted')
