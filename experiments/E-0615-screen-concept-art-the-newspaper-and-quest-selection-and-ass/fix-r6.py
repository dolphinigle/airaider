# E-0615 round 6: the two zero-context readers' fixes, applied to the rendered prompts (make-r6.py runs this before writing).
CALFIX = ("The calendar: twelve small square tiles in a row, centred and evenly spaced,", "The calendar: twelve small square tiles in a row spanning 5% to 95% of the width, evenly spaced,")
for nm in ('PFA', 'PFB'):
    globals()[nm] = fix(nm, globals()[nm], [CALFIX, ("over each group its season's name in small caps:", "over each group its season's name in small capital letters, spelled as written:")])
PFA = fix('PFA', PFA, [
    ("carries its title over the picture's top-left in white letters with a dark outline.", "carries its title over the picture's top-left in white letters with a dark outline. No story this week shows any figures; the attached sheet sets style only."),
    ("a pair of sturdy boots and \"Boots Mended While You Wait\"", "a pair of plain pull-on boots with no laces and \"Boots Mended While You Wait\""),
    ("a stone bridge with a toll booth and its title \"Bridge Toll Up Again\", no body text.", "a stone bridge with a small stone toll hut with a plain door, no windows and no barrier, and its title printed under it in dark ink, \"Bridge Toll Up Again\", no body text."),
    ("a quiet fort yard at dawn, the first white frost on the cobbles and on a cart's bed,", "a quiet fort yard at dawn, plain stone walls with no windows or gates in view, a smooth white film of frost with no crystal patterns on the cobbles and on a cart with solid round disc wheels,"),
    ("a few pairs of glowing wolf eyes", "a few pairs of soft round glowing wolf eyes"),
    ("a basket of fish, \"Fresh Eels Daily\"", "a smooth wooden pail of eels, \"Fresh Eels Daily\""),
    ("a huge turnip on a cart and its title \"Giant Turnip Wins Fair\"", "a huge turnip on a cart with solid round disc wheels and its title printed under it in dark ink, \"Giant Turnip Wins Fair\""),
])
PFB = fix('PFB', PFB, [
    ("the mercs and thralls it touched stand on the bottom-left of its picture", "the mercs and thralls it touched are placed on the bottom-left of its picture"),
    ("a slim scrollbar on the column's right edge: more below.", "the third tile running off the column's bottom edge, cut by it, a slim scrollbar on the column's right edge: more below."),
    ("its cast, a red-scaled dragonkin smith hammering at the anvil.", "its cast, a grown, broad-shouldered red-scaled dragonkin man in his forties, the smith, hammering at the anvil."),
    ("a dusty training yard with round straw archery butts with painted rings lying on bales;", "a dusty training yard with round straw archery butts with painted rings lying on bales tied with one plain band;"),
    ("long plank tables, a bench knocked over,", "long plank tables on straight square legs, a bench knocked over,"),
    ("warm lantern light; no painted people.", "warm light from round glass lanterns with no frame bars; no painted people."),
    ("squared up to each other with their fists raised, angry, a small dark scribble cloud over them;", "facing each other, angry, each with one fist raised at his own side, arms apart, a small round dark storm cloud over them;"),
    ("and behind them a thrall, a thin grown human man in his thirties in plain grey work clothes with an iron ring at his neck, holding an empty ladle, startled.",
     "and behind them a thrall, a lean grown human man in his thirties, a kitchen hand in a plain grey work shirt with the sleeves rolled and an apron, a loose plain iron neck ring over his shirt collar with no chain, lock or tag, holding one ladle, startled at the stew pot."),
    ("At its bottom: " + BUTTON + ". No adverts this week: the page is full.", "The two boxes share the column's full height with tall, roomy rows. At its bottom edge: " + BUTTON + "."),
])
QC6 = fix('QC6', QC6, [
    ("small elegant leaf and thin crescent-moon symbols in its corners, the text in a graceful serif,", "a single small leaf in each corner, its name in a graceful serif,"),
    ("laced at the corners with cord to a frame of two bare branches, three claw scratches across its border, a bone fang hanging from the top, the text daubed in dark paint,",
     "hung by a single cord loop at each top corner from one straight bare branch above it, three parallel claw scratches across its border, a bone fang hanging from the branch, its name daubed in dark paint,"),
    ("as a crisp printed harbour bill on saffron paper with a teal wave border, a round red wax seal at its foot,", "as a crisp harbour bill on saffron paper with a teal wave border,"),
    ("the nightmare on charred dark parchment", "Ember Lair, the nightmare quest, on charred dark parchment"),
    ("nailed up at the corners.", "each corner held by one round-headed nail."),
    ("and a glowing brass button \"Choose Squad\" overlaps its bottom frame, half into the gap below.", "and a glowing brass button \"Choose Squad\" overlaps its bottom frame and the top edge of the poster below."),
    ("resists: none;", "no resist icon, that spot empty;"),
    ("a half-sunk wooden house with plain plank walls and solid shutters", "a half-sunk wooden house with planks all running one way, no diagonal braces, and solid shutters"),
])
SQ6 = fix('SQ6', SQ6, [
    ("then the quest tabs side by side, full size, each about 12% of the screen's width,", "then the quest tabs side by side, full size, each about 13% of the screen's width,"),
    ("a seventh tab is cut off by the screen's right edge, only its left part showing, with a small arrow button pointing right over it: the row scrolls right for more.",
     "the sixth tab ends at about 90% of the width, and a seventh tab shows only its left 8%, cut off by the screen's right edge, its name hidden under a small arrow button pointing right, only its paper and coloured top edge showing: the row scrolls right for more."),
    ("each a small tab of its quest's own notice paper (the Elven Woods' pale green, the Wolfkin Tribes' rough brown-grey, the Southern Isles' saffron, the company's plain cream)",
     "each a small tab of its quest's own notice paper (the Elven Woods' pale green, the Wolfkin Tribes' rough brown-grey, the Southern Isles' saffron, the company's plain cream, Ember Lair's charred dark parchment, the threat's torn dark red)"),
    ("it is closed (a click opens the list of what to sort by);", "it is closed: no list or dropdown is open anywhere on the screen;"),
    (" A click on another tab switches to it.", ""),
    ("its painted window filling the card's top half; top to bottom:", "its painted window, under the banner, filling most of the top half; top to bottom:"),
])
SQ6 = SQ6.replace("small white skulls alone", "small white skulls") + ""
SQ6 = SQ6.replace("\nEach merc is a different grown adult", "\nEvery skull is a bare skull with no bones under it.\n\nEach merc is a different grown adult", 1)
assert "Every skull is a bare skull" in SQ6
