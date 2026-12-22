# E-0607 round 9 (the designer on round 8, D-1103 pt 1935): the woods blink had foes facing the wrong way; bleeding becomes a drippy
# red glow on the figure; attack up keeps its soft glow and adds a full aura (Limbus Company's auras); burning and the rest accepted.
#   Q32d: Q32b redrawn (foes facing the squad, the new bleed, the new aura). Q33ge: an edit of Q33e adding the aura only, merged in a box.
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(f'{here}/make-r8.py').read())   # rounds 6-8 (rewrites their prompts unchanged)

AURA = ("a soft deep-red glow round his whole figure and, around that, a fierce anime power aura: tall wavering tongues of crimson energy wrapping "
        "his whole body from his boots and licking upward well past the top of his head, bright red-orange at their cores and edged in dark crimson, "
        "thin streaks of red light rising fast through them and bright round red embers streaming up off him; his own drawing unchanged inside it")
lines_replace('Q32b', 'Q32d', [
  ("a tall soft-edged deep-red aura of glowing light rising behind his whole body to the top of his head, a stream of bright round red embers rising off him,", AURA + ","),
  ("the brute carries the bleed status, his skin and clothes unmarked: big round red droplets falling round him in the air, none on his body, splashing into small red spots on the ground round his feet, and a see-through red wash over his whole figure,",
   "the brute is bleeding, shown as a drippy red glow: his whole figure washed a see-through deep red, a glowing red rim of light hugging his outline all round, "
   "and from that glow thick drips of glowing red run down along his outline and fall from its lower edge in slow glossy drops into a small glowing red pool at his feet, "
   "like wet paint; his own drawing unchanged under it, no wound on him,"),
  ("three bandits of one gang in three builds, facing LEFT,", "three bandits of one gang in three builds, all three facing LEFT toward the mercs, each one's face, chest, toes and weapon turned to the left,"),
  ("shows his hurt pose, rocked back,", "shows his hurt pose, still facing LEFT toward her, rocked back to the right,")])

open(f'{here}/prompts/Q33ge.txt', 'w').write(
  "Edit the attached picture. Keep everything in it exactly as it is (the framing, the forest and fog, all six figures, their poses and faces, "
  "the fireball, every other effect, the health bars and markers, the light, the colours and the art style) and change only one thing:\n\n"
  "The grey wolf-headed warrior holding a glaive, the third figure from the left, has a soft red glow round him. Keep that glow and add around him " + AURA +
  ". The aura stays around him, between the carpenter on his left and the open ground on his right, below his health bar. Nothing else changes.\n\n"
  "Every glow and spark is soft-edged, with no star points.\n\nNo text, letters or numbers anywhere.\n")
print('round 9 prompts written: Q32d Q33ge')

# Q32f, Q32g: the foes still turned wrong in Q32d (the hit bandit turned away when "rocked back to the right"); each foe mirrors the mercs
FACE = ("all three facing LEFT toward the mercs, each one's face, chest, toes and weapon turned to the left,",
        "all three facing LEFT toward the mercs, mirroring the mercs: each bandit turned in three-quarter view toward the left edge, the left side of his "
        "face and his chest toward the mercs, his toes pointing left, the way the mercs are turned toward the right,")
for n in ('Q32f', 'Q32g'):
    lines_replace('Q32d', n, [FACE,
      ("shows his hurt pose, still facing LEFT toward her, rocked back to the right,", "shows his hurt pose, flinching, still turned toward her on the left, his face toward her,"),
      ("the brute with his club resting on his shoulder;", "the brute facing left with his club held down at his side, its head on the ground before him;"),
      ("the archer with his bow held down at his side.", "the archer facing left with his bow held down at his side, his bow hand toward the mercs.")])
print('Q32f Q32g written')
