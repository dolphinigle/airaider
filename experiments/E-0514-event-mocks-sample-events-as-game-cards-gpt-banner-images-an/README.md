---
id: E-0514
title: Event mocks: sample events as game cards, GPT banner images and sprites on location
date: 2026-12-13
status: done
type: lab
question: What do D-1261/D-1262 events look like as the player meets them (art, stars, why, effect, flavor), and can a cheap GPT banner carry a world event?
verdict: Sixteen sample events across 1-5 stars mocked as game cards on the events artifact's tab 4; eight GPT banners at medium cost $0.146 in all ($0.016 each), seven kept on the first draw and one re-rolled; unit and life events reuse the moment scene's sprites in their room. For the designer's review.
decisions: [D-1261, D-1262]
commit:
---

## Question

The designer, 2026-12-13: "for events pls create mocks / samples of what the quests are, together with the looks etc. you can use up to 0.5$ on image generation if you want to try giving it flair". Here "quests" means the events of D-1261 (no choices, AI flavor on authored facts, unit events with rarities, GPT pictures for world events and sprites on location for unit events) and D-1262 (a star's value: 3/6/12/25/50% of the company's week). If the cards read as weather or a spreadsheet, or a banner costs too much to make one per event, the presentation needs rethinking before content is written.

## Setup

- **Samples:** 16 events written to D-1262's values at a sample Lv 9 company (tier 2, C = 85.5 WP a week; B 5.00, N 8.97 from event-design.md's row table). Each has a title, stars, at most three trigger chips, effect chips, a flavor line in the plain voice (samples.md), an optional merc line with its face, the D-1262 value line and its presentation. The data is the `EV` array in `mocks.js`.
- **Look:** a new tab "4 · Event mocks" on the events artifact (https://claude.ai/artifact/EDLhaFJEoCsA2x2Ky4Rm9a, version 1797150616-3b69). Cards use the game's own card colours and Spectral SC titles (v5 tokens.css); a hero popup for the 4★ healer; filters. Sprite scenes copy MomentScene's rules: the room art of tier 2 (`hold/rooms/<b>-above-t2.webp`; the wedding at `entrance-t2` over the spring plains panorama), two-frame idle or work loop, a bubble each in turn (! ♪ good, !? !! bad), then celebrate or serious. Sources: `mocks.html`, `mocks.css`, `mocks.js`.
- **Banners:** `gen.mjs <id>`: gpt-image-2.5-sunburst `/v1/images/edits`, 1536 × 1024, quality medium, direct, with `raw/style-ref.png` (commonroom-above-t2 at 1024 × 576) as the style reference. E-0428's STYLE and STYLE_REF lines are used word for word. The prompts are in `prompts/*.txt` (cough-v1 is the first draw). The cap is $0.45, checked before each call. Costs are in `cost.json`.
- **Checks (Haiku only, one read per image, D-1251):** `haiku.sh <id> "<brief>"` asks about match, text, childlike figures, nudity or gore, anatomy, small-size read, and gives a verdict. The rendered cards were screenshotted at 1100 and 400 px by headless Chromium, with no page errors and no sideways scroll, and Haiku read the crops for sprite placement, name tags, bubbles and text.

## Result

| ★ | Event | Kind | Why (triggers) | Effect | Value (Lv 9) | Shown as |
|---|---|---|---|---|---|---|
| 1 | Kitchen Pride | unit | a Cook · at the Kitchen | +10% Kitchen output this week; +3 Morale to Brakka | +0.5 WP, 0.6% | sprites, Kitchen |
| 1 | Brothers in Arms | pair | Soldier · Soldier · one Job | friends +1; +2 Morale each | 0 (Morale) | sprites, Work Yard |
| 1 bad | Clash of Faiths | pair | Zealous · Cynical · one building | rivals +1; −2 Morale each | 0 | sprites, Shrine |
| 1 | Quiet Comfort | merc + thrall | Kind merc · Fearful thrall · one building | thrall −2 Terror; merc +2 Morale | 0 | sprites, Laundry |
| 1 bad | Bent Nails | thrall at work | Resentful thrall · at the Smithy | −20% Smithy output this week | −1.0 WP, 1.2% | sprites, Smithy |
| 1 | Snowball Fight | company mood | Winter | +2 Morale to everyone | 0 | GPT banner |
| 2 | Shaman's Brew | unit | a Shaman · at the Apothecary | Healing potion 1½★ | +3.8 WP, 4.4% | sprites, Apothecary |
| 2 | Night Lessons | pair | Apprentice · Scholar · at the Library | +48 Lore XP | +5.1 WP, 6.0% | sprites, Library |
| 2 bad | Thieves in the Night | world | a big Timber pile | −20% Timber (forecast; answer: use the pile first) | −5.1 WP, 6.0% | GPT banner |
| 3 | Feast Day | world | the roll | Food free this week | +8.97 WP, 10.5% | GPT banner |
| 3 bad | Cough Season | world | the roll | Medicine ×2 this week (forecast) | −8.97 WP, 10.5% | GPT banner |
| 3 | A Wedding at the Gate | life (caused) | engaged pair | +10% work for everyone; Morale | +8.55 WP, 10% | sprites, the gate |
| 4 | The Wandering Healer | world | the roll | Healing potion 3★ (the tier's own star) | +28 WP, 33% | GPT banner, hero popup |
| 4 bad | Rats in the Stores | world | the roll | Food ×2 for 2 weeks (forecast) | −17.9 WP, 21% | GPT banner |
| 5 | An Old Strongbox | world | the roll | +430 gold (grows with the company) | +43 WP, 50% | GPT banner |
| ? | War in the North | faction conflict (caused) | the Jarldom and the Kingdom go to war | +1 job a week each side, 6 weeks; favour | to price: favour has no WP (row 24) | GPT banner |

- **Cost:** 9 calls (8 banners and 1 re-roll), $0.0162 each, **$0.146 in all**. Each call took 16 to 19 s. The style reference adds about $0.01 of input over a plain generation.
- **Haiku banner reads:** 7 of 8 were keep on the first draw.
  - Cough Season v1 was a re-roll: its medicine shelf was "well stocked", not nearly empty. v2 ("holds up the last small bottle beside the bare, empty shelf") was a keep, but its bottle is only a few pixels wide on a 340 px card.
  - The "text" flags were emblems only: crossed swords, a fleur-de-lis, a red cross. None had letters.
  - No childlike figures, no gore, no anatomy faults. The healer came out grey-haired rather than in her forties.
- **Haiku card reads:** the first render cut off every name tag at the scene's bottom edge. Raising the feet to 13% of the scene height fixed it, and the re-read shows the tags whole, the feet on the floor and the bubbles clear of the heads. One remaining look issue: Bent Nails, the shortest card, leaves a gap above its footer.
- **Value fit:** every priced sample sits in its band except Shaman's Brew. That one uses a 1½★ potion (4.4%) because a 2★ potion (8.7%) lands nearer 12% than 6% on the log scale.

## Verdict

The D-1261/D-1262 events read as game cards: the stars, why chips, effect chips and one flavor line carry an event at a glance. The moment scene's sprites in a room make the unit events feel like they happen at the fort. A GPT banner at medium costs $0.016 with a style reference, so a picture per world event is cheap: about $1.60 per 100 events direct, half that on Batch. For the designer: the look, the voice, and whether the 1★ Morale-only events earn a card each.

## Next

- The designer's review of tab 4.
- The faction war's value waits on a WP price for favour (row 24).
- Small props, like the cough bottle, need to be big in the prompt to read at card size.
