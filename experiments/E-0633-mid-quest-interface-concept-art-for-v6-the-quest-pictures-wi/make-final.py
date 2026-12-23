# E-0633 finals. The designer: "cut in A is better." The set: F1 the fight (R3B as it is), F2 the curio check (an edit of R2K), F3 the
# boss appears (an edit of R3BI), F4 the impact freeze frame (an edit of R3BF, merged on the interface only), F5 the held frame after
# (an edit of R3BK, the same), F6 the cut-in (R5A as it is). F2-F5 take R3B's interface (pts 2117, 2120): the top-left only the quest's
# two mods, the boosted and hampered mercs as tabs on their cards; F2's line at a third (a 68% pass); F3 on Auto (pt 2122).
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('r1', os.path.join(here, 'make-r1.py')); r1 = importlib.util.module_from_spec(s); s.loader.exec_module(r1)
FIX = ("The second attached picture is the accepted version of this interface: match it. At the top-left remove any small merc faces "
       "with element icons and arrows, so only the quest's two modifier icons stay (the grey mist, the bone), in the top-left corner. On "
       "the merc cards in the bottom strip, as in the second picture: Maren's card with a small green bookmark tab rising from its top "
       "edge with a small Spirit icon (a pale halo ring with soft rays), a green up arrow and \"Weak\"; Tamsin's card with a red tab "
       "with a small Physical icon (a plain grey fist), a red down arrow and \"Resists\"; Hesk's none; each card's icon-number pairs as "
       "in the second picture (a skull and the kills, a plain sword and the damage). ")
KEEP = "Keep everything else exactly as it is. "
F = {
 'F2': ("Edit the first attached picture, a quest scene of a medieval fantasy mercenary company game with its interface and a skill "
        "check band in the sky. " + FIX + "In the skill check band, fix the bar so its proportions are exact: the cold dark iron part "
        "(fail) is exactly the first third of the bar, the bright upright gold line stands exactly one third of the way along it, the "
        "hot forge gold part (pass) is the remaining two thirds with \"68%\" over it; the spark racing from the left with its glowing "
        "trail, just reaching the line. " + KEEP),
 'F3': ("Edit the first attached picture, a boss's introduction over a dimmed quest scene of a medieval fantasy mercenary company "
        "game. " + FIX + "In the boss's text band, replace \"Click to begin\" with the sign that the game moves on by itself on Auto: a "
        "thin gold line along the bottom of the band, a third of it already drained away from the right, with a tiny round Auto icon "
        "(a play arrow inside a looping arrow) and the word \"Auto\" small at its left end. " + KEEP),
 'F4': ("Edit the first attached picture, a frozen impact frame of a boss fight in a medieval fantasy mercenary company game with its "
        "interface. " + FIX + KEEP + "The frozen scene stays exactly as it is. "),
 'F5': ("Edit the first attached picture, the frozen moment after a boss's defeat in a medieval fantasy mercenary company game with its "
        "interface. " + FIX + KEEP + "The frozen scene, the damage, the shattering bar and the cut-in stay exactly as they are. "),
}
F = {k: v + r1.STYLE + "\n" for k, v in F.items()}
if __name__ == '__main__':
    for k, v in F.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v); print(k, len(v))
