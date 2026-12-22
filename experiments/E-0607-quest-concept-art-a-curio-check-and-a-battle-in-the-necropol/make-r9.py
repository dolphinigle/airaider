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

# round 10 (pt 1937): two statuses on one figure, an edit of Q32f (the wolfkin powered up AND burning; the brute bleeding AND weakened)
TWO = ("Edit the attached picture. Keep everything in it exactly as it is (the framing, the forest and fog, all six figures, their poses and faces, "
  "the fire burst, every other effect, the health bars and their markers, the light, the colours and the art style) and change only two things, "
  "each figure now carrying two status effects at once, layered:\n\n"
  "1. The grey wolf-headed warrior holding a glaive, the third figure from the left: keep his soft red glow and his tall crimson power aura behind him, "
  "and add that he is also burning: tall see-through orange flames rising round his outline from his boots to his shoulders, every line of his drawing "
  "showing through them, his face clear above them, bright embers and a trail of grey smoke rising off him, and a see-through orange wash over his "
  "whole figure, the crimson aura still showing behind the flames. Beside his existing round marker, just right of his health bar, add a second round "
  "marker the same size: an orange disc with a round flame shape, the two markers side by side.\n\n"
  "2. The huge middle bandit with the club: keep his drippy red glow, the drips and the red pool at his feet, and add that he is also weakened: thick "
  "dark violet wisps of smoke sinking off his shoulders and arms down to the ground, mingling with the red drips. Beside his existing round red marker, "
  "add a second round marker the same size: a purple disc with a small solid downward triangle, the two markers side by side.\n\n"
  "Nothing else changes. Every glow and spark is soft-edged, with no star points.\n\nNo text, letters or numbers anywhere.\n")
for n in ('Q32fe1', 'Q32fe2'): open(f'{here}/prompts/{n}.txt', 'w').write(TWO)
print('round 10 edit prompts written: Q32fe1 Q32fe2')
# Q32he: Q32h's brute: the weakened wisps faint (4/10) and its second marker drawn as an unlit grey disc
open(f'{here}/prompts/Q32he.txt', 'w').write(
  "Edit the attached picture. Keep everything in it exactly as it is (the framing, the forest and fog, all six figures, their poses and faces, every effect, "
  "the other health bars and markers, the light, the colours and the art style) and change only the huge middle bandit with the club, who carries two status effects at once:\n\n"
  "Keep his drippy red glow, the drips and the red pool at his feet. Make his second effect, weakened, as clear as the first: thick glowing violet wisps of "
  "smoke streaming off his whole body, shoulders, arms and sides, and sinking to the ground, bright violet against the fog, the red drips still showing. "
  "His two round markers just right of his health bar, side by side and the same size, both bright and lit: the red disc with a drop shape, and beside it "
  "a bright solid purple disc with a small solid white downward triangle.\n\nNothing else changes. Every glow is soft-edged, with no star points.\n\nNo text, letters or numbers anywhere.\n")
# Q32je: Q32j's wolfkin: the orange flames drown his crimson aura (4-7/10); the aura bigger, deeper and clear of the flames
open(f'{here}/prompts/Q32je.txt', 'w').write(
  "Edit the attached picture. Keep everything in it exactly as it is (the framing, the forest and fog, all six figures, their poses and faces, every effect, "
  "the health bars and markers, the light, the colours and the art style) and change only the grey wolf-headed warrior holding a glaive, the third figure "
  "from the left, who carries two status effects at once:\n\n"
  "Keep his see-through orange flames round his body and his two markers. Make his other effect, powered up, as clear as the flames: a big fierce power aura "
  "of deep crimson and dark magenta energy behind him, wider than the flames by a hand on every side and towering well above his head, tall wavering tongues "
  "with dark edges and bright crimson cores, thin streaks of crimson light rising through them, so the deep crimson aura shows clearly around and above the "
  "orange flames, two different colours. His face stays clear. The aura stays below his health bar, between the carpenter and the open ground on his right.\n\n"
  "Nothing else changes. Every glow is soft-edged, with no star points.\n\nNo text, letters or numbers anywhere.\n")
