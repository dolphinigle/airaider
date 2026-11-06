---
id: E-0087
title: Crafting system research: fun systems, divisions and shopfront versus requests
date: 2026-11-06
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: What fun, replayable crafting system with several divisions (smithing, cooking, tailoring, alchemy and so on) fits a 15-minute weekly turn loop, and should it have a shopfront or be requests only?
verdict: Crafting fun comes from dealt materials, a crafter-set ceiling, previewed odds and one bounded gamble; divisions differ by output and uncertainty; no shopfront in v1; gold needs a repeatable sink, led by crafting costs and a trader calendar
decisions: [D-0392, D-0393]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-0392) wants the forging path widened into crafting with several divisions, each with its own kind of material, and asks first for a fun core system, then whether a shopfront or request-only selling suits it. This is the critical next step. We ask: which crafting mechanics in games make players want to craft again, how do games differentiate divisions beyond renaming, and when does a player shop beat commissions? A fun system plus a clear division scheme and a shopfront verdict would end the research; if nothing fits a weekly turn loop we revert to the current one-roll forge.

## Setup

Four research agents (Opus), two at a time, each writing a notes file in `notes/`; Claude reads the notes and the repo's current design, then writes the synthesis and a proposed decision. No game code, no model calls beyond web search, no simulations.
- **A:** crafting systems with material properties, combination and discovery (what makes them fun).
- **B:** crafting divisions/professions across games (how they differ in mechanics, not names).
- **C:** shopfront versus commissions: shop sims and commission systems; fit to a weekly turn loop.
- **E:** census of highly rated crafting games (no factory games).
- **F:** what makes gold valuable and sinks wanted.
- **G:** Song of Syx and other games' balance principles.
- **D:** weekly/turn-based and management-sim crafting specifically: cadence, queues, decisions per turn, and the failure modes (chore, solved recipes, spreadsheets).

**Judging criteria (designer, 2026-11-06):** "the core of this game is "squad building" after all and "turn based rimworld"". Every candidate system is tested on: (1) does it make who crafts matter (skill, talent, traits), (2) does it feed squad building (gear, mods or consumables that shape a merc or the squad), (3) does it read as colonist work at a workstation (quality from the worker, bills), (4) is it a weekly, text-playable decision. Agent E additionally surveys highly rated crafting games beyond A–D (no factory games).

**Designer, 2026-11-06 (verbatim):** "not just that, it should ask what makes crafting games fun for example. i think most of it has to do with gold and how valuable gold is. this game should have an obvious gold sink per se." Agent F researches gold value and sinks in crafting and shop games; the synthesis must answer "what does the gold buy, and why would the player want it?" for every crafting feature.

**Designer, same day (verbatim):** "like in rimworld you can buy expensive stuffs from trader which motivates player to collect gold". The aspirational trader stock pattern (things you cannot easily make, on a visible schedule) is part of agents C and F and of the synthesis; it must be checked against E-0013 C2 (a premium merchant nobody needed failed) and E-0044.

**Designer, same day (verbatim):** "i think a key point is probably we need a repeatable gold sink." Our sinks are mostly one-time (build, upgrade) plus wages; every crafting proposal must say what gold it consumes each week and why the player wants to keep spending.

**Designer, same day (verbatim):** "same should investigate what others, ESPECIALLYS ONG OF SYX do for balance / balance principles". Agent G researches Song of Syx's balance principles and other management games' sinks, goals and pressure.

## Result

Seven notes in `notes/` (A fun mechanics, B divisions, C shop versus commission, E census of 27 highly rated crafting games, F gold value and sinks, G Song of Syx and other balance principles; D was folded in). Synthesis and proposal: [D-0393](../../docs/decisions/D-0393-craft-at-a-workbench-where-the-crafter-sets-the-ceiling-with.md).

- **Fun mechanics (A, E):** printed material properties, a crafter-set ceiling (slots, inheritance, fumble tolerance), previewed odds, one chosen bounded gamble, persistent discovery, aimed output. Execution minigames fail in a text UI and wear out.
- **Divisions (B):** distinct by output consumer and uncertainty type; Cooking and Alchemy, and Tailoring and Smithing, risk collapsing into each other.
- **Shopfront (C):** chores and a faucet only; commissions plus an aspirational trader fit a weekly loop.
- **Gold (F, G):** gold is valuable when it buys what nothing else buys, repeatedly. RimWorld's trader works through scarcity and visit windows. Song of Syx: labour as the value unit, same ceiling with different peaks, a runaway income source is a bug.

## Verdict

Proposed in D-0393: a shared Workbench loop, divisions starting with Smithing then Cooking, Alchemy and Tailoring, no shopfront in v1, crafting costs plus a trader calendar as the repeatable sink. Untested; the bench cannot judge the trader sink, so a hand playtest is needed.
