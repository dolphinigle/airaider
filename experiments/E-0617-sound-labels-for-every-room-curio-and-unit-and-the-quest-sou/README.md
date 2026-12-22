---
id: E-0617
title: Sound labels for every room, curio and unit, and the quest sounds built into v5
date: 2026-12-22
status: done
type: lab
question: Can two AI labellers and a third to settle give every room, curio action and unit a sound label, and does the game play them?
verdict: "Yes: 14,237 rooms, curios and units labelled, the two labellers choosing the same word 85% to 98% of the time and a third settling the rest; the redraw writer named the right sounds in 8 of 8 trials. Built into v5, not yet heard in play"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 9a02da1d8
---

## Question

The designer approved E-0616's system: "ok looks fine. for ai picks, i think only unit has to be thinked, since unit arts can be regenerated mid-game including unit sprites so their sound effects may depend on that or something." (2026-12-22, D-1103 point 1990). It needs a word for every room, curio action and unit, and a word that comes with each redraw. A list would change if the two labellers often disagreed on it, and the redraw's words would have to come from code if the writer got them wrong.

## Setup

- `label.mjs`: closed lists of words; Opus and Haiku each label everything in batches, and a second Opus pass settles every row where they differ. `run <kind> <model>`, `settle <kind>`, `write` (→ `v5/src/web/audio/places.json`, `units.json`). Answers in `raw/`; a rerun asks only for what is missing. `agree.mjs` counts the agreement word by word.
- `sounds.py`: the 146 sounds (189 files, `v6-*.ogg`) cut from the sound library into `/home/irvan/airaider-assets/sound/picked/`, listed in `quest.json`; `v5/scripts/port-sounds.mjs` brings them into v5.
- `render-writer.mts` and `ask-writer.mjs`: the redraw's look and pose prompts with the two new answer fields, on one merc with six weapons; Haiku answers as the game's cheap model, and a zero-context Opus reads the prompts cold (D-1214).

## Result

**The labels.** Everything has its words; nothing is missing.

| Kind | Rows | Same word from both labellers | Rows settled by the third |
|---|---|---|---|
| Rooms | 4,364 | ground 96% | 178 |
| Curios | 4,571 (10,848 actions) | thing 88%, action 85% | 1,794 |
| Enemies | 1,680 | weapon 91%, body 87%, voice 89% | 497 |
| Merc and thrall looks | 3,622 | weapon 87%, body 98% | 530 |

Curios, weapons and voices agree less than in E-0616's small trial (96% of actions, 93% of things, 99% of weapons there). Among mercs the commonest split is a caster's staff: a spell or a thump. In the game it costs little: a spell plays its element's sound and a staff blow plays the thump, whatever the word (`weaponOf`). The third pass kept the first labeller's words whole in 61% of the curio rows, 80% to 87% of the others. Nobody has read the settled labels through; 34 random rows were looked at.

**The redraw's words.** Eight answers of eight had the right weapon and body word on the final wording (bow, gun, whip, maul, claws, a censer swung as a mace; armour only for the steel breastplate). The first wording did not say whose chest `hitSound` meant; the cold reader caught it and it was reworded.

**In v5:** built and wired, with unit tests. Not checked: the sounds have not been listened to in the running game, and no unit has been redrawn for real with the new fields.

**Found by a cold reader of the v6 handover** (it checked the design page against the code): a merc who dodged could still cry out in pain, and an enemy killed by poison fell without its voice; both fixed. The gun's bang came 0.1 s after its flash; cut again as `v6-swing-gun-b1.ogg`.

## Verdict

The lists hold for the whole game, and the cheap model names a redrawn unit's sound well enough in the same call. The settled labels are good enough to ship as flavour; a wrong one is a slightly odd sound, never silence. How it works now: [sound.md](../../docs/design/sound.md).
