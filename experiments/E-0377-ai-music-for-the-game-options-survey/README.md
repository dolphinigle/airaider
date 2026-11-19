---
id: E-0377
title: AI music for the game: options survey
date: 2026-11-19
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: Can the game's music be made with AI, and which services or models fit a desktop Steam game?
verdict: "Yes for pre-made instrumental loops. Eleven Music is the cleanest route (licensed training data, an API, commercial use on paid plans), Suno sounds best but has no API and is still being sued, Udio cannot export, ACE-Step 1.5 is the free open-weight fallback; next is a blind listening round of three briefs per route"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer asked (2026-11-19): "i want u to investigate music -- can we use ai for it? what are the options?" The game has no music yet (only the merc voices, D-0785). The survey looks at quality, commercial rights for a Steam release, cost, an API we can script, legal risk and player reaction. If no route gave clear commercial rights for game use, the answer would be a human composer or a stock library.

## Setup

Web research on 2026-11-19, using extended search across vendor pages, comparison guides, music-industry news, Steam policy write-ups and arXiv. Most sources are secondary (vendor blogs and guides) and they conflict on prices and terms. Before buying anything, read each vendor's current terms of service directly. The repo has no audio API keys, and this machine has no working GPU (`nvidia-smi` fails).

## Result

### What the game needs

The game needs about 10 to 20 instrumental loops: the home week, the quest map, the fight, the winter, the menu, plus short victory and defeat stingers. They have no vocals and are made ahead of time, which fits the preload rule (D-0720). Making music live adds cost and Steam's guardrail disclosure for live generation, and it buys nothing for a week-based game.

### The routes

| Route | Quality | Rights for a Steam game | API | Cost | Risk |
|---|---|---|---|---|---|
| **ElevenLabs Eleven Music** (v2 in 2026) | Good, includes instrumentals and stems | Commercial use on paid plans. Trained on licensed music (Merlin and Kobalt deals). The API page says film, TV and *large studio* game rights need Enterprise, so check where an indie falls | Yes | Reported around $0.15 to $0.50 per generated minute (sources conflict) | Lowest: the only licensed-training model with an API |
| **Suno** (v5 and v6) | The best for full songs; instrumentals are good | Paid plans allow commercial use and downloads (capped). It has a Warner settlement, and its unlicensed models are being retired | No official public API (web UI by hand; third-party wrappers break the terms of service) | A subscription | UMG and Sony are reportedly still suing, and one report says a new suit over v6 was filed in September 2026 |
| **Udio** | Good | After the UMG settlement (Oct 2025) it is a walled garden with no download and no stems (one source claims Pro export as of Feb 2026, unconfirmed) | No | n/a | Unusable for a shipped game |
| **Google Lyria RealTime / Lyria 3** | Instrumental only, a live adaptive stream (tempo, key, density and brightness can change within about 2 s) | Through the Gemini API terms | Yes, marked experimental | Rate-limited | Live only. Interesting for adaptive music, but against the preload rule |
| **Stock AI services**: AIVA, Mubert, Soundraw, Loudly | AIVA suits orchestral and cinematic music and also exports MIDI that can be edited; the others are generic background music | AIVA Pro gives full rights. Mubert's Render API licenses each track. Soundraw bars resale of the raw audio | Mubert and Loudly have one | Subscriptions | Low, but the music sounds like generic stock |
| **Open weights**: ACE-Step 1.5 (MIT or Apache, runs on 4 GB of VRAM), YuE (Apache, songs with lyrics), Stable Audio Open (free below $1M revenue), MusicGen (weights not for commercial use) | Below Suno and Eleven, but ACE-Step 1.5 claims "commercial-grade" | Ours outright under MIT or Apache | Runs on our own hardware (needs a rented GPU, since this machine has none) | GPU hours only | No vendor to depend on; the model's training data is its own question |
| *Baseline, not AI*: a composer or a licensed stock library | n/a | Clean | n/a | Hundreds to thousands of dollars | None |

### Shipped games with AI music (sparse)

- **One More Lawn** (Superdou, Nov 2026, about 94% positive of 641 reviews): the songs on its in-game radio are Suno tracks under a commercial license, chosen, edited and mixed by the developer. The radio is optional and shows an AI notice when switched on. Coverage was viral and amused, not hostile.
- **Aniimo** (Steam app 4126040): users suspect an AI soundtrack using detectors. It is not confirmed, and players asked whether it is a placeholder.
- **Shift Up (Stellar Blade: Blood Rain)**: an AI music *video* used as a promo drew "AI slop" backlash. It was not the game's soundtrack.
- I found no documented case of a shipped game being review-bombed for an AI soundtrack in 2025 or 2026. Composers (the 007 First Light team, Jason Graves) speak against it, and it is a visible use of AI.

### Other facts

- Steam (form update of 16 Jan 2026): pre-made AI music that players hear must be disclosed on the store page. The game already discloses AI for its voices (D-0785), so music adds a line, not a new label.
- In the US, purely AI-generated audio is generally not copyrightable, so others could reuse the soundtrack. That matters little for in-game loops.
- Generated tracks do not loop on their own. They need loop points or crossfades, which is engine work and Claude's job.

## Verdict

Yes: AI can make the game's music as pre-made instrumental loops. The cleanest route is **Eleven Music**, which uses licensed training data, has a scriptable API and allows commercial use on paid plans. **Suno** sounds best, but it has no API (the tracks are picked by hand) and is still in label lawsuits. **Udio** is out because it cannot export. **ACE-Step 1.5** is the free, fully owned fallback on a rented GPU. Live adaptive music (Lyria RealTime) is out under the preload rule. Whether to use AI music at all is the designer's call.

## Next

Run a blind listening round: three briefs (home week, fight, winter), each made on Eleven Music, Suno and ACE-Step 1.5, so nine clips. The designer picks by ear, with no labels. It needs an ElevenLabs key and a Suno paid account from the designer, and a few dollars of GPU time for ACE-Step.

Sources: elevenlabs.io/eleven-music-api; sonilo.com (API comparisons); soundgen.ai/ai-music-models; jackrighteous.com (2026 rights report); chartlex.com (Udio walled garden); happycapyguide.com (Suno, UMG, Sony status); store.steampowered.com/app/5378110 (One More Lawn); magenta.tensorflow.org/lyria-realtime; arxiv.org/pdf/2602.00744 (ACE-Step 1.5); spheron.network (open model licences and VRAM); pcgamer.com (Steam disclosure update); techradar.com (composers on AI music); ajupress.com (Shift Up backlash).
