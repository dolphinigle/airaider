---
id: E-0034
title: Cheaper image generation than OpenAI (short research)
date: 2026-11-01
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: Are there image services much cheaper than gpt-image-1-mini medium (about $0.013) that can draw our kemono style?
verdict: Yes. Open-weight models on hosted APIs cost about $0.0006–0.003 an image, and anime/furry checkpoints fit the style better; untested, not for v5.
decisions: []
commit:
---

## Question

The designer, 2026-11-01: "low is terrible. im honestly leaning towards finding other service than gpt for images. for exmaple, Ai Roguelite has basically infinite image generation for 3$, so i assume tehre are cheaper options? do a SHORT research now so that we know, we wont impl for v5 just so we know." The baseline is E-0033: `gpt-image-1-mini` at medium, about $0.013 an image.

## Setup

Two web searches plus Claude's prior knowledge (marked). Nothing generated.

## Result

- **AI Roguelite** (corrected after the designer: "it no longer runs stable diffusion on player gpu"): its Steam page says images come "from either your GPU or the cloud", and its system requirements are a GPU for local models "OR basic internet connection". It works out of the box on a free cloud image service (Wombo, per an older Steam post). Other listed sources are Stable Horde (free, crowdsourced volunteer GPUs) and local Stable Diffusion. An optional monthly subscription buys pricier LLMs and image services. So "infinite images for $3" is free or cheap cloud services, mostly open-weight models; local generation is only an option. (Claude first said it ran locally, from an old bug thread; that was wrong.)
- **Hosted open-weight models** (search, third-party numbers, conflicting):
  - FLUX.1 schnell: about $0.002–0.003 an image on fal.ai, Together and Replicate.
  - Runware: about $0.0006 an image for low-tier open models (unconfirmed on Runware's own page).
  - That is roughly 4–20× cheaper than mini medium.
- **Style fit** (Claude's knowledge, unverified here):
  - Community anime and furry checkpoints (SDXL-based Illustrious, Pony and NoobAI families, on CivitAI) target exactly the kemono and bara look.
  - Runware and fal can run custom checkpoints and LoRAs.
  - NovelAI sells unlimited generation on a subscription and has a furry model.
  - These are also more permissive than OpenAI about attractive characters.
- **Costs of switching:**
  - prompt style changes (booru tags, not prose);
  - the quality of a cheap checkpoint varies;
  - license terms per checkpoint matter for a Steam release;
  - local generation is a big engineering lift.

## Verdict

Cheaper options exist: hosted open-weight models at about $0.0006–0.003 an image, or free through crowdsourced or free cloud services (Stable Horde, Wombo; AI Roguelite's route). Anime and furry checkpoints likely fit the style better than GPT. Not for v5. Later: a small blind test (one prompt, 3–4 services, style target E-0033 run 4) before choosing.

## Sources

- https://store.steampowered.com/app/1889620/AI_Roguelite/
- https://steamcommunity.com/app/1889620/discussions/0/4140563711248674328/
- https://en.everybodywiki.com/AI_Roguelite
- https://dev.to/techsifted/flux-ai-pricing-2026-api-costs-hosted-platform-rates-and-free-options-1ol1
- https://pricepertoken.com/image/model/black-forest-labs-flux-schnell
- https://flowith.io/blog/flux-2-pro-pricing-2026-dev-vs-pro-vs-schnell-api
- https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026
