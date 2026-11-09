---
id: E-0103
title: Playable paper mock of the relic forge (Type first, Craftsmanship cost, traits, leanings)
date: 2026-11-07
status: done           # planned | running | done | abandoned
type: playtest         # sim | playtest | lab | judge | research
question: Is the D-0427 forge (Type first, picks that always land and cost Craftsmanship on a bell curve, random traits, Material leanings and currencies) enough decisions and excitement for a rare find?
verdict: Designer played it and judged it workable ("ok looks good. i think this is workable"); accepted as D-0427.
decisions: [D-0427]
commit:                   # no engine code ran; the mock is one HTML file
---

## Question

D-0426 made relics and Materials rare, but a rare drop is not exciting by itself. The designer proposed a Path-of-Exile-style gamble: a found Material is shaped by a forge into a relic. Does a forge made of Type, a Skill quality and a Craftsmanship cost give the player real choices and a reveal worth waiting for, without becoming a chore (E-0098: mass pick tables were a chore; E-0090: rerolls are fun on a bounded base with odds shown and nothing destroyed)? What would change our minds: the picks feeling like one obvious best answer, or the reveal being dull.

## Setup

`forge-mock.html` in this folder (published as a private Artifact, version 3). Browser only, no engine, no seed. Version 1 had a forger and two paid Skill picks; version 2 picked the Type first, dropped the forger for "best relevant skill in the roster", added random traits and a 25% bonus Skill quality; version 3 added Material Skill leanings. All numbers are placeholders: a pick costs half a star of Craftsmanship (second pick one star), an off-affinity Type half a star, a leaning Skill is cheaper, the skill threshold is 2 x base star - 1 with a 10% cost rise per missing level, the spread is 0.35 + 0.1 per aim + 0.04 per missing level, three samples of traits (Sturdy, Gleaming, Blessed, Heirloom, Warding, Storied).

## Result

The designer played versions 1 to 3 and steered it live with rulings, all quoted in D-0427: Craftsmanship is not guaranteed (the usual bell curve, lucky or unlucky), the gambling itself is on the Material (rare currencies act before the forge), forging is the last step, no crafter merc is needed, the forge adds Skill qualities and sometimes a second, random traits add excitement, and Materials lean toward Types and Skills. No number was measured; the question was whether the loop reads as decisions.

## Verdict

Workable for a first build ("ok looks good. i think this is workable. save and record."). Open and left to the balancer: the cost per pick, the spread, the bonus chance, how strong traits are, and whether picks stay real choices once leanings discount them. The design is in design/forge.md.

## Next

Build it (see docs/NOW.md), then a hoarding bench against BT-010 and a playable check in the real game. The captive side (train to a shape) is designed next.
