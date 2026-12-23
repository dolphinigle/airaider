# E-0633 round 5. The designer on round 3: "click to begin should be automatic on auto. both the freeze frames are good it hink. However,
# i realize that "final cleave" with merc face thing was missing from mock, the occasional attack name plus splash banners. its in v5 too.
# pls mock it how youd like it to be in v6". v5's cut-in (Run.tsx qp-cutin, pt 183): on a big beat, the merc's splash and the move's
# name flash over the stage for about a second. Two designs of mine, each an edit of the crypt spirit fight (crypt-7: the priestess's
# wave of golden light over three skeletons; the squad the priestess, a frost mage, the orc), laid out as R3B:
# R5A a diagonal band slashing across the screen with the splash bursting out of it; R5B a slanted portrait panel sliding in from the
# squad's edge, the move's name on a ribbon running from it toward the foes.
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('r1', os.path.join(here, 'make-r1.py')); r1 = importlib.util.module_from_spec(s); s.loader.exec_module(r1)
HEAD = ("Edit the first attached picture, a quest fight in a crypt courtyard of a medieval fantasy mercenary company game: the squad at "
        "the left (a priestess in white and blue robes, a frost mage, an orc), skeletons at the right, the priestess sending a wave of "
        "golden light over all three skeletons. The second attached picture is the accepted layout of this game's mid-quest interface: "
        "lay this picture's interface out exactly like it: the quest's title \"Lay the Hollow Marshal to Rest\" over \"The Necropolis\" "
        "and the route rail at the top centre (the squad's tiny faces on the sixth stop, \"6/8\"), the controls at the top-right, the "
        "quest's two modifier icons at the top-left, the see-through strip along the bottom with three merc cards (face in its rarity "
        "frame, name, health bar with numbers, icon-number pairs, item): \"Maren\" (a plain green band), \"Iven\" the frost mage (a band "
        "striped green and blue), \"Hesk\" (a band striped warm grey and green); Maren's card with a small green bookmark tab on its top "
        "edge, the Spirit icon and \"Weak\"; the loot and \"Win\" gauge at the strip's right. Keep the scene, the figures, their bars and "
        "the golden wave exactly. Then show the cut-in that flashes for about a second when a merc lands a big move: ")
SPLASH = ("Maren's painted splash portrait in the game's rich splash-art finish (a grown woman priestess in white and blue robes with gold "
          "trim, dark hair, one hand raised, golden light gathering in her palm, eyes lit, a calm fierce look)")
V = {
 'R5A': HEAD + ("a band slashing diagonally across the upper middle of the screen from the lower left to the upper right, a fifth of the "
        "screen tall, its body a deep see-through dark with soft streaks of light rushing along it, its two edges trimmed with a thin "
        "line in Maren's rarity colour, green; inside it " + SPLASH + " from the chest up, her raised hand and the top of her head "
        "bursting past the band's edges; beside her, along the band, her name small \"Maren\" and the move's name large in bold clean "
        "lettering \"Dawn Litany\". The stage under the band is a little dimmed and frozen for the moment. "),
 'R5B': HEAD + ("a tall slanted portrait panel slid in from the left edge of the screen over the squad's side, a quarter of the screen "
        "wide and from under the top bar to the bottom strip, its right edge cut on a slant and trimmed with a thin line in Maren's "
        "rarity colour, green, holding " + SPLASH + " from the waist up, larger than life; from the panel's lower part a narrow ribbon "
        "of see-through dark runs out across the stage toward the foes, carrying her name small \"Maren\" and the move's name large "
        "in bold clean lettering \"Dawn Litany\", streaks of golden light trailing off its end. The foes and the golden wave stay clear "
        "and unhidden at the right. "),
}
V = {k: v + r1.STYLE + "\n" for k, v in V.items()}
if __name__ == '__main__':
    for k, v in V.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v); print(k, len(v))
