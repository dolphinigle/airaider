---
id: E-0560
title: Enemy pilot under the unit rules: two type x archetype pairs, normal, elite and boss, two versions each
date: 2026-12-17
status: done
type: lab
question: Do enemy concepts written and drawn by the merc and thrall rules (unit splash format, elites as their own concepts, two versions per rank) hold up for a gendered type and a genderless one?
verdict: All 12 splashes drew on the first try, opaque, no refusal; the look waits on the designer's eye on the Art rules and samples page. Sheets are the next step.
decisions: [D-1103]
commit: b10a3e90d
---

## Question

D-1103 point 1693: "enemies should follow the same rules for merc/thrall, including rules for how to draw / conceptualize the sprites and splashes for bosses. in particular, ELITES shoulc be a DIFFERNT CONCEPT, not the base neemy with helemet etc. ultimately we want two variations per enemy type x archetype, a male/female variation if appropriate or just wo versions for those without gender (eg spiders)". Point 1695: "next pls pilot some enemies too."

## Setup

- Two pairs from `docs/design/enemy-concepts-data.json`: **Bandits x Heavyweight** (gendered: a man and a woman at each rank) and **Insects x Rogue** (no gender: two different creatures at each rank). Six concepts each: normal x2, elite x2, boss x2. Each elite is its own idea (a warden who freed his prisoners and swings an anchor; a bell-ringer turned bandit; a trapdoor spider; a dragonfly lancer), never the normal one with armour added.
- `enemies.py` writes each in the unit splash format (`../E-0559-*/write2.py`: the E-0557 format, the G style line, splash plus four faces, opaque). Every enemy gets a splash, bosses and normals alike, so that its sprite sheet can later be drawn from its own splash (the only reference image allowed, point 1693). Enemy additions: "an enemy the player fights: cool, dangerous and striking to look at, never goofy" (point 276); the fourth face is plain "shocked", not comic; creatures get head-and-shoulders portraits (Claude's adaptations, flagged).
- A Haiku cold read of all 16 prompts (with E-0559 round 2) caught the comic face against "never goofy", human-chest portraits for creatures, face cues showing legs and wings outside the crop, an anchor's reach too long for the panel, a kit/pose mismatch on the gallows beam; all fixed.
- `draw.sh`: E-0553's `codex exec` call, three at a time.

## Result

12 of 12 drew, 1254 x 1254, opaque, 63-182 s each, no refusal. Code checks only. On the [Art rules and samples](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR) page, Enemies section.

## Verdict

Enemy concepts in the unit format draw cleanly on the subscription. Open for the designer: whether normal and elite enemies keep four faces (they never speak today), and whether the enemy sheet keeps its own layout (cry, kneel, corpse, cast) or moves to the unit sheet.

## Next

The designer's read; then one sprite sheet per rank drawn from its splash.
