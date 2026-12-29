---
id: E-0746
title: Which traits lead to the 13 new personalities, and the disposition each has as a thrall
date: 2026-12-29
status: running
type: lab
question: Which traits should lead to each of the 13 new personalities, what is each as a thrall, and how often does each of the 165 then come up?
verdict:
decisions: []
commit:
---

## Question

v6-todo B30. The designer, 2026-12-29, verbatim: "ok propose the new personalities in the rules -- then put in artifact all of them, and include statistic like how many personalities each arhcyetp have etc."

## Setup

- **The whole remap (2026-12-29):** `remap.txt`, one row for each of the 165: traits, thrall disposition, why it moves. `build.py` puts it over v5's 152 and the 13 of `NEW` (their clashes and trait reasons).
- `build.py`: the table `NEW` at its top has the 13 new ones, from the entries in `docs/design/archetypes.md`. It adds them to v5's 152, checks them, and counts. Each has two to four traits.
- It checks every legal set of one to three traits, for both genders (4,096 hands): each must still fill the whole hand of six. Then 300,000 mercs rolled as the game rolls them (one, two or three traits at 25 / 50 / 25, nine peoples alike). "Of 1,000 mercs" takes the first archetype from those that match two traits (from the hand of six when none does), each equally likely; in play the AI picks, so it is a measure of chance, not a forecast.
- `dispositions.json`: Oathbound, Repentant, Seasoned, Protector, Snitch in the form of E-0358's `temperaments.json` (gloss, tone, restraint shares, faces). Seasoned comes only by the player's pick, as the other nine captivity ones do.
- `page.py` with `page.html` makes the page: https://claude.ai/artifact/Vkqgr1d93cpp2iF79Cz24X (slug `e8dede77-602b-4b91-9833-a6dee1393d08`).

## Result

**Second round, the remap (the designer, 2026-12-29).** Verbatim: "violent, blind loyalty, longing, content in slavery, broken will should have some no? also its kinda imbalanced the archetype -> dispotision table. can you check if it makes sense? we want making sense to be the most important thing though, not balance here" / "yes you can change the older ones etc. in fact, i want you to go through everything and remap, with the "making sense" as top priority." / "ideally each archetype has 2 personality ea" / "but its fine for some of the weird ones, making sense is the most improtant one" / "but if we can have two per archetype, its going to be great because that means if we ahve a merc, we can force the first archetype to be one that is from at least two of their personalities. which makes them more consistent". *Claude's reading:* "personality" here is a trait.

- **Third round (point 3813).** The second list matched how people talk to how a disposition talks, so every jolly one became a Cheerful survivor; the designer: "a lot doesnt make sense". Now each is asked: this person is locked up, what do they become? Two Opus readers sorted all 165 from the "Who" texts alone, without seeing the list; they agreed on 139. Where they differed, or the designer had spoken (boisterous bruiser Defiant, against both readers), Claude chose. Snitch, and Captured noble as the one who acts like the master, came after the readers and are placed by Claude.
- 72 older archetypes get another disposition than in v5. `remap.txt` has a reason for all 165.
- A merc's first archetype can match two traits: mercs with two traits 56% before, 78% now; with three 90% and 97%. The rest are mixes no archetype has (Chaste and Deceitful). All 4,096 hands of six still fill.
- *Claude's:* an archetype never goes to a merc with the opposite of one of its traits.
- The traits were checked against the texts by a fresh Opus reader in the second round.

## Next

**In folder 5 since 2026-12-29. Nothing is accepted yet; waits for the designer:**

1. Does the new list make sense? (page, "As thralls") Is "Still in charge" the right name?
2. A merc whose two traits fit no archetype: is one matching trait enough (as the page says), or does the game roll the traits again until a pair fits? *Claude's advice:* roll again.

**To change something:** edit `remap.txt`, `NEW` or `dispositions.json`, then `python3 build.py && python3 page.py` (about 15 seconds; it stops on a wrong name or a clash with its own trait, and prints "short hands", which must be 0). Update the page with publish_files, slug `e8dede77-602b-4b91-9833-a6dee1393d08`, the file by its real path `/mnt/work/airaider/airaider-data/experiments/E-0746-which-traits-lead-to-the-13-new-personalities-and-the-dispos/raw/page/index.html`; live version from get_artifact.

**When accepted:** a point in D-1103; the game's data for v6 (165 rows in the form of v5's `archetypes.json`, plus `races` for the ancient one and the three dispositions; v5 itself stays as it is); the line "For v6 they also need" in `archetypes.md`; the dispositions in `unit-art.md` (34, Willing out); v6-todo B30 out; a lesson in `findings.md`.

**After it:** the lines of Protector and Snitch (E-0684, both genders), and those of Enduring and Still in charge written again; their voices (folder 3) and faces.

**Not part of it:** the voices (B18, E-0745, E-0747) stay with folder 3. The 36 voice sets are already written for these names, so a renamed personality needs a word to folder 3.
