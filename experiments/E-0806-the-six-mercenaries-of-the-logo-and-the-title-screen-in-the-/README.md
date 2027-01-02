---
id: E-0806
title: the six mercenaries of the logo and the title screen, in the cast
date: 2027-01-02
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the five people of the accepted logo, and the one of the title screen who was nobody yet, join the cast as the same persons?
verdict: "yes: all six accepted (points 4583, 4617), finished and on folder 1's pack list"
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

### Fourth round: the woodcutter's axe (point 4583)

"the axeman is still not cutting the tree with teh BLADE of the axe"; the other five are accepted. He is drawn anew by words alone (`orc_blade.py`): the prompt says which side of the head is sharp, which way it points and where the blunt back is. Two poses, two takes each.

**The checks before this were worthless.** Asked "which side touches the wood?", Haiku says "the edge" of both pictures the designer refused too. `edge.py` measures instead: Haiku marks the ends of the edge and the middle of the back on a crop, five times, and code takes the angle between back->edge and the way into the wood.

| picture | degrees off the wood, five readings |
|---|---|
| refused 1 | 117 117 117 117 117 |
| refused 2 (the edited one) | 78 99 92 90 95 |
| standing pine, take 1 (`-side-1`) | 25 20 19 25 25 |
| standing pine, take 2 (`-side-2`) | 54 92 95 30 93 |
| felled trunk, take 1 (`-log-1`) | 26 43 9 10 26 |
| felled trunk, take 2 (`-log-2`) | 14 19 15 15 15 |

So in both refused pictures the edge points down along the trunk, which is what the designer sees. `-side-2` has the same fault and is not shown; the other three are on the page. Blind pairs beside the refused ones (Haiku picks who really cuts): 3 of 4 for each of the three, 2 of 4 for `-side-2`.

### Fifth round: he splits firewood (point 4585)

The designer: "do codex just cant draw a man chopping wood??? if so just make him chop firewood." `orc_firewood.py`, by words alone: the top of the swing (`up`), and the blow landed (`down`), two takes each. Checks: `edge.py` (degrees off, as above), `shape.py` (is the blade set sideways on the handle as on an axe, or on its tip like a spade, or metal at both ends; five readings) and `swing.py` (both hands, the joint).

| take | shape | degrees off | |
|---|---|---|---|
| up-1, up-2 | spade, or two heads | 10; 60 | out: a hammer block at the other end of the handle |
| down-1 | axe, 5 of 5 | 3 | on the page, second |
| down-2 | spade, 5 of 5 | 90 | out |
| up-3 (plainer words) | axe, 5 of 5 | 14 | on the page, first |
| up-4 (plainer words) | axe, 5 of 5 | 7 | out: only one hand on the handle |

*Learned:* the long words about the sharp edge on one side and the blunt back on the other made the painter put metal at both ends of the handle. "A felling axe with one broad blade", and "the blade sticks out sideways from the top of the handle to the right; the other end of the handle is bare wood" gave a right axe twice. An axe held still and clear of everything is drawn rightly more often than one in the wood.

### The five accepted, into the cast (point 4583)

With E-0763's own scripts, as E-0784 did it (`join.py`, `with763.py`, `sprites.sh`, `sheets.sh`, `effects.sh`; the woodcutter stands in `HELD`).

- **Rows, splash, faces, backgrounds, who gets them:** in E-0564, E-0614 and E-0620; WebP and cut-out faces in the final folder; Entertainer and Officer right at once, Soldier and Fighter (both wolfkin) pass; `likes.py update`: five groups dealt anew, no fault. The elf's family is the unit table's own "kuudere", which there has "ice queen" among its people.
- **Poses and sounds** in E-0646 and E-0758. Three of five came with the same work picture, somebody in the pillory; the captain now balances a full bucket on his sword and the white wolfkin slices flying turnips (`sprites/mend.json`).
- **Five sheets** on the Codex subscription. The ale wolf's was drawn again: his blow came blade first, not pommel first, and his chest smooth. The blow's line is changed to what fits (`redraw.json`); the chest stays smooth on the small figures although the splash has fur: two finished bare-chested wolfkin (animal-companion-1, blood-5) look the same to Haiku. Left: the captain's pancake looks like a gold coin; the walking legs of three change little.

### The woodcutter into the cast (point 4617)

"orc drawing 1 is good": `up-3`, now `raw/pics/orc-man~athletics-6.png` (the others in `raw/pics/out`, so `edge.py` and `swing.py` no longer find them in `raw/pics`). He is "Orc jolly firewood splitter" in row, line and pose; his family is the unit table's "wild barbarian" ("boisterous warlord" stands among its people). He went the same way alone: `WHO=orc-man/athletics-6` before `join.py`, `with763.py`, `sprites.sh` and `effects.sh`, with files of his own (`rows-orc-man`, `E-0806-orc-man.json`). Background Laborer, right at once.

- **The gate:** his sheet would have been the 31st pilot picture. The whole table was written, read by a fresh reader and accepted by then (4583 for five, 4617 for him), so `art-table.json` names that approval now.
- **The fresh reader** found the dancer's row a little different from her picture (belt, veil, skirt, brows): mended in E-0564.
- **His sheet**, drawn once: a normal axe everywhere, the sharp edge leads in the raised swing and is down in the wood in the landed one. Left: in picture 2 he holds one whole log, not two halves.

### Cut, read, labelled (2 January 2027, evening)

`effects.sh` for the five, then for the woodcutter. All six: 14 pictures, none missing, no line and no ground left, at most 19 pixels lost in a figure, game file newer than what it was made from. Second look at the effects: 33 of 44 right, 7 near, 4 in the wrong spot and left out. Something sways on five; the ale wolf's piece was judged bad and stays still.

*A trap:* the environment variable `ONE` belongs to E-0744's `swaycut.py`; with it set for the woodcutter his topknot was not cut. Ours is called `WHO` now.

## Verdict

Yes. All six are in the cast as the persons of the two pictures, accepted by the designer (points 4583, 4617), with splash, face, background, look-like, sounds, sheet, effects and sway. Folder 1 only packs them.

## Next

- [ ] Folder 1 packs the six: the last six lines of E-0763 `pack-names.txt` (`tail -n 6`), as its README "Next" 1 says, splashes and faces with them.
