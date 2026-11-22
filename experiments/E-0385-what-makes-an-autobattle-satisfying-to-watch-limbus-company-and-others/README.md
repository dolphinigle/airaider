---
id: E-0385
title: What makes an autobattle satisfying to watch (Limbus Company and others)
date: 2026-11-22
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: In games where the player watches the fight rather than plays it (Limbus Company first), what concretely makes the fight satisfying to watch, and which of those techniques fit a v5 fight that takes no input once the quest is sent?
verdict: The watch-only fights people enjoy show a choice made before the fight paying off as it happens, with a few big held moments against many quick small ones; polish cannot invent that. Proposed for v5 (Quest Play v5): Break (only matching hits fill a foe's bar; Broken is the big moment) on top of a tiered rhythm and a word on every rule-touched hit; Limbus-style clashes kept for later.
decisions: [D-1103]
commit:
---

## Question

The designer, 2026-11-22, verbatim: "key concepts to keep: "no input once quest is sent", because we are generating next week behind the scene. -- honestly i think games like Limbus Company also has simple autobattle, but what makes it fun is the fight is satisfying to watch, we are missing that mainly. so its mainly how do we make watching it fun."

The fight's rules are not the target; how it is shown is. Feeds the artifact "Quest Play" (`docs/design/quest-play.artifact.html`).

## Setup

A research agent (Opus) surveys games where watching the fight is the play or a large part of it, Limbus Company first, with sources, and writes `findings.md`: per game the concrete presentation techniques (timing, camera, hit feedback, numbers, sound, clashes, cut-ins, pacing, result screens), then the techniques that recur, then which fit v5's fight (fixed places, one attack on one timer a unit, 2D sprite sheets with attack / face / hurt / idle / walk poses, events already carrying every hit and reason).

## Result

Full report: `findings.md` (12 games, sources, each claim tagged [E] cited or [R] the researcher's reading; several Limbus and HSR pages blocked fetching). The agent could not write files, so the coordinator saved its report verbatim. Mid-run the designer's framing was relayed to it twice: show an effective hit (the fire-on-fire-weak example), and core concepts first, polish later (D-1103 points 9-10).

- **The core idea:** the fight is the payoff of the pre-fight choice, shown as it happens; a few big moments against many small ones.
- **Effective is announced, not implied:** Limbus prints a word on every hit, Pokemon says "super effective" with its own sound, Star Rail shows weakness icons and a toughness bar that ends in a Break.
- **Holding every hit is the conflict:** Darkest Dungeon players mod the zoom out except on crits; hit-stop scales with hit strength (Sakurai, Smash capped at 0.5 s), 2-4 frames for light hits.
- **Element effects are shared overlays,** not unit animation (Pokemon, GBA Fire Emblem): about 5-6 small sheets.
- **Candidates:** C1 Break, C2 clashes, C3 rhythm and arc (presentation only). The researcher's pick and Claude's: C1 on C3.
