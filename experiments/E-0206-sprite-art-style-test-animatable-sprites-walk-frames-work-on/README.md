---
id: E-0206
title: sprite art style test: animatable sprites (walk frames, work on tiles) in several styles, splash kept
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which sprite style, drawn by gpt-image-2 from a merc's kept splash, gives animatable frames (3-frame walk, 2-frame work, attack wind-up and strike) that read at fight and tile size?
verdict: FINAL design (D-0565): gpt-image-2.5 Sunburst at medium, a 1024x1024 splash + four three-quarter faces, then a 1280x1024 5x3 mini-anime sheet (idle, idle, leisure, rest, rest / serious, hurt, victory, work, work / walk, walk, wind-up, wide attack) with that image supplied, $0.044 a merc; walk/attack on the bottom row keeps the rows even; the prompt wording may still improve
decisions: [D-0563, D-0564, D-0565, D-0566, D-0567, D-0568, D-0569]             # decisions it led to or proposed, e.g. [D-0005]
commit: 934089c9
---

## Question

The designer, 2026-11-13 (verbatim): "i want to do an experiment for arstyle of this game with u. ... i think our current sprie arstyle isnt good. I want u to create an artifact with several proposed arstyles. keep the SPLASH artstyle, its excellent. just the sprite. Goal: we want for example, for walking to have two (or three?) sprites so it looks animated. We want sprites of them working too so we can put it on the tiles. and others."

Today's sprites (E-0041) are the splash shrunk down: hatching and thin straps blur at fight size, and there is one drawing per pose, so nothing loops. Would change our minds: a style whose frames drift so much between cells that a loop jitters, or one that loses the character's identity against the splash.

## Setup

`node gen.mjs <style> <char>`: one gpt-image-2 `images/edits` call, quality low, 2048x1024, with the E-0041 splash (left third of the sheet, `raw/ref/`) as the reference image. The prompt (in `gen.mjs`, saved per run in `raw/*.txt`) asks for a 5x2 sheet: idle, walk 1-3 (left foot, passing, right foot), hurt / attack wind-up, strike, work 1-2, cheer, on magenta. Characters: wolfkin greatsword (E-0041 `wolfkin-man/two-handed`, works mining) and human alchemist (`human-woman/alchemy`, works brewing). Styles: `hibit`, `lobit`, `mini`, `flat` (dropped, came out as `mini`), `flat2` (flat at the splash's tall proportions), `topview` (asked for a top-down pawn, drew an SD chibi; shown as "SD chibi"). n=1 each, 12 calls, $0.147.

`python3 cut.py`: magenta key, equal 5x2 cells, every frame's feet put on one line. Pixel styles get true pixels: box-downscaled so the figure is 96 px (hibit) or 48 px (lobit) tall, then one k-means palette per sheet (48 or 20 colours) fitted on opaque pixels of all ten frames. `python3 build.py <out.html>` builds the review page from `page.html` (walk plays 1-2-3-2, work loops 7-8, on the fight backdrop and on Mine / Alchemy Lab tiles).

Artifact: https://claude.ai/artifact/YVGuumCNE1HQWyGABDnewu

## Result

- **All 12 sheets kept the character from the splash reference** (colours, gear, outfit, build), all 10 cells in the asked order, no extra limbs seen, no moderation blocks. $0.0122-0.0124 per sheet (the reference image adds ~$0.006 against a plain generation).
- **Walk frames differ mostly in the legs**: a readable stride at 6 frames a second; the upper body barely changes, so the loop reads as a march more than a bounce.
- **Pixel quantizing per frame with median cut tinted grey fur and brown leather red** (16-40 colours); one k-means palette per sheet on opaque pixels fixed it and keeps colours steady across frames (`samples/pixel-frames-true-pixels.png`). One leftover: the hi-bit alchemist's green steam took a pink palette entry.
- **Asking for "top-down pawn" while giving a side-view splash as reference gave a side-view SD chibi.** The side-view work frames stand on the top-view tiles and read fine, so no top-down sprite was chased.
- Sheets: `samples/sheets-<style>.jpg` (wolf on top, alchemist below).

## Round 2 (designer, 2026-11-13)

The designer, verbatim: "(1) try walking only use two animations. (2) these are generatable in one query right? i.e., the query should ask for the splash, and all the sprites? (3) need a mechanism to prevent the "clipping" issues. id suggest asking the ai to clearly demarcate the spries or something. need a mechanism to allow wide sprites especially for strike, work, etc -- the choice is between hi bit pixel or mini anime." Then: "the issue right now is the characters doesnt "stand still" when walking since they have diff offsets i think / probably cropping issues honestly", and "dont make from existing splash. thats too expensive".

**Setup:** `node gen2.mjs one <hibit|mini> <wolf|alch>`: one generations call, gpt-image-2 low, 3072x1024. The left third holds the splash, using E-0041's splash lines, `subject()`, STYLE and RENDER_C verbatim. The right two thirds hold nine sprites, each inside a cyan-outlined box on magenta: six narrow boxes on top (idle, walk A, walk B, hurt, cheer, wind-up) and three double-width boxes below (strike, work A, work B). `python3 cut2.py` finds the boxes (cyan components with a thin fill), walks inward past the line and its fringe, keys the magenta, drops specks and flags any figure pixel within 4 px of the box edge. It records each frame's ground row and torso x (the median opaque x in a band 55-85% of the idle height up from the feet). `python3 build2.py <out.html>` builds `page2.html`. n=1 per style and merc, 4 calls, $0.0085-0.0086 each. Four `ref` (from-splash edits) calls were started and killed at the designer's word; they may still bill up to ~$0.05, and no image was saved. `gen2.mjs ref` stays in the script but is not to be used.

**Result:**
- **One call is enough.** The splash comes out in today's style and the sprites in the asked style, clearly separated, all four on the first try. It costs less than round 1's from-splash edits ($0.0086 against $0.012), because there is no input image and the output token count is about the same. The new splashes are new drawings from the same spec (the wolf's harness and colours differ from today's), at about the same quality (`samples/r2-sheet-*.jpg`).
- **The boxes work.** The model drew exactly nine boxes in the asked 6 + 3 layout on all four sheets (one sheet added a stray partial line, which the size filter ignores). 35 of 36 frames are clear of their box edge; the one touch is a small potion bottle beside the mini alchemist's cauldron in work A. The wide boxes hold the full strike reach and the rock or cauldron.
- **Anchors fix the walk jitter.** Lined up by feet and chest, the body holds still across walk A and walk B, and the wind-up and strike pivot on the body (`samples/r2-frames-aligned.png`; the page's "As cut" toggle shows the old jitter).
- Leftovers: the hi-bit wolf's hurt pose shows a bare skin chest (finding: name a furry chest); the mini wolf's bulge reads strongly at sprite size; the hi-bit alchemist's two walk frames differ only a little.

## Round 3 (designer, 2026-11-13)

The designer, verbatim: "can you test making the spritesheet into three rows instead of two rows? the boxes work very well but it should use the entire pixels i think, some wasted pixels on margins. and the splash should be boxed too. try low and medium. then also try one where you on low create the splash first and the sprite in a separate prompt. ALSO, make sure its using the same prompt used to generate the original arts, because the quality here is noticably lower than the one before?" Mid-run: "for the "combined" one, you need to make the proportion better. the space you provide for the splash art is way too narrow." and "why 1536 height instead of the usual 1024?"

**Setup:** `gen3.mjs` (generations only). The prompt reuses E-0041 `prompt.mjs`'s sentences verbatim (use line, subject via `subject()`, adult line, splash line with `splashSize`, `hurtTears`, the self-contained line, two arms and legs, silhouette and whole-clothes lines, STYLE and RENDER_C) and each spec's own poses. New: ten boxes filling the image edge to edge with thin gaps, a boxed splash, sprite boxes in 3 rows (4 narrow / 2 narrow + wide strike / 2 wide work), standing height 75% of the box, and a "Sprites only:" style line. Layouts: 3a `r3-one-*` 2048x1536 with the splash in the left third (683x1536, too narrow per the designer); 3b `r3b-one-*` 2560x1536 with the splash in the left two fifths (1024x1536); 3c `r3c-one-*` 2048x1024 with the splash in the left third (E-0041's 683x1024 panel); two prompts `r3-splash-*` (1024x1536) + `r3-sprites-*` (1536x1536). Low and medium for every one-call layout, both styles, both mercs: 28 calls. `cut3.py` finds boxes from line profiles (rows and columns over 30% cyan or its blended fringe, so broken lines still split cells), keys each box with E-0041's own per-region backdrop measure, clears line fringe on the box rim, and flags a frame when a component of at least 0.5% of the figure reaches the box edge. `build3.py` + `page3.html` make the page.

**Result:**

| layout | size | low: image tokens, $/merc | medium: image tokens, $/merc |
|---|---|---|---|
| E-0041 sheet (for reference) | 2048x1024 | 132, ~$0.006 | - |
| round 2 | 3072x1024 | 103, $0.0086 | - |
| 3a | 2048x1536 | 247, $0.014 | 2223, $0.073 |
| 3b | 2560x1536 | 238, $0.0137 | 2065, $0.068 |
| 3c | 2048x1024 | 132, $0.0105 | 1180, $0.042 |
| two prompts | 1024x1536 + 1536x1536 | 158 + 279, $0.021 | - |

- **Round 2's quality drop was the image-token budget.** At low, gpt-image-2 gives a sheet a token count set by its shape: 3072x1024 got fewer than 2048x1024 while drawing 10 figures. Every round-3 sheet looks sharper than round 2; medium is sharper still.
- **The prompt text is now most of a low call's cost:** about 1,300 input tokens ($0.0065) against E-0041's shorter prompt; trimming it would bring 3c low near $0.006.
- **The boxed 3-row layout holds on all 28 sheets** once box finding uses line profiles (three sheets drew broken lines that merged interiors in the first cutter). Edge flags are mostly props drawn across a wide box (the alchemist's bench, the wolf's rubble), a few are weapon tips at 75% standing height.
- **Two prompts drift:** without the splash, the sprite call changes outfit details (the harness, skirt vs shorts), and it costs more than one call.
- **Hi-bit frames are shrunk to 96 px, so medium mostly improves the splash** for that style; mini anime keeps the extra detail in the sprites.
- The medium alchemist at 2048x1024 drew a silhouette bystander in both work frames: E-0041's silhouette line invites one; drop it for work frames.

## Control: leak or prompting (designer, 2026-11-13)

The designer, verbatim: "ok first, are you sure the prompts are the same? because even for the splash only one, the two looks very different?" and "in particular we are creating basically two parts with very different artstyles so i want to see if the artsytle "leaks" or if it was your bad prompting that causes it."

**The prompts were not the same.** gen3.mjs reused E-0041's sentences and style lines word for word, but (1) the splash-only prompt drops the sheet context and draws one figure on 1024x1536 instead of a 683x1024 panel; (2) the combined prompt adds the box layout, nine sprite lines and a "Sprites only:" style line; (3) today's reference sheets were drawn from older E-0041 versions (wolf at commit d5984212, 2026-11-02 22:48, as the "Wolfkin berserker"; alchemist from a7e8b978), and the specs were rewritten on 2026-11-04 (the wolf is now the "greatsword vanguard", a different persona, a new hurt line, the self-contained-cell lines).

**Setup:** `gen-control.mjs`: E-0041's exact sheet prompt at its exact settings (generations, 2048x1024, low), frozen in `prompts-e41/`: the old versions rebuilt from git (`git show <commit>:experiments/E-0041-…/{prompt.mjs,units.mjs,specs/…}`, then `sheet({ who: subject(sp), … })`) and the current version. 4 calls, $0.035. The old wolf prompt cost exactly $0.0084, the same as E-0041's ledger, which confirms the rebuild is identical.

**Result** (`samples/control-splash-wolf.jpg`, `samples/control-splash-alch.jpg`; left to right: today's, the old prompt rerun, the current prompt, combined hi-bit 2048x1024, combined mini 2048x1024, splash alone): rerunning the identical old prompt already changes the cape, harness, sword, coat and pose. The combined sheets' splashes keep the inked cel-shaded anime style: no pixel or chibi style is visible in them, and they differ from today's about as much as the rerun does. The splash alone looks shinier and more painted (one figure gets the whole canvas). n=1 per condition: this rules out a strong leak, not a subtle one.

**Size check (designer: "is it because of the size? can you try 1024 x 1024 for the splash art for example?"):** `SIZE=1024x1024 TAG=a|b node gen3.mjs splash <wolf|alch>`, the same splash-only prompt, two draws per merc, 4 calls, $0.033; 1024x1024 low gets 196 image tokens (1024x1536: 158). Result (`samples/control-splash-size-*.jpg`): all four square draws and the 1024x1536 draw share one look, richer than the panel splashes (glossier leather, finer fur and cloth, more ornament, a bigger figure); both square draws differ from the panel in the same way, so the canvas (image tokens per figure) sets the look, not the wording or chance. Squares fill the frame more (the wolf's sword reaches the edge in draw a).

## Round 3d: the square splash (designer, 2026-11-13)

The designer, verbatim: "yeah the square one is EXCELLENT. try these next: using the 1024x1024 generate the spreadsheet, and using one prompt to generate ths epreadsheet and splash together, witht he splash taking a full 1024x1024 and the rest by the sprite (so forexample, can try 3xxx x 1024."

**Setup:** (A) two squares: `SIZE=1024x1024 node gen3.mjs sprites <style> <char>` (the 3-row sprite prompt alone), paired with the square splash draw a; (B) `node gen3.mjs one3072 <style> <char> <low|medium>`: 3072x1024, a square 1024x1024 splash box on the left third, sprites in 2 rows on the right (six narrow, three wide; this shape fits 2 rows). 12 calls, $0.247.

**Result** (`samples/r3d-splash-*.jpg`, `samples/r3-two-squares-*.jpg`):
- 3072x1024 low gets 103 image tokens for the whole sheet: muddy splashes, an odd red brief on the hi-bit wolf, and box lines on the mini alchemist too faint to cut (8 of 10 boxes found; left uncut).
- 3072x1024 medium (988 tokens, $0.036) gives decent splashes, but the mini alchemist's splash drifts toward the flatter sprite style: a mild leak, n=1.
- Two squares: the splash alone keeps the look the designer called excellent; the 1024x1024 sprite sheet gets its own 196 tokens and draws crisp sprites; outfit details stayed close to the splash without a reference. $0.0083 + $0.0115 = $0.020 a merc (about $7.50 for 384).

**Price table (designer: "price comparison for all 4 combinations" — "2 queries vs 1 query" and "low vs medium"):** medium at 1024x1024 measured with one splash and one sprite sheet (`SIZE=1024x1024 QUALITY=medium TAG=med`, 2 calls, $0.113): 1756 image tokens each (the whole 3072x1024 sheet gets 988 at medium).

| method | low $/merc | medium $/merc | low, 384 mercs | medium, 384 mercs |
|---|---|---|---|---|
| 2 queries (1024x1024 splash + 1024x1024 sprites) | 0.0083 + 0.0114 = 0.0197 | 0.0551 + 0.0583 = 0.113 | $7.60 | $43.50 |
| 1 query (3072x1024, square splash box) | 0.0095 | 0.0361 | $3.65 | $13.90 |

Mixed: medium splash + low sprites $0.067 a merc ($25.50 for 384). Image tokens: 2 queries low 196 + 196, medium 1756 + 1756; 1 query low 103, medium 988.

**Splash supplied (designer: "try one more then with the splash supplied and in particular list the cost too"):** `node gen3.mjs spritesref hibit wolf`: images/edits, 1024x1024 low, the square splash draw a as the reference, the sprite prompt with one lead line ("The reference image is this character's splash art: draw the sprites as exactly this character…"). 1 call. Usage: 1,152 text + 1,024 image input tokens, 196 output; **$0.0198** (image input at E-0037's $8/M, an unverified rate for gpt-image-2), against $0.0115 from text only. The sprites keep the splash's long dark cape with white fur trim, the red arm and leg straps, the dark rune blade and the laced boots; from text only they drew a short red cape and a different sword (`samples/r3-squares-ref-and-medium-wolf.jpg`). Two squares with the splash supplied: **$0.0281 a merc at low ($10.80 for 384)**, about $0.122 at medium (the low surcharge added to the measured medium sheet; $46.70). The medium squares (price check) are now on the page too, wolf only.

## Round 4: the new frame set (designer, 2026-11-13)

The designer, verbatim: "yea splash supplied low looks best. try asking for the following changes: (1) for walking ENSURE the two are different foot forward (eg one left one right) or otherwise make sure they look good animated. base pose similarly should have two arts (eg just chest heaving or even bigger ones, think fire emblem sprites). victory pose can have just one for now, we can animate it alternating with the base sprite. Attacking having two is good (wind up and attack). Work should not have too much props, since theyll be attached to tiles. the attacking one using two sprite wide is good. fwork should not have too much props as little as possible is probably better since theyll get attached to tiles. pls experiment if we make work into just one tile does it still look good or no? (probably not). total 12 tiles i think: 2 base, 2 walk, 1 victory, 1 damaged, 1 WIDE attacking (remove wind up for now), two WIDE work. lets use the splash + sprite call on low for these xperimtnets"

**Setup:** `node gen4.mjs <hibit|mini> <wolf|alch> <wide|narrow>`: images/edits, 1024x1024, low, the round-3 square splash draw a supplied. 12 box units in 3 rows: idle A, idle B, walk A, walk B / hurt, victory, wide attack / work A and B (two wide boxes, or two narrow boxes with the rest of the row left empty). New prompt lines: idle B "breathing in: the chest heaved up, the shoulders raised, the weapon, hair and cape shifted … like a classic tactics-RPG battle sprite"; walk "the near leg forward … the far leg forward …, so the legs clearly swap"; work "only the character, the tool in their hands and at most one small object they work on; no tables, benches, shelves, piles, furniture or scenery, because the game places them on a building tile"; silhouettes only when a pose names another person. 8 calls, $0.161 ($0.0199-0.0204 each). `cut4.py` (from cut3, drops empty boxes, counts only top/left/right edge touches since feet stand on the bottom line) and `build4.py` + `page4.html` (idle A/B loop, walk A/B, idle to attack, victory alternating with idle A, work A/B on the tiles; style and work-box toggles).

**Result** (`samples/r4-*-wide-vs-narrow.jpg`):
- The walk legs swap clearly in all 8 sheets. Idle B reads as a breath (chest and shoulders up), subtly on some.
- The props rule wins over the spec: the alchemist's bench is gone (flasks in hand only), the wolf keeps one rock.
- Narrow work boxes still read with props this small; the wolf's pickaxe swing gets cramped, and the alchemist barely changes.
- Edge touches (top, left, right): 0-4 frames per sheet, except the mini wolf narrow sheet (all 9, the greatsword reaching the box sides).
- Cost of the method: splash $0.0083 + sprites $0.020 = $0.028 a merc ($10.80 for 384).

## Round 5 (made, not yet reviewed) and prompt research (designer, 2026-11-13)

The designer, verbatim: "it doesnt (1) walk doesnt work, it still puts the same leg forward. -- idle good, victory good, work props: pls fix the specs. narrow is a lot better, so we have to extra space. in that case, try this. if walking with two still doesnt work after you fix it (still "sliding"), try three sprites instead. the extra should go to a new resting sprite (eg sitting down), and, for the one where we still keep two walking sprite, for attack windup. for style, just do mini anime only." Then: "(alternatively you can also try it for resting alternate so resting is animatd)", "for walking shouldnt you instruct it clearly with: walk with left lag in front, then the other walk with right leg in front so that it animates cleanly with the previous?", and "pls resarech only what prompt to write for sprite writing for gpt etc."

Round 4's walk failed: the "near leg / far leg" wording still drew the same leg forward (Claude misjudged it as working). `gen5.mjs` (mini only, narrow work, `specs-r5-work.json` rewrites the two test mercs' work poses without furniture) names walk frames by outline (step: legs wide apart; passing: legs together, one knee lifted), in two layouts (w2: 2-frame walk + wind-up + rest; w3: 3-frame walk + rest). 4 calls, $0.083, sheets in raw/r5-*; not reviewed or shown yet, at the designer's word (research first).

**Research** (sources: OpenAI forum threads "Developing sprite sheets with gpt-image-2" (topic 1379831, Apr-Nov 2026) and "Limb placement for different walking steps" (1380627); dredyson.com "I tested every solution for developing sprite sheets with gpt-image-2" (May 2026, impressions, no controls); OpenAI's Codex `hatch-pet` skill (github.com/openai/skills, skills/.curated/hatch-pet); OpenAI's image generation and image prompting guides, model pages and pricing (developers.openai.com); fuser.studio GPT Image prompt guide):
- **Walk legs are a known gpt-image failure.** Users report the model "keeps collapsing into only 1 walking frame", reads "left leg" as the screen's left, and swaps limbs; text descriptions (even from a vision model) do not fix it.
- **What works best per users: a pose reference image.** Image 1 a pose (3D mannequin, numbered pose diagram or posable figure), Image 2 the character, "transfer only the pose", "WITHOUT MIRRORING", "Do not swap left/right limb assignments"; 60-70% right first time, rerun the same prompt 2-3 times rather than asking for fixes. Pixel-art or low-res pose references fail (limb order unclear). Frame-by-frame beats whole sheets for pose accuracy; a final "normalize the style, character consistency and size … keeping all the poses intact" pass keeps 85-90% of poses (impressions).
- **OpenAI's own sprite pipeline (hatch-pet):** one generation call per animation row (a horizontal strip of N frames), with a canonical base image as the identity reference and a drawn layout guide image (cell outlines, safe-area box, centre lines) as a second input "only for slot count, spacing, centering, and padding"; a cadence rule ("must alternate visibly across the 8 frames instead of repeating one nearly static stride"); idle as subtle breathing and blink; running-left made by mirroring running-right; a chroma key colour chosen farthest from the character's colours; QA checks for frame count, edge pixels and size outliers, and row-only regeneration on failure.
- **OpenAI prompting guidance:** labelled sections in a fixed order (scene → subject → details → constraints), "Image 1: … Image 2: …" roles for each input and how they interact, invariants repeated on every call, multi-panel images described "Panel 1: …, Panel 2: …".
- **Newer models:** gpt-image-2.5 (Sunburst, Flare; snapshot 2026-09-08) and gpt-image-2.6 (Sunburst for detail and precise edits, Flare for speed), same token prices as measured here ($5/M text in, $8/M image in, $30/M image out), quality up to xhigh/max, a `complexity` parameter on 2.6; one forum user says 2.5 Sunburst "is much better at this". **gpt-image-2.6 can output an animated GIF** (`output_format: "gif"`, `frame_count` 2-16, `frame_duration_ms`), also from the edits endpoint with reference images; per-GIF cost is not published.

## Round 6: the newer models, prices measured (designer, 2026-11-13)

The designer, verbatim: "you can test the new models in particular the prices."

**Setup:** `node gen6.mjs <model> <splash|sprites|gif> [quality] [frames]`, models gpt-image-2.5-sunburst, gpt-image-2.5-flare, gpt-image-2.6-sunburst, gpt-image-2.6-flare (all callable on this account). Prompts verbatim from the gpt-image-2 runs: splash = `raw/r3-splash-wolf-1024x1024-a.txt` (generations, 1024x1024); sprites = `raw/r5-mini-wolf-w3.txt` (edits, 1024x1024, the gpt-image-2 splash draw a supplied); gif = a short walk-loop prompt in `gen6.mjs` (edits, the same splash, `output_format: gif`, 4 frames, 200 ms, 512x512, 2.6 only). 15 calls, $0.395. Usage is logged raw in cost.json; dollars use the published rates ($5/M text in, $8/M image in, $30/M image out, the same for 2, 2.5 and 2.6).

Artifact (prices + samples): https://claude.ai/artifact/AavibShMUaQoiroX6kVpjE (built by `build6.py` + `page6.html`).

**Result** (`samples/r6-splash-models.jpg`, `samples/r6-sprites-models.jpg`, `samples/r6-gpt-image-2.6-*-gif-frames.jpg`):

| model | splash 1024 low | splash 1024 medium | sprites low (splash supplied) | sprites medium | two calls x 384, low / medium |
|---|---|---|---|---|---|
| gpt-image-2 | 196 tok, $0.0083 | 1756 tok, $0.055 | $0.021 | ~$0.066 (est.) | $11 / ~$46 |
| gpt-image-2.5 (Sunburst = Flare) | 196 tok, $0.0083 | **439 tok, $0.0155** | $0.021 | **$0.028** (Sunburst) | $11 / **$17** |
| gpt-image-2.6 (Sunburst = Flare) | 824 tok, $0.027 | 1449 tok, $0.046 | $0.040 | - | $26 / - |

- Sunburst and Flare cost the same within a version; Flare is faster (2.6: 10-13 s against 25-46 s).
- All four new models draw the square splash at least as well as gpt-image-2 at the same quality; 2.6 is the most polished.
- All models drew round 5's step/passing walk frames with distinct leg outlines (round 5 not yet shown to the designer).
- gpt-image-2.6 GIFs (4 frames, $0.026): both ignored the magenta background (red, grey); Flare's frames read as a real walk cycle with the legs swapping.

## Round 7: gpt-image-2.5 Sunburst, both mercs (designer, 2026-11-13)

The designer, verbatim: "ok i think we can do gpt 2.5 low for splash and medium for sprites for now. pls try with both wolf and alch and show me the results in the artifact.", "(sunburst looks better btw. whats the diff?)", "wait wait no, pls test first: does sunburst works with only two sprites for walk?", "ok how about this then, do only two poses for walk, but one is mid stride, one is the "passing"".

**Setup:** `gen7.mjs` (from gen5): `gpt-image-2.5-sunburst`; `splash <char>` = generations, 1024x1024, low, E-0041's splash prompt; `sprites <char> <w2|w2p|w3>` = edits, 1024x1024, medium, that splash supplied, round 5's mini prompt with the fixed work specs, narrow work, a rest frame. w2: walk A "the character's left leg in front", walk B the right leg (the designer's wording) plus a wind-up; w2p: walk A the left step, walk B passing, plus a wind-up; w3: left step, passing, right step. 2 splashes + 6 sheets, $0.186. `cut7.py`, `build7.py` + `page7.html` (published to the sprite style artifact).

**Result** (`samples/r7-*-splash-w2-w3.jpg`, `samples/r7-walk-frames.jpg`, `samples/r7-walk-w2p.jpg`):
- Left/right steps (w2) came out as the same stride twice for both mercs (the overlay of A and B nearly coincides); so did w3's two steps (A and C).
- Mid-stride + passing (w2p) gives clearly different leg outlines for both mercs: the walk animates with a bob instead of sliding.
- Splash $0.0082-0.0083, sprite sheet $0.0279-0.0284: $0.036 a merc.
- The wolf's greatsword reaches the box edges in most frames of the w2p sheet; the alchemist's rest pose sits close to its box edges.

## Round 8: five boxes a row, medium for both (designer, 2026-11-13)

The designer, verbatim, in order:
- "also pls try making the image slightly wider so we can fit FIVE images per row (by slightly i mean enough so 5x3 is the same box size for each as before). try with: base1, base2, walk1, walk2, victory | rest1, rest2, wind up, attacking (two size) | damaged, work1, work2, work3, work4 (here pick the top two skills, eg mining and doctor)."
- "(alternatively make the work two cells wide each)", then "no for two wide dont want fourth row", "just remove the "second ojb"".
- "actually just use medium for both splash and sprite".
- "why is the third row misaligned?", then "try a fwe times more. if it is indeed keeps getting misaligned we go back to four images per row.", "you can try playing with the prompt too, eg instructing them to have exact sizes for the grid".
- "try this too: keep 5x3 grid. top one is base base walk walk victory. second is damaged work1 work2 work3 work4 (two kidns of work, each one cell). thrid is: rest1, rest2, wind up, attack (2 wide)." and "maybe having a weird two-wide in second row is causing ai to get confused."

**Setup:**
- **Generator:** `gen8.mjs` (from gen7): gpt-image-2.5-sunburst, edits, 1280x1024 (boxes 256x341 as in the 1024x1024 4x3 sheet), medium. The splash is supplied: the round-7 low splash, or `SPLASHQ=medium` for a medium splash drawn by `gen7.mjs`.
- **Trades:** two per merc from `specs-r8-work.json`: wolf mining and smithing, alchemist alchemy and cooking, chosen to match existing tile art.
- **Layouts:**
  - default: 5x3, two narrow trades in the bottom row;
  - `LAYOUT=wide4`: 1280x1360, two wide trades on a fourth row;
  - `LAYOUT=wide3`: 5x3, bottom row hurt + one trade in two wide boxes;
  - `LAYOUT=swap`: the designer's layout; the attack is the only wide box, last in the bottom row.
- **Grid wording:** `GRID=px` adds exact pixel sizes; `GRID=merge` describes a 5x3 grid with the wide boxes as merged cells.
- **Checker:** `grid-check.py` measures each sheet's vertical box lines against the asked grid.
- **Calls:** 26, plus one moderation refusal, $0.66 in all.

**Result:**
- **Price:**
  - a medium 1280x1024 sprite sheet gets 378 image tokens, $0.0264-0.0272;
  - a medium splash gets 439, $0.0155;
  - per merc, $0.042.
- **Moderation:** one medium wolf splash was refused for "violence"; it passed unchanged on a retry.
- **Grid alignment (worst line miss per sheet):**

| layout | sheets | aligned within ~20 px |
|---|---|---|
| bottom row 1 narrow + 2 wide, plain wording | 10 | 1 (others 25-105 px off in that row; rows of 5 narrow or 3 + 1 wide stay within 3-21 px) |
| same + exact pixel sizes | 4 | 3 (one 60 px off) |
| same + merged-cells wording | 4 | 4 (one checker flag is a line hidden by the cape) |
| the designer's swap layout (only the attack wide, last row), plain wording | 4 | 4 (one checker flag is smoke over a line) |
| 5x3 with two narrow trades | 2 | 2 |
| earlier 4x3 sheets (round 7) | 6 | 6 (3-5 px) |

- **Frames:** the walk (mid-stride + passing), the two rest frames and the trades read on both mercs. The wolf's greatsword still reaches the left box edge in most frames, even with a line asking a long weapon at rest to be angled to fit.
- **Samples:** `samples/r8-*-medium-splash-and-sheet.jpg`; raw sheets in raw/r8*.

**4 per row (designer: "ok try a 4 image next: base, base, walk walk | victory damaged work work | rest rest attack (wide)"):** `LAYOUT=four SPLASHQ=medium TAG=a|b node gen8.mjs <char>`. The layout is 1024x1024, 4x3 boxes of 256x341, one trade, no wind-up. Two draws per merc with the same prompt: 4 calls, $0.113.
- **Alignment:** all 4 sheets land within 3 px of the grid on plain box wording.
- **Price:** 439 image tokens, $0.028 a sheet, so with the medium splash $0.044 a merc (~$17 for 384).
- **Frames:** walk (step + passing), idle and rest pairs, victory, hurt and the wide attack read on both mercs. The wolf's sword still touches the left box edge; his rock touches the right edge in work 2.
- **Sample:** `samples/r8f-four-per-row.jpg`; the layout is the default on the artifact.

**Every row three narrow + one wide (designer: "ok 5 per row is better. try this next: base1 base2 victory work1 (wide) | walk1 walk2 damaged work2 (wide) | rest1 rest2 wind up attack (wide0"):**
- **Run:** `LAYOUT=cols SPLASHQ=medium TAG=a|b node gen8.mjs <char>`, 1280x1024, one trade, 4 calls, $0.106.
- **Result:** the columns run perfectly straight (each row's lines within 2 px of the other rows'). The model chose its own proportions: narrow boxes 250-293 px and wide boxes 446-467 px instead of 256 and 512. The alchemist's work frames are drawn closer up. `samples/r8c-columns.jpg`.
- **Designer:** "worse. ok lets keep the 5x3 with onlythe last one attack spanning two. pls put in artifact and show me".
- **Settled:** the 5x3 layout with only the attack spanning two boxes (`LAYOUT=swap`, D-0564's current layout). The artifact now shows only it (`build9.py`, `page9.html`): both mercs, both trades on matching tiles, and both draws per merc in the raw sheets.

## Round 9: splash and four faces on one image (designer, 2026-11-13)

The designer, verbatim: "for the 1024 x 1024 splash image generation, ask ai to generate the splash image on the left, then the 256 / 1024 on the right should be for FOUR boxes of expressions: base, happy/confident, serious, sad/hurt maybe? ... they are used for talking instead", then "we probably can do face cards / splash together, since they are the same art style. generate splash first". The sprite sheet's freed work cells go to leisure and serious (crossed arms): "base1 base2 walk1 walk2 victory | serious, damaged, leisure, work, work | rest1, rest2, wind up, attack (two wide)" (one trade). Talking was dropped as a sprite: the faces carry it.

- **Generator:** `gen9.mjs <wolf|alch>`. gpt-image-2.5-sunburst, images/generations, 1024x1024, medium. E-0041's splash text (`raw/r3-splash-<c>-1024x1024-a.txt`) plus a layout line (a 768x1024 splash panel, a 256-wide column of four 256x256 boxes, cyan lines), a portraits line (chest up, the face toward the viewer, neutral; happy and confident with the spec's own expression; serious and angry; sad and hurt), and the background line. Prompts in `raw/r9-splashfaces-<c>.txt`.
- **Cost:** 439 image tokens, $0.0169 a merc, the same as the splash alone.
- **Grid:** the box lines fell at x 765-769 and y 255-258, 510-513, 766-768 on both (within 2-3 px of 768 and 256/512/768).
- **Look (by eye, against round 8's square splash):** the splash keeps its detail and rendering at 768 wide. The faces match the splash (scar, markings, goggles, choker, vial) and the four expressions read apart; sad shows a tear on both.
- **Flaws:** the wolf's greatsword runs off the panel's left and top edges and a boot touches the bottom (the square splash had room). The alchemist's coat is tattered and her stockings torn in the splash; the round 8 splash had the tattered coat too. The art rule keeps tears for the hurt pose, so E-0041's splash text may need a whole-clothes line.

## Round 10: serious and leisure, faces supplied or not (designer, 2026-11-13)

Layout (the designer): idle A, idle B, walk step, walk passing, victory / serious (arms crossed), hurt, leisure, work A, work B (one trade) / rest A, rest B, wind-up, attack (wide). `gen10.mjs`, 1280x1024 medium edits; leisure poses in `specs-r10.json` (standing, so they differ from the sitting rest). The designer: "pls compare the sprites if you feed just the splash and if you feed both splash and faces. price and results."

| Supplied | Image input tokens | Cost a sheet | Draws (wolf, alch) |
|---|---|---|---|
| Splash + faces (round 9 draw c, 1024x1024) | 1024 | $0.0267-0.0270 | r10 a, r10 b |
| Splash panel only (cropped, 756x1012) | 768 | $0.0246-0.0249 | r10s |

- **Look:** at sprite size both are on model (outfit, scar, goggles, vial); no difference shows beyond draw variance. The faces cost $0.002 more a merc.
- **Poses:** serious (arms crossed) and leisure (the wolf's tankard toast, the alchemist juggling vials) came out as asked on all six.
- **Grid, new failure:** the row heights. `grid-check.py` now also measures the horizontal lines. The alchemist's bottom row comes out short on every draw (heights 363/366/295, 357/356/311, 357/361/306; round 8: 349/353/322, 345/365/314), and her standing figures there are drawn about 20% smaller (wind-up 153-164 px against idle 201 at the saved scale). The wolf's rows are even on 2 of 3 (342/339/343, 340/342/342; draw a 362/351/311). Likely cause: she is drawn tall (long legs, heels, big hair) in the top rows and the model runs out of height. The column check alone missed it.

- **Round 11, the designer's swap** ("ok i think the reason is because we put REST at bottom. lets try switching things around. try: base1, base2, serious, rest1, rest2 | walk1, walk2, leisure, victory, damaged, | work1, work2, wind up, attack (wide)"; `LAYOUT=r11 SUPPLY=splash gen10.mjs`, $0.025 a sheet): the alchemist's rows come out nearly even (353/342/329, 350/338/336), but her bottom row's columns drift 30-36 px (narrow boxes ~240, the wide box wider), and one draw wrote the box numbers 1-14 into the picture. Her figures still shrink a little lower down (wind-up 169-176 px, walk 189-190 against idle 201). The wolf's rows are even (340/342/342) and his cut found all 14 boxes (the checker missed one line hidden by the wind-up's sword, which crosses into the next box).

- **Round 12, the designer's next swap** ("still misaligned and different heights. ok try this: base1, base2, leisure, rest, rest | serious, damaged, victory, work, work | walk, wwalk, wind up, attack (wide)"; `LAYOUT=r12 SUPPLY=splash`): the rows come out even on all three (340-343 px), and the figures keep one scale (alchemist a 190-207 px on every standing frame; b the same but a 177 px wind-up; wolf 187-211). The bottom row's columns drift further, 45-81 px: the narrow boxes shrink and the wide attack box grows. The cutter reads each box from its own lines, so the drift doesn't change the cut frames' scale.

- **Round 12, faces vs splash only** (designer: "yea as long as cutter works its fine", then "next create an artifact with the one supplied witha ll faces and one with just the splash"): r12 sheets with splash + faces supplied (`LAYOUT=r12 gen10.mjs`, $0.0267-0.0270, 1024 image input tokens) against splash only (r12s, $0.0246-0.0249, 768). Per merc with the $0.017 splash-and-faces call: $0.044 against $0.042. Rows even on both (337-344); bottom-row columns drift 42-81 px on all four, which the cutter absorbs. Page: build10.py + page10.html, published as its own artifact.

- **Round 13, per-merc serious and rest poses** (designer: D-0566 "(3) ensure that serious poses depends on the merc, not all cross arms. (4) rest one can include eating, dozing off, etc.", then "lets get your task done first before fable pass: trying out different poses for rest (eg wolfkin eating)"): `LAYOUT=r13 REST=<variant> gen10.mjs`, the r12 prompt with the serious pose and the rest pose (one pose plus what changes in A and in B) read from `specs-r13.json`, and the no-furniture line extended to the resting frames. Four sheets, $0.0268-0.0272 each: wolf eating a meat leg (A biting, B chewing with puffed cheeks), wolf dozing against his planted greatsword (A snoring, head back with "zzz"; B head nodded, sleep bubble), alchemist dozing on her knees (B goggles sliding down), alchemist sipping a glowing potion (B a green puff of a sigh). Serious: the wolf's sword planted with both hands on the pommel, a snarl; the alchemist's hand on hip, flask raised, goggles down. All drew as written. Rows 342/340/342, 341/337/346, 353/341/330, 341/341/342 (all within the 20 px re-roll line); the cutter found 14 boxes on each. The wolf's greatsword touches box lines on most frames (the open framing fix); the alchemist's coat hem is tattered on the sip sheet despite the whole-clothes line. The designer then added D-0568: one-tile poses (rest, work) fit one cell, compact rather than lying flat; all four rests here already do. Page: build11.py + page11.html (serious held, rest looped). The designer: "both good. ok i thinka ll done for you. record and save then go ahead and let fable refine the prompt as best as it can." Both rests per merc are accepted, so the rest pose varies per merc from the spec.

## Fable prompt pass: the base template (designer, 2026-11-13)

The designer: "go ahead and let fable refine the prompt as best as it can", with the goal "the prompt should serve as the BASE for when we later decide to finally allow making images 'on hte fly' instead of precreating images for all character combinations. by BASE i mean ofc itll have to write new stuffs, but it has the fundamnetal parts", then "the crossing box lines, while good to fix, need to ensure the prompt isnt over 'coded'. it is 'fine' ish", "you can let the fable know it can TEST the image generation itself, just limit it to like 100 calls max", "the most important aspsect is IMAGE QUALITY", and "if its shortest prompt that maximize quality then do that."

- **Output:** `prompt-final.mjs` (`splashFacesPrompt`, `spritePrompt`, `SPEC_FIELDS`; fixed parts as constants, per-character slots read from the spec), `specs-final.json` (wolf, alchemist), `specs-final-extra.json` (dragonkin halberd, elf crossbow, catkin sai, human pyromancer, and `wolf0` with the old idle/rest text), `pose-writer-rules.md` (rules for the spec writer), `prompt-final-notes.md` (every change, why, what was measured, risks, rendered prompts). Test runner `gen-final.mjs` + `prompt-variants.mjs`; calls listed in `final-calls.json`.
- **Spend:** 91 image calls, $2.20, no refusals. About $0.043 a merc (was $0.044); prompts about 8% shorter (splash+faces 615/607 to 564/556 words, sheet 1151/1104 to 1049/1003).
- **Better:** clothes whole outside hurt (coat and cape hems clean on 5 of 5 final splashes of the two mercs, against ragged on 2 of 2 accepted r9); the weapon named in the walk (the wolf armed on 6 of 6, unarmed on 13 of 15 drafts without it); the wolf's sword whole inside the splash on 1 of 3 (0 of 5 before); hair matches the splash. Rendering, line and appeal: no wording made them better, so E-0041's style and rendering lines stay word for word (by eye, confirmed: the final wolf and alchemist splashes and sheets look as good as the accepted ones).
- **Spec edits Fable made to the wolf:** idle "the greatsword leaned back on his shoulder with the blade pointing up" (was "resting on his shoulder", which drew it level across the box line) and the sword left out of the eating rest (it came and went between A and B).
- **The template held for four new characters:** all 16 of their sheets cut to 14 boxes; rows within 20 px on the shown sheets (worst 350/333/341). By eye: the elf's cloak is ragged in her splash, so the whole-clothes wording doesn't hold for every outfit.
- **Not held by wording:** a long weapon whole inside the splash panel; the wolf clear of his box lines (cut fine on all 72 sheets, left per "fine ish"); even rows on every draw (1 of 14 final-layout sheets missed by more than 20 px, so the check and re-roll stay).
- **For the designer's eye:** women's sprites are about 3 heads tall with cute faces (the elf most), as on the accepted alchemist sheets; one alchemist hurt frame of 35 lost its skirt (`raw/final-sprites-alch-z1.png`); the wolf's new splashes show nipples on his furry chest.
- **Context-free reader (Opus, the four rendered prompts only):** it parsed both layouts and all 14 boxes correctly. Its main points: the splash Style and Rendering lines read as flat cel and painterly at once (kept: the designer's "keep the SPLASH artstyle"); the walk's "left leg in front" then "near knee lifted" (kept: the measured walk wording); slot text clashing with itself in the alchemist's spec (goggles over the eyes with a "narrow-eyed stare", juggling three vials against one small object, a "bandeau strap"); "chuunibyou" as a persona word may pull the face younger; the alchemist's leaping and jumping poses in a short skirt risk an upskirt read.
- **Page:** build12.py + page12.html.
- **Designer review and the recipe (D-0569):** "for splash art, going out of border is fine. the before one is better than the new one." So call 1 went back to round 9 draw c's wording, minus only its "fit inside the panel with room to spare" clause. Two draws each (`final-splashfaces-<c>-s1/s2`) are large and lively like the accepted ones; the wolf's sword runs past the border. Then "the sprite sheet for the wolf has very very off looking blade ... holding a blade horizontally over his shoulder does not fit". So the pose-writer rules now say every narrow-box pose fits its cell, weapon included, and the wolf's idle and hurt hold the sword upright. On `final-sprites-wolf-s1b` the idle, hurt and walk (sword on the back) all fit; the wind-up still swings overhead past the line. The alchemist's s1 missed rows by 25 px; the re-roll s1b came out 343/342/339. 8 calls, $0.18. The designer: "anyways in general looks good! save and record first." Samples: `samples/recipe-*` with their prompts.

- **Batch API test (2026-11-13; designer: "do test open ai batch api if it takes image calls", then "for the test do verify the cost is indeed half of normal"):** `batch-test.mjs` sent the recipe's two medium calls for the alchemist (specs-final.json, with the D-0573 faces line and the feet-named work pose) as two one-line batches. The edit's input was the accepted `final-splashfaces-alch-s1.png`, uploaded with purpose `vision` and referenced by `file_id`.
  - Both completed with no failures. The splash and faces took 22 min; the sheet took 60 min.
  - Usage matches the direct calls exactly: 798 text in and 439 image out for the splash, 2363 in and 378 out for the sheet. At the published batch rates (half on every image token) that is $0.0086 + $0.0131 = $0.0217 a merc, against $0.043 direct. The key can't read billed costs, so the dashboard shows the actual charge.
  - **The sheet:** row heights 341/340/343, so the grid is even. The work frames now show her whole body, feet apart, so the feet rule works. The four faces move with each expression: a tilt on the grin, a glare, a blushing recoil on shocked.
  - Sample: `samples/batch-alch-b1.jpg`. This led to D-0581 (all image work on the Batch API).

## Attack effects in the example specs (D-1103 point 864, 2026-12-02)

`pose-writer-rules.md` points writers to `specs-final.json` and `specs-final-extra.json` as filled examples, so their three large attack effects are now short. The crossbow bolt is "just leaving the prod", the pyromancer has "a short roaring burst of fire at his palm", and the alchemist's flask is "just leaving his hand with a wisp of green smoke".

## Verdict

**Final (2026-11-13, D-0565):** the designer accepted the FINAL design: the splash + four faces call (round 9 draw c's wording), then the round 12 sheet with that image supplied. Samples: `samples/final-splashfaces-<c>.jpg`, `samples/final-sprites-<c>.jpg`, with the exact prompts in `samples/final-prompt-*.txt`. The prompt wording is open to improvement (next: Fable refines it, then a confirm round).

Round 1: every style is cheap and consistent enough to make the full roster (384 sheets, about $4.70 at low). Proposed pick: **hi-bit pixel** (adult proportions keep the builds, the pixel grid hides frame drift, cleanup is automatic); runner-up clean flat anime (`flat2`). The designer chooses; no decision until then.

## Next

Round 3d: two square calls (1024x1024 splash, then a 1024x1024 boxed 3-row sprite sheet) give the best splash at $0.020 a merc; one 3072x1024 call is muddy at low and leaks mildly at medium. Round 3: the format is a boxed one-call sheet (splash box + 3 sprite rows); the designer picks the style, size (2048x1024 or 2560x1536) and quality. Round 2: the format is settled (one call, boxed 6 + 3 cells, two-frame walk, anchors); the style (hi-bit pixel or mini anime) is the designer's. Then: a medium-quality sample of the pick, a foe sheet in the same style, and the fight stage and tiles wired to frame loops.
