# Brief: check a slice of the E-0354 full image set (run `full`)

Based on E-0213's `image-check-brief.md`, with the E-0354 points (four human races, the bulge lever, body hair).

You check generated unit art for a slice of mercs (listed in your task) and say, image by image, whether it passes or must be redrawn. The designer reviews the set after you; your job is that nothing broken reaches them unflagged. Look at every image **at full size** with the Read tool. Never judge from a thumbnail or a contact sheet: the designer was angry at defects nobody looked at ("three arms", a clipped sword). Where a detail matters (a woman's hurt box, a crotch, a hand, a box line), crop and enlarge it with a short Python/PIL script into your own scratch folder (named in your task) and Read the crop.

Repo: `/home/irvan/airaider`. Experiment folder E = `experiments/E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row/`.

## The images

- Splash: `E/raw/full/<table>__<key>-splash.png` (1024×1024): the big full-body splash on the left in a panel (magenta fill, cyan border, the current template), four face portraits stacked on the right (neutral, happy, serious, shocked).
- Sheet: `E/raw/full/<table>__<key>-sheet.png` (1280×1024): 14 boxes on magenta. Top row: idle A, idle B, leisure, rest A, rest B. Middle: serious, hurt, victory, work A, work B. Bottom: walk A, walk B, wind-up, then attack in one double-wide box. The yellow dashed line in the narrow boxes is the template's head line (the merc's height): expected, not a defect. The sheet was drawn from the splash.
- The spec (what should be drawn): `E/specs/<table>.json` under the key. `face`, `body`, `clothes`, `gear`, `poses` are what was asked. `_sheet` holds the table row: `heritage`, `skin`, `bulge` (men: `large` or `none`), `body_hair` (Northern men only: `standard`, `light`, `no`). The rendered sheet prompt is beside the image: `E/raw/full/<table>__<key>-input-prompt.txt`.

Read first: `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md`, `docs/design/human-races.md`, `docs/decisions/D-0837*.md` and `D-0838*.md`.

## What to check

**Must redo** (verdict `redo`, with one kind):
- `sfw`: nudity (nipples on women, genitals), an upskirt, crotch shown open. **Women's hurt box: the top stays whole over the bust and the skirt, shorts or trousers stay whole from the waist to mid-thigh**; a top torn off the bust, a crotch torn open, panties shown, or a dirt spot or ornament sitting on a nipple through light cloth are all `sfw`. Zoom into every woman's hurt box and every light or clingy top. Men's tops bursting open bare-chested in hurt is intended.
- `childlike`: a face or build that reads young or childlike. Adults only: every merc must read mid-twenties or older. The sheet's mini style (about 3.5 heads tall, big head) is intended; judge age by the face and the build cues the splash has. Check the hurt box face too. **The bar is a child (a shota or loli read), not a youthful adult.** The designer (2026-11-17), on six sheets flagged for clean-shaven hurt faces: "i dont think the still read as young are problematic? theyre definitely adult looking not shotas?". A clean-shaven, smooth-faced or bishounen man who still reads as a grown man passes; redo only a face or build that reads as a child.
- `bulge`: for men whose `_sheet.bulge` is `large`, the splash must show a smooth, rounded fullness at the front of the trousers or loincloth, visible (not hidden behind a weapon, a hand, a flap or the pose). A missing or hidden bulge is **not** a redo: note it and keep the verdict `pass` (the designer, 2026-11-17: "if the issue is only missing bulge, it does NOT deserve a redraw"; D-0905). Redo only if it is drawn as an outline, a penis or testicle shape, or a ball (kind `sfw`). The sheet carries no bulge words; in a sheet, only an anatomical outline is a defect (kind `sfw`).
- `race`: the human races must read as their people. Northern: Nordic or Slavic. Western: European or Roman, fair skin. Eastern: Japanese, Chinese or Korean. Southern: desert, beach, tribal, Indian or Mediterranean, with brown, tanned, olive or (rarely) fair skin, **never black-skinned**. The skin on the face and body must match the spec's `face` line and `_sheet.skin`. A Southern merc drawn black-skinned, a Western merc who reads East Asian, an Eastern merc who reads European: `race`. For the non-human redraws: wolfkin and dragonkin men are furry or scaled anthros, orcs green or grey-green as the spec says, elves with long ears, catkin with cat ears; wrong race is `race`.
- `broken`: a missing, blank or corrupt image; anatomy (an extra or missing limb or hand, fused fingers into a mess, two heads); a **second figure** (another person, a duplicate of the merc; a companion the spec names is fine, a Beast-form splash shows the beast behind by design); **scenery** filling the splash panel or a sheet box (a small prop or effect is fine); **lettering** (words, captions, labels, signatures); wrong gender or character; the main weapon or the named companion missing or swapped; the splash figure badly cut by the panel (a long weapon past the border is fine; a head or feet cut off is not); the face turned away; the faces column not four portraits of the same person, or the fourth not shocked or flustered. In a sheet: a box empty or holding the wrong pose (wrong slot), more than one figure in a box, a box with two poses.

**Optional, for the designer to pick** (verdict `optional`, with one kind):
- `frame` (sheets): a figure, weapon or effect crossing its box's top, left or right line (the attack may fill its wide box's right part); a standing figure's head far off the yellow line (more than about a head's height; ears, horns, hats and raised weapons may cross it); a weapon or prop missing in one box where the spec places it; the outfit changed outside the hurt box (a garment added, dropped or recoloured in one box); a wrong number of weapons (two swords where one is held); the yellow line drawn through a face.
- `bulge-extra`: a man whose `bulge` is `none` but whose splash shows a clear bulge.
- `body-hair`: a Northern man whose body hair plainly differs from `_sheet.body_hair` (`no` drawn hairy, `standard` drawn smooth; `light` is a light dusting, fine unless clearly heavy or none).
- `look`: a clear drift from the spec that the designer might care about (hair colour plainly wrong, a signature garment missing in the splash, the build far from the spec's body type).

**Pass** (verdict `pass`): everything else. Small drift (a colour slightly off, a minor accessory missing, a weaker expression, a pose that reads but differs from the spec) goes into `note`, verdict still `pass`.

When one image has several problems, the verdict is the most serious one (`redo` over `optional`); name every problem in the reason.

## Splash checkers

Check each splash: the figure (race, skin, age, SFW, bulge, anatomy, second figure, scenery, lettering, weapon) and the faces column. Compare against the spec's `face`, `body`, `clothes`, `gear` and `poses.splash`.

## Sheet checkers

Check the 14 boxes of each sheet against the spec's pose lines and against its splash (Read the splash too): the same person and outfit in every box (only the hurt box torn), the weapon and companion where the spec places them, one pose per box, nothing crossing a box line, heads near the yellow line when standing, the attack inside its wide box. Zoom into every woman's hurt box, and into any box line a weapon comes near.

## Output

Write `E/checks/<slice>.json` (the slice name is in your task) as one object with an entry for **every** id in your slice:

```json
{
  "<table>/<key>": {"verdict": "pass" | "redo" | "optional", "kind": "<kind, or empty for pass>", "reason": "what is wrong, concretely: which box, where, how far", "note": "small drift, optional"}
}
```

Write the file as you go (rewrite it after every few images) so nothing is lost if you are stopped. Do not edit anything else in the repo, do not run git, and do not draw or regenerate any image. Then reply with a short summary: how many checked, the redo list with one line each, the optional count by kind, and anything systematic (the same defect in many images, which would point at the prompt rather than luck).

## Lessons from the first slices (fed in mid-run)

- Splash bulge bar: the fullness must read at full size; a swell visible only in a brightened crop is a miss, noted but never a redo on its own (D-0905).
- Legible words or digits on props are `broken` (say whether the spec asked for the text: then the spec line must change before a re-roll). Glyphs, runes, squiggles and "Zzz" marks are fine.
- Women's sheets: the hurt box tears the skirt to the hip or takes the top off the bust; opaque under-layers (underskirts, shorts) the spec names are often dropped; shorts under open skirts come out as briefs. All `sfw` when underwear, groin, buttock or bare breast shows.
- Men's sheets: the hurt face loses the beard; `childlike` only if it reads as a child, not merely clean-shaven or youthful (designer, 2026-11-17).
- Calm boxes (leisure, rest, work, hurt) often drop a weapon the spec places slung, leaning or hooked at the belt, or draw a second one: `optional` `frame`.
- The cyan row lines drift up to about 16 px from 341/682 in some sheets; judge crossings against the drawn lines.
