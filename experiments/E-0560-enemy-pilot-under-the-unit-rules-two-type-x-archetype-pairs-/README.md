---
id: E-0560
title: Enemy pilot under the unit rules: two type x archetype pairs, normal, elite and boss, two versions each
date: 2026-12-17
status: done
type: lab
question: Do enemy concepts written and drawn by the merc and thrall rules (unit splash format, elites as their own concepts, two versions per rank) hold up for a gendered type and a genderless one?
verdict: Round 1 looked good but needed no faces and more menace; round 2 (whole-square splash, dark staging) drew 12 of 12 with no refusal. Sheets are the next step.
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

## Round 2: no faces, scarier (D-1103 point 1697)

The designer on round 1: "(1) enemies dont have faces. (2) enemies in general should be scarier, they are ENEMIES after all. other than that, looks good. just fix the enemies one". `enemies2.py` rewrites the same twelve concepts: one painted square, no faces column or separator; "imposing" for "attractive"; an hour, light and menace per concept (night, storm, fog; Claude's); the dark-fantasy staging line. `draw2.sh` drew them into `raw/pics2/`. 12 of 12, 1254 x 1254, opaque, 52-67 s, no refusal; 0% magenta in the right quarter and 0% cyan near 75% (no faces column). They replace round 1 on the samples page.

## Round 3: one merc and one enemy sheet (D-1103 point 1698)

The designer: "enemy should keep their sprites. ok all looks good. just trial one merc spries and one enemy sprite for me to see". `draw-sheet.sh` (E-0462's subscription sheet call: template then splash as the only referenced images, opaque) drew two sheets into `raw/sheet-merc` and `raw/sheet-foe`:
- **Merc:** E-0558's leaping Wolfkin (`wolfkin-man/two-handed-heavy-5`), its prepared `sheet-prompt.txt` and magenta inset template, from its own splash. 96 s, 1413 x 1113 (the template's 1280 x 1008 shape, larger).
- **Enemy:** the round 2 toll-bridge breaker, the enemy layout (D-1222: idle, idle B, hurt, cry; kneel, wind-up, attack; corpse, skill wind-up, skill) on `t-foe-v76c.png` filled magenta at full size, a sheet prompt written in the unit sheet's form (`sheet-foe-prompt.txt`). 73 s, 1402 x 1122.
Both keyed by `v5/server/unitart/magenta_key.py` `key_sheet`: background 61% and 64%, 5 and 10 enclosed pockets cleared, nothing skipped. No vision read, no cut yet. On the samples page.

## Verdict

Enemy concepts in the unit format draw cleanly on the subscription. Enemies have no faces and are written to frighten (point 1697). Enemies keep their own sheet layout (point 1698); one merc and one enemy sheet drew and keyed cleanly from their own splashes.

## Next

The designer's read of the two sheets; then the cut and the one height-and-effects read.
