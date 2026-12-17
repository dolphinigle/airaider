# Events: how they are made (the SOP)

The step-by-step way the event list, its picture concepts, its texts and its pictures are made, and how to add a new event or a whole new family later. The rules each step follows are in [event-design.md](event-design.md); this page is the procedure. The designer asked for it (2026-12-13): "pls add the SOP / procedure / link to this artifact as well as guide on if later i have an idea for a new family / event idea you know how to generate everything, including how to conceptualize / generalize etc".

- **The events artifact** (every tab of the design): https://claude.ai/artifact/EDLhaFJEoCsA2x2Ky4Rm9a
- **The work folder:** `experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations/` (on GitHub: https://github.com/dolphinigle/airaider/tree/main/experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations)
- **The rulings, in order:** D-1103 points 1481-1506 (the decision log's running list); D-1261, D-1262.

## The pipeline at a glance

| Step | What it makes | Tool (in the work folder) | Who | Status |
|---|---|---|---|---|
| 1. Concepts | one record an event: family, star, side, triggers, cast, effects, the moment, picture tone, rungs and mirror | `BRIEF.md` + a part's lines in `PARTS.md`, an Opus writer a part; `check.py` | writer agents, Claude checks | done: 2,159 (tab 10) |
| 2. Picture concepts | four takes an event: genders, beat, framing, light, place, each figure's people, body, archetype, expression, pose | `deal.py` (deals), `BRIEF-TAKES.md` (writers), `check_takes.py` | a script deals, writer agents write | sample done (tab 12) |
| 3. Derive | an event's AI description; four offline titles and lines, one a picture; the four picture prompts | `pics/prompts.py` is the picture-prompt start; the texts' brief is still to write | Claude + writer agents | to build |
| 4. Pictures | four pictures an event, 1536x1024 | `pics/draw.sh` (one picture through Codex on the ChatGPT plan); E-0450's launcher for a long run | script | sample (tab 12) |
| 5. Show | the artifact's tabs | `build10.py` (the concepts), `build12.py` (the picture concepts), E-0517 `build11.py` (pictures) | Claude | as needed |
| 6. Engine | the event data the game reads, the director's roll, the banner | not built (D-1261) | Claude | to build |

Every step ends with its checker passing and the designer reading a sample.

## Step 1: the concept (what one event is)

A concept is the facts of an event and its moment in plain words. Nothing else is written for the list (point 1502); pictures and texts come from it.

| Field | What it holds | The rule |
|---|---|---|
| `id` | family code and a number (`PR-085`) | unique |
| `family` | one of the 11 families (below) | |
| `star` | 1-5, from the value of its effects | 3 / 6 / 12 / 25 / 50% of the company's week (event-design "The values") |
| `side` | good or bad | about 60% of the value good |
| `guaranteed` | null, or its cause ("the week after the Warehouse opens") | very few: key milestones only (point 1503) |
| `triggers` | at most three conditions, each read from game data | event-design "Every trigger"; never two units in one place (point 1483); the fort's biome, one or a pair (point 1489); a quest's difficulty and outcome only |
| `cast` | none, everyone, a group, {A}, or {A} and {B} | |
| `effects` | one or more rows of the reward list, summed to the star | event-design "Every reward and penalty"; a reward through its own story, never a supply drop (point 1485); no answer line (point 1503) |
| `moment` | 1-3 plain sentences: what happens, why, how it leads to the effects | the plain voice (samples.md: "who says that?") |
| `picture` | slice, middle or hot | about a third each (point 1494); a thrall may be hot, never sexual (point 1683); the three tones below |
| `variant_of`, `variant` | the parent's id; trigger, rung or mirror | a variation is a full concept, its moment rewritten for its case |

**The three picture tones** (Claude's lines, after the designer's "whats the difference between slice and middle? i cant tell?"; until then slice and middle shared one prompt line):

| Tone | The people | Clothes and skin | The feel |
|---|---|---|---|
| Slice of life | ordinary, everyday faces and builds, not glamorised | plain work clothes, aprons, cloaks; nothing revealing | cosy, homely or funny |
| Middle | hot people in an ordinary moment (the designer: "middle should be subtle but still hot, e.g., short sleeves, miniskirts, things linke that"; "middle is basically, hot people but ordinary slice of life situations") | flattering everyday outfits: short sleeves, miniskirts, shorts, fitted tops, open collars; no bare chests, no deep cleavage | an everyday slice of life scene |
| Hot | hot people in a hot moment, like a popular gacha game's cast | bare chests and arms on men; cleavage, bare shoulders, thigh slits on women; no nudity | a sexy situation: a bathhouse, a sweaty brawl, a river swim |

**The 11 families** (a family is a kind of moment; it spans the stars its effects reach):

| Family | Code | What it is | Stars |
|---|---|---|---|
| The company: mood and work | CO | everyone, a people, a crew feels the week | Morale at 1★; a group's work at 2-5★ |
| One unit | UN | one merc or thrall by what it is | 1★ small work and Morale; 2-3★ XP; 5★ a skill raised |
| Pairs and relationships | PR | two mercs by their relation, kin or traits | 1★ a relation step; 2-4★ a pair's XP or work |
| Mercs and thralls | MT | a merc and a thrall, or thralls together | 1★ Terror and Morale; 2-4★ Obedience, conversion |
| Gifts by story | GI | a gift that explains itself | 1★ a few goods; 4-5★ gold, big goods, a lootbox |
| Buildings, seasons and biomes | BU | a building's week from its crew, the season, the fort's biome | 1-4★ |
| Needs | NE | a need eased or drained | 1★ one good's use; 3★ a need free a week; 5★ four weeks |
| Items and potions | IT | an item or potion by its own story | 2-5★ |
| Factions | FA | favour and the factions' relations | 1-5★ (favour's price still owed) |
| Quests | QU | the week's quest pays more or less by its outcome | 1-5★ |
| Unknowns and recruits | UK | an Unknown or a recruit by its own story | every star, common to rare |

**How the list was written:** six Opus writers, three at a time, each given `BRIEF.md` and its part's lines from `PARTS.md` (its families, their targets by star, its starting stock from the rough list E-0515). Each appends JSON lines to `list/p<part>.jsonl` in batches of about 25. Then `python3 check.py` (0 problems needed) and `python3 build10.py BASE.html OUT.html` for tab 10.

## Step 2: the picture concepts (four takes an event)

Each event has four pictures; the cast's genders pick which one shows (point 1500). The four are different pictures, not one scene with the genders swapped, and they must be varied (point 1505: "not all smiling").

1. **Deal** (`python3 deal.py`; seeded by the event id, so a rerun deals the same):
   - the four takes' genders from the cast: a pair gets men only, women only, A a man with B a woman, A a woman with B a man; one unit gets A a man or a woman, with the others of either gender; everyone or a group gets men only, women only and two mixed;
   - each take a **beat** (the start, the peak, the after, a quiet aside; shuffled), a **framing** and a **light** (four different of each);
   - each figure a **people** (the nine; orc women at half weight, point 1494) and an **actor** (point 1508): a whole row of the Unit Art Roster for that people and gender, a merc row (E-0354's 810, built to the game's quotas and art rules) whose clothing family fits the tone (slice: plain, uniform, military, armoured, body-hugging; middle: body-hugging, skintight, military; hot: revealing, skimpy, skintight), or a thrall row (E-0359) for a thrall or captive; the row brings the look, body, fur, archetype, personality, clothing and colours, so the variety is the table's. **This is round 2 of the samples on tab 12, the designer's pick (point 1511)**: "the 2nd round take overall feels like the best", "the one WITH dealt actors".
   - It writes `chunks/cNN.jsonl`, 18 chunks of 120 events.
2. **Write** (an Opus writer a chunk, four at a time, given `BRIEF-TAKES.md`): keeps every dealt value unless the concept fixes it ("the orc", "a Shy thrall"; a bathhouse changes the clothes), and gives each figure what it wears here, an expression and a pose in character for its actor and the moment, each take a different place in the scene, and the take's picture: the whole prompt scene, 50-90 words of natural prose (step 4's prompt). Busy only when the moment is (the designer: "it doesnt have to be busy all the time"). Smiles about 10-20% of figures, at most two smiling leads in an event's four takes. Output `takes/cNN.jsonl`.
3. **Check:** `python3 check_takes.py` (0 problems; the smile share; what changed from the deal).
4. **Show:** `python3 build12.py BASE.html OUT.html takes/<file>.jsonl`.

## Picture principles (what the sample rounds taught; points 1505-1512)

The designer judged five rounds of sample pictures (tab 12; E-0517's ten were the first bar). What makes a good event picture:

1. **A short, natural scene is the prompt** (point 1509: "i think you overspecify the gears etc"). 50-90 words of prose, never a list of every figure's fields; the dealt fields only plan the variety and check it.
2. **The cast gets a dealt actor; everyone else is loose** (points 1508, 1512: "for the ones with two casts, the detailed one looks best. but dont make the instructions TOO detailed"). {A} and {B} are drawn from the Unit Art Roster, named in the scene by two or three key details; onlookers are a people and a gender in a few words.
3. **Faces and body language, not hand-work** (point 1512: "the onion cutting part is bad, but them talking in close up is good"). Two people talking, arguing, comforting, close up; a reaction; a gesture. A fiddly task with the hands is never the focus.
4. **Few people, clean frame** (point 1512). At most three people in the main action, all fully in the frame; nothing piled in the foreground; a crowd only when the moment is one.
5. **Rich means the place and the finish, not the headcount** (point 1512: "rich scene != lots of people", "its like high quality i guess?", "you can have high qulaity image with just 2 ppl"). Texture, depth, light, weather, atmosphere; a polished, high-quality illustration.
6. **Busy only when the moment is** (point 1511: "it doesnt have to be busy all the time"). A quiet moment is a quiet picture.
7. **Varied, not samey** (point 1505: "not all smiling"). Expressions from each figure's personality and the moment, smiles about 10-20%; four different moments and places an event; the peoples varied, orc women seldom (point 1494).
8. **The tone line** (point 1507): slice = ordinary people, everyday moment; middle = hot people, ordinary moment, a little skin; hot = hot people, hot moment, varied looks (not all shirtless).
9. **The beastfolk** (point 1509): wolfkin and cat-folk men are furry anthros, dragonkin men scaled dragon anthros; their women human with ears and a tail, or horns.
11. **Vary the locations** (the designer in play, 2026-12-15, on the full run's pictures: "seems like there is lack of variety in locations. no need to redraw just note for future redraw, if any"). For the next redraw or new events: deal each take a place from the event's whole setting (the building's rooms, its yard, the walls, the road, the river, the town, the fields, a camp, by season and biome) so an event's four takes and a family's events do not keep to the same few rooms; `BRIEF-TAKES.md` carries the same note. Also flagged for a redraw: the "Empty Store Rooms" news (UN-427 The Thieving Quartermaster) two-men take drew a figure with three arms.
10. **Don't over-constrain** (rounds 1, 3, 4): dealt framings, flat light, forced quiet asides, forced busy scenes and dealt actors for everyone each made the pictures worse. Add a rule only when a picture shows the need.

## Step 3: derive (to build)

From each concept and its takes, the derive pass writes:
- **the AI description** (point 1500): one plain line for the game AI ("winter fun, everyone gains Morale");
- **four offline titles and lines**, one for each take's picture, each a different telling (point 1500; the AI-off text, and the AI's dealt examples, samples.md);
- **four picture prompts**: `pics/prompts.py` shows the form: E-0514's frame, the take's picture and figures (people, body, expression, pose), the people line (hot or not), the style line without "cheerful" (point 1505: it pushed every face to a smile).

## Step 4: the pictures

**Never attach a style picture (D-1103 point 1650).** The first set attached the tier 2 Common Room to every request; it flattened the art and cost about $0.01 of each $0.016 picture. The style is in words only. **The full set is drawn only at step 6 of point 1652; before it, only the pilot's pictures.**

- **Where: the OpenAI Batch API or the Codex subscription, either one; never direct API calls for a set** (the designer, 2026-12-16: "for future event works: image should be on batch api OR codex sub").
  - **Batch API:** `gpt-image` at medium, half price: 342 pictures for $2.86, all back within 24 hours (E-0539 `batch.py submit`, then `poll`). Copy it for a new set without its attached picture.
  - **Codex CLI** on the ChatGPT plan: free, about 55 s a picture, three at a time, a hidden cap that resets after some hours (E-0517: as good as the API at medium by a blind read; E-0439). `pics/draw.sh ID` draws one; for thousands, E-0450's `launch-production.sh` and `launch-limit-monitor.sh` (they wait out the cap and resume).
  - Push the events first; the game shows its placeholder panel until the pictures are in.
- **No vision check on the full set** (the designer: "no need for a separate vision check on those images"); a sample's read goes to Haiku only.
- **Size:** 1536x1024; the prompt says "wide landscape (3:2)" (Codex has no size setting).
- **The prompt** (point 1509): the frame line, the take's scene (50-90 words of natural prose, written by the takes' writer from the deal; never a list of every figure's fields: "i think you overspecify the gears etc"), the beastfolk rule (wolfkin and cat-folk men furry anthros, dragonkin men scaled dragon anthros, their women human with ears or horns), the people line by tone, the style line.

## Fixed events (always come): several tellings

The designer (D-1103 point 1621): "the fixed events like this to have several possible events so differnet playthrough feels different? (just flavor)". An event that always comes (a building's opening, a season, a tier) is written several ways, each its own title, line and picture; what it does never changes. Once a game: four, picked by the seed. One that comes back: more, and none again until all were shown. E-0542 `events.txt` is the form.

## What the AI is given (D-1103 point 1636)

The week report's call writes the card from the event's `ai` line (the fact: it must say what happened and what came of it to someone who knows nothing else), then one dealt news line as a sample telling. A role only a free merc can play (walks to town alone, carries the company's purse, is paid, signs on, commands) is marked `free` ("A", "B" or "AB"), and a thrall is never cast in it. Both live in `v5/src/engine/data/events-list.json`; E-0516's `build_engine.py` does not know them, so a rebuild must carry over `free` and the 49 lines of E-0549's `free-and-unclear.json`.

## The new events (D-1103 points 1640-1652; E-0553)

The designer's six steps (point 1652), in order; none starts before the one above is done, and steps 3 and 5 wait for the designer's OK:

1. The pictures already drawn stay as placeholders.
2. Draft the additional events, doubling the list (about 1,893 new), so a playthrough rarely shows one twice.
3. A pilot of about 20 with pictures and stories, as an artifact; iterate until the designer's OK. **Done (point 1675).**
4. The concepts: four (picture concept, text) pairs an event (all men, all women, two mixed), each with its own place, tone and kind of moment, as if they were four different events.
5. The variety checks (places spread evenly and so on), then a table with samples for the designer to check.
6. Only then the pictures, on the Codex subscription only (point 1653: never the Batch or direct API).


- **Tone (point 1651):** every tone, spread evenly and dealt, never left to the writer: funny, warm, proud, cool, tense, eerie, menacing, fierce, strange, tender, rowdy, hopeful. No tone leads. **Dark is the look (poses, shadows, danger), never a sad story** (point 1663): no mourning, deaths in at most 1 of 50.
- **Thrall events stay in the thralls' world (point 1666):** collars, chains, guards, hunger, danger; about one in five is happy, and then a small relief inside that world, never cosy. Restraints come before blood and may be heavy where the story needs it (point 1679): muzzles, gags, hoods, yokes, weighted collars, chain harnesses, stocks, cages; lash marks, welts, brands and rope burns may show. Never sexual, but sexy or hot is fine (point 1683).
- **Faces and sense (point 1663):** each face fits what is happening to that person in the picture; the picture and the title alone tell the story.
- **Races (point 1655):** the nine races even among the people shown, men and women each, orc women at half; dealt by `deal.py`, counted by `check.py`.
- **One of each (point 1656):** 280 more, one telling each: every race and gender as a merc and a captive, every relic subtype, at 2-5★; a star's 70 share 10% of its good weeks. `deal_gifts.py`, `BRIEF-GIFTS.md`.
- **Factions' first times (point 1657):** 90 queued events, 225 stories: `deal_factions.py`, `BRIEF-FACTIONS.md`, `events/firsts.ts`. Built with a plain fact line; stories to `data/faction-events.json`.
- **One writing phase (point 1660):** no more event text until the principles are settled (the pilot's OK: given, point 1675); now all of it together.
- **Scenes show the act (point 1658):** scene-art.md rule 6.
- **Conditions:** a good chunk are generic, with no trigger at all (point 1642; people it names are any merc or thrall); most of the rest have one easy condition (any merc, a season, a common building), so more of them fit any company in a week.
- **Sources (point 1643):** 3-10 events a job (somebody works it); 2-3 a kind of quest place, for one or two of the squad that went there (its trigger is to build). The condition is specific, and normal play surely meets it.
- **Size:** the whole list about 2,000 / 1,000 / 500 / 300 / 200 at 1-5★.
- **Pictures (points 1645, 1654):** the style line in [scene-art.md](scene-art.md), shared with all scene art. From E-0551's version C: no room picture attached, its rendering words, the light and colours as the scene asks; not the slice / middle / hot tone lines or "vivid saturated colors"; the Codex subscription.
- **Variety checker, before any picture (point 1645):** the whole set is checked for sameness as the units were (E-0354 `variety-brief.md`, `table-check.mjs`): a cap on how often one place, expression, light, framing, pose, beat or story shape may come, counted over the set and over a family, then a reader for what the counts miss. Places come from a written list of at least 100, more is better (point 1648), each used a capped number of times. Sources the designer named: the 360 quest locations (4,364 named rooms, `engine/data/locations.json`) and the 50 buildings (four named stages each, `engine/data/names.ts`: "Tiled Baths", "Marble Thermae"). Inside the fort is fine as long as the places differ wildly (point 1647): name each room and its own materials (tile, brick, plaster, copper, cloth, stone), never wood by default; vary the number of people too (the first set: 90% exactly two).

## Adding one new event idea later

1. **Say the moment** in one line: what the player would see, and why it is fun or fitting in this world ("ideas first", event-design "How many events").
2. **Pick its family** (the table above). If none fits, see "Adding a new family" below.
3. **Fill the concept fields** (step 1's table):
   - triggers from the trigger list, at most three, never two units in one place;
   - its effects from the reward list, summed to a star by event-design's values at a Lv 9 company (C = 85.5 WP a week); a gift grows with the company, a flat effect is starred by its average over the four tiers;
   - **a reward or trigger that is not on the lists is proposed to the designer first, with its value formula** (the designer's rule, event-design "The list is open").
4. **Generalize it** (ask each, keep only the ones that make a real new moment):
   - another trigger: the same idea for another trait, background, people, biome pair, season or building (a **trigger variation**);
   - another size: the same story smaller or bigger at another star (a **rung**);
   - the other side: its bad twin (a **mirror**), only where the story has one.
   Each variation is its own concept with its moment rewritten.
5. **Give it an id**: the family code and the next free number in its part file; append the line to that part's `list/p*.jsonl`.
6. **Deal and write its takes:** rerun `deal.py` (deals are seeded by id, so old events keep theirs); write its four takes by `BRIEF-TAKES.md` (for one event Claude writes them directly); `check_takes.py`.
7. **Derive, draw, show:** steps 3-5 for that event.
8. **Check and commit:** `check.py`, `check_takes.py`, then commit with a D-1103 point if the designer ruled on it.

## Adding a new family later (conceptualize, then generalize)

1. **Name the kind of moment, not the reward.** A family is "what kind of thing happens" (two rivals, a building's week, a stranger at the gate). Write one sentence for what it is and three or four example moments you would like to see.
2. **Set its scope:**
   - **cast:** none, everyone, a group, one unit, a pair (a pair reads what the two are, never where they are);
   - **triggers it uses:** which rows of the trigger list (traits, peoples, biomes, seasons, buildings, relations, factions, quest outcome);
   - **effects it reaches:** which reward rows; their values give the **stars it spans** (a Morale-only family stays at 1★; a family that can give a need free a week reaches 3★);
   - **its sides:** what its good and bad weeks look like, about 60% of the value good;
   - **its picture tone:** which moments suit slice of life, middle or hot.
3. **Find its axes of variation:** what can change while the idea stays (the trait, the people, the biome pair, the season, the building, the size). These make the trigger variations and the rungs.
4. **Size it:** the more specific its triggers, the fewer companies see it (E-0515's eligibility: a company sees 57-87% of the list), so a narrow family needs more events. Set a target a star (the whole list is about 1,000 / 470 / 260 / 220 / 180 at 1-5★) and about 40-45% variations.
5. **Write its part:** add a code, a line in `PARTS.md` (its families, targets by star, starting ideas) and the family to `FAMS` in `check.py` and `build10.py`; run a writer with `BRIEF.md` plus those lines; `check.py`.
6. **Then the pipeline:** deal, takes, derive, pictures, show (steps 2-5).
7. **Record:** a D-1103 point for the designer's ruling, the family in event-design.md and in this page's family table.

## Commands

```
cd ~/airaider/4/experiments/E-0516-event-concepts-the-full-list-2-000-by-family-with-variations
python3 check.py                      # the concepts: counts and problems
python3 deal.py                       # deal the takes (chunks/)
python3 check_takes.py [takes/x.jsonl] # the takes: variety and problems
python3 build10.py BASE.html OUT.html # tab 10: the concepts
python3 build12.py BASE.html OUT.html takes/x.jsonl  # tab 12: picture concepts
python3 pics/prompts.py && pics/draw.sh ID           # one picture through Codex
```
BASE.html is the artifact's live page (read it with the artifacts tools, or keep the last build in the scratchpad); publish the result with the artifacts tools.
