---
id: D-0861
title: Thrall and captive art: one set per race, gender and top skill, in thrall rags with restraints, temperament in the poses
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0855]
related: [D-0327, D-0428, D-0316]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0358]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0855 gave every captive or thrall one captive-style image, built for the thrall at work and reused for the captive in the pens, and read it as an edit of the merc's own splash with the merc's clothes kept. Brainstorming the concept with the designer on 2026-11-16 changed both halves: how many images there are, and what a thrall wears. Unit art is a fixed set shipped with the game, picked by race, gender and top skill (D-0327, mercs.md), so a thrall image is stock art like a merc's, shared by every thrall who rolls it.

## Decision

The designer's rulings, verbatim (2026-11-16), in the order given:

**The set.** "one for every combination of (race, gender, skill max) but not skill styles like mercs." One thrall set (splash with four faces, and a sprite sheet) per race, gender and top skill: the 17 work skills each, and the four combat skills (Melee, Ranged, Magic, Spirit) once each, not one per fighting style. 9 races x 2 genders x 21 skills = **378 sets** (merc art has 810). Still one image for captive and thrall (D-0855: "one image for both but specifially, its designed for thralls (i.e working) but reused for captives").

**The look.** "rimwrold/kenshi works best for us. so most captive/workers are dressed in similar way, prisoner/thrall clothing. eg collar, rags, etc. it should be customized somewhat with their background/jbo, eg a thrall cook can have apron, etc."
- **Rags, both genders, roughly the same set:** "sleeveless tunic, tunic, shirt, torn shirt, bare chest, bandages, sackcloth, loincloth, shorts, long pants, long shirt, etc are fine. just make them a little rugged or something. sexy is good to for some. ... just dont lock to these". Not locked to race ("it should be up to the table maker. same with job items"); the cut quota is Claude's.
- **Clothing reflects background and job, not temperament:** "for tempermane tyou mainly want their poses not clothing. clothing should reflect background / job instead."
- **A keepsake** from their old life (one small piece, in their old colour): "keepsake is good".
- **Job pieces,** a light touch from the top skill (a cook's apron): "job pieces also good but yea dont over spec it."
- **Colours:** "colours yea we can make rags etc have slight variations." Undyed, varied tones; no shared accent ("shared accent bad").
- **Appeal:** "appeal follow merc rules but there are also the \"subby\" appeal, eg. see Fenrir from tokyo afterschool summoners"; "appeal comes from the usual merc appeal, and some from feelings of power etc, a reversal, etc. but yes absolutely no FETISH gear, we are SFW."

**Temperaments (20),** each from the merc's archetype (the 134 in `v5/src/engine/data/archetypes.json`), shown in the poses and faces: Defiant, Dangerous, Shy, Devoted, Docile, Obsessive, Captured noble ("not used to hardship"), Unruffled, Cheerful survivor, Charmer, Schemer, Enduring, Resigned, Earnest worker, Serene, Dramatic, Cold, Fearful, Resentful, Masochistic ("the ones who ENJOY being a thrall"; "masochistic is fine, rimworld has that trait too"). Claude's mapping of all 134 archetypes is in E-0358's README. Masochistic is drawn as glad of the hard work and proud of the collar, never as arousal; image prompts describe the behaviour, not the word.

**Restraints.**
- Materials: iron, rope, hide, sometimes wood. "change all \"leather\" to \"hide\"": hide is written rough and natural ("a rough rawhide collar, stitched and tied with cord, worn and stained"), tan or brown.
- Weight follows temperament ("agree with weight <> temperament"): light for the tame (collar and plain cuffs), middle for most, heavy for Dangerous, Defiant and Resentful.
- Neck: hide collar, iron collar, collar with chains, collar with broken chains, collar with a ring ("collar with tag plate / runed is too much").
- Wrists and ankles: iron or hide manacles, rope, some with a ring, some with chains.
- Body: chain, rope, hide straps or cloth strips wound round.
- Heavy only, rarely: wooden pieces, a neck-to-ankle piece or a wooden block locking both ankles.
- Props only in sheet poses, never the splash: "for poses you can have them eg hcained to the floor, etc."
- Out (fetish-coded): leashes held by someone, gags, blindfolds, harnesses, spiked or glossy collars, cages for people, brands.

## Consequences

- Thrall art needs its own table (378 rows) and specs, like the merc table; the art lookup for a captive or thrall becomes race, gender and top skill with a combat skill collapsed to its class. mercs.md's unit-art rule changes to say so.
- The concept is tested on E-0358's samples before any table is written; the full set goes on the Batch API only after the designer's go.
- Open: the sheet's 14 boxes for a thrall (work, cell rest, Gladiator attack) and each temperament's poses; the names of the two wooden pieces.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
