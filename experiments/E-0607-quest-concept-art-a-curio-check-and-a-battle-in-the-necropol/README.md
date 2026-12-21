---
id: E-0607
title: Quest concept art: a curio check and a battle in the Necropolis, particles painted in
date: 2026-12-22
status: running
type: lab
question: Do a curio check and a fight in one quest place read as a show, with their particle effects painted in?
verdict:
decisions: [D-1103]
commit:
---

## Question

Pt 1918: the designer starts quest concept art on a new page, two pictures first, a curio and a battle, with particle effects painted in as needed. Do they read as one place, one squad, and a show (the goal in [presentation.md](../../docs/design/presentation.md): you can name the place; every merc visibly counts)?

## Setup

- **Place:** the Necropolis from [locations.json](../../v5/src/engine/data/locations.json) (Ruins × Skeletons, plains). Curio: the Tomb street's Bone-and-shield barricade (a Barrier, the Gate hazard), opened by Spirit ("snuff the grave-light in the skulls"). Fight: the Mausoleum row against three skeleton warriors. Dusk, mist.
- **Squad:** three mercs of the mixed company, all invented here: an orc axeman, a catfolk archer (human-skinned, pt rule), a human priestess (the checker).
- **Prompts:** `prompts/Q1.txt` (curio) and `prompts/Q2.txt` (battle), the style and stage lines of E-0601 (the accepted Sky Isles, pt 1829), no lettering anywhere: on-screen feedback is health bars and the check's gauge only.
- **Method (E-0606's):** two zero-context Opus prompt readers before a draw; `draw.sh <id>` on the Codex subscription (opaque 1920 × 1080 asked); Haiku reads after, with a figure-by-figure age check; no crosses, no text.

## Result

Page: [Quest concept art](https://claude.ai/artifact/5Wi1xdTFkGcrPEXomZgMrp), tab "Round 1: a curio and a battle" (`page.py` builds it from `raw/page/rounds.json`; shell from E-0602's page). Finals: [curio](samples/curio.jpg) (`raw/pics/Q1n.png`), [battle](samples/battle.jpg) (`raw/pics/Q2n.png`), 1672 × 941 opaque.

- **Readers** (two zero-context Opus): crosses at the bone tops and dome finials, the battle's "clear gap" against the axe landing, skeleton scale against the super-deformed mercs, the arrow's two moments, the split skull fires; all folded in (positions as fractions, a lintel beam, domes ending in stone balls, five skulls 2 out / 1 guttering / 2 burning, the skeletons in the mercs' style).
- **Draws:** Q1 and Q2 in about 2.3 min each on the Codex sub.
- **Haiku reads:** Q1 7/10, Q2 6/10; no crosses, no text. The catfolk archer read young in both (round face, small frame): redrawn by an edit (Q1e, Q2e; the battle's arrow streak also tied to her bow), merged back by `merge.py` (8% and 11% of the frame). Then the priestess read borderline in both and the battle's 8-point charm could read as a cross: redrawn by Q1f, Q2f (late thirties, as tall as the archer, a sunflower-rayed disc), merged (9%, 6%).
- **Final reads:** every figure an adult in both; no crosses, text or seams. Q1 7/10 (the orc's feet a little high); Q2 6/10 (the axe arc, the arrow streak and the gold glow compete).

## Verdict

Shown to the designer; waiting for the verdict.

## Next

The designer's read of round 1: the amount of painted effects, the interface without lettering, and which quest moments follow.
