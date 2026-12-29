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

Waits for the designer. When accepted: the rows into the v6 rules' data, `archetypes.md` line "For v6 they also need", `unit-art.md` (dispositions), v6-todo B30 out.
