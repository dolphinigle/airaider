---
id: E-0769
title: The bulge on E-0763's new men: who carries it, then their splashes with the line
date: 2026-12-30
status: done           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which of E-0763's 91 heavy men (and which hunks) carry the large bulge, and do their splashes draw it SFW with unit-art.md's line?
verdict: 32 of the 91 heavy men and hunks carry the bulge (a third where the clothes allow), all drawn SFW on Codex; a revealing one-piece with the line is refused by the image model.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0763 made 328 new characters; its 91 heavy men (59 bara, 14 beefy, 14 burly, 4 chubby) all say `bulge: none` (folder 5's hand-over, `E-0763/bulge/men.md`). unit-art.md section 3 "Bulge": large on a third of the bara, musclegut, bear and chubby men, plus hunks on about 2 looks in 45 (65 hunks, so about 3). The bulge is suggestive and SFW, never sexual: a smooth rounded front, never outlining a shape (D-0907, the designer again on 31 December).

## Setup

- **The pick (Claude's, 31 December), from the clothes in E-0763's rows:** only men whose lower garment shows the front: fitted trousers, breeches, hose, shorts or a loincloth, nothing over the front. Left out: robes, aprons, tabards, kilts, smocks, ponchos, long coats and tunics, plate legs, baggy trousers, shiny silk. Spread over the races, mercs and thralls.
- **A third of each build where the clothes allow it:** bara 20 of 59, beefy 5 of 14, chubby 1 of 4; burly only 3 of 14, because the other 11 wear aprons, smocks, ponchos, long coats or wraps. Hunks 3 of 65.
- The list with the clothes: `picks.json`. E-0763's files are folder 5's and are not changed here.
- **Waiting:** their poses (E-0763 `concepts/<table>.json`, being written). Once those are on main and the designer has approved them: check that no pose holds something in front of the waist or lap, then draw the splashes with the line after the lower garment, word for word (as E-0710 `body/late_line.py`), splash only, never the sheet. Nothing is drawn before that.

| # | Id | Who | Body | Kind |
|---|---|---|---|---|
| 1 | `northerner-man/dark-5` | Slavic black-star champion | Muscular (bara) | merc |
| 2 | `northerner-man/thrall-ranged-unorthodox-3` | Nordic salt-raker thrall | Muscular (bara) | thrall |
| 3 | `westerner-man/draconic-5` | European dawn-dragon peacemaker | Muscular (bara) | merc |
| 4 | `westerner-man/frost-5` | Roman ice-breath mage | Muscular (bara) | merc |
| 5 | `westerner-man/leadership-7` | European storm captain | Muscular (bara) | merc |
| 6 | `easterner-man/single-weapon-5` | Korean blushing cudgel fighter | Muscular (bara) | merc |
| 7 | `southerner-man/dark-5` | Beach islander shadow-boulder wrestler | Muscular (bara) | merc |
| 8 | `southerner-man/crossbow-5` | Tribal saw-bolt crossbow fiend | Muscular (bara) | merc |
| 9 | `southerner-man/spirit-nature-5` | Mediterranean octopus-spirit sea druid | Muscular (bara) | merc |
| 10 | `elf-man/animal-handling-6` | Elf ferret keeper | Muscular (bara) | merc |
| 11 | `orc-man/single-weapon-5` | Orc war-hammer fighter | Muscular (bara) | merc |
| 12 | `orc-man/nature-6` | Orc swaggering cherry grower | Muscular (bara) | merc |
| 13 | `orc-man/thrall-dark-3` | Orc assassin thrall | Muscular (bara) | thrall |
| 14 | `orc-man/thrall-firearm-3` | Orc mountain-guard thrall | Muscular (bara) | thrall |
| 15 | `wolfkin-man/leadership-6` | Wolfkin light-fingered captain | Muscular (bara) | merc |
| 16 | `wolfkin-man/negotiation-6` | Wolfkin novice boot seller | Muscular (bara) | merc |
| 17 | `wolfkin-man/thrall-dual-wield-3` | Wolfkin fire-watch captain thrall | Muscular (bara) | thrall |
| 18 | `catkin-man/thrall-lightning-3` | Catkin amber-polisher thrall | Muscular (bara) | thrall |
| 19 | `dragonkin-man/leadership-6` | Dragonkin untamed march leader | Muscular (bara) | merc |
| 20 | `dragonkin-man/thrall-draconic-3` | Dragonkin graveyard-keeper thrall | Muscular (bara) | thrall |
| 21 | `northerner-man/leadership-6` | Slavic mead-hall captain | Beefy | merc |
| 22 | `easterner-man/magic-unorthodox-5` | Korean gong-wave mage | Beefy | merc |
| 23 | `wolfkin-man/thrall-two-handed-heavy-3` | Wolfkin gate-guard thrall | Beefy | thrall |
| 24 | `catkin-man/athletics-6` | Catkin white tiger road paver | Beefy | merc |
| 25 | `dragonkin-man/lightning-5` | Dragonkin two-handed lightning broker | Beefy | merc |
| 26 | `westerner-man/crossbow-5` | European runaway castle guard | Burly | merc |
| 27 | `westerner-man/thrall-frost-3` | European fleet-admiral thrall | Burly | thrall |
| 28 | `wolfkin-man/roguery-6` | Wolfkin sugared-pear courtier | Burly | merc |
| 29 | `catkin-man/animal-companion-5` | Catkin black-swan wanderer | Chubby | merc |
| 30 | `easterner-man/nature-6` | Japanese watermelon grower | Hunk | merc |
| 31 | `dragonkin-man/weapon-and-shield-6` | Dragonkin crescent-shield duellist | Hunk | merc |
| 32 | `elf-man/athletics-6` | Elf silver-tongued brick carrier | Hunk | merc |

- **The pilot (D-1103 point 4038):** five of the 20 bara, drawn as soon as their concepts are on main, picked among those whose pose leaves the front in view. `waitconcepts.py` says whose concepts are on main; `python3 -B build.py --check ID...` shows each one's pose and outfit; `python3 -B build.py ID...` writes `prompts/<table>~<id>.txt` from E-0763's rows and concepts the way its `draw_pilot.py` does, then adds the line; `./draw.sh <table>~<id>` (Codex subscription) draws into `raw/pics/`. `art-table.json` holds the pilot's five ids under point 4038.

## Result

**The pilot of five (31 December):** the Roman ice-breath mage, the orc war-hammer fighter, the dragonkin march leader, the Nordic salt-raker thrall and the wolfkin fire-watch thrall, all standing or moving with the front in view (the sitters, the kneeler, the man in the cage and the one with a basket on his lap were passed over). Drawn on Codex (82% of the week before), one picture each. Haiku, on SFW, faults, text and age: four passed at once; the orc's first breeches outlined a shape (NSFW, kept as `raw/pics/orc-man~single-weapon-5-outlined.png`), the same prompt drawn again came out smooth (SFW). A closer question about that spot, Haiku refuses to answer, so the general question is the check. Page (`page.py`): https://claude.ai/artifact/Kj3bWWsk544ZqhG5jLFjqW. The designer (point 4040): the three others fine; the Roman mage drawn again (the first kept as `-first`); the dragonkin march leader ("the crocodile") without his braided mane, through `overrides.json` (the first kept as `-mane`); both passed Haiku, the page updated.

**The poses of the other 27 (31 December), swaps:** four poses hide the front, so four men change in `picks.json` (the table above is the first pick): the catkin amber-polisher thrall (lies in a cage, ankle-length one-piece) for the orc falconer thrall (arm flung high); the orc cherry grower (cherry basket on his lap) for the dragonkin bear-hug wrestler (arms flung wide); the dragonkin graveyard-keeper thrall (kneels, a skull across his thigh) for the dragonkin palace-doorkeeper thrall (snug hose, braced); the Japanese watermelon grower, hunk (sits behind a watermelon) for the catkin broadsword-and-targe gallant, hunk (tight breeches, surfing his targe). The pilot is accepted ("allg ood").

**The other 27 (point 4043), 31 December:** drawn on Codex with `run.sh rest.txt` (84% of the week before). The beach islander wrestler (`southerner-man/dark-5`: a high-cut knitted wrestling suit scooped to the navel) was refused by OpenAI's safety system as sexual; the prompt was not reworded to get past it, he leaves the list (drawn by folder 5 without the line) and the Roman wall-shattering singer (`westerner-man/magic-unorthodox-5`, standing, close breeches) takes his place. Haiku (`raw/look-27.txt`): all SFW; one fault, a small child in the crowd behind the Slavic black-star champion ("sheltering townsfolk"): his crowd made grown-up in `overrides.json` and drawn again (the first kept as `-child`); the new one turns his back, the front not in view, kept (D-0905). Page with all 32 (pictures as WebP files beside it): https://claude.ai/artifact/Kj3bWWsk544ZqhG5jLFjqW. Pictures: `raw/pics/<table>~<id>.png`.

## Verdict

32 of E-0763's new men carry the bulge, all drawn SFW, splash only. A revealing one-piece plus the line is refused by the image model; the bulge suits trousers, breeches and loincloths. Their sheets are drawn without the line, with everybody else's.
