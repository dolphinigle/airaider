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

- `build.py`: the proposal is the table `NEW` at its top (traits, clashes, thrall disposition, one reason each, from the entries in `docs/design/archetypes.md`), and `MOVE` (four older ones that go to Oathbound or Repentant). It adds them to v5's 152, checks them, and counts. Rule kept from E-0467: two or three traits each.
- It checks every legal set of one to three traits, for both genders (4,096 hands): each must still fill the whole hand of six. Then 300,000 mercs rolled as the game rolls them (one, two or three traits at 25 / 50 / 25, nine peoples alike). "Of 1,000 mercs" takes each of the six offered as equally likely to be picked first; in play the AI picks, so it is a measure of chance, not a forecast.
- `dispositions.json`: Oathbound, Repentant, Seasoned in the form of E-0358's `temperaments.json` (gloss, tone, restraint shares, faces). Seasoned comes only by the player's pick, as the other nine captivity ones do.
- `page.py` with `page.html` makes the page: https://claude.ai/artifact/Vkqgr1d93cpp2iF79Cz24X (slug `e8dede77-602b-4b91-9833-a6dee1393d08`).

## Result

- All 4,096 hands are full. Personalities a trait: 12 to 16 before, 13 to 17 now.
- Traits a personality: one 23, two 86, three 53, four 3; 2.2 on average.
- **One-trait personalities are rare:** 3.0 of 1,000 mercs on average, against 5.4 (two), 8.2 (three) and 9.9 (four). Rarest: femme fatale 1.5, ancient one 2.0 (two peoples only), himbo 2.3 (men only). Most common: laid-back 12.4, workaholic 11.9.
- Cheerful survivor is still the largest disposition (16), Brainwashed the smallest that comes by itself (1).

## Next

**Handed to folder 5 on 2026-12-29** (the designer: "pls hand over the perosnslity thing to /5/, ill continue there").

**Waits for the designer, nothing answered yet:**

1. Are the traits of the 13, and what each is as a thrall, good? (`NEW` in `build.py`: traits, clashes, disposition, why.)
2. Do the four older ones move? Honor-bound, proud warrior, knight in shining armor to Oathbound; penitent to Repentant (`MOVE`).
3. Shall the 23 personalities with only one trait get a second, so that they come up more? *Claude's advice:* yes, the list shown first. They are 3 in 1,000 mercs against 8 for those with three; himbo has two, and is rare for being men only.

*Drafted by folder 5 for question 3, not accepted, not yet in `build.py`:* deredere: Kind + Honest; doormat: Fickle + Craven; drunkard: Greedy + Gregarious; femme fatale: Deceitful + Lustful; freeloader: Lazy + Gregarious; gambler: Greedy + Reckless; glutton: Lazy + Greedy; inudere: Honest + Humble; kanedere: Lustful + Greedy; kekkondere: Zealous + Reckless; know-it-all: Stubborn + Proud; narcissist: Lustful + Proud; obsessive: Diligent + Stubborn; paper tiger: Wrathful + Craven; proud warrior: Brave + Proud; schemer: Patient + Deceitful; shameless flirt: Gregarious + Lustful; showman: Proud + Gregarious; smooth talker: Gregarious + Deceitful; spendthrift: Reckless + Kind; superstitious: Craven + Zealous; thrill-seeker: Reckless + Brave; yottadere: Lazy + Kind. Tried in a copy of the script: the 23 go from 3.0 to 5.2 of 1,000 mercs on average, and every hand still fills.

**To change something:** edit `NEW`, `MOVE` or `dispositions.json`, then `python3 build.py && python3 page.py` (about 5 seconds; it stops on a wrong name or a clash with its own trait, and prints "short hands", which must be 0). Update the page with publish_files, slug `e8dede77-602b-4b91-9833-a6dee1393d08`, the file by its real path `/mnt/work/airaider/airaider-data/experiments/E-0746-which-traits-lead-to-the-13-new-personalities-and-the-dispos/raw/page/index.html`; live version `1798554770-190e`.

**When accepted:** a point in D-1103; the game's data for v6 (165 rows in the form of v5's `archetypes.json`, plus `races` for the ancient one and the three dispositions; v5 itself stays as it is); the line "For v6 they also need" in `archetypes.md`; the dispositions in `unit-art.md` (32, Willing out); v6-todo B30 out; a lesson in `findings.md`.

**Not part of it:** the voices (B18, E-0745, E-0747) stay with folder 3. The 36 voice sets are already written for these names, so a renamed personality needs a word to folder 3.
