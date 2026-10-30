---
id: E-0030
title: v5 merc generation: do rolled starred skills plus an AI pick make keepable, coherent mercs
date: 2026-10-30
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With D-0298 as ruled (a rolled count of starred skills, stars by a merc-star-shifted distribution, 0/1/2 battle skills, one AI pick from one deal plus one random skill), are low-star mercs keepable and the AI-picked sets coherent but not samey?
verdict: The AI-picked sets are coherent and the random skill becomes character, not noise; but a narrow star spread makes a 1★ merc never hold a 3★ skill (an auto-dismiss again), and minimum-star skills clash with the AI's order.
decisions: [D-0298]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-10-30: "test first." and "just do small experimetn or pen-and-paper it with ahiku/sonnet") wants the merc rules checked before moving on. Wrong if a low star is still an auto-dismiss (the designer's objection to stars as a budget), if the AI's sets all look alike, or if the random skill reads as noise.

## Setup

- `gen.mjs` (Node, seeded mulberry32): rolls a merc by D-0298. Claude's working numbers: starred-skill count 2–7 (10/20/25/25/15/5%, merc star ignored, combat one slot); battle skills 0/1/2 at 50/10/40%; each slot's star = merc star + an offset (A: −1 15%, −½ 20%, 0 30%, +½ 20%, +1 10%, +1½ 5%; B, `TAIL=1`: the same with a tail up to +3), at least 1½★; attributes on v4's bell curve; one wild skill completely random; the deal is 2 × the AI's picks, filtered by the best star's minimum. Claude's working skill list in the script (6 universal, 13 special with some minimum stars, D-0296's 14 battle skills).
- `node gen.mjs stats` (20,000 mercs per merc star; `samples/stats-A.txt`, `stats-B.txt`); `node gen.mjs deals 1 8` (`samples/deals.jsonl`, one merc each at 1, 1½, 2, 2½, 3, 3½, 4, 5★).
- The AI pick: `prompt.md` rendered per merc (`samples/prompts.txt`); Sonnet as the cheap-model proxy, one agent answering the 8 prompts separately (`samples/picks.txt`). `python3 render.py` hands out the rolled stars in the AI's order (`samples/cards.txt`).

## Result

**Stars (A):** a 1★ merc's best skill averages 1.9★ and is never 3★ or more; 2★ reaches 3★ in 52%. With B's tail, a 1★ holds a 3★+ skill 18% of the time (4★+ 2%), 2★ 58%; 3★ and up barely change.

**AI picks (8 mercs):** every set reads as one person, and the AI follows attributes (INT 14 → Research, CHA 12 → Performance and Leadership). **The random skill becomes the character's hook**, not noise: Doctor made #1 "a field medic", Mining made #6 "a charming ex-miner", Construction made #8 "a master builder", Lore made #4 "a scholar of old lore" who brawls and prays. Repeats: Research 3 of 8, Crafting 3, Leadership 2.

```
#4 merc 2.5★  A sturdy, clumsy-footed scholar of old lore who brawls and prays his way through trouble and mends tools in his spare time.
   STR 12  DEX 6  INT 8  CHA 7  CON 13
   Combat: Unarmed 4★, Holy Magic 3★
   Starred: Lore 4★ (random), Crafting 2★
#7 merc 4★    A frail but silver-tongued haggler who keeps old stories in his head and a pot on the fire.
   Starred: Lore 5★, Cooking 4★, Negotiation 4★ (random)
```

**Minimum stars vs the AI's order:** two of 8 mercs had a minimum-star pick (Lore, Engineering) ranked below a skill that took the only star high enough. Letting minimum-star skills claim stars first took a 2★ "builder"'s top star off Construction; swapping the pick out (render.py now) loses the AI's choice. An engine matter.

**Combat:** 2 of the 8 can fight (50% expected); half of all recruits have no battle skill.

## Verdict

**The pick works:** one AI pick from one deal gives coherent people, and the designer's completely random skill is the best part: the AI builds the character around it. **The star spread needs a tail up** (B: a 1★ holds a 3★+ skill 18% of the time), or a low star is an auto-dismiss again. **Minimum stars need an engine rule** (Claude's to pick: deal a minimum-star skill only when a spare star meets it). Untested: the real model (gpt-6-luna), and whether a 1★ with one good skill is kept in play.
