---
id: E-0514
title: Event mocks: sample events as game cards, GPT banner images and sprites on location
date: 2026-12-13
status: done
type: lab
question: What do D-1261/D-1262 events look like as the player meets them (art, stars, why, effect, flavor), and can a cheap GPT banner carry a world event?
verdict: Sixteen sample events mocked as game cards (tab 4); after the designer's correction, tab 5 shows unit and life events as a full painted picture matched to the cast's genders, with the cast's sprites in a corner stage; people-free backdrops were rejected; round 4 (tab 6) drafts fifteen sample events, three a star, each a full picture drawn to its cast; round 5 (tab 7) redraws nine of them as hot takes in new places and light; 56 medium calls, $0.913 of the raised $1 cap.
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

## Round 2: a picture with the cast on it, and three versions

The designer, on tab 4 (D-1103 point 1476): "add note for events: have three versions for each. a male only, female only, and mixed genders. if units are not appropriate, just have three variations. the ones that have custom iamges are great. the ones without are kinda meh. can you maybe combine them, e.g., have an image then the sprites on top or something? try mocking it". The three-version rule is in design/event-design.md's Presentation. Claude's reading: the engine shows the version that fits the units the event touches.

**Setup.**
- `gen.mjs bg-<place>`: each of the 8 unit and life events gets a people-free backdrop of its place and moment. The STAGE line asks for an empty floor across the bottom quarter, a stage-set view, and a scale where a standing adult is about half the picture. The event's props are at the back: the stew pot, the knocked-over candle, the crate of bent nails, the red potion, the one candle, the wedding garlands.
- `gen.mjs snowball-m|snowball-f|feast-m|feast-f`: men-only and women-only versions of two of round 1's mixed banners.
- Tab 5 ("5 · Picture with the cast", the page's new start) renders the same cards from tab 4's data (`EV2` in `mocks.js`). Each card shows the picture at 3:2 with the sprites standing at 15% from the bottom, 58% of its height, plus a soft contact shadow. Each scene's positions are chosen to keep the key prop clear.
- `build.py` assembles the page.
- `haiku-bg.sh` asks one Haiku read per backdrop: people, floor line, an empty bottom quarter, and a clear centre.

**Result.**
- **Spend:** 16 calls, $0.262 this round (8 backdrops, 4 versions, 4 re-rolls). **$0.408 in all**, 25 calls, under the $0.50 cap. Every call cost $0.016 and took 13 to 20 s.
- **Backdrops:**
  - 6 of 8 were keep on the first draw. Every one has no people and an empty bottom-quarter floor; its top edge sits at 0.58 to 0.66 of the height.
  - Re-rolled: the shrine (a big hall, and its fallen candle read as a scroll) and the library (its table sat in the centre). The second shrine is still a wide hall.
- **Versions:**
  - feast-m and feast-f were keep. Haiku was least sure of gender for feast-m's catfolk and elf.
  - snowball-m v1 was a re-roll: its cat-eared man read as a teen. v2 asks for "a tall, broad-shouldered grown man … with stubble", and Haiku had no childlike flag on it. It did ask for a re-roll because the wolf-headed man has "no clear male read"; that is the game's kemono man, so I kept it.
  - snowball-f v1: Haiku called the cat- and wolf-eared women "furry girls". That is a misread: the rule bans furry girls, and ears on a human woman are allowed. Its orc woman read ambiguous, so v2 asks for "long hair and a clearly feminine figure"; v2 was keep. On the small side-by-side row, Haiku still took that orc woman for the men-only orc.
- **Sprites on the pictures (Haiku screenshot reads):**
  - The first pass had every foot on the painted floor and every name tag whole.
  - It found Grell (wolfkin, smithy) too big for the room, Mio standing on the laundry's red chest, and Aldric hiding the library desk. After moving those three and adding a contact shadow, all 8 read as the right size, feet on the floor with a shadow, tags whole, and none hides the key prop.
  - "Looks pasted on" scores 6-7 of 10 throughout: flat-lit sprites with hard outlines over soft painted light.

**Verdict.** The combination reads better than a bare room: the event's own props tell the moment, and the cast still plays its scene. A backdrop is $0.016, so three variations a place is cheap. What's left is the sprites' lighting: a per-scene tint or rim light, and the scale read from the unit's height as the game's Sprite does. Those are engine work for the build.

## Round 3: the full picture, the cast in the corner

The designer rejected round 2's combination: "no thats not what i mean. what i meant is the PICTURE should be like the snowball fight ones, full picture. but just have the sprites also doing on bottom left or something. the mercless one isnt very good". Then, on the versions: "yea so for example, say a wedding. then it should pick the genders that match". Both are in design/event-design.md's Presentation: every event, unit and life events included, shows a full GPT picture with painted people; the cast's sprites play the moment in a corner stage; and the event's cast picks the male, female or mixed version.

**Setup.**
- `gen.mjs ev-wedding|ev-faiths|ev-kitchen|ev-comfort|ev-brew`: five unit and life events, each a full picture whose people match its sprite cast's peoples and genders. The cast is the orc woman and the western man, the elf woman and the eastern man, the orc cook, the catfolk woman and the southern man, and the dragonkin woman.
- On tab 5, each card's picture is 3:2. A framed corner stage (44% × 44%, bottom left; on the right for Quiet Comfort) runs the same sprite animation, and a "Picture:" line names the version and why. Round 2's backdrops sit in a collapsed "Rejected" note, and the three-version row stays.
- `shot.mjs` takes the screenshots.

**Result.**
- **Spend:** 5 calls, $0.081. **$0.489 in all**, 30 calls, under the $0.50 cap. No redos were possible or needed.
- **Pictures (Haiku):** all 5 were keep. Each matches its brief with no text, no childlike figure and no anatomy faults; the wedding couple's joined hands are a little tangled.
- **Cards (Haiku screenshot reads):** after two fixes, the sprites read with no clipping and the tags are whole.
  - The fixes: the pictures were first missing from the page, and the sprites' heads were clipped by the corner's top edge.
  - The corner hides no key action on 4 cards. On Quiet Comfort it was moved to the right, where it still covers the cat-eared woman's lower body.
  - At card size, the wedding reads as a crowd: the couple is not easy to pick out.
- **Gender match:**
  - Wedding, Clash of Faiths and Quiet Comfort are mixed, and Shaman's Brew is women only, each matching its cast.
  - **Kitchen Pride does not match.** It was drawn before the rule, with a mixed queue behind the orc cook. By the rule it should be men only (Brakka alone), and the redraw would pass the cap. The card says so in a mock note.

**Follow-ups, same round** (the designer, verbatim: "the box is really ugly. can you try removing the box?", "maybe just give the characters outline", "and animate their bubbles or something"):
- The corner's framed panel is gone. The sprites stand straight on the painting, a little larger (70% of the corner's height).
- Each sprite has a light outline, three stacked `drop-shadow`s; the Light/Dark buttons above the cards switch it. Each also has a soft foot shadow and its name in white text with a black outline.
- The bubbles animate. Each types "…" for 0.45 s, pops in with an overshoot, bobs, and fades at 2.3 s, before the next unit's starts at 2.6 s. The cast then cheers or stands serious, holds, and the moment loops. Under reduced motion it holds the end.
- The timeline was checked in headless Chromium: typing, said, out, then the next unit's typing.
- **Haiku:** the light outline was chosen over the dark one. On the dark lower corners of these paintings, the dark outline "merges with the dark crowd and ground shadow" (5/10 stand-out), and the light one scored 6-7/10. All names read and every bubble is visible.
  - The corner covers no key action. It sits over minor props (bread and a table edge, a barrel, a shelf).
  - Weakest: Quiet Comfort's light outline against the pale sheets.

**Verdict.** A full painted picture with a small corner cast keeps the illustration the designer liked and still shows who it happened to. The cast decides the picture's gender version, so a picture is prompted only after its cast is set. Open: the corner's size and side per picture (it can cover the action), and whether the couple at a wedding should be drawn larger.

## Round 4: fifteen sample events, three a star

The designer: "ok ready for /compact. then i want you to draft like 15 sample events, three per star." and "you can generate more images, i extend the limit from 0.5$ earlier to 1$".

**Setup.**
- Fifteen events written ideas first (design/event-design.md, "How many events"), none repeating tabs 4-5. Each uses a row already on the reward list at its star, at a Lv 9 company (C 85.5). Gifts grow with the company; flat effects are starred by their four-tier average. The data is `EV3` in `mocks3.js`; `build3.py` adds tab 6 ("6 · Fifteen samples", the page's new start) to the live page.
- Pictures: `gen.mjs r4-<id>`, each prompt drawn to its cast's version (men only, women only, or mixed with the roles the right way round), each a different kind of take. The cast's sprites (`v5/public/img/units`) stand in the corner as on tab 5; the three world events have no cast. Kitchen Pride got its men-only redraw (`r4-kitchen-m`), now on tab 5.
- Checks: `haiku4.sh` (one Haiku read a picture, the brief naming the version), and `shot4.mjs` screenshots read by Haiku for the corner covering the action.

**Result.**

| ★ | Event | Side | Kind | Why | Effect | Value at Lv 9 |
|---|---|---|---|---|---|---|
| 1 | The Stray | good | unit | a Kind merc · at the Mess Hall | +2 Morale, everyone | 0 |
| 1 | A Song by the Fire | good | pair | Good friends · one an Entertainer | Best friends; +2 Morale both | 0 |
| 1 | Asleep in the Hay | bad | unit | a Lazy merc · at the Farm | −20% work, one merc, a week | −1.3 WP, 1.5% (avg 1.7%) |
| 2 | Venison for the Pot | good | unit | a Hunter · the fort's biome: forest or taiga | +25 Meat | +5.0 WP, 5.9% |
| 2 | Six Years in a Collar | good | merc and thrall | a Freed Thrall merc · a Defiant thrall | conversion +1 week | +6.5 WP, 7.6% (avg 8.6%) |
| 2 | Porridge Everywhere | bad | pair | a Wrathful merc · a Proud merc | Rivals; −40% work both, a week | −5.2 WP, 6.1% |
| 3 | Stuck in the Mud | good | world | Spring | +50 Wine | +10.1 WP, 11.8% |
| 3 | Up Before Dawn | good | pair | a Knight · a newcomer | +100 weapon XP | +10.6 WP, 12.4% |
| 3 | The River Comes Over | bad | world | Spring · the Farm · the fort's biome: riverlands or marsh | the Farm makes nothing, 2 weeks (forecast) | −10.0 WP, 11.7% (avg 15.2%) |
| 4 | The Strongman's Purse | good | unit | Strong · Proud · Summer | +214 gold | +21.4 WP, 25% |
| 4 | The Lord's Levy | bad | faction | the lord at war · favour under Friendly | up to 2 weeks of Food from stock (forecast) | −17.9 WP, 21% |
| 4 | Bad Sleep | bad | world | a relic Unknown held · a Zealous merc | −12% work, everyone, 2 weeks (forecast; answer: open or sell it) | −20.5 WP, 24% |
| 5 | A Month of Thanks | good | quest | the week's quest won at Hard or harder · Autumn | Food free 4 weeks; +2 Morale | +35.9 WP, 42% (avg 40%) |
| 5 | The Swordswoman at the Gate | good | unit | a Brave merc · a weapon skill at its cap | +850 merc XP | +42.9 WP, 50% |
| 5 | The Yard Splits | bad | pair | Nemesis · both at home | −25% work, everyone, 2 weeks (forecast; answer: send one away that week) | −42.8 WP, 50% |

- Nine good and six bad; by value 58% good, near the 60% set. Every effect is an existing reward row; no new row was needed.
- **Spend:** 17 calls this round (16 pictures and 1 re-roll), $0.276. **$0.765 in all**, 47 calls, under the $1 cap.
- **Haiku picture reads:** 15 of 16 keep on the first draw. The Stray v1 was a re-roll: its orc woman and the cook read as men under "women only". v2 asked for "a clearly feminine face and figure" and was keep. Haiku again called the cat-eared woman a "furry girl"; ears on a human woman are allowed, so it was kept.
- **Card reads:** with the cast on the left, it hid the key action on 3 of 12 cards (the dog, the stag, Oren). With those three moved to the right, none hides the action; all names whole, no overflow at 1100 or 400 px.
- Published as version 1797155492-d97b.

**The designer's notes on the draft** (D-1103 points 1483, 1484): "for events, wdym "in one squad"?", then "the "both on this weeks' quest" is really difficult, dont do that for triggers.", "the "at one building" also really difficult, so if too specific it wont trigger", "also add to possibilities: relationship can also be trigger for events, eg father/son, good friends, rivals" and "just rmb AI will re-title and re-flavor the events as apporpriate". On place (point 1489): ""forest by the base" etc not good, its not usable. the only thing we have is fort biome." The two place triggers now read the fort's biome. And: ""it saved a village" unclear how to do this?": A Month of Thanks now reads the quest's difficulty and the season; the AI writes who sent thanks from the quest's own text. The six samples that put two units in one place now read what the units are; A Song by the Fire uses Good friends. Republished as 1797156199-9650 and after.

**Verdict.** Ideas-first drafting fills every star from the existing reward list with no new rows. A picture drawn to its cast's version costs $0.016, and one in 16 needed a re-roll for gender. Open for the designer: the events themselves, and whether a bad event the player can dodge by acting on its rumour is still priced at its face value.

## Round 5: a hot take on nine events (tab 7)

The designer: "can you next xperiment with image variety, e.g. the ones you have are decent but can you also vary some with the hot/sexy guys/girls etc?" (and point 1486: "follow guidelines from merc too ... beautiful, and MAY feature hot men/women as apporpriate. and most improtantly: VARIETY").

**Setup.** `gen.mjs r5-<id>`: nine tab-6 events drawn again with a PEOPLE_HOT line (the unit art's appeal rules: hot adults, bare chests, cleavage, slits; safe for work) and moved to another time, weather or place, to the same cast version. `haiku5.sh` asks haiku.sh's questions plus an appeal score. `build3.py` adds tab 7 ("7 · Hot variety", the page's new start): each first take beside its hot take.

**Result.**
- 9 calls, $0.148; **$0.913 in all**, 56 calls, under the $1 cap.
- Haiku: all nine match, no text, no childlike figure. Appeal 6-8 of 10 (brawl and vault 8, hayloft 6). It flagged the hayloft for a bare male chest's nipples; my brief wrongly said "no nipples", and by the art rules (D-0907) only genitals fail SFW, so it was kept. Three have a merged wrist or hand at the grip (brawl, master, mud), minor at card size.
- Published as 1797157876-1028.

**Verdict.** The appeal line draws hot, SFW adults on the first try at the same price, and moving each take in time, weather or place makes the pair read as two moments. For the designer: whether the hot take becomes the default or one of an event's four versions.

## Next

- The designer's review of tabs 4 to 6.
- The faction war's value waits on a WP price for favour (row 24).
- Small props, like the cough bottle, need to be big in the prompt to read at card size.
