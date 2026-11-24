---
id: E-0401
title: Enemy vertical slice, 8 normal and boss pairs (specs, poses, Batch sheets, effects)
date: 2026-11-24
status: running
type: lab
question: Do eight Enemy Concepts pairs, written as specs and poses by the mercs' rules and drawn on Batch (a boss's splash first, its sheet from the splash), give a vertical slice of enemies that look right beside the mercs and carry the effects system?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 274), verbatim: "ok lets aim for vertical slice first. Pls choose several (eg 8 pairs of normal/boss = 16). design their concepts and poses, pls look at how we design the concepts/poses for mercs. Then, design their poses, again simialr to how we design for mercs. Pls follow their rules, if any, including variety rules. remember splash is ONLY for bosses. then use BATCH API to generate the samples, put particles as needed, then put in artifact and show me."

What would change our minds: bosses that drift from their splash on the sheet, corpses that still read as asleep, painted effects creeping back, or figures that look out of place beside the mercs.

## Setup

- **The 8 pairs** (Enemy Concepts, https://claude.ai/artifact/BoHo26HZus33A5KR8j7aUK): three types, every class, the main item shapes (haft, thrown, shield, blade, focus, natural):
  - Greenskins Heavyweight: Orc bruiser / Orc tusk warchief (haft); Thrower: Orc spearchucker / Ogre rock-thrower (thrown); Alchemist: Goblin bomber / Goblin bomb-king (thrown).
  - Inquisitors Guardian: Shield brother / Dragonkin wall of saints (shield + haft); Frontline Mage: Orc burning blade / Pyre knight (blade); Single Target Wizard: Elf lightbearer / Grand inquisitor (focus).
  - Slimes Sniper: Amber spitter / Long spitter (natural, mouth); Support Mage: Rose bud slime / Slime queen (natural / focus).
  - 7 men, 6 women, 3 monsters; body types from the mercs' quotas (point 273); one bulge (the warchief, a third of the heavy bosses); splash poses all different (power stance with the axe planted, overhead twist, crouched leap, striding guard over the shield, diagonal lunge, twisting point at the viewer, cobra rear, throne lean).
- **specs.json:** E-0393's foe spec fields plus rank, archetype and the splash fields. Poses by E-0206 `pose-writer-rules.md` (15-30 words, feet named, the weapon placed in every box, narrow boxes upright, raised things at head height or below, wind-ups inside the figure's width, the attack to the right in the wide box). The cast pair is the archetype's second move (a ground slam, a double throw, a brew, a braced shield push, a sword point, an open palm, a lob, a bloom).
- **prompt.mjs:** a boss's splash is the mercs' splash-and-faces call (E-0206 `splashFacesPrompt`; a monster's adult line swapped for E-0393's monster line); every sheet is E-0393's third layout with E-0399's "clean" lines (no painted effects, point 261), a dead-not-asleep corpse line (E-0393's open point), the bulge phrase stripped (splash only); a boss's sheet takes its splash as the second input image, the style strip third.
- **run.mjs:** Batch API, gpt-image-2.5-sunburst medium: `splash` (8 generations), `sheets` (8 normal edits; the 8 boss edits after their splashes), `poll`. No re-rolls, no per-image review (point 170); a context-free Opus read of six rendered prompts before the run (`prompts/`).
- **After:** cut with `v5/scripts/cut-foe-sheets.py --exp E-0401`, read with `tools/fx-read.py` (foe3 layout, the archetype as the hint), shown in the E-0399 stand-in renderer with effects, and a gallery artifact.

## Result

Running. Submitted 2026-11-24 as run `s1`: the 8 boss splashes (batch `splash-s1-…`, generations) and the 8 normal sheets (batch `sheets-s1-…`, edits). At 29 min the splashes were 2 of 8 done (slower than E-0393's 6 min). The context-free read of six prompts found real faults, fixed before the run in prompt.mjs and specs.json: the "bombs at the belt" line added gear (now: only what the subject names); "no flying projectiles" clashed with a thrown item (now: a thrown weapon only just leaving the hand); human-only lines on slimes (hero proportions, chest and shoulders, garment tears, chest-up portraits, the outfit layers line; a `jelly` flag gives the slime queen the monster lines); big weapons and the boulder raised to head height in narrow boxes (now held at the side or across the chest); gear on the hidden far side (moved to the near side).

**The splashes, shown (https://claude.ai/artifact/Akdb9cazbsSJVXS9Pdd1Y3), and the designer's read (D-1103 point 275):** "(1) no need faces for them. (2) i think the focus is a little different than mercs, their faces / expressions are basically enemies right? so suggest". Claude's suggestion, awaiting the designer:
- **A splash alone:** one 1024 × 1536 portrait splash, no faces column and no cyan layout (the faces feed the merc portrait UI; foes have none). The figure fills the frame; tall bosses read tall.
- **The focus: a boss meeting the squad.** A merc's splash sells a companion (a grin at the viewer, the appeal); a boss's sells a threat aimed at the viewer, who is the squad. Still attractive, by the mercs' art rules: a hot villain, not a monster face.
  - **The face:** hostile intent at the viewer, one look per boss in the `expression` field, by its type's menace: Greenskins brutal joy (a roar, a tusked sneer, laughing at the viewer), Inquisitors cold contempt (looking down the nose, narrowed eyes, a thin smile of judgement), Slimes predatory hunger (a hungry smile, a possessive reach). No friendly grins, no flirting at the viewer.
  - **The pose:** coming at the viewer or barring the way (stepping forward, the weapon or cast aimed at the viewer, a looming lean), the camera a little low so the boss towers.
  - **The light:** a rim of the type's cast colour, as the boss's sign; the background a plain dark wash in that colour (no scene; the game places it).
- **The sheets:** the battle faces follow (idle a glare at the squad, hurt a snarl, battle cry a roar or threat, kneel beaten but defiant); the sheet poses already mostly say so, and the faces line moves from the merc wording to these.
- **This run:** the 8 boss sheets from the current splashes finish anyway (they test the cut and the effects read); with the rule agreed, the 8 splashes and the boss sheets redraw (well under $1 on Batch).

**The demo (the designer: "can you demo first with like 4-5 splashes. just use synchronous api."):** `demo-splash.mjs` (prompts, `run`) draws five bosses with the suggestion above (the warchief, the bomb-king, the grand inquisitor, the long spitter, the slime queen), gpt-image-2.5-sunburst medium, 1024 × 1536, direct, $0.067; `demo-key.py` keys them with the mercs' keyer; shown on the gallery page (version 2), each on a dark wash of its type's colour. The context-free reader's two passes found, and the prompt fixed by class: a body with no feet framed to its base; the jelly rendering line for slimes (not muscle, cloth and fur) and jelly opaque to the key; the personality as traits only (a habit like "strokes her small slimes like pets" added a warm beat or a creature), hostile traits where a spec's read warm, a face field's "toothy grin" swapped; a beast's eyes and mouths as its face; "the boss's sign" dropped (an emblem risk); spec wording (the warchief's axe "taller than a goblin", the inquisitor's doubled bust line, the long spitter's "slime with a ... slime", the queen's belt). Claude's look at one small contact sheet: all five read hostile, no friendly grins; the bomb-king's cape and the queen's mound touch the side edges; the type-colour rim light is faint. Accepted risk: the queen's violet and pink sit near the magenta key.

**The designer on the demo (D-1103 point 276):** "ok looks decent EXCEPT for the slime boss, it looks really weird. for monsters, make them look either cute, appealing, sexy, or cool, stunning, monstrous, even terrifying, etc, but not this cheesy goofy thing. for the merc sprite can you give a sample as well". So the enemy focus stands. The long spitter (a stalk with three stacked mouth-holes, under the monster line "a cool, fearsome monster drawn with clean, appealing shapes") drew a cartoon. Two redesigns, each with a monster line naming its look in place of that one: A terrifying (an acid serpent: a flared cobra hood, one fanged maw, six eyes, deep dark shadows) and B cool and stunning (an emerald jelly wyrm: a crest of spines, gold slit eyes, an inner stained-glass glow). Both were drawn direct ($0.027) after a cold read whose faults were fixed by class: jelly both see-through and opaque (now dense, lit from inside, solid against the key); the old "mouths"; the name "slime" and a floating helmet pulling toward the cute blob; B's colour scheme. Claude's look at the pair: both read menacing, neither goofy, and both key cleanly. Gallery version 3. Still to carry into prompt.mjs once the designer picks: the monster line per concept (a `look` from the designer's list) for every monster's splash and sheet. The merc sample is in E-0400.

## Verdict

## Next

The steps to finish, in order (each resumes):
1. `node run.mjs poll s1` until both batches are saved (wait by the status word: `grep -E "^splash-s1-[0-9]+ (saved|completed|failed|expired)"`; the counts JSON contains the word "failed"). Saves `raw/s1/<id>-splash.png` and `<id>-sheet.png`.
2. `node run.mjs sheets s1 all`: sends the 8 boss sheets (a boss's sheet takes its splash as the second input image; the normal ones are skipped as done). Poll again until saved.
3. `./read.sh`: cuts every sheet (`cut-foe-sheets.py --exp E-0401` into `samples/frames`), reads all 16 with `tools/fx-read.py` (foe3, the archetype and gear as the hint) into `reads/`, builds `renderer/` (E-0399's stand-in renderer on these sets plus six E-0399 mercs as targets).
4. A gallery page (each pair: the boss splash, both sheets' frames) plus the renderer, published as one artifact; Claude does not inspect the images one by one, a few at most.
5. Costs from `cost.json` here; the result and verdict; the designer's read.
