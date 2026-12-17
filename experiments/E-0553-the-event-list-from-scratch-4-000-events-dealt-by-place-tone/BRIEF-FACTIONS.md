# Brief: the factions' first-time events (E-0553, D-1103 point 1657)

Read `BRIEF.md` first; its rules hold except where this page differs. Nine factions deal with the company; each sends something for the first time, and that week's event brings it. Nearly every playthrough shows these, so each is told several ways, and **the tellings of one event must feel like different things that happened**, not one scene reworded. Frames: `deals-factions.jsonl`, one telling a line. The factions: `/home/irvan/airaider/4/v5/src/engine/data/factions.ts` (who leads, who is the envoy, the story, the form and voice of their messages, the traits). Read all nine rows.

- **The faction shows.** A player should know which one it is from what happens: its people, its manners, its home's things, its envoy's way of arriving. Name the faction once in the text.
- **`people[0]` is the faction's own:** the envoy, or in a `recruit…` event the one who comes to join (exactly that race and gender). The others are unnamed members of the company ("a merc", "two guards"). There is no {A}.
- **What it brings, plainly, and nothing more.** `quests`: they bring their first job; say they have work for the company, never what the job is (the game rolls it) but that it is on the board this week. `race`: the search blueprint, how to find more of their people. `t5`: the plans of the best upgrade for the building in the faction's `t5` field; name the building. `gift…`: never name goods, an item or an amount as a fact (the game rolls it): a crate, a wagon, a chest, sealed. `recruit…`: no name, trade or skill as a fact.
- **The number in the name is how much they like the company:** 20 and 40 a first friendly step, 80 and 160 real trust, 320 and 640 close allies, 1000 the highest honour. Let it show in who comes and how.
- Orc slave traders and cages: the orcs are rough, never shown hurting anyone bound.
- The text must be true in any season, for any fort, at any size of company.

## Output: one JSON line a telling, in the frames' order
{"id":"FE-kingdom-quests-a","t":"title, 2-5 words, different from every other","l":"the text, 20 to 45 words, one to three short sentences","scene":"60-100 words","faces":["..."],"changed":""}
