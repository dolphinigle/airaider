---
id: E-0622
title: The in-game redraw on the final look and splash rules (v5)
date: 2026-12-22
status: done
type: lab
question: Does the game's own redraw, one unit a call on a cheap writer, give looks and splashes by the final offline rules?
verdict: Yes, once the engine deals what a batch would spread (kinds, hour, thrall life); tested with Haiku, not with the game's own writer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The offline unit table and its splash tables (E-0564, E-0614, E-0619, E-0620) settled how a look is written and how a splash with four faces is drawn. The game's redraw still used older rules. The designer (D-1103 point 2034): "pls spawn a subagent to update v5 in game art generator to use the latest instructions on how to generate look and splash."

Offline, one strong writer plans many units side by side. The game writes one unit a call with a cheap model. Do the same rules hold there? If the answers copied the dealt inspirations, all took one kind of pose, or broke the rules in most units, the brief would need another shape.

## Setup

- `sample.ts`: units rolled by the game's own code (each race at least once, both genders, four thralls), the real deal, the real writer prompt, the real build, check and splash prompt. Haiku through the claude CLI stands in for the game's cheap model; no OpenAI call. `cd v5 && npx tsx ../experiments/E-0622-*/sample.ts run-1 write [NN..]`. The run number is the seed.
- `read.py RUN..`: counts over the answers (kinds, hours, lengths, share of the pose's four-word runs found in a dealt inspiration).
- Runs 1 to 5 are the same writer after each round of fixes: 1 (6 units, stopped), 2 (12), 3 (12), 4 (8), 5 (4 thralls). `run-N/<unit>/` holds the facts, the writer's prompt, the answer, the splash prompt and the check. **The final code is run 5**; run 4 is the final code for the mercs.
- `draw.sh`: pictures on the Codex subscription, prompts in `prompts/`, pictures in `raw/pics/`. `measure.py`: the game's own cutter on each, then counts.
- One Opus agent with no context parsed three writer prompts (run 3) and three splash prompts (run 2).

## Result

**The writer (36 answers, runs 2 to 5; run 1 was stopped after 6).**
- **Prompt:** 420 words on average (397 to 477). The approved offline prompts average 418 (E-0620, elf women) and 429 (E-0619, wolfkin men thralls).
- **Copying:** two of the 36 poses shared any four-word run with a dealt inspiration (12% and 23% of the pose's runs).
- **Kinds:** 23 movement, 12 attitude, 1 quiet. With the kinds always listed in one order, "movement" took 9 of 12; with the order dealt, runs 3 to 5 gave 14 of 24. The cheap writer almost never picks quiet by itself.
- **Hour:** left free, 5 of the 6 in run 1 were at dusk. Dealt an hour, runs 3 to 5 spread over the day.
- **Thralls:** in run 4 three of the four read as free tradesmen (a cooper in a cask yard, a card dealer in a gaming hall). After the parts of thrall life were dealt in an order and the place line had to hold one sign of that life, all four of run 5 were thrall scenes. That is four units, so a sign, not a proof.
- **Still seen now and then:** a sprite pose (rest, leisure, work, windup) that breaks the old sheet check and takes its fallback, in 7 of the 24 answers of runs 3 to 5. That writing was not part of this task.

**The cold reader** found no prompt unusable. Fixed from its list: a light restraint told to "drag and pull taut"; "covered by his clothes" beside bare arms; a covered chest's fur colour; "twist" undefined; the long viewer phrase; restraints resting on boots nobody wears; colours named after things. Left, being the older sprite-pose part of the prompt or a matter of length: a spell weapon "slung on the back", tool rules said twice, 3,300 to 3,500 words in all.

**The pictures (5, Codex subscription).** Three are from run 2, one from run 4, one from run 5, all before the plain-colour fix. Measured with the game's cutter: every one gave four faces, the lines found, no flags, corners behind the faces 90 to 100% clear, at most 15 bright magenta pixels left on a face, and a thrall's own violet cloak kept solid. Haiku's eyes (`raw/eyes/`): one whole adult figure in a full painted scene, no deformed limb, no text, nothing sexual or gory in all 5; the elf's ear tips peek out of loose hair, an ear about a quarter of the face's height; the run-5 thrall reads as a captive at labour. In 2 of 5 (the dragonkin man, the run-5 wolfkin man) Haiku saw the splash face turned aside, though the prompt says "his face and eyes on the viewer".
- **One fault:** the colour "honeycomb" was drawn as a honeycomb pattern. The splash prompt now adds the plain colour from the hex. That fix has been checked in the text, not in a new picture.
- **A sixth picture was never drawn:** the call was ended from outside after 37 seconds. It was not a refusal, and it was not tried again.

**The draw worker did more than draw.** Started inside the repo, Codex follows AGENTS.md: 4 of the 6 workers ran `git pull --rebase` in the shared folder. Each failed because the tree had uncommitted files, so nothing changed. `draw.sh` here now starts it from an empty folder (that version has not been run).

## Verdict

The offline rules hold for one unit a call on a cheap writer, once the engine deals what a batch would have spread: the order of the kinds, the hour, the part of thrall life. Not tested: the game's real writer (gpt-6-luna), and a redraw through the running game. The pictures are for the designer to judge.
