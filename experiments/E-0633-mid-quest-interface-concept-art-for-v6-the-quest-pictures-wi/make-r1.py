# E-0633 round 1 (quick options, as E-0624's first round): the mid-quest interface laid over accepted quest finals. The designer:
# "next i think is the mid-quest UI after that, we had the midquest concept art done but withtou the ui" and, at pt 1952, "pls check v5
# for what infos to show. in particular, the skill check ui you have there where its just a bar above is not great."
# The information is v5's (README Question); the look is not v5's: four layouts from research-hud.md (A four corners, B one top
# ribbon, C bottom shade strip, D side columns) on the crypt melee fight; three skill-check designs (K1-K3) on the crypt forge curio.
# Each is an edit of the accepted picture; refs: the picture, the fort final (the interface finish: dark see-through shade, no wood,
# the rarity cards).
import os
here = os.path.dirname(os.path.abspath(__file__))
FINISH = ("The second attached picture is another screen of this game, the fort, for the interface's finish only: its panels are thin "
          "dark see-through shades with soft edges, never wooden boards, never heavy frames, with small crisp light lettering and small "
          "painted icons, and its unit faces sit in the game's rarity look (clean cream parchment, a matte painted border band in the "
          "rarity colour with a fine inked inner line, a soft wash of the same colour behind the face, a \"+\" rarity striped in its two "
          "colours). ")
KEEP = ("Keep the scene exactly as it is: the place, the sky, every figure, its pose, its place and size, every effect, the health bars "
        "and the round status markers over the figures. The interface is laid over the picture's edges and covers as little of the "
        "scene as it can: the scene stays the big thing on the screen, and no panel covers a figure. ")
SQUAD = ("The squad, left to right on the stage: \"Maren\" the priestess (Uncommon, a plain green band), \"Tamsin\" the huntress (Rare, a "
         "plain blue band), \"Hesk\" the orc axeman (Common+, a band striped in warm grey and green). ")
MERC = ("for each merc: the face in its rarity frame, the name, a health bar with its number (\"Maren\" \"42\", \"Tamsin\" \"35\", "
        "\"Hesk\" \"61\"), a small red bandage mark with \"1\" on Hesk's (an injury taken this quest), a small skull with the kills "
        "(\"0\", \"2\", \"3\"), a small round icon of the battle item each carries (a flask, a whetstone, a horn; Tamsin's greyed, used), "
        "and a thin gold bar of the damage dealt this quest with its number (\"40\", \"212\", \"318\"), the longest bar Hesk's. ")
ROUTE = ("the route of the quest as a thin rail of eight small stop icons joined by a line (a paw for a curio, an anvil for a curio, a "
         "campfire for the rest, three small shield icons for fights, a skull for the boss, a chest at the end): the stops "
         "already passed brighter, the squad's tiny face on the fourth stop (this fight), a tiny gold pip over the stops that hold a "
         "prize, and \"4/8\" beside it; ")
TITLE = "the quest's name \"The Necropolis\" with its place under it in smaller letters \"Ruins · Skeletons\"; "
TRAITS = ("the foe type's weakness and resistance as two small round icons (a war hammer with a small green up mark, an arrow with a "
          "small red down mark) and the quest's two modifiers as two small round icons (a grey mist, a bone); ")
ODDS = "the odds of winning the quest as a small ring gauge three quarters full with \"72%\" in it; "
CTL = ("the controls as a small group of round icon buttons: speed \"1×\" \"2×\" \"4×\" with \"2×\" lit, a play-and-loop button for "
       "Auto, pause, a fast-forward skip button, and a scroll for the log; ")
LOOT = ("the loot gained so far: a gold coin with \"184\" and two small item icons (a bronze blade, a pouch of bone dust), and one item "
        "icon greyed and struck faint (a piece lost); ")
STYLE = ("Painted in this game's illustration finish: richly detailed Japanese mobile RPG anime art, smooth digital colouring, sharp "
         "controlled linework. Every person is a grown adult. No cross shapes anywhere in the interface: no plus signs, no X marks, no "
         "crossed weapons. The only words and numbers are the ones in quotation marks here.")
HEAD = ("Edit the first attached picture, a quest scene of a medieval fantasy mercenary company game: the squad of three at the left, a "
        "skeleton legion at the right, the orc's axe landing. Add the game's mid-quest interface over it, as the finished game shows it "
        "while the player watches the quest play. " + FINISH + KEEP + SQUAD)
OPT = {
 'A': HEAD + ("The layout, four corners, each a small see-through shade: at the top-left " + TITLE + "under it " + ROUTE + "at the "
      "top-right " + CTL + "under it " + LOOT + "at the top centre " + ODDS + "beside it " + TRAITS + "at the bottom-left three small "
      "merc cards side by side, under the squad, " + MERC),
 'B': HEAD + ("The layout, one thin ribbon across the whole top edge, a see-through dark band fading down into the sky, holding from "
      "left to right: " + TITLE + ROUTE + TRAITS + ODDS + LOOT + CTL + "Nothing else on the screen's edges: each merc's own facts sit "
      "on a small see-through nameplate on the ground under its feet: " + MERC.replace("for each merc: the face in its rarity frame, ",
      "for each merc: a tiny face in its rarity frame, ")),
 'C': HEAD + ("The layout, a see-through dark strip along the bottom edge, about a tenth of the screen tall, darkest at the bottom and "
      "clear at its top edge, below the figures' feet: its left two thirds three merc cards side by side, " + MERC + "its right third "
      + LOOT + "and " + ODDS + "At the top centre, small: " + TITLE + "under it " + ROUTE + "at the top-right " + CTL + "at the "
      "top-left " + TRAITS),
 'D': HEAD + ("The layout, two slim see-through columns at the sides: at the left edge a column of three merc cards stacked one under "
      "another, " + MERC + "the squad standing a little in from it; at the right edge, beside the foes, a slimmer column with " + TRAITS +
      ODDS + "At the top centre " + TITLE + "under it " + ROUTE + "at the top-right corner " + CTL + "at the bottom-right " + LOOT),
}
OPT = {'R1' + k: v + STYLE + "\n" for k, v in OPT.items()}
# The skill check (K): the orc smith at the tomb-smiths' forge, a Smithing curio; at stake the half-finished bronze blade.
KHEAD = ("Edit the first attached picture, a quest scene of a medieval fantasy mercenary company game: the squad of three at the left, "
         "the orc smith hammering a glowing blade at a tomb-smiths' forge, a skill check under way. Add the game's interface for this "
         "skill check over it, as the finished game shows it. " + FINISH + KEEP + SQUAD + "Around the edges, small and quiet, the "
         "rest of the mid-quest interface: at the top-left " + TITLE + "under it " + ROUTE.replace("on the fourth stop (this fight)",
         "on the second stop (this curio)").replace("\"4/8\"", "\"2/8\"") + "at the top-right " + CTL + "at the bottom-left three "
         "small merc cards with their faces, names and health bars. The skill check itself, big and clear, is the screen's focus: ")
CHECK = ("the check reads: Hesk's face in his rarity frame, the skill \"Smithing\" with a small anvil icon and Hesk's level \"7\" against "
         "the check's level \"6\", the chance \"68%\", and at stake the bronze blade (a small picture of it, \"Bronze Blade\"). ")
K = {
 'R1K1': KHEAD + ("a check card of clean cream parchment in the rarity look, standing in the sky above the forge, not over any figure: "
      + CHECK + "Under them a big round dial like a clock face, its rim two thirds green (pass) and one third dark red (fail), a "
      "brass needle swinging round it, mid-spin. A thin line of light joins the card to Hesk. "),
 'R1K2': KHEAD + ("a contest of two cards facing each other across the middle of the sky: at the left Hesk's own card, large, in his "
      "rarity look, with his face, \"Hesk\", the anvil icon, \"Smithing\" and \"7\"; at the right the curio's card, the same size, "
      "with a small painting of the half-finished bronze blade on the anvil, \"Tomb-Smiths' Forge\" and \"6\"; between them a big "
      "brass balance scale whose two pans hold glowing tokens, tipped toward Hesk, with \"68%\" under its pivot; under it, small, "
      "\"At stake\" and the bronze blade's icon. "),
 'R1K3': KHEAD + ("a wide see-through dark band across the middle of the sky, the check's stage: at its left Hesk's face in his rarity "
      "frame and \"Smithing\" \"7\" against \"6\"; across its middle a long chance track like a forge's tempering bar, its left two "
      "thirds glowing hot gold (pass) and its right third cold dark iron (fail), \"68%\" above the line between them, a bright spark "
      "racing along it as the roll; at its right \"At stake\" and the bronze blade's picture in a small parchment frame. The blade on "
      "the anvil in the scene glows a little brighter, tied to the band by a thin thread of light. "),
}
K = {k: v + STYLE + "\n" for k, v in K.items()}
if __name__ == '__main__':
    os.makedirs(os.path.join(here, 'prompts'), exist_ok=True)
    for k, s in {**OPT, **K}.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
