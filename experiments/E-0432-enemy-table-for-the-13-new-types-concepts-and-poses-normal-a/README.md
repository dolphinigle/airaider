---
id: E-0432
title: Enemy table for the 13 new types: concepts and poses, normal and boss
date: 2026-12-02
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the 13 new enemy types of D-1218 get their table rows and poses (16 archetypes x normal and boss) by E-0403's process, passing its checks across all 35 drawn types?
verdict: Yes. 416 rows and 416 poses for the 13 new types (32 each), both checks passing over all 35 types; members, palettes and cast colours are Claude's draft for the designer.
decisions: [D-1218, D-1219]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 879): "while waiting pls find artifact that poses / generate the image concepts for the enemies x archetypes and fill in the new ones". The enemy concepts and poses live in E-0403's table (704 rows, 22 types); the Enemy Concepts page (https://claude.ai/artifact/BoHo26HZus33A5KR8j7aUK) showed only its first three sample types. The new types need the same rows before any art (E-0431 demos the art). Works if all 13 tables and pose files pass the checks over the 35 types and a side-by-side read finds no repeated ideas.

## Setup

- `writer-brief.md`: E-0403's brief, notes and pose brief apply; faction types are all their faction's race (point 875); Spirit's weak colour `#ffe7a0` (v5 `stage/fx.ts` EL.Spirit, Claude's pick).
- `check.mjs`, `pose-check.mjs`: E-0403's checkers over the union of E-0403's 22 tables and this folder's; quotas merged from E-0403 `quotas.json` and `quotas-g*.json`, every type's Weak/Resist from `d1218-pairs.json`.
- Three Opus writers: g1 Northern Jarldom, Western Kingdom, Eastern Empire, Southern Isles, Wolfkin Tribes; g2 Catfolk Bazaar, Elven Woods, Dragon Throne, Orc Horde; g3 Zombies, Devils, Celestials, Golems; each self-critiques as E-0403's light critics.
- The moved types' casts (Ghosts, Skeletons, Ensorcelled thralls now weak to Spirit; Constructs to Storm; Spirits to Fire) checked by hand: none casts in its new Weakness's colour.

## Result

- **Written:** `table/` and `poses/` for the 13 types, 32 rows each (416), `quotas-g1/g2/g3.json`. `node check.mjs` ok on all 13 and across all 35 types (no twist repeated, no archetype-rank persona family in more than 4 types); `node pose-check.mjs` ok on all 13.
- **g1** (all people of the faction's race): Northern Jarldom (huscarls, shieldmaidens, sea-raiders, rune-callers, beast-wardens), Western Kingdom (knights of the court, men-at-arms, court mages, courtiers, royal huntsmen), Eastern Empire (palace guard, court sorcerers, alchemists and physicians, shadow agents, fist adepts), Southern Isles (ship crews, the Prince's guard, tide callers, reef hunters, firepot makers), Wolfkin Tribes (pack warriors, hunters, bone witches, hawk-masters, outcast raiders). Wolfkin men all furry, women eared and tailed.
- **g2:** Catfolk Bazaar (bazaar knives, poisoners and charm-sellers, fences and spies), Elven Woods (wardens, druids and sages, emissaries), Dragon Throne (vault wardens, fire priests, forge-masters, appraisers), Orc Horde (warband raiders, cage-takers, blood-shamans and war-drummers; black iron and red, mining and captive-trade gear, no goblins or ogres, apart from Greenskins).
- **g3:** Zombies (shambling dead, plague bloats, ghouls, corpse-callers), Devils (archdevils, pit devils, imps, the bound: lean goat-legged tricksters with contracts and seals, apart from Demons' brutes), Celestials (angels, heavenly beasts, thrones, the anointed), Golems (clay, flesh, iron, rune-binders, homunculi).
- **Cast colours** (Claude's), none its type's Weakness colour: Jarldom #d8f0ff, Kingdom #4a7cff, Empire #4ad884, Isles #ff6a70, Wolfkin #b8ccff, Catfolk #5a8cff, Elves #b8ffd8, Dragon Throne #ff6a2a, Orc Horde #ff3a30, Zombies #96d65a, Devils #ff2f6a, Celestials #f4f6ff, Golems #ffc23a.
- **Writers' open notes:** lean men about 14% over all 35 tables (mercs 5%; not a quota); Zombies have one cute monster (under the ~10% aim, to stay clear of childlike); Wolfkin "hunters" a main member with 3 rows; Golems' gold near Storm's yellow (legal); every faction's Animal Master shares one attack shape; a few large companions (rhino, pangolin) may crowd a narrow box.
- **Page:** `build-concepts.py` rebuilt the Enemy Concepts page from the table (all 35 types, 1,120 rows, each with its nine poses): https://claude.ai/artifact/BoHo26HZus33A5KR8j7aUK v6, source docs/design/enemy-concepts.artifact.html with enemy-concepts-data.json. Rendered at 400 and 1200 px, no errors, no sideways scroll.

## Verdict

The new types have their full concepts and poses by E-0403's process; the art run (208 normal sheets) can start from them once the setup is chosen (E-0431). Members, palettes and cast colours wait on the designer's read of the page.

## Next

Optional. The follow-up it suggests.
