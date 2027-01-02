---
id: E-0673
title: "The Factions screen and the nine factions: concept art for v6"
date: 2026-12-25
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What does the Factions screen look like in v6, and what else of the factions needs drawing?
verdict: "works: the factions and the Embassy are one screen in the buildings' paper frame; the top bar is a drawn strip whose numbers are set from its own digits; both accepted (point 2715)" # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, verbatim: "lets do factions next. pls create an artifact, tell me what we need to do, and starting point" / "we already have their favour, rewards, etc right?" / "from v5?" / "we also have stories too?"

## Setup

Page: https://claude.ai/artifact/Dg2UR11qD1joLMhNkbRNjx (slug `66a09418-d1a3-4571-918b-8199cdda80af`). `node data.cjs` takes the nine out of v5's `data/factions.ts`; `python3 page.py` builds `raw/page/` from `page.html`; `node look.cjs` checks it at three widths. No picture was drawn.

## Result

**What there is:**
- **Favour, rewards, blueprints:** v5 `params.ts` `factions` (steps 10 to 1000, what each gives, its cost a week; D-1103 points 375, 382, 1239, 1252, 1577).
- **Who they are:** v5 `data/factions.ts` (home, leader, envoy, story, how they speak, colours, skills, goods; accepted, point 424).
- **Stories:** v5's `faction-events.json` is empty, but v6's event set has them, each event with a picture (E-0553 `table/final/one.jsonl`, pictures `airaider-events/pics/<id>-<telling>.png`): 90 first times, 216 starts and 54 ends of a conflict or alliance, 9 raid warnings. More in `four.jsonl`.
- **Drawn:** the Embassy, quests on their papers, quests in a conflict, one envoy.

**To draw now (point 2602):** the Factions screen, and one style for the nine marks. After the concept art (FT-135): the envoys, a man and a woman each, and the homes. *The first list was:* the Factions screen; the nine marks; the nine homes (already wanted by the world map, `world-map.artifact.html` "Faction homes"); the nine envoys. **Taken off the list** after the designer: "wait, war and friendship between factions arent they already drawn by events? same with debt?" Yes: 330 events on conflicts and alliances (60 brewing, 216 starting, 54 ending), 9 where a faction comes to collect, 9 raid warnings, all with pictures; and, Claude's reading, a new blueprint (18 events) the same way. On the Factions screen they only need a small mark.

**Starting point (Claude's):** the Factions screen, one faction at a time: the nine down the left, the home as a big picture, its paper at the right, the steps along the bottom. The favour a player works for stays on the Embassy's screen, as in v5.

**The texts (point 2579), now the work.** v5 has one request text a faction and none for wars. The goal: 100 general texts a faction (900) and 5 for each asking faction, other side and kind of war (72 x 3 x 5 = 1,080). `texts.py` holds the first samples, 81, Claude's own, on the page: four ordinary requests, one a kind of war, one when they like the company, one when it owes them.
- *Claude's:* a request is written for its enemy type and leaves the place out, since the card shows it; no counts of enemies.
- A Trade war deals Supply and relic requests, a Cold war merc loans and captive sales (points 390, 391): their texts ask for goods, or for somebody, never a fight. Where v5 deals a fight for them because there is no Contracts Office (point 1444), it needs a War text instead.
- Then: the designer's look, a pilot of the real writer's script, the rest ([prompts.md](../../docs/design/prompts.md)).

**By location, enemy and faction (point 2580).** 360 locations, 1,568 location and enemy pairs, 13,977 combinations with the asking faction (none against its own people); one each 13,977 texts, two each 27,954. Quests of no faction get four each: 6,272. With 720 for Trade and Cold wars: 34,946 in all, or 20,969 at one each for the factions. 1,080 of them are against another faction's own forces: those are the War texts. A company sees about one faction deal a week (point 407), two in three of them quests. The designer: v5's places are final.

**The writer (point 2585):** `quests.py`, Opus medium, a voice at a time, resumes. `python3 quests.py pilot` -> `raw/quests/pilot/` (50 texts, 4 lanes, under a minute, on the page); `LANES=4 python3 quests.py all` -> `raw/quests/all/`; `check`. Seen in the pilot: one place told alike by many voices (the ghosts of the Abyss are "our own fallen" for six of ten). *To do before the bulk:* each writer also gets what the other voices said of that place and enemy.

**The core samples (point 2589):** `core.py`, five a faction beside its story's line, six for nobody's; `quests.py` gives them to the writer and holds each voice to the length of its own line (`span`). The first pilot had one limit for all, 10 to 35 words, and every voice filled it: the Tribes wrote 28 words beside a sample of 10. **ACCEPTED (point 2594): "all of them are great now".** A joke tacked on at the end is what the designer called weird: end on the request, the pay or the plain consequence.

**START HERE: the bulk (point 2594: "i want u do write all of them with checks etc").** *Claude's plan:*
1. `quests.py`: the writer also gets what the other voices already said of the same place and enemy, so ten voices do not give one reason (all voices walk the places in one order, so the lanes run beside each other).
2. A trial of the real run: one batch of 48 for each of the ten, read at random against `core.py`, a cold Opus reader (low) on a sample: does it make sense, is it this voice, does it fit only this place and enemy, is there a tacked-on joke.
3. `LANES=4 nice python3 quests.py all` in the background (34,226 texts; it resumes, and waits out a usage limit).
4. Checks on all of it: by code, length by voice (`span`), figures, game words, names, spelling (British), doubles and near-doubles, openings used too often, every combination filled; by a cold reader, a random share of each voice; what fails is written again.
5. ~~Trade war and Cold war (720)~~: dropped, requests have no texts in v6 (point 2598, FT-134).
6. A sample on the page for the designer, then a home for v6 (v5's one hook a faction is `factions/deals.ts` `HOOK`; notes for the implementor in an FT).

**WHERE IT STANDS (2026-12-26, 05:50):** the 34,226 quest texts are done and in one file for v6, `quest-texts.jsonl` (`final.py`; FT-134 points to it); ten at random a voice, with sixty to leaf through, are on the page's "Quest texts" tab for the designer. The Factions screen is one with the Embassy (point 2619), at round 3, below: a working screen on the page, waiting for the designer; then the pictures painted from it, notes for the v6 implementor in concept-art.md, and the production buildings in the same look (point 2623). The nine marks are E-0670's.

**The trial (2026-12-26, 460 texts, `raw/quests/trial/`):** a cold Opus (low) reader failed 7 of 431 (1.6%) and saw all 20 planted wrong ones; Claude's own read of 70: strong, varied, in voice. Fixed before the bulk: a crash on every second batch; the writers filled the length limit, so each is now told its accepted samples' own mean; all voices wrote one place at the same moment and could not see each other, so each now starts at another place of the ring.

**The bulk, done (00:54 to 05:40):** `./run.sh` (log `raw/quests/run.log`): write, near-copies out, a cold Opus (low) reader on **every** text, what fails written again and read again until nothing failed. 34,226 of 34,226: no gaps, no near-copies, no opening above 3.7% of a voice, no four-word phrase above 1.1%, lengths as the samples' (12 to 44 words). 313 written again (0.9%), most because a stranger would stop and ask what is meant; the woods' verses most often (85, half of them for the rhythm). The reader saw 1,126 of 1,146 planted wrong ones (98%). Claude's own read of 100 at random: in voice, varied, as good as the samples. What was put out: `raw/quests/dropped.jsonl`.

**The Factions screen, round 1 (2026-12-26, asked for while the texts are still being written: "ok go and create the initial concept arts for the faction screen. this is embassy or different?"):** *Claude's answer:* a different screen. The Embassy is where favour is made (wagons, each step's reward); the Factions screen is who they are, what they send and who is at war. In v5 it repeats the Embassy; the steps are left out here. Four layouts, `screens.py` -> `prompts/f1-*.txt`, `jobs.txt`, `api.py` -> `raw/pics/`, $0.30: A nine banners, B one people at a time (home and envoy big), C the map, D the envoys in the hall. One company on all four: a war Jarldom and Horde (5 weeks left), an alliance Kingdom and Isles (2). Haiku: names, numbers and marks right on all; small end numbers hard to read; 7, 7, 7, 8 of 10. To mend on the picked one: C says "Northkin Jarldom" once; D has blank hourglasses on five cards. Page version `1798224211-0fec`. Waiting for the designer's pick.

**Round 2, B with the Embassy in it (point 2619):** `screens2.py`, `screens3.py`, $0.33. `f2-closed`: nine rows (favour, this week's change, bar, wagons between "−" and "+"), the embassy's room and crew beside them; `f2-open`: a people's page over the room (home, envoy, what made the change, gift and traveller with weeks, skills, goods, war, the eight steps with their loss a week); `f2-b`: everything open, the wagons as a grid of tiles at the right. The numbers follow v5: a wagon makes 2.6, the loss from `decayCurve`. To mend on the final: the Jarldom's change is ▼4 in the row and ▼5 on its page (Claude's rounding: 23.4 − 27.9 = −4.5), 8 wagons drawn for 9; `f2-b`'s tiles have wrong colours. Page version `1798225585-31db`. Waiting for the designer. Then a working screen with every state, then the final pictures (E-0667's lesson).

**Round 3, the working screen (points 2622, 2623):** `mock/play/embassy.html` (`mock/assets.py` first; `#jarldom`, `#ups`; check: `node mock/look.cjs [quick]`), on the page's first tab. The company of the accepted `building-13-embassy.jpg`; v5's sums: a wagon worked is 2 x the Effectiveness (1 + tier + 70% for ink, for wine) = 5.2 favour, the loss `decayCurve`; the envoys' 14.5 points of work go to the wagons in order, the last ones rest. Wagons move by "−" and "+", by a press with a faction open, or dragged onto a row; envoys and goods switch off; upgrades and one more wagon can be bought. E-0670's marks (the nine marks are done there), icons and wagon tiles. **Ten centre pictures on Codex** (`draw.sh`, `prompts/h-*.txt`, `raw/pics/h-*.png`, 1672 x 941, about 90 s each): the embassy and each people's home with an envoy; the homes and envoys proper stay FT-135. Haiku: places, people and limbs right on all, all adults; the horde's the weakest. Painted from the screenshots: `screens4.py`, `run4.sh`.

**The designer on round 3 (point 2627), to do when the Embassy is taken up again (after the production buildings, point 2628):** the factions' marks (E-0670) on the wagon tiles, as on `f2-b`; new papers like the end of the week's and the unit page's: sheets at their drawn size, warm cream with fibres, a woodcut behind the facts, no crisp rounded boxes. Six pictures painted from the working screen (`f3-*`) have the old papers and no marks on the tiles; not shown.

**Round 4, in the buildings' paper frame (points 2622, 2627, 2653):** `mock/play/embassy.html` written new on E-0675's frame (its `mock/parts.py` cuts cards, strip, woodcut and tier islands); `#<faction>`, `#ups-c-<1..6>`. Four drawings on Codex (`frame.py`, `run-frame.sh`): the strip (sealed letters, olive branches, gifts), the woodcut (a wagon of gifts on the road), the embassy's six tiers twice (the first is used). Wagons six a row, seven from 18 on, so the sheet's lower part keeps its height. `node mock/look.cjs people|embassy|tiers`: clean in 18 states; the sums as in round 3. Haiku's first look found "Back" on the tier's badge, titles on the envoys' heads, a half-driven wagon that looked broken and a list too dense; all four mended. Tiers I, V and VI have no upgrades of their own yet; the building's names are E-0648's. **"looks good", with changes asked (point 2656); not accepted.** Round 5, the changes: the nine as short lines (mark, favour, change), the pressed one opened as a slip of paper; gold and Prestige off the sheets, here and in E-0675; the game's top bar as one strip of paper (E-0675 `parts.py` `topbar`). Clean in all states. Waiting for the designer. For concept-art.md once it is accepted: **The Embassy (points 2619, 2622, 2627, 2656):** a narrow sheet (256 wide) over the picture's left holds the nine, a line each: mark, favour, this week's change, nothing else. The pressed line alone opens, as a slip of paper 574 x 280 over the picture: name, bar to the next step, its wagons with "−" and "+", what they bring and what is forgotten, weeks to the next gift and person, skills, goods, a war or alliance, the eight steps. The picture turns into its home, "Back" at the bottom. Right: the wagons, each with its faction's mark (six a row, seven from 18 on), then what comes next, soonest first; an open faction's wagons stay bright, and a press on any other gives it to them; a wagon can also be dragged onto a line. Page version `1798260493-56a8`.

**Round 6 (point 2662):** round 5's slip was a misreading, "you did it wrong". The nine: 110 px wide, icons with two numbers on them; the pressed one opens sideways with its name, bar, favour and change; its facts at the bottom right again. Torn paper gone here and in E-0675 (`parts.py` `clean`). Three top bars, `#bar-a|b|c`, from one drawing (`prompts/tb-1.txt`, `raw/pics/tb-1.png`, `parts.py` `topbar`); Haiku: A 8, C 6, B 4 of 10. `look.cjs` clean in all states (`bars` is a new part). Waiting for the designer.

**Round 7 (point 2664):** `concept.py`, `run-concept.sh` (Codex): three top bars after the fort's (`bar-a` coloured shapes on paper, `bar-b` paper labels on dark wood, `bar-c` big woodcuts on paper), each drawn as two halves at twice its size and joined by `join.py`; three columns (`col-a` pennants, `col-b` medallions, `col-c` cards). The working screen: no numbers beside toggles, a pressed faction's facts in three rows. Waiting for the designer's pick; then the picked bar and column are cut into the working screen, here and in E-0675.

**Round 8 (point 2667):** the column is `col-a`, the pennants: drawn blank (`pennants.py`, `run-pennants.sh` -> `pen-closed`, `pen-open`), cut by E-0675 `parts.py` `pennants`, digits by code on the seals and tags. The top bar after Stellaris from bar C (`concept2.py`, `run-concept2.sh`: `bar-d`, `bar-d2`, `bar-e`): the drawings come out 70 to 87 px high, so `join2.py` cuts them into their groups, scales them to 54 px and lays plain paper between; `#bar-1` (from `bar-e`), `#bar-2` (from `bar-d2`). In the working screens the bar is still a picture: its numbers do not move. Waiting for the designer.

**Round 9 (point 2670):** `join3.py` cuts `bar-e` into its 13 single things and sets them a fifth larger with even gaps (34 px inside a group, 69 between, a thin line there); bar 2 is dropped (its picture is under "Earlier"). No Auto. The pressed pennant unfurls (CSS `unf`, about half a second, then its words). The Jarldom, Woods and Horde pennants are dyed by code (E-0675 `parts.py` `dye`, colours in `mock/assets.py`), the Throne's is as drawn. The designer: everything but the bar looks good; the bar waits.

**Round 10 (point 2675):** the bar is no longer a picture. E-0675 `mock/bar.py` sets it as text and the accepted icons on the blank drawn paper (`join3.py` -> `bar-paper`, and the drawn shield, End Week and gear), one bar for the Embassy, the farm and the smithy, each thing named on hover. Gold has no change; mercs, thralls, captives and Control against Defiance are on it. Waiting for the designer.

**Round 11 (point 2678):** round 10's text bar was rejected (it was the row of icons and numbers of point 2664 again). The drawn bar is back: `join3.py` sets 14 things cut from `bar-e` and `bar-c` (the cage) and the fist from E-0670; `raw/look/bar-at.json` says where each stands, for the names on hover (E-0675 `mock/bar.py`). The cage and the fist are stand-ins: they look weaker than the rest, a new drawing of the whole bar with both is proposed to the designer (Codex, 1536 x 1024).

**Round 12 (point 2681):** `concept3.py`, `run-concept3.sh`: the whole bar as concept art, two drawings (1536 x 1024 on Codex, agreed): `bar-p` on plain paper, `bar-q` on a pale landscape, both with the tug of war after E-0667's `band.png`. They came 95 and 86 px high at true size, so `join5.py` sets `bar-p`'s things slim (60 px) with `bar-q`'s larger tug of war -> bar 2; it also makes the End Week button (`bar-q`'s carved frame, stretched; words as text). Working screen: `#bar-1`, `#bar-2` (E-0675 `mock/bar.py`).

**Round 13 (point 2688):** bar 2 is picked, "close". `join6.py` (replaces `join5.py`'s bar; its button is used): icons and numbers scaled apart, the grace weeks added, the tug of war smaller. The page's `colours.jpg` (made in `page.py`, `COL`) shows the nine colours to settle. Then: the nine colours into the factions' data (`raw/factions.json` has the old ones) and to the icon maker (E-0670), marks crisp, about 400 px each. The text glow is a script now: E-0675 `mock/glow.py` writes `glow.js` into seven working screens.

**Round 14 (point 2692):** the nine colours final (`ui-language.md`); the marks to be redrawn by the icon maker: `emblems-job.md`. Bar 2 without its tug of war: `join7.py` (uses `join6.py`'s cutting) makes every number from the drawing's own digits, so any value can be set (`bar(dict(...), OUT)`), and draws an ordinary week and the longest numbers.

**Round 15 (point 2695):** in `join7.py`: the raid's weeks beside the week, 46 +6 on one line, grace as a small hourglass and one number.

**Round 16 (point 2698):** the season's mural behind Week 14 (`prompts/seasons.txt`, `raw/pics/seasons.png`: autumn, winter, spring, summer from top to bottom; `join7.py` `week()`), the raid "2 WK".

**Round 17:** the icon maker's nine marks (E-0670 `raw/marks/`, accepted, point 2700) set on the pennants: E-0675 `mock/parts.py` takes the drawn mark off the cloth (`bare`) and sets the crisp one in its place at twice the shown size (`stamp`); the boxes are in `mock/assets.py` (`MARKS`). The round emblems on the wagons follow `where.json`.

**Round 18 (point 2705):** the leaf again (`join7.py` `leaf()`; the murals stay in `raw/pics/seasons.png`, unused), "WK" smaller and close to its number.

**Round 19 (point 2706):** the designer's busy week in `join7.py` (`w-bar-full`): at full size 4 px between things, so a full bar's numbers go one size down together (`size`), then 10 px.

**Round 20 (point 2707):** the one-colour marks refused; `marks.py` lifts the full-colour marks off E-0670's first round emblems (`f-*`) and recolours their discs -> `raw/marks/mark-ID.webp`, `emblem-ID.webp`; pennants, wagons' seals and the page use them.

**Round 21 (point 2709):** all nine marks go to the icon maker, drawn in full colour, the orcs with a new idea (`emblems-job.md`); `marks.py`'s cut-outs stand in until then.

**Round 22 (point 2711):** `join7.py` `prestige()` and `gauge()`: the bar to the next reward; manpower before Morale. `orc-1` (Codex, 1254 px): four ideas for the orcs' mark, on the page (`raw/look/orcs.png`), cut out in `raw/marks/orc-1..4.webp`.

**Orcs (point 2713):** `orc-1`'s four ideas refused as too busy; a boar's head, a skull on a spike and the tusk go to the icon maker, plain.

**Round 23, the final flags (point 3667), accepted (point 3672; the fort's rooms, E-0691, point 3675):** https://claude.ai/artifact/QLDQ9iLxhxn6KyRkxVKMoA (`flags_page.py OUT`; the old page belongs to an account that can no longer be edited). `pennants2.py`, `run-pennants2.sh`: both pennant sheets drawn again, given the blank pennants in the final colours and E-0691's `banners9.png`; the marks are drawn into the cloth, so `mock/assets.py` neither dyes nor stamps. `homes.py`: a pressed faction's picture is its accepted home with an accepted envoy at his settled place (E-0725); in the game two layers. The wagons: E-0670 `wagons.py`. `look.cjs` clean in all 18 states. The three `building-13-*` pictures in `docs/img` are saved again.

**The wagon picture:** accepted and saved into the event set as `n0148-1.png` (point 2606; 3 tries, $0.13).

## Verdict

**The quest texts are replaced (2026-12-26, point 2773):** v6's places changed, so E-0683 has the texts for v6; `quest-texts.jsonl` here is v5's places, history only.

The core samples are accepted (point 2594) and all 34,226 quest texts are written and checked; the screen is in work. **Lesson:** a mass of short texts keeps its quality to the last when each writer is told the samples' own mean length, starts at another place than the others, sees what the other voices already said there, and gets a list of its own worn phrases; then a cold reader on every text costs little and leaves under 1% to write again.

**Accepted (point 2715):** the top bar and the Embassy, saved in concept-art.md ("The top bar, on every screen", "The Embassy, with the factions"). The icon maker's nine marks (point 2714) are on the flags and seals (`marks.py`), the pictures saved again.

**The Upgrades tab shows materials since 2026-12-26 (D-1103 point 2754):** `ups.js`, `costs.js` and `art-mats.js` in `mock/play/` are copies; the originals and the how are in E-0678.

**In the game (2 January 2027):** `to_game.py` makes the nine homes, the whole post of pennants and each pennant unfurled out of the accepted pictures, without their numbers, and `pennants/places.json` with where each seal and tag is.
