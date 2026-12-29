---
id: E-0746
title: Which traits lead to the 13 new personalities, and the disposition each has as a thrall
date: 2026-12-29
status: running
type: lab
question: Which traits should lead to each of the 13 new personalities, what is each as a thrall, and how often does each of the 165 then come up?
verdict:
decisions: [D-1103]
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
- A merc's first archetype can match two traits: mercs with two traits 56% before, 71% now; with three 90% and 97%. The rest are mixes no archetype has (Chaste and Deceitful). All 4,096 hands of six still fill.
- **The traits a fourth time (point 3818):** only what you would say first about the person. 15 to 25 archetypes a trait, before 12 to 38.
- *Claude's:* an archetype never goes to a merc with the opposite of one of its traits.
- The traits were checked against the texts by a fresh Opus reader in the second round.

- **The traits a fifth time (point 3823).** Three Opus readers each rated all 165 against all 24 traits (nods at once / fits), one of them trait by trait. The list is built from the three scores; Claude chose by hand only for the small traits and the empty pairs. A fourth, fresh reader then read it by trait and named 13 that did not make sense, all taken out. Now 16 to 32 archetypes a trait; 225 of 264 pairs of traits have one (190 before); two traits matched in 84% of cases, three in 99%. The 39 empty pairs are on the page's "By trait" tab.
- *Lesson:* one pass by one mind, from the "Who" texts, gave traits from one small act in the text (idealist Kind) and missed the plain ones (boisterous bruiser Wrathful). Rating everyone against every trait found both.

- **The sixth time, and the thralls (point 3827).** The designer: sadist under Calm, "did you just dumb everything there?" Yes: Calm had become the fourth trait for anybody not loud. Cut to 21; a strict reader went over every trait with 22 or more, and a trait left where the three raters had been lukewarm too. 16 to 29 a trait now, two traits matched in 77% of cases, three in 98%.
- **The empty pairs:** 56, each with the closest archetype in `pairs.txt`, shown as a table on "By trait". A proposal; with the 43 that fit taken in, 13 pairs stay empty, two traits match in 93%. To take them in: put each row's traits into `remap.txt`, then build.
- **The thralls checked the same way:** three Opus readers, 165 people against 30 dispositions, blind. All three gave the accepted one for 119, two of three for 26. A fresh reader settled the close ones. 14 changed, in `thrall-check.txt`.

## Next

**The thrall side was ACCEPTED (D-1103 point 3817); 14 of it changed in the check the designer asked for (point 3827) and wait. The traits, done again, wait too (points 3818, 3823, 3827), and so does the table of empty pairs.** The data for the game: `docs/design/archetypes-data.json`; the table: the end of `docs/design/archetypes.md`; both are made by `build.py`. What is left is v6-todo B37: lines, voices and looks of the new and changed dispositions.

**To change something:** edit `remap.txt`, `NEW` or `dispositions.json`, then `python3 build.py && python3 page.py` (about 15 seconds; it stops on a wrong name or a clash with its own trait, and prints "short hands", which must be 0). Update the page with publish_files, slug `e8dede77-602b-4b91-9833-a6dee1393d08`, the file by its real path `/mnt/work/airaider/airaider-data/experiments/E-0746-which-traits-lead-to-the-13-new-personalities-and-the-dispos/raw/page/index.html`; live version from get_artifact.

**Not part of it:** the voices (B18, E-0745, E-0747) stay with folder 3. The 36 voice sets are already written for these names, so a renamed personality needs a word to folder 3.
