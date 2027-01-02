---
id: E-0684
title: Every line a merc or thrall says: the whole list for one archetype
date: 2026-12-26
status: done
type: research
question: At which moments does a merc or thrall speak, and how many lines does one archetype need?
verdict: 887 moments; all 1,182,516 lines written, read and in final/
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## All comments of point 4339 (1 and 2 January 2027, folder 4): DONE

The designer's settled counts, about 607,000 lines for 377 voices and genders, and after them, **off since 2 January (4423)**, one line for each of the 1,152 single bosses. `talk.py` writes and reads them: one voice = one conversation with its whole entry from archetypes.md in the cached part, Opus medium; Opus low reads every line once; what is refused is written again in the same conversation. It resumes, stops by itself at 90% of the week (the designer, 2 January) or over $0.0035 a line, and `touch raw/TAG/STOP` stops it.

| Group | What | Packs (`lines.py` PACK) | Run | Where it stands |
|---|---|---|---|---|
| 1 | clicks to 10, 22 quest moments to 10 | click, quest1, quest2 | `g1` | **in `final/` (1 January):** 68,991 lines, $165 |
| 2 | at a curio by skill: likely, risky, worked, failed, five each | check1 to check4 | `g2` | **in `final/` (2 January):** 158,340 lines, $343 |
| 3 | a fight starts, each of 36 enemies, to 10 | foes1 to foes3 | `g3` | **in `final/` (2 January):** 95,004 lines, $156 |
| 4 | quest mods 3, general shouts to 20, five a kind of land, buildings 2, 12 week moments to 10 | mods1, mods2, land, building, week10 | `g4` | **in `final/` (2 January):** 148,548 lines, $451; the general shouts (`g4s`): 6,409, $21 |
| 5 | one shout for each of the 360 locations | at1 to at4 | `g5`, `g5b` | **in `final/` (2 January):** 135,720 lines, $478 |
| 6 | one line for each single boss | not made | | **no** (the designer, 2 January 2027, D-1103 point 4423) |

- **To quiet the PC for a while:** `./quiet.sh stop`, later `./quiet.sh start`; no paid line is lost.
- **To go on with a group:** `systemd-run --user --unit=airaider-lines-gN --nice=19 --working-directory=$PWD bash -c "python3 -u talk.py gN PACKS --lanes 14 >> raw/gN.log 2>&1"`. Lines of a pilot count: copy its `raw/pNN/*.jsonl`, `read/` and `talk/` into `raw/gN` first.
- **When it is done:** `python3 left.py gN PACKS --packs PACKS`, the last gaps by hand, thirty lines by chance read beside their entries, `python3 final.py more gN PACKS`, every older line compared with the commit before, then the expressions (E-0754 `expr.py run`, `final`; only for moments without a clip of their own), commit, and tell the main session the keys.
- **Keys:** old moments keep theirs; new ones are `skill/<own-page...>`, `check/<skill>/<likely|risky|worked|failed>`, `leave/mod/<mod>`, `leave/odd/<skill or people>`, `leave/land/<land kind>`, `leave/at/<place>`, `building/<building>`. Their texts: `more.txt`, made by `more_moments.py` from `v6/content`. The general shout is renamed from "The leader's shout | The front one, as they march" to "The shout as they leave | Anybody of the squad" in `final/` here and in E-0754.

**The 22 quest moments:** I'm no fighter; It suits me; It worries me; It could get rough; Somebody will surely get hurt; A good quest; It failed; All the pay; Torv did most of the fighting; Torv took the blows for us; What a moment Torv had; Won; Nobody was hurt; Somebody is down; I got hurt; It was very close; I felled the boss; Torv did most of it; A perfect hit; We ran; I'm hurt; Torv is hurt. **The 12 of the week:** I went up a level; I got better at my skill; A week of work; A week without a job; A week in bed; Came home hurt; Healed; Something is running low; A new building; We made something new; A week of lessons; Too little food. Chosen by Claude: the ones that came up most in simulated quests and weeks.

### Group 1, 1 January 2027: 68,991 lines, no older line changed

- Ten a moment now at the 22 of a quest (three were there), and ten a click: the three by skill (remark: two) and seven (eight) written once for every skill.
- Opus medium wrote, Opus low read every line once and failed 3.0% of 77,319 (2.2% for a thought the voice had already, 0.1% for the voice); all were written again. Planted nonsense seen: 754 of 756; another voice's line 393 of 639. Ten lines are Claude's own.
- $165 by the CLI's prices, $0.0022 a line; about two hours at 4 to 14 lanes on a busy PC. Claude read 32 lines by chance beside their entries: two plain, the rest plainly theirs.
- The 196 conversations are deleted from `~/.claude/projects/-tmp` once a voice is done.

**What folder 1 does:**
1. The 22 moments keep their keys: run E-0684's converter (`v6/tools/content/lines.py`) again, and each has ten lines with ten expressions.
2. The clicks, four titles `skill/<own-page | ...>` in `lines` (not in `own`): they have no skill. `lines.py` puts them under the bare key of the moment that is there (`skill/own-page`, `skill/put-to-work`, `skill/sent-on-a-quest`, `skill/everyday-remark`), beside `skill/own-page/cooking`; no new row of `moments.json`, no expression (each has its clip). `PeopleWords.LinesOf`: at a moment by skill, the lines of the skill and then those of the bare key, one draw over all ten.

### Group 2, 2 January 2027: 158,340 lines at a curio, by skill, no older line changed

- For each of the 21 skills, five when the chance is 60% or more, five under 60%, five when it worked, five when it went wrong. They never name what stands there: a curio of that skill may be anything.
- Opus low read every line but 83 once and failed 1.7% of 161,004 (1.1% a thought the voice had already, 0.3% a stated fact, 0.1% the voice). Planted nonsense seen: 1,131 of 1,131; another voice's line 510 of 1,009 (a plain "I won" fits many). Claude read 65 by chance, and the last 83 itself: 81 of them had been refused by code only for "won", "beaten", "dug", "agreed", the matter of the moment itself, and came back; two are Claude's own.
- No first four words are said by more than 24 of the 196 voices at one moment; no line is there twice.
- $343 by the CLI's prices, $0.0022 a line; about five hours at 4 to 12 lanes.

**What folder 1 does:**
1. `lines.py`: a title that begins with `check/` is its own key (`check/cooking/likely`), so the 84 need no row by hand in `names/moments.json`. They have expressions (E-0754), no clip of their own. The same will hold for `leave/` and `building/` (groups 4 and 5).
2. `OnTheRoad.cs` `Before`, `case CheckRoom`: with the walker's chance as the player saw it, `check/<skill>/likely` from 60% on, else `check/<skill>/risky`. Draw between this and the older `curio/thing` or `curio/person`, half and half *(Claude's)*.
3. `OfCheck`: first what the one who tried says, `check/<skill>/worked` or `/failed`; the comment there that says no lines exist goes. A wound (`moments.Hurt`) before it.

### Group 3, 2 January 2027: 95,004 lines as a fight starts, no older line changed

- Seven more for each of the 36 enemies, so ten a set; the general boss lines stay three. Most are said to the enemy or about them, and none knows how the fight will go.
- Opus low failed 2.7% of 109,466 (1.3% a thought the voice had already, 0.7% a stated fact, 0.1% the voice); all were written again. Planted nonsense seen: 789 of 791; another voice's line 444 of 711. Claude read 60 by chance and changed none. At most 17 of 196 voices begin with the same four words against one enemy.
- $156 by the CLI's prices, $0.0015 a line, two and a half hours at 8 lanes.

**What folder 1 does:** nothing but run the converter (`lines.py`) again: the 36 moments `foes/<enemy>` keep their keys and have ten lines, each with its expression.

### Group 4, 2 January 2027: 148,548 lines, no older line changed

- Three for each of the 54 quest mods (7 conditions, 21 foe mods, 17 odd skills, 9 peoples), five for each of the 14 kinds of land, two for each of the 40 buildings with jobs (six of them mercs only), seven more for each of 12 week moments, so ten.
- Opus low failed 1.7% of 155,154 (1.0% a thought the voice had already, 0.2% another moment, 0.1% the voice); all were written again. Planted nonsense seen: 1,396 of 1,396; another voice's line 790 of 1,223. Claude read 70 by chance and changed none; of the last 23 gaps 22 are lines refused only for a word of the moment itself, one is Claude's own.
- $451 by the CLI's prices, $0.0030 a line: code refused 41,000 usable lines for the moment's own matter ("poison" at Poisonous, "sword" at the Armory), because one word was allowed to 36 voices of 196. Now 80, and refused lines come back before new ones are written.

**What folder 1 does:**
1. `names/moments.json`, the row of `out/shout`: its `moment` is now `out/The shout as they leave | Anybody of the squad`. The converter stops until this is changed.
2. `lines.py`: a title that begins with `leave/` or `building/` is its own key, as with `check/` (group 2): `leave/mod/<condition or foe mod>`, `leave/odd/<skill or people>`, `leave/land/<kind of land>`, `building/<building>`. `building/` has the clip `given-a-job` and no expressions, `leave/` has expressions. The 12 week moments keep their keys.
3. `Leaving.cs` `Shouts`: add `leave/mod/` for each of `quest.Conditions` and `quest.Mods`, `leave/odd/` for `quest.Odd`, and `leave/land/` for the kind of land of `quest.Place`. The foe mod `weakened` has no lines.
4. `OpenGame.cs` `SaysToWork`: the two of the building go into the same draw as those of the job's skill (D-1103 point 4339: "this is mixed with the skill one"); it needs the building beside the skill. The six with mercs only: broker-s-hall, captive-market, inn, pillory-hall, torture-chamber, watchtower.

### Group 5 and the general shouts, 2 January 2027: 142,129 lines, no older line changed

- One shout for each of the 360 locations, as the squad leaves for it; and seventeen more general shouts, so twenty (left out of group 4 by a typing error in `lines.txt`).
- Locations: Opus low failed 0.7% of 136,729; all were written again. Planted nonsense seen: 1,211 of 1,211; another voice's line 929 of 1,069. Claude read 75 by chance and changed none; six lines are Claude's own. General shouts: 3.4% of 6,845 failed; 24 read by Claude. No line is said by two voices.
- $478 and $21 by the CLI's prices, $0.0035 a location's line instead of the pilot's $0.0021: a place takes more thinking, and code again refused the place's own word ("ogres" at the Ogre Bridge) once 80 voices had it. That limit is off now for `leave/at`; 671 gaps were closed for $5.38, most by lines refused before.

**What folder 1 does:**
1. `leave/at/<location>` are their own keys, as all of `leave/` (group 4, step 2), with expressions. The location is the quest's `Place`, by its key in `places.jsonl`.
2. `Leaving.cs` `Shouts`: add `leave/at/<place>`. A place's line names the place, so it should come often: as likely as all others together *(Claude's)*.
3. The general shout (`out/shout`) keeps its key and has twenty.

**The whole of point 4339:** 613,012 new lines, about $1,645 by the CLI's prices with pilots and expressions; 887 moments and 1,182,516 lines are in `final/` now, as many as `lines.py` wants for every voice.

## Question

Point 2778: the entire list of lines to write for each archetype, before anything is written.

## Setup

Read in v5: `quest/dialogue.ts` (every stock table), `week/notes.ts`, `events/post.ts`, `text/remarks.ts`, `relations`, the chronicle's ties, the prompts, the pools; the v6 rulings and concept art; E-0676's 360 finished curio tables; the reward rows of events.md. `lines.txt` is the source: moment, when, flags, a sample in three voices (hand-written by Claude). `python3 page.py` counts and makes the page (`page.html`) and `counts.json`.

## Result

- The page: https://claude.ai/artifact/AStmnk6g9m22wY3WFhn3qJ (slug `4c7fbf79-dc30-450e-a974-4802bd14c8c1`).
- Round 2 (point 2781): 301 moments, the designer's cuts and additions in. Round 1 had 271. Curios: 4,680 with 9,398 skills: 56 pairs of kind and skill, 523 with what is at stake.
- Speed: 100 kept lines take 28.3 s and about 3,100 tokens written, four calls at once (E-0680's trials): about 51,000 lines an hour, if the subscription's limit allows.
- Point 2769's list missed: relationships by name (15), needs by name, the enemies, the lands, answers to hiring, sending away, lessons and loans, and that thralls comment too.

## The envoys (2026-12-29, points 3721, 3722: accepted)

Nine moments more, "envoy" in `lines.txt` and `moments.txt`: a merc of the squad answers the envoy at a quest's start (E-0725 step 4). Mercs only, three a set: **8,505 lines, in `final/`; no older line changed** (checked against the commit before). $48 by the CLI's prices, about 35 minutes, 14 calls at once.
- One call wrote all nine envoys for one voice and gender, so a writer saw its whole set. 11,344 lines came back first, then 2,696 for the gaps; Sonnet read every line kept and failed 6.8% (voice 1.9, the same thought 1.6, sense 1.0, moment 0.8); planted wrong lines seen: 1,012 of 1,052. Three lines are Claude's own.
- 165 voices answer the same nine people, so `rules.py` `Jokes` counts single words here too: an idea (wrestling the orc, flowers for the elf) at most 16 voices, 24 for the last gaps; a land's own words 45, then 60. At first those words were capped at 16 too, which refused a sixth of the lines for "elf" or "castle"; `back()` brought them back.
- A habit seen only over all voices: a third of the answers to three envoys ended in ", hunter", ", sailor" or ", orc". `callname.py` took it out of most, and those lines were read again; `moments.txt` now asks for one in twelve at most.

## Somebody retires, or comes back (2026-12-31 and 2027-01-01, points 4222, 4245)

Six moments, "retire" in `lines.txt` and `moments.txt`: somebody very close to the speaker retired, a good comrade retired, the same two came back, and (mercs only) the speaker's own last words and first words back. One comment stands beside the news in the week's paper. **6,414 lines, three a set, in `final/`; no older line changed** (every file compared with the commit before). The designer saw the pilot and took out the two moments about somebody the speaker can't stand: the game picks a commenter who fits.

- **The run:** Opus, medium, thinking, one call for a whole voice, his and hers under each moment (`pair_text` in `write.py`); 8,948 lines came back, code dropped 1,486, most of them too like an older line or an idea used up by other voices. Opus low read every line but nine, three or four voices a call (`read.py pack`), and failed 57 of 7,708 (0.7%), all written again. Planted lines seen: nonsense 215 of 215, another moment's 117 of 150, another voice's 155 of 208.
- **Cost:** $22.58 by the CLI's prices (first calls $13.40, gaps $5.35, reading $3.84) and $1.23 for two pilots; about 27 minutes at six calls at once.
- **Mended on the way:** the new home taken for a quiet house with a garden and neighbours (it may be a ship or a circus); "leader" as a form of address in one line of eighteen, taken out of 71 lines and out of the prompt. The last nine gaps are lines that code had refused for a shared idea, picked by Claude. Seven lines about young people or young animals (a girl, baby names, a cradle, a kitten, puppies) were changed by hand in `final/` (4232).
- **`final/` is the base now** (`--base final`): what the game has, every later change of a voice in it; `raw/bulk` is older.
- **For a new archetype:** write its other lines first (`run.sh TAG`), then `READER=claude-opus-5-6 ./pair.sh retire TAG "its name"`, the same with `road` and `year` into the same TAG, then `left.py TAG retire` and `final.py TAG --voices "its name"`. To write only this group again for a voice that is in `final/`: a new TAG, then `python3 final.py add TAG retire --voices "its name"`.

## At a curio, and the year in the special edition (1 January 2027, points 2787, 3444, 3552)

Two small groups, "road" and "year" in `lines.txt` and `moments.txt`. **17,533 lines in `final/`, no older line changed** (every file compared with the commit before); the one older line said at every curio stays beside them.

- **road, 20 a set instead of one:** twelve for a thing or an animal, eight said TO a person, as "you", face to face. They say what anybody of this kind would at any of the 4,680 curios: no object, animal, look, danger, skill or result is named, so each is about the speaker as they walk up.
- **year, three a moment:** the year as a whole, a good one and a hard one apart (front of the paper, point 3444), and the speaker's own title for each of the eight people of the year (point 3552). Best Worker and Best Loaner for mercs only, Best Thrall for thralls only, as the game gives them. Thralls have lines on the year too, as at every comment (1086); the code lets only mercs speak there today.
- **The run** (`./pair.sh road TAG`, `./pair.sh year TAG`; `retire.sh` is now this script): Opus, medium, thinking, one call for a whole voice, his and hers; Sonnet low read every line cold, 180 a call, three rounds. 24,621 lines came back with the first calls and the gaps; code dropped about 5,100 (half too like an older line, half a word many voices used at the same moment, of which 657 came back once the moment's own matter, such as "lend" and "bandages", no longer counted). Sonnet failed 262 of 11,758 on the year (2.2%) and 267 of 8,243 at the curio (3.2%, nearly half of them for a thought the voice had already); all were written again. Planted lines seen: nonsense 805 of 805, another voice's 466 of 650. The last 41 gaps are lines by Claude, 14 of them for the vengeful one, whose lines kept saying "he" of an enemy whose sex the game doesn't know.
- **Cost by the CLI's prices:** road $22.31, year $28.10, pilots in both: about $50.5 together, about 85 minutes at eight calls at once, on a PC busy with other work.
- **Learned on the way:** a planted line copied from another moment made the reader fail the true one as its twin, so none is planted there any more; "hello", "good day", "wait", "walk" are how anybody steps up and no shared idea (`rules.py`); where nothing may be named, telling the writer to hold each line against four very different things (a shut box, a sleeping bear, a holy stone, a fallen bridge) was enough: code dropped 50 lines that named one.

### What folder 1 does so that the game takes them

1. `v6/tools/content/names/moments.json`, twelve rows (`moment` as written in `final/`):
   - `road/A thing or an animal | Anything in the road that is no person` -> `curio/thing`, clip `leave-it-to-me`; `road/A person | Said to them, face to face` -> `curio/person`, the same clip.
   - `year/A good year | On the front, beside READ MORE` -> `year/good`, `year/A hard year | ...` -> `year/hard`, and the eight titles -> `year/<key of awards.json>` (`year/best-fighter` ...), so that code finds the moment by the award's key. Expressions: as the `retire/` rows, one clip each *(Claude's)*: `year/hard` sad, `year/most-hurt` telling, all others pleased.
2. Run `lines.py` again (converter 9), then `quests.py`: in its row `onTheWay`, `stepUp` becomes two, a thing and a person.
3. `Quests/Talking/OnTheRoad.cs` `Before`, `case CheckRoom`: the room has the curio's key, the place its row in `places.jsonl`, whose `is` says `thing`, `animal` or `person` (`CurioIs`; 2,763, 460 and 1,457 of them). Person -> `curio/person`; else -> `curio/thing`, with the older `curio/step-up` line in the same draw if that is easy (it fits all three), or dropped.
4. `Records/Paper/FromAi.cs` `OfTheYear`: give the one on the year the moment `year/good` or `year/hard`, and each winner `year/<award>`, as the report's comments have theirs (`Remark`), so that the line is there when the AI is off or doesn't answer; `YearRemark` then needs the moment and line as well as the AI's words. Widen `reading.Mercs()` to thralls if the designer wants them there.
5. **Good or hard** *(Claude's)*: from `WeekInBrief`, hard when Prestige at the end of the year's last week is lower than at the end of its first, else good.

## Next

**B49, the two brainwashed voices are under a spell now (points 4044, 4047), 2026-12-31.** The old lines were read again by Opus against the new nature: 137 of 5,626 hinted that people had taught, trained, punished, cleaned or owned them (84 of the merc's, 53 of the thrall's; none of the captives' 92, E-0756). These went, and 520 plain ones, so that magic is heard in about one line of ten (merc) and thirteen (thrall) instead of one in fifty; everything else stayed word for word (`spell.py`, `b49.sh`, `raw/b49`, notes `END_SPELL` in `write.py`, `SPELL` in `read.py`). No gap left; Sonnet failed 33 of the new ones, all written again. Expressions chosen anew (E-0754). The old files: `raw/backup/brainwashed-2026-12-31`.

**B37, the four dispositions of points 3813 and 3817: Protector, Snitch, Enduring, Still in charge (was Captured noble). All 10,768 lines written 2026-12-31 (`b37.sh`, `raw/b37`), in `final/`; the old lines of Enduring and Captured noble are gone. Accepted by the designer the same day.** Opus, thinking, medium effort, five skills a call; Sonnet read all 13,700 or so lines that came back and failed 6.2%, all written again; four lines are Claude's own. About $36 by the CLI's prices, 45 minutes. `--fresh "a;b"` leaves a voice's old lines in the base out.
- **Each voice has a note in `write.py` `DOSE` (its many sides) and in `read.py` `NOTE`.** First try: the reader failed 13% of Protector and 16% of Snitch, "any thrall could say this", because the note let a third of the lines be plain. Now the nature is in nearly every line, by another side each time.
- **An example in a note comes back in the lines:** labels ("the shy one, the old hand") stood in 22% of Protector's; told to say "they, the others, whoever", 1.3%. Enduring only reported ("we won"); told that the will to outlast shows in what they count, save and mend, it is as good as the rest.
- **Against the accepted thralls, blind (`b37_compare.py`, pilot, 80 sets each):** voice 4.2 against 3.8, sense 3.8 and 3.8, spoken 3.9 and 3.8, fresh 3.7 and 3.5; the speaker named from one line 68% against 61% (small samples).
- Still in charge does not know it is a thrall, so the thrall paragraph is changed for it (`UNAWARE`).

**DONE and ACCEPTED 2026-12-27 (points 2881, 2893): all 534,360 lines are written**, three a comment, Prestige too, thinking on; every one was read by Sonnet except 15 that Claude wrote by hand (`raw/hand.py`). **The lines the game takes are in `final/<archetype>.json`** (32 MB; shape in `final.py`'s first lines), the two gagged thralls' muffles too (`muffles.py`, hand-written by Claude, accepted). The spares and all that was refused stay in `raw/bulk`; the Prestige lines written without thinking are in `raw/prestige-nothink`. Nobody but the reader has read them all: the designer accepted them from the page. After a change of `lines.txt` or a voice: `run.sh bulk`, `left.py`, `final.py bulk`, `muffles.py`, `page.py`, `todo.py`.

- The finishing, 10:39 to 12:15: Prestige's 22,500 lines new, 10,045 near-copies between groups out, 44,118 unread lines read, then four short rounds for the last 2,500. Left as they are: 151 near-copies of 640,031 lines with the spares, let through when the shared-idea limit was loosened for the last gaps (up to 30 voices).
- A fault found: `back()` brought lines back that the reader had already failed, so 1,777 gaps never filled; it skips them now.
- Every step loads all lines into the near-copy index first (over a minute): a next bulk (E-0689) should load once and stay open.
- In all $1,510 by the CLI's prices ($1,262 writing, $247 reading) for what is in `raw/bulk`. The curio at the end of `lines.txt` is the generic line the game uses for now; lines about each curio are [E-0689](../E-0689-what-a-merc-says-at-each-curio/README.md), parked.

**The bulk's Prestige run, 2026-12-27.**
- The cheap way (told not to plan, no prompt caching, one spare a moment, what is short gathered into one call a voice, Sonnet reading) holds: 18 tokens a line; $49.93 by the CLI for 35,393 new lines, $0.0014 a line (first calls $23.39, top-ups $10.17, reading $16.37); 47,757 lines came back.
- 1.45 hours at four calls at once (writing 0.86, reading 0.59), about 24,000 lines an hour; the clock ran 23:31 to 01:03 with the looks in between. No usage limit was met.
- Dropped by code: too like another line 3,781, the same idea in many voices 1,504, he or she 346, address 129, marks or digits 125, a grown person as a child 63, others 92.
- The reader failed 5.7% (Opus read the trial's 2,100): the same thought in both sets 804, voice 528, sense 459, crafted 295, fact 199, moment 115, gender 86, other 25. After the first twenty voices the end of each call got four reminders (`last()` in `write.py`): whose voice it is, plain and meant and no punchline, nothing stated about the picture or the table, understood alone; and that nobody in this land is surprised at a woman who fights or a man who cries. First readings fell from 6.6% to 4.5%, voice from 2.1% to 0.9%, a stated fact from 0.6% to 0.2%.
- The same joke in many archetypes: in the first 31 voices 12 said "somebody waved at us today" at tier 3 and 10 had their walk copied at tier 11. Since then a call is shown the ideas used up at each moment, and code refuses a line when eight other voices have used the same two uncommon words or the same first four words there (`Jokes` in `rules.py`).
- The later a voice comes, the more is refused (6 of 120 lines at the start, 20 at the end), so later groups will need a few more top-ups.

**The second trial's numbers.**
- How the pair is written: one call a set, which is shown what the other set already says at those moments. Compared on 2,000 lines each (tsundere, coward, ancient one, Oathbound; after a fight, coming home): both sets in one call was a quarter slower with more twins; a "life" of small things dealt to each person pulled them out of their voice (4.5% of the lines, against 2.1%).
- Stock subjects (housework, dresses, drink, shaving) were 2 to 3% of the women's lines until the prompt said they show nothing; now 0.3 to 1.0%, about as the men's (`stock.py`).
- 37,085 lines came back; the code checks dropped 5.0% (3.5% too like another line). The reader failed 1.9%: the same thought twice at one moment 215, a fact not given 165, not this voice 87, gender 61, crafted 31, sense 31. Written again twice, then nothing failed.
- The reader first writes down how this kind of person talks and what they would never say. Another voice's lines seen: 225 of 279 (81%; the first trial 61%). Another moment's 208 of 273, stock ideas of men and women 273 of 273, made-up wrong lines 265 of 265.
- The gender is heard in 6.4% of the lines, wrongly in 0.9% (`hear.py`, 240 moments): from five lines a cold listener names the man's set rightly 149 times, wrongly 24, and will not say 67 times.
- Habits: the outsider's literal sayings 4.8% (10.5% before), the bard's rhymes 6.6% (15.6% by the same count).
- Speed at four calls: 25,200 lines an hour written with the rewriting, 111,000 read. The bulk of 746,190 lines: 32.7 hours of writing by each group's own speed, more as 195 voices collide, and 6.7 of reading (`speed.py`).
- Known and left in the trial: 7 near-copies, 21 lines that count the speaker's brothers or sisters (three sets clash). The prompt and the checks forbid the counting from now on.

**The scripts.** `lines.py` keys, texts and counts (746,190 lines, equal to `counts.json`); `moments.txt` and `skills.txt` what is true and what is not known at each moment and for each skill; `write.py` the writer; `rules.py` the code checks of one line and the near-copy index; `read.py` the cold reader with planted wrong lines; `checks.py` the checks over a whole run; `run.sh` all of it until nothing fails (resumes); `show.py` random lines, pairs side by side, or all; `hear.py` whether the gender is heard; `stock.py`, `speed.py`, `final.py`; `cost.py` dollars, `fails.py` what the reader failed by reason and voice, `jokes.py` the same idea in many voices (and `trim`), `left.py` what is still short.

**The first trial's numbers** (2026-12-26, comments not split by gender; `raw/t1`, `trial.txt` at 7b02a3c5a).
- Writer: Opus, low. Against Sonnet on the same 1,615 lines the cold reader failed 0.8% of Opus's and 2.4% of Sonnet's, and in a blind side-by-side of 32 sets Claude picked Opus 20 times, Sonnet 8 (4 ties). Opus takes 1.4 times as long.
- 18,708 lines came back; the code checks dropped 4.3% (2.6% too like another line); the reader then failed 0.7% (a fact the moment does not give, mostly at bosses). All were written again until nothing failed.
- Planted wrong lines seen by the reader: made-up wrong ones 335 of 335, lines from another moment 117 of 155, another voice's lines 105 of 173 (a sample of the missed ones, read by hand, mostly fits where it was put).
- Speed at four calls: about 41,600 lines an hour written, 190,000 read. The bulk: 13.5 hours of writing at the trial's speed of each group, about 15 with the near-copies that 194 voices will add (an estimate), 2.6 of reading, if the subscription's limit allows; about 16 million tokens written.

**What it costs, measured 2026-12-26** (list prices from the CLI's `total_cost_usd`, as a stand-in for the subscription).
- The trial's way: writing about $0.0021 a line, reading about $0.0006. Writing is about four fifths of it.
- `MAX_THINKING_TOKENS=0` does not stop Opus thinking: about 5,900 tokens came back for 1,500 of text. Neither the `alwaysThinkingEnabled` setting nor the `CLAUDE_CODE_DISABLE_*THINKING` variables stop it. The sentence "Write the lines straight away. Do not plan, draft or check anything first." at the end of the call does (6,500 tokens to 1,800).
- `DISABLE_PROMPT_CACHING=1` halves the price of the prompt, which is never used again.
- 558 of the trial's 899 calls asked for fewer than ten moments again and gave 6% of the lines for about two fifths of the writing's cost. One spare line a moment left 1 moment of 95 short.
- All three together: $0.0007 a line, 398 lines in four groups. The cold reader fails 6.5% of them (26: voice 12, the same thought in both sets 6, gender 4, a fact 2, sense 1, moment 1) against 1.9% in the trial.

**Does thinking make better lines? (2026-12-27, the designer after the Prestige lines: "is it just me or the qualityd rops from when we allow opus to think").** `raw/think.py`: four voices (jerk, lone wolf, idealist, shrinking violet), ten Prestige steps, the same call written new with thinking, new without, and the finished lines of the bulk; a blind Opus judge names the best and the worst set of each step, twice (80 verdicts on 40 sets, so small).
- Thinking against not, and against the trial's prompt (thinking, no reminders at the end): best 34, 24, 22; worst 21, 21, 38. The reminders added after the first 20 voices help.
- Thinking, not thinking, the bulk's finished lines: best 29, 21, 30; worst 19, 25, 36. The bulk is uneven: as often the best as the thinking lines, far more often the worst. Claude's reading: 195 voices at one step use the plain ideas up, and the guard against the same joke pushes later lines off the moment.
- Price of 60 lines: $0.051 with thinking, $0.032 without. For the rest about 1.4 times the cost, reading counted ($1,400 against $960).
- **Answered (point 2875): thinking on, three lines a comment, everything at once.** A second blind test (`raw/eff.py`, the "after" group, six voices, 96 verdicts): 20 moments a call at medium effort, 20 at low, 8 at low: best 38, 28, 30; worst 24, 32, 40. Medium costs about as much as low (about 48 tokens a line, 18 without thinking). Calls that ask for 240 lines think hardly at all, so their own lines are asked for five skills at a time (`--size 5`).

**The parallel run, 2026-12-27.** `./all.sh "03:57"`: the nine groups at once, each in `raw/b3-GROUP` beside `raw/bulk` (`--base bulk`), up to 110 calls at a time; `prog.py` progress, pace, dollars and the subscription's meter (the calls report it: `raw/meter.jsonl`); `merge.py` brings the runs into `raw/bulk`. Changed in the prompt: family in one line of fifty at most, and every line answers its very moment.
- **How it went:** 01:21 to 03:07, up to 110 calls at once on 4 cores (150 MB each), about 7,900 lines a minute; the meter from 59% to 100%, about $30 of the CLI's prices for each percent, other sessions' use included; $1,228 in all ($1,047 writing, $182 reading).
- Opus's lines at a first reading: 95.7% pass; voice 1.4%, the same thought twice 1.0%, sense 0.8%. Planted lines seen by Sonnet: another moment's 500 of 615, another voice's 462 of 595 (the first 70,000 read).
- The shared-joke rule (eight voices) refused 12% of their own lines, too strict there: `back.py` and `--top` bring such lines back up to 14 voices where a moment is short (about 10,000, for nothing).

**The coward and the klutz, the middle ground (2026-12-30, points 3897, 3900).** Claude read all 2,934 lines of each and wrote again only those off the accepted tone: 251 for the coward (calm moments that were only worry; the gift lines, "is it cursed, will robbers come?", which came back in most skills) and 112 for the klutz ("Ow!", "Oops!" and "Sorry!" with nothing behind them). Checked by `rules.py` and against every other voice's lines; a cold Sonnet reader named 22 of the 363, and those were written once more. The new lines run longer: 10.8 and 10.5 words against 8.7 and 8.3. The old files and the tool: `raw/before-tone/` (`apply.py NAME [--go]`).

**The crybaby again, whole (2026-12-30, point 3888).** A normal person who is very easily scared: all 2,934 lines written anew (an Opus agent; the old ones in `raw/backup/crybaby-old-2026-12-30/`). Lines with crying: 69% before, 3% now, none at a moment with nothing frightening; lines with a fright in them, light touches included: 5% before, 60% now. A first pilot was too bland (68% anybody's by a strict Sonnet reader) and was stopped; now 25% of the calm lines, home the most (40%). The reader failed 107 of 4,263 read lines, all written again. `rules.py` refuses crying where nothing is frightening; `tears.py` counts; `final.py --voices "a;b"` writes only those files. About $12 at the CLI's prices. **An archetype's lines change = its clips in E-0754 are chosen again.**

**Out of `final/`** (point 4044, 2026-12-31): Broken will, Gagged defiant and Gagged obedient, 12,298 lines, and their expressions in E-0754 `final/`. Left: 545,949 lines, 165 archetypes and 31 dispositions; the old files are in git history.
