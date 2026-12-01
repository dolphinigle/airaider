---
id: E-0422
title: Sprite head and ground lines read by a cheap vision model, with the effects read, against the template's head line
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can a cheap vision model read a sprite's ground line and standing head line (in the same call as the effects read) well enough to size units better than the template's drawn head line, and which model, at what price?
verdict: Yes, as a check on the line rather than a replacement. The template line alone leaves units 8.7 cm off their height (ears, horns, hair and helmets touch the line, not the skull). A gpt-6-luna read at medium effort of the idle head on a full-size ruler, kept only when it agrees with the coarse per-cell read and the line, gets it to 4.4 cm, as good as Haiku (4.8 cm) for half Haiku's price. Sol reads 2.8 cm at ten times Luna's price. One scale per sheet, never per frame (repeat reads differ by 6 to 11 cm). Proposal page published; nothing built.
decisions: []             # the designer picks from the proposal page
commit: dda1c06a6         # main at the start; nothing in the game changed
---

## Question

D-1103 points 791-795 (FT-054). The designer: "we want to us a cheap vision model to figure out where the ground line is, and how much we need to stretch the image to fit their intended heights. so we want ground line and the "head line" would be if they are standing. this should ideally be done together with the particles/effects call. pls propose both what image model and the system for doing this. you may use up to 2$ worth of openai calls for testing". Then: "do check if its better or worse than the line system, because the line system actually worked well. -- we generally want openai cheapest vision models, haiku was wroking well. psl compare quality and PRICE with haiku." ("try luna yea / nano probably too dumb".) The end goal (point 792): edit a unit's name, height, archetype and lore, and a button to regenerate its splash and sprite with its effects read; plus (points 793-795) the cost of a merc's splash with faces against its sheet, for splashes on every potential recruit and the sheet only on hire, and a regenerate system that deals the character (stored) and writes its poses from given inspirations.

A read is worth using if, on frames drawn to the template, it lands nearer the true skull than the template line does, without wild misses, at a cost per sheet in the cents' fraction; it is not if it is noisier than the line.

## Setup

- **Sets (`sets.json`):** 7 shipped v3 mercs (catkin man alchemy, dragonkin man draconic, elf woman bow, northerner man weapon and shield, orc woman two-handed graceful, wolfkin man animal companion, southerner woman holy; 220 cm on 501 px, feet at 501) and E-0391's 5 foe sheets (beasts, dragons, greenskins, skeletons, slimes; 2.2773 px a cm, feet at 757, line capped at 200 cm). In both, every frame of a set is on one scale, so the template's head line is at `ground − line_cm × px_per_cm` in every frame.
- **The call (`read.py`):** fx-read's montage (cells with a 0-10 grid, about 1.15 MP) and prompt, plus per cell `"stand"` (where the top of the head would be if the unit stood up) and `"pose"`. v1: the montage alone. v2 (`<model>-v2`): on the montage holding the idle frame, a second image, the idle frame's top at full size on a frame-px ruler (5 px ticks, a number every 25 px; `raw/montages/*-ruler.jpg`), and `"skull_top"`, the ruler number at the skull top.
- **Models:** Claude Haiku 5.5 through the CLI (`claude -p --model haiku`, as fx-read; it thinks 4-7k tokens a call), gpt-6-luna (reasoning low; v2 also medium, `luna-v2-med`), gpt-6.1-sol (low, v2 once). Prices at list: Haiku and Luna $0.10 / $0.50 a million tokens, Sol $2 / $10. v1 read twice per model (24 calls each), v2 Luna and Haiku twice, Sol once.
- **Truth (`labels.json`):** Claude's labels of the idle frame's skull top (hair lying on it counted; ears, horns, crests, plumes and spikes not; a helmet's dome counted), read off the full-size ruler crops (`out/label-rulers-*.jpg`, two images). A first pass from 2x crops (`raw/label-heads.jpg`) was off by up to 25 px and was replaced. About ±5 px (2 cm); the dragonkin's (horns sweeping back from the crown) is the least sure: all three models put it 12-15 cm higher.
- **Scoring:** `idle.py` and `ruler.py` (idle head line against the label), `policy.py` (the line system, the read, and the read checked against the line), `analyze.py` (per-frame stand against the template line, ground against the foot pixels, repeat jitter), `fxscore.py` (fx-read's own code checks on each answer, and point distance to Sol's read), `lineup.py` (the picture). Spend: OpenAI $0.44 (Luna $0.14, Sol $0.30), Haiku $0.34 (CLI estimate).

## Result

**The line system:** the drawn skull top against the template line, idle frames: mean 6.9 cm under it (drawn short), average miss 8.7 cm, worst 22.4 (dragonkin), within 5 cm on 5 of 12. Plain-haired people meet the line within 3 cm (elf, northerner, orc woman, southerner); the dragonkin's horns, the wolfkin's and the bear's ears, the drake's horns, the greenskin's topknot sit on it instead, 10-22 cm short. (The game today shows v3 mercs at the picture's own scale, and scales a foe sheet so its idle frame's whole box, horns and plumes included, is its height.)

**The idle head line, against the label (cm):**

| Read | Average miss | Worst | Within 5 cm | Per montage call | Time |
|---|---|---|---|---|---|
| Line system (template alone) | 8.7 | 22.4 | 5/12 | free | |
| Luna low, montage cell (v1) | 15.2 | 124 (drake read as rearing) | | $0.0011 | 10 s |
| Haiku, montage cell (v1) | 5.7 | | | $0.0043 | 35 s |
| Luna low, ruler | 12.3 | 58.8 | 13/24 | $0.0013 | 11 s |
| Luna medium, ruler | 9.1 | 58.8 | 15/24 | $0.0025 | 28 s |
| **Luna medium, ruler, checked against the line (> 30 cm off: keep the line)** | **4.4** | **19.1** | **17/24** | $0.0025 | 28 s |
| Haiku, ruler | 4.8 | 14.5 | 17/24 | $0.0058 | 47 s |
| Sol low, ruler | 2.8 | 12.3 | 10/12 | $0.025 | 27 s |

- **The self-check:** Luna medium's 3 wild misses (> 15 cm) in 24 all disagreed with its own per-cell `stand` on the idle cell by more than 12 cm (3 false alarms, which fall back to the line too). Luna low: 6 of 6 caught.
- **Per-frame lines are too noisy to scale frames:** the same frame read twice differs by 11.0 cm (Luna) and 5.9 cm (Haiku); on bent poses the per-cell standing line misses the template line by 17.4 cm (Luna) and 10.3 (Haiku). One scale per sheet from the idle frame.
- **Ground:** the read's ground against the lowest opaque row: Luna 2.0 cm, Haiku 4.8 cm. Code takes it from the pixels; the read matters only for the frames its pose word marks as off the ground.
- **The effects half (72 frames of the idle montages, v2):** fx-read code flags per frame Haiku 0.22, Luna low 0.38, Luna medium 0.14, Sol 0.25; items failed 3, 5, 1, 0; median point distance to Sol's read 4.9%, 6.0%, 4.5% of the figure's height. Luna medium reads the effects as well as Haiku.
- **Why Haiku costs more at the same list price:** through the CLI it thinks 3,900-7,400 tokens a call. With thinking off it would cost about Luna's; not tested.

**Merc art cost** (gpt-image-2.5-sunburst medium, measured in E-0213 and E-0401): splash with four faces $0.0175 direct ($0.0087 on Batch); the 14-box sheet with the template and the splash as inputs $0.035-0.039 direct ($0.0174 on Batch); the read about $0.005 (Luna medium, two calls). In play, art goes direct. The call log (`v5/saves/ai-calls.jsonl`, read only) holds 747 recruit calls against 541 week reports (re-asks included), so about one candidate a week in the designer's games; E-0421 measured one in about six weeks for the auto-player. A 100-week game: $1.50-3.55 with splashes for every candidate, sheets for 15-30 hires and ten regenerates.

**The proposal page:** Unit Art Pipeline, https://claude.ai/artifact/YUaNiAUBZoFiSqNp8iqJYj (the source `page/index.html`, published with its two pictures inlined): the read and the models, the lineup picture (`out/lineup.jpg`), the art cost and the recruit split, and the regenerate system (deal stored, Luna writes the spec and poses from dealt inspirations, splash, sheet, read; what each edit does), with three questions for the designer.

## Verdict

Keep the template's head line in the sheet prompt (it keeps every frame on one scale and works for plain heads), and add the vision read as a correction: gpt-6-luna at medium effort, the idle head on a ruler in the effects read's first call, kept only when it agrees with its own coarse cell read and the line; one scale per sheet, ground from the pixels. Luna is Haiku's price peer and matches it here at half the cost; Sol is the better reader at ten times the price. The regenerate system and its pose inspirations are proposals, untested.

## Next

- The designer's picks on the page (what regenerate keeps; what an archetype edit changes).
- If the regenerate path goes ahead: an end-to-end test of six mercs (deal, a Luna-written spec and poses, splash, sheet, read; about $0.40 direct), judged in a gallery against the Opus-written E-0213 poses.
- Haiku with thinking off, if the Claude path is ever wanted for imports.
