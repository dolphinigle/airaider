---
id: E-0516
title: Event concepts: the full list, 2,000+ by family, with variations
date: 2026-12-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the full event list, 2,000+ concepts by family across the stars with variations, be written to the design rules (points 1483-1503) and fill the rough draft's gaps?
verdict: Yes: 2,159 concepts (1,026 / 468 / 264 / 221 / 180), 43% variations, 62% good, pictures a third each, 0 rule problems by the checker; on tab 10 for the designer's read
decisions: [D-1261]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-13, after tab 9's framework: "ok looks decent. so we want double the size you have, so the easiest ist to make several have two variations. ok i think ill trust u with this. go ahead and create the table detailing the concepts for all events." Then: "once done let me know, then give me the $ estimate for generating their images. no need for a separate vision check on those images".

E-0515's rough list (1,027) was written star by star and left gaps (pairs, mercs and thralls only at 1★; buildings from 2★; quests stop at 3★; Needs not at 1★; Unknowns only 4-5★). This list is concepts only (point 1502): the pictures, AI instructions and offline texts are derived later. It would change our minds if the writers could not keep to the rules at this size (triggers outside game data, two units in one place, effects off the reward list) or if variations read as copies.

## Setup

`BRIEF.md` (the writers' brief, verbatim) and `PARTS.md` (the six parts and their targets). Six background Opus agents, three at a time, each given the brief plus its part's lines, wrote `list/pA.jsonl` .. `pF.jsonl`, starting from E-0515's rough list for their families. `check.py` checks every concept (fields, at most three triggers, reward rows on the list, banned trigger words, variant parents, duplicate titles) and prints the counts. `build10.py` builds tab 10 of the events artifact (claude.ai/artifact/EDLhaFJEoCsA2x2Ky4Rm9a): the summary, the guaranteed events, the image cost and the filterable table.

## Result

2,159 concepts, 0 problems by `check.py`:

| Family | 1★ | 2★ | 3★ | 4★ | 5★ | All |
|---|---|---|---|---|---|---|
| The company: mood and work | 92 | 20 | 21 | 30 | 25 | 188 |
| One unit | 265 | 90 | 40 | 15 | 20 | 430 |
| Pairs and relationships | 209 | 62 | 26 | 10 | 0 | 307 |
| Mercs and thralls | 120 | 51 | 25 | 15 | 0 | 211 |
| Gifts by story | 120 | 60 | 15 | 25 | 25 | 245 |
| Buildings, seasons and biomes | 100 | 50 | 30 | 10 | 0 | 190 |
| Needs | 60 | 33 | 28 | 25 | 20 | 166 |
| Items and potions | 0 | 40 | 21 | 25 | 10 | 96 |
| Factions | 20 | 20 | 21 | 20 | 20 | 101 |
| Quests | 20 | 21 | 15 | 16 | 20 | 92 |
| Unknowns and recruits | 20 | 21 | 22 | 30 | 40 | 133 |

929 variations (43%: 432 rungs, 306 trigger, 191 mirrors); 62% good; pictures 754 slice, 767 middle, 638 hot (hot is lower in Mercs and thralls and Unknowns: a thrall or captive is never the hot one, an Unknown's look is never fixed); 11 guaranteed (the engine's four key events, the Reliquary, the first thrall, the first year, the first Hard and Nightmare wins, Talk of the Town, the tenth merc). Pictures: 8,636 (4 each), about $141 direct at this session's gpt-image medium price ($0.0163) or $70 on the Batch API; no vision check (the designer: "no need for a separate vision check on those images").

The writers' open points (for the designer's read): a battle item is never stocked (D-0993), so its stories give its goods; the 2★ Skill XP items are sized as growing gifts, under a real item's worth; a potion a star under the tier's is worth about 9% at Lv 9, under the 3★ band; the row 16 items have fixed stars; thrall dreads priced as a merc need's week; "the tenth merc" and a lesson's Trainer being a thrall read data outside the written trigger list; the favour price (row 24) is still owed.

- **The triggers in game (D-1103 point 1573):** `why.py` copies each event's authored `triggers` (list/, derive/) verbatim to `v5/src/engine/data/pools/event-why.json`; the engine fills the cast and realms (fire.ts `whyLine`) and the paper prints them under the event's line as "Why: …".

## Verdict

The full list can be written to the rules at this size with variations, and fills E-0515's gaps (every family spans the stars its effects reach; Needs from 1★; Unknowns at every star). Next: the designer reads tab 10; then the derive pass (AI descriptions, the four offline texts, the picture prompts) and the pictures on the Batch API.

## Pictures: the full run

D-1103 point 1540 (the designer: "do the image gen in the background and backfill them once done"). A placeholder-quality backfill: no per-image checks, no re-rolls.

- **Prompts:** `python3 pics/prompts_all.py` writes `pics/prompts-all/<ID>-t<k>.txt` (8,628: the 2,157 events in `v5/src/engine/data/events-list.json`, four takes each; GI-142 and NE-063 were dropped) in the round-5 form (points 1511-1512): the frame, the take's scene from `takes/cNN.jsonl` verbatim, the beastfolk rule, the people line by tone, the style line, the style reference. k is the take's index + 1 in events-list.json's `takes` (checked against each take's genders), so the engine's `img/events/<ID>-t<k>.webp` is that take. `prompts-all/queue.txt` is the order: 1★ first to 5★, an event's four takes together. The folder is gitignored (rebuild it with the script).
- **Run:** `pics/launch-all.sh [WORKERS]` (default 3) starts detached; each worker takes the next undrawn take, draws it with `draw.sh` (Codex on the ChatGPT plan, `PROMPTS=prompts-all`) into `pics/raw/<ID>.png` and converts it at once (`convert.py`) to `~/airaider/assets/v5/public/img/events/<ID>.webp` (1536x1024 kept, webp quality 90), which every working folder links (`tools/assets.txt`); every 200 new pictures the assets repo commits and pushes that folder. A draw starts only when the Codex draws on the machine (other sessions' peak over the last 2 minutes plus ours) stay at 3 or fewer (`MAX_TOTAL`); the subscription's cap (`limit-monitor.py` reads the refusal's reset) pauses every worker to the reset; under 12 GB free disk pauses too; a take that fails 3 times (not counting the cap) is left out (`pics/raw/fails/`).
- **Watch:** `pics/launch-all.sh status`; the log is `pics/raw/launch-all.log`.
- **Stop:** `touch pics/raw/launch-all.stop` (the workers finish their draw and quit), or `kill <PID>` with the first line of `pics/raw/launch-all.pid` (the launcher stops its workers and their draws).
- **Resume:** run `pics/launch-all.sh` again: a take whose png or webp exists is skipped, a png with no webp is converted first.
- The first round's sample pictures (unsuffixed names that would collide with the full run's ids) moved to `pics/raw/round1/`.
- **Redraws on the designer's word** (`pics/prompts-fix/<ID>.txt`: the take's prompt plus one line, "Correct anatomy: every person has exactly two arms and two hands, each arm clearly joined to its own shoulder."; `PROMPTS=prompts-fix ./draw.sh ID && python3 convert.py ID`; the old png and webp kept in `pics/raw/redraw-old/`): 2026-12-15 UN-188-t1 (The Hammock, the men's take; the designer: "pls change/fix yar net rest male/male art -- the catkin has there arms") and UN-427-t1 (The Thieving Quartermaster, the men's take; "empty store rooms male/male image should be fixed, three arms").
