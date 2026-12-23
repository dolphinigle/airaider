---
id: E-0626
title: Splash and faces drawn for every race but the dragonkin, on the Codex subscription
date: 2026-12-23
status: running
type: lab
question: Do all 4,345 agreed splash prompts draw on the Codex subscription, and how many are refused or faulty?
verdict:                  # one line, filled in when done: the answer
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

## Next

When it is done: the Haiku review of the pillory pictures (E-0625 `stocks.json`, `see.py stock`), the refused ones and the uncut faces listed for the designer, a page to look through them.

Then message the folder 3 session (E-0627) with what is done and what is still open: it merges both sets of pictures (relayed by it from the designer, 2026-12-23: "once /4/ is finished, we'll have you merge everything instead").
