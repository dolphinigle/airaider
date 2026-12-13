# Brief: the rough event list (E-0515)

You are drafting part of a game's full event list: about 1,000 weekly events for a fantasy mercenary-company management game
(the player runs a fort, hires mercs, keeps thralls and captives, sends squads on quests). The designer asked: "draft the huge
list of all events first, then add a summary too, e.g., "100 event one per item", "100 custom", etc. draft a rough one first so
i can see if its too far or not." This is a ROUGH draft for the designer to judge scope and feel: one line an event, varied, fun.

## Read first (all in /home/irvan/airaider/4)
- `docs/design/event-design.md`: the whole design. Values (star = share of the company's week: 1★ 3%, 2★ 6%, 3★ 12%, 4★ 25%, 5★ 50%),
  every reward and penalty row and its value, every trigger, the rulings. Follow it exactly.
- `experiments/E-0514-event-mocks-sample-events-as-game-cards-gpt-banner-images-an/mocks3.js`: the `EV3` array, 15 approved samples
  (the designer: "ok i think im happy with the events"). Match their voice and shape.
- `docs/design/samples.md`: the plain voice for lines ("who says that?": plain, everyday words, no clever or quotable lines).
- Game data for real names: `v5/src/engine/data/ledger.json` (goods: `.goods`, needs: `.needs`, buildings: `.buildings`),
  `v5/src/engine/data/battleItems.ts` (the 15 battle items), `v5/src/engine/params.ts` (search for names you need). Biomes: forest,
  hills, mountains, waterside, desert, riverlands, plains, volcanic, tundra, taiga, marsh, savanna, jungle.

## The rules (the designer's rulings; breaking one makes the event unusable)
1. **Ideas first, never a quota-filler.** Each event is a moment worth having in this world ("ooh, an event like X could be fun").
   Your family's count is a rough target, not a grid to fill: skip a slot rather than write a dull one.
2. **No choices.** Events just happen.
3. **At most three triggers**, each one condition. **Triggers read only data the game holds:**
   - a unit's background (28), personality trait (24), body trait, mood trait, race (9), archetype, a thrall's temperament or
     disposition, level, stars, a skill's level, Morale or Terror state, time in the company, a level-up this week;
   - ONE unit's own workplace (building / Job) is fine ("a Clumsy merc at the Kitchen");
   - **never two units in one place**: no "both at one building", no "both on this week's quest". A pair trigger reads what the
     two ARE: traits alike or clashing, backgrounds, races, a merc and a thrall, a relationship (friends, good/best friends, rival,
     nemesis, lovers, engaged, married, exes), kin (parent/child, siblings: "father and son");
   - the fort's biome, one or a pair ("the fort's biome: forest or taiga"); never "a river by the base";
   - the season or calendar; a building stands or its tier or a toggle on; stock high or out; a need met or short; Prestige standing;
     gold rich or broke; captives/thralls held; factions: favour or standing with one, two factions' relation (War, Military alliance,
     Trade war, Trade alliance, Cold war, Intelligence alliance), a unit whose people's faction is in one;
   - the week's quest: its difficulty and outcome only (won, lost, a down), never its story ("it saved a village" is not data).
   Gender and orientation are not triggers. Injuries are not triggers. Epithets are not triggers.
4. **Effects come only from the reward list rows** in event-design.md, sized to the star's value. Gifts (goods, gold, items, XP,
   Unknowns) grow with the company; say the amount at a Lv 9 company (C = 85.5 WP a week; a good is worth about 0.2 WP each, gold
   10 = 1 WP). Flat effects (+x% a building, a unit's work ±x%) are starred by their average over the tiers (the table there).
   **Removed, never use:** a finished relic, Prestige granted or lost, Market prices ±, sale price ±, injury, free treatment or
   healing, purchase discount, trait gained or lost, building closed, manpower limit. Favour ± with a faction is allowed (row 24;
   its price is still open: mark the value "favour, to price").
5. **A reward comes through its own story, never a plain supply drop** ("Venison for the Pot" gives Meat; "Stuck in the Mud" pays
   Wine). Many events may give the same reward.
6. **Good and bad:** about 60% of a star's value good. A bad event with a lasting cost is rumoured a week ahead; give its answer
   (what the player does to soften or dodge it).
7. 1★ is the home of small Morale-only moments (worth 0 WP, fine).
8. **Art mood per event: slice, mid or hot**, picked by what the moment suits, about a third each over your part. Hot = attractive
   adults shown hot but safe for work (bare chests, cleavage, a bathhouse, a sweaty brawl); slice = everyday warmth (a stray dog,
   a song); mid = in between. Adults only.
9. The title and line are seeds (the AI re-titles and re-flavors each showing to its cast); still write them well: a plain title,
   one plain line of what happened.

## Output
Write JSON Lines to `/home/irvan/airaider/4/experiments/E-0515-event-list-rough-draft-all-1-000-events-by-family-with-a-com/list/<your part>.jsonl`,
one event a line, append in batches of about 25 as you go (do not hold it all in memory to the end):
{"id":"<family letter>-<nn>","star":1,"side":"good","family":"<family name>","title":"...","triggers":["...","..."],"effect":"... (its amount at Lv 9)","row":5,"value":"+1.3 WP, 1.5%","art":"slice|mid|hot","line":"one plain line"}
- `row` is the reward list row number (36 for Morale, 38 for a relation step, 24 for favour...). `value` is "0 (Morale)" for Morale-only.
- Keep every line valid JSON. No duplicate titles within your part; avoid near-duplicates (vary the place, the people, the turn).
Then reply with: your counts by family and star, the good share, the art split, and 5 events you think are the best and 3 you
are least sure of (rule-wise), each one line. Do not edit any other file.
