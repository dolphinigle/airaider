---
id: E-0468
title: quest writing v6: sense audit of the live runs, battle moments for the commentary, prompt fixes
date: 2026-12-06
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which classes of quest text make no literal sense in the designer's live game, and which prompt or dealt-data fixes (with the battle moments the designer asked for) remove them on the Haiku stand-in?
verdict: Nine of the eleven nonsense classes came from what the engine dealt, not the prompt; dealing the curio's action, the foe's art and in-world stakes took the check nonsense from 6 to 0 a blind 18-run set, and the dealt battle moments were remarked on 23 of 25 times; the prize goods still mismatch (designer's call)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-07, D-1103 point 1154): "for quest dialogue also allow mercs to comment if someone took multiple enemies in one hit, or if their ward absorbed damage on their behalf, etc (engine should feed a random one to the ai or somethig based on how the battle went. basically better commentary)" and "pls find the todo to improve quest conversations / dialogues overall and do that overnight with my feedback above"; after the compact: "we want to get the PROMPT QUALITY to v6 -- that is, we want to optimize what we tell the ai, and improve theq uality of overall ai writing. this includes dialogues etc. v5 dialgoues are fine, but the quest ones in particular often comments or things that make no sense etc." The todo is FT-074 ("talk the purse down, talking a purse?"; foes misgendered).

The ground truth is the designer's own log (`v5/saves/ai-calls.jsonl` in the play folder): 1,098 quest-run calls and 1,786 board calls written by gpt-6-luna as they played. If the nonsense comes from what we deal the model (a curio, a skill and a prize dealt apart; stat lines as facts), the fix is the dealt input; if it comes from the wording, the prompt. A fix counts when a Haiku re-run of the same requests drops that class and a zero-context Opus reader parses the new prompt.

## Setup

- **The live audit:** `audit/dump-runs.py` and `audit/dump-boards.py` read the designer's own call log (`~/airaider/1/v5/saves/ai-calls.jsonl`, gpt-6-luna) into `raw/runs-250.txt` (the last 250 quest-run calls) and `raw/boards-120.txt` (423 cards). A fresh Opus agent read them and grouped every line a player would stop at by cause: `audit/findings-live.md`.
- **Moments probe:** `probe-moments.mts` and `probe-facts.mts` (run from v5) play 60-150 quests on new games and count each kind of moment and the fact lines.
- **Curio actions:** `curio-acts/run.mts` (Opus through the local claude CLI, 90 calls of four LOCATIONs) writes an action for each of the 10,848 curio x skill pairs and the goods each goods curio could hold; `merge` makes `curio-acts/curio-acts.json`, which `v5/scripts/port-locations.mjs` ports into `locations.json` (`acts`). Raw answers in `raw/acts/`.
- **Before/after lab:** `lab.mts <label> <n> <first seed>` plays whole new games on the Haiku stand-in (recruits, abilities and board written, then card `seed % 3` departed with its squad filled and its run call written), logging every call to `raw/<label>/calls.jsonl`. "before" ran on commit aad1e10d9 (a worktree), seeds 101-118; "after" on the working folder with this experiment's changes, the same seeds (before the last two wording trims: "Says things like this at the fort" and a longer standout line); "after2" seeds 201-230 on the final wording.
- **Cold read:** `coldread/dump.mts` renders full prompts; a zero-context Opus agent read four (`coldread/report-1.md`).
- **Blind judge:** `judge/X-*` and `judge/Y-*` are the before and after outputs under a hidden key (`judge/key.json`); a fresh Opus agent counted the audit's classes in each.

## Result

**The live audit** (`audit/findings-live.md`; 250 runs and 423 cards of the designer's own games, gpt-6-luna). Ranked by how often a player meets them: (1) a check's action that cannot be done to its thing, 42% of runs ("I can talk this purse loose"; 35 of 39 talking skills on an object); (2) a prize that cannot come from its thing, 33% (milk from a tool cart); (3) card scenery that does not belong to the place, 7% of hooks, echoed in 16% of runs (a scarecrow in a sewer); (4) stats said back on the way home, 9% (14 of 17 self topics went wrong); (5) "Elite" said, 10%; (6) foe genders from the name, never the art (all 11 pronouns); (7) boss words that clash with the foe (a plant "Matron", an insect "Knight"), 24% of bosses; (8) a raid given a random place and a date; (9) engine grammar ("getting past the on top of the crates", "a haul of Wolfkin Tribes favour"); (10) fort sample lines copied, 4%; (11) coined curio words read as names. Nine of the eleven come from the dealt data.

**Moments probe** (`probe-moments.mts`, 151 fights, new games): one blow on two or more foes 25% of fights, a crit 38%, a crit that fells 5%, a DoT finishing a foe 6%, a ward on an ally 3% (starting abilities; more in play). Dealt only in won fights: about one won fight in five has one at the start of a game, 25 of 30 runs in round after2.

**Cold read** (`coldread/report-1.md`): the action and the moments were understood; it took "(a woman)" on a plant boss for a human, "ward" for a person in care, and could not tell the moment from the other facts on its line. All three were changed (he/she, "shielded", "standout moment:").

**Blind judge, 18 runs before vs after on the same seeds** (the after before the last wording trims; key in `judge/key.json`, after = X):

| class | before | after |
|---|---|---|
| 1 check action makes no sense | 6 | 0 |
| 2 prize cannot come from the thing | 4 | 8 |
| 3 scenery off the place (cards) | 4 | 0 |
| 4 stat said back | 7 | 7 |
| 5 engine words (runs) | 2 | 0 |
| 6 pronoun or name clash | 2 | 1 |
| 7 fort lines copied | 2 | 2 |
| 8 other nonsense | 8 (+2 cards) | 5 |
| standout moments remarked | (none dealt) | 6 of 6 |

The judge: "X makes more sense: its checks come with a purpose... Y has six [talking-to-objects lines]... X's battle commentary is clearly better." Class 2 rose because the action names the thing more plainly (water from a vine's grapes). The cards' rarity words ("a common relic") are the drop line's own and were left.

**After the judge** the stat words left the facts and topics ("hit the foes hardest", "stood in front and took the blows"), way-home topics come only from the fights the call shows (two topics had credited the wrong merc or a blow nobody saw), and foe looks dropped the art's real-world words ("Chinese falchion acolyte"). Round after3 (the same 18 seeds, final wording): no stat said on the way home; three in-fight "hit hardest" lines remain, said as speech.

**Samples:** `samples/checks.md` (21 checks, the same quests before and after) and `samples/moments.md` (25 moments and the bubbles after them, 23 remarked).

## Verdict

The quest text's nonsense is mostly dealt, not written: the model was handed a skill with no action, a foe with no look, stats as facts and scenery from nowhere, and filled the gap. Dealing the curio's action (D-1103 point 1158), the foe's art (point 1156), in-world stakes (point 1157) and one battle moment a fight (point 1155) fixes it at the source, with the prompt's own rules nearly unchanged. Open for the designer: deal a goods prize from what its curio could hold (the goods lists are written in `curio-acts/curio-acts.json`; a location's goods curios cover T1 goods 98%, T2 88%, T3 74%, T4 33%, so a fallback is needed), which changes which goods quests drop and goes on the Production Chains page first.

## Next

- The designer's call on the prize goods (above).
- Class 11 (coined curio names read as people's names, "Welcome aboard, little Skinbeat!") and the one-merc squad told "Stay close" are left.
- The real game's model (gpt-6-luna) has not run the new prompts yet: read the designer's next live runs in the call log for the same classes.
