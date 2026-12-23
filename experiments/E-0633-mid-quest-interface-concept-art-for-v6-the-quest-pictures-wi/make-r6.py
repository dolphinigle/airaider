# E-0633 round 6. The designer, after the finals: "oh wait / i forgot you need to also mock them saying dialogues inside quests". v5:
# a merc's speech bubble of 3-8 words over the figure on the stage (stage/actor.ts). Three designs, each an edit of a final:
# D1 a bubble over the speaker on the stage (the fight, F1); D2 the line rising from the speaker's card in the bottom strip (F1);
# D3 two mercs talking in turn at a curio (F2), two bubbles. Lines plain, as people talk (plain-dialogue rule, D-0620).
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('r1', os.path.join(here, 'make-r1.py')); r1 = importlib.util.module_from_spec(s); s.loader.exec_module(r1)
KEEP = "Keep everything else exactly as it is: the scene, the figures, the whole interface. "
BUB = ("a speech bubble of clean cream parchment with a soft ink outline and a short tail, in the game's rarity-card finish, the words "
       "in dark brown ink in a clear rounded hand, easy to read")
V = {
 'R6D1': ("Edit the attached picture, a quest fight of a medieval fantasy mercenary company game with its interface. Add one merc "
          "speaking during the fight: over the orc Hesk's head on the stage, above his health bar and clear of every other figure, "
          + BUB + ", its tail pointing down to him: \"Stay down this time!\" " + KEEP),
 'R6D2': ("Edit the attached picture, a quest fight of a medieval fantasy mercenary company game with its interface. Add one merc "
          "speaking during the fight, shown from the interface rather than the stage: from the top of Hesk's card in the bottom strip a "
          + BUB + " rises, its tail pointing down into his card, his card's face lit a little brighter while he speaks: \"Stay down this "
          "time!\" Nothing is added on the stage. " + KEEP),
 'R6D3': ("Edit the attached picture, a quest scene of a medieval fantasy mercenary company game with its interface and a skill check "
          "band in the sky: the orc smith Hesk at a forge. Add two mercs talking in turn while the check plays: over the huntress "
          "Tamsin's head, " + BUB + ", its tail pointing to her: \"Is it done yet?\"; over Hesk's head, a little lower and to the "
          "right, a second bubble the same, its tail pointing to him: \"Almost. Hold the lamp.\" Both bubbles sit under the check band "
          "and clear of every figure. " + KEEP),
}
V = {k: v + r1.STYLE + "\n" for k, v in V.items()}
if __name__ == '__main__':
    for k, v in V.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v); print(k, len(v))

# The designer: "definitely R6D1." Then: "also its wrong, they only say stuffs in important sitautsion not when striking enemy. for
# example they can say stuff after defeating enemies, or before curios". So F7: R6D1's bubble (without its four-point ornaments, which
# can read as plus signs) on the woods' after-the-fight final (robbers-woods-8, the fallen left lying), laid out as the mid-quest finals.
# The woods squad named and given rarities: Nia the elf fire mage (Epic, the roster's Nia), Oren the carpenter shield-fighter (Common),
# Torv the wolfkin glaive fighter (Uncommon+, the roster's Torv); the bandits weak to Fire (Nia's Weak tab).
F7 = ("Edit the first attached picture, the quiet moment after a won fight in a foggy forest, from a medieval fantasy mercenary company "
      "game: the squad of three standing at the left, the defeated bandits lying where they fell at the right. The second attached "
      "picture is the accepted mid-quest interface and the accepted speech bubble: lay this picture's interface out exactly like it: at "
      "the top centre the quest's title \"Clear the Robbers' Road\" over \"The Robbers' Woods\" and the route rail (stop icons joined "
      "by a line, the squad's tiny faces on the fifth stop, \"5/8\"); the controls at the top-right; the quest's two modifier icons at "
      "the top-left (a fog cloud, a coin purse); the see-through strip along the bottom with three merc cards (face in its rarity frame, "
      "name, health bar with numbers, icon-number pairs for kills and damage, the item): \"Nia\" the elf fire mage (a plain purple "
      "band) with a small green bookmark tab on her card's top edge, a small flame icon, a green up arrow and \"Weak\"; \"Oren\" the "
      "carpenter (a plain warm grey band); \"Torv\" the wolfkin (a band striped green and blue); the loot and \"Win\" gauge at the "
      "strip's right. Then one merc speaking: over the wolfkin Torv's head, above his health bar and clear of every other figure, a "
      "speech bubble like the one in the second picture, clean cream parchment with a soft ink outline and a short tail pointing down "
      "to him, plain, with no ornaments on its edges, the words in dark brown ink in a clear rounded hand: \"That's all of them. Let's "
      "keep moving.\" Keep the scene, the figures, the fallen bandits and the fog exactly as they are. " + r1.STYLE + "\n")
if __name__ == '__main__':
    open(os.path.join(here, 'prompts', 'F7.txt'), 'w').write(F7); print('F7', len(F7))
