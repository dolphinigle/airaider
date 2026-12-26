# Brief: write every line, except those for each curio

For the one agent responsible for all of it (the designer, 2026-12-26: "a subagent entirely responsible for writing the archetype texts EXCEPT curio. they should follow the usual way of doing that ie variety checks, makes sense etc"). Not started.

## Read first, in this order

1. [archetypes.md](../../docs/design/archetypes.md): the top (how to use an entry, the rules) and "The writing to-do" (what to write, the keys). Then six or seven entries of different kinds.
2. [prompts.md](../../docs/design/prompts.md) Part 1 and Part 2 sections 2, 3 and 5. Part 3 for the tone.
3. E-0673 README, "START HERE: the bulk" to "The bulk, done", and its `quests.py`, `checks.py`, `run.sh`: 34,226 short texts written and checked this way, 0.9% written again. **This is the usual way; copy its method.**
4. This folder: `lines.txt` (every moment, with a sample in three voices), `counts.json`. E-0680 README (Prestige: a tried writer, `prestigeCheers` in `tools/pools/specs.mts`, `FAME` for what each tier means).

## What is written

`lines.txt`, all of it, for the 165 archetypes and the 30 thrall dispositions that speak; one small shared set of muffles for the two gagged ones. Its flags: `m` mercs only, `t` thralls only, `+` new in v6, `1` one line instead of five; "-" where nobody speaks. **At a curio, one line** (points 2787, 2801: one for each gender), said at every curio, a placeholder until FT-140 (mark it `placeholder` in the finished files): it fits a chest, a person and an animal, any skill and any chance, and says nothing of how it will go. It is heard often, so it is the plainest of all. Nothing else for curios (FT-140).

The samples in `lines.txt` are Claude's and show the shape. They are not lines for the game: no line of them, and none of the six in an entry, is used again.

## What a line must be

- **The voice first:** the entry from `tools/pools/archetypes.json` (`voiceOf`) goes into every call whole. A reader who knows the archetypes can tell who speaks. Signature words in about one line in three.
- **It makes sense:** true of every case under its key, and understood by somebody who sees only that line. Nothing that may not have happened, no thing that may not be there.
- **Plain spoken words**, 3 to 14, one or two short sentences. No game words, no numbers from the game, no advice to the player. British spelling. Safe for work; adults.
- **Everything is split by the speaker's gender** (point 2801): a man's set and a woman's set of every moment, comments too, each written for that man or that woman, no line in both. Same archetype, same way of talking; other thoughts, other lives, other teasing, and what a man or a woman of this kind would truly say. The gender may be heard ("a man like me") where it comes naturally: not in every line, never a cliché of men or women, nothing invented to prove it.
- **No gender where it isn't known.** `{n}` stands for the other person's name ("Torv" in the samples), and the line says no he, she, husband or wife of them, nor of an enemy's leader (the samples do; the lines may not).
- **Own lines are about the skill or style, in the archetype's voice:** a cook speaks of pots, an archer of the wind. A man's and a woman's set are not the same lines twice.
- **Thralls** know they are thralls: never ask to be freed, never talk of pay, no gear on them named, no crafted lines. The line is said by them at their place (a cell, their work, the squad).

## How

1. **Writer:** a script in this folder, resumable, waiting out a usage limit, at most four calls at once, on the Claude subscription (local `claude` CLI, `--nothink`; Sonnet, as prompts.md says; if the trial reads flat, try Opus on the same keys and compare). One archetype a call for a group of moments, so the writer sees its own set. Each call gets the group's moments with "when", the entry, and the archetype's worn openings and phrases so far. **Not the samples of `lines.txt`** (one example becomes the output).
2. **Trial:** eight hard voices (onee-san, outsider, brainwashed, empty one, ancient one, tsundere, coward, bard) and three thralls (Cheerful survivor, Oathbound, one of the Broken kind), every group of moments, own lines for three skills and two styles. Read it yourself. Fix the class of a fault, never the line; run again until it reads as finished writing.
3. **Stop and report** about 40 lines picked at random by code, with the numbers. The main session shows them to the designer. The bulk starts on their word.
4. **Checks by code, on all of it:** every key filled; length; digits; game words; gender words; spelling; the spoken-line filters (see that they don't drop "Ara, ara" or the outsider's English); same or nearly the same line anywhere, also across archetypes; no opening above 4% and no four-word phrase above 1% of a voice.
5. **A cold reader on every line** (Sonnet since point 2849; Opus in the trial; low, no context but the entry and the moment, in batches, with planted wrong lines to see that it notices): does it make sense at that moment, is it this voice, does it fit every case under the key. What fails is written again and read again until nothing fails.
6. **Order:** Prestige, own lines, the week and the paper, quests (setting out, lands, foes, bosses, after a fight, coming home, the curio line), answers.
7. **Out:** raw answers in `raw/` (it links to airaider-data); the finished lines as `final/<archetype>.json`, by moment, by gender, own lines by skill too. Not wired into v5.

## Limits

- Four cores: scripts under `nice`, no browser. No OpenAI. Claude agents on Opus.
- Work only in `/mnt/work/airaider/5`, in this folder; other files only as named here. No messages to other sessions.
- Commit at each finished step (AGENTS.md; `node tools/rec.mjs index` and `check` first), keep this folder's README "START HERE" true so another can take over, one lesson line in findings.md at the end.

About 750,000 lines (points 2801, 2806, 2858): 2,010 for each gender of a merc archetype, 1,884 for a thrall's. The time: from the trial's own speed.
