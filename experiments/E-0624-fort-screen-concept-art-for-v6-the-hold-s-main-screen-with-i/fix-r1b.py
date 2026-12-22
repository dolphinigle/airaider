# E-0624 round 1: edit prompts for the small cross shapes the zoomed Haiku reads found (the original picture is the only ref);
# merged back into the original in the rooms' boxes only.
import os
here = os.path.dirname(os.path.abspath(__file__))
BASE = ("Edit the attached picture, a game screen. Keep the whole picture exactly as it is: the same layout, panels, words, numbers, "
        "faces, colours and framing, every pixel outside the changes below unchanged. Change only these things in the painted fort:\n")
SMITHY = ("- In the Smithy room, every sword on the wall racks becomes a long-handled axe or a plain spear standing upright, with no "
          "crossguard and no hilt bar; nothing on the racks crosses anything else.\n")
PRISON = ("- In the Prison room, the cell fronts become only upright iron bars, each running straight from the stone floor up into a "
          "plain stone lintel, with no horizontal rails or bands across the bars anywhere; the three captives stay exactly as they are, "
          "behind the bars.\n")
TAIL = ("No cross shapes anywhere in the picture: no plus signs, no X marks, no crossing bars or rails. Everything else stays exactly as "
        "in the attached picture, including every word and number.")
P = {
 'F1Ae': BASE + SMITHY + PRISON + ("- The two lit windows on the roof storey at the top centre, either side of the balcony, become plain "
         "single round-arched panes of warm light with no frame bars dividing them.\n") + TAIL,
 'F1Be': BASE + SMITHY + PRISON + ("- In the Training Pit room, the weapon racks become a few plain spears leaning upright against the "
         "back wall, with no rack bars crossing them.\n- The small yellow warning triangle badge with \"1\" on the Smithy's bottom-right "
         "corner becomes a small round gold badge with a white arrow pointing up and \"1\".\n") + TAIL,
 'F1Ce': BASE + SMITHY + PRISON + TAIL,
}
for k, s in P.items():
    open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(s); print(k, len(s))
