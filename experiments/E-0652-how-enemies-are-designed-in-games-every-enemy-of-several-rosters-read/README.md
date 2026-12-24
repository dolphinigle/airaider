---
id: E-0652
title: How games design their enemies, every enemy of several rosters read for looks, poses and corpses
date: 2026-12-24
status: done           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Across whole rosters, how many enemies are people, monsters, beasts or things, how many look hot, cool, scary or cute, and how do they stand, differ by rank and die?
verdict: "Of 1,694 enemies in seven games about half are person-shaped; those look cool or scary and only 3% hot; half of all poses threaten and only 12% attack."
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The v6 enemy table (D-1103 points 2255 to 2257) needs a mix, as the merc table had one from E-0048 and E-0611. We have the factions (points 287 to 292, 875 to 884), but nobody has ever counted how other games' enemies look. The result is a guide for the mix of kinds, looks, builds and splash poses, and ideas for elites, bosses, debuffed and defeated. It is a guide, not a target: our own rulings win.

## Setup

1. `enemies_list.py`, `list2.py`: every enemy of each game's own list, with its picture.
2. `fetch.py`: each picture on plain grey, at most 640 px.
3. `read.py`: Haiku (low effort), eight numbered pictures a call, one entry a picture; `again` is a second blind read of a random part.
4. `count.py`: the shares.
5. `mix.py`: the proposed mix for the designer -> `mix.json`.
6. `ideas.py spark|type|merge` (Opus, low effort): the borrowable idea in each described enemy, in our words (726), then 24 ideas a faction (10 normal, 8 elite, 6 boss) -> `ideas.json`. The designer: "from that research also get enemy ideas" (D-1103 point 2260).
7. `page/build.py`: the page for the designer.

## Result

1,731 listed, 1,729 pictures fetched and read, 1,694 left after dropping list pages and other non-enemies: Dragon Quest XI 455, Arknights 445 (its bosses and a random 300), Shin Megami Tensei V 306, Darkest Dungeon 1 and 2 179, Hades 125, Slay the Spire 1 and 2 112, Live A Hero 72.

- **Kinds:** monster 32%, monster person 19%, human 18%, beast person 12%, thing 11%, undead 6%, animal 3%.
- **First look, person-shaped (820):** cool 30%, scary 26%, eerie 13%, funny 13%, plain 6%, cute 6%, hot 3%, gross 3%. Nearly every hot one is in Shin Megami Tensei V.
- **First look, the rest (874):** scary 29%, funny 21%, eerie 18%, gross 11%, cool 8%, plain 6%, cute 6%.
- **Pose:** threatening 51%, standing 22%, other 14%, attacking 12%. Bosses: 54, 23, 14, 9.
- **Bosses** are huge more often (24% against 16% of normals) and rarely funny (9% against 21%).
- **Darkest Dungeon's corpses** (21 read): low heaps where the one thing you knew the enemy by (hood, helm, horn, shield, staff) still shows.
- **Trust:** a second blind Haiku read of 150: same kind 75%, sex 87%, first look 69% (in either of the two looks 91%), pose 84%, build 73%, skin 58%. The look shares are rough.

## Verdict

Games lean on cool and scary, and hardly ever on hot. Our hot enemy people are a rule of our own, not a copy. Threatening beats attacking in splash poses. The mix is a proposal until the designer approves it.

## Next

Page "Enemy design": https://claude.ai/artifact/64NoVc95d3dquAWusZUD1M (slug 28f65c3e-6e55-4144-8774-ca055cbba1bc). **The next job (D-1103 point 2268): pilot about 20 enemies through all four tables and show them on one artifact.** In a new experiment:

1. Read first: `docs/design/enemy-art.md` (the v6 bullets), `unit-art.md` sections 2 and 6, E-0613 `splash.py` (the splash writer's brief), E-0646 `concept.md`, `art.md`, `table.py text()` (the sheet prompt), `docs/design/prompts.md`.
2. Pick 20 places across many factions, all four classes and all three ranks, the four new archetypes included, people and monsters mixed as their factions are (`mix.py` `FEEL`, `WEAR`; `archetypes.py` `ARCH`). The AI writer plans the 20 side by side; code rolls nothing.
3. Write tables 1 to 4 (Opus: the concept at medium, the rest low). Guard against overspeccing: the word limits, plain places, no feet, fingers or camera. No quotas, nothing forced.
4. Draw on the Codex subscription: 20 splashes (whole square, no faces, Clean Cel B), then 20 sheets of seven pictures from them (Shaded Mini G, flat magenta). The seven-picture sheet needs its own layout picture with cyan lines; E-0646's has fourteen.
5. One artifact: each enemy's splash and sheet beside its lines of all four tables. Send the link first, records after. Claude never looks at the pictures (Haiku only).

`ideas.json` (840) is parked for the concepts step; `ideas.py fill` still knows only the old sixteen archetypes.
