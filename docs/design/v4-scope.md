# v4 scope

What the v4 prototype builds, what it leaves out, what it must still test, and the log of everything that changed once the build began.

## Goal (D-0198)

**Test whether the game is fun**, and work it into a vibe-coded game. If v4 succeeds, planning the real game starts. Claude implements; the designer plays and rules.

## Before v4 and during v4 (D-0198)

- **Decided before v4:** every decision accepted up to D-0198 and experiments E-0001 to E-0017 (the brainstorm phase, 2026-10-19 to 2026-10-24). docs/design/ as of the annotated tag **`v4-design-baseline`** is that state.
- **Fleshed out during v4:** rulings from D-0199 on. Each is logged under [Changed during v4](#changed-during-v4) below with its date; design pages cite it like any other decision. `git diff v4-design-baseline -- docs/design` shows the whole drift.
- **Working (Claude) lines** inside decisions are the engine's defaults. Play may tune them (decided-by claude); log those here too.

## What v4 builds

Text first: every surface playable as text, so Claude can playtest by playing (CLAUDE.md). Images are emoji (D-0123).

| system | the short version | spec |
|---|---|---|
| The week | pick the quest and every merc's action (quest, rest, Infirmary, Tavern), run the quest, then a free shop phase | [base.md](base.md) |
| The board | 3 quests a week plus one reserve; level, stars, expiry, squad size, family and drops all shown | [quests.md](quests.md) |
| A quest | a fixed line: Short `FIGHT – CHECK – FIGHT`, Medium and Long add hidden nodes, a room and a boss; squads of 3 Short only, 4 Medium or Long | [quests.md](quests.md) |
| Fights | by hand on a 4-rank Darkest Dungeon line; speed coins each round; abilities flip attribute + skill level; corpses hold ranks; no HP back between fights; Death's Door, injuries, retreat any merc turn | [quests.md](quests.md), [enemies.md](enemies.md) |
| Statuses | tokens (one event, plus tiers, cap 3), states (turns), stacks (instances, tick when the holder acts); stacks always land, tokens on a shown %; Defense per damage type, DoT, Debuff and Stun resistance | [statuses.md](statuses.md) |
| Foes | Darkest Dungeon math, size classes, stars and mods paid from a threat budget, fixed family rosters, engine-built packs, bosses as a frame plus one rule | [enemies.md](enemies.md) |
| Checks | one named skill per check node, the best merc auto-picked, heads against a threshold | [quests.md](quests.md) |
| Mercs | six stats, 2 battle + 2 check skills to start, abilities from battle-skill levels 1, 2, 4, 7, 10, four equipped, traits, stress 0–100, twelve injuries | [mercs.md](mercs.md) |
| Recruiting | tickets (gacha pulls with star floors), hire for gold; starters: 3 mercs, one a guaranteed 4★; a free generic ticket after the first quest | [base.md](base.md), [mercs.md](mercs.md) |
| Gear | one bound kit per merc; its level caps coins; engine-rolled mods from material traits; Forge and Mine | [equipment.md](equipment.md) |
| Economy and goal | gold from quest value budgets; every building a gold sink; Company Prestige tiers with deeds as the long-term goal | [base.md](base.md), [quests.md](quests.md) |
| AI text | `gpt-6-luna`, one call per artifact; the engine owns numbers and menus, the AI writes cards, run lines and recruit flavor; no lines mid-fight | [ai.md](ai.md), [quests.md](quests.md) |

## Data the build ports

| data | source |
|---|---|
| Merc abilities (31 skills' bases) | E-0007 `baseline.mjs`, translated by E-0017 `migration.md` |
| Recruits, attributes, starters, honest dice | E-0011 `recruit.mjs`, E-0009 `attributes.mjs`, E-0016 `dice.mjs` |
| Level and skill XP | E-0008 `career.mjs`, E-0010 `skills.mjs` |
| Foe roster, mods, kits, fight math | E-0012 `sim/` (`enemies.mjs`, `params.mjs`), translated by E-0017 `migration.md` |
| Quest board, rewards, economy | E-0013 `exp/` |
| Gear prices | E-0014 `exp/` |

## Out of v4

- Relics and captives (if they return, as tickets; D-0165). The tutorial (D-0161).
- The second, auto-fought weekly quest; fights run on tactics (D-0052, D-0053).
- AI lines mid-fight (D-0023); images beyond emoji and fight sprites (D-0123, D-0043).
- Skills that use corpses (D-0174); acquired traits and squad chemistry (D-0145).
- A base grid (a list in v4, D-0129); character creation (a guaranteed 4★ stands in, D-0167); a crafting bench (D-0154).
- Token candidates Frail and Disarmed / Silenced (statuses.md).

## Owed during the build

1. **Recruit skills, AI-picked vs engine-picked** (designer, 2026-10-24): build both behind a switch and compare recruits side by side (coherence, variety, readability). Today the AI picks from dealt offers (D-0104, D-0114).
2. **A balance pass from play**, starting from these known items:
   - attrition with no HP between fights: fight count, healing, boss size (findings);
   - the status numbers: token sizes, DoT potency at 25% of the hit, Lv 1 DoT rounding up 25%;
   - hiring before level ups is cheaper, since the hire price follows the median level (E-0016);
   - a per-family difficulty factor (findings); boss rules other than the killable source (D-0117);
   - Taunt, guard and control worth (findings); gear re-runs with kit caps (E-0013 C2, E-0012 calibration).
3. **The findings' Open list is v4's question list:** is a hand-played fight fun, do statuses decide fights, does reserve-and-expiry bite, does the endgame stat spread feel right.

## Open: settled during v4

Claude's working call holds until play or a ruling changes it.
- **Crits:** what sets crit chance (working: 5% base, Keen, gear); whether checks crit.
- **Check skills:** all three at recruitment (working); uses outside check nodes (Perception reveals `???`, Lore shows weaknesses, Persuasion prices, Cooking at a kitchen).
- **From E-0007:** the Yanking mod; whether Stunning adds a cooldown; heal fill-ins; Animal Companion's pet attack as a default attack; dealing clashing skill pairs.
- **Statuses:** state durations per skill; no cap on stack instances; token names are working (Festering, Deathward, the vulnerabilities).
- **Numbers:** starting stat spread per race, skill XP thresholds, Precision vs LUK.
- **Ideas offered, not ruled:** combo bases needing two skills (Claude); Highwayman blade and pistol; skill stress healing kept rare and weak (D-0062); E-0005's inspirations (camping, bonds, foe morale).

## Changed during v4

Each ruling or tuned working call after `v4-design-baseline`: date, record, one line.

- (none yet)
