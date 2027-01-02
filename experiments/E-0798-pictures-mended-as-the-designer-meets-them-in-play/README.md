---
id: E-0798
title: Pictures mended as the designer meets them in play
date: 2027-01-01
status: running
type: lab
question: Can a fault the designer meets in play be painted out of a finished picture without changing the rest of it?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer names a picture with a fault by the ID it shows in the game (D-1103 point 4397). Can it be mended, or does it have to be drawn anew with its faces and its sprite sheet?

## Setup

1. **Which one:** the ID on the picture, or the save that came home from the other PC (`airaider-data/releases/from/<PC>/saves`, the person's `look`).
2. **See the fault:** Haiku, on the enlarged part as well as on the whole. On the whole picture it counted two arms; on the part, three hands.
3. **Paint it out:** `prompts/<group>-<who>.txt` names what goes, where it is, and what stays; `draw.sh <name> raw/before/<name>.png` on the Codex subscription, the splash attached.
4. **Lay only the changed part over the old sheet:** `paste.py <group>/<who> <mended>`. The sheet before goes to `airaider-splash-v6/replaced/E-0798/`.
5. `v6/tools/media/cut_people.py <who>` cuts the game's pictures anew. The next build brings them.

## Result

| Picture | Fault | Mended |
|---|---|---|
| `westerner-woman/alchemy-6` (Corinna) | a third hand at the right edge, under the perfume | 2 January: one try, 62 s. Outside the arm the new picture differs from the old by less than 5 of 255; 6.2 % of the splash laid over. Her 14 small figures were right |

## Verdict

Open: one picture so far.

## The title painting (2 January 2027, D-1103 points 4458 to 4460)

Six people with wrong arms. Haiku saw no fault in any of them, so both arms of each were drawn anew from the shoulder in a pose the words name, on five details (a fifth of the painting each, enlarged; `prompts/title-<detail>.txt`, `draw.sh`), and laid back by `title_merge.py`: shifted, toned, only what changed inside the figure's box. Haiku after it: nobody with a third arm, a stump or a floating tool. In the assets: `v6/start/title.webp`.

Three ideas for the last game beside "Continue": `prompts/continue-a..c.txt`. The lettering: `airaider-data/title-fonts` (`page.py`, `page.html`). Both: https://claude.ai/artifact/Chj8BoXCtThcbfd7bK3YzT

## The title painting from scratch (points 4471, 2 January 2027)

Eighteen of the game's own people, a man and a woman of each of the nine peoples, each once: `prompts/title-new.txt` (`-2` is the same words, a second take), references `title-mended.png` (layout, sign, boards) and `title-cast.png` (the eighteen splashes, numbered). A drawing takes two to four minutes: no short time limit round `draw.sh`.

Haiku, whole and in nine enlarged details: take 1 has an extra grey man at the hoist; take 2 has exactly the eighteen. No faulty arm found in either, but it missed the three-armed elf of the old painting, so the designer looks, too. In both the dragonkin cook reads as a human or an elf: to mend with scales and a tail. Both takes wait for the designer; Claude proposes take 2. Not in the assets yet.

**Takes 3 and 4 (point 4474):** `title-new-3` is built on take 2, `title-new-4` all fresh; references `title-cast-2.png` (the new eighteen) and `title-wolfkin.png` (the accepted fighter). Haiku, whole and in details: no faulty arm in either; take 4 has exactly the eighteen, take 3 perhaps one or two dim figures in the yard's background. In both the smith breathes fire, the bard plays in the tavern, no one is on a roof, boards and sign are right. Claude proposes take 4; before the designer now.

**Takes 5 and 6 (points 4475, 4476):** `title-new-7` and `title-new-8`, both drawn fresh from the same words with `title-cast-3.png`. (`title-new-5.txt`, an edit of take 4, was stopped: the designer wants a new drawing.) Haiku on both: eighteen people, nine men and nine women, nobody twice, no faulty arm, no woman's tail seen; the bear of a man on the wall, the orc woman drinks in the middle; boards and sign right. Shown to the designer as `airaider-data/title-fonts/takes-3.html`; waits for the pick.

**Final (point 4480):** take 5, `title-new-7.png`, with two details redrawn and laid in by `title_take5.py`: the upper chandelier taken out, the bard's muzzle anew. Haiku: both clean, no seams. In the assets as `v6/start/title.webp`; boards and small paper unmoved (shift 0, 0 against the old painting), so the game's numbers stay.

**The note beside Continue (points 4466, 4484): C.** `continue_live.py c` shows it with real parts, `note_pieces.py` makes the game's pieces: the blank card as a patch of the title painting (only the card itself, so that no seam is seen) and the places of flag, name, faces and week.
