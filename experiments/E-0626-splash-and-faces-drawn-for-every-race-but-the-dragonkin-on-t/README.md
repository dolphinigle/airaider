---
id: E-0626
title: Splash and faces drawn for every race but the dragonkin, on the Codex subscription
date: 2026-12-23
status: done
type: lab
question: Do all 4,345 agreed splash prompts draw on the Codex subscription, and how many are refused or faulty?
verdict: 'Yes: 4,866 of 4,879 drawn (the table''s 5,482 less the 603 large-bulge men of E-0627), 13 refused by the filter (0.3%) and held, every face cut, no pillory with a wrong limb.'
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer's go (D-1103 point 2066): draw the splash and faces of every race but the dragonkin (they joined the same day), in the background, on the Codex subscription.

## Setup

- `build.py`: the prompts of 16 tables, then all 18, from the finished lines (E-0614, E-0619, E-0620) into `/mnt/work/airaider-splash/prompts/TABLE/ID.txt`, with checks. 4,345 to draw, then 535 dragonkin on their approval (4,880); 603 large-bulge men are left out (one, the stone-axe warlord, was drawn without the bulge line): listed in [not-drawn-large-bulge.md](not-drawn-large-bulge.md) (as data `held.json`); the designer takes them to another session. The 14 approved dragon pictures of E-0625 were copied in, not drawn again.
- `run.py`: `nohup python3 -B run.py 6 > /mnt/work/airaider-splash/run.log &`; `python3 run.py state` counts. **Safe to stop (`touch /mnt/work/airaider-splash/STOP`, delete it before a new start) and to start again:** it draws only what is missing. First every table's first looks, then the second ones. A usage limit waits 20 minutes and goes on; a refusal is written down and never tried again; another failure is tried three times. Never the paid API.
- Out: `pics/` as drawn, `keyed/` with the faces cut, `log.jsonl`, `logs/` for failures. Codex's own second copy of each picture is removed after a byte-for-byte match.

- `bolder.py` (D-1103 point 2068): twenty women's outfits rewritten as ten bikinis and ten bare-legged leotards, in the table and the splash lines; exactly those 20 prompts changed. `bold-*.txt`: the women shown on the page's "Boldest women" tab.
- `first.txt` in the data folder is read before every picture, so ids can jump the queue without stopping the run.

## RESUMED 2026-12-23 (the designer: "resume until token ran out then tell me and ill upgrade")

Started again with `resume.sh`, 2,287 left. At the usage limit: tell the designer at once. The run waits 20 minutes and tries again by itself, so after the upgrade nothing needs restarting (same ChatGPT account).

**Wolfkin, dragonkin and catkin on hold (the designer, the same day: "pls pause image gneeration on wolfkin, dragonkin, and catkin").** The six tables are named in `/mnt/work/airaider-splash/paused.txt`, which `run.py` reads before every picture: take a name out to draw it again (if the run has ended, `bash resume.sh`). At the hold: 834 of 1,604 drawn, 1 refused, 769 left (wolfkin 267 and 263, dragonkin 288 and 247, catkin 279 and 259). The other twelve tables go on, 1,506 left. Why: "theres an issue with how the races for those are not skewed properly"; the designer will come back with a conclusion. Do not draw or rewrite these tables before that. **Then (point 2081): the wolfkin and catkin WOMEN draw again;** on hold are the men of all three and the dragonkin women. The dragonkin women wait for the other session's new tails and scales (point 2083).

## Paused 2026-12-23 14:39 (the designer: "pls pause and record the progress. we are running out of codex tokens.")

**2,584 of 4,880 drawn, 9 refused, 2,287 left**, about 210 an hour, so about 11 hours more. No usage limit was hit; every face cut. Every table is 48 to 58% done (mercs and thralls alike), since the run takes each table's first looks first.

**To go on, only on the designer's word:** `bash resume.sh` in this folder (it checks the disk, the ChatGPT login and that no run is going, keeps the log, removes the STOP file and starts six at once). It draws only what is missing. Checked while paused, without drawing: 2,287 queued, no broken or half pictures, every face cut, Codex logged in. Then start a background wait for the end, a usage limit, or 40 refusals. Fewer than six at once only slows the spending. The folder 3 run (E-0627) is paused too, at 327 of 602, and is restarted from its own session.

**Refused (held, not reworded):** sexual: westerner-woman/dark-1, westerner-woman/spirit-nature-2, easterner-woman/intimidation-2, wolfkin-woman/thrall-alchemy-2; violence: easterner-man/thrall-alchemy-1, northerner-man/crossbow-1, orc-man/crossbow-2; violence and sexual: easterner-woman/thrall-intimidation-1; violence and self-harm: northerner-man/thrall-doctor-2.

The folder 3 session (E-0627, same subscription) was told of the pause and not to merge yet.

## Pillory review (done early, 2026-12-23)

Haiku read all 24 captives in a pillory or wrist board that this run draws (`see.py stock`, three reads each); the other seven of `stocks.json` are held men. No extra arms or hands. Two were redrawn because their pose line set the board down on something ("the plank resting on the bed's edge", "leaning against the wall"), which takes it off the captive: `northerner-woman/thrall-doctor-4` now wears cuffs and a chain (table too); `northerner-woman/thrall-leadership-2` still has the board across her chest, wrists through it, and is kept. **A pose line never rests the board on anything.**

## Next

When it is done: the refused ones and the uncut faces listed for the designer, a page to look through them.

Then message the folder 3 session (E-0627) with what is done and what is still open: it merges both sets of pictures (relayed by it from the designer, 2026-12-23: "once /4/ is finished, we'll have you merge everything instead").

## Where it stands (2026-12-23, evening)

- **Nothing is on hold** (`paused.txt` is empty). `first.txt` puts the catkin, wolfkin and dragonkin men first (the designer waits for them); the dragonkin women (296 left; eight approved samples kept) and the other races follow.
- Recast and approved: catkin men E-0629, wolfkin men E-0630, dragonkin women E-0631, dragonkin men E-0632 (89 finished dragonkin men whose colour stayed keep their old plain thick tail; the designer was offered a redraw).
- Old pictures of everyone redrawn are in `/mnt/work/airaider-splash/redo/`.
- To start again after a stop: `bash resume.sh`; `python3 -B run.py state` counts. At the Codex limit tell the designer; the run retries every 20 minutes by itself.
- **When the men are drawn:** tell the designer and make a page of them. **When all is drawn:** list the refused ones (10 so far, held, never reworded) and uncut faces, a page to look through, close this record, then tell the folder 3 session (E-0627, the 603 large-bulge men) that it may merge.

**One picture replaced (point 2145, 2026-12-23).** `wolfkin-man/two-handed-heavy-5` is now Brec Heathflank's sheet from the designer's game, 1024 x 1024 (the run's are 1254), already transparent; `pics/` has it on magenta. The drawn one is kept in `/mnt/work/airaider-splash/replaced/`. `wolfkin-woman/thrall-animal-handling-2` was drawn again from the same prompt on 2026-12-24 (the designer, E-0646: her sprite sheet kept being refused); the first is there too.

## Finished 2026-12-24 03:29

**4,866 of 4,879 drawn, 13 refused, no face left uncut,** 215 to 225 an hour on the ChatGPT subscription.

- **Refused (held, never reworded), four more than at the pause:** violence: catkin-man/thrall-intimidation-1, westerner-woman/unarmed-4; sexual: easterner-man/spirit-unorthodox-4, wolfkin-woman/thrall-magic-4. The designer can have them tried once more with the same prompts.
- **Pillories:** Haiku read all 34 captives in a pillory, stock or wrist board (three reads each): two arms and two hands on every one. In doubt: easterner-man/thrall-melee-1, whose neck may not go through the board (all three reads).
- **Page for the designer:** three random ones a race and gender and the refused (`page.py`): https://claude.ai/artifact/Bw2srccn4HpA2tfV99Doc3
- No other picture was looked at (the designer: no vision on the first pass; a check for three arms and the like comes nearer the release).
- **Merged by folder 3 (E-0627, `merge.py`):** all v6 splashes are in `/mnt/work/airaider-splash-v6/` (pics, keyed, prompts; `merged.json` names each source), 5,469 of 5,482. A later redraw goes into this run's `pics/` and `keyed/`, then `merge.py` runs again.
