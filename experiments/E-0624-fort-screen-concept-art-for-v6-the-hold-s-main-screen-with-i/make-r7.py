# E-0624 round 7 (pt 2076): the designer on round 6: no wooden backs is better; B (two rows of cards, the goods column all the way down,
# the buttons at the tray's bottom left) is the closest; no border behind the goods column; the expanded goods list may cover the
# cards behind it. Refs: the fort, R6B (or R6C for the expanded list), the interface finish.
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('r6', os.path.join(here, 'make-r6.py')); r6 = importlib.util.module_from_spec(spec); spec.loader.exec_module(r6)

NOBORDER = ("The goods column has no border, frame, box or panel edge of any kind: its icons and numbers sit straight on the painting, "
            "on only a soft dark shade that fades out at its edges with no line.\n")
HEAD = r6.HEAD.replace("The second is the previous draft of this very screen: keep its content, with the changes described here.",
                       "The second is the previous draft of this very screen: keep it, its layout and its two rows of cards, with only "
                       "the changes described here.")
A = r6.V['R6B'].replace(r6.HEAD, HEAD).replace("No names.\n", "No names.\n" + NOBORDER, 1)
assert A != r6.V['R6B']
BIG = r6.BIG.replace("from under the top bar down to the bottom of the screen, 36% of the width, over the fort's right side",
                     "from under the top bar all the way down to the bottom of the screen, 36% of the width, over the fort's right side "
                     "and over the right part of the card tray, whose cards run on behind it")
assert BIG != r6.BIG
B = r6.V['R6C'].replace(r6.HEAD, HEAD.replace("its layout and its two rows of cards", "its layout")).replace(r6.BIG, BIG).replace(
    "from the screen's left edge to the goods list", "from the screen's left edge to the goods column's place, its right part hidden behind the open goods list")
assert B != r6.V['R6C']
for k, s in {'R7A': A, 'R7B': B}.items():
    open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
