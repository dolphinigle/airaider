---
id: E-0035
title: Crisp anime prompt, and resolution vs quality vs model for character splashes
date: 2026-11-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can a crisper prompt, a smaller resolution or another OpenAI model give better character art for about the same money as gpt-image-1-mini medium?
verdict: Yes. The crisp anime prompt removes the pencil look; gpt-image-2 at low on its smallest size (640x1024) costs about $0.004 and looks better than mini at high ($0.034).
decisions: []
commit:
---

## Question

The designer, 2026-11-01: "LOWEr the resolution maybe to reduce cost? so that we can use high? ... your prompt should indicate style to be anime style or something, since your example has the \"colour pencil\" vibe? crisp? can you RESEARCH online how to make openai image generates good images for our purpose?" Then: "we want gpt-1-mini but on high if possible". The baseline is E-0033 run 4 (mini medium, $0.013).

## Setup

- **Research:** OpenAI's image prompting cookbook (gpt-image-1.5):
  - order the prompt as use, then subject, then details, then constraints, with short labeled segments;
  - name the medium and style explicitly;
  - for clean graphics, ask for flat shapes and minimal gradients.
- **Community advice for cel-shaded anime:** "crisp line art with controlled line weight", "flat color blocks with hard shadows".
- **Sizes, probed with invalid requests (no charge):**
  - `gpt-image-1-mini` accepts only 1024x1024, 1024x1536 and 1536x1024, so it can't go smaller.
  - `gpt-image-2` takes any size with sides divisible by 16, from 655,360 pixels (640x1024) up to 4K.
- **Scripts:** `run.mjs` (splash) and `sprite.mjs` (three-pose sheet, cut by v4's `split.py`), with one prompt rewritten along those lines (style: "modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart… Flat color blocks with hard-edged cel shadows"). One call each.
- **Cost:** from the API's usage at the pricing page's rates (mini $2/$8, gpt-image-2 $5/$30 per M text in/image out).

## Result

| Run | Model, quality, size | Out tokens | Cost |
|---|---|---|---|
| A | mini medium 1024x1536 | 1584 | $0.0131 |
| B | mini high 1024x1024 | 4160 | $0.0337 |
| C | gpt-image-2 low 640x1024 | 107 | $0.0042 |
| D | gpt-image-2 medium 640x1024 | 956 | $0.0297 |
| E | gpt-image-2 low 1024x640, three-pose sprite sheet | 107 | $0.0046 |

- **The prompt fixes the pencil look:** A (same model and setting as run 4) is crisp cel-shaded anime (`samples/grid-…jpg`).
- **Mini at high** (B) is crisper still, but costs about $0.034 square, and the square frame cut off the legs. Portrait high would cost about $0.05 (E-0033).
- **gpt-image-2 at low on its smallest size** (C) is the most polished: detailed gacha splash art, close to the Live A Hero reference, for about $0.004. Medium (D) is a little richer, for 7x the price.
- **The sprite sheet on gpt-image-2 low** (E, `samples/E-gpt2-low-sprite-1024x640.jpg`) reads like Live A Hero's battle sprites: consistent across all three poses, split cleanly, $0.0046.
- **The file size isn't the cost:** OpenAI bills output tokens (pixel count times quality), not kilobytes. Stored files can be downscaled or compressed afterwards at no API cost.

**Run F (designer: "try asking for both at the same time, so a spritesheet of 4, where the first is the splash", "on both low and miedum for comparison"):** `combo.mjs`, one gpt-image-2 call: the splash on the left at full height, then idle, attack and hurt.

| Size, quality | Out tokens | Cost |
|---|---|---|
| 1536x640 low | 84 | $0.0042 |
| 1280x640 low | 91 | $0.0044 |
| 1536x640 medium | 716 | $0.0232 |
| 1536x640 high | 2864 | $0.0876 |

All work; high (`samples/F-combo-medium-vs-high.jpg`, bottom) is about like medium with more foreshortening, at 4x medium's price. The low ones (`samples/F-combo-low-1536-medium-1536-low-1280.jpg`, top to bottom). The four figures share one design, closer than two separate calls give. Low is clean; medium is richer and its sprites are a bit larger. Trade-off: the splash is only about 500x640 pixels, against 640x1024 alone. `split.py` cuts three figures, so four need a small change (engine work).

## Verdict

Name the style precisely (crisp cel-shaded anime, flat color blocks, hard shadows). The best value is gpt-image-2 at low on its smallest size: about $0.004 a splash or a sprite sheet. It beats mini at high ($0.034–0.05). Switching models is the designer's call (D-0312 names mini medium). One call can also draw the splash and the three sprites together at 1536x640 (run F): about $0.004 a merc, with a more consistent design, but a smaller splash.
