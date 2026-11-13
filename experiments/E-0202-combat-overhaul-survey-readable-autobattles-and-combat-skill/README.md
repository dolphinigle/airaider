---
id: E-0202
title: Combat overhaul survey: readable autobattles and combat skills that show, 16 games
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How do real games make an auto-resolved fight readable and make a unit's combat kind visibly matter with few skills?
verdict: A unit's kind is one rule you can see, one ability fires from one visible gauge, few skills carry variety as one-rule traits, and readable fights are slow with damage feedback.
decisions: [D-0556]
commit:
---

## Question

The designer asked for a combat overhaul (2026-11-13, verbatim in D-0556): fewer combat skills, one ability per unit, and two problems to solve: the fight is unreadable (Loop Hero is the target), and a skill's shape makes no difference to the player. The research-depth rule asks for a survey of real examples before a design. A result that showed successful games with many damage-only weapon skills would have argued against the collapse to four.

## Setup

One Opus research agent with web access, read-only, 2026-11-13 (88 tool calls). Questions: Loop Hero in depth (screen, classes, stats, enemy abilities); auto-battlers and auto-resolved fights where a unit's kind visibly changes what happens; games with a small attribute-tied set of combat skills and flavour on top; design writing on readable autobattles. Each fact carries a source link, or is marked "(memory)" or "(search summary)". Fandom wikis were read through their MediaWiki API.

The full report is [survey.md](survey.md).

## Result

Games: Loop Hero, Teamfight Tactics, Super Auto Pets, Backpack Battles, The Bazaar, Despot's Game, Mechabellum, AFK Arena, Darkest Dungeon, Battle Brothers, Wildermyth, RimWorld, Kenshi, Dwarf Fortress; plus Fire Emblem and Final Fantasy I for flavour systems.

Patterns (each with its games in survey.md):

1. A unit's kind comes from a rule you can see (summons, reach, which rank it hits), not from a better number: Loop Hero's three classes, Darkest Dungeon, Battle Brothers, Wildermyth.
2. One ability per unit, fired by one visible gauge: Teamfight Tactics (mana bar), Super Auto Pets (trigger), Backpack Battles and The Bazaar (items fill, then fire), Loop Hero (attack bar).
3. Few combat skills, with the weapon carrying the variety as one rule: Battle Brothers (2 attack skills), RimWorld (2 skills, one-number traits), Wildermyth (one rule per weapon family).
4. Per-weapon skills that only scale damage read as the same thing, and players say so: Kenshi, Dwarf Fortress, Despot's Game ("feels more like 6").
5. Flavour traits are one number or one behaviour: RimWorld traits, Darkest Dungeon quirks, Battle Brothers masteries.
6. Enemy abilities are one-line rules with icons: Loop Hero, Super Auto Pets.
7. Readability fixes are slower spells, travel time, standout key units and damage feedback: Riot's Teamfight Tactics dev post; Despot's Game reviews complain about their absence.
8. Random targeting makes spectators blame the fight's AI: Loop Hero, Despot's Game.

Two examples in the brief were wrong and the agent corrected them from the wiki: Loop Hero's vampires do not heal themselves and its skeletons do not shield.

## Verdict

The survey supports the collapse to a few skills, provided each one is a visible rule (pattern 1 and 4), one attack on one visible timer per unit (pattern 2), front-first targeting with no random targets (pattern 8), and a result card with damage per merc (pattern 7). It also supports weapon traits as one visible rule each if they are added (patterns 3 and 5). D-0556 is built on it.
