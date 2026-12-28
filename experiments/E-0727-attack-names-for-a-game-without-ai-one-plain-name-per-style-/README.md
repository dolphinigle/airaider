---
id: E-0727
title: Attack names for a game without AI: one plain name per style and attack
date: 2026-12-28
status: abandoned         # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do whole plain names, one call a fighting style, read better than the two dealt parts of E-0479, and are there enough of them?
verdict: Not needed. v5 already has names for all 29 styles (E-0479) and v6 uses them as they are (D-1103 point 3596)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer dropped the personality front word (D-1103 point 3568; FT-107): an attack has one plain name for the style and what the attack does. Which names, and how many are needed?

## Setup

`names.py "Magic/Frost" ...`: one Opus call a style on the subscription (effort medium), with the style, its class's kinds of attack in the game's own words (`ABILITY_WORDS`), and the first 60 of each old list (`move-actions.json`) as raw material. It answers 12 to 20 names a kind, best first, no name twice in a style. Only the kinds a class is really dealt (`foes.json` `mercPools`): Melee 13, Ranged 9, Magic 11, Spirit 14, so 350 pairs of style and kind, not the 841 of E-0479.

`front-words.json`: ten words for each of the seven bonuses that change what an attack does (Poisonous, Leeching, Stunning, Weakening, Strengthening, Berserking, Executioner). *Claude's:* the bonuses that only make it stronger or faster give no word ("Breakneck Freeze Ray" told nothing), and a kind that already does it gets none.

## Result

Pilot, four styles, 33 s in all, no cost: Frost 151 names, Bow 132, Two-handed heavy 171, Holy 203; about a third taken from the old lists. In `names/`. All 29 styles come to about 4,700. The designer's ok on samples of the four: point 3594.

## Verdict

Stopped after four styles (point 3596): v5's names, about 100 for each style and kind of attack, go into v6 as they are. The 657 names in `names/` and `front-words.json` are not used.
