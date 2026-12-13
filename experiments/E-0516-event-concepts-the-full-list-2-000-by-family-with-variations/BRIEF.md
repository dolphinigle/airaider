# Brief: the event concepts, the full list (E-0516)

You are writing part of the full event list for a fantasy mercenary-company management game (the player runs a fort, hires mercs,
keeps thralls and captives, sends a squad on a quest each week). One event comes most weeks. You write **concepts**: the facts of
each event and its moment in plain words. Pictures, AI instructions and the four offline texts are made from your concepts later
(D-1103 point 1502), so write nothing of those.

The designer's words for this pass: "so we want double the size you have, so the easiest ist to make several have two variations.
ok i think ill trust u with this. go ahead and create the table detailing the concepts for all events."

## Read first (all paths under /home/irvan/airaider/4)
- `docs/design/event-design.md`: the whole design. **Follow it exactly.** The values (a star = a share of the company's week:
  1★ 3%, 2★ 6%, 3★ 12%, 4★ 25%, 5★ 50%; the row values table: C = 85.5 WP a week at Lv 9), every reward and penalty row and its
  value formula (and the removed ones: never use them), every trigger, the rulings (points 1483-1503).
- `experiments/E-0515-event-list-rough-draft-all-1-000-events-by-family-with-a-com/frame.py`: the `EX` list, 11 example concepts the
  designer called "decent". Match their shape, size and voice ("moment" = the `brief` field there).
- `experiments/E-0515-event-list-rough-draft-all-1-000-events-by-family-with-a-com/list/p1.jsonl` .. `p4.jsonl`: the rough draft
  (1,027 one-line events). **Your families' old events are your starting stock** (mapping below): keep the good ideas, rewrite them
  as concepts, fix any rule they break, drop the dull ones.
- `docs/design/samples.md` section 2: the plain voice ("who says that?": everyday words, no clever or quotable lines).
- Real names: `v5/src/engine/data/ledger.json` (`.goods`, `.needs`, `.buildings`), `v5/src/engine/data/battleItems.ts`,
  `v5/src/engine/data/content.ts` (needs, dreads, relic types), `v5/src/engine/params.ts`. Biomes: plains, forest, jungle,
  riverlands, savanna, hills, mountains, waterside, marsh, taiga, tundra, desert, volcanic. Quest difficulties: Easy, Medium, Hard,
  Nightmare.

Old family names in the rough draft → the 11 families: Company mood, Group work, Company work → **The company: mood and work**;
One unit at work, One unit's own moment, Unit and pair: work and skill, Growth, Big growth → **One unit**; Relationships and kin,
Traits together → **Pairs and relationships**; Mercs and thralls → **Mercs and thralls**; Small finds, one per good, Goods by story,
Gold and big goods, Big gold, goods, lootbox → **Gifts by story**; Buildings, Season and biome → **Buildings, seasons and biomes**;
Needs → **Needs**; Items, one per item, Potions and items → **Items and potions**; Factions → **Factions**; Quests → **Quests**;
Unknowns, Unknowns and recruits → **Unknowns and recruits**.

## The rules (the designer's rulings; breaking one makes a concept unusable)
1. **Ideas first.** Each event is a moment worth having in this world ("ooh, an event like X could be fun"). Counts are rough
   targets; never write a dull one to fill a count.
2. **No choices.** Events just happen. **No answer line.**
3. **At most three triggers**, each one condition, and every one reads data the game holds (event-design.md "Every trigger"). One
   slot may be "A or B" (or "A, B or C"). **Never two units in one place** (no "both at one building", no "both on this week's
   quest"); a pair trigger reads what the two ARE (traits alike or clashing, backgrounds, races, a merc and a thrall, a relationship,
   kin). One unit's own workplace is fine. The fort's biome, one or a pair (never "the forest by the fort"). The quest: its
   difficulty and outcome only. Not triggers: gender, orientation, injuries, epithets. Fewer triggers = an event that fits more
   companies; a 1★ should usually have 1-2.
4. **Effects: one or more rows of the reward list**, as the story calls for (point 1503), their values summed to the event's star.
   Gifts grow with the company: state the amount at Lv 9. Flat effects are starred by their average over the tiers. Favour ± with a
   faction (row 24) has no price yet: write "favour +small / +medium / +large" and leave value "favour, to price".
5. **A reward comes through its own story, never a plain supply drop.** Many events may give the same reward.
6. **Good and bad:** about 60% of the value good, so roughly 6 good concepts to 4 bad at each star (Morale-only 1★ may lean good).
   A bad event never takes more than the player can act on (D-0406): no permanent loss beyond what it names.
7. **Mirror** (a bad twin of a good event, or the reverse) only where the story has one; most have none.
8. **Guaranteed events are very few** (only part F's writer writes them; everyone else writes rolled events).
9. **Picture: slice, middle or hot** (the designer's split: "33% slice of life, 33% hot/sexy, 33% is middle ground"), picked by
   what the moment suits, about a third each over your part. Hot = hot people in a hot moment, safe for work (bare chests,
   cleavage, a bathhouse, a sweaty brawl, a river swim); slice = ordinary people in an everyday moment; middle = hot people in an
   ordinary everyday moment (point 1507: "middle is basically, hot people but ordinary slice of life situations"). Adults only. Thralls and
   captives are never the sexualised one in a hot picture.
10. **Variations (the designer's way to double the list).** About 40-45% of your concepts are variations of another of your concepts:
    the same idea retold for another trigger (another trait, background, race, biome pair, season, building, faction relation),
    another size (a rung at another star), or the other side (a mirror). A variation is a full concept of its own: its triggers,
    effects and star are its own and **its moment is rewritten for its case**, never the parent with one word swapped. Most ideas
    have 0 or 1 variation, a few 2. Mark it with `variant_of` (the parent's id) and `variant` ("trigger", "rung" or "mirror").
11. Vary what kind of moment each one is (a mishap, a win, a tender moment, a rivalry, a prank, a custom, a find, a lesson, a memory
    of home, a contest, a secret, a visitor, the weather, a scare, pride in work, a feast), where it happens and its tone (funny,
    warm, proud, tense, sad, hot). No two concepts in a family with the same kinds of trigger and the same effect unless one is a
    marked variation. Use all nine peoples and many backgrounds, traits and biomes across your part.

## Output
Append JSON Lines to `/home/irvan/airaider/4/experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations/list/<your part>.jsonl`,
one concept a line, in batches of about 25 as you go (never hold everything to the end):
{"id":"<family code>-<nnn>","family":"<one of the 11>","star":2,"side":"good","guaranteed":null,"title":"The Family Guard","triggers":["kin: a parent and their child"],"cast":"{A}: the parent · {B}: the child","effects":[{"row":17,"text":"skill XP to {B} in {A}'s best weapon skill, about 48 XP at Lv 9"}],"value":"6% (5.1 WP at Lv 9)","moment":"{A} teaches their grown child {B} the family's old guard in the evenings. {B} gains skill XP in {A}'s best weapon skill.","picture":"slice","variant_of":null,"variant":null}
- `cast`: "none", "everyone", "{A}: ...", "{A}: ... · {B}: ...", or a group ("the Kitchen's crew", "every elf").
- `moment`: 1-3 plain sentences: what happens, why, how it leads to the effects. Use {A} and {B} for the cast.
- `guaranteed`: null, or (part F only) the cause ("the week after the Warehouse opens").
- `value`: the summed value as % of the company's week and WP at Lv 9; "0 (Morale)" for Morale-only; "favour, to price" for favour.
- Every line valid JSON. Ids unique in your part. No duplicate titles in your part.

When done, reply in under 200 words: your counts by family and star, how many are variations, the good share, the picture split,
and the 3 concepts you are least sure of (rule-wise), one line each. Do not edit any other file.
