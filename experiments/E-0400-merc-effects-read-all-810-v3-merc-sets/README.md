---
id: E-0400
title: Merc effects read, all 810 v3 merc sets
date: 2026-11-24
status: done
type: lab
question: Does the Unit Effects read (E-0399's tools/fx-read.py, the skill as the hint) give every v3 merc set usable points, items, glow circles and arcs?
verdict: "Every merc set has its effects read ($6.27); a quarter (ranged and casting) have no attack arc, their effect is the projectile"
decisions: [D-1103]
commit:
---

## Question

The designer, D-1103 point 271: "While were doing enemh design you should ask haiku to work on all the merc for particles too." E-0399 read 12 merc sets by hand; this reads all 810 merc sets (the 378 thrall sets were not asked) so every merc has its `.fx.json` for the effects system. What would change our minds: many sets flagged or with no attack arc, which would point at a prompt or hint fix before the enemy sheets are read the same way.

## Setup

- `python3 run.py` (this folder): for each race-gender folder in `v5/public/img/units/`, every v3 merc skill set (`v5/src/web/unit-art.json` `v3`, keys without `thrall`) through `tools/fx-read.py` on the merc layout (two montages, 12 frames), 4 reads at a time, Haiku through the Claude CLI (subscription; about $0.007 a set at API rates, about $5.70 in all).
- The hint: `a <race> <gender> mercenary, <the skill's weapon line>` from the `HINT` table in `run.py` (for example bow: "an archer: a bow (launcher)"; animal-companion: "fights beside an animal companion (the animal is a companion item)").
- Out: `reads/<race-gender>/<skill>.fx.json` and an overlay contact sheet for the designer's gallery (`-overlay.jpg`, not committed); each `.fx.json` is copied beside the set's frames as `v5/public/img/units/<race-gender>/<skill>.fx.json`.
- Resumes: a set with a read is skipped. Claude does not look at the overlays one by one (AGENTS.md: never read many images); the counts below come from the reads' own code checks.

## Result

Done 2026-11-24: all 810 v3 merc sets read (18 race-gender groups × 45 skills; 12 frames each), $6.27 in Haiku calls by the reads' own cost fields. Each set's `.fx.json` is copied beside its frames in `v5/public/img/units/<race-gender>/<skill>.fx.json` (810 files, 12 MB, committed); the reads and their overlay JPEGs stay in `reads/` here, not committed (205 MB; the JSON is the same as the game copy).
- **Attack arcs:** 603 sets have one or more, 207 (26%) none. The no-arc sets are mostly ranged and casting skills, where the swing has no blade or haft to trace (crossbow 16, firearm 14, dark magic 14, alchemy 12, bow 12, lore 12, unorthodox magic and ranged 11 each, holy, lightning, nature and spirit nature 10 each); there the effect is the projectile or the cast, not a trail.
- **The read's own checks:** 784 sets carry at least one flag, 5,297 in all, spread over every frame (work-b 564 to idle-b 322). By kind: ground off the figure 1,267; a grip far from a hand 1,147 (blade 352, haft 344, focus 281, launcher 170); a blade glow circle off the figure 273; a swing point not between the tips 208; a focus glow circle on the handle 205; a haft head or blade tip pulled onto the figure 222. Each flag is a point the read corrected or dropped, so the files load as they are; the flags show where a renderer may place a glow or a trail slightly off.

## Verdict

Every merc set now has its effects read, the system approved for v5 (D-1103 point 271) runs on all mercs. Not inspected image by image (point 197); the overlays are here for the designer's spot check if a set looks wrong in play.

**The sample (the designer, D-1103 point 276: "for the merc sprite can you give a sample as well"):** `sample/` is the E-0399 stand-in renderer on sixteen sets this run read and the trial did not use (every fight style, three work skills, nine races), with E-0399's five sheet foes as targets; `python3 sample/build.py`. Published as one bundled page: https://claude.ai/artifact/HDWiDLajAib8p6U81xQmp6. Loads with no errors (headless check).

## Next

- The game reads the `.fx.json` beside each set when the effects system is wired into v5 (not yet; no game integration until the designer says).
