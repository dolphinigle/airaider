---
id: E-0429
title: Merc look and poses from engine suggestions the AI picks from or replaces, end to end on six mercs
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: When the engine deals body and work and suggests several look families, clothes, colours, gear and per-slot pose archetypes, does one gpt-6-luna call pick or write a look and poses that fit each merc's traits and lore, pass the spec checks, and draw into usable splash and sheet art, within $1 of OpenAI?
verdict: Mostly yes, with the art left for the designer to judge. One Luna call a merc ($0.0015-0.003) turned the deal into a full spec every time; poses built on the dealt archetypes 50 of 60 times (spread over ideas 1, 2 and 3, never stuck on the first) and own-written where the ideas missed the merc's likes (leisure 5 of 6); but it wrote its own look family and outfit 6 of 6 and its own gear 4 of 6, drawing them from the lore. Spec checks passed 98 of 98 slots after one code fix. $0.41 of $1 spent. The scale read found the sheets drawing heads 13-39 cm over the template line, which breaks D-1208's 30 cm check.
decisions: [D-1209]
commit: 2c02a6a3c
---

## Question

D-1209 (D-1103 point 848). The designer: the engine deals work type and body only; for colours, clothes, gear and look family it suggests several and the AI picks or makes its own from the merc's details; for each pose slot the engine deals several pose archetypes by the merc's archetype and the AI uses them or writes its own matching its lore. Budget: $1 of OpenAI. It fails if the AI ignores the merc's details (a look that could belong to anyone), only ever copies the first suggestion, or writes poses that break E-0206's pose rules.

## Setup

All scripts are in this folder; OpenAI calls are direct, logged in `cost.json` with a hard stop at $0.95 (`cost.py`, and the same guard in `art.mjs`).

- **The six mercs (`mercs.py` -> `mercs.json`):** read only from the designer's v5 games, `v5/saves/ai-calls.jsonl` (the recruit call's prompt holds the engine's card facts: race, gender, background, traits, skills, fighting; its gpt-6-luna reply the name, background, archetypes, persona and bio; the abilities call the fight style and weapon). No v5 save file holds mercs (saves live in the browser), so the call log is the source. Log lines 2194, 2522, 2261, 2213, 2337, 2266:
  - Veylan, wolfkin man (furry), botanical scholar, Kind Lustful Zealous, sweetheart + lecher, Smithing, Melee Natural weapons "scarred wolf claws".
  - Hedran, dragonkin man, court poisoner, Lazy Cruel, airhead + sadist, Mining, Magic Frost "icebound rune staff".
  - Firoz, Southerner man, whaler, Weak Scarred Lazy Lustful Proud, braggart + narcissist, Artistry, Spirit Unorthodox "old brass astrolabe".
  - Gordana, Northerner woman, sheep farmer, Fat Clumsy Scarred Chaste Calm, gentle giant + zen master, Mining, Spirit Fae "winter birch charm".
  - Nozomi, Easterner woman, militia officer, Sharp-eyed Cynical Wrathful, cynic + vengeful, Intimidation, Ranged Firearm "worn hand cannon".
  - Arda, orc woman, armorsmith, Sharp-eyed Gregarious Kind, tease + team mom, Mining, **no combat skill** (fights with Mining).
- **The pools:** E-0354's art table (`table/<race>-<gender>.json`, 810 rows: E-0208's 540 with the four human races replacing the human rows, and the `bulge` field), not E-0208's own, since v5 has the four human races. Its 810 written specs (`specs/`) are the latest merc specs.
- **Pose archetypes (`pose-archetypes.json`, new game content):** `dump-poses.py` tagged every written pose line of the 810 specs with its row's temperament (the v5 temperament of its archetype family, `common.py`) and kit, sampled up to 12 per temperament per slot (`raw/dump/`); two Opus writers (`pose-archetype-brief.md`, after reading E-0206 `pose-writer-rules.md` and E-0213 `research/pose-chart.md`) clustered them. 15 each for splash, idle, wind-up, attack, victory, serious, leisure, rest; 13 hurt; 12-14 per face; work 3-6 per trade (98 over 18 trades). Each has a short name ("hip cocked, hand on the hip"), a 14-26 word line, 2-6 of the 20 v5 temperaments (or any), and kits (melee, heavy, shield, dual, unarmed, bow, gun, thrown, caster, companion, tool). Rest and work ideas carry their A/B frames, so the "rest A/B" and "work A/B" slots are one archetype each.
- **The deal (`deal.py` -> `deals/<id>.json`, seeded `e0429:<id>`):** DEALT: body (the race-gender table's body mix, leaned by body traits: Fat toward thick/musclegut/bear, Weak or Skinny toward lean/slender, and so on), bulge (D-0838 shares), fur (kin men by the table's share), height (that race and body's range, Tall/Short shift it), work trade (the top work skill). SUGGESTED, weighted toward the merc and then away from each other (a pick takes most weight off its like): 4 look families (archetype family + twist, toward the merc's temperaments), 4 outfits (toward the dealt body; a large-bulge man gets none with a front flap, apron, kilt or robe), **9 single named colours with hex** spread over the table's colours by Lab distance (the designer's refinement, sent mid-run: a dealt list the AI chooses three from and may add its own), 4 gear lines (the fight style's rows of the same gender, the merc's race first; the non-fighter: her trade's tool rows), and 3 pose archetypes per slot (those of the merc's temperaments first, spread apart, then neutral ones; filtered by kit; beast-form ideas only for the Beast form style).
- **The write (`write.py`):** one gpt-6-luna call per merc, reasoning effort medium, JSON mode. The prompt (`raw/prompt-<id>.txt`, about 2,500 words, 4,100-4,300 tokens) gives the game facts, the dealt fields, the numbered suggestions and pose ideas, 14 short pose rules from `pose-writer-rules.md` and the answer shape. Answer: each suggested field a bare number or its own text; colours three entries, each a number or "name #hex"; each pose `{from: idea number | "own", line}` (rest and work add a and b), each face the same. `build()` turns it into the stored look (each field with its source) and an E-0206 spec; the bulge phrase (D-0837) is put in after the lower garment by code; personality = the traits + the look's twist.
- **Context-free reads before spending:** three zero-context Opus readers on full rendered prompts (Firoz and Gordana; Arda and Veylan; Veylan and the regenerate). Round 1 found 18 points; the fixes: bare numbers vs quoted text, "from" builds on and adapts an idea, gear built around the game weapon, the windup chosen after the attack as a pair, the splash is not a narrow box, hurt says what tears for the chosen outfit, a and b are frames, the people opener with its article, "name" is the art label, the pose deal by temperament first (Gordana had been dealt sulky and smug faces). Round 2: a non-fighter's tool is her weapon too, claws are shown not placed, a large-bulge man was offered a knee-apron (filtered in the deal), "musclegut" glossed, articles. Round 3: what goes in "carried", the lore that names a bow for a firearm merc ("the game weapon is the one drawn"), placeholders with quotes inside quotes (the shape is now plain text, not JSON).
- **Spec check (`check.py`):** E-0354's `spec-check.mjs` (E-0213's with the human races, the bulge and body hair), copied with only the folder changed. A failing pose slot would fall back to the default (the wind-up and faces to the template's own lines, other slots to the first dealt archetype's line); field errors are recorded, not fixed.
- **Art (`art.mjs`):** E-0213 `run.mjs`'s direct path, as E-0354 ran it: E-0206 `prompt-final.mjs` `splashFacesPrompt` (1024x1024 generation) then `spritePrompt(spec, {template, standin})` (1280x1024 edit with E-0213's stand-in height template `templates/t-<cm>-clear.png`, the transparent one since E-0402, and the splash). gpt-image-2.5-sunburst, quality medium, `background: transparent`, PNG, no re-rolls. Sent prompts in `raw/art/`.
- **Cut and read (`cut_read.py`):** the merc cutter `v5/scripts/cut-unit-v3.py` `cut()` imported read only, output to `raw/cut/`. The D-1208 read: E-0422 `read.py` (tools/fx-read.py's montage and prompt with "stand" and "pose", plus the idle head on a full-size ruler, "skull_top") on gpt-6-luna at medium; kept only when within 12 cm of its own coarse idle "stand" and within 30 cm of the template line; one scale a sheet, the ground from the pixels.
- **Regenerate demo (`regen.py`):** Nozomi, archetypes edited from cynic + vengeful to genki + foodie (persona "Sunny foodie") and one lore line added ("She quit the militia the day they cut the noodle ration, and still cooks a pot for anyone who wins a fight beside her."). Kept: who she is and the dealt body, height and work; re-dealt (seed `e0429:nozomi-regen`): the suggestions and pose ideas. One new Luna call, splash, sheet and read (tag `nozomi-regen`).
- **Gallery data (`page_data.py`, `tally.py`):** `page-data.json` and display copies in `out/` (per tag: `-splash.webp` long side 768, `-faces.webp`, `-strip.webp` the 14 cut frames in sheet order on one ground line at the read scale, `-sheet.webp` the sheet as drawn, long side 768; all transparent). `tally.json` holds the counts. Claude looked at no image; the designer judges the art.

## Result

**Spend: $0.4056 of $1** (`cost.json`, 28 calls): the seven Luna writes $0.0150 ($0.0016-0.0030 each, 24-40 s, 2,400-5,100 output tokens), 14 images $0.3733 (splash with faces $0.0175-0.0179, sheet $0.0355-0.0358, 24-32 s each), seven reads $0.0173 ($0.0019-0.0031, 24-49 s). About $0.058 and two minutes a merc.

**Picked or own, six mercs (the regenerate apart):**

| Field | Picked a suggestion | Wrote its own |
|---|---|---|
| Look family | 0 | 6 |
| Clothes | 0 | 6 |
| Gear | 2 (Hedran 3, Arda 4) | 4 |
| Colours (18 chosen) | 14 | 4 |
| Poses (10 slots x 6) | 50 | 10 |
| Faces (4 x 6) | 24 | 0 |

Per slot, own: splash 1 (Hedran), idle 1 (Gordana), serious 1 (Gordana), leisure 5 of 6, work 2 (Nozomi, Arda); wind-up, attack, hurt, victory, rest and the four faces always built on an idea. The idea numbers picked over looks, clothes, gear and poses: 1 x23, 2 x27, 3 x25, 4 x1, so it did not just take the first. The regenerate run: the same shape (own look, clothes and gear, 3 dealt colours, 13 of 14 slots on ideas, leisure own).

- **The own-writes come from the merc's details**, not from nowhere: the look family is mostly its persona or archetype words plus its bio (Veylan "gentle greenhand: kind-hearted former botanist who tends camp plants and weather"; Firoz "showboat: scarred ex-whaler charts spirit tides by brass stars, saving his strength for a dazzling song-and-sorcery act"; Arda "forge-matron: a gregarious former armorsmith who left the forge to mine stone, tease the crew, and make sure nobody goes hungry"). Gear is written around the game weapon whenever the suggestions don't hold it (Firoz's astrolabe and Gordana's birch charm were in none of the four; Nozomi's "worn hand cannon" kept its game wording over suggestion 1's "short brass hand cannon"). The outfits are rewritten to the chosen colours and lore (Gordana's moss-green coat with her own "moss wool" colour, Nozomi's crimson officer's coat). The suggested outfits are whole lines written for another character (a Victorian gown, a hussar zupan, a catsuit), and Luna never took one.
- **Poses on dealt archetypes are adapted, not copied:** Gordana's leisure [knitting, legs folded to one side] became "seated with both feet folded to one side, she knits a short scarf with both hands, the winter birch charm leaning upright against her shoulder, content"; Firoz's work [playing a fiddle for the room] keeps the astrolabe slung on his back; Veylan's idle [weapon upright at the side] turned into his claws "hang upright at his side" (an awkward carry-over of the weapon wording to claws). **Own:** Hedran's leisure "one iced cordial raised to his nose" (court poisoner); Nozomi-regen's leisure "one steaming noodle bowl" (from the player's added lore line); Arda's "one covered bowl, saving supper for someone" (team mom).
- **Sameness:** the splash idea "striding across, face to the viewer" was dealt to and taken by four of seven runs (Veylan, Nozomi, Arda, Nozomi-regen); the dealt list repeats a strong neutral idea across temperaments.
- **The regenerate edit shows:** the new look and leisure follow the edit (noodle cook, noodle bowl, a coin-flick victory, white-circle shocked eyes), but the old bio ("bow-for-hire, still keeping score of every slight") is still in the facts, so the new look keeps "a private ledger of every slight" and a "sardonic grin". An archetype edit does not reach the bio.

**Spec checks:** 98 of 98 pose and face slots passed; no slot fell back. Two field errors (Gordana and the regenerate: the body line has no skin colour, which the human-race rule wants; recorded, not fixed). Warnings: "the foe" in two serious lines, one 43-word hurt line. Arda's first build failed 10 slots, all because Luna listed two carried nouns ("pickaxe", "pay ledger") where the prompt asks for one and the poses named only the pickaxe; `build()` now keeps the first noun (a code fix, no re-roll), and her spec passes.

**Art:** 14 images, all with real transparency (30-61% transparent pixels, no key colour); every sheet cut into 14 frames and four faces, no box-count failures. The art itself is for the designer to judge.

**The scale read (D-1208):**

| Merc | cm | Read vs template line | Kept | Why |
|---|---|---|---|---|
| Veylan | 189 | 34.9 cm under | no | over 30 cm off (read 150 px; idle top at 41 px: a wild miss, caught) |
| Hedran | 194 | 1.8 cm over | no | its own coarse read disagrees by more than 12 cm |
| Firoz | 177 | 14.5 cm over | yes | scale 0.92 |
| Gordana | 171 | 22.7 cm over | yes | scale 0.88 |
| Nozomi | 163 | 26.3 cm over | yes | scale 0.86 |
| Arda | 176 | 22.0 cm over | yes | scale 0.89 |
| Nozomi-regen | 163 | 32.8 cm over | no | over 30 cm off, though it matched its coarse read and the idle's top pixels |

Code checks behind it: in all seven sheets the model **redrew the template's yellow head line 7 to 19 cm higher** than the template has it, and the idle's top pixels sit 13 to 39 cm over the template line (E-0422's v3 sheets, drawn on the magenta template, had heads 6.9 cm under it on average). So the figures come out 10-20% taller than their height, the read corrects that when kept (scales 0.86-0.92), and the 30 cm check now rejects a read that is probably right (the regenerate would be drawn about 33 cm too tall).

## Verdict

The D-1209 split works as one cheap call: Luna read the game facts and the deal, built nearly every pose on a dealt archetype while adapting it (and wrote its own where the ideas missed what the merc likes), chose colours from the dealt list, and every spec passed the checks; no slot needed the fallback. It did not copy the first suggestion. But for the look family, the outfit and (when the weapon is missing from the list) the gear it wrote its own every time, from the merc's lore: the suggestions there act as inspiration, not as choices. That fits the designer's "ai can pick or make their own", and it means the table's whole outfit lines are the wrong shape for a pick. The sheets on the transparent template drew heads well over the template's head line, so D-1208's 30 cm check needs re-tuning before it ships.

## Next

- The designer judges the seven sets on the Unit Art Pipeline page (`page-data.json`, `out/`): do the looks fit the mercs, and do the Luna-written poses hold against the Opus-written E-0213 ones?
- Outfit and look suggestions as short parts (a clothing family and subtype, a look family and one line) rather than whole outfit lines, if the designer wants picks more than own-writes.
- The head-line drift on the transparent template (the model redraws the yellow line higher): measure it over more sheets; then either fix the template or widen the 30 cm check (the read agreed with its coarse read and the top pixels in 5 of 7 sheets).
- An archetype edit should reach the bio (or the write should be told the bio predates the edit).
- Thin the neutral splash idea "striding across" in the deal (it went to four of seven).
