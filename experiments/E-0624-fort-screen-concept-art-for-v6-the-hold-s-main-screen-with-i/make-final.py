# E-0624 finals (pt 2079): the designer: "ok i think you can go ahead and create the FINAL accepted versions of these now" / "the
# deliverable: a ui fort screen on busy fort, one with goods expanded, and the ui fort screen on starter". Before that: "the goods list
# background should be non transparent for the expanded one. its still not covering ... early game is good, but gate should be on the
# low level not upstairs."
# FFA the busy fort (R7A's layout, two rows of cards; workplace as plain icons; walkways named; real goods; no swords, no crossed tools).
# FFB the goods expanded: an EDIT of FFA (the picture as its only ref) that lays a solid goods list over its right part, so the rest
#     stays the same and the list truly covers.
# FFC the starter fort (R8B with the Gate on the ground storey, no diagonal braces).
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
def load(n):
    spec = importlib.util.spec_from_file_location(n.replace('-', '_'), os.path.join(here, n + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
r6, r8 = load('make-r6'), load('make-r8')

def fix(name, s, pairs):
    for a, b in pairs:
        assert s.count(a) == 1, (name, a[:80], s.count(a))
        s = s.replace(a, b)
    return s

NOCROSS_ICONS = ("Every goods icon and menu icon shows one object alone: a single pickaxe, a single hammer, a single sword-free tool; no two "
                 "tools or weapons crossed in any icon.\n")
SMITHY = ("The Smithy's back wall holds a forge, an anvil, tongs hung singly, and a rack of axes, spears and hammers standing upright and "
          "apart; there are no swords anywhere in the fort.\n")

FFA = fix('FFA', r6.V['R6B'], [
    ("The second is the previous draft of this very screen: keep its content, with the changes described here.",
     "The second is the previous draft of this very screen: keep its layout and content exactly, with its two rows of cards, with only "
     "the details described here."),
    ("No names.\n", "No names. The goods column has no border, frame, box or panel edge of any kind: its icons and numbers sit straight on "
     "the painting, on only a soft dark shade that fades out at its edges with no line.\n"),
    ("the unit's Nature level;", "the unit's Nature level; the workplace on each card is a plain small square painted icon on the "
     "portrait's bottom-right corner, with no round badge or ring behind it;"),
    ("On the fort, at screen size:", r8.WALKS + SMITHY + NOCROSS_ICONS + "On the fort, at screen size:"),
])

FFB = ("Edit the attached picture, a game screen. Keep every part of it exactly as it is, pixel for pixel, in place and at full size: "
       "the fort, the top bar, the icon menus at the left, the layer switch, the goods column and the two rows of unit cards. Add one "
       "thing ON TOP of it, covering what is under it: the full goods list, opened, lying over the screen's right part like a sheet laid "
       "over it. Nothing else moves, shrinks or shifts.\n\n"
       "The list: a SOLID, fully opaque panel, dark oak brown with a thin brass edge, nothing showing through it; its right edge at the "
       "screen's right edge, its left edge at 63% of the width, from just under the top bar all the way down to the bottom edge of the "
       "screen; it covers the fort's right part, the goods column and the right part of both rows of cards, so a card at its left edge is "
       "cut off by it; along its left edge a soft shadow falls on what it covers. The ledger button in the left menus is lit.\n"
       "Inside it: at its top the heading \"Goods\", a small search field and a small collapse arrow. Then the seventeen groups laid out "
       "on a strict, tidy grid: three equal columns, every group a block of the same width, the blocks in each column stacked with equal "
       "gaps, every block's header on one line (its maker building's small icon, its name small, then the group's total, "
       "right-aligned), every good one row of the same height, and inside every block the same aligned columns: the icon at the left "
       "edge, the stock right-aligned in one column, the weekly change (a tiny green up or red down triangle and a number) right-aligned "
       "in the next, and a narrow last column for the marks (a tiny amber warning triangle for a shortage, a tiny red no-entry sign, a "
       "red circle with one bar, for out, only where needed). The goods, in groups, exactly these, each drawn as its own small icon (these "
       "words only say what each icon shows; no good's name is printed): " + r6.GLIST + ". The Kitchen's cheese is out (red sign, \"0\"); "
       "the Smithy's iron tools and the Hunter's Lodge's hides are short (amber triangle).\n\n"
       "Every icon shows one object alone, no two tools or weapons crossed, no swords. No plus signs, no X marks. Every person stays a "
       "grown adult exactly as in the attached picture.\n")

FFC = fix('FFC', r8.R8B, [
    ("only four rooms built, two up and two on the ground,",
     "only four rooms built: on the ground storey the Gate (an open timber gateway to the road at its back) and the Work Yard beside it, "
     "and on the upper storey over them the Dormitory and the War Room,"),
    ("The second is the same screen later in the game: keep its interface exactly",
     "The second is the previous draft of this very screen: keep its interface and its look exactly, but the Gate now stands on the "
     "ground storey, not upstairs, and the timber walls carry no diagonal braces; keep its interface exactly"),
    ("plain timber walkways with thin-post rails and wooden stairs, spring;",
     "plain timber walkways with thin-post rails and wooden stairs, spring; walls of upright logs and level beams only, with no diagonal "
     "braces and nothing crossing in an X;"),
])

if __name__ == '__main__':
    for k, s in {'FFA': FFA, 'FFB': FFB, 'FFC': FFC}.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
