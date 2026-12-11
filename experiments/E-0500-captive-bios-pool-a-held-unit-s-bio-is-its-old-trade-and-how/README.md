---
id: E-0500
title: captive bios pool: a held unit's bio is its old trade and how it was taken
date: 2026-12-11
status: done
type: lab
question: Does a dealt pool of captive bios, keyed by background, give a held unit a bio that reads as a prisoner's, for the AI's example and the AI-off text?
verdict: Yes; 28 backgrounds × 100 (Knight 81) read as prisoners' bios ending at the capture, wired as the card call's example and the AI-off bio (D-1103 point 1399)
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-11): thralls' bios "feels like its merc bio instead of thrall (eg dockside bruiser who came seeking the company's fame and found a place among its fighters"????)". The play folder's call log shows the card call wrote held units as free mercs (no word of capture; a merc bio example), e.g. "A former herbalist monk, dragged hooded from a castle cell, now eager to put his brews and blessings to use." D-1103 point 1399 makes the card a prisoner's; the samples SOP (docs/design/samples.md) wants a pool keyed by what changes the text (the background) as the example and the offline text. A pool whose lines read as merc bios, or say how the captive feels now (the disposition is the player's to change), would fail.

## Setup

`tools/pools/specs.mts` spec `captive-bios` (28 backgrounds from the game's data, 120 asked, 100 kept a key, 8-24 words, begins "A"/"An", no gendered pronouns). From `v5`: `npx tsx ../tools/pools.mts write captive-bios --first --tag p1 --nothink` (the pilot, Soldier, read in full), then `write captive-bios --nothink` and `merge captive-bios` into `v5/src/engine/data/pools/captive-bios.json`. Sonnet through the local claude CLI, thinking off. Raw answers in `raw/` (gitignored).

## Result

28 keys written, 113-119 kept of 120 asked a key by the code checks; 100 merged a key, Knight 81. About 1,127 tokens in and 3,700-4,400 out a key, ~45 s each (Sonnet, thinking off, the subscription). The pilot key (Soldier) was read in full and kept as written; a spread of 30 across keys read for cringe: plain and specific, the capture varied (a raid, a debt sale, a rival's hand-over, a slave market, a wreck, found hiding), none says how they feel now. A few lean wry ("the jewels shown to creditors proved to be empty air"); kept.

Samples: "A pikeman from a border garrison, run down in the barley fields after the line broke at dawn." / "A billhook soldier handed over by their own officer in exchange for safe passage through the valley." / "An apprentice furrier, traded to the company by trappers in exchange for a mule and two sacks of oats." / "A village priest who buried the dead of both armies, seized by a captain who called it treason." / "A freed ore sorter accused of theft by a foreman and turned over to the company in place of a fine."

A zero-context reader of the rendered card prompt (`v5/test/prompts/recruit-captive.txt`) read the bio as a prisoner's backstory ending at the capture, with nothing about how they talk; it flagged that the dealt example shares the trade (a preacher for a priest), so its shape may be copied: measure on the next log audit.

## Verdict

A background-keyed captive bio pool fixes the merc-style thrall bio at its root (the card call never knew it wrote a prisoner) and gives the offline game a written bio; wired in D-1103 point 1399.

## Next

The log audit after the next playtest: copies of the dealt bio's shape (samples.md section 5).
