# E-0633 round 2. The designer on round 1, verbatim: "for the first one, R1C seems to be the closest to what we want. but the info on the
# bottom should be clearer, in particular that yellow gauge thing seems to be misleading. the above instead of necropolis should be title
# of the quest. the icon below should indicate i think mercs that are buffed/debuffed by the quest, eg fire dealing merc on fire resist
# quest etc. for the curio, keep the same interface. the only change is the curio check. R1K3 seems to be best, its animated so that the
# thing goes from left to right, and theres a line it has to surpass."
# R2C: an edit of R1C (the yellow bar was the damage dealt; the icons the foe type's weak/resist, top-left). R2K: an edit of R1K3, its
# interface rearranged to R2C's layout and its bar turned round: fail before a line, pass after it, the spark running left to right.
# Matchups from v5's six damage types (content.ts ELEMENTS): the skeletons weak to Spirit (Maren, a priestess: boosted) and resisting
# Physical (Tamsin's arrows: hampered); Hesk's axe burns with Fire, neutral.
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('r1', os.path.join(here, 'make-r1.py')); r1 = importlib.util.module_from_spec(s); s.loader.exec_module(r1)
TITLE = ("at the top centre the quest's own title \"Lay the Hollow Marshal to Rest\" in clear lettering, its place under it smaller, "
         "\"The Necropolis\", in place of the old title and subtitle; ")
MATCH = ("at the top-left, in place of the hammer and bow icons, the quest's effect on this squad: a small row of the mercs it touches, "
         "each a tiny face in its rarity frame with a small element icon and an arrow: Maren's face with a soft white-gold spirit flame "
         "icon and a green up arrow (the foes are weak to her Spirit), Tamsin's face with a plain grey arrowhead icon and a red down "
         "arrow (the foes resist her Physical arrows); then a thin divider and the quest's two modifier icons as they are (the grey "
         "mist, the bone); ")
CARDS = ("The three merc cards along the bottom strip made clearer, larger and evenly laid out, each with: the face in its rarity "
         "frame; the name; a green health bar with \"42/48\", \"35/40\", \"61/64\" on it; then one row of small icon-and-number pairs, "
         "each icon distinct and the number beside it: a skull and the kills (\"0\", \"2\", \"3\"), a single plain sword pointing up "
         "and the damage dealt this quest (\"40\", \"212\", \"318\"), a red bandage and \"1\" on Hesk's only (an injury this quest); "
         "and the battle item each carries as a small round icon at the card's right end (a flask, a whetstone greyed as used, a "
         "horn). No long coloured bar for the damage: the yellow bars are gone. ")
RIGHT = ("At the bottom right: the word \"Loot\" small over the gold coin with \"184\" and the item icons (the bronze blade, the pouch "
         "of bone dust, the lost piece greyed and faint), and the round gauge with the word \"Win\" small over \"72%\" in it. ")
HEAD = ("Edit the first attached picture, a quest scene of a medieval fantasy mercenary company game with its mid-quest interface. Keep "
        "the scene, the figures, their bars and markers, the route rail under the title, the controls at the top-right and the "
        "interface's see-through dark finish exactly as they are; change only these: ")
R2C = HEAD + TITLE + MATCH + CARDS + RIGHT + r1.STYLE + "\n"
R2K = ("Edit the first attached picture, a quest scene of a medieval fantasy mercenary company game: the orc smith Hesk at a "
       "tomb-smiths' forge, a skill check under way, shown in a wide see-through band across the sky. The second attached picture is "
       "the accepted layout of this game's mid-quest interface: lay this picture's interface out exactly like it: " + TITLE + MATCH +
       "the route rail under the title (eight stops, the squad's tiny faces on the second stop, the curio, \"2/8\"); the controls at "
       "the top-right (\"1×\" \"2×\" \"4×\", Auto, pause, skip, the log); " + CARDS[0].lower() + CARDS[1:] + RIGHT + "Keep the scene, "
       "the figures and their bars exactly. The skill check band in the sky stays as it is, with Hesk's face, \"Smithing\" \"7\" "
       "against \"6\", and at its right \"At stake\" with the bronze blade, but its bar changes: the roll runs from LEFT to RIGHT and "
       "must pass a line. The bar's left part, about a third of it, is cold dark iron (fail); a bright upright gold line stands where "
       "it ends, the line the roll has to pass, with \"68%\" over the bar's right part; the right two thirds glow hot forge gold "
       "(pass). A bright spark races along the bar from its left end toward the right, a glowing trail behind it, the spark just "
       "reaching the line. " + r1.STYLE + "\n")
if __name__ == '__main__':
    for k, v in {'R2C': R2C, 'R2K': R2K}.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v); print(k, len(v))
