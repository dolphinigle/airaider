---
id: D-0855
title: One captive-style image per person, designed for thralls at work and reused for captives in the pens
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
related: [D-0316, D-0428]
superseded-by: D-0861     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Captives and thralls are rolled like mercs and today reuse a merc's unit art row (splash and sprite sheet), so a captive in the pens poses with a weapon they no longer have and a thrall at a Job looks like a hired merc; only a face border marks them. The captive/thrall art test was proposed on 2026-11-16, shelved for the human races rework (D-0817, D-0818), and resumed the same night once the four races' unit art was in the Batch run (E-0354). Asked who should get a separate captive-style image (thralls only, one image for both, or two images), the designer chose one image for both, built for the thrall.

## Decision

The designer, verbatim (2026-11-16): **"one image for both but specifially, its designed for thralls (i.e working) but reused for captives."**

- Each person who becomes a captive or thrall gets **one** captive-style image set (splash with four faces, and a sprite sheet), in place of the merc's.
- It is **designed for the thrall**: the person at work under Terror (a Job's work poses, resting in the cell, a Gladiator fight for the attack frames).
- **A captive in the pens shows the same image**, and it carries on unchanged when the captive is upgraded to a thrall.
- Content (the designer, earlier the same day): "just not specifically fetishy like dildos. things like restraints, collar etc are usual rpg stuff no?" Collars, cuffs, shackles and chains mark status; fetish gear is out; poses are ordinary RPG captive and worker poses, the person as attractive as any merc, the restraint not the point of the picture.
- Claude's reading, to test: the image is an edit of the person's own merc splash (same face, body, hair and colours; weapon and armour off; own clothes kept), and the four faces are captive states (cowed, defiant, resigned, loyal) in place of the merc's moods.

## Consequences

- One image per person, generated when the player keeps the captive (D-0316), not a second when the thrall upgrade is bought.
- Sample test next (9 people from E-0354's run s3, direct, about $0.60), then a Batch set if the designer approves.
- The engine needs a per-unit art switch: a captive or thrall shows its captive-style set instead of its merc row.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
