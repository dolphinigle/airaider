# Writer brief: the enemy table for the 13 new types (E-0432)

You write the enemy art table rows and poses for some of the 13 enemy types added by D-1218 (`docs/decisions/D-1218-*.md`, D-1219, and D-1103 points 874-879 in `docs/decisions/D-1103-*.md`). The first 22 types were written in E-0403 (`experiments/E-0403-*/`): **you follow E-0403's process and rules exactly**, for your types only.

## Read first

1. `experiments/E-0403-*/brief.md` (the row fields and every rule), `notes.md`, `poses-brief.md`, and the D-1103 points they cite (272-300). Every rule there applies unless this brief says otherwise.
2. `experiments/E-0403-*/quotas.json` (the format of a type's entry: name, weak, resist, members, palette, cast, body) and two or three finished tables and poses there (`table/<slug>.json`, `poses/<slug>.json`) as models, including one people faction (e.g. soldiers, inquisitors) and one monster type (e.g. demons, skeletons).
3. D-1218 for your types' Weak / Resist (this folder's `d1218-pairs.json`), and the Foe Archetypes page source `docs/design/foe-archetypes.artifact.html` (const TYPES: each new type's look and archetype leanings).
4. For the faction types: `v5/src/engine/data/factions.ts` (each faction's race, home, story, leader, envoy, skills, traits, backgrounds, styles, banner colours and mark). For their race's look: `experiments/E-0354-*/brief.md` (the four human races' heritage, skin and look) and the merc table rows of that race (`experiments/E-0354-*/table/<race>-<gender>.json`), and `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md`.

## What is different for the new types

- **A faction type is that faction's own forces, every row of its one race** (point 875: "the one per race should just be units from each of their corresponding FACTIONs"). So its `members` are roles inside the faction (e.g. the Jarl's huscarls, shieldmaidens, rune-callers), not other peoples; every people row has `race` = the faction's race (for the human factions also `heritage` and `skin` from that race's E-0354 range). The faction's banner colours lead its palette; its style, skills and story colour the looks. These foes are used above all in faction conflict quests (the player fights one side of a war between two factions), and rarely as ordinary enemies (D-1219): they are soldiers and agents of a living realm, hostile in the fight, not monsters.
- **Kin races** (wolfkin, catfolk; and dragonkin as the merc table draws them): follow the merc table's fur and look rules for that race (men may be furry anthros by the race's share; women never furry).
- **Zombies, Devils, Celestials, Golems** are monster types (point 876; looks on the Foe Archetypes page). They may have people members where it fits (a corpse-caller, a devil's bound mortal, a fallen paladin among the host, a golem's rune-binder) as E-0403's monster types do.
- **Spirit is now an element:** a type weak to Spirit (Zombies, Devils, among yours) must not cast in Spirit's colour `#ffe7a0` (pale gold); a type's cast colour is never its Weakness's colour (`weakColor` in E-0403 quotas, plus Spirit `#ffe7a0`).
- **No dogs, hounds or wolves as companions** (point 288); an Animal Master's companion is something else.

## What to produce (in this folder only)

- `quotas-<group>.json`: an object keyed by slug (lower-case, hyphens: `northern-jarldom`, `orc-horde`, `zombies` …) with E-0403's entry shape for each of your types (name, weak, resist, members with main / minor / bossonly, five palette swatches, cast, body). Your choices: say so in the report.
- `table/<slug>.json`: 32 rows each (16 archetypes × normal, boss), E-0403's fields.
- `poses/<slug>.json`: E-0403's pose format, by `poses-brief.md`.
- Run `node check.mjs <your slugs>` and `node pose-check.mjs <your slugs>` in this folder until both pass. `check.mjs` also runs the cross-type rules over all 35 tables (E-0403's 22 and this folder's): no twist repeated, one archetype-and-rank persona family in at most 4 types. Two other writers work in this folder at the same time on other types; if a cross-type clash involves another writer's new type, change your own row, never theirs.
- Then a self-critique pass as E-0403's light critics did (`critic-brief.md`, `critic-poses-brief.md` there): compare your types' same-archetype rows side by side and against E-0403's, fix what would draw wrong or repeat.

## Rules

- Never touch files outside this folder except to read them. Never edit E-0403's files or another writer's files here. Do not commit.
- Never invent a rule or a number the records do not give without listing it as your choice in your report.
- Do not look at any image (no Read on PNG files); no images are drawn in this task.
- Report: your types, rows and poses written, the check results, your own choices (members, palettes, cast colours, anything else), and anything you were unsure of.
