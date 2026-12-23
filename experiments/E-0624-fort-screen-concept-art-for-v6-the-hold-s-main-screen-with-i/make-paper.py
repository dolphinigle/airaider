# The designer: "yes fix the newspaper" (pt 2102's loose end): the paper's framed unit faces in the rarity look (pt 2099). Haiku found
# four, all brass-framed squares: the lead's speaker on paper-1 and paper-2, Odo and Tamsin in the news popup (paper-4). PA1, PA2, PA4:
# one edit each of the final, merged back on the face boxes only. Refs: the final, H4 (the card look and its tiers).
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module
mc = import_module('make-cards')
here = os.path.dirname(os.path.abspath(__file__))
FACE = ("restyle it after the second attached picture, the accepted card look: the brass frame is replaced by a matte painted border "
        "band in the unit's rarity colour with a fine inked line on its inner edge, on clean cream parchment, and the background behind "
        "the face becomes a soft watercolour wash of the same colour, lighter at its centre; a \"+\" rarity's band is painted in even "
        "diagonal stripes, all running one way, of its two colours. Keep the face itself, its size and its place exactly. ")
HEAD = ("Edit the first attached picture, a game screen of the company's weekly newspaper. Keep the whole picture exactly as it is, every "
        "pixel outside the change below unchanged: the masthead, every picture, every word and number, the speech bubble, the buttons. ")
P = {
 'PA1': HEAD + "Change only the small square portrait of the merc beside the speech bubble at the bottom of the lead story: " + FACE +
        "This merc's rarity: Uncommon+, " + mc.LOOK['Uncommon+'] + ". ",
 'PA2': HEAD + "Change only the small square portrait of the merc beside the speech bubble at the bottom of the lead story: " + FACE +
        "This merc's rarity: Rare, " + mc.LOOK['Rare'] + ". ",
 'PA4': HEAD.replace("weekly newspaper", "weekly newspaper with a news story opened as a popup") + "Change only the two square "
        "portraits of the mercs in the popup, Odo at the left and Tamsin at the right, each with its name under it: " + FACE +
        "Their rarities (the same units keep the same rarity on every screen): Odo Common, " + mc.LOOK['Common'] +
        "; Tamsin Rare, " + mc.LOOK['Rare'] + ". Their names stay under them as they are. ",
}
for k in P: P[k] += "Paper and paint, matte, never glossy, never metal. " + mc.EDIT_TAIL + "\n"
if __name__ == '__main__':
    for k, s in P.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
