---
id: E-0592
title: Four Clean Cel midgame screens for the mercenary Hold
date: 2026-12-20
status: done
type: lab
question: Which view of a working mercenary company makes you want to play another week?
verdict: Four complete screen mockups for review. Try the long table as the everyday view and the courtyard for a returning squad.
decisions: []
commit: e3f4cf982
---

## Question

The designer, verbatim, “hmm what i want is a CONCEPT ART of what a fun looking screen is. so i think artstyle should be last. lets just pick clean cel for now. lets get the concept / fun looking screen first.” Keep Clean Cel and try four moments in the same midgame Hold. Is there an inviting place to look first, something happening when you look again and an obvious next move?

## Setup

Four single-frame concepts for a mid-game company. Each prompt holds Clean Cel, Shaded Mini, straight walls and a side-on view. Change the composition, time, scale and activity together to explore the whole screen. The pictures illustrate possible views. They do not reproduce one saved building plan.

From this folder, run `python3 prepare.py` to create the [four prompts](prompts/). Use each verbatim for one built-in Codex subscription call, opaque, text only. Save as `raw/pics/A.png` through `D.png`. For the saved run use `sha256sum -c sources.sha256`. Run `node compose.mjs` then `node board.mjs`. Needs v5 assets and fonts, E-0589 face cuts, Playwright and Chrome. The game interface is a separate HTML/CSS overlay. Original drawings stay untouched. No API spend, separate vision calls, game changes or new rules.

## Result

[Comparison](samples/index.jpg) and [Art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47). Four distinct opaque drawings returned at 1672 × 941 from 1920 × 1080 requests. All four 1920 × 1080 mockups loaded eight images and two fonts each. The outer control groups stayed in frame and did not collide. This checks the layout only. The in-scene people are painted. The three roster faces are game cuts.

| Screen | What draws attention | Action shown |
| --- | --- | --- |
| [A · The long table](samples/A.jpg) | A Mess Hall crowd gathered between active floors | Upgrade the room |
| [B · Homecoming](samples/B.jpg) | A squad crosses the open space between wings | Choose a quest |
| [C · The breakthrough](samples/C.jpg) | A lit shaft leads down to a discovery | Assign a miner |
| [D · Training day](samples/D.jpg) | Two sparring mercs fill the selected room | Choose a trainee |

## Verdict

Awaiting the designer. A is the proposed everyday camera and B the return from a quest. C explores the appeal of expanding below ground. D explores a close view of an individual room. The week, counts, selections and actions are illustrative. The mockups do not test actual modular placement, animation, data density or interactive controls. Follow the preferred concept through the opening and late game before reviewing the finish.
