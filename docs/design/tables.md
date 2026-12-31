# Tables: how content tables and art prompts are written (the core document)

Read this before designing or filling ANY content table (places, curios, units, enemies, rooms, events, relics, icons) or writing its art prompts: **three tables, one after the other: the concept, the art concept, the art prompt.** The concept comes first, one plain sentence a row.

## Before anything is drawn

**STOP. A full draw needs the FULL art concept table (pt 2832: "only do full draws when you have the full table. you can do partial only for piloting").** All four must be true:

1. **Every row of the table has its art concept.** Not only the rows to be drawn first: "draw two rooms of each place now" still means the whole table is written first.
2. A fresh reader has read them all, against their concepts and side by side.
3. **The designer has seen the art concept table and said yes to it.** Yes to the concepts, to the price or to a pilot is not yes to this table.
4. The prompts were made from that table by code.

**A pilot** may be drawn from a part of the table: a few pictures the designer asked for, to try the look or the method. It is called a pilot, and nothing larger follows from it without the four above. Once the full table is written and read, the designer may order a named part of it ("all the wolfkin"): `part` in `art-table.json`, with the point and the words; the rest still waits for the yes.

**The scripts hold to it:** every script that draws from a table first calls `node tools/art-gate.mjs <experiment folder> <picture id>` and stops when it fails. It counts the rows and looks up the designer's words in D-1103. Never go around it.

**Accepted (D-1103 point 2665: "ok looks good. pls save it and record so that when you design tables you know to look this up").** The designer asked for it (point 2663: "i think we should create a CORE document for how to write tables") after a locations table with a landmark, colours and signs on every row: "i think you overspecced it? ... i think what you are missing is the CONCEPT?". Drawn from every table made so far; the page the designer read, with more samples: https://claude.ai/artifact/JjHxqKhZD5JQzFfUzC9Epa (source: E-0676 `guide/index.html`). What is particular to one kind is on its own page: [unit-art.md](unit-art.md), [place-art.md](place-art.md), [events.md](events.md), [prompts.md](prompts.md) for texts, [art.md](art.md) for pictures. Where an older page disagrees on how a table is made, this one holds.

**Before a table for something an older version already had, read how that version made it** (pt 2668: "i think you must first look how we generated the room / locations in v5, there are some useful things there too"): its brief, its accepted rows, the designer's points on it.

## The nine rules

1. **Start with the concept.** One plain sentence that says what the thing is. Everything else in the row comes from it.
2. **A concept is ALWAYS plain, NEVER clever** (pt 4207, the designer: "NEVER clever things on the concept. concept ALWAYS plain"; "opus ability to write clever detial is terrible"). It says the one simple idea in general words: "a haughty lady who learns that cooking is rewarding". No witty turn, no surprising detail, no little story. **It does not need a twist: purely ordinary is fine** ("a cheerful woman who runs a busy inn"; pt 4211). Whoever writes or paints from it puts in the proper things. **Every prompt that asks an AI for concepts says this.**
3. **Agree on the concepts alone** (pt 1750). No details, numbers or picture words until the concept table is accepted.
4. **One table answers one question.** What is it? Then: what is in it? Then: how is it painted? Never all in one pass.
5. **No column that forces an answer.** If some rows have no natural answer, the column is optional or gone.
6. **It makes sense before it is different** (pts 1733, 1735). Nothing odd is added to be interesting or unique.
7. **One writer, side by side** (pts 1749, 1751). An AI plans a whole group together. Code never picks or joins the words; it only counts.
8. **Plain names** (pt 2413). Somebody who hears only the name knows what it is.
9. **Short prompts** (pts 1764, 2401, 2471). Say what the thing is, then let the painter do the rest.

## What a concept is

| Table | The concept answers | An accepted one |
|---|---|---|
| Units | Who is this person? | A composed elf engraver who cuts silver patterns into armour without one wasted stroke. |
| Enemies | Who is this enemy? | Mistress of the war beasts, who commands a colossal pale elk with bronze-tipped antlers. |
| Rooms, places | What does this place look like? The shape of the space first | A grey stone hall with a small raised stage for musicians, round tables facing it, and an iron-trimmed bar at one side. |
| Events | What happens, and why? | {A} was about to give all her savings to a wandering holy man, and {B}, who trusts nobody, pulled off his false beard. |
| Relics | What object is it? | Stuffed Bear: a small, floppy brown cloth bear with round ears, one black button eye and one big red one, a worn cream belly and a neat patch on its knee. |
| Icons | What one thing is drawn? | Deceitful: a green snake, coiled, its tongue out. |
| Old jobs for background stories | What did this person answer when asked what they do? Never too particular ([prompts.md](prompts.md) 4d) | Soldier, trickster: bell ringer, crossbow soldier. |
| Curios | What do I see, and what would I do with it? | *Sample shown with this guide:* a cage of thick logs with an angry red-haired fighter inside, holding the bars. |

**Not a concept:**

| Mistake | What was written | The designer | What replaced it |
|---|---|---|---|
| A form to fill in | Library: life there; the one thing only this building has; the shape; five things people do | "that looks terrible. dont most do this by setting the concepts first" (pt 2462) | one sentence on what it looks like |
| Clever details | "He has a terrible deep shout that he uses only through a shut gate, and then he giggles from the strain." | "shouldnt they be simpler? the letter then put porper thigns?" (pt 4207) | A coward who is glad that the gate is always between him and trouble. |
| A story | "They are digging a way out with a spoon" | "we are designing building images, not events" (pt 2465) | A big cage of tied logs in a dug-out cellar, with straw beds around a small fire. |
| A list of parts | "Dark blue-grey stone behind iron bars. Chains on the wall, iron bunks, a heavy lock." | "why is the prison so lackluster" (pt 2456) | A grey stone cell with four iron bunks behind iron bars, and through the barred gate at its back a long corridor of more cells. |
| A sign to work out | Patient: a grey heron | "looksl ike slow" (pt 2600) | an hourglass |
| Odd, to be interesting | bookbinders stitch a thrall into a harness | "interesting should instead means its RELATED to who they are and MAKES SENSE" (pt 1735) | an idea from who the person is |
| A required special feature | a landmark on every place | "like forests dont have it?" (pt 2663) | nothing: if a place has one, its concept says so |

**No children in any table, animals' young included** (D-1103 point 2690): no "guard their young", no cubs, no toddlers in a crowd. Leave the thought out; do not hint at it.

## The chain

**Three tables, as the events do it (pt 2831: "usually we have THREE tables no? concept, then art concept, then art prompt?", "like events"):**

1. **Concept:** what the thing is, one plain sentence. For an event: what happens.
2. **Art concept:** what THIS picture shows, in plain prose, short ([Writing an art concept](#writing-an-art-concept)). For an event: who, the place, the moment, the light. For a room: what stands in it and what it is made of. For a curio: how it looks before, how it looks after, its size. **It is a table of its own.** Every row is checked against its concept and read beside the others for sameness, and the designer sees the table, **before one prompt is made from it.**
3. **Art prompt:** the art concept with the shared style and layout lines, joined by code. Nothing new is thought up here.

**The mistake this stops** (E-0676, 2026-12-26): the art concepts of 689 rooms and 1,063 curios were written, called "picture words", joined into prompts and sent to be drawn, while the other 7,200 rows had none. Code had checked them, but nobody had read them as a table. All those pictures were thrown away.

"Details" below are facts some kinds need between the first two; they are not one of the three.

| | 1. Concept | Details | 2. Art concept | 3. Art prompt |
|---|---|---|---|---|
| Units | who, with a rough body and outfit idea | face, clothes, gear, personality | pose and place, then each sprite | code adds the shared lines |
| Enemies | who, what it wears | look, clothes, weapon | pose and place, then each sprite | the same |
| Fort rooms | the space, then what it looks like | mood in a few words, four of its things | where people stand; the art text in the writer's own words | the same |
| Quest rooms (pt 2668) | what it looks like | what the squad stands on, outdoors or indoors, what it can hold (fight, curio, boss); never a mood or a list of things: it is a combat place | what stands there and what it is made of; the light | the same |
| Curios | what it is, and why the squad deals with it | skill, merc's pose, prize or danger | before, after, height | the same |
| Events | what happens and why, trigger, effect | title and story | who, place, mood, hour, view | the same |
| Relics | object, name, story, look | | | only the look is sent |
| Icons | what is drawn | | | the same |

A small thing needs a short chain. What the game needs (trigger, stars, skill, reward) are facts: every row has them, and they never replace the concept.

## Columns

Ask of every column: **would every row have a natural answer?** Tried and dropped: a colour for each room (pt 1877), a keepsake for each thrall (pt 1745: "having a forced keepsake always is weird"), "one thing you recognise them by" for enemies (pt 2265), an object kind for each relic (pts 2587, 2588), visible upgrades in a room (pt 2467), a mood and a list of things for a quest room (pt 2668), a landmark, colours and signs for each location (pt 2663). Fine on only some rows: a piece in front of people, background guests, a special place to stand.

## Variety

- **Plan the group together:** a repeat found in the plan costs one line.
- **Count over the whole cast before anything is drawn** (pt 3238: 90% of the melee mercs had the same pillory, 331 people a bell). Checks inside a batch never see it. Count occupations, work pictures, props and poses over all rows, with percentages, and look hardest at what catches the eye: ten swordsmen are ordinary, ten bell-ringers are not.
- **A place gets a wide description, never a list of its props** (pt 3238): a one-line brief that names the pillory gives everybody a pillory.
- **Shares are a guide** (pt 1757: "should be close ish to that but not necessarily exact"). The right idea beats an exact count.
- **A common thing may come back** (pt 2601: "its fine for an object to come up in more as long as no TWO of them are similar"). Ten chests are fine if they are ten different chests.
- **Never demand that everything is unique.** v5's newest 130 places were checked only for being different, never for making sense ("The red frost lien"), and code joined prefix, thing and material into more than half of their curios ("Shieldrealm cobbler rash wheel").
- **Then read across all groups:** each enemy faction looked fine alone, and 10% of the enemies stood in two (E-0654).
- **In a big table, three readings after the writers** (E-0676, 9,000 rows: 36 writers, about 1,600 rows mended): a fresh reader a group for sense (`REVIEW.md`); then one reader for each KIND of row across all groups, such as every captive of the game side by side (`ALIKE.md`), for no writer sees that four others also had a healing unicorn; then a last reader for only the rows that the second reading changed, since nobody has read those.
- **It must be visible why it must be done (point 2785):** from the picture alone the player sees what the squad gains, or what happens to it if it walks on. A danger is already happening on the path, never a trap that might go off; a help shows the enemy itself made weaker, or something everybody knows is good against it (a rack of hammers against golems was "very unclear"). **Traps and barriers lie across the road (points 2786, 2788):** whoever walks from left to right must go through them; they are drawn boldly slantwise from the back to the front, and what holds a trap (the tree, the mirror) stands behind the road, only its icicles or fire on it. Test it with a blind player who gets only what the picture shows (E-0676 `blind.py`): writers and readers who know the answer do not notice that it is missing.
- **A thing must stand out where it stands:** a candle in a candle store cannot be found. The commonest fault of all.

## Every classic is there

**A check on every content table (point 2747: "check that every rpg-ey thing is included").** A player expects the classics: the spider caves and the haunted castle among the places, the throne room and the wine cellar among the rooms, the mimic and the sword in the stone among the curios. A table can be varied and sensible and still lack them, for each writer thinks that another has them.

1. **Before writing, list the classics** of that kind, from fantasy games, films and fairy tales, in a file beside the table; a fresh reader adds what is missing.
2. **Give each one to the rows it suits,** one to three of them, so that every writer knows which are theirs. A common one (a treasure chest) may come often, each time as a different one.
3. **After writing, go through the list again:** code finds a classic that no row has, a reader checks that the row really is that classic. Write in what is missing.
4. **Then doubt the list itself:** a reader goes through the well-known games one by one and searches the table for what a player would miss. With all 882 classics placed, this still found no owlbear, hydra, cyclops, lich or centaur, and six rows that only claimed their classic.

Done so for the 360 locations (E-0676 `classics.txt`) and for their rooms and curios (`classics-rooms.txt`, `classics-curios.txt`).

## Names

Common words; no metaphors, made-up or rare words, no formula word on most of them ("all is just too much", pt 2419). Read each name without its description, by eye: an AI reader is too kind and once passed the poetic names too.

## Writing an art concept

**Read these before the first row, every time** (pt 2836: "ensure you follow the good guides there, like not overspeccing"): this section; [art.md](art.md) section 2 "Before changing or testing a style" and section 5; the prompt rules of that kind of thing ([place-art.md](place-art.md#writing-a-rooms-prompt), [unit-art.md](unit-art.md), [events.md](events.md)); OpenAI's guide, linked at the top of art.md. The first sample for the quest rooms was written with none of the last three open, and broke most of the rules below.

**Say what the thing is, then let the painter do the rest.** An art concept is the concept again, with its material and a few telling things. If it is much longer than the concept, it is overspecified.

1. **The thing first, its material named once** (pts 2401, 2502): "weathered wooden stairs", never how the planks are patched, joined or striped.
2. **Then three or four things that belong there, and stop** (pts 2467, 2471). The shared line already asks for a rich picture and says that they are only a few of what is there.
3. **Never where things go** (pt 2471: "you are violating overspeccing"): no "along the back wall", "at one side", "in front of it". Only when the place IS the idea: a pyramid of barrels, a wall of windows, a ship at anchor behind a pier.
4. **No colour, number, size or pattern unless one knows the thing by it:** golden teeth, a red cross, a padlock as big as a head.
5. **No sentence about the light, the hour, the weather or the season** (pts 1736, 2498, 2718). A place with a light of its own names it beside the row in a few words: "the fire in the stove".
6. **Nothing that the shared lines say already:** the empty floor, the side view, that a barrier lies slantwise, the background, how a people looks. The row says "a dragonkin woman"; code puts in the agreed words for her.
7. **Nothing that draws writing or people by itself:** no clock, playing cards, portrait, mirror or sign.
8. **Only what can be seen,** no reasons and no story.
9. **A curio's "after" says only what has changed.** Its "before" shows why something must be done (point 2785).

| | Overspecified (*Claude's* first try, 2026-12-26) | Right |
|---|---|---|
| A room | The inside of a big ship's belly, its curved ribs standing up at the back and meeting overhead as roof beams. A long bar of ship's planks runs along the back wall, with barrels, bottles and tin mugs behind it. Round tables with overturned stools, playing cards and spilled mugs stand before the bar. Lamps swing from the beams, and a torn black flag hangs on the wall. | A rowdy tavern in the belly of an old ship, its curved ribs for roof beams. A long bar of ship's planks, rum barrels, round tables and overturned stools. |
| A curio | Two curved white whale jaw bones, twice as high as a person, stand in the ground like the posts of a gate, slantwise across the way. A gate of thick, tarred planks fills the whole space between them. A rusty chain goes across it, with an iron padlock as big as a head in the middle. | A gate of thick tarred planks between two standing whale jaw bones, held shut by a chain and a padlock as big as a head. |

*Claude's numbers:* a room 15 to 45 words, a curio's "before" 8 to 35, its "after" 4 to 25. **Code checks this before anybody reads the table:** E-0676 `art_check.py` (length, places, light, writing, children, the shared lines said twice); it finds 49 faults in the first try and none in the second. Copy it for a new kind of table.

## Art prompts

Order: what the picture is and its size; the concept, in the writer's own words; "make it richly detailed, the things named are only a few of them"; people, if any; the shared style lines word for word; technical lines last. An accepted room prompt whole: E-0648 `raw/concepts/prompts2/minstrels-taproom.txt` (its own part about 65 words, the whole about 285).

- An AI writes the words about the thing; code only adds the shared lines (pt 2467).
- Say it once. Name the material, never design it (pt 2401). Never say where things go, unless that is the idea itself (pt 2471).
- Say what a creature is made of, or it comes out as a person in a costume (pt 2309).
- No example picture attached for a place, except a plain grey one for people's size (pt 1877).

## The order of work

| Step | What is made | What the designer sees |
|---|---|---|
| 1 | what the tables are, with a few worked rows | the plan |
| 2 | a few concepts from every group, never one group in full | the sentences only |
| 3 | all concepts, read for sense and repeats inside each group, then across all | the table |
| 4 | details and art concepts for a few rows | those rows |
| 5 | the pilot: ONE picture; if it is good, three or four very different ones | the pictures |
| 6 | the art concepts of ALL other rows, read by a fresh reader against their concepts and side by side for sameness | the art concept table |
| 7 | the prompts, made by code from the FULL table; then drawn ("Before anything is drawn") | a random handful |

**Checks:** code counts and finds missing or doubled things; a fresh reader who knows nothing of the project checks sense; another looks for rows that would give the same picture; Haiku looks at pictures. A fault is fixed at the step where it began, never by one more rule in the prompt.

## Quest locations, rooms and curios

**The 360 locations are locked (pt 2703): E-0676 `locations.json`; the event rewriter's list is `events-todo.json`.** Whoever writes or checks a place is given its enemy's description from [enemy-types.md](enemy-types.md) (pt 2689). The slots are enemy and land; the writer adds only a **name** and a **concept**. The designer accepted these as the right kind (point 2665): **The hunting woods** (Beasts, wilderness): "A bright birch forest with fallen trunks, ferns and wide animal trails." **The snowed-in inn** (Zombies, mountains): "A big wooden mountain inn, buried in snow up to its windows, with its front door broken in." Their rooms follow as combat places (pt 2668; the quest rooms' line in [the chain](#the-chain)), **and their curios are designed with them, in one go by one writer, since the two are interlocked** (pts 206, 2672): a curio's row is its concept, and for each of its skills **what the merc does and the sprite pose that shows it** (pt 2677: "design it so it makes sense"; never a merc talking to a box; the Work picture may differ from the curio, "as long as player believes in their head", pt 2684), with what it holds and its two rooms beside it, and each room shows the curios that can stand in it (v5's rules for both: E-0398 `curios/BRIEF.md`). A curio's size is no column: Haiku scales the drawn curio against a merc. **A captive's "after" is a secured prisoner (point 2741):** hands bound and one more thing, varied from curio to curio: blindfold and cloth gag, a cage, a collar and chain. **The form of a finished location, and the steps to make one (accepted, point 2744):** E-0676 `final/the-spider-caves.yaml` and README Round 12. State: [E-0676](../../experiments/E-0676-quest-locations-and-curios-for-v6-the-tables-the-art-styles-/README.md).
