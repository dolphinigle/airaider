# E-0528 part A: Grok Imagine pictures (2026-12-14)

Scripts in this folder: `xai.py` (one logged call), `probe.py` (sizes), `transp.py` (transparency), `drive.mts` / `drive-sheet.mts` (the game's own `server/unitart.ts` regenerate with the Grok image AI, every xAI call logged through a wrapped fetch), `measure.py` (the key's numbers), `rekey.py` (a re-key variant, not the game's code), `hread.py` + `reads.sh` (Haiku reads). Every call is in `calls.jsonl` with xAI's own `usage.cost_in_usd_ticks`. xAI's docs, fetched as text: `docs/*.txt`.

## Spend

**$1.44 reported by xAI over 42 calls** (sizes probe $0.61, transparency $0.20, splash and sheet pipeline $0.63). One more call (dragonkin, 2.0 medium 1k splash) was aborted by the game's 180 s timeout with no reply; if xAI billed it, add $0.06 (at most $1.50).

## 1. Sizes, resolutions, quality, price

**There is no `size` parameter** ("Argument not supported: size", both models). The shape is `aspect_ratio` (1:1, 3:4, 4:3, 9:16, 16:9, 2:3, 3:2, 9:19.5, 19.5:9, 9:20, 20:9, 1:2, 2:1, 21:9, 5:2, auto; default auto, the model picks) and the pixel count is `resolution`:

- **`1k` ≈ 1 megapixel** (1:1 → 1024×1024, 3:2 → 1248×832, 2:3 → 832×1248, 5:2 → 1600×640), served as **JPEG**.
- **`1.5k` ≈ 2 megapixels** (3:2 → 1728×1152), JPEG; **2.0 only** (v1: "1.5K resolution is not supported for this model").
- **`2k` ≈ 4 megapixels** (1:1 → 2048×2048, 3:2 → 2496×1664, 9:16 → 1584×2816), served as **PNG** (RGB, no alpha), 2-4 MB.
- **`3k`, `4k` do not exist** (422: "expected one of `1k`, `2k`, `1.5k`").

`quality` (2.0 only): `low`, `medium`, `auto` (auto = low for generations, medium for edits); `high` is refused. On v1 `quality` is silently ignored (same price, same output).

| model | quality | 1k | 1.5k | 2k | seconds (1k) |
|---|---|---|---|---|---|
| grok-imagine-image (v1) | (none) | $0.02 | refused | **$0.02** (same price) | 5-10 |
| grok-imagine-image-2.0 | low | $0.04 | $0.05 (listed) | $0.06 | 9-15 |
| grok-imagine-image-2.0 | medium | $0.06 | $0.07 | $0.08 | 41-118 |

Edits add a charge per input image: **2.0 +$0.01 an input** (the sheet's two inputs: $0.08 at medium 1k), **v1 +$0.002 an input** ($0.024). Every answer carries `usage.cost_in_usd_ticks` (1 tick = $1e-10), so the game can log the real cost. An edit's output takes the first input's aspect (the sheet template 1280×1008 → 1152×896 or 1136×912).

Full probe table (from `calls.jsonl`):

| model | params | HTTP | pixels | format | s | $ | refusal |
|---|---|---|---|---|---|---|---|
| v1 | (none) | 200 | 1248×832 | JPEG | 5.2 | 0.020 | |
| v1 | quality=low | 200 | 1248×832 | JPEG | 4.6 | 0.020 | (ignored) |
| v1 | aspect_ratio=2:3 | 200 | 832×1248 | JPEG | 6.9 | 0.020 | |
| v1 | aspect_ratio=5:2 | 200 | 1600×640 | JPEG | 4.4 | 0.020 | |
| v1 | resolution=2k | 200 | 2496×1664 | PNG | 11.7 | 0.020 | |
| v1 | aspect_ratio=9:16 resolution=2k | 200 | 1584×2816 | PNG | 10.8 | 0.020 | |
| v1 | resolution=1.5k | 400 | | | | 0 | 1.5K resolution is not supported for this model |
| v1 | resolution=3k | 422 | | | | 0 | unknown variant `3k`, expected one of `1k`, `2k`, `1.5k` |
| v1 | size=1024x1536 | 400 | | | | 0 | Argument not supported: size |
| 2.0 | (none) | 200 | 1248×832 | JPEG | 10.1 | 0.040 | (auto = low) |
| 2.0 | quality=low | 200 | 1248×832 | JPEG | 10.1 | 0.040 | |
| 2.0 | quality=auto | 200 | 1248×832 | JPEG | 8.5 | 0.040 | |
| 2.0 | quality=low aspect_ratio=5:2 | 200 | 1600×640 | JPEG | 9.3 | 0.040 | |
| 2.0 | quality=low resolution=2k | 200 | 2496×1664 | PNG | 15.3 | 0.060 | |
| 2.0 | quality=medium | 200 | 1248×832 | JPEG | 40.9 | 0.060 | |
| 2.0 | quality=medium aspect_ratio=2:3 | 200 | 832×1248 | JPEG | 45.4 | 0.060 | |
| 2.0 | quality=medium resolution=1.5k | 200 | 1728×1152 | JPEG | 41.9 | 0.070 | |
| 2.0 | quality=medium resolution=2k | 200 | 2496×1664 | PNG | 57.9 | 0.080 | |
| 2.0 | quality=high | 400 | | | | 0 | only supports low, medium, auto |
| 2.0 | resolution=3k / 4k | 422 | | | | 0 | unknown variant |
| 2.0 | size=1024x1536 | 400 | | | | 0 | Argument not supported: size |

## 2. Transparency

**No.** xAI has a `background: "transparent"` parameter, but this key is refused it on both models: 403 "background `transparent` is not available for this team" (a gated feature, not in the public docs). `output_format: "png"` is silently ignored. Asking in words ("fully transparent background, alpha channel, PNG, no background at all") gives an RGB image on near-white (v1, border mean 250) or light grey (2.0, border 233-235); no output had an alpha channel, at 1k (JPEG) or 2k (PNG RGB). Samples: `samples/transparent-ask-*.jpg`.

## 3. Magenta splash and the key (3 set mercs, the game's own pipeline)

The splash prompt asks for "one plain, flat, pure magenta (#FF00FF)". What came back (the raw image's border colour), and the game's key (`fit_key.py --key` → `magenta_key.key_sheet`), measured on the cut figure the game shows (`u-splash.webp`) with `measure.py`; GPT medium's set splash for the same merc beside it:

| merc | image AI | raw bg (RGB) | magenta left on the cut figure (px) | edge fringe | cut's code flags |
|---|---|---|---|---|---|
| westerner woman | GPT medium (set) | (transparent) | 29 | 3.0% | |
| | v1 1k | 252,58,161 (hot pink) | **21,777** | 0% | 4 (layout) |
| | 2.0 medium 1k | 245,5,202 | 43 | 0% | **0** |
| | 2.0 medium 2k | 251,1,183 | 230 | 0.03% | **0** |
| catfolk man | GPT medium (set) | | 25 | 5.7% | |
| | v1 1k | 253,85,183 (pink) | **293,094** (not keyed) | 0.06% | 4 |
| | 2.0 medium 1k | 218,3,117 (crimson-magenta) | 3 | 0% | 3 |
| | 2.0 medium 2k | 211,21,120 | 127 | 0% | 4 |
| dragonkin woman | GPT medium (set) | | 71 | 11.1% | |
| | v1 1k | 154,52,112 (mauve; a full indoor scene) | **3,461** | 0.2% | 6 |
| | 2.0 medium 1k | (timed out at the game's 180 s) | | | |
| | 2.0 medium 2k | 253,3,240 | 5 | 0% | 2 |

- **v1 does not draw magenta**: it draws hot pink or mauve, which the key (it takes the background as the pixels within 60 of #FF00FF) does not recognise, so the background stays. A re-key that first moves the border's own colour onto #FF00FF (`rekey.py`, not the game's code) cut the westerner's leftover from 128,831 to 1,489 px and the catfolk's from 517,144 to 19,058 px on the full splash, but made the dragonkin worse (its border was a scene, not a flat colour).
- **2.0 medium draws a near-magenta** (G under 25) and the game's key works: 3-230 px left on the figure, as clean as GPT's set art (25-71 px) and with less edge fringe. Its JPEG noise on the flat background is small (mean spread 4-8 levels).
- **Layout:** the splash is a composite (the figure left, a cyan line, four face portraits right). v1 broke it every time (two cyan lines, boxes round the faces, a framed scene); 2.0 kept it, with the usual flags (faces touching an edge). Enclosed transparent gaps were small on 2.0 (largest 118 px at 1k), no lost body parts.
- **2k buys nothing in the game now:** the pipeline fits every splash to 1024×1024 (`SPLASH_SIZE`), so the 2k PNG ($0.08) is downscaled to the same pixels as 1k ($0.06).
- **Time:** v1 9-10 s; 2.0 medium 89-125 s a splash in the pipeline (one passed 180 s and the game aborted it).

## 4. Sprite sheets (2 mercs × 2 models, the edit on the magenta template with the Grok splash)

The `images` array works: both models took the two inputs (template + splash) as `images: [{url: data URI, type: image_url}, …]` (the docs confirm: up to five, refer to them as `<IMAGE_0>`, `<IMAGE_1>`; mutually exclusive with `image`).

| merc | model | output | $ | s | cut.py sheet checks | Haiku: cells / same character / quality |
|---|---|---|---|---|---|---|
| westerner woman | v1 1k | 1152×896 JPEG | 0.024 | 18 | **0 row lines (the cyan grid is gone: the cut cannot find the rows)**, 9 frames touch their edge | 15 poses for 14, no cyan lines / 3 / 3 |
| westerner woman | 2.0 medium 1k | 1152×896 JPEG | 0.08 | 82 | 12 frames touch their edge; feet 10-20 px above the cell floor | 14 in their cells / 4 / 3 |
| catfolk man | v1 1k | 1152×896 JPEG | 0.024 | 13 | 10 frames touch their edge | 14, lines kept / 3 (a shirtless pose) / 3 |
| catfolk man | 2.0 medium 1k | 1136×912 JPEG | 0.08 | 76 | 8 frames touch their edge; 3 standing frames 84-90% of the idle; feet above the floor | 14 (+1 in the wide cell) / 4 / 3 |

For scale, the game's GPT sheets also carry flags: of 96 GPT sheet runs in the play folder, 65 have "frames touch their edge", 66 "standing frames differ in size" and only 6 have no sheet flag. So 2.0's flags are ordinary; v1 losing the cyan grid is the one fatal fault.

## 5. Haiku reads (`reads/*.txt`)

Splashes (the cut figure on grey beside the merc's GPT set splash): full body in frame on all eight; on-model 3/5 (2.0 2k westerner 4/5); hands the common fault (mitten hands on the catfolk at both models); style match to GPT 2-3/5 ("more painted / Western comic", "heavier outlines"); quality 2/5 for v1 and 2-3/5 for 2.0. Haiku also marked most splashes "not cut out" because of the scene behind the figure: that is the splash's vignette, which the prompt asks for (GPT's set splash it compared against has none), so it is not a Grok fault. Sheets: v1 3/5 with the missing grid and an extra pose; 2.0 3/5 "usable for cutting sprites: consistent character, full-body framing, clean separators", same character 4/5. (My read script cut the pose list at 1,600 characters, so the pose-by-pose match was not checked.)

## Samples (`samples/`, all under 240 KB)

- `splash-ww.jpg`, `splash-cm.jpg`, `splash-dw.jpg`: one strip a merc, the cut figures on grey: GPT medium (set) | v1 1k | 2.0 medium 1k | 2.0 medium 2k (dw's 2.0 1k timed out).
- `raw-ww-v1-1k.jpg`, `raw-ww-v2med-1k.jpg`, `raw-cm-v1-1k.jpg`, `raw-cm-v2med-1k.jpg`: xAI's raw splash before the key: v1's pink and framed layouts against 2.0's magenta.
- `sheet-ww-v1-1k.jpg`, `sheet-ww-v2med-1k.jpg`, `sheet-cm-v1-1k.jpg`, `sheet-cm-v2med-1k.jpg`: the four sheets as fitted (magenta, before the cut).
- `transparent-ask-v1-1k-words.jpg`, `transparent-ask-v2-med-2k-words.jpg`: what "transparent background" in words gives.

## Found in the game's Grok image code (for whoever owns `src/ai/images.ts` / `server/unitart.ts`; nothing edited)

1. `grokImageUsd` leaves out the edit's input charge: a 2.0 sheet costs $0.08, not $0.06 (v1 $0.024, not $0.02). The answer's `usage.cost_in_usd_ticks` gives the real cost.
2. The 180 s timeout is too short for 2.0 medium (89-125 s typical, one over 180 s); its error reads "OpenAI: timed out" for a Grok call.
3. The key assumes #FF00FF; with v1 it fails (pink background left). Normalising the border colour first helps v1 but is not enough to make v1 usable (the layout breaks anyway).
4. 2k is wasted on the splash (fitted to 1024).

## Verdict

**grok-imagine-image-2.0 at medium 1k ($0.06 a splash, $0.08 a sheet, 1.5-2 min each) is usable for both the splash and the sheet** through the game's existing magenta path: it draws a near-magenta the game's key cuts as cleanly as GPT's art, keeps the splash's layout and the sheet's cyan grid, and its sheets carry the same kinds of flags GPT's do; Haiku scores it 3/5 against GPT's set art, a more painted, Western-comic look (style match 2-3/5) with weak hands. **grok-imagine-image (v1, $0.02) is not usable**: it draws hot pink or mauve instead of magenta (the key leaves it), breaks the splash layout every time and lost the sheet's grid once. Transparency is not available (the `background: transparent` parameter is refused for this team), 2k adds nothing because the pipeline works at 1024, and 2.0 needs a timeout over 180 s.
