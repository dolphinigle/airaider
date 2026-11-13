# E-0206 final prompts: what changed, what was measured

The refined prompts are in `prompt-final.mjs` (`splashFacesPrompt`, `spritePrompt`, `SPEC_FIELDS`). The two test mercs are in `specs-final.json`, and the rules for the pose writer are in `pose-writer-rules.md`. The design (D-0565 to D-0568) is unchanged. The full rendered prompts are at the end of this file.

The designer's goal for this pass, in order (2026-11-13): "the most important aspsect is IMAGE QUALITY, not the 'oh no it crosses border' etc."; "'shortest prompt' is kinda wrong, though, rather, it shoudl be the prompt that maximizes quality"; "if its shortest prompt that maximize quality then do that."

## Result in short

- **The art looks as good as the accepted sheets, and is cleaner and more on model.** I could not make the rendering itself (line, shading, appeal) better with wording. The gains are these:
  - **Clothes are mostly whole outside hurt.** Capes and coats came out with clean hems on 5 of 5 final splashes of the two mercs (the accepted r9 splashes: ragged on 2 of 2).
  - **The weapon stays with the merc while walking.** The greatsword wolf is armed in the walk on 6 of 6 sheets with the final wording.
  - **The hair matches the splash** on the alchemist's sheets.
  - **Rest fits one cell** for the wolf (his sword no longer lies across the box).
- **The prompts are about 8% shorter.** Most of r13's wording stays. One cut cost quality and is back (the face line in the sprite call, for the hair). Three more are back because my tests could not show them safe to cut.
- **The template held for four characters beyond the test mercs:** a scaled dragonkin man with a halberd, an elf woman with a crossbow, a lean furry catkin man with two sai, and a human man fire caster with a staff. All 16 of their sheets cut to 14 boxes.
- **Three things the wording does not hold** (details under Risks): a long weapon whole inside the splash panel, the wolf clear of his box lines, and even row heights on every draw.

## Word counts

| Prompt | Before (r9 c, r13) | After | Text input tokens | Cost a call |
|---|---|---|---|---|
| Splash and faces, wolf | 615 | 564 | 820 → 760 | $0.0173 → $0.0170 |
| Splash and faces, alchemist | 607 | 556 | 807 → 747 | $0.0172 → $0.0169 |
| Sprite sheet, wolf | 1151 | 1049 | 1529 → 1395 | $0.0272 → $0.0265 |
| Sprite sheet, alchemist | 1104 | 1003 | 1461 → 1325 | $0.0268 → $0.0262 |

A merc still costs about $0.043 to $0.044.

## What changed, and why

### Call 1: splash and faces

| Change | Why | Measured |
|---|---|---|
| The clothes rule moved beside the outfit and now says what a whole hem looks like: "wearing …, all of it new and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line". It replaces "the clothes are whole and undamaged" at the end of the splash rules. | The accepted splashes had a tattered cape and a frayed, holed coat, and the sprite call copied them. | Old wording: ragged on 2 of 2. The new sentence at the end of the splash line: capes clean on 2 of 2, but a ragged sash on one and the coat hem notched on 2 of 2. A shorter phrase beside the outfit ("with clean, smooth, unbroken hems"): coat clean on 2 of 2, capes ragged on 2 of 2. The final phrase beside the outfit: clean on 5 of 5. |
| The splash expression moved out of the Subject and into the Splash line. The sentence "The Subject's expression belongs to the splash; each portrait shows only its own expression" is gone. | The Subject no longer carries a grin that the portraits must undo. | The four faces show four separate moods on all 19 images. |
| The splash size reads "large, the body and what they hold together filling it" (was "large and filling it"), and the separate line "the whole body and everything they hold, weapon included, fit inside the panel with room to spare" is merged into it. The clear band of background is asked "on every side" (was above the head and below the feet). | A light try at keeping a long weapon inside the panel, in fewer words. | The wolf's whole sword is inside the panel on 1 of 3 draws (0 of 5 before). The dragonkin's halberd is whole on 1 of 1. The figure still fills the panel to its edges on every draw, as before, so no band appears. |
| "Nothing touches or crosses a cyan line" left the layout line. | The portraits touch their lines by design, and the sentence did not hold for the sword. | The panel line lands at x 756 to 768 (15 of 19 within 3 px of 768); the portrait lines within 7 px. |
| "the splash showing only the character, what they hold and their effects on the plain background" is cut. | The Background line says the same. | No stray objects on 19 images. |
| The four expressions are slots (`faces`) with the accepted texts as defaults. | The brief lists the expressions as slots. | The defaults are the texts of draw c. |
| A dragonkin man gets E-0041's Scales line, and "snout" in the portrait line. | The template must hold for scaled men. E-0206's scripts only handled the two test mercs. | The dragonkin warlord drew fully scaled, splash and sheets. |

### Call 2: the sprite sheet

| Change | Why | Measured |
|---|---|---|
| Each walk item names the weapon: "11 walk A, the weapon carried as in idle, step: …; 12 walk B, the weapon carried the same way, passing: …". | With my other edits the wolf walked without his sword. Naming the weapon inside the two items fixed it; a sentence in the frames paragraph did not. | Wolf armed in the walk: r12 and r13 4 of 4; my drafts without the clause 2 of 15; with the clause 6 of 6. Cat, dragonkin, pyromancer, elf and alchemist sheets with the clause: armed on all 10. |
| The layout line gives pixel sizes: "(1280 by 1024 pixels)", "(341 pixels each)", "(256 pixels wide each)". | Uneven rows mean uneven figure scale (D-0565). Sheets drawn from the new splash images drifted more than r13's. Call 1's layout line gives pixels and lands within a few px. | Rows more than 10 px off: 2 of 14 sheets with the sizes, 21 of 58 without. More than 20 px off (the re-roll line): 1 of 14 against 12 of 58. Suggestive, not proven. |
| The clothes line reads "Outside the hurt box the clothes are whole and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line" (was "In every pose except hurt, the clothes are whole and undamaged"). | The alchemist's coat hem was tattered outside hurt. | On the old reference image, whose coat is frayed: r13's hems are ragged; with the new line they are clean on three of the four sheets I compared at full size (`-r-keepstyle` kept ragged hems). |
| The Subject is shorter: the build, the face, the traits, the outfit and the gear. The splash expression, the habit, the details and the color scheme are out. | The reference image carries them, and the splash grin does not belong in fourteen poses. | Colors, scar and necklace stayed on model. Without the face line the alchemist's hair grew to her waist, so the face line is back (shoulder length again on the sheets with it). |
| One style line. The splash's Style line is out of this call, and the "Sprites only:" line is now "Style:" with "modern anime cel shading with crisp clean lineart", "glossy highlight" and "vivid saturated colors" folded in. "no hatching, no texture" became "smooth flat cel colors". "big hands, feet and weapon" became "big hands and feet". | The Style line speaks of the splash. A positive wording replaces the two "no"s. The style line no longer asks for a bigger weapon. | Same reference, with and without the old style block, both mercs, 6 sheets against 6: on the three pairs I compared at full size I see no difference in line, shading or finish. |
| The props line is positive: "…show only the character, what they hold and at most one small object: the game places them on a building tile that brings the furniture and the room." The list "no tables, benches, shelves, piles, furniture or scenery" is gone. | Positive instructions, no ban lists. | No furniture on the sheets I viewed, with one doubt: `final-sprites-cat-a1` seems to seat the cat on a low stool at work. |
| Work reads "9 work A, …; 10 work B, …. The work is mining: …", and a spec can give the two ends of the motion (`work.a`, `work.b`). | The same shape as rest, so the pose writer writes both the same way. | The four test characters use it: hammer raised and struck, fish sliced and dropped, bandage half rolled and pulled tight. All drew as written. |
| Cut: "Every drawing of the character has exactly two arms and two legs." | It came from low-quality runs. | No extra limb on the sheets I viewed (about 35 of 72, most at three-quarter size). |
| Cut: "Only when a pose names another person (a patient, a customer), draw them as a plain dark silhouette." | Round 3 found the line invites a bystander, and a second person does not fit one tile (D-0568). The pose writer rules now ask for solo poses. | No bystander on the sheets I viewed. |
| Smaller edits: labels "idle A", "rest A" (were "idle frame A", "resting frame A"); idle B shifts "the hair, clothes and gear" (was "the weapon, hair and cape", which named things the alchemist does not have); the frames paragraph is one sentence shorter; "Every sprite shows the whole body" is folded into the self-contained sentence. | Fewer words, any character. | Drawn with the final sheets; no change seen. |

### What I tried to cut or reword and put back

- **The box numbers 1 to 14.** I named the boxes instead (a draw once wrote the numbers into the picture). Named boxes cut to 14 boxes on 34 of 34 sheets, in the right order on those I viewed, so the numbers are not needed for order. They are back only because every accepted sheet had them and the final test sheets were drawn with them. None of the numbered sheets I viewed has numbers written in. A cut worth one more test.
- **"nothing touches or crosses a box line".** I first read it as the fix for the row heights (0 of 4 off with it), then saw no effect over more sheets (9 of 22 off with it, 12 of 36 without). It stays as r13 had it; it is another cut worth a test.
- **The long-weapon example.** My rewrite ("a long weapon is held upright or steeply angled in a narrow box") did not move the wolf's sword, so r13's example is back, three words shorter. What moved the sword was the pose text (see the spec edits).

## The two spec edits

`specs-final.json` carries the pose text over from the spec files, with two edits on the wolf. Both follow the pose writer rules, and both are easy to undo.

| Slot | Carried-over text | Now | Why |
|---|---|---|---|
| `idle` | "…chest pushed out, the greatsword resting on his shoulder" | "…chest pushed out, the greatsword leaned back on his shoulder with the blade pointing up" | The old text drew the sword level and across the box line on every sheet. The new text draws it angled up, mostly inside the box, and the walk copies it. |
| `rest.pose` | "sitting cross-legged on the ground, the greatsword laid on the ground beside him, gnawing a big roasted meat leg held in both hands" | "sitting cross-legged on the ground, gnawing a big roasted meat leg held in both hands" | A sword laid on the ground is wider than one tile (D-0568). It was cut off by the box lines, and it came and went between rest A and rest B. |

The field `poses.cheer` of E-0041 is `poses.victory` here.

## Quality, side by side

Judged by eye on the full-size images.

- **Wolf splash and faces:** `raw/r9-splashfaces-wolf-c.png` against `raw/final-splashfaces-wolf-g.png`. The new one is better. The cape is whole with a clean fur trim (the old one is tattered), and the whole sword is inside the panel (the old one is cut at the left edge). The rendering is as rich, and the four faces are as good.
- **Alchemist splash and faces:** `raw/r9-splashfaces-alch-c.png` against `raw/final-splashfaces-alch-e.png`. The new one is better. The coat is crisp with clean hems (the old one is frayed, with holes). Rendering and faces are equal.
- **Wolf sheet:** `raw/r13-mini-wolf-eat.png` against `raw/final-sprites-wolf-z2.png`. The new one is better. The sword is angled up inside the box in idle and in the walk, rest is compact, and the cape is whole. Line and shading are at the same level.
- **Alchemist sheet:** `raw/r13-mini-alch-sip.png` against `raw/final-sprites-alch-z2.png`. The new one is better. The coat hems are clean outside hurt and the hair matches the splash. Line and shading are at the same level.
- **I did not test added appeal or rendering cues.** The Style and Rendering lines of call 1 are the designer's and stay word for word.

### Best examples (for the designer's page)

| Character | Splash and faces | Sheet | Second sheet |
|---|---|---|---|
| Wolf | `raw/final-splashfaces-wolf-g.png` | `raw/final-sprites-wolf-z2.png` | `raw/final-sprites-wolf-z1.png` |
| Alchemist | `raw/final-splashfaces-alch-e.png` | `raw/final-sprites-alch-z2.png` | `raw/final-sprites-alch-z1.png` (its hurt frame breaks the hips rule; see Risks) |
| Dragonkin warlord (halberd, scaled) | `raw/final-splashfaces-dragon-a.png` | `raw/final-sprites-dragon-p1-px.png` | `raw/final-sprites-dragon-p2-px.png` |
| Elf crossbow ranger | `raw/final-splashfaces-elf-a.png` | `raw/final-sprites-elf-z1.png` | `raw/final-sprites-elf-z2.png` |
| Catkin sai rogue (furry, lean) | `raw/final-splashfaces-cat-a.png` | `raw/final-sprites-cat-p2-px.png` | `raw/final-sprites-cat-p1-px.png` |
| Human pyromancer (caster) | `raw/final-splashfaces-pyro-a.png` | `raw/final-sprites-pyro-p2-px.png` | `raw/final-sprites-pyro-p1-px.png` |

Compare against `raw/r9-splashfaces-{wolf,alch}-c.png`, `raw/r13-mini-wolf-eat.png` and `raw/r13-mini-alch-sip.png`. The `-z` sheets and the splashes `-e`, `-f`, `-g` and the four new characters' `-a` were drawn with exactly the final prompts. The `-px` sheets differ from the final sprite prompt by one word ("a mature adult face" for "an adult face").

## Risks, and what the wording does not hold

- **Row heights still need the check and the re-roll.** With the final layout line 1 of 14 sheets missed by more than 20 px. Sheets drawn from the new splash images drifted more than sheets drawn from the r9 images under the same sprite prompts (18 of 38 against 3 of 20 over 10 px, before the pixel sizes). I did not find the cause.
- **A long weapon in the splash is often cut by the panel edge.** The wolf's sword is whole on 1 of 3 final draws. A pose that points the blade up did not help (whole on 1 of 2). The figure fills the panel on every draw, so there is no spare room. This would need a design change (a wider panel), a smaller figure, or a re-roll.
- **The wolf still touches his box lines on most frames.** He is as wide as a box with his cape and tail. The cutter found 14 boxes on all 72 sheets. Per the designer this is "'fine' ish", so I added no more rules.
- **Women's sprites come out chibi, about 3 heads tall with cute faces.** The adult build stays (bust, hips), but the faces read younger than the splash. The elf shows it most (`raw/final-sprites-elf-z1.png`). The accepted alchemist sheets look the same, so this is the style, not the new wording. "a mature adult face" in the style line made no visible difference. The art rule is "never childlike", so this needs the designer's eye.
- **One hurt frame broke the hips rule.** On `raw/final-sprites-alch-z1.png` the skirt is torn away and underwear shows (the one clear case I found among 35 alchemist sheets). The art rule's wording is unchanged from E-0041. The pose writer rules now say the top and the skirt or shorts stay on and whole; the template's own line could say the same, untested.
- **The whole-clothes line does not hold every time.** `raw/final-sprites-wolf-z1.png` has a torn knee in walk B, the elf's cloak has a ragged edge in her splash, and the cat's sash ends are frayed.
- **The wolf's splashes now show nipples on his furry chest** on most draws (the r9 draw hid them under the straps). Safe for work, but the designer's call.
- **A leisure frame once drew two tankards** (`raw/final-sprites-wolf-a1.png`).
- **The "kemono (furry)" tag** goes on furry and scaled men, as E-0041's full set had it. E-0206's scripts put it on furry men only; the dragonkin sheets here used it and drew well.
- **Foes are untested** with this recipe, and so is the `posture` slot (no kneeling splash was drawn).
- **Small samples.** Most counts above are 2 to 6 draws an arm.

## The tests

91 image calls, all returned an image, no refusals; $2.20 (19 splash-and-faces calls at $0.017, 72 sheets at $0.026). Runner: `gen-final.mjs` (the call count is in `final-calls.json`, usage and cost in `cost.json` under tags `final-…`). Every prompt is saved beside its image as `raw/final-*.txt`. Checks: `grid-check.py`, `cut8.py` with `FINAL_ONLY=1` (it now also cuts `raw/final-sprites-*.png`), and my eye on full-size sheets. Test arms: `prompt-variants.mjs`. Test characters: `specs-final-extra.json`.

| Round | Calls | What was drawn | What it showed |
|---|---|---|---|
| 1 | 8 | Splash `a`, `b` for both mercs. Sheets `-r` on the r9 reference, with and without r13's style block (`-keepstyle`). | The style block makes no visible difference. The whole-hem line cleans one of the two alchemist sheets. The wolf walks unarmed. |
| 2 | 10 | Splash `c`, `d` (clothes phrase beside the outfit). Sheets `a1`, `a2` for the wolf, the edited wolf (`wolf2`) and the alchemist. | The clothes phrase works for the coat, not yet for the cape. The edited idle angles the sword up. The alchemist's hair runs long. |
| 3 | 30 | Alchemist sheets: named boxes, numbered boxes, the face line back (`n…`); the same prompt on the old reference (`o…`); and three arms on the row heights (`-touch`, `-keepstyle`, `-upright`). `wolf2` named and numbered. | The face line fixes the hair. Numbers, the style block and the box-line sentence do not fix the rows. |
| 4 | 11 | Splash `e`, `f`, `g` (final call 1 wording). Sheets `ve`, `vf`, `vg`. | Clothes clean on 5 of 5 splashes. Numbers alone do not arm the walk. |
| 5 | 14 | Four new characters: splash `a` and two sheets each. `wolf2` `g1`, `g2`. | The template holds for scaled, furry, human, man, woman, melee, ranged and caster. Rows drift on the new characters. |
| 6 | 10 | Sheets with the weapon named in the walk items (`-walkcV`) and with pixel sizes as well (`-px`): wolf, dragonkin, cat, pyromancer. | The walk is armed on every sheet. Rows are even on 6 of 8. |
| 7 | 8 | The final prompts: sheets `z1`, `z2` for the wolf, the alchemist and the elf. Two wolf splashes with an upright sword (`wolf3`). | Rows within 10 px on 6 of 6. The upright splash pose does not keep the sword inside. |

## Files

- `prompt-final.mjs`: the two prompt functions, `SPEC_FIELDS`, `DEFAULT_FACES`. Stands alone.
- `specs-final.json`: `wolf` and `alch`.
- `pose-writer-rules.md`: the rules for the pose slots.
- `gen-final.mjs`, `prompt-variants.mjs`, `specs-final-extra.json`, `final-calls.json`: the test runner, its arms, the test characters and the call count.
- `cut8.py`: also cuts `raw/final-sprites-*.png` (`FINAL_ONLY=1` for just those, written to `raw/frames8/meta-final.json`).

## The four prompts, rendered

Made by `node -e "import('./prompt-final.mjs')…"` from `specs-final.json`.

### Call 1, splash and faces: wolf (564 words)

```text
Use: one character's art sheet for a Japanese anime mobile gacha game with kemono (furry) heroes: a full-body splash on the left and four face portraits of the same character on the right.
Subject: an attractive wolfkin greatsword vanguard, an anthro wolf man, with a heavily muscled bara furry build: huge furry pecs, broad shoulders, thick furry arms, a thick solid waist, heavy thighs; husky-toned fur: grey and white with a dark husky mask over the eyes and a white muzzle and chest, ice-blue eyes; personality: golden himbo archetype, loud, sunny, cocky, big-hearted; a lunk who forgets every battle plan but always charges back for the fallen; a scar across his muzzle; wearing a battle harness of red leather straps across his furry chest, a short fur-trimmed red cape, tight-fitting brown leather pants with a visible bulge at the crotch, heavy fur-cuffed boots, all of it new and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line; carrying an oversized, heavy two-handed greatsword; color scheme: crimson red, husky grey and white and dark brown leather. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image is divided edge to edge into five parts, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside: on the left the splash panel, three quarters of the image wide (768 pixels) and its full height; on the right a column a quarter of the image wide (256 pixels) holding four equal square boxes (256 by 256 pixels) stacked top to bottom.
Splash: the whole body from head to feet inside the panel, large, the body and what they hold together filling it, seen from a full-body distance with the camera near chest height and a clear band of empty background on every side, the face fully visible and turned toward the viewer; leaping sideways across the panel, the greatsword raised overhead in both hands for a crushing blow, his face turned to the viewer; a cocky grin, laughing loudly.
Portraits: in each square box the same character from the chest up, the head large, in three-quarter view: the head turned about 30 degrees to the right, so the muzzle shows its length in profile, the eyes looking at the viewer; every portrait at the same angle, with the same face, hair, fur, outfit and colors as the splash, drawn in the same style and rendering. Top to bottom: neutral: a calm, relaxed resting face, the mouth closed; happy and confident: a confident, self-assured grin, the chin up; serious and angry: a hard stare, the brows lowered, the jaw set; shocked and flustered, comically: eyes wide, the mouth open in a gasp, a big sweat drop on the brow, a flush across the cheeks.
Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.
Rendering: richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows.
Background: plain flat solid magenta (#FF00FF) inside the splash panel and every portrait box; the image holds only the panel, the boxes, the character, what they hold and their effects.
```

### Call 2, sprite sheet: wolf (1049 words)

```text
The reference image is this character's splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
Use: one character's art sheet for a Japanese anime mobile gacha game with kemono (furry) heroes: fourteen animation sprites for a side-view auto-battler and a colony base.
Subject: an attractive wolfkin greatsword vanguard, an anthro wolf man, with a heavily muscled bara furry build: huge furry pecs, broad shoulders, thick furry arms, a thick solid waist, heavy thighs; husky-toned fur: grey and white with a dark husky mask over the eyes and a white muzzle and chest, ice-blue eyes; golden himbo archetype, loud, sunny, cocky, big-hearted; wearing a battle harness of red leather straps across his furry chest, a short fur-trimmed red cape, tight-fitting brown leather pants with a visible bulge at the crotch, heavy fur-cuffed boots; carrying an oversized, heavy two-handed greatsword. The same character, identical design, drawn fourteen times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image (1280 by 1024 pixels) is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 3 rows of equal height (341 pixels each). Top row: five narrow boxes (256 pixels wide each). Middle row: five narrow boxes. Bottom row: three narrow boxes, then one wide box as wide as two narrow ones.
Top row, left to right: 1 idle A, full body in three-quarter view facing right, a wide stance with his weight on the back leg, chest pushed out, the greatsword leaned back on his shoulder with the blade pointing up; 2 idle B, the same stance breathing in: the chest heaved up, the shoulders raised, the hair, clothes and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite; 3 leisure, off duty in the tavern: standing loose, one hand on his hip, the other raising a big foaming tankard of ale in a toast, laughing; 4 rest A: sitting cross-legged on the ground, gnawing a big roasted meat leg held in both hands, biting into the meat, eyes squeezed shut in bliss; 5 rest B: the same pose, pulling the meat away and chewing, cheeks puffed out, tail wagging.
Middle row, left to right: 6 serious, the greatsword planted point-down in front of him, both hands stacked on the pommel, feet planted wide, ears pinned back, a low snarl baring his fangs, glaring to the right; 7 hurt by a blow from the right, defending: the greatsword held flat across his body to block, braced and grimacing, visible tears in his pants showing his muscular legs underneath, the cape torn, clothes torn and scuffed in this pose only (sexy but safe for work: any garment over his chest bursts and rips open to show his furry chest; if he is bare-chested, his straps, wraps and belts tear instead; more tears on sleeves, pant legs and outer layers, and the crotch stays covered); 8 victory, flexing both arms and roaring with joy; 9 work A, the start of the motion; 10 work B, the end of the motion. The work is mining: a two-handed pickaxe swing into a small rock at his feet, a few chips flying. The leisure, rest and work boxes show only the character, what they hold and at most one small object: the game places them on a building tile that brings the furniture and the room.
Bottom row, left to right: 11 walk A, the weapon carried as in idle, step: mid-stride walking to the right, the legs spread wide apart, the character's left leg in front, reaching forward with the heel down, and the other leg stretched back on its toes, the arms swinging opposite to the legs; 12 walk B, the weapon carried the same way, passing: walking to the right, the legs together under the body, the far leg straight and carrying the weight, the near knee lifted and bent as that foot passes forward, the body at its highest, the arms close to the sides; 13 attack wind-up, the moment before the attack in box 14, the weapon or arm drawn back; 14 (wide) attack to the right, a huge horizontal two-handed sweep of the greatsword out to the right at waist height, his whole body twisted into the swing, the blade at full reach.
Each A and B pair, and the wind-up with the attack, are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk alternates step, passing, step, passing, so its two frames have clearly different leg outlines. The attacker stands in the left half of the wide box and the reach fills the right half.
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the whole body, head to feet, and everything in the pose fit inside that one box; nothing touches or crosses a box line; for example, a long weapon held at rest is angled up to fit, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Outside the hurt box the clothes are whole and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line.
Style: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands and feet, clearly a grown adult with a mature adult face and the same build (muscles, curves) as the splash; modern anime cel shading with crisp clean lineart, a thick dark outline of even weight, smooth flat cel colors with one hard shadow tone and one glossy highlight, vivid saturated colors, simple bold shapes that read at small size.
Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and small effects.
```

### Call 1, splash and faces: alchemist (556 words)

```text
Use: one character's art sheet for a Japanese anime mobile gacha game: a full-body splash on the left and four face portraits of the same character on the right.
Subject: an attractive human mad alchemist with a tall slender adult build: long legs, a slim waist, a full bust, curving hips; messy shoulder-length green-dyed hair, heavy-lidded purple eyes, pale skin, defined cheekbones, a sharp jaw, a mature adult face, brass goggles pushed up on her forehead, a wide wicked mouth; personality: chuunibyou archetype, cackling, manic, theatrical; a self-styled dark alchemist who names her potions like forbidden rites; green stains on her fingertips, a vial on a cord around her neck; wearing a fitted long purple lab coat worn open over a brown leather bandeau, a short brown skirt with vial bandoliers, purple thigh-high stockings, buckled brown heeled boots, all of it new and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line; carrying bubbling flasks and a brass funnel; color scheme: purple, brown and toxic green. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image is divided edge to edge into five parts, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside: on the left the splash panel, three quarters of the image wide (768 pixels) and its full height; on the right a column a quarter of the image wide (256 pixels) holding four equal square boxes (256 by 256 pixels) stacked top to bottom.
Splash: the whole body from head to feet inside the panel, large, the body and what they hold together filling it, seen from a full-body distance with the camera near chest height and a clear band of empty background on every side, the face fully visible and turned toward the viewer; a gleeful leap up into the air with knees tucked, a bubbling flask held up in each hand, green fumes swirling around her, the coat flying open, grinning at the viewer; a manic, wicked grin, eyes glinting.
Portraits: in each square box the same character from the chest up, the head large, in three-quarter view: the head turned about 30 degrees to the right, the eyes looking at the viewer; every portrait at the same angle, with the same face, hair, outfit and colors as the splash, drawn in the same style and rendering. Top to bottom: neutral: a calm, relaxed resting face, the mouth closed; happy and confident: a confident, self-assured grin, the chin up; serious and angry: a hard stare, the brows lowered, the jaw set; shocked and flustered, comically: eyes wide, the mouth open in a gasp, a big sweat drop on the brow, a flush across the cheeks.
Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.
Rendering: richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows.
Background: plain flat solid magenta (#FF00FF) inside the splash panel and every portrait box; the image holds only the panel, the boxes, the character, what they hold and their effects.
```

### Call 2, sprite sheet: alchemist (1003 words)

```text
The reference image is this character's splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.
Use: one character's art sheet for a Japanese anime mobile gacha game: fourteen animation sprites for a side-view auto-battler and a colony base.
Subject: an attractive human mad alchemist with a tall slender adult build: long legs, a slim waist, a full bust, curving hips; messy shoulder-length green-dyed hair, heavy-lidded purple eyes, pale skin, defined cheekbones, a sharp jaw, a mature adult face, brass goggles pushed up on her forehead, a wide wicked mouth; chuunibyou archetype, cackling, manic, theatrical; wearing a fitted long purple lab coat worn open over a brown leather bandeau, a short brown skirt with vial bandoliers, purple thigh-high stockings, buckled brown heeled boots; carrying bubbling flasks and a brass funnel. The same character, identical design, drawn fourteen times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the image (1280 by 1024 pixels) is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 3 rows of equal height (341 pixels each). Top row: five narrow boxes (256 pixels wide each). Middle row: five narrow boxes. Bottom row: three narrow boxes, then one wide box as wide as two narrow ones.
Top row, left to right: 1 idle A, full body in three-quarter view facing right, shaking a bubbling flask next to her ear, grinning; 2 idle B, the same stance breathing in: the chest heaved up, the shoulders raised, the hair, clothes and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite; 3 leisure, off duty in the common room: standing with her weight on one hip, idly juggling three small glass vials in one hand, smirking; 4 rest A: sitting on the ground with her legs crossed at the ankles, drinking a glowing green potion from a small flask like tea, the flask raised to her lips, eyes closed; 5 rest B: the same pose, the flask lowered, a satisfied sigh puffing a little green cloud from her mouth.
Middle row, left to right: 6 serious, standing upright, one hand on her hip, the other holding a stoppered flask up beside her face between two fingers, the goggles pulled down over her eyes, a cold narrow-eyed stare to the right; 7 hurt by a blow from the right, blown back by her own green explosion, coughing, the coat torn and a bandeau strap snapped, an arm across her chest, goggles askew, clothes torn and scuffed in this pose only (sexy but safe for work: rips on sleeves, hems, the midriff, thighs and outer layers, and the bust and hips stay fully covered); 8 victory, jumping with both flasks raised, cackling; 9 work A, the start of the motion; 10 work B, the end of the motion. The work is alchemy: holding up a bubbling flask, one vial puffing green smoke straight into her face, coughing and grinning. The leisure, rest and work boxes show only the character, what they hold and at most one small object: the game places them on a building tile that brings the furniture and the room.
Bottom row, left to right: 11 walk A, the weapon carried as in idle, step: mid-stride walking to the right, the legs spread wide apart, the character's left leg in front, reaching forward with the heel down, and the other leg stretched back on its toes, the arms swinging opposite to the legs; 12 walk B, the weapon carried the same way, passing: walking to the right, the legs together under the body, the far leg straight and carrying the weight, the near knee lifted and bent as that foot passes forward, the body at its highest, the arms close to the sides; 13 attack wind-up, the moment before the attack in box 14, the weapon or arm drawn back; 14 (wide) attack to the right, lobbing a bubbling flask far to the right in a high arc, arm fully extended, green smoke trailing.
Each A and B pair, and the wind-up with the attack, are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk alternates step, passing, step, passing, so its two frames have clearly different leg outlines. The attacker stands in the left half of the wide box and the reach fills the right half.
All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the whole body, head to feet, and everything in the pose fit inside that one box; nothing touches or crosses a box line; for example, a long weapon held at rest is angled up to fit, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Outside the hurt box the clothes are whole and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line.
Style: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands and feet, clearly a grown adult with a mature adult face and the same build (muscles, curves) as the splash; modern anime cel shading with crisp clean lineart, a thick dark outline of even weight, smooth flat cel colors with one hard shadow tone and one glossy highlight, vivid saturated colors, simple bold shapes that read at small size.
Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and small effects.
```
