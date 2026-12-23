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
