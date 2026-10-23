---
id: E-0012
title: Enemy design, Darkest Dungeon model, with combat sims
date: 2026-10-23
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: What enemy system (designs, stars, mods, bosses, level math) makes fights hard but winnable, rewards team design and leveling, and never feels like bullshit, in the spirit of Darkest Dungeon?
verdict: "Decided D-0115 to D-0121: DD foe math (flat hits, HP slope, 15% heal and shield cap, 1.5-pack boss), budget-paid stars and priced mods, boss = frame + one rule that earns its slot, kits dealt to the slot, fixed core roster per family with engine-built packs (3-body halls, 4-rank rooms), engine numbers + AI flavors. Hand playtest dropped by the designer."
decisions: []
commit:
---

## Question

Step 3 of the plan to a playtest (NOW.md). The designer, 2026-10-23: "we want to be as close as possible to darkest dungeon enemies. Fights are hard but winnable and fun. Synergies etc. Nothing feels overly bullshit. Team design / merc leveling is rewarded. … design the enemy system AND also you can tweak balances here and there as needed (eg fixing buffs, removing/adding buffs/debuffs that works, tweaking stuffs that feels overpowered). … we are NOT building the prototype yet, we are still DESIGNING."

Designer's key points: (1) enemies have stars; (2) bosses: a super version of regulars, or something else?; (3) the math: enemy HP vs damage vs levels; (4) a fixed list of designs the AI skins, or not? (experiment); (5) higher-star enemies get mods, like Path of Exile monster mods; (6) player skills can become enemy kits (two-handed foes). Deliverable: an Artifact of suggestions.

What would change our minds: if the sim shows a design choice makes skill (smart vs naive play), team design or level barely matter, or produces spikes no play could answer, it goes.

**Focus (designer, 2026-10-23): "dont forget to FOCUS on the enemy DESIGN principles not specifically on what the enemies are."** The deliverable is the system: how a foe is built, scaled by level, starred, modded, made a boss, and how it behaves, plus the rules that keep fights fair. Concrete foes appear only as examples and sim test data, never as a bestiary. The designer added: "combat design principles in general": the Artifact also states the general combat principles (what makes a fight fair, hard and fun, how both sides' tools should relate), and merc-side tweaks follow from them.

## Plan (flexible: later steps depend on what the sims show)

1. **Goals and research.** Darkest Dungeon enemy design (roles, ranks, kits, stress attacks, numbers by level, bosses, enemy AI, what players call unfair); Path of Exile monster rarity and mods; elites and bosses elsewhere (Slay the Spire intents, Battle Brothers champions). Turn them into goals and measurable targets.
2. **Combat sim.** Mercs at any level from E-0011 `recruit.mjs` + E-0008 level ups + E-0010 skill levels; abilities from E-0007 `baseline.mjs` converted to structured effects; D-0041 combat (4 ranks, speed coins each round, cooldowns, statuses); foes fixed (no flips). Player proxies: naive (default attack), heuristic, and rollout (a skilled player).
3. **Enemy system v1.** The math (foe HP and damage by level), foe designs from player skills, families with twists, stars and mods, bosses. Data, not prose, so the sim runs it.
4. **Experiments, loop until clean.** Batteries over levels, squads, stars, mods, bosses. Fun proxies: win rate on-level, fight length, attrition across a quest, close wins, smart−naive gap (decisions matter), good−random squad gap (team design matters), on-level vs under-level gap (leveling matters). Bullshit detectors: one-round spikes from healthy, stun locks, unwinnable fights, round-1 snowballs, slogs. Find what's wrong, fix (enemy side or merc side), rerun.
5. **Skin lab.** Fixed designs that the AI skins vs AI-composed foes from parts (cross-check E-0003: AI-made mechanics failed).
6. **Artifact of suggestions**, then proposed decisions for the designer.

## Setup

- `research/`: Darkest Dungeon enemies; elites, mods and bosses elsewhere (Path of Exile, Slay the Spire, Battle Brothers).
- `sim/`: a DD line sim (engine, all 267 merc abilities, mercs at any level, naive / heuristic / rollout players, enemy system, T7 detectors, `lab.mjs` CLI; `SCHEMA.md`). `node sim/lab.mjs quest lvl=5 n=300`.
- `design-v1.md`: Claude's draft (principles C1-C11, E1-E10, math, targets T1-T9, experiments X1-X9).
- **Round 1** (`exp/x123`, `x4`, `x5`, `x67`, `x8`): calibration and landing, stars and mods, bosses and intents, kits and packs, merc balance. **Round 2** (`round2-brief.md`; `exp/r1`-`r5`): verified fixes built into the sim, recalibration, support rules, bosses v2, foe rules, AI skin lab (`exp/r5-skin/`, Sonnet writer, Opus blind judge). Every experiment has an adversarial `-verify.md` that reran it on fresh seeds. R3's run agent stopped before writing its record; `exp/r3-verify.md` reran all R3 commands and stands as the R3 record.

## Result

Deliverable: the Artifact of suggestions, https://claude.ai/artifact/53rXcVnWr451C5cYcUajiF (copy: `suggestions.html`). In short:
- **Math:** foe HP = 2.6 × M′(L) (the merc's real best hit), foe hit = 0.25 × (1 + 0.025(L−1)) × mercHP(L), boss 1.15 packs, 15% breather between fights: quest 67-74%, boss 69-75%, regular fight 20% HP / 3.6 rounds, T7 clean at Lv 1-10. Without the slope, quests drift 17 points easier by Lv 10 (merc sustain outgrows HP).
- **Stars:** HP ×1/1.1/1.15/1.25/1.3, damage ×1.15 from 2★, mods 0/0/1/2/3 → threat 1/1.27/1.55/2.0/2.4 (T8 passes; the draft's table gave 4.8×). Budget-paid stars are threat-neutral; on-top stars only as opt-in elites.
- **Mods:** 16 kept with measured prices; Executioner and Splitting cut; Relentless boss-only; ≤ 1 damage mod; sustain in level units; ≤ 1 sustain-or-defense mod and no Vampiric/Riposting on big bodies.
- **Bosses:** frame + one rule (a 5★ elite as boss fails); stun interrupts the shown big move; no last stand; mechanics priced in boss damage (crew 0.65 … core 1.75). No mechanic yet asks for distinct answers in the sim.
- **Foe kits:** dealt from merc skills, safe within ±15%; foe-side class rules (status priced from its ability, area by total, final-hit caps, utility rides on a hit). Spikes come from narrow reach × several attackers, not hit size.
- **Authoring:** AI-composed foes read better (+1.7/5) but break the budget; engine-dealt kits read as noise. Suggested: engine deals a priced menu, AI picks and names (untested).
- **Merc side:** landing on 1 head (D-0069 threshold); support riding on attacks (dead support slots 70% → 10-16%; needs the own-attack form); smaller cooldown-free heals with Dark's stress price; one "takes more" status; a reach card budget; Taunt + Braced.
- Targets: T1, T2, T5, T7, T8 hold; T3 regular win sits at 99% (C3); T4 short at Lv 1-3; T6 fails at Lv 8-10 (late levels worth ×1.09 power); T9 fails as written.

## Verdict

**Designer, 2026-10-23, after the Artifact:** "for your math things does that check out from darkest dungeon design/guides for example? for ai composed foes can you make the engine picks the threat budget, the ai just picks the flavors (eg fire xxx, the "numbers" are not left to the ai, engine decides it?). for all the decisions pls just decide yourself. but rmb: darkest dungeon combat works and we want to model after it if you are unsure. can just model after it." Then: "youre also missing "encounter design", i.e., do we want fix set of monsters? how do ai pick the monsters to put on an encounter? will it always full or can sometimes only 3? etc"

So Claude decides R1-R12 (DD as the tiebreaker) and records them as decisions. **Round 3** (done, `f99ffd5`): DD math check and encounter-design research (`research/dd-encounters-and-math.md`); the decided rules built in; Q1 current vs DD-aligned math; Q2 encounter design (pack sizes, fixed bestiary vs generated vs mash, how monsters are picked, pacing); Q3 bosses v3 and persistent foe synergy; Q4 skin lab v2 (fixed bestiary vs engine kit + AI names vs engine numbers + AI flavors). Each is adversarially verified.

**Designer, 2026-10-24, on Q2's quest odds above the 80% band:** "quests come out as 82-88% wins" is fine. So the quest-win band's upper edge is lifted to about 88% for the encounter structure (3-5 small fights + room fight + boss); quest odds of 82-88% no longer count as a miss.

**Round 3 results → decisions D-0115 to D-0121** (decided-by: claude):
- **Math (Q1):** the DD-aligned math is the default (D-0115). Foe hits are a flat 0.22 × merc HP; foe HP grows 1.5% a level on top of M′, with DD size classes; heals and shields are capped at 15% of the target's max HP; the boss is 1.5 packs with bossDmg 0.8. The verify found boss fights past 12 rounds at Lv 8-10 (2.2-2.8% of fights), but about 40% of them are wins inside a fight sized for 6-10 rounds. The boss line is now 15 rounds. DD's 2-pack boss fails.
- **Encounters (Q2):** each family has a fixed core roster, accepted only if it fills every pack shape. The engine builds every pack. Hallway fights have 3 bodies at 0.85 budget; rooms fill 4 ranks; 2 bodies only with a size-2 unit. A pack has at most one guest family. Memory 2 prevents repeats. One shown, skippable elite room. Two extra hallway fights cost about 5 quest points through attrition. The family moves quest odds 20 points, so there is an intrinsic factor and the family is shown for prep. No corpses: the designer's own D-0041 ruling wins over Q2's "corpses on" (D-0119).
- **Bosses and synergy (Q3):** players now answer telegraphs, but only crew's answer (kill the crew) clears +5 boss win. Hostage fails on the fresh seeds. Every paying answer is a target. Deciding synergy is passive sustain in small packs; auras and active foe support cards don't make kill-first pay (D-0117, D-0118).
- **Authoring (Q4):** engine numbers with AI flavor menus are safe. A fixed bestiary alone reads stale; the answer is a core that gets premise-flavored (D-0120).
- **Still failing:** T4 at Lv 1 (+17 to +24 against the ≥ 30 target); T6 at Lv 10; the shield cap is decided but not yet built into the sim and not recalibrated; the per-family factor isn't calibrated; hostage and countdown need a redesign.

## Next

**Stopped here (designer, 2026-10-24):** "eh i think thats too much. lets stop here for this, record, and save." The hand-played playtest (`sim/play.mjs`) was dropped before it ran; the draft is parked in `wip/` (unverified). Encounters get played in the v4 prototype instead. The balance items under Verdict wait for the balance pass. Next design step: quest design (NOW.md).
