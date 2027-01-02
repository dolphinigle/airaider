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
| orc-man/two-handed-heavy-7 | logo | Orc battle-axe brawler | hot-blooded hero |
| westerner-man/single-weapon-7 | logo | European arming-sword captain | born leader |
| wolfkin-man/two-handed-heavy-9 | logo | Wolfkin ale-loving greatsword fighter | foodie |
| elf-woman/bow-7 | logo | Elf rooftop archer | tomboy |
| southerner-woman/artistry-7 | logo | Indian veil dancer | hot-blooded |
| wolfkin-man/single-weapon-7 | title | Wolfkin white-maned swordsman | hot-blooded hero |

The ids skip every number ever used in the repo (v5 had looks up to 6, the wolfkin greatswords up to 8).

## Setup

The way of E-0784 and E-0763, and their scripts.

1. `pilot/lines.json`: the six plans, by Claude from the pictures (Haiku described them); `colours.py` moves three schemes by a few shades, so that none is too near another.
2. `draw_new.py rows | splash | prompts`. New here: the person's crop is attached (`raw/ref`), and the prompt says what to take from it (who it is) and what not (style, pose, place, other people).
3. `read.py`: a fresh reader (Opus low) named five things; `mend.py` has the changes: two leaps alike, two names, a scabbard.
4. `./run.sh`: two at a time on the Codex subscription. `look.py`: Haiku asks three things of each: arms and legs followed, the five heads with their ears, and the new picture beside the old one.
5. `mend2.py`: what the pictures show and the rows did not say (the elf's cloak, the captain's short hair).

## Result

All six splashes drawn on 2 January 2027, `raw/pics`; beside their originals: `raw/beside-the-logo.jpg`. Four were mended by one or two small edits (`prompts/*-fix*.txt`, the first tries in `raw/pics/out`): the captain's hair had grown to his shoulders and hid his ears, the wolfkin's greatsword was a narrow curved blade, the elf's bowstring was bent with nobody pulling it (two edits), the title's blue bird flag had come along with the crop. Haiku at the end: no faulty limb, round ears on the captain, no earring, "same person: mostly" for five and "yes" for the title's wolfkin; what differs is mostly what the crops do not show.

*Learned:* with a picture attached for the person, the drawing keeps garments and gear very well, and brings along things from the background (a flag); name what must not come.

## Verdict

## Next

- [ ] The designer looks at the six splashes.
- [ ] Then stage B: `join.py` after E-0784's (rows, lines, `ADDED`, the final folder, WebP, cut-out faces, backgrounds), `likes.py update`, poses and sounds, sheets, cutting, effects; folder 1 packs. Nothing of this stands in the unit table yet.
