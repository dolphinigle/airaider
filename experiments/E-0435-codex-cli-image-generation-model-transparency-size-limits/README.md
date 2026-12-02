---
id: E-0435
title: Codex CLI image generation: model, transparency, size, limits
date: 2026-12-02
status: done
type: lab
question: Can the Codex CLI on the designer's ChatGPT login make our cut-out art (transparent, usable size), and is its image generation really unlimited?
verdict: It works (gpt-image-2, real alpha, 1024x1536, ~50 s an image) and two images did not move the Pro plan's weekly meter off 0.0%, but it is not unlimited (a weekly limit, images 3-5x a text turn) and it exposes no size, quality or model setting
decisions: []
commit: 1d99b7528
---

## Question

The designer (2026-12-02): "go ahead and test image it. in particular, it says unlimited image generation, is that true?" Our art runs on the OpenAI API (gpt-image at medium, paid per image, Batch for full sets). If Codex makes the same cut-outs on the ChatGPT plan, art could stop costing API money. It would not be worth switching if the alpha is fake, the size is too small, or the limit is low.

## Setup

- **Tools:** codex-cli 0.166.0, logged in with ChatGPT on the Pro plan (`plan_type: "pro"` in the session's `rate_limits`), model `gpt-6-luna`, workspace-write sandbox in a scratch folder.
- **Prompts:** one line each, asking for a full-body fantasy mercenary on a fully transparent background and to save it as a PNG:
  - a wolfkin man with a two-handed axe;
  - a catgirl archer with a longbow.
- **Measurement:** alpha read with PIL (no image viewing). Usage read from the `rate_limits` snapshot in `~/.codex/sessions/.../rollout-*.jsonl`, before and after an image.
- **Sources for the limits:**
  - OpenAI's Codex pricing page, https://developers.openai.com/codex/pricing
  - codex issue #49214, https://github.com/openai/codex/issues/49214
  - a guide to Codex image generation, https://codex.danielvaughan.com/2026/04/27/codex-cli-image-generation-gpt-image-2-visual-development-workflows/

## Result

- **Works.** Codex calls its built-in tool `image_gen.imagegen` with the parameters `prompt`, `transparent_background` (true), `referenced_image_paths` (edits of local images) and `num_last_images_to_include`. The PNG lands in `~/.codex/generated_images/<thread>/`, and Codex copied it where it was asked.
- **Speed:** 51 s for an image, including Codex's own turn.
- **The tool's full signature**, from the declaration Codex gives its agent: `image_gen__imagegen({ prompt: string; transparent_background?: boolean; referenced_image_paths?: string[] | null; num_last_images_to_include?: number | null }) → { image_url, output_hint? }`. There is no quality (low/medium/high), size, model or count parameter. Codex's `model_reasoning_effort` (low/medium/high) sets how hard the text agent thinks, not the image quality.
- **Model:** the file's C2PA credentials name `gpt-image` and the OpenAI Media Service. The CLI binary names `gpt-image-2` most often (49 times; also 1.5, 1, 1-mini), and the guides say the built-in tool is gpt-image-2. No parameter picks the model, size or quality.
- **Size:** 1024x1536 RGBA, both images. That is the API's portrait size, but there is no way to ask for another.
- **Transparency is real:**

  | Image | Background fully clear (alpha 0) | Alpha 250-254 (the figure) | Partial alpha (edges) | Max alpha | Corners |
  |---|---|---|---|---|---|
  | Wolfkin with axe | 51.5% | 654k px | 69k px | 254 | 0 |
  | Catgirl archer | 64% | | | | 0 |

  Both figures touch the top and bottom edges (bbox 0..1536). The wolfkin's head or weapon may be cut at the top, which a cheap vision check or the designer should confirm.
- **Limits:**
  - The Pro plan's weekly window (`window_minutes: 10080`) read 0.0% used before and after an image, after this afternoon's game text calls too. So one image is under 0.05% of the week, which puts the ceiling above roughly 2,000 images a week. That is a rough bound from the meter's precision, not a measurement.
  - `unlimited: false`.
  - OpenAI's pricing page: images count toward the general Codex limits and use them 3-5x faster than a text turn; past the limit they draw credits; not on the Free plan.
  - The open issue #49214 reports a separate image cap (`usage_limit_reached`) hit while the meters had room. Unconfirmed.

## Verdict

Not unlimited, but on Pro it is close to free for our volumes. Two images did not register on the weekly meter. The cut-outs are real alpha at 1024x1536 from gpt-image-2.

What it lacks against our API pipeline:
- no quality setting (our rule is medium only);
- no size setting (our 3x3 sheets are set by size);
- no Batch;
- an agent turn per image (about 50 s, and the agent rewrites our prompt in its own words: it expanded the catgirl line with "no ground plane, no cast shadow");
- possibly a hidden image cap.

## Next

If the designer wants it:
1. Run one of our real sheet prompts (a 3x3 pose sheet) through Codex with the prompt passed verbatim.
2. Check the result with a cheap vision model against the API's version.
3. Count how many images fit before any cap.
