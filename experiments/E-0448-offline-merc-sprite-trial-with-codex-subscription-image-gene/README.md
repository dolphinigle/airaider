---
id: E-0448
title: Offline merc sprite trial with Codex subscription image generation
date: 2026-12-04
status: done
type: lab
question: Can the subscription image tool draw reusable, game-readable merc sprites in the existing production layout?
verdict: Yes for drawing consistent characters. All three first-pass sheets failed the strict layout check, and idle or work animation was weak. Hold bulk production.
decisions: []
commit: 1e84f6e29
---

## Offline catalog

The designer asked for “one image per combination of (race, [top skill], gender, [main archetype]).” Counting one 14-pose sprite sheet per combination, and taking main archetype as the first canonical recruit personality, gives **48,195 sheets**. The existing roster supplies nine races and 21 top skills (17 work and four battle). The catalog of 136 personalities contains 119 open to either gender, eight male-only and nine female-only. The resulting 127 male and 128 female options give 24,003 male and 24,192 female sheets. Top-star ties follow the engine's stable skill order.

At 14 poses a sheet, that is 674,730 sprite crops. With a separate splash and four expressions drawn together for every combination, the complete from-scratch budget is 96,390 successful source draws before retries. The old E-0354 stock has 810 art rows in 18 race-and-gender tables. Its 45 rows a table include 28 combat-style slots alongside 17 work skills, with personality baked into each look. The planned offline combination lookup has yet to be built.

Run `v5/node_modules/.bin/tsx experiments/E-0448*/census.ts` from the repo root. It reads the implemented skill and persona tables and checks every eligible persona has an offline first-pick witness.

## Setup

Four first-attempt Codex subscription image draws: three sheets and one splash-with-faces. Sol operated the image tool. GPT-6 Luna on the subscription, medium effort with images attached, did the visual reviews. Paid API spend was $0. No redraws. No game files were changed.

The sheets used the live `v5/src/unitart/prompts.ts` builder including the exact E-0437 INK text and the v76 stand-in template. A's prompt was 1,530 words, B's 1,539, C's 1,384. C's splash prompt was 690 words. The prompt templates were unchanged. The game cutter produced the final WebP frames. A was normalized to 1280 pixels wide before the main cut and used the production Luna height read. B and C used native dimensions and the cutter's alpha-based height fallback. The separate registration comparison controlled source dimensions and scale across both treatments. Particle anchors were outside this trial.

## First attempts

| Merc and input | Cutter | Game-size Luna read |
| --- | --- | --- |
| Wolfkin man, Ranged, cynic. Legacy Bow row with the “Bishop cynic” look and its original combined splash reference. | 14 frames emitted. The main cut clipped serious, hurt, both walk frames and windup after height calibration. A shifted horizontal separator also left pieces of the next row in the cut. | Coherent face, cloak, bow and quiver. Soft detail and cyan contamination. The idle pair barely changes. |
| Dragonkin woman, Melee, femme fatale. Installed Unorthodox Melee row, using a composed splash reference. | 14 frames emitted, 13 passed the cell-edge test; five pixels touched the left of windup. Outer cyan border. Zero final canvas clips. | Tail and sword-whip read well. The installed set has stronger silhouettes and motion, especially in idle and walk. |
| Easterner woman, Tailoring, perfectionist. Fresh Korean guild tailor, built by `trial-c.ts`; the old Tailoring row is a different character. | Splash and four faces passed. All 14 sprite cells passed bounds with zero canvas clips. The cyan outer border produced four detected horizontal bands instead of two, so the sheet failed the layout check. | Red jacket and bob hold the likeness. The trade reads in the larger poses. Hands and shears become indistinct at battle size; work and idle pairs are too similar and the second walk pose is awkward. |

Both reference-based native sheets were 1402×1122. The new tailor sheet was 1414×1113 and its splash 1086×1448. The requested transparent backgrounds had genuine alpha. Grey in the review boards is a comparison backdrop.

[Wolfkin cuts](sample-a-cuts.jpg) · [Wolfkin game comparison](sample-a-game.jpg) · [Dragonkin cuts](sample-b-contact.jpg) · [Dragonkin game comparison](sample-b-game-scale.jpg) · [Tailor splash and expressions](sample-c-splash.jpg) · [Tailor cuts](sample-c-contact.jpg) · [Tailor game-size strip](sample-c-game-scale.jpg)

## Cutter diagnosis and verdict

On identical native sources and alpha-based height scaling, the stock cutter missed the wolfkin's second separator at y=696–701 and used y=746–751. The experimental `register.py` detects long cyan bands relative to sheet dimensions. Using the observed separator restored both walk heads and removed the cyan and fragments from the middle row. The second walk frame still had six edge pixels. The dragonkin's 14 frames were byte-identical between cutters. [Wolfkin before and after](sample-a-registration.jpg)

The subscription tool can supply the character art. Three of three first attempts tripped the strict layout checks, and weak motion survived correct cuts. Before producing the catalog, test dimension-aware cuts on more sheets and direct the paired poses toward clearly different actions visible at battle size. This trial establishes feasibility and identifies repair work; three mercs cannot estimate the eventual acceptance rate.

[ChatGPT trial gallery](https://chatgpt.com/space/page_e8c9fc42d1d081918a9cceb1d2629d19). Native source PNGs, per-run prompts, cutter reports and Luna reads live under `raw/a`, `raw/b` and `raw/c`; the controlled cutter comparison is under `raw/registration`.

## Storage estimate

The installed 810 merc sets contain 15,390 WebPs weighing 718,658,280 bytes (0.719 GB decimal), excluding thralls, enemies and effect metadata. The proposed catalog is 59.5 times as many sets, or 915,705 WebPs. At today's average bytes per set it would weigh 42.76 GB.

For a trial-based estimate, sum the 14 actual pose exports per merc (2,609,746, 2,054,096 and 1,358,280 bytes for A, B and C) and take their mean. Add 905,276 bytes per set for the splash and four faces, measured only on C, the sole fresh portrait. Multiplying by 48,195 gives **140.38 GB** with the lossless trial exporter. Re-encoding the same exports in memory at original dimensions with Pillow WebP quality 88, method 4, produced pose totals of 953,978, 750,586 and 487,808 bytes, with 252,872 bytes for C's portraits. The same calculation gives **47.41 GB** (35.70–58.16 GB when using the smallest and largest sample pose totals). This is an image payload estimate. The packaged Steam download and visual quality of the re-encode were not measured.

Separately, keeping one native PNG per accepted sheet plus one splash-with-faces PNG per set would take an estimated 223.19 GB on the art workstation, extrapolating from three native sheets and one new splash. Rerolls and intermediates add to the working archive.
