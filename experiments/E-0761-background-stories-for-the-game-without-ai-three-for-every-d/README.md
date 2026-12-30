---
id: E-0761
title: Background stories for the game without AI: three for every drawn person
date: 2026-12-30
status: done
type: lab                 # sim | playtest | lab | judge | research
question: What should a background story written beforehand hang on, and what brief makes good ones?
verdict: "On archetype, background, gender, and merc or captive. RimWorld's way, about 31 words, no twist; one writer for a whole archetype, who reads its entry and twenty hand-written models. All 47,880 written and checked: final/."
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

B22 / FT-172 (D-1103 points 3689, 3951): the game without AI needs a huge number of background stories. What does a story hang on, so that it fits the unit who gets it? Does a dealt theme help Opus, or does it write better freely?

## Setup

- **Key: the drawn person.** The cast table (E-0710 `raw/skills.json`) has 6,189 people, each with one line: trade, race, nature, main skill. Three stories each is about 18,570. The game would show one of the three.
- `python3 write.py RUN [--theme] [--n 20] [--per 5]`: Opus, medium, over the local `claude` command. Its rules are prompts.md's core tenet and "What good writing is", plus the bio rules in the file. `{n}` stands for the unit's name. Each story also gives the exact trade and a one-line gist.
- The same 20 people each time (12 mercs, 8 thralls), 60 stories a run. `page.py RUN` makes the page.

## Result

- `p1-free` (written freely) and `p1-theme` (a loose theme dealt to each story, as for the cheap in-game model in E-0543). Claude read about two thirds of both. **Themes made it worse:** they pull in people and objects that have nothing to do with the unit (a deaf child, a puppeteer, a holy bowl) and the plot gets tangled. Both runs were mostly funny incidents with a punchline, which say little about who the person is.
- `p2`: free, with the brief mended: the reader learns how the person came to be what they are; one simple thread; the last sentence says plainly what came of it; the three stories look at the person from different sides. Claude read all 60: plainer and more about the person, 52 to 69 words. About $0.0073 a story, 15 stories in about 40 seconds.
- **Still weak in p2:** thralls' stories end too often in "sold to pay a debt" (about 10 of 24), and several mercs' in "had to leave to find other work".
- Shown to the designer: https://claude.ai/artifact/9KmR7o1tFP2ZxoQeSZAEMA (18 of the 20 people; two have no picture in the splash folder). **Not accepted yet.**

## The designer's shape: past, present, reason (point 3952)

Past from the background trait, present from the picture, reason for joining from the ticket, each picked by chance.

- `fits.py`, 300 cast lines by chance (177 mercs, 123 thralls), read by Opus low: 264 tell nothing of a past, 34 hint at one, 2 tell a story. So the table is no background story by itself.
- `present.py`, the same 300: does the line work unchanged as the present sentence of somebody just met? **Mercs 138 of 177 (78%), thralls 49 of 123 (40%).** Most of the thralls' failures (61 of 74) speak of the household, the arena or fellow thralls. Over the table (3,606 mercs, 2,583 thralls) that is about 2,350 lines to write again.
- **The designer's order: description, past, why they joined.** With the description first, lines that touch on the past are fine, and Claude's own reading of the 113 failing lines leaves about 15 of 177 mercs and 50 of 123 thralls that really need a change, so roughly 1,350 in the table. Most need only the false half cut or swapped ("... and keeps the other fighters laughing"); a few do not open as "NAME is a ...". A past sentence must open with He or She, never the name.
- The ticket keeps enough: quest and place, Inn, market, faction, Prestige, event, request (v6 Finds.md, `From`).
- `ppr.py`: 12 people joined from two short shared lists and their own line. They read as whole stories. Weak: the past is a little general.
- `join.py`, tried just before (three sentences of each person's own, or their own first and two shared): the shared middles had nothing to do with the person; the person's own joined well but need writing for all 6,189.

## The settled shape and its pilot (point 3953)

Description (the picture's line, **unchanged: no rewriting**), then the past (3 for every pair of background and archetype, never the disposition), then why they joined (100 to 200 for each join source). `pilot3.py`: 10 people with 3 pasts each, 12 join sources (6 free, 6 captive) with 12 reasons each; all 174 sentences read by Claude: no broken joins found. 193 of the 6,189 lines do not open as "A ..."; they stand as they are, without the name. $0.37, 46 s for 30 pasts.

For the bulk: 38 x 165 = 6,270 pairs, 18,810 pasts, about $75 and two hours at four at once; the join reasons about $5.

## Each past tied to an exact job, the background's style (point 3956)

`pilot4.py`, the same ten, 30 pasts: each has a `style` ("Soldier: recruit trainer") and says it near its start as something that is over ("She used to train new recruits for a city's army"). Five jobs were dealt for each story from v5's `trades.json` and the writer took the best one. Claude read all 30: they make more sense than `pilot3`'s, because the event could only have happened in that job. Weak: the old job list has jobs that do not fit the v6 backgrounds (a theater doorman or a wall breaker as Fighter, a plasterer as Engineer), and no list for Beast Handler. For the bulk: sort the list by backgrounds.md first, and write Beast Handler's.

## The writer decides the job; everything by archetype and gender (point 3958)

`bulk.py free1 Soldier`: no job list is dealt; the story comes first and gets the job it needs. Two calls, 20 archetypes, 60 stories: 44 different jobs, none more than twice (within a call never twice). Claude read all 60: the best so far. Small fault: a few jobs belong to another background (jailer, prison guard, drill sergeant): the brief must name the neighbours. $0.28, 60 s a call of 30.

**Sizes now.** 150 archetypes go for both genders, 9 for women, 6 for men: 315 pairs of archetype and gender. Pasts: 315 x 38 backgrounds x 3 = 35,910, about $170, five hours at four at once. Joins: 11 written ways (free: the start, quest, Inn, faction, Prestige, request; captive: quest, Captive Market, faction, Prestige, request) x 315 x 3 = 10,395. Events (126 give a recruit, 98 a captive) tell their own story, so a general reason would contradict it: proposed, one sentence for each such event instead.

## Whole stories, merc and captive apart (point 3959)

`story.py s1 Cook merc` and `story.py s1 Hunter captive`: ten people a call (five archetypes, both genders), 3 stories each, plain he and she. A merc's story ends with why they look for a company; a captive has a separate `captured` line. Claude read all 60: 30 different jobs in each 30, one clear event each, endings that grow out of the story. Weak: the mercs' endings often use the same words ("join mercenaries"). $0.20 and about 90 s a call of 30, more than the earlier shape ($0.14, 60 s). The page: `page5.py`.

**Size:** 315 x 38 x 2 = 23,940 combinations. One story each: about 800 calls, $160, five hours at four at once; three each: $480, fifteen hours. A game meets well under a hundred people, so the same combination hardly ever comes twice: proposed, one round over all combinations, then a second and third if wanted.

## The job table (the designer, 2026-12-30: two stories each, "start with a table")

Verbatim: "ok 2 each is fine then. i think you want to start with a table though (pls check table making), specifically, just tabling for each combination what the two jobs should be so that its varied etc. for the jobs, do take inspiration from the jogs we had for designing the merc / unit table." So 47,880 stories, and first a table that names the job of each.

`jobs.py Soldier Cook`: by tables.md, one table for one question, one writer side by side. One Opus call plans a whole background (165 archetypes, 1,260 jobs) with the titles of that background's people in the unit table before it. In `table/jobs/`. Soldier: 299 different jobs, none more than 10 times; Cook: 252, none more than 11; no row missing, no job twice in a row of the table. About $0.50 and 140 s a background, so all 38: about $19 and 25 minutes. Page: `page6.py`. To mend in the brief: 43% of the Soldier jobs are some kind of guard (60 of 630 cells have two); a few odd or modern ones (queue guard, cocktail mixer); no school or orphanage.

## The job table against the unit table's jobs (the designer asked)

`compare.py Soldier Cook` (Opus low matches the titles). Soldier: 381 titles, 280 of them name a job, 245 of those (88%) are in the new table, 35 missing. Cook: 236, 188, 168 (89%), 20 missing. Up to 170 of the 299 Soldier jobs and 153 of the 252 Cook jobs match no title; many are thin copies of "guard" and "innkeeper". Proposed, not answered yet: every real job of the unit table first, a new one only for a clearly different story, a good job up to about 12 times in a background; Soldier and Cook again that way before the other 36.

## The job table with broader jobs

The designer: "yea i think your list is a bit too specific sometimes" / "wedding guard for example is just wtf". The brief of `jobs.py` now says: a job is what somebody answers when asked what they do; a guard of a museum and of a cheese cellar are both a guard; every real job of the unit table first; nothing odd or modern, no school or orphanage; a good job up to about 15 times. Soldier and Cook again: 103 and 96 different jobs (were 299 and 252), no job twice in a row of the table. Soldier: 39% guards, now the plain ones, and 31 jobs over 15 times (night guard 31, gatekeeper 30). The first versions are in `raw/jobs/v1`. Cook took 233 s, Soldier 122 s, $0.46 to $0.76.

## The job table: accepted, all 38 (point 3962)

How common each job is, against the people of the unit table: Soldier 75% and Cook 90% of the people with a real job have it in the table; guards 42% there, 39% here. But the table spread the jobs evenly (innkeeper 4.0% there, 1.2% here; barkeep 6.0% and 1.1%). So the brief now has the classics come back most. The designer: "yup i think the principles eresults are good now. pls save and record how you did this first of all" / "then go ahead and create everything the table". **The method is saved in prompts.md 4d.** `python3 jobs.py` writes all 38, Soldier and Cook again (their second versions: `raw/jobs/v2`); a stopped run goes on where it was. Log: `raw/jobs/all.log`.

## The whole table: written, waits for the designer (2026-12-30)

All 38 backgrounds, 47,880 jobs, 3,066 different: `table/jobs/`. To read: https://claude.ai/artifact/4BUAW3BhaaeQoUjUTFBs6k (`page7.py`; pick a background or an archetype).
- **The writer went over the thirty** (blacksmith 97, miller 84, innkeeper and debt collector 81), so `mend.py` had a second call for each background give the surplus cells other jobs: about 3,100 cells changed. Now no job stands more than 38 times in its background, never twice for one archetype, no row missing.
- All jobs with their counts read by Claude, all backgrounds before the mending (`readjobs.py`), 22 rows by chance after it. Taken out: "bride's escort", "potato digger" (Mercenary); jobs of a child: "page", "young king", "young queen"; "goose girl" is "gooseherd".
- Cost, Claude tokens at list price: the tables about $18, the mending about $15.
- **A git pull took away the emptied folder `table/jobs` while the run wrote to it:** the run stopped after seven, all recovered from the saved answers. It now writes to `raw/`, and `mend.py --keep` copies the end result here.

## The stories: being written since 2026-12-30, 19:40 (point 3967)

The designer: "you check yourself, too much i cant check. then rdy for /compact and get writing. since this is a LOT of writing, make it efficient".
- **The table checked by code:** no woman's word in a man's cell; in 632 of 23,940 cells the two jobs share a word (vampire huntress, big-game huntress), nearly all are different lives.
- **`stories.py`, 824 calls of about 60 stories:** everybody with the same job stands in one call, merc and captive, so the writer sees 30 innkeepers side by side and makes them differ. Opus at low effort; the answer is bare lines ("12. story || last sentence"). $0.18 for 60, half of what `story.py` cost: **about $150, not $320.** Read on 34 stories of tavern bouncers: every idea its own, better than the pilot.
- In the test 20 of 60 last sentences had slavers, four a cart: the brief now names other ways to be caught.
- **Running as the service `airaider-stories`** (`go_stories.sh`): log `raw/stories/bulk.log`, answers `raw/stories/bulk/`, `python3 stories.py --count` says how far; a stopped run goes on; at a limit of the subscription it waits ten minutes and tries again. Stop: `systemctl --user stop airaider-stories`.

**The price is about $280 after all.** In the service every call thinks for about 9,000 tokens ($0.34 for 60 stories, 190 s), in the first test it hardly did ($0.18, $0.14 for the same batch as one of the run). A blind reader (Opus, `blind.py`, 60 pairs of Cook 17, sides shuffled) liked the thinking version better in 42, the other in 18, and found 4 stories without sense in the other, none in this. So the thinking stays. What decides whether it thinks: not found (four environments tried, all think). The first 8 batches (483 stories, 22 read by chance, `sample.py`): every idea its own, slavers in 9% of the captures, no story over 53 words. "Looks for a company" came too often in the mercs' last sentences: the brief now says to word them in other ways (from batch 13 or so on). Six at once.

## Next

1. **The long stories are rejected** (the designer, 2026-12-30, on the pilot of 20: "the quality isnt great. too long, not interesting. we want something like the one liner of the image"). The bulk run is stopped; its 970 stories are not used. **The short shape** (`lines.py`): a line of 12 to 20 words on who they were in the old job, a small portrait and not an anecdote, with 14 of the pictures' own lines as samples; then a last line of 5 to 12 words. 240 written at low and at medium effort, 29 words on average (was 45 for the story and about 15 for the ending). Claude read about 45 of the medium ones and the same 20 at low: both good, medium a little funnier. The same 20 people with their splashes (`page8.py line1m`): https://claude.ai/artifact/5FbtPXuw48XVZ9cEfQirN1. **Rejected too:** "ok thats also not great. all are 'she used to be x who y'??? are you that uncreative?" The key stays (background, archetype, gender, merc or captive: "archetype is good"). Then: "ok try writing it properly and better, something that is readable". So the standard first: **the same 20 written by hand in this session (`hand20.txt`, plain full sentences, each built in its own way).** The designer: "Yes, these much better. but did you just wrote them without reading what the archetypes are from the core doc? because some like ojou sama makes no snese". True: written from the names. All 20 read against docs/design/archetypes.md and mended (39 to 53 words); the page has them. Found with it: `stories.py` took each archetype's "who" from archetypes-data.json, which is older than the core document for 71 of the 165, and gave the writer nothing else of the entry.
   **One writer for each archetype** (the designer: "one agent per archetype or something. so they know how to roleplay it properly"): `actor.py`. The writer reads the whole entry from archetypes.md, has the 20 as the standard, and writes all 38 backgrounds of that one archetype in one conversation (four turns: merc and captive, woman and man; up to 76 stories a turn, 304 in all), so it sees what it wrote before. First trial `raw/actor/p1`: six archetypes, one turn each. **Result:** 456 stories, all there, 36 to 66 words (about 52), 8 over 62; none in the "was a ... who" form, 148 open with He or She; $0.16 to $0.33 and 76 to 145 s a turn of 76. Claude read 98 by chance: far better than every earlier run, the archetype is plain and shown from several sides. Weak: a few that need a second reading, some a little long, two or three with a young page or "the girl" for a pupil (say adults more firmly in the brief). 20 by chance with splashes by chance (`page9.py`, `tabs.py`), first tab of https://claude.ai/artifact/5FbtPXuw48XVZ9cEfQirN1. **Rejected, for the twists:** "do tehy always have this twist thing? thats bad isnt it rimworld backstory is much simpler. we awim for believability not... this". Cause: the brief asks for one thing that happened and "what came of that", and the samples (now `hand20-twist.txt`) all end on a punchline. RimWorld's own (rimworldwiki.com/wiki/Backstories, read in summary): the job, what the days in it were like, what the person was like at it; hardly ever an incident. The twenty were written again by hand in that way at 49 words ("too long."), then at 24 to 35 (31 on average).
   **ACCEPTED, the quality we want** (D-1103 point 3972): "rimworld backstory is the goal"; "yes good now. pls ave and record ensure this is the quality we want." **The standard is `hand20.txt`.** RimWorld measured (197 texts of rimworldwiki.com/wiki/Backstories): median 32 words, eight in ten between 20 and 46.
   **`actor.py` with this brief,** `raw/actor/p2`: 456 stories, 26 to 43 words, 33 on average, none "was a ... who"; $0.12 and about 50 s a turn of 76. Claude read 72 by chance: plain, believable, the archetype still felt. One fault: the rookie "asked" something in 29 of 76 lines; the brief now has the writer note eight or ten sides of the person and go round them (`p3`, the trial of that, and of a second turn).
   **`p3`, the mended brief:** 532 stories, 25 to 39 words, 33 on average; the rookie's "ask" down to 20 of 76; ojou-sama's second turn (captives) as fresh as the first. "Arrested" ended 15 of 76 of hers, so the brief now caps any one reason (not tried yet). 20 by chance are the first tab of the page. **The designer's go: "sounds fine. go" (2026-12-30); the bulk runs since 20:27** as the service `airaider-stories` (`go_stories.sh`, log `raw/actor/bulk.log`, answers `raw/actor/bulk/`; stop: `systemctl --user stop airaider-stories`; on again: the command in `go_stories.sh`). 20 by chance early to the designer: `python3 page9.py bulk`. 630 turns, about 55 s each, $0.13 to $0.27 a turn (the later turns of a conversation cost more, or the figure adds up over the conversation: not sure), so $80 to $170 and about 2 hours at six at once. It retries, waits at a usage limit and skips what is there. Then the checks below.

## Done and accepted (2026-12-30, D-1103 point 3999: "ok good. save and record.")

- **All 47,880 written** in two hours (20:27 to 22:29), 630 turns, no failure, $112.50; 33 words on average, 24 to 41.
- **Checked by code (`flag.py`):** 671 had a fault (184 in the "was a ... who" form, 64 with somebody not grown up, 378 with a last sentence used three times or more, 48 captives too many "sold" by one archetype) and were written again by their archetype's writer (`remend.py`, $5.63). None is left. Claude read some 500 by chance on the way, one of nearly every archetype at the end, and 22 of the mended: no twist found.
- **Let stand:** brothel keepers and torturers are jobs of the table and are told decently; the lover of a queen is a job too (27 and 42 lines, `?` in `flag.py`).
- **The data:** `final/<Background>.json` (9.6 MB, `pack.py`): `{archetype: {mw|mm|cw|cm: [[job, story, last sentence], ..]}}`. The page with 20 by chance and the twenty by hand: https://claude.ai/artifact/5FbtPXuw48XVZ9cEfQirN1.

## Adding

A new unit needs no story: stories go by archetype, background, gender, and merc or captive; the picture gives only its own line.

1. **The jobs first,** two for each new combination, in `table/jobs/<Background>.json`, by the rules of prompts.md 4d (points 2 to 6). For a new background `jobs.py` plans all of it. For a new archetype there is no script yet: one call that sees the background's jobs with their counts (`readjobs.py`) and gives the archetype its two in each of the 38.
2. **The stories:** `python3 actor.py bulk "the archetype"`. It reads the archetype's entry in archetypes.md and the standard (`hand20.txt`), skips what is there. For a new background the kinds already written must not be written again: give it its own run name with only that background's jobs (`jobs()` in `actor.py`).
3. **Check and mend:** `python3 flag.py`, `python3 remend.py N` (N a new round), read some by chance (`readactor.py bulk`).
4. **Pack:** `python3 pack.py` writes `final/<Background>.json`, what the game takes.
