---
id: E-0806
title: the six mercenaries of the logo and the title screen, in the cast
date: 2027-01-02
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the five people of the accepted logo, and the one of the title screen who was nobody yet, join the cast as the same persons?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 4520: "make sure we have all those 5 characters as one of the possible mercs splash/arts in game, if not, pls make them", and the same for everybody in the title. None of the finished looks is one of them; 17 of the title's 18 are in the cast, its wolf fighter is not. So six new looks, each recognisably the person in the accepted picture (E-0804 `raw/mercs`). No earrings (point 4519).

| id | from | name | family (new in its group) |
|---|---|---|---|
| orc-man/athletics-6 | logo | Orc big-tree woodcutter | boisterous bruiser |
| westerner-man/single-weapon-7 | logo | European arming-sword captain | born leader |
| wolfkin-man/two-handed-heavy-9 | logo | Wolfkin ale-loving greatsword fighter | foodie |
| elf-woman/bow-7 | logo | Elf cold-eyed longbow archer | ice queen/king |
| southerner-woman/artistry-7 | logo | Indian veil dancer | hot-blooded |
| wolfkin-man/single-weapon-7 | title | Wolfkin white-maned swordsman | hot-blooded hero |

The ids skip every number ever used in the repo (v5 had looks up to 6, the wolfkin greatswords up to 8).

## Setup

The way of E-0784 and E-0763, and their scripts.

1. `pilot/lines.json`: the six plans, by Claude from the pictures (Haiku described them); `colours.py` moves three schemes by a few shades, so that none is too near another.
2. `draw_new.py rows | splash | prompts`. In the first round the person's crop was attached (`raw/ref`), and the prompt said what to take from it (who it is) and what not (style, pose, place, other people).
3. `read.py`: a fresh reader (Opus low) named five things; `mend.py` has the changes: two leaps alike, two names, a scabbard.
4. `./run.sh`: two at a time on the Codex subscription. `look.py`: Haiku asks three things of each: arms and legs followed, the five heads with their ears, and the new picture beside the old one.
5. `mend2.py`: what the pictures show and the rows did not say (the elf's cloak, the captain's short hair).

## Result

### First round

All six splashes drawn on 2 January 2027, `raw/pics`; beside their originals: `raw/beside-the-logo.jpg`. Four were mended by one or two small edits (`prompts/*-fix*.txt`, the first tries in `raw/pics/out`): the captain's hair had grown to his shoulders and hid his ears, the wolfkin's greatsword was a narrow curved blade, the elf's bowstring was bent with nobody pulling it (two edits), the title's blue bird flag had come along with the crop. Haiku at the end: no faulty limb, round ears on the captain, no earring, "same person: mostly" for five and "yes" for the title's wolfkin; what differs is mostly what the crops do not show.

With a picture attached for the person, the drawing keeps garments and gear very well, and brings along things from the background (a flag).

### Second round (points 4523 to 4525)

The designer: "european guy is great", "the veil dancer is great"; the other four again, and "are you using the correct splash arstyle because they look different". So those four are drawn by words alone, as the finished cast was; the hero and the dancer keep their pictures and prompts.

- **The orc is a woodcutter** (point 4524): a new row, `orc-man/athletics-6`; the fighter `two-handed-heavy-7` is out of the tables, his picture and prompt in `raw/pics/out`.
- **The elf is a cool beauty** (point 4523): row, picture line and faces anew; she does not smile.
- **The ale wolf** stands with his greatsword planted and the tankard raised, both arms whole (his arms were badly proportioned).
- **The white wolf** has a blue steel shoulder guard, gloves and a straight muzzle, in his row too (`mend3.py`).

One drawing each; the white wolf's laughing and shocked portraits were mended by one edit (the shocked muzzle was squashed). Before: `raw/pics/out`; beside the logo: `raw/second-round.jpg` (its elf is still the laughing one of the first logo). Haiku: two whole, matching arms on each, no earring, gloves on both of the white wolf's hands, the elf beautiful and clearly a woman.

**The style:** `style.py` hides each splash among five finished ones of the same people, and Haiku names the odd one out. The six now: named 4 times of 24, which is chance. But the four old ones, drawn with the woodcut, were named only 3 times of 16, also chance: Haiku does not see what the designer saw, so this test cannot say that the style is right now. Only the designer's eye can. `frame.py`: the line between scene and portraits stands where the cast has it (the elf's far to the left, at 0.708; the cast goes from 0.701).

### Third round (points 4531 to 4534)

"wolfkin white maned swordmsan is amazing", "elf girl is great": both stay untouched. The orc "looks great. just the axe is wrong", the ale wolf "should be holding the swor dhandle", and the dancer's drawing style was wrong.

- **The orc's axe:** one edit of his picture (`prompts/orc-man~athletics-6-fix.txt`). `hand.py axe` cuts out axe and trunk and has Haiku describe them as geometry. Before: "embedded by its flat face rather than its edge". After: the edge faces the trunk and is what touches the wood, the handle is one straight line through both hands; Haiku is not sure of the exact point of contact. Asked plainly "is he cutting?" (`axe.py`), Haiku said yes to the faulty picture too: ask for the geometry. Two fresh drawings (`orc_cut.py`) are not used: `raw/pics/out/orc-man~athletics-6-fresh-a.png`, `-b.png`.
- **The ale wolf's sword hand:** one edit (`-fix2`). Haiku saw the fist on the handle before it as well, so the crop test does not show what was wrong; asked frankly, it said that fist and grip upright at the belt could look indecent. After the edit the fist is round the grip beside the hip, pommel above, crossguard below.
- **The dancer** is drawn again by words alone, her clothes, veil and dance written out from the liked picture (that one: `raw/pics/out/southerner-woman~artistry-7-with-woodcut.png`). Arms, legs and portraits OK, no earring, the line at 0.748; the style is for the designer's eye. Only the captain is still from a prompt with a picture attached.

## Verdict

## Next

- [ ] The designer looks at the dancer, the orc's axe and the ale wolf's hand.
- [ ] Stage B is stopped before its first step (point 4534): it waits until the title painting is accepted and its people are compared with these. Then: `join.py` after E-0784's (rows, lines, `ADDED`, the final folder, WebP, cut-out faces, backgrounds), `likes.py update`, poses and sounds, sheets, cutting, effects; folder 1 packs. Nothing of this stands in the unit table yet.
