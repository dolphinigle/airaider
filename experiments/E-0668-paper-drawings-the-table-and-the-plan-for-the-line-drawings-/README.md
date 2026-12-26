---
id: E-0668
title: "Paper drawings: the table and the plan for the line drawings behind a unit's facts"
date: 2026-12-25
status: done
type: lab
question: How are the line drawings behind a unit's facts designed and drawn, one for each race, gender, skill or style, and kind?
verdict: "One woodcut for each race, gender and skill or style, the same for merc, thrall and captive: all 810 are drawn (2026-12-26); HOWTO.md says how to draw one again"
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The drawings behind a unit's facts (FT-127, [art-on-paper.md](../../docs/design/art-on-paper.md)) are now one for each (race, gender, skill or fighting style, merc / thrall / captive) (D-1103 point 2490). What does the table hold, who writes it, what is the prompt, and what does it cost?

## Setup

The page (`page.html`): https://claude.ai/artifact/KhvYTXzwHRmJWvWSKHgdaJ.

> The plan below is the first one. Since point 2515 there is one drawing for merc, thrall and captive: 810, not 1,566. What holds now is under Result and in [HOWTO.md](HOWTO.md).

- **Count:** 1,566 = 810 mercs (9 x 2 x 45: 17 work skills, 28 styles) + 378 thralls (9 x 2 x 21) + 378 captives (the same 21). The groups are the unit table's own (E-0564 `tables/<race>-<gender>/rows/<group>.json`), so the writer sees the four or five people a drawing stands beside and what they carry.
- **A row:** animal (of the race), thing of the job, plants, the picture in one plain sentence (a thrall's row has a second one for the captive). The rest of the prompt is fixed text by kind, E-0663 `compose14.py`'s. One table, no second pass. A captive uses the thrall's row in its own state, so 1,188 rows.
- **Told to the writer:** the job is easy to guess; it makes sense at a glance (a real animal, wears nothing, holds no tools like a person); vary what it does, the angle and the thing; men's and women's feel different.
- **Several animals a race** (point 2494), none shared between races (*Claude's*); wolfkin, catkin and dragonkin follow the unit table's breeds and heads. **The list is researched** (point 2500): 559 animals judged one by one (`animals/judge.txt`): all of Wikipedia's "List of animal names", the animals of its "List of national animals", the beasts of "Charge (heraldry)" and of its heraldic beasts category, and the animal-shaped ones of "List of legendary creatures by type" (its gods, ghosts and people left out). Four questions: would a player be glad to have it; is it known at a glance in faint lines; does it differ from every other race's; is it free of human and jumbled parts. 19 added, 3 taken out (nightingale, dove, mandarin duck), 84 animals in all. Men and women share a list except for antlers, a mane or the kin's own heads. The proposed list is on the page (`const A` in `page.html`), waiting for the designer.
- **Variety:** code counts each part (animals against the list, the same animal with the same thing, plants, one job's same thing and action in more than 3 of 9 races); then one AI read across the men and one across the women, the weaker of a pair written again, one more read of the new ones.
- **A captive's animal stays at the right** like the others (point 2494).
- **Steps** (point 2494): the animals approved; the table, wolfkin men first; the variety checks; then **54 drawings, one for each race, gender and kind** (mercs two-handed heavy, thralls and captives Melee); the other 1,512 later.
- **Cost:** $0.108 a drawing on the API (E-0663): 54 for about $5.80; all $169, so the rest waits for tokens.

## Result

**The animals are approved** (point 2508): [art-on-paper.md](../../docs/design/art-on-paper.md), "The animals".

**Five styles** (`styles.py`, `api.py jobs-st.txt`, `colour.py`, `page.cjs`, `contrast.py`; six drawings, $0.65): the same wolf and greatsword, only the style words differ, each on Silvan's real page (E-0663's mock) at strength 2.

| Style | Ink on the sheet | Haiku, blind, on the page: what it named, how sure, how handsome |
|---|---|---|
| brush | 13.8% | a four-legged animal, thistle; 4; 5 |
| outline | 11.0% | a big cat, leaves; 5; 6 |
| woodcut | 11.3% | wolf, sword, thistles; 6; 6 |
| engraving | 17.6% | plants only; 5; 5 |
| ornament | 13.5% | knotwork, a wolf's or dog's head; 5; 7 |

One read each, so a hint, not a proof. Reading is disturbed 2 to 3 of 10 in all; the contrast behind the words is about the same in all five. The first woodcut ran off the right edge: the prompt now says "shown whole, toward the right of the sheet" in place of "in the right half".

**The woodcut is picked** (point 2510; its words: `styles.py`, `woodcut`).

**One drawing for merc, thrall and captive** (point 2515): 810 in all, 9 races x 2 genders x 45 jobs; the woodblock strip tells the kind. The drawing holds nothing of laurel, chain or bars.

**The table** (`brief.md`, `table.py`, `table/<race>-<gender>.json`): one Opus call at medium for each race and gender, all 45 jobs side by side, each with its four to ten people from E-0564; a later part also sees the finished pictures for the same job (same gender, or same race). A row: animal, thing, plants, the picture in one sentence. Wolfkin men first, read by the session, then the other 17.

**The table is written: 810 rows** (18 calls, 85 to 141 s each). Counts (`table.py check`): every animal used, none off the list, no animal with the same thing twice in a race. Variety (`review.py`, Opus at low, men and women apart, nine races side by side): the first read named 50 repeats, all written again; the second 45 (plus two of the session's), now looser likenesses, written again; there it stops, as planned. `collars.py` took the collars off the companion beasts (the kits had them; no creature wears anything); two more rows were put right by hand (a roped anvil, a yoke). Notes: `table/notes/`.

**The page:** "The table" tab of the artifact, built by `page.py` (its last copy is `page.html`).

**The pilot, five of the 18** (the designer: "pilot like 5 of them via images"; six drawings, $0.65): two-handed heavy for westerner-woman, dragonkin-man, easterner-man, catkin-woman, southerner-man; `page-pd.cjs` puts each on a real page of that race with the right strip. 46 to 53 s each. Read by Haiku only:

- The hedgehog greeted the maul "as if greeting a giant cousin": the painter drew a porcupine and no maul. Rewritten in plain words and drawn again, well. **A comparison that names another creature or thing can be drawn as that thing**; "laid across like a bridge" came out right. 47 rows hold a comparison: put the risky ones in plain words before their drawing.
- The beetle shows five legs, and its horn runs into the hammer's haft. The elephant's axe reads as a staff. The dragon and the sabre-toothed tiger are clean.
- On the page the text stays readable in all five; the animal is faint there, as strength 2 is meant to be.

**All 18 are drawn** (point 2542: "looks good. go as planned"): the other 13, $1.40, 45 to 58 s each. Masters, one black ink, 2048 px, lossless: `v6/paper-drawings/<race>-<gender>/<job>.webp` (assets repo). Haiku's read (`look.sh`): the orc woman's stone hammer reads as a pillar; the horn or muzzle runs into the haft for the orc man and the northern man; the rest clean. Spent on this experiment so far: $2.70.

**Next, when the designer says there are tokens: [HOWTO.md](HOWTO.md)** draws the other 792 from the table, step by step (`rest.py`). The risky comparisons are already in plain words (27 rows).

**Bow, the first job on Codex (2026-12-26, no cost):** 18 drawn, two drawn again (the monkey's string tied to a branch; the hedgehog at 17% ink). Page: https://claude.ai/artifact/H8gN1vrrQ4EKr59HAFV8ef (each beside the accepted one of its race and gender; `rest.py page --beside`). Not saved as masters until the designer has looked.

**All the others, 774 (2026-12-26, 10:13 to 13:06, Codex, no cost; point 2630):** `bulk.py`, five at a time, 50 to 90 s each, 1254 x 1254. Five failed once and came on the retry (one "prompt too long", four after a size was asked for, a field the tool does not have); none refused by the filter. Checked by code and Haiku; `triage.py` (Haiku on the text) named about fifty for a closer read; 30 were drawn again, some twice, after plainer words (HOWTO "Learned from the other 792"). Page: https://claude.ai/artifact/H8gN1vrrQ4EKr59HAFV8ef (`gallery.py`). Twelve are a little darker than the accepted ones (15 to 16.2% ink), none has a solid black area.
