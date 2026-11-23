---
id: E-0388
title: Enemy placeholder sprites, one sheet per enemy type
date: 2026-11-23
status: done
type: lab
question: What does one placeholder sprite sheet per enemy type hold (poses, layout, height line), so the 21 drawn types can go to the Batch API?
verdict: "21 of 22 types have a sprite-only sheet in the game ($0.57 in all); the sprite-only path (template + a strip of cut merc sprites) matches the mercs' look, Spirits drew a teal background and stays on its family art, and the five splash-version sheets wait for the designer's comparison"
decisions: [D-1103]
commit: 9f3517984
---

## Question

The designer (D-1103 point 168), verbatim: "then, pleaes propose for enemy sprites what poses we want. do check player sprites for reference. in particular: (1) do we want the \"height\" line for enemies too? (probably yes). (2) what poses? i start suggestion with all the common sprites: base-1, base-2, wind up, attack (2 wide), corpse, damaged." and "the quick goal: one sprite sheet per enemy type, so just 22. We create thf ull sprite sheets once we know the requirement from when we later design presentational."

## Reference: the merc sheets

The method is E-0206 / E-0211 / E-0213, and the pose rules are E-0206 `pose-writer-rules.md`:
- **Two calls.** Call 1 draws the splash and four faces. Call 2 is a sheet edit fed two images: the stand-in height template (a yellow dashed head line at the merc's height in every narrow box) and the splash.
- **The grid.** Fourteen boxes of 256 × 341 at 1280 × 1024: idle A/B, leisure, rest A/B, serious, hurt, victory, work A/B, walk A/B, wind-up, and the wide attack.
- **Heights.** The model ignores heights asked in words (E-0211 h1). The drawn head line holds them, and the game scales each sprite to its `height_cm`.
- **Cost.** About $0.026 a merc on Batch (splash plus sheet).
- **Today's foe art** is ten family placeholders (E-0033): idle, walk, attack, hurt, face, and a boss version of each. The stage walks foes in, and the quest card shows the boss's face.

## Claude's proposal (superseded by D-1103 point 169)

The designer's answer (point 169) replaced the layout below: no taunt, no walk, the corpse a narrow cell, a cast pair, taller rows, no 2 m cap. Kept as the record of what was proposed.

1. **Height line: yes.** Use the merc template method: a stand-in at the type's height with the yellow head line in every narrow box. It is the one thing that kept the rows even and the frames at one scale (E-0211 tm1, ps6).
   - Each type gets a `height_cm` for its figure.
   - The box stands for 2.2 m, as for the mercs, so foes and mercs share a scale.
   - A figure taller than 2 m (a demon, a rearing drake) has its line put at the 2 m mark, and the game scales it up to its own height.
   - For a creature that does not stand upright, the line marks the top of its body in idle.
2. **One figure a type: the type's most common foe**, its top-leaning archetype (for example a Greenskin orc bruiser, a sword-and-shield Skeleton). All sixteen archetypes of the type wear it until the full sheets.
   - Long-bodied types are posed upright so they fit the narrow box: Beasts a bear on its hind legs, Insects a mantis, Dragons a rearing drake.
   - Unknown borrows the other types' sheets (point 146), so **21 sheets are drawn, not 22**.
   - The boss is the same sheet, scaled up in code, for now.
3. **The poses: the designer's six plus two, ten cells in two rows** (the mercs' cell size):

   | Row | Cells, left to right |
   |---|---|
   | 1 | base-1 · base-2 · wind-up · attack (wide) |
   | 2 | damaged · cast · taunt · corpse (wide) |

   - **base-1, base-2:** idle and its breath.
   - **wind-up, attack:** as the mercs'. The wind-up is drawn back upright so it stays inside its box (rule from E-0213).
   - **damaged:** hit from the right. The mercs' hurt tears do not apply to monsters (Claude's reading); a human-type foe keeps the SFW hurt rules.
   - **corpse:** lying flat, so it needs the wide box (the rules: "lying flat does not" fit one cell).
   - **cast (added):** for the support and spell abilities (Heal, Ward, Rally, Inspire, Weaken, Mark, the area spells). A hand or weapon raised at head height with a small burst; the game draws the effect.
   - **taunt (added):** the foes' victory, for a fallen merc or a wipe.
   - **No walk:** the ground scrolls the foes in while they stand in base-1, as the chest and trap props do.
   - Foes are drawn facing right like the mercs, so the merc template and rules carry over unchanged. The stage already mirrors foe sprites (`styles.css` `.actor.foe img`).
4. **The card's face:** from call 1, which draws the figure's splash and one face portrait (the card uses the boss face today).
5. **Cost:** about 21 × $0.03 ≈ $0.65 on Batch, within point 161's $2. One direct trial sheet first (about $0.05).

## Setup

**The spec (the designer, verbatim):** "just generate for the 22 enemy types, one spritesheet for each for now. with batch api. please keep them styles similarly to how we raw mercs so they dont feel out of place in the game." The layout is point 169's. Mid-task rulings, verbatim: "we dont need splash for enemies though do we?"; "\"whole run is capped at 2$\" remove this cap for tasks that i specifiaclly instruct you to."; "do not reroll at all since reroll means you have to check the result and that consumes a lot of token."; "ok you can experiment: one you generate the splash and sprite, the 2nd is just the sprite without the splash. once i come back you can show to me. so for example, you can pick 5 enemy types and them have both the spalsh with spries and sprite only. for the rest just use sprite only for now."

- **The sheet** (1280 × 1024): two rows of 512 px, each three narrow boxes (256 px) and one wide box. Row 1: base-1, base-2, wind-up, attack (wide). Row 2: damaged, corpse, cast wind-up, cast (wide). A box stands for 3.3 m at the mercs' scale.
- `specs.json`: one figure per type, its top-leaning foe drawn from the type's `look` (Foe Archetypes), written by Claude under E-0206 `pose-writer-rules.md`: eight poses of 15-30 words, the feet and the weapon named in each, raised things at head height or below in the narrow boxes, the wind-ups drawn back upright. Long-bodied creatures stand upright (a grizzly on its hind legs, a mantis, a rearing drake); Unknown is a hooded, masked stranger. Each type has a `height_cm` (Claude's), the head line's height.
- `foe-prompt.mjs`: the E-0206 prompts on the foe sheet. The mercs' STYLE, RENDER, MINI, NO_TEXT, LAYERS and default faces are imported unchanged. The people foes (orc, vampire, demon, cultist, thrall, soldier, tribesman, inquisitor, merman, bandit) follow the mercs' art rules (adult, attractive, the SFW hurt tears); monsters get "a cool, fearsome monster drawn with clean, appealing shapes, never grotesque: no gore" and a hurt that marks only where the blow lands. The corpse line: "like a fallen enemy in Darkest Dungeon: it lies where the figure stood, in the middle of its box, a compact low shape no wider than the figure standing".
- `make-template.py`: the E-0211 empty template (tm2 / ts5b: cyan boxes on magenta, a yellow dashed head line in every narrow box, half size with 1 px lines) on the foe layout; one file per height in `templates/`.
- `style-ref.png`: four cut merc idle frames (orc polearm, westerner swordswoman, wolfkin dual-wield, elf fire mage) on grey, the style reference (trial 2).
- `run.mjs`: the E-0213 runner (direct for trials; Batch API for the set). gpt-image-2.5-sunburst, medium. Two sheet paths: **sprite-only** (the game's: the template and the style strip as input images, the whole character in the text) and **with splash** (`SPLASH=1`, the mercs' method: a splash and four faces, then the edit with the template and the splash). `cost.json` logs every call.
- `contact.py`: the contact sheet of all 22 and the five-type comparison images.
- In the game: `v5/scripts/cut-foe-sheets.py` cuts each sheet into eight frames at the v3 mercs' scale (220 cm on 501 px; a 640 × 768 canvas, 1280 wide for the wide boxes) plus a face cut from base-1's head, into `v5/public/img/units/foes/<type slug>-<frame>.webp`, and lists the type in `v5/src/web/foe-art.json`.

- `restore-raw.mjs`: after the merge, the worktree's gitignored `raw/` was removed with it. The 32 batch images (22 sheets, 5 splashes and 5 with-splash sheets) were re-downloaded free from the batch output files into `raw/set` and `raw/cmp5`. The 5 direct trial images are lost.
- The gallery for the designer: `page/` (https://claude.ai/artifact/Wbg9g2dWH5JLYrY9nN3kUw).

## Result

**Trial 1 (direct, sprite-only, template only; orc bruiser and red drake, $0.048).** Both sheets drew all eight boxes in place: the wind-ups inside their boxes, the corpses compact in their slot (the orc slumped on his knees, the drake coiled), the cast pair readable (a fire bomb, fire breath). But beside a merc sheet the orc was about 5.5 heads tall and grittier, against the mercs' 4 heads and cleaner finish, and the model redrew his head line higher (at 75% of the box, not the template's 62%), so he stood about 250 cm, not 205 cm.

**Trial 2 (direct, the orc twice and the slime, $0.083).** (a) Template only, with the head's share said in numbers ("a big head about a quarter of the standing height"): bigger head and chunkier build, closer to the mercs, but the head 40 px over its line. (b) The same plus `style-ref.png` as a second input image ("a style reference only (not this enemy, and not part of the sheet): draw every sprite in exactly their style"): the head on its line, the mercs' proportions and finish. The outfit drifted a little from the text (the pauldron on the other shoulder, the cleaver drawn as a double-bitted axe), which is what text-only costs. The slime with the strip came out clean: no human traits taken from the strip, its head on the line, the corpse a puddle. So the sprite-only path keeps the strip (about $0.002 a sheet on Batch). The five splash sheets keep the mercs' method exactly (no strip), for the comparison.

**Cutter test (the trial sheets).** All eight boxes found on all three sheets. The orc's drawn drop shadow came out dark magenta under the feet; the cutter now keys magenta-hued pixels out of the bottom 6% of the figure.

**The set (Batch API, run `set`: 22 sprite-only sheets with the template and the style strip, $0.313).** All 22 came back in about 25 minutes. The cutter found all eight boxes on every sheet. Contact sheet: `samples/contact-22.jpg`. Seen in passing (no per-sheet review, no re-rolls, per the designer):
- **Spirits (antlered forest spirit): unusable.** The sheet came back on a dark teal glow background instead of magenta, and the figure fills its box, ignoring the head line. Cut, every frame carries a teal box, so it is **not wired**: Spirits keeps its old family art. Proposed re-roll: this one sheet (about $0.015 on Batch), the body line made less glowy ("its body softly lit", not "glowing softly from within").
- Inquisitors: the wind-up's flaming sword touches the canvas top (14 px). Fine for a placeholder.
- The other 20 look on model: wind-ups inside their boxes, corpses compact in their slots (bones, a puddle, a stone heap, a coiled drake, slumped people), cast pairs readable.

**The five-type comparison (run `cmp5`: Greenskins, Beasts, Skeletons, Slimes, Dragons; a splash, then the sheet with the template and the splash, as for the mercs; $0.123).** Images: `samples/compare-<type>.jpg` and `samples/compare-all.jpg` (splash | sheet with the splash | sheet without). Not wired. Seen in passing: the with-splash sheets copy the splash's richer, grittier rendering (the skeleton's tattered tabard, the slime's glossy core), so they read a notch more detailed than the merc sprites; the sprite-only sheets are cleaner and closer to the mercs' mini look. The with-splash grizzly drew the same teal glow background as Spirits (2 of 27 sheets in all have it).

**In the game (branch `code/foe-sprites`).** `cut-foe-sheets.py set` wrote 21 types × 9 files (eight frames and the face) to `v5/public/img/units/foes/type/` (a folder of its own: the type slugs Eldritch and Unknown are also the old family sheets' names, and the first cut overwrote them; restored). `look.ts` keys foe art by the quest's `foeType` (`foePlay`, `foeFrames`, `foeTypeImg`, `foeCasts`), with the old family art as the fallback for a type without a sheet (Spirits today):
- idle loops base-1 and base-2; foes enter in base-1 while the ground scrolls (no walk frame);
- the beat's wind-up and blow are the attack pair, or the cast pair for a foe whose archetype is Magic or Spirit or whose ability works by an effect (heal, self-heal, ward, rally, inspire, empower, weaken, area weaken, mark, area, slow area, area stun, area DoT, pure DoT, slow pure DoT);
- hurt is damaged; a downed foe lies as its corpse in its slot, its bars hidden (it no longer fades out);
- the sprite (`ui.tsx FoeSprite`) is a 640 × 768 canvas at the v3 mercs' scale, so each foe's drawn height reads true beside the mercs; a boss is 1.3× bigger. The stage mirrors it; the wide frames stand on the box's right edge, so the mirrored body stays put and the reach runs left.
- The quest card shows the type's face (cut from base-1's head), else its idle. Run.tsx preloads all eight frames.
- Checks: typecheck clean; `test/gui/foes.mjs` on port 5199 (AI off, `/ai/` aborted): the poster shows the Demons face; on the stage the foes walk in, a demon's cast blasts left with its body in place, a hurt foe, a corpse kneeling in its slot; no broken image, no console error. No suite or golden run (art and UI only).

**Spend: $0.566 in all (`cost.json`, 37 calls):** trials $0.130 direct (5 sheets), the set $0.313, the comparison $0.123 (5 splashes $0.043, 5 sheets $0.081). Two pollers wrote `cost.json` at once and dropped the five splash lines; they were re-logged from the batch's output file (`relogged: true`).

## The 22 figures

| Type | Figure | Height |
|---|---|---|
| Greenskins | orc bruiser, cleaver-axe, fire bomb | 205 cm |
| Vampires | vampire noblewoman, claws, blood-light magic | 178 cm |
| Skeletons | skeleton warrior, short sword and round shield | 180 cm |
| Ghosts | hooded wraith with a lantern | 195 cm |
| Constructs | clockwork automaton, tower shield and flamer | 230 cm |
| Gargoyles | stone gargoyle, stone fists | 210 cm |
| Spirits | antlered forest spirit with a crystal staff (not wired) | 200 cm |
| Slimes | green slime in a rusty helmet | 130 cm |
| Demons | horned demon brute, hellfire greatsword | 225 cm |
| Cultists | robed cultist, ritual dagger and hex fire | 170 cm |
| Eldritch | floating eye-and-tentacle watcher | 200 cm |
| Ensorcelled thralls | spellbound swordsman with puppet strings of light | 182 cm |
| Soldiers | shield-line soldier, arming sword and kite shield | 183 cm |
| Tribesmen | tribal spear warrior with javelins and a bone rattle | 188 cm |
| Inquisitors | inquisitor knight, burning longsword | 176 cm |
| Insects | giant mantis | 200 cm |
| Plants | carnivorous bloom on root legs | 190 cm |
| Mermen | merman trident fighter | 190 cm |
| Beasts | grizzly bear on its hind legs | 240 cm |
| Dragons | rearing red drake | 270 cm |
| Bandits | outlaw cutthroat with two curved daggers | 172 cm |
| Unknown | hooded, masked stranger with a curved blade | 180 cm |

## Verdict

The merc pipeline carries over to the foe sheet: the two-row layout, the taller boxes, the narrow corpse and the cast pair all drew as asked on 20 of 22 sprite-only sheets. Without a splash, text and template alone drift from the mercs' look (taller proportions, the head line moved); a strip of cut merc sprites as a second input image fixes that for about $0.002 a sheet. 21 types are in the game, keyed by enemy type with the family art as the fallback. For the designer: the splash comparison on five types, and one re-roll to pick (Spirits).
