# Sprite effects: how 2D games decorate flat sprites at runtime

E-0389 research, 2026-11-23. Written for the designer, as input to the effects-system design and the later engine choice.

**Our case.** Every character is a set of flat, AI-drawn stills: idle A/B, walk A/B, wind-up, a wide attack, hurt and more. They are anime cel-shaded with a thick dark outline. There is no rig and no layers, and hundreds of characters are made automatically.

**The question.** How do other games make sprites like these feel alive and hit hard? Which of those effects need nothing but the picture, which need extra per-frame data, and can we get that data without touching each character by hand?

**How sure each claim is.**
- Tags: **[V]** a primary or near-primary source. **[C]** a community, datamine, modding or wiki source. **[O]** seen in play only, not confirmed by any source.
- Official technical write-ups are rare for these games. Darkest Dungeon, Octopath, Dead Cells, Hades and Slay the Spire 2 have real developer sources. Limbus Company, Library of Ruina, Brown Dust 2, Live A Hero and Fire Emblem Heroes rest mostly on wikis, mod tools and reviews.

---

## 0. Summary

GAMES_SUMMARY_PLACEHOLDER

---

## 1. Games list

GAMES_TABLE_PLACEHOLDER

---

## 2. Effects that need no per-frame data

All of these work from the frame's alpha channel (its silhouette) or its colours, so they cost nothing per character. The rest of this section assumes one fact about our art: the thick dark outline helps. A glow placed just outside the outline reads cleanly against any background. Effects on painterly art without outlines (Hades, Darkest Dungeon) must fight harder for separation.

Some of them want a little data computed from the alpha. A cutter script can produce it automatically when it slices the sheet, with no model and no hand work:
- **Feet pivot:** the bottom centre of the opaque pixels.
- **Bounding box and body centre:** the centre comes from a morphological "opening" of the silhouette, which strips thin parts like blades, hair and tails and leaves the torso.
- **Chest height:** a fixed fraction of `height_cm`, since the game already scales each sprite to its height.
- **Distance field (SDF):** each pixel's distance to the nearest edge. It gives perfect outlines and glows of any width in one texture sample.
- **Emission points:** a few hundred random opaque pixels, plus a few hundred edge pixels, for particles to spawn from.

| Technique | How it is usually built | Quality / where games use it |
|---|---|---|
| **Hit flash** | The sprite shader blends its colour toward white (or the damage type's colour) for 1–3 frames, keeping alpha: `rgb = mix(rgb, flash, k)`. | Universal and very effective: Slay the Spire, Hades, Octopath enemies [O]. The cheapest "I got hit" signal. |
| **Tint / colour wash** | Multiply or overlay toward a status colour, often pulsing. Keep it luminance-preserving or the art turns muddy. | Good for poison, frost and curse states. Ugly if left on permanently at high strength; pulse it or keep it low. |
| **Outline / outer glow** | Sample the alpha at N offsets (8–16 taps) and keep pixels outside the sprite but near it, or read the SDF band. Colour it, blur it, draw it *behind* the sprite with additive blending. Scroll a noise texture through the band to get flickering flame or smoke. | **The single most "Limbus-like" effect.** It reads as a power-up, selection, buff, ward or element aura. Excellent on outlined art. Known pitfalls ([Unity forum](https://discussions.unity.com/t/how-to-make-better-sprite-outline-shader/784734), [godotshaders](https://godotshaders.com/shader/configurable-canvasitem-outline-shader/)): it needs padding around each frame, and atlas neighbours can bleed in. |
| **Aura behind silhouette** | The same dilated silhouette, drawn bigger, blurred and noise-distorted on a layer behind the sprite. Optionally add particles rising from the edge points. | Strong and readable, for buffs, rage, Dark or Spirit stances. It never covers the face. |
| **Fake rim light** | No normals are needed: `rim = alpha(uv) − alpha(uv + lightDir·d)` lights the edge on the side facing a light, such as the fire source or the caster. | Sells "lit by the fireball" for a few frames. It looks good if subtle. Octopath gets the same effect for real by adding a point light with every battle effect ([Unreal spotlight](https://www.unrealengine.com/en-US/spotlights/octopath-traveler-s-hd-2d-art-style-and-story-make-for-a-jrpg-dream-come-true)). |
| **Auto normal-map lighting** | Generate a normal map per frame from the alpha and brightness ([Laigter](https://laigter.readthedocs.io/en/latest/HowTo/normal-map-generation.html), free with a command-line mode; [SpriteIlluminator](https://www.codeandweb.com/spriteilluminator/documentation/effects)). Then use real 2D lights. | Mixed on cel-shaded anime: the result looks "pillowy". Not worth it early. Rim light and the colour flash give most of the value. |
| **Dissolve / burn-away** | Compare a noise texture to a threshold. Two close thresholds make a glowing edge: `alpha *= step(t, noise)`, then colour the edge band ([gamedevserj tutorial](https://gamedevserj.github.io/posts/dissolve-shader-tutorial), [godotshaders 2D burn edge](https://godotshaders.com/shader/2d-dissolve-with-burn-edge/)). | Excellent for deaths, summons, Dark and Spirit hits, and teleports. Standard in every engine. |
| **Element overlay clipped to the sprite** | Sample a tiling texture (flames, ice crystals, electric arcs, rot) in screen or local space and multiply it by the sprite's alpha, so it never leaves the silhouette. Each element changes the look differently: **Frost:** desaturate, shift blue, add a crystal texture and a white inner rim from the SDF. **Burn:** char the sprite darker from the feet up, add flickering orange on top and embers from the emission points. **Shock:** flicker a high-contrast arc texture and jitter the sprite position. | Good to very good: the main way to show a DoT or status on a flat sprite. Keep it short or pulsing, because the face must stay readable (the readability rule). Limbus mostly shows statuses as icons plus a burst on trigger, not as constant overlays [C/O]. |
| **Particles from the silhouette** | Spawn particles at random opaque or edge pixels of the current frame. Embers rise off a burning target, frost mist falls, dark smoke curls, holy motes glow. Godot has this built in ("Load Emission Mask": solid, border or directed-border pixels, [docs](https://docs.godotengine.org/en/4.4/tutorials/2d/particle_process_material_2d.html)), and so does Unity (Shape module "Sprite" / "Sprite Renderer", [docs](https://docs.unity.com/en-us/engine/current/manual/visual-effects/particle-systems/particle-system-modules/part-sys-shape-module)). | Very good: this is what makes "on fire" feel physical. Godot's mask is static, so for us the cutter precomputes the points per frame. |
| **Afterimage trail** | Snapshot the sprite every few frames during a dash or lunge. Each copy fades, tinted and drawn additively. | Great for lunges, dodges and fast mercs. Cheap. Common in action games and gacha battle scenes. |
| **Squash and stretch** | Scale around the feet pivot: wind-up squashes about 5–10%, the strike stretches, a landing or hit squashes. | Good if small. Anime proportions break past about 10%. Library of Ruina and Limbus get most of their motion from tweens on single stills [C]. |
| **Lunge, recoil, knock-back tweens** | Move whole stills with eased tweens: the attacker lunges on the attack frame, the target slides back on its hurt frame, everyone snaps back. | **The core of how Limbus, Library of Ruina and Darkest Dungeon move few-frame art** [C/O]. Darkest Dungeon is credited with "a sense of movement without the need for detailed animation" by panning characters when they hit or are hit ([Cattenburg devlog](https://honestdan.itch.io/cattenburg/devlog/197385/adding-juice-to-combat-in-cattenburg)). |
| **Hit stop** | Freeze the attacker *and* the target for a few frames on impact, longer for bigger hits, with a cap. The target vibrates during the freeze. Sakurai: both sides freeze for the same time, the freeze grows with damage, there is a cap, and grounded targets shake side to side ([Source Gaming translation](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)). Smash values run about 8–15 frames for a 15% hit ([SSB Wiki](https://www.ssbwiki.com/Hitlag)). | **The best value for effort of anything here.** It needs no art and makes every hit weigh something. For an autobattler with many simultaneous hits, use short stops (about 40–120 ms) and stop only the pair involved. A global freeze is for crits and kills only. |
| **Screen shake, punch-in zoom, flash** | Camera offsets with decaying noise; zoom 3–10% toward the impact; a full-screen white or element-coloured flash; slow motion; radial blur. | Darkest Dungeon scripts its zoom per attack, and modders keep it only for crits "because it should be more impactful" ([Steam thread](https://steamcommunity.com/app/262060/discussions/4/618453594749180956/)). The classic talks: [Juice It or Lose It](https://gdcvault.com/play/1016789/Juice-It-or-Lose) (Jonasson and Purho, [video](https://youtu.be/Fy0aCDmgnxg)) and Nijman's "The Art of Screenshake" ([write-up](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games)). Ration it in an autobattler or the screen never rests. |
| **Impact sprites at the target** | A library of flipbooks per damage type (slash marks, fire bursts, ice shards, sparks), placed at the *target's* chest point from its box and height. Add a random rotation and a mirror per hit. | Very good and shared across all characters: no per-attacker data is needed. Darkest Dungeon keeps shared `fx` folders such as `blood_splatter` [C]. |
| **Damage numbers and status chips** | Styled per damage type, with the font colour and icon from the type. | Limbus puts all state readouts in UI (HP, shield, stagger ticks, sanity, status icons) rather than on the art [C]. This matches our "AI text is flavour, facts as data" rule. |

**Verdict.** Without any per-frame data a game already gets most of the Limbus or Darkest Dungeon feel. The core set is hit stop, tweens, flash, screen moves, impact flipbooks at the target, auras and element overlays clipped to the silhouette, silhouette particles and dissolve. The data that helps (pivot, centre, SDF, emission points) comes free from the alpha in the cutter.

---

## 3. Effects that need per-frame anchors or masks

### 3.1 What needs data, and the minimum data

| Effect | Minimum data per frame | Fallback with no data |
|---|---|---|
| Glow on the blade only (the fire sword) | Weapon **base** (grip) and **tip**, or a weapon mask | Glow the whole silhouette's outer edge in the element colour (an aura) |
| Weapon trail along the swing | Tip (and base) on the wind-up *and* attack frames | Element-coloured swoosh flipbook at the front of the attack frame |
| Muzzle flash, bowstring, spell from the hand | One **hand / focus point** (or muzzle point) | Spawn at chest height on the front edge of the silhouette |
| Projectile launch point | Hand / muzzle | The same front-edge chest point |
| Impact point on the target | None (target chest point) | Already free |
| Head-top effects (stun stars, buff icons) | Head top | Top of the box, or the height line, which we already have |

**The cheap blade trick.** With just base and tip, a game can fake a blade mask. Take the sprite's alpha *inside* a capsule from base to tip, about one blade-width wide; on most frames that is the blade. Glow that region and add an additive line along it. No true mask is needed, except where the hand or arm crosses the capsule.

### 3.2 What our frames actually contain (a probe on the shipped sprites)

I looked at the current mercs' attack and wind-up frames in `v5/public/img/units/` (scripts and contact sheets are in the scratchpad: `/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/probe/`). Two findings change the design:

1. **Most attack frames already have a baked swing arc or impact effect drawn in.** It might be a pink or blue slash crescent, a rock burst under a hammer, leaves, or fire breath. The arc is **opaque, not semi-transparent**: only the 1–2 px anti-aliased edge is semi-alpha, which is 8–14% of pixels and all of it the outline. So the arc cannot be separated by alpha. A low-saturation-and-bright colour test catches only its white core.
   - A runtime weapon trail would double up on the baked one.
   - The baked arc's colour is random (pink, lavender, teal), so it will clash with a Fire or Frost ability.
2. **Silhouette geometry alone finds the weapon tip about one time in three.** I tried a "thin protrusion" heuristic on 180 wind-up and attack frames (5 weapon skills × 18 race/gender sets): strip thin parts with a morphological opening, keep the longest elongated thin part, and take its point farthest from the torso. I scored 27 frames by eye: about **10 of 27** put the point on the true tip. It works on rapiers and straight blades held clear of the body. It fails on hammers and clubs (too thick to count as "thin"), on baked arcs and impact bursts, and on tassels, feathers, hair, scarves and tails.
   - **Verdict:** heuristics cannot choose *which* part is the weapon; something that understands the picture must. Geometry is still useful *after* that, to turn a weapon mask into exact base and tip points.

### 3.3 The four ways to get the data automatically

**a) Ask the image model for a matching mask sheet.** Not reliable for masks.
- OpenAI's image edit regenerates the whole image. Staff confirm masks are treated as about 16×16 blocks, and precise inpainting is a "known limitation" ([forum](https://community.openai.com/t/gpt-image-1-problems-with-mask-edits/1240639); the same complaint is reported for gpt-image-2, [forum](https://community.openai.com/t/gpt-image-api-how-can-i-reliably-edit-only-the-masked-selected-area-while-preserving-everything-else/1389833)).
- Our own E-0206 rounds show the sheet's boxes drift 30–81 px between draws. A second "weapon only" or "mask" sheet will not line up with the first, and its sword will be a slightly different sword.
- Aligning them by matching silhouettes would fix the shift, not the shape.
- **The variant that *should* work is in-sheet keying.** Ask the *same* sheet call to draw the baked swing arc, or any drawn effect, in one fixed key colour (a pure white or cyan crescent). This is the same trick as our existing pure-magenta background recipe (E-0198). A colour key then gives a perfect arc mask for free, and the game recolours the arc per damage type.
- It costs nothing extra. The risk is that the model shades or tints the key colour, which needs a small trial.
- The alternative is to tell the sheet to draw *no* arc and let the game draw every arc.

**b) Segmentation models.** The best fit for the weapon itself, but unmeasured on our art.
- **SAM 3** (Meta, November 2025) segments every instance of a short noun phrase such as "sword", "spear" or "hammer", or of an example image ([Meta](https://ai.meta.com/blog/segment-anything-model-3), [paper](https://arxiv.org/abs/2511.16719), open weights behind a request form). It is the cleanest "segment the sword" tool today.
- **Grounded-SAM / Grounded-SAM 2** chain a text box-finder (Grounding DINO, Florence-2) into SAM ([repo](https://github.com/idea-research/grounded-segment-anything)). It reaches 48.7 mean AP zero-shot on the photo benchmark SegInW ([paper](https://arxiv.org/abs/2401.14159)).
- **Prior art on drawn characters:** I found **no published benchmark of SAM-class models on anime or game sprites, and nobody publishing a weapon-anchor pipeline for AI sprites.** The nearest is Meta's **Animated Drawings**, which auto-detects, segments and finds joints on drawn figures ([paper](https://arxiv.org/abs/2303.12741), [blog](https://ai.meta.com/blog/using-ai-to-bring-childrens-drawings-to-life/)). It found that a simple image-processing segmentation beat a fine-tuned photo model for its drawings. Where a limb's confidence was low, it skipped that animation or asked the user.
- **What to expect on our art (my estimate, to be measured):**
  - Blades held clear of the body, with thick outlines, at about 640×512 per frame: likely good.
  - Weapons crossing the body, hands covering the grip, sheathed weapons, and baked arcs that fuse to the blade: the failure cases.
- **Cost:** a few thousand frames (hundreds of characters × wind-up and attack). That is minutes on any rented GPU and a few dollars on hosted endpoints, or slow but feasible on our 4-core CPU.
- **Turning a mask into points:** take the mask's principal axis. The tip is the end farther from the body centre; the base is the end touching the hand or body. Give each frame a confidence score (mask area, elongation, overlap with the body).

**c) Vision-model keypoints.** Coarse but useful as a seed or a check.
- **General vision LLMs point on request.** Gemini returns `[y, x]` on a 0–1000 grid ([docs](https://ai.google.dev/gemini-api/docs/robotics-spatial)), and Qwen2.5-VL gives absolute points ([report](https://arxiv.org/abs/2502.13923)). The open MolmoPoint-8B scores 70.7% on PointBench and reportedly beats Gemini 2.5 Pro there ([Ai2](https://allenai.org/blog/molmopoint)).
- **Accuracy:** good enough to say "the sword tip is about here" or "the weapon is in the right hand", not pixel-exact. One study found Qwen2.5-VL's raw coordinates weak when isolated ([arXiv](https://arxiv.org/pdf/2610.38957)).
- **Best use:** as the *prompt point* for SAM, or to pick which SAM mask is the weapon. Calls cost a fraction of a cent each.
- **Classic pose estimators do badly on drawn characters.** Out of the box, OpenPose scores 0.49 OKS@50 on illustrations, against 0.90 for the best model fine-tuned on illustrations ([Chen and Zwicker, WACV 2022](https://arxiv.org/abs/2108.01819), Table 1). Wrists are the weakest joint even after fine-tuning (0.57 OKS@75), and wrists are exactly the hand points we would want.
- PixelLab's sprite tool has an automatic "estimate skeleton" that "isn't perfect and might require some touch ups" ([docs](https://www.pixellab.ai/docs/tools/animate-with-skeleton)).

**d) Colour heuristics.** A helper only.
- Steel is low-saturation and bright, and fire effects are saturated orange. Region maps from the outline (a flood fill between dark lines, the way colourists bucket-fill, [GIMP line-art fill](https://developer.gimp.org/core/algorithm/line-art-bucket-fill/)) give clean parts.
- But nothing tells a colour test which region is the weapon. Our probe confirms that geometry-plus-colour alone is roughly 1-in-3.
- They are strong in one role: **keying effects that we told the model to draw in a fixed colour** (route a).

**Recommended pipeline for anchors.** Run this offline in the cutter, never at runtime:
1. Compute the free alpha data (pivot, centre, SDF, emission points) for every frame.
2. For the wind-up and attack frames of weapon users only, run SAM 3 with the noun from the merc's skill row (sword, spear, axe, hammer, bow, gun, staff). Seed it with a vision-model point if needed.
3. Turn the mask into base and tip points with a confidence score.
4. Below the confidence threshold, store nothing. The effect falls back to its no-data version (aura instead of blade glow, front-edge point instead of hand). **Never hand-fix a frame.**
5. Draw any baked effect in a key colour, or ban baked arcs; this is a core design call for the designer.

Before building any of this, measure it: 50 frames, SAM 3 plus geometry, scored against hand-placed tips.

---

## 4. Engine support

Ratings are for our needs: 2D sprite shaders, particles, additive blending and glow (HDR bloom in 2D), trails, and a data-driven effect library.

| | **Godot 4** | **Unity 6, URP 2D** | **PixiJS (WebGL) in Electron / Tauri** | **Defold** | **GameMaker** |
|---|---|---|---|---|---|
| Sprite shaders | Easy. `canvas_item` shaders in a GLSL-like language; huge community library ([godotshaders.com](https://godotshaders.com)) | Easy. Shader Graph Sprite Lit/Unlit, HLSL; the [All In 1 Sprite Shader](https://assetstore.unity.com/packages/vfx/shaders/all-in-1-sprite-shader-156513) asset bundles 40+ combinable sprite effects (outline, glow, dissolve, hit flash...) | Easy. Custom `Filter`s in GLSL ES; [pixi-filters](https://github.com/pixijs/filters) ships Glow, Outline, AdvancedBloom, Shockwave, ColorMatrix, Displacement... | Medium. Materials with GLSL vertex and fragment programs | Medium. GLSL ES shaders; filter and effect layers |
| Particles | Strong. GPUParticles2D with sub-emitters, **built-in trails** and **emission from a sprite mask** ([class docs](https://docs.godotengine.org/en/stable/classes/class_gpuparticles2d.html)) | Strongest. Shuriken (emit from a Sprite Renderer), VFX Graph (2D support since URP 12) | Medium. Community emitter libraries or hand-written code; v8 has a fast ParticleContainer | Medium. ParticleFX editor | Medium. Particle editor |
| Glow / HDR bloom in 2D | Built in. `Viewport.use_hdr_2d` (RGBA16 linear 2D) plus WorldEnvironment glow in Canvas mode ([docs](https://docs.godotengine.org/en/stable/classes/class_viewport.html)). Limited in the Compatibility renderer | Built in. HDR plus a Bloom volume; emissive sprites above 1.0 glow | No HDR pipeline; bloom is a threshold filter on 0–1 colour. Fine for stylised glow, less punchy | Hand-written render script with blur passes ([example](https://defold.com/examples/render/post_processing)) | Hand-built with surfaces and shaders |
| Trails | Line2D plus a script, or particle trails | Trail Renderer; many swoosh assets | MeshRope plus a script | By hand | By hand |
| Data-driven effect library | Scenes as prefabs plus Resources; AnimationPlayer for timing | Prefabs plus ScriptableObjects; Timeline | Plain JSON plus TypeScript — **our existing code style** | Collections plus Lua | Structs plus GML |
| Fit for us | **Very good** | **Very good**, heaviest | **Good, least migration** | OK | OK |

**Steam examples.**

STEAM_EXAMPLES_PLACEHOLDER

**Platform notes.**
- **Electron vs Tauri.** Electron bundles Chromium, so WebGL behaves the same everywhere. Tauri uses the system webview; on Linux that is WebKitGTK, which Tauri's own docs warn about for WebGL-heavy apps (NVIDIA conflicts, masked GPU strings, [docs](https://v2.tauri.app/develop/debug/linux-graphics/)). For a Steam game that should run on the Deck, **choose Electron over Tauri**.
- **Vampire Survivors left the web stack.** It shipped on Phaser plus Electron, then moved to Unity in update 1.6 "to help solve various performance problems and open them up to more platforms" ([GamingOnLinux](https://www.gamingonlinux.com/2023/07/vampire-survivors-switching-to-new-game-engine-on-august-17), [Phaser](https://phaser.io/news/2024/02/vampire-survivors-space-54)). Its load is thousands of sprites; an autobattler with about 10–20 units is far lighter.
- **Unity's history.** The 2023 runtime-fee episode made Mega Crit move Slay the Spire 2 to Godot after more than two years in Unity ([PC Gamer](https://pcgamer.com/games/card-games/slay-the-spire-2-ditched-unity-for-open-source-engine-godot-after-2-years-of-development)). The fee was later cancelled, but the trust cost remains a factor for some studios.

---

## 5. Recommended architecture

### 5.1 One effect library: damage type × ability shape, composed rather than enumerated

Do not author 6 × 9 = 54 effects. Author **6 element "materials" and about 9 shape "choreographies"**, and compose them at runtime. Signature abilities may override any piece.

- **Element** (Physical, Fire, Frost, Lightning, Dark, Spirit) supplies the *look*:
  - a colour ramp (core / mid / edge);
  - the sprite overlay texture and its motion (flames rise, ice is still, arcs flicker);
  - the particle sprite and behaviour (embers rise, shards fall, sparks jitter, smoke curls, motes float);
  - the impact flipbook, the dissolve noise, the hit-flash colour, the screen-flash tint, the damage-number style and the sound set.
  - Physical stays mostly white and steel, with no overlay: its weight comes from hit stop, shake and sparks.
- **Shape** (single hit, cleave, area, DoT, heal, ward/block, stun/knock-back, buff/debuff) supplies the *choreography*:
  - who is involved and where (attacker anchor, target anchors, area centre);
  - the timeline: wind-up hold → strike frame → travel (projectile or none) → impact → linger or loop → end;
  - impact strength: hit-stop length, shake, punch-in.
- **Status visuals** are the same element materials in "persistent" mode, all with low intensity and a pulse:
  - DoT: a clipped overlay plus silhouette particles;
  - ward: an outline glow, plus a shimmer on block;
  - stun: head-top stars plus a desaturated wash;
  - buff or debuff: an aura behind, or a tint.
- **Example: the fire sword.** Element Fire × Shape single hit:
  - wind-up: a Fire aura behind the attacker, and a blade glow if the frame has base and tip, else the aura only;
  - strike: the attacker lunges and the baked arc is recoloured Fire (or a Fire swoosh is drawn);
  - impact: the Fire flipbook at the target's chest, 80 ms hit stop for both, the target flashes orange, embers spawn from the target's silhouette, and the target slides back on its hurt frame.

### 5.2 Four layers per effect

1. **Behind:** ground shadow, ground decals (scorch, frost ring, area circle), auras behind the silhouette.
2. **Sprite:** shader parameters on the character itself: flash, tint, clipped overlay, outline or ward glow, dissolve, afterimages. One sprite material with switchable features, so each unit is one draw.
3. **Front:** impact flipbooks, slash marks, projectiles, particles, blade glow, numbers, status chips.
4. **Screen:** hit stop (pair or global), shake, punch-in zoom, flash, vignette, distortion. Ration these: crits, kills and big areas get the screen layer, ordinary hits do not.

### 5.3 Named anchors with fallbacks

Effects never use raw pixel positions. They name an anchor, and a resolver supplies it from the frame's metadata or a fallback:

| Anchor | Source | Fallback |
|---|---|---|
| `ground` | feet pivot (alpha) | — |
| `center`, `chest` | opened silhouette centre; `height_cm` fraction | box centre |
| `head` | height line / top of the opened silhouette | box top |
| `front` | frontmost silhouette point at chest height | — |
| `weaponBase`, `weaponTip` | SAM 3 mask → axis (wind-up and attack frames, if confident) | `front`; blade glow becomes an aura |
| `hand` / `muzzle` | weapon base, or a vision-model point (casters, gunners, archers) | `front` |

Frame metadata is one small JSON per frame, written by the cutter: pivot, box, centre, chest, head, front, an SDF texture, emission points, and the weapon points with their confidence.

### 5.4 What to build in the web prototype that carries over

The combat sim already produces outcomes. Presentation should consume an **event stream**: `windup(unit) → strike(unit, ability) → impact(target, type, amount, crit) → status(target, on/off) → death(unit)`. Everything below the sim is replaceable, and these parts carry over to any engine:

1. **The effect data:** the element materials, shape choreographies, timings and strengths as JSON. This is the real design work, and it ports unchanged.
2. **The frame-metadata pipeline:** offline Python in the cutter (alpha data now, weapon points after a trial). It is engine-independent.
3. **The tuning numbers:** hit-stop milliseconds, shake amplitudes, tween curves, intensity caps. These are found by playing.
4. **The shaders, if written as GLSL:** flash, tint, outline/aura, clipped overlay and dissolve are each 10–30 lines and port easily to Godot's shading language (close to GLSL) or Unity's HLSL / Shader Graph.

The stage can go two ways:
- **Option A, stay in DOM / CSS for a first pass.** It does more than expected:
  - `filter: drop-shadow(0 0 6px orange)` follows the alpha, so it is a real no-data outline glow;
  - `brightness()` / `sepia()` / `hue-rotate()` give flash and tint;
  - `mask-image` set to the sprite itself clips an overlay to the silhouette;
  - transforms give squash, lunge and shake;
  - DOM particles cope with dozens.
  - It cannot do dissolve, noise-distorted auras, additive bloom or hundreds of particles.
- **Option B, recommended once effects matter:** a **PixiJS canvas for the battle stage only**, inside the existing React app. The UI stays in React. Shaders are then real GLSL from day one, and if the shipped game ends up on Electron, this stage *is* the shipped stage.

### 5.5 Engine take

- **Godot 4 is the best all-round fit for this effect set.**
  - Free, with no fee risk.
  - A close-genre precedent: Slay the Spire 2 moved there from Unity and shipped as a hit.
  - It has built-in particle emission from a sprite mask, 2D particle trails, 2D HDR glow, and a simple shader language near GLSL.
  - Costs: rewriting the TypeScript sim in GDScript or C#, and a weaker text-UI story than the web's.
- **Unity URP 2D has the most mature VFX tools.** Shuriken, VFX Graph, Shader Graph and a deep asset store. It is the closest match to Limbus, Ruina, Arknights and Darkest Dungeon II, which are all Unity. Costs: the heaviest editor and licence history, plus the same rewrite.
- **PixiJS in Electron has the least migration.**
  - The TypeScript sim, the data and the UI carry over as they are.
  - Every effect in sections 2–3 is doable.
  - Costs: no true HDR bloom (a stylised glow is fine), Electron's size and memory, Steam Deck performance to verify, and a known precedent of leaving the web stack (Vampire Survivors).
  - For an autobattler with about 20 units on screen it is likely enough.
- **Defold and GameMaker** can do all of this, but bloom and trails must be built by hand. They offer nothing the other three lack for a data-driven, AI-content game.

**Suggestion.** The effect library, the anchor metadata and the event stream do not depend on the engine. Build them now in the web prototype, with a PixiJS stage, and choose the engine later from a measured list: what the stage needed, how it performed, and how much code would be rewritten. Godot is the default candidate if we leave the web stack; Electron plus PixiJS if we stay.

### 5.6 Open questions for the designer (core design only)

1. **Baked swing arcs:** keep them recoloured per element (needs an in-sheet key colour, trial first), or ban them and let the game draw every arc?
2. **Blade glow:** is a whole-body element aura acceptable when a frame has no confident weapon points, or must a weapon-only glow always show?
3. **Screen budget:** global hit stop and zoom only for crits and kills, or for every hit of a slow, heavy merc too?
