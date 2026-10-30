# v4 scope

> 🗄 **ARCHIVED (v4, frozen 2026-10-30, D-0290).** The v4 prototype's spec, not v5 design. Reuse an idea through a v5 decision with `sources:`.

What the v4 prototype builds, what it leaves out, what it must still test, and the log of everything that changed once the build began.

## Goal (D-0198 → D-0202)

**Test whether the game is fun**, and work it into a vibe-coded game. If v4 succeeds, planning the real game starts. Claude implements; the designer plays and rules.

## Before v4 and during v4 (D-0198 → D-0202)

- **Decided before v4:** every record accepted when the annotated tag **`v4-design-baseline`** was set (D-0001 to D-0204, E-0001 to E-0017; the brainstorm phase, 2026-10-19 to 2026-10-24). docs/design/ at that tag is that state.
- **Fleshed out during v4:** rulings after the tag. Each is logged under [Changed during v4](#changed-during-v4) below with its date; design pages cite it like any other decision. `git diff v4-design-baseline -- docs/design` shows the whole drift.
- **Working (Claude) lines** inside decisions are the engine's defaults. Play may tune them (decided-by claude); log those here too.

## What v4 builds

**One engine, two UIs** (D-0201): a GUI the designer plays and a fast text UI Claude playtests with, both on the same engine; no rule, number or AI call lives in a UI. The GUI shows **placeholder fight sprites** in Darkest Dungeon's style, a small fixed set generated once and reused, each in three poses: base, attacking, damaged (D-0199 → D-0210); elsewhere, and in the text UI, images are emoji (D-0123).

| system | the short version | spec |
|---|---|---|
| The week | pick the quest and every merc's action (quest, rest, Infirmary, Tavern), run the quest, then a free shop phase | [base.md](base.md) |
| The board | 3 quests a week plus one reserve; level, stars, expiry, squad size, family and drops all shown | [quests.md](quests.md) |
| A quest | a fixed line: Short `FIGHT – CHECK – FIGHT`, Medium and Long add hidden nodes, a room and a boss; squads of 3 Short only, 4 Medium or Long | [quests.md](quests.md) |
| Fights | by hand on a 4-rank Darkest Dungeon line; speed coins each round; abilities flip attribute + skill level; corpses hold ranks; no HP back between fights; Death's Door, injuries, retreat any merc turn | [quests.md](quests.md), [enemies.md](enemies.md) |
| Statuses | tokens (one event, plus tiers, cap 3), states (turns), stacks (instances, tick when the holder acts); stacks always land (D-0286 proposed: ailments on a shown % against Ailment resistance), tokens and forced moves on a shown %; Defense per damage type, DoT, Debuff, Stun and Move resistance | [statuses.md](statuses.md) |
| Foes | Darkest Dungeon math, size classes, stars and tiered mods paid from a threat budget, fixed family rosters, engine-built packs, bosses as a frame plus one rule | [enemies.md](enemies.md) |
| Checks | one named skill per check node, the best merc auto-picked, heads against a threshold | [quests.md](quests.md) |
| Mercs | six stats, 31 battle and 11 check skills, 2 battle + 2 check to start, abilities from battle-skill levels 1, 2, 4, 7, 10, four equipped, traits, stress 0–100, twelve injuries | [mercs.md](mercs.md) |
| Recruiting | tickets (gacha pulls with star floors), hire free (D-0270); starters: 3 mercs, one a guaranteed 4★; a free generic ticket after the first quest | [base.md](base.md), [mercs.md](mercs.md) |
| Gear | one bound kit per merc; its level caps coins; engine-rolled mods from material traits; Forge and Mine | [equipment.md](equipment.md) |
| Economy and goal | gold from quest value budgets; every building a gold sink; Company Prestige tiers with deeds as the long-term goal | [base.md](base.md), [quests.md](quests.md) |
| AI text | `gpt-6-luna`, one call per artifact; the engine owns numbers and menus, the AI writes cards, run lines and recruit flavor; no lines mid-fight | [ai.md](ai.md), [quests.md](quests.md) |

## Data the build ports

| data | source |
|---|---|
| Merc abilities (31 battle skills' bases, D-0200) | E-0007 `baseline.mjs`, translated by E-0017 `migration.md` |
| Recruits, attributes, starters, honest dice | E-0011 `recruit.mjs`, E-0009 `attributes.mjs`, E-0016 `dice.mjs` |
| Level and skill XP | E-0008 `career.mjs`, E-0010 `skills.mjs` |
| Foe roster, mods, kits, fight math | E-0012 `sim/` (`enemies.mjs`, `params.mjs`), translated by E-0017 `migration.md` |
| Quest board, rewards, economy | E-0013 `exp/` |
| Gear prices | E-0014 `exp/` |

## Out of v4

- Relics and captives (if they return, as tickets; D-0165 → D-0173). The tutorial (D-0161 → D-0173).
- The second, auto-fought weekly quest; fights run on tactics (D-0052, D-0053). Later: from a Prestige tier, a second notice board of auto jobs, where tactic books start dropping (designer, 2026-10-27; grand-plan item 14).
- AI lines mid-fight (D-0023); per-merc portraits (placeholder sprites only, D-0199 → D-0210).
- Skills that use corpses (D-0174); acquired traits and squad chemistry (D-0145).
- A base grid (a list in v4, D-0129); character creation (a guaranteed 4★ stands in, D-0167); a crafting bench (D-0154).
- Token candidates Frail and Disarmed / Silenced (statuses.md).
- A "being chosen" state for a merc's cards while their abilities call is out: the engine's default picks show until the AI's land (designer, 2026-10-27).

## Owed during the build

1. **Recruit skills, AI-picked vs engine-picked** (designer, 2026-10-24): build both behind a switch and compare recruits side by side (coherence, variety, readability). Today the AI picks from dealt offers (D-0104, D-0114).
2. **A balance pass from play**, starting from these known items:
   - (designer, 2026-10-27: "balancing is kinda a mess", record only, not fixing yet) **Short quests three battles long** (today 2–3, D-0249). **The balance sims use random squads and random inputs; players don't**: "i dont use random teams, i try to pick STR heroes that have str skills". The bench needs squads built the way a player builds them (stat-matched mercs and skills, sensible picks), not random draws;
   - (designer, 2026-10-27, balance goals, record only) **a more rewarding grind**: "make quests give out more reward and have \"branches\" (eg elite fight vs normal fight as mid/end boss) so choices better, same with skill checks, but make them harder. that way make the grind more \"rewarding\" / dopamine higher". So: bigger quest rewards; forks on the road, such as an elite or a normal fight as the mid or end boss, the harder branch paying more; skill checks with the same kind of choice; harder fights and checks to match;
   - (designer, 2026-10-27, record only) **dangerous checks** on harder quests (a fail can fail the quest or send a merc to Death's Door) and **checks without a roll** (pass or fail on the raw skill); grand-plan item 10;
   - attrition with no HP between fights: fight count, healing, boss size (findings);
   - the status numbers: token sizes, DoT potency at 25% of the hit, Lv 1 DoT rounding up 25%;
   - the ×1.6 sink scale (D-0264) was set while hiring still cost gold; with hiring free (D-0270) the Merchant must carry the sink: check its share in real play;
   - a per-family difficulty factor (findings); boss rules other than the killable source (D-0117);
   - Taunt, guard and control worth (findings); gear re-runs with kit caps (E-0013 C2, E-0012 calibration);
   - threat prices for the D-0206 mods and their `+` tiers (E-0012's sim);
   - (designer, 2026-10-26, not now) **some foes need move resistance**, e.g. the big two-space ones, which may also land a spike past the cap paired with a low Stun resistance (D-0269), and **foes should hit harder in general at higher levels**; the planned bump starts at Lv 4 (D-0267 slowed levelling for it).
3. **A text pass on every AI call** (designer, 2026-10-25: "refine texts / prompts for quests etc, they look samey now"): quest cards, run lines (start, fights, checks, healing point, end), recruits, foe names, materials, kits. Read many real outputs side by side per call type, find what repeats (openers, sentence shapes, word choices), trace each to its prompt line or dealt input, and widen variety through the dealt inputs (atoms, places, goals), not ban lists. Every changed prompt goes through the context-free verifier, then real outputs are read; the designer judges tone. Merc names leave the AI here too (D-0251). **Check nodes too** (designer, 2026-10-26: "make the skillcheck reward/text more varied"): more kinds of pass rewards and fail outcomes than today's gold / buff / debuff / reveal and hurt / stress / harder, and check lines that don't repeat.
4. **The findings' Open list is v4's question list:** is a hand-played fight fun, do statuses decide fights, does reserve-and-expiry bite, does the endgame stat spread feel right.
5. **Selling tickets and materials** (designer, 2026-10-27, D-0285): any ticket or material sells for gold at the Merchant; working price a ticket's value (half the Merchant's price), a material its ticket's value.
6. **Gear mods that raise land chances** (designer, 2026-10-28, D-0286 proposed): kit mods (and the like) that raise the chance a move (push, pull, knock-back), a debuff or an ailment lands, beside INT's +2 points.

## Open: settled during v4

Claude's working call holds until play or a ruling changes it.
- **Crits:** what sets crit chance (working: 5% base, Keen, gear); whether checks crit.
- **Check skills:** uses outside check nodes (Perception reveals `???`, Lore shows weaknesses, Persuasion prices, Cooking at a kitchen).
- **From E-0007:** the Yanking mod; whether Stunning adds a cooldown; heal fill-ins; Animal Companion's pet attack as a default attack; dealing clashing skill pairs.
- **Statuses:** state durations per skill; no cap on stack instances; token, state and foe mod names are working (Festering, Grievous, Deathward, the vulnerabilities, Empowered, Lingering, Echo, Leech, Steeled, Frostguard, Vengeful); the token value check (E-0017 `migration.md` F3, F35).
- **Numbers:** starting stat spread per race, skill XP thresholds, Precision vs LUK.
- **Ideas offered, not ruled:** combo bases needing two skills (Claude); Highwayman blade and pistol; skill stress healing kept rare and weak (D-0062); E-0005's inspirations (camping, bonds, foe morale).

## Terms

- **Card:** an ability. **Downed:** entering Death's Door (no knockouts). **Ailments:** the damage stacks (Bleed, Poison, Burn). **PROT:** Darkest Dungeon's protection, our Defense. **Resolve:** Darkest Dungeon's stress check; v4 has none at 100 stress, and Leadership's "Resolve" cards are stress-guard buffs.
- **Company level:** the top merc level (working, Claude), which prices buildings, as it prices Prestige. **Goer:** a merc on the quest. **Level-up seed:** the stored random draws of a merc's future level ups (D-0029 → D-0152).
- **Sim units** (in experiments only): quest points and boss-win points are win-rate points; a threat budget is the foe power a fight may spend; a standard hit is a merc's expected 100% hit.

## Changed during v4

Each ruling or tuned working call after `v4-design-baseline`: date, record, one line.

- 2026-10-24, D-0205: a merc's turn may be a swap with an adjacent ally; the 3-injury death is designer-ruled.
- 2026-10-24, D-0206: the foe mod list rewritten: tiered mods that surprise, never force a new plan; Warded renamed Spellproof; seven old mods cut; the list grows as we get inspired.
- 2026-10-24, D-0207: Move resistance for every unit; the heal-cut token 💔 Grievous.
- 2026-10-24: D-0025, D-0054, D-0055 accepted (left to Claude by the designer).
- 2026-10-24, D-0208: the v4 stack: a pure TypeScript engine (`step` + `choices`), a text CLI and a React GUI on it (claude).
- 2026-10-24, D-0209: images must be cheap; placeholders on `gpt-image-1.5` medium, never `high`; the in-game image rule (`gpt-image-1-mini` low) is for the real game.
- 2026-10-24, D-0210: every placeholder sprite has three poses (base, attacking, damaged), one dictated prompt per unit.
- 2026-10-25, working calls (balance pass, `v4/test/balance/report.md`): stress sizes ally downed 15 → 8, downed 10 → 6, crit taken 5 → 3 (D-0163 working sizes); engine pack budget 4 → 3.5 and boss escort budget 1.5 → 0.75 packs (Medium rooms were retreat-or-die, a fresh boss was won 40–57%). Proposals for designer numbers (Long quests, fight length, first level up, roster of 8, retreat stress, Brutes) wait in docs/NOW.md.
- 2026-10-25, D-0211: Sonnet at medium effort as a second AI text provider, on the Claude subscription, switchable.
- 2026-10-25, D-0212: ability details viewable everywhere; damage, heal and shield estimates as a range and an average, on the battle buttons and per target.
- 2026-10-25, D-0213: merc HP grows 3 a level and CON scales it as a percentage; foe hits follow the level's standard merc HP.
- 2026-10-25, D-0214 (D-0212 → D-0214): estimates show only the range in descriptions, buttons, tooltips and choices; the average stays in the details panel.
- 2026-10-25, D-0215: Move Ally moves the ally and gives it 2 Strength, with no attack rider.
- 2026-10-25, D-0216: material tickets are pulled at the Mine, like recruits at the Recruiting Hall; the Forge forges and hones.
- 2026-10-25, D-0217 (D-0213 → D-0217, left to Claude): foe hits follow the merc HP at the level's expected CON, so hits-to-down holds as mercs level.
- 2026-10-25, D-0218: every skill and ability shows the attribute it flips.
- 2026-10-25, D-0219: ability mods are shown with what they do, wherever the ability shows.
- 2026-10-25, D-0220: rank circles at the top of every ability view, Darkest Dungeon style; GUI descriptions drop the ranks.
- 2026-10-25, D-0221: the ability budget: every battle card is worth 100 points plus what its drawbacks pay (position, theme, costs, area, delay, token and effect prices); support cards lose the attack rider; new mechanics are priced in the budget first (design/ability-budget.md).
- 2026-10-25, D-0222 (D-0221 → D-0222): Guard and Stealth cost 35 a turn with no delay, so a pure guard or hide is 3 turns.
- 2026-10-25, D-0223 (D-0222 → D-0223): an area card spreads 130% over 2 targets, 160% over 3, 190% over 4.
- 2026-10-25, D-0224: cards that can't carry 100 points alone are cut; every battle skill has at least 10 base cards; a third part only on rarer core cards.
- 2026-10-25, D-0225: a card's status keeps its kind whatever element the card deals; its size follows the damage (mod texts name the status, not an element).
- 2026-10-25, D-0226: Keen gives +50% crit chance; Keen+ stays a sure crit; the budget prices Keen at 60 and Keen+ at 1.8×.
- 2026-10-25, D-0227: cards that give plus tokens are 3★ or higher; rarity never changes a card's budget.
- 2026-10-25, D-0228: every number-changing token sits near 50% in value: Blessed/Cursed +25/−25 heads points (a Cursed foe misses 50%), type Vulnerability and Festering plus −75%; Haste and Slow unchanged.
- 2026-10-25, D-0229 (D-0228 → D-0229): Blessed and Cursed at ±20 heads points (plus ±30; a Cursed foe misses 40%, Cursed+ 60%), a bit under the baseline since they work on every flip.
- 2026-10-25, D-0230 (D-0229 → D-0230): a Cursed foe doesn't miss; coins flipped against it get +20 heads (Cursed+ +30), adding with Blessed (50 + 20 + 20 = 90%).
- 2026-10-25, D-0231: no foe-class-specific cards; cards answer foes through damage types and elemental weaknesses.
- 2026-10-25, D-0232: ability mods priced by the budget: about +10 points each; an added effect pays its price minus 10 (a token 30% less damage, Stun 50%); moves free; double-edged mods give their self-cost plus 10.
- 2026-10-25, D-0233 (D-0232 → D-0233): Haste, Slow and Marked mods cost nothing; ally-move mods +10%; Reckless +30%; land chances show only under 100%.
- 2026-10-25, D-0234: HP heals when the squad returns from a quest; injuries and stress stay.
- 2026-10-25, D-0235: the AI names each merc's abilities in a second call after the recruit call (two calls at most a recruit); recruits get more dealt words (a habit, a name length).
- 2026-10-25, D-0236: squads of 4 on every quest from Prestige II; a new Prestige tier posts a new board; the Mine digs nothing (tickets come from quests and the Merchant) and has no levels.
- 2026-10-25, D-0237: skills level up as soon as their XP is there (at quest end too), capped at the merc's level.
- 2026-10-25, D-0238: a merc can be dismissed between quests; the GUI plays short synthesized sound effects with a mute toggle and volume.
- 2026-10-25, D-0239: a card's state lasts 3 turns, 4 at a stretch; a card short of budget adds a second status instead.
- 2026-10-25, D-0240: stress relief costs 20 points a stress (was 10); the seven relief cards are halved.
- 2026-10-25, D-0241 (D-0240 → D-0241): stress relief costs 12 a stress; relieving an ally's stress is against Carousing's theme (Share a Flask 11).
- 2026-10-25, D-0242: a new Prestige tier restocks the Merchant; its material tickets are capped in level by the tier (working: 2 per tier).
- 2026-10-25, D-0243: base card names say plainly what the card does (the AI names carry flavor); no card is limited to the ally next to you.
- 2026-10-25, D-0244: skills have no XP; skill level follows merc level (Lv 3 battle skill lags 1, Lv 5 check skill lags 2); abilities at skill levels 1, 2, 4, 6, 8, 10.
- 2026-10-25, D-0245: three Short quests while squads are 3; from squads of 4 (Prestige II) every board has one Short, one Medium and one Long; lines grow with quest level; pay and XP grow with length and risk.
- 2026-10-25, D-0246: foe damage runs against foe HP (one-shot foes hit hard, tanks soft), so speed matters.
- 2026-10-25, D-0247: the shipped game runs AI calls through our own server; players buy AI tokens (Grand Plan item).
- 2026-10-25, D-0248: AI tokens sell at about 2× provider cost ($6 buys $3 of calls).
- 2026-10-25, D-0245 working, tuned while building (Claude): merc XP counts a Short at the quest's level as one quest (Medium about 1.7–2.5, Long 2.3–4.5), so the first Short still levels a merc as before; a Short without a boss keeps its hallways (no room).
- 2026-10-25, D-0246 working (Claude): role damage Fodder 1.2, Skirmisher 1.1, Striker 1.0, Payoff 0.8, Bruiser 0.65, Guard 0.6, Brute 0.5; a role's threat scales with its HP and with √ of its damage change (linear under-priced walls, E-0020).
- 2026-10-25, D-0249: Short 2–3 fights, Medium 3–5, the Long becomes the Marathon (5–8) with a healing point midway that heals the squad to full (working).
- 2026-10-25, D-0250: the real game's sprite sets need more poses (a buffing pose first); not in v4 for now.
- 2026-10-28, D-0287 (designer, proposed, not built): a merc's sprite set is five poses: base, attacking with skill 1, attacking with skill 2, damaged, buffing; ideally buffing per skill too (seven), probably too much.
- 2026-10-25, D-0251: merc names come from the engine's lists in the docs, not the AI (partial supersede of D-0149); the scheme starts from v3's, later.
- 2026-10-25, D-0252: each level up the player picks the third stat coin from three offered stats (the two others still talent-led); every level fixed by the merc's seed; a higher-level recruit starts at Lv 1 with banked XP. To be playtested.
- 2026-10-26, D-0253: the level-up stat offer is two stats, not three (a stat outside the talents offered on half the levels).
- 2026-10-26, D-0254: the real game's ability text names statuses by icon, "Inflict 15% ⚡ 3", with the rule on hover; not in v4.
- 2026-10-26, D-0255: one coin is one point: each number on a merc card flips round(power × the merc's coins) coins, each heads 1 damage, heal or potency; ailments flip their own coins and land with potency at least 1.
- 2026-10-26, D-0256: Prestige tiers II–X come automatically the moment their deed is met (no gold); gold buys only the Legendary tiers past X; Tier III's deed adds a merc at Lv 3. In the real game the gold sinks are base building, recruitment and the Merchant.
- 2026-10-26, D-0257: Company Prestige is the game's main chase, in v4 and the real game; every tier must be worth reaching.
- 2026-10-26, D-0258 (claude): D-0255's engine calls: one flip per number per action, a crit carries to the card's later hits, hit-based ailments keep the hit's scaling.
- 2026-10-26, D-0259: a hit-based ailment flips round(share × the hit's power × coins), so averages stay where they were.
- 2026-10-26, D-0260: Medium quests from Prestige IV, Marathons from VII; squads of 4 stay at II; Tier IV's deed becomes a 3★ quest.
- 2026-10-26, D-0261: no magic skill checks (Fire, Frost, Lightning, Holy, Dark leave the checkable list and the places).
- 2026-10-26, D-0262: having the check skill adds +8 coins; checks need 6 + ceil(L/2) + (★ − 1) heads.
- 2026-10-26, D-0263: recruit tickets have a level (set like materials'); the recruit joins at Lv 1 with the XP to reach it; value ×(1 + 0.1 (L − 1)), the star still the main driver.
- 2026-10-26, D-0264: level ups are mandatory and free (the week can't end with one owed); every other gold price × 1.6 takes the Training Hall's 39% share of spending.
- 2026-10-26, D-0265: harsher XP below the merc's level: 1 below ×0.5, 2 below ×0.2, 3+ none.
- 2026-10-26, D-0266 (claude, at the designer's ask): slower level curve from Lv 3: 1, 2, 4, 5, 6, 8, 10, 15, 25, 100 on-level quests.
- 2026-10-26, D-0267: the designer's curve replaces D-0266: 1, 2, 4, 6, 9, 13, 20, 40, 80 on-level quests (time to grind before the foe power bump from Lv 4).
- 2026-10-26, D-0268: foes are balanced by their own math and may cheat (not bound by the merc budget, coins or caps); the threat budget and enemies.md's principles bound them.
- 2026-10-26, D-0269 (supersedes D-0268 in part): "nothing bullshit" means every spike has a counter; a foe may hit past the max-HP cap when it carries a readable counter (big two-space foes: huge hits, weak to stuns).
- 2026-10-26, D-0270 (designer; the odds are Claude's): hiring and taking a pulled material are free; the Merchant is the gold sink, its ticket stars rolled on odds by Prestige tier (higher each tier, up to 5★).
- 2026-10-26, D-0271 (designer): from Prestige IV at most one Short on the board (IV–VI Short, Medium, Medium); every board offers at least one ticket.
- 2026-10-26, D-0272 (designer, real game): tickets (recruit, material, relic, captive) are likely the main quest reward, and selling them the main way to make gold.
- 2026-10-26, D-0273 (designer; the odds are Claude's): the Merchant stocks up to 4★ (Tier I up to 2★); 5★ only from the Legendary tiers, +1% a tier.
- 2026-10-26, D-0274 (designer; numbers Claude's): one fixed pull ladder; a ticket guarantees its star and every ticket can climb to 5★; Merchant stock in half stars, 90% 1★ at Tier I, never a 5★ ticket, Legendary tiers add 4½★. Built.
- 2026-10-26, D-0275 (designer): Haiku as a third AI text option. Built (`--provider haiku`, the GUI's ✍ choice; 3 at a time, about a tenth of Sonnet's list price).
- 2026-10-26, D-0276 (designer; numbers Claude's): 1★ recruit tickets a common reward (a check can pay one) and cheap (R(1★) 20 → 2.5, one steeper recruit curve, 5★ unchanged; built, measured in E-0023), so a normal week pulls 1–2 recruits, as Darkest Dungeon offers 4–5 recruits a week.
- 2026-10-26, D-0277 (designer): a two-attribute skill flips 80% of the stronger attribute + 20% of the weaker (was their average), battle and check skills alike. Built.
- 2026-10-26, D-0278 (designer): prompts for cheap models are short and simple; detail that helps Opus swamps them. First applied: the abilities call gets each move's mod names ("modded with: Poisoning, Shocking").
- 2026-10-26 (designer): an AI log in the GUI (🧾 beside the ✍ choice), every call's prompt and raw answer with totals, as v3's AI ledger; the CLI's `ailog` reads the same file. Built.
- 2026-10-26, D-0279 (designer): the AI picks each battle skill's 6 abilities and their mods from a deal of 12, one call per skill (D-0235 superseded). Built: 15 base cards per skill (152 new, all 465 on budget, reviewed), the mod renames (old saves map old names), and the per-skill calls (the deal rolled at recruitment, the engine's checks and fixes, the Lv 3 skill's call at its pick).
- 2026-10-26, D-0280 (designer): every battle skill whose kit has a standard attack (a plain 0-cooldown hit) gets two more standard 0-cooldown attacks, alternatives to it with a different shape (reach, targets, hits, power); those skills have 17 bases, skills with no standard attack keep 15; the deal stays 12. Built: 46 new cards on 23 skills, all 511 on budget, each skill's plain attacks read differently in the AI's plain line. Working reading (Claude): a kit counts if it attacks at 0 cooldown at all, so Defender (its hits carry a rider) and Ancient Blood (every breath inflicts a status) got plain alternatives too; the 8 kits with no 0-cooldown attack keep 15 (Survivor, Warfare, Leadership, Performance, Doctor, Concentration; Alchemy and Carousing, whose attacks are limited-use).
- 2026-10-26, D-0281 (designer): a card pass per skill from the skill list review (30 numbered asks, Darkest Dungeon hero skills as inspiration) and budget fixes: Marked 35 a turn like Guarded; "more damage against X" is always +80% for 20 points; moves of 2–3 ranks ×1.33/×1.67; an ally (or you) acting again 150; a random target and usable only from Stealth (+90, replaces "stronger while in Stealth") pay back budget; Taunt 10 a turn with 1 Block, 3 rounds (2 on weaker cards); "gains no stress" and cooldown cutting cut; no fixed 15/17 count. Built: 584 base cards, 15–22 a skill, all on budget, no name shared across skills; new mechanics random target, `cost.only` (from Stealth, while hurt), Dread (a stress-each-turn debuff; a foe loses 4% max HP instead), multi-rank moves, clearing corpses (Holy); new mods Terrifying and the five ailment Hunters. Claude's prices: D-0282 (out of position by the ranks really moved, 20 / 27 / 60, none for a 1-rank step into the skill's home ranks; weakest-foe auto-pick = random; a one-ally card limited to some ally ranks pays back 10 a rank; Executioner's rank-3 reach +10; Doctor reaching all allies −40; clearing corpses 20; Stun on several foes 100 a foe, once-a-quest cards only; Dread on a foe capped at a standard foe's HP). D-0283 (designer): the Marking mod gives Marked 1 turn, free; Exploiting keeps +15% (the exception to +80%); Ice Bolt stays 100%; Pounce has no Marked bonus (Rake the Marked Prey carries it).
- 2026-10-26 (designer keeps the name Empowering; Claude's numbers): the Empowering and Blessing mods give a 60-point token, so they pay 50% less healing (D-0232: price − 10) and ride only on a heal; they rode free on buff cards and paid only 30% on heals.
- 2026-10-27, D-0285 (designer): tickets and materials can be sold at the Merchant (owed item 5, not built yet).
- 2026-10-27 (designer ask, built by Claude): rename a merc (✎ on the merc sheet; CLI `rename <merc #> <name>`; a late AI answer keeps the player's name); the squad pick shows each merc's details (ⓘ).
- 2026-10-27 (designer): a foe's corpse keeps its bad statuses; its ailments tick once a round and can clear it.
- 2026-10-27 (designer): the formation resets after each quest fight to the order the player set (embark, between-node swaps).
- 2026-10-27 (designer ask, built by Claude): rank pips light by how many equipped cards work from each rank, a ring at 4 (Darkest Dungeon); a board check's tooltip names who in the roster has its skill, with pass odds (the text UI prints it under each quest).
- 2026-10-27, D-0284 (designer): Dread is foe-only; the Terrifying mod is cut; stress does nothing to foes (a foe with Dread loses nothing).
- 2026-10-25, D-0117 working (Claude): boss HP 1.5 → 1 pack, boss escort 0.75 → 0.5 (bosses were over size after the budget retune, E-0021).
- 2026-10-25, D-0115 working (Claude): heal and shield cap 15% → 25% of max HP (area heals half that); it was tuned when a between-fight heal existed; no slog at 25% (E-0021).
