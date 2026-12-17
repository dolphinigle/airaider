---
id: D-1114
title: Quest places and the ruled checks built: a LOCATION, one weather and an hour a quest; rooms by hosts; curios by prize and hazard kind; the hazard effects derived
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-24
decided-by: claude        # implementation of the designer's rulings (D-1103 points 153-158, 206-249, 287-289); the choices below are Claude's
supersedes: []
amends: []
superseded-by:
evidence: [E-0398]
sources: []
---

## Context

D-1103 point 289, the designer, verbatim: "(1) check effect yes it was finished planned no? build them." and "(4) up to u. but yea gently shfting is good." The quest presentation (points 287-289) puts each quest at a place: a LOCATION (location type × enemy type) with its rooms and curios, all designed and drawn in E-0398. The engine's checks were still the old placeholder (`data/checks.ts`: library, heal and shrine prizes, one HP deterrent). This record lists how the engine builds the ruled design and the choices the record left to Claude.

## Decision

**The data.** `v5/scripts/port-locations.mjs` ports E-0398's `curios/out/*/*.json` and `curios/input.json`, with the weather kinds of `docs/design/particles.js`, into `v5/src/engine/data/locations.json`: per location type its weather kinds and each enemy type's leaning (1-3); per LOCATION its name, its image folder (`dir`), its rooms (name, slug, hosts, curio types, cover) and its curios (name, slug, curio type, holds, skills, size, form). The slugs mirror E-0398 `bulk.mjs` / `bulk.py`, so `/loc/<dir>/cut/room-<slug>.png` and `curio-<slug>-closed|open.png` find the images (the art in /home/irvan/airaider-assets/locations, v5/public/loc). The script fails loudly if a LOCATION lacks a held kind, a curio a room, or a boss room. Slavers are in the data, not in `foes.json` (point 245), so their LOCATIONs are never dealt yet.

**The place (points 155, 247-249).** `Quest.place = { locationType, location, weather, hour }`, dealt with the card. The location type is weighted by the enemy type's leaning on the card's rng. The LOCATION is that pair's. The weather is ONE kind for the whole quest, evenly over the type's kinds with clear among them. The hour is 0-23. Weather and hour are hashed from the card, presentation only, so they draw no rng. A quest event's weather wins over the deal (point 248). Claude's mapping: Foul Weather a storm, Dread Fog fog, Blood Moon a clear night starting at 22:00.

**The rooms (points 221, 289).** Each node gets `room` (a room slug), hashed from the card. Every room is used once while another fits:
- the boss room (hosting the boss fight) for the last fight (easy's lone elite fight too) and the treasure after it;
- each check, a room hosting a curio of its curio's type;
- each other fight, a room hosting fights.

**The reward check (points 153-156, 212, 215, 217).** The prize is the quest's most valuable piece worth at most 40% of the budget (`P.quest.prizeCap`), else 30% of the budget in gold. Claude's reading: the cap applies to every piece, as points 212 and the page say ("a skill check prize is at most 40%"). Then its kind (gold, lootbox, recruit, captive, material, goods, item), then a curio of the LOCATION that holds it. Where several hold it, the check lean picks one at random among those with a skill the squad answers best. Then the skill comes from that curio's own skills by the lean. The check node keeps `place` (the curio's name) and gets `curio` (its slug).

**The hazards (points 210-217, 220).** Each hazard's kind is dealt first:
- a Gate on hard and nightmare at 15% (`checkFailChance`, now the Gate's deal share);
- a Wound at 15% (`woundShare`);
- the rest evenly over Healing, Injure, Strengthen and Weaken.

Healing needs a fight before it, which every hazard has (easy has no hazards). Then a curio holding that kind (an unused one first), then its skill by the lean. Claude's: a Gate whose best skill the board's squad passes under `gateMinChance` (50%) is dealt again as another kind, the built guard, so a Gate stays answerable.

h = 0.5 / 0.75 / 1.0 on medium / hard / nightmare (`hazardH`), rolled evenly ±0.1 (`hazardRoll`). The node stores the h it applies: `hazard` and `h`.

**The effects, derived as E-0398 sections 2-3 (s = `P.foes.fightShare` 15%):**
- Injure: a fail costs every living merc h × s of its max HP (never below 1 HP).
- Healing: its fight before gets `extra` h (the foes' HP × (1 + h), the same damage a second, so the fight deals (1 + h) × s). A pass heals h × s of the squad's total max HP. Claude's: "the most hurt first" means the lowest share of max HP filled to full, then the next.
- Strengthen: its next fight gets `extra` h, and a pass sets `Run.buff` × (1 + h).
- Weaken: a fail sets `Run.buff` ÷ (1 + h).
- `Run.buff` multiplies the squad's hit and damage a second (as the Whetstone does) for the next fight, then clears.
- Gate: a fail ends the quest.
- Wound: a fail gives a plain injury at the quest's star (point 220). Claude's: the injury goes to the merc who tried; the point names no merc.

**Next to the boss** (a Strengthen or Weaken whose next fight is the boss's), h is converted by the edge's closed form (`bossShare`):
- At the plain line's state entering the boss (`fight/edge.ts state`), S = Σ (n − j + 1) h_j.
- S′ is the same after every merc loses h × s.
- 1 + h′ = S ÷ S′. Claude's: the exact ratio form, where the page wrote "about × 0.18", the linear reading.
- At 3 mercs and 2 fights: h 0.5 → 0.097, h 1 → 0.214.

Injure and Healing need no conversion, since their HP is h × s wherever they sit.

**Two built choices:**
- The shown odds (`playOut`) read every check as passed, so a Strengthen's buff and a Healing's heal act there. The pass is the balanced quest, and the run's own pending buff carries into `restOfRun`.
- A hand-built check node with no `hazard` reads as a Gate when it `ends`, else an Injure at h 1 (today's 15%), so old tests keep their meaning.

**Text UI and AI (points 179, 221).**
- The CLI card shows `place:` (the LOCATION, its type, the weather and the hour) and each node with its room. A hazard shows its kind and effect, and a boosted fight its extra foe HP.
- The run screen shows the place, the next room and a pending damage factor.
- Each node's log line names its room; a check's line names its curio and hazard.
- The quest card call's `Place:` is the LOCATION's name.
- The run calls get `Weather:` (when not clear), each step's `room "…"`, the curio, and what the check is for and what rides on it.
- Prompt words (`wc -w` of the rendered files): quest 239, run 261, run-after 420.
- Two zero-context Opus reads were made. Fixed: the purpose of a check ("to get past it", "to win the prize there"), "a/an" before the skill, room names quoted, and the examples given rooms. The other points they raised predate this change and are left: the foe names read as role tags, the stars on injuries, the unnamed prize, and the atoms that can name a weather.

## Consequences

- `docs/design/quests.md` ("A quest plays at a place", "Every check is a curio", "Every other check is a hazard", checklist 12) and `balance.md` R101 are rewritten to the built rules. Section 6's point 6 is settled, and point 7 notes the cap.
- New fields for the UI:
  - `Quest.place`;
  - on nodes: `room`, `extra` (fights), and `curio`, `hazard`, `h` (checks);
  - `Run.buff`;
  - on `CheckResult`: `curio`, `room`, `hazard`, `h`, `effect`, `healed`, `buff`, `injury`;
  - on `NodeFacts`: `hazard`, `injury`;
  - on `RunReq`: `weather`, plus `room` and `hazard` on its nodes.
- Every board deals differently (an rng draw for the location type and the hazards), so the WP golden file is regenerated.
- Hazards on medium and hard now cost less than the old deterrent (h 0.5 / 0.75 of a normal fight, against 1.0). Boons add foe HP that a pass returns. Not benched (economy: pen and paper, AGENTS.md). The designer's playtest is the check.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
