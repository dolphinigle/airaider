---
id: E-0676
title: "Quest locations and curios for v6: the tables, the art styles and three sample places"
date: 2026-12-26
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which tables, which art styles and how many rooms and curios do v6's quest locations need, and does one row turn into a good picture?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim: "your next task is to design locations and curios. pls check the concept arts, then create a document first with what is the proposed tables, artstyles, etc, with 2-3 samples" / "put the concept arts there too".

**WHERE IT STANDS (point 2665): START HERE.** The core guide is accepted: [docs/design/tables.md](../../docs/design/tables.md) (page https://claude.ai/artifact/JjHxqKhZD5JQzFfUzC9Epa, source `guide/index.html`). Rounds 1 and 2 below (`places.py`, `table.py`; page https://claude.ai/artifact/HKJerZxoKLMWabwHxcFNET) are refused as overspecified and without a concept: read them only for ideas and the drawn samples.

**Round 13 (point 2747), ALL 360 TABLES WRITTEN, waiting for the designer's look; then one or two places drawn: RESUME HERE.** The captives are accepted. Tables only (no `code`, `picture`, `words`, `light`: those are written when a place is drawn). 4,320 rooms, 4,680 curios.
- **How they were made:** `BRIEF.md` (the writers' brief), `classics-rooms.txt` + `classics-curios.txt`, dealt in `dealt/<enemy>.json`; one Opus writer an enemy. Then three readings: `REVIEW.md`, a fresh reader for two enemies at a time (about 760 rows mended, most of them curios that drowned in a room full of the same thing); `ALIKE.md`, one reader for each kind of row across all 360 places (862 rows changed: twins, crowded ideas; captives taken by a roar at most six of ten; nobody sits on an animal); a last reader for those 862 (72 mended). Last, a reader checked every claimed classic and went through the known games for what the lists lacked (owlbear, hydra, cyclops, lich, centaur ... added).
- **Tools:** `final.py` (all must say `WRONG []`), `show.py enemy X | land X | key recruit | rooms Caves`, `across.py` (counts, classics nobody has), `across.py names`, `across.py pairs N`, `raw/play/tools/changed.py COMMIT` (every row that is new since a commit).
- **The page:** `build4.py` writes `raw/round3/index.html` and `tables.json` (`tables_page.py`, `tables.js`: pick an enemy and a place, or search; a link ending in `#the-witch-woods` opens that place). Check: `raw/play/tools/chk11.cjs ../round3` through the heavy lock.
- **Known and left:** about 50 barriers are "a wall or heap of X across the way", each of its own place's things; about 380 names have five words; gates between two statues (14) and doors shaped like a mouth (8) are the most crowded rooms.
- **The pilot, in work (point 2782):** ten random rooms, each with one random curio that can stand in it: `pick10.py` (the draw), `p10.py` (picture words into the tables, prompts `p10-*`, Haiku's look), `stills.py` with the ids `p10-*`. The witch woods (`witch`) and The wizard's tower (`tower`) have their picture words and prompts too, not drawn but for `witch-r11`. **Drawn and on the page (version 1798288487-1415), waiting for the designer's look:** 17 pictures on the Codex subscription; three drawn twice (the goblin brewery and its beer mushroom looked like wood until the words said cap, white stem and skirt; the winged woman looked too young until her age and build were said). Sizes in `final/heights.json` set by hand after Haiku's look. Not done: `points.py` (where effects start and skills land), since these are stills.
- **When drawing:** the red-moon ballroom's moon must be painted; in the town turned to stone and the statue garden the prompt's "no people and no animals" needs "except the stone ones"; the swan lake's moonlight must be painted; the upside-down rooms need "what hangs overhead" and "what the squad stands on" said plainly; the sunken city and the sea floor are `indoors` so that no sky is painted: say that they are under water.
- **Show with the tables:** the new poses of westerner-man/intimidation-2 (point 2733), which the designer has not seen.
- Page: slug 84207c3a-1d56-4dc3-828e-1b8d3cf58ec0, version 1798287437-df60 (the hooded merc is on it too). The browser checks: `raw/play/tools/*.cjs`. If the scratch checkout is gone: `git worktree prune`, then a new detached sparse one with `docs`, `tools`, `v5/src/unitart` and this folder, and the link `raw` to airaider-data. Save: `raw/play/tools/save.sh "message"`.

**Round 12 (point 2739), TWO WHOLE LOCATIONS, accepted (point 2744): HOW EVERY LOCATION IS MADE FROM NOW ON.** The rows live in `final/<location>.yaml`, one file a location, no longer in `concepts.py`.
1. Read the location's enemy ([enemy-types.md](../../docs/design/enemy-types.md)), its nine sister locations and its event stories (E-0553 `quest_at`). One writer writes the file: rooms and curios together, with the picture words (`words`, `light`).
2. `final.py` checks it (12 rooms, 2 for the boss, all 13 prizes and dangers, poses, two rooms a curio, two curios a room, **any quest always gets six different rooms**), writes the `.json` and the prompts.
3. A fresh Opus reader judges sense, each skill, look-alikes, names (24 faults here: two spirit-callers, two earth mounds, a mask in a room full of masks, a bath among the feast tables); Haiku says what it sees from the names alone. Mend, then draw.
4. `draw.sh` (five at once, about a minute each), `check_pics.py` (Haiku beside the row), `corners.py` (nothing stands in front of the squad: the prompt now says that both bottom corners are bare), `face.py` (its sides are painted, for Haiku mixes up left and right).
5. `stills.py size` for things and `stills.py people` for persons (by the size of the head), then set by eye of the words ("waist-high") in `final/heights.json`; `points.py all`; `stills.py` puts each curio in a room with a v6 merc of the right skill; `look_stills.py`; `build4.py` (`page_final.py`).

Learned: a bridge that the squad stands on is never seen as a bridge (now a gorge seen from a ledge; the mill bridge has its mill); "flat stone" in a wild place is painted as paving; Haiku's complaints about the hour are the stand-in blue sky, which the game paints itself.

**Round 11 (point 2726), THE SECOND PILOT, curios that are talked to, accepted (point 2739).** The curio animation of round 10 is accepted. `concepts.py` `PILOT2`: The festival village, 3 rooms, 3 curios; prompts in `pilot.py` (`prompts/fest-*`), `demo2.js` + `demo2_data.py` play four talks. The mercs come from the v6 sheets with their points (`/mnt/work/airaider/airaider-splash/pages/fx/`, E-0658), so use those from now on, not E-0608's. Drawn again once each: the street (came out Japanese), the stag (another face in each state), the two people (stood on plinths).

**Round 10 (point 2708), THE PILOT OF ROOMS AND CURIOS, waiting on the designer.** `concepts.py` `PILOT`: The spider caves, 3 rooms, 3 curios, first on the page. New: a curio's row says how it looks once it is done, one picture that every one of its skills must lead to, at the same size and place. **Drawn (point 2716):** `pilot.py` writes the prompts (`prompts/caves-*`), `draw.sh` draws, `stage.py cut` and `pilot_stage.py` put each curio in its room with a squad, `build4.py` puts all on the page. A wide curio gets a wide sheet of its own (`-w`). The test sprites (E-0608) are in the archive set `concept-art-2026-12`. A curio that a trade is used on is shown with a merc of that trade (the seamstress for Tailoring). **Light (points 2717, 2718):** the shared lighting line stays, with the light of the place after it; all three rooms are drawn so (the bright ones: `raw/pics/first/`). **In motion (point 2719):** `points.py` (Haiku's hit points, `raw/cuts/*.points.json`), `demo_data.py` (sprites, sounds) and `demo.js` play four checks with particles and v5's sounds on the page. **Next, said by the designer:** another location with curios about talking, "probalby like village". On their yes: the other 9 rooms and about 10 curios of this location, then a few locations of different kinds, then all.

**Round 9 (points 2697, 2701), THE LOCATIONS AGAINST THE DESCRIPTIONS, LOCKED (point 2703).** The Fae took Unknown's place; 62 of the 360 changed: 37 after two readers judged every row with the enemy descriptions beside it, then more after the checks for classics and look-alikes (point 2702) (`locations-2687.txt` = the list before; the page's "What changed" compares them). The Fae still need their 96 rows in the enemy table (E-0654) and the Greenskins their raid events.

**Round 8 (point 2689), THE 36 ENEMY DESCRIPTIONS, LOCKED (point 2703).** Their home is now `docs/design/enemy-types.md`, `build5.py` writes the page (https://claude.ai/artifact/MWeG7eCc9FXg7ySmLqN2BP, `raw/enemies/`). Written from the 96 concept lines of each type in E-0654 `table/` and checked against all of them by two readers. Not in the table, so Claude's: Unknown, rich and vain enchanters, demons conquering, plants wanting the land back, vampires in coffins. Once accepted: redo the Ensorcelled thralls' ten locations, check the other 350, and give every later writer and reader the description, never the name alone.

**Round 7 (point 2684), ALL 360 LOCATIONS, ACCEPTED (point 2687).** `locations.txt` is the source (enemy, land, mark K kept / R renamed / N new, name, concept); `locations.py` checks it and writes `locations.json`; `classics.txt` lists the classic RPG places and `build4.py` refuses one that is not in the table; `events_todo.py` writes **`events-todo.json`, the event rewriter's list** (every location's event id, what happened to the place, a verdict on each of its four stories, the words to swap, which story has a picture; the readers' verdicts are in `events-read.json`, location to event in `events-of.json`). Change a row: edit `locations.txt`, run `locations.py`, `events_todo.py`, `build4.py`; if an old place changes its look, read its stories again. How it was reviewed: a reader wrote about 250 classic places from memory before opening the table (the missing: dwarf city, dark elf city, a tomb of traps, rat cellars, city of gold, a city under siege, genie's palace, beanstalk and more, now in); two rounds for look-alikes and sense; the names alone, read by Haiku; every old story against its place; a last fresh read found only six small things. Next: rooms and curios together, one writer a location, a few locations shown first.

**Round 6 (point 2677), with the designer on the same page:** the rooms' table is fine; every curio skill now says what the merc does and the pose (`concepts.py` `POSES`, `ONLY` refuse a merc talking to a thing; Work is fine for every skill, rogues pick locks, point 2684). A fresh reader checked every way for sense: nine faults mended. **When the curios are drawn:** Haiku sees each beside a merc sprite and gives its height in mercs, by the person in it if there is one; code scales it. Waiting: do the curios make sense; the locations; the first test room's size.

**Round 5 (point 2672):** rooms and curios are designed together, one writer a location, after the 360 location concepts; each room's row shows its curios. Never plan the rooms as a pass of their own.

**Round 4 (point 2668):** the rooms table without mood and things, on v5's frame; both sample locations complete with 12 rooms and 12 or 13 curios (`concepts.py` checks the 13 keys, the rooms and the columns). **Read v5's brief before writing rooms or curios:** `git show HEAD:experiments/E-0398-quest-locations-the-system-and-a-demo-of-how-the-images-are-/curios/BRIEF.md` (the folder is not in the sparse checkout), and points 200 to 242 of D-1103. Waiting: are the columns right, are the locations the right kind.

**Drawing the rooms, the price told to the designer (2026-12-26), nothing approved:** 360 x 12 = 4,320 pictures. Codex subscription: no charge, about 9 hours at the relics' speed, limits aside; it returned 1672 x 941 for the fort's rooms (E-0648). API, 2.6 High: $0.0433 at the event pictures' size, about $187 in all; about $0.055 at 2048 x 1152, about $240. By point 2671 the size is proposed to them before any drawing.

**Round 3 (point 2666):** `concepts.py` (the rows and their checks), `build3.py` -> `raw/round3/`, on the page https://claude.ai/artifact/HKJerZxoKLMWabwHxcFNET. 85 location concepts for all 36 enemies, two locations with their 8 rooms and 6 of their curios. A fresh reader's faults were mended before showing (look-alike pairs, a thing standing in both room and curio, too modern a town and hospital). On their yes: all 360 concepts, then rooms and curios together. When a room's things name what a curio is, one of the two goes.

**What round 3 answers, step 2 of the guide:** a few for every one of the 36 enemies, never one enemy in full; each a **name** and a **concept** (one plain sentence, what the place looks like, the space first). The slots are enemy and land (v5 `locations.json`). Settled: the 130 riddle places become new plain places; the 230 stay unless one is bad (`table.py` `CHANGES` has 26 candidates, *Claude's*); events and quest texts may be written again; curios all anew, in the sprites' style. Rooms and curios: v5's ruling stands, 12 rooms (point 222) and about 13 curios; Claude's 8 is withdrawn. Open: the rooms' art style.

**A correction:** round 2 said v5's curios are bad because all 4,571 names differ. For 845 of the 1,495 newest that is not the cause: `docs/design/location-concepts/occupied-sites.py` joined a prefix, a stock thing and a material by code; the checker only asked for difference, never for sense.

Before that: round 2, how the tables are done (point 2661, `table.py`), is with the designer; asked: are the 30 sample places the right kind, 240 curio ideas dressed for each place, 8 rooms and 12 curios. Round 1 was point 2654. The page: https://claude.ai/artifact/HKJerZxoKLMWabwHxcFNET (slug `84207c3a-1d56-4dc3-828e-1b8d3cf58ec0`). Everything below is Claude's draft until they accept it. Asked: 8 rooms and 12 curios a place? New names for the 130 newer places, new rooms and curios for all 360? The two styles?

**Ruled since (point 2658):** the riddle names go; all curios anew, in the sprites' style (settled); the quest texts may be written again. **Events tied to a location (E-0553 `table/final/four.jsonl`, trigger `quest_at`):** one a place, 360, four stories each; 1,164 of 1,440 stories name the place, 363 pictures drawn. At the 130 newer places: about 508 stories, 129 pictures. The 360 "last week's quest" news lines have no written text (name and room come from the data). The enemy (80), weather (22) and land (88) events do not care. *Claude's proposal:* the 230 good places keep name and idea, so their events stay, and the rooms' writer reads their stories so the rooms agree; the 130 become new plain places and their events are written again.

**Round 2 (point 2661):** `table.py` holds the sample rows (Dragon Throne, Zombies, Greenskins), the changes to the 230 and 24 of the 240 curio ideas, with its own checks. Why v5's curios are bad: all 4,571 have a different name, so the writer ran out of plain things. The name test: Haiku gets only the names and says what it expects to see; 54 names, all pictured about right, eight changed for sounding alike or being unclear. Do the same for all 360. Order after the word: 360 places, 240 ideas, rooms and curios, ten places drawn, the rest, then the quest texts and the 360 `quest_at` events of the places that changed.

## Setup

- `places.py`: the three samples in the proposed tables (the necropolis; the pass stockade; the red kilns, today "The red potters' row"). `check.py`: each of the 13 gives covered, skills, lengths.
- `prompts.py`: a row -> its prompt (`-rN` room N, `-cN` its two curios before and after, `-pN` a person curio as a man and a woman). `draw.sh ID`: one picture on the Codex subscription.
- `stage.py`: cuts a sheet, stands the curio and three Shaded Mini G sprites (E-0608) in the room. `look.py`: Haiku looks. `build.py` -> `raw/page/`; `check.cjs`: three widths.

## The proposal

- **Read before writing it:** the variety review in [location-coverage.md](../../docs/design/location-coverage.md), place-art.md (principle 8: a location is a walk; one landmark; the lair the peak), E-0398's brief, the quest concept art (pts 1918 to 1959), "all curios will be rewritten" (pt 2119).
- **Kept:** all 360 places (E-0673's 34,226 quest texts stand on them), who lives where, land, weather, the 13 gives, two states a curio.
- **Places:** plain name, one plain sentence, one landmark of its own seen from every outdoor room, two signs of the holder in a few rooms only.
- **Rooms, 8:** six with their own two curios (one prize, one danger or help), one for fights, one for the boss. The longest quest is three fights and three curios, six rooms, so it always fits. When a danger's room is the prize's, another danger is dealt.
- **Curios, 12:** big and known at a glance, the skill obvious from the picture, one to three skills each with what the merc does, one of the poses the sprites have. People as a man and a woman (FT-034); objects once.
- **Numbers:** 2,880 rooms and 4,320 curios (today 4,364 and 4,571); 2,520 sheets of four; 5,400 pictures, about 12 hours at the relics' 460 an hour.
- **Styles:** rooms Clean Cel B, sky transparent; curios Shaded Mini G, transparent. A merc is nearly half the picture high (Haiku measured 45 to 51% on three accepted concepts; v5 had 40%).

## Result

15 pictures wanted, 19 drawn (57 to 78 s each, no refusal), 1 redrawn for size and 4 for faults.
- Sheets: no pixel on any cut line in six of six; every before and after read as the same thing; every person an adult, dressed, the same person twice.
- Stages: 7 to 8 of 10 for beauty from Haiku; every curio named rightly; nothing floats.
- Faults and what fixed them: a grave robber "asleep" drew a gravestone with a cross ("nothing else around"); the horn cut by the top edge twice ("whole, with clear sky above it"); fake letters on a sign ("every sign and board is blank").
- Three rooms of one place (the horn, twice; the kiln, twice; the dome, twice) carry the same landmark by words alone, not one design: how alike they look is for the designer to judge.

## Next

The designer's word. Then: names and landmarks for all 360, shown; rooms and curios, one writer an enemy's ten places, a second reader; ten places drawn as a pilot; the rest.
