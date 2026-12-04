# E-0449 C: audit of today's relic rules and Relic menu

Commit ebd92164c (folder 4, 2026-12-04). Read only: no game file changed. Code paths below are under `v5/src/` unless written in full; `params.ts` is `v5/src/engine/params.ts`. Numbers marked "measured" come from scratch scripts that call the engine's own functions (`/home/irvan/.claude/jobs/8f3b2ebd/tmp/relaudit/numbers.mts`, `example.mts`, `share.mts`, `odds.mts`; 20,000 rolls a rarity star).

## 1. Every random layer, source to working effect

A relic passes through **up to 13 random draws** before it works on a unit. The player picks only the unit (and, on the Reliquary, the crafter, two notices and a material). Here they are in order.

| # | Layer | Odds | Params key | Code |
|---|---|---|---|---|
| 1 | **Source and whether a relic drops at all.** Quest loot: each draw rolls a rarity tier, then a row by weight, and the relic row takes all the budget left (ends the pull). Unknown kind share among tickets 42.57% relic. | Tier odds by difficulty; relic row weight 0.977 (`ticketWeights`, overrides the row's 0.2) | `loot.rows` relic row (`params.ts:1181`), `loot.ticketWeights` (`:1150`), `quest.unknownKinds` (`:886`) | `engine/loot/index.ts:146-166` (pull), `:118-122` (relic) |
| 1b | Other sources: Prestige ladder prize (the first one is a finished relic, later ones are relic Unknowns), an event's free Unknown, and the Reliquary's weekly ticket | ladder prize star 3★, +½★ a round, max 4★; event star drawn on the **recruit** row's odds (`events/director.ts:158`), so it lands half a tier higher than a loot relic | `prestige.ladder.prizes`, `prizeStar` (`params.ts:513, 577`) | `engine/base/ladder.ts:81, 226-234`; `engine/roster/relics.ts:122-126` (`prizeRelic`); `engine/events/director.ts:157-160` |
| 2 | **Rarity star** (the relic's "star"). Loot: the tier's cell (tier 2..10 gives 1★..5★ in half steps). Reliquary: `drawTicketStar` at IR = 0.056 × the staff's WP × Effectiveness (the Inn's rule) | Reliquary, measured: IR +0% 76% 1★, mean 1.23★; IR +100% mean 1.43★; IR +300% mean 1.64★, 3★+ 9.3% | `roster.ticketIrPerWp` (`params.ts:613`) | `engine/roster/index.ts:829-848, 850, 995-998` |
| 3 | **Value** (gold) → **Value stars**. Loot: the whole budget left. Outside loot: `outsideValue(level)` = the easy quest's loot part (Lv 11: 116 g = 1★; Lv 16: 241 g = 2★; Lv 21: 497 g = 3★). Reliquary: 0 (0 Value stars) unless a material gives its value | Bands 22/166/387/804/8792 g give 1..5★; a value of 0 gives 0★ | `relic.valueRows` (`:95`) | `engine/roster/value.ts:12-18, 27`; `engine/roster/index.ts:744`; `engine/loot/index.ts:121` |
| 4 | **Lean count** on the Unknown, by rarity (whole star) | 1★: 0/1/2 leans 40/45/15%; 3★: 1/2/3 30/45/25%; 5★: 2/3/4 25/45/30% | `tickets.relicBudget[].count` (`:718-724`) | `engine/roster/tickets.ts:117-120` |
| 5 | **Each lean's group** (Type / found quality / Skill) | 35/40/25 | `tickets.relicGroups` (`:729`), `relicPerGroup` 2 (`:730`) | `tickets.ts:121-138` |
| 6 | **Each lean's strength** (Guaranteed / Probably 75% / Maybe 40%) | by rarity, e.g. 3★ 3:4:3 | `tickets.relicBudget[].strength`, `tickets.strength` (`:707`) | `tickets.ts:23, 65` |
| 7 | **Each found-quality lean's floor star** in the row's range | 3★ range 2..3.5★, weight 0.6^steps | `relicBudget[].star`, `leanStarDecay` | `tickets.ts:67-71` |
| 8 | **Each lean applies or not** at the reveal (one roll each) | its strength's chance | `tickets.strength` | `tickets.ts:151` (`rollLeans`) |
| 9 | **Type**: the strongest Type lean that hit, else **random of the six**. A crafted relic: the crafter's subtype lean (80%) decides the Type | measured: a Type lean decides the Type in 15/34/43/59/66% of 1..5★ loot relics, so it is random in the rest | `relic.craftStrength`, `noticeStrength` (`:98-99`) | `engine/roster/relics.ts:76-79`; `engine/roster/artisan.ts:90-95` |
| 10 | **Subtype** (flavour, picks the picture): the AI's pick, else hashed by the engine; fixed by a crafted subtype lean | -- | -- | `relics.ts:80, 99` |
| 11 | **Found qualities**: how many (1 or 2, at least the applied leans), which groups (Element / Style / Attribute), which value (6 Elements, 11 Styles, 5 Attributes), each star on the **free curve from 1★** (or from an applied lean's floor) | count 50/50; curve 1★ 60.0%, 1½★ 24.0%, 2★ 9.6%, 2½★ 3.8%, 3★+ 2.5% | `relic.foundCount` (`:96`), `tickets.curveQ` 0.4 (`:704`) | `relics.ts:61-68`; `tickets.ts:36-52` |
| 12 | **Skill quality**: which skill (a Skill lean that hit names it, else random of 19: 17 work skills + Combat + Magic) and **its star, always on the free curve from 1★**. No lean, notice or crafter gives the Skill quality a star floor | measured: mean 1.33★ at every rarity 1★ to 5★; Skill named by a lean 10/25/32/46/52% (1..5★ loot) | `curveQ` | `relics.ts:81-82`; data `RELIC_SKILLS` `engine/data/content.ts:250` |
| 13 | **Material carry-over** (Reliquary tier 2+, a crafted relic only): the value shrinks 5 or 10% half the time (rolled at End week); 25% chance one random quality of the material carries, whole or ½★ lower (even odds). It never replaces the crafter's own Skill quality | 50% / {5,10}% / 25% / 50% | `relic.carry` (`:106-111`) | `engine/roster/artisan.ts:117-120, 142-155`; `engine/roster/index.ts:1002` |
| 14 | **The unit's wanted Type**, dealt once when the unit is made: a merc 1 of 6, a thrall 1 of 3. Another Type works at ×0.5 | 1/6 (merc), 1/3 (thrall) | `slots.wantTypes` (`:687-690`), `slots.wrongType` (`:695`) | `engine/roster/index.ts:525, 527, 654` |
| -- | The Reliquary's levers (not random themselves, they set lean names and strengths): the crafter's skill (its best skill, or the Skill notice's) leans the Skill quality at Likely 80% and one of its subtypes at 80%; the Type notice narrows that subtype list to one Type; the Skill notice names the Skill quality at 80% | 80% | `relic.noticeStrength`, `craftStrength`, `materialTier` 2 | `artisan.ts:49-55, 90-95`; `engine/roster/index.ts:965-969, 996-1010` |

Counted plainly: **source/drop, rarity star, value, lean count, lean groups, lean strengths, lean floor stars, lean hits, Type, subtype, found-quality count/group/value/star, Skill quality name and star, material carry (value shrink, quality), wanted Type: 14 layers** (13 in the item plus the unit's wanted Type), not counting the loot pull's own variance.

Two facts that matter most for "too much RNG":
- **A relic's rarity star does not raise its Skill quality.** The Skill quality's star rolls on the free 1★ curve on every relic (`relics.ts:82`): mean 1.33★, 1★ 60% of the time, 3★ or more 2.5%, measured the same at rarity 1★ and 5★. Rarity only buys more and stronger leans (Type, Skill name, found-quality floors), plus Morale and Prestige (section 2).
- **A Skill quality on the skill the unit actually works happens by luck**, unless the Reliquary crafts at that skill: 1 in 19 with no lean. In the test save every stock relic's Skill quality was "(not held)" for the picked merc.

## 2. Every effect a held relic has, and how big it is

Where it is applied: `syncWorn` (`engine/base/rules.ts:156-169`) writes `m.worn = roomEffect(relic, m.level, typeFit)` after every step, for a relic that **works**: given before this week (`given + 1 <= week`, `rules.ts:144-146`). Morale and Prestige read `relicsInUse` (`rules.ts:148`).

| Effect | Rule | Size at typical stars | Code |
|---|---|---|---|
| **Work Skill quality** → that skill's working level (only a skill the unit holds) | share(★) × base WP(L) ÷ (0.5 × (1 + E(L))), in tenths of a level, × Value bonus × Type fit. share = `relicModByStar` 2.8 / 6.3 / 11.1 / 17.4 / 25% at 1..5★, linear between | measured, at Value bonus 1: **Lv 11: 1★ +0.2 levels (+1.7% WP), 3★ +0.9 (+7.5%), 5★ +2.0 (+16.7%)**; Lv 16: 1★ +0.2 (+1.2%), 3★ +0.9 (+5.3%); Lv 21: 3★ +0.7 (+3.2%), 5★ +1.6 (+7.3%). The ÷(1+E) is there so that, once the building's Effectiveness multiplies it, it equals adding share × Value bonus to Effectiveness | `engine/roster/index.ts:536-546, 571-572`; `params.ts:383`; read by `skillLevel`/`wornBonus` `index.ts:119-124` → `effLevel` `:137` (work, Jobs, quest checks `engine/quest/run.ts:39`, the Artisan's craft) |
| **Combat / Magic Skill quality** → fight damage of Melee+Ranged (Combat) or Magic+Spirit (Magic) | share(★) × Value bonus × fit, multiplies damage per second | 1★ +2.8%, 3★ +11.1%, 5★ +25% (× Value bonus) | `index.ts:568-570`; `engine/fight/index.ts:51-52` |
| **Attribute quality** | +0.5 a star (5 tenths), × Value bonus × fit, rounded to tenths. Moves every skill on that attribute by 5% a point (`roster.skillAttr`), INT also 1% on non-battle skills, CON HP, CHA quest gold | 1½★ STR at Value 1★: +0.9 STR, so Smithing and Melee each ×1.045 | `index.ts:560-563`; `params.ts:693`; `attrTenths` `index.ts:71-80` |
| **Element, Style** | nothing on the unit. Style is read only by a faction's one-off relic request (it buys a relic with that Style) | -- | `engine/contracts/index.ts:158-166` |
| **Morale** (a thrall's Terror) | rarity star × 0.98 (thrall 0.77) × Value bonus × fit | 3★, Value 1★, right Type: **+3.5 Morale**. Lv 11 → 12 needs +9 (`morale.forLevel`), Lv 11 total 53 | `engine/base/week.ts:646-650`; `params.ts:418-419`; in the total `week.ts:674` |
| **Prestige** | rarity star × 1 a working relic, **whatever its Type and Value** | 3★: +3 Prestige (a Prestige building gives 10 a WP of work; Library's k is 550 Prestige in use) | `engine/base/week.ts:229, 233`; `params.ts:477` |
| **Museum / Armory / Colosseum unique bonus** | average rarity star of working relics over every holder (Museum), the mercs (Armory), the thralls (Colosseum); a unit with none counts 0. Bonus = min(work, 0.2 × 53.4 × 10 × x/(x+2) × eff) | at an average of 2★, up to ~53 Prestige a building | `engine/base/week.ts:188-201, 240-242`; `params.ts:481, 584-585` |
| **Value bonus** | × (1 + 0.2 a Value star) on everything above: ×1.0 (Reliquary, 0★) .. ×2.0 (5★) | Lv 11 outside-loot relic 1★ ×1.2; Lv 21 3★ ×1.6 | `engine/roster/value.ts:36`; `params.ts:97` |
| **Type fit** | ×0.5 off the wanted Type, on skill, fight, attribute and Morale; **not on Prestige or the Museum/Armory/Colosseum bonus** | -- | `index.ts:527`; `rules.ts:163`; `week.ts:649` |
| **5★ bonus** | **none in code.** relics.md section 4 still says "x (1 + 3% a Value star), x1.15 at 5★"; `P.relic.valueBonus` is 0.2 since D-1103 point 766 (a 5★ Value is ×2). The spec line is stale | -- | `params.ts:97` comment; `docs/design/relics.md` section 4 |
| **Works from next week** | given in week N, works from N+1; taking it off stops it at once; a swap costs the unit a week of its relic | -- | `rules.ts:144-146`; `engine/base/actions.ts:986-996` |

### Worked example: a typical 3★ relic on a Lv 11 merc working the Smithy

Merc: Lv 11, Smithing 11 and Melee 11, all attributes 10, Morale cap not binding. Smithing and Melee both read STR. Measured with `example.mts`.

| Case | What the screen writes | Smithing work (base W) | Melee damage | Morale | Prestige |
|---|---|---|---|---|---|
| none | -- | Lv 11.0 → W 6.000 | 30.0 dps | -- | -- |
| **A. typical loot 3★** (Skill Smithing 1★, Attribute STR 1½★, Value 1★ 116 g, right Type) | "+0.2 Smithing, +0.9 STR, +3.5 Morale" · ⚡6.6 | Lv 11.70 → **+5.9%** (0.2 from Smithing, 0.5 from STR's ×1.045) | **+4.1%** (STR) | **+3.5** (39% of the next level's 9) | +3 |
| B. the same, wrong Type | "+0.1 Smithing, +0.5 STR, +1.8 Morale" · ⚡3.3 · Wrong Type | +3.1% | +2.3% | +1.8 | +3 |
| C. the paper's anchor (Smithing 3★, Value 4★ 804 g, right Type) | "+1.6 Smithing, +5.3 Morale" · ⚡10.8 | Lv 12.6 → **+13.3%** (= +0.2 Effectiveness at E 0.5) | 0 | +5.3 | +3 |
| D. 3★ whose Skill quality misses (Cooking 2★, Fire 2★) | "+0.6 Cooking (not held), +3.5 Morale" · ⚡3.6 | **0** | 0 | +3.5 | +3 |
| E. Combat 3★, Value 1★ | "+13.3% Melee and Ranged damage, +3.5 Morale" · ⚡7.2 | 0 | **+13.3%** | +3.5 | +3 |

Readings:
- In case A the Attribute quality moves Smithing more than the Smithing quality does (+0.5 against +0.2 levels), and the screen never writes either as work.
- The building's output is W × (1 + building Effectiveness), so case A's +5.9% W is +5.9% of that merc's Smithy output. Case C (the paper's 3★ at Lv 16 with a 4★ Value) needs a Skill quality at 3★ (2.5% of relics) on the right skill (1/19 with no lean) on the right Type (1/6 with no lean) with a 4★ Value (804 g+; the Lv 21 outside value is 497 g, 3★).

## 3. What each screen shows

### Web: Relic menu (`web/screens/Relics.tsx`)
- **Head**: "Relics", chip "🏺 held n/m" (`:241`); the state line ("The Relic menu is open: every merc holds one relic, and every thrall.") (`:242`).
- **Each unit's socket** (`UnitSocket`, `:58-84`): portrait, name, the relic's picture, its **rarity star row**, **⚡power**, "½" on the wrong Type, "⏳ wk N" while waiting, "wants <Type>", the relic's name; empty: "empty" and the wanted Type's silhouette. Tooltip only: "wants X", "press to see...". While dragging: "⚡ ±n" change and "· ½".
- **No unit picked** (measured DOM text): tile = name, "<glyph> Type · subtype", rarity star row, Value coin with stars and gold, **⚡power of its best unit**, quality chips (icon + stars, plus the value's name, e.g. "Frost", "INT", "Leadership"), "best on <name> (wants it)", "Sell 🪙n" (`:118-139`, `:129, 133`). **No effect line at all.** A quality chip does not say its group or whether it does anything (Element and Style look like the rest); the group and stars are in the tooltip only (`web/icons.tsx:88-93`).
- **A unit picked** (`:249-256`, `:128-132`): "Relics for <name> · wants <Type> · now ⚡n (<relic> / no relic) · a relic given works from week N"; per tile "⚡n" and "+n" change, "✓ Right Type" / "Wrong Type: half effect", the effect line (`f.effect`, e.g. "+0.1 Leadership (not held), +0.7 INT, +5.5 Morale"), landed qualities lit, "Give" / "Swap in".
- **Relic Unknowns** (`:144-155`): the ticket line, rarity star row, lean chips (strength glyph, name), the carry line, "Reveal".
- **Sort/filter**: Type chips with counts, "⚡ Best for <name>", "★ Star", "🪙 Value" (`:258-268`).
- Layout (measured at 1366×768): the first shelf tile starts at y≈572 (none picked) and y≈605 (picked); the page is 1666-1794 px tall, so at 1366×768 the shelf mostly sits under the fold, under the company's sockets.

### Web: unit card / unit screen (`web/screens/parts.tsx:182-200` `UnitRelic`, used by `Merc.tsx:343`, `Building.tsx:316`, `Housing.tsx:47`)
- Socket with the Type picture and rarity stars, **⚡power** (tooltip: "Power · n · the stars that land on this unit"), "Wrong Type: half effect", "works from week N", the effect line under it (not in the compact form on Building/Housing, where it is tooltip only), "🏺 Relic menu ▸".
- Merc screen tooltips: the relic's Morale part in the Morale tooltip ("relic +3.5", `Merc.tsx:164`); a skill's "works at 11.7 with STR 10.9, INT 10, relic +0.2" (`Merc.tsx:296` via `levelWhy` `engine/roster/index.ts:152-155`); an attribute "10.0 (10.9 with the relic)" (`Merc.tsx:210`). **All three are hover-only.**
- Stock screen (`web/screens/Stock.tsx:103-127`): name, rarity stars, Value chip, quality chips; a held relic shows its holder and ⚡power (the effect line only in the ⚡ chip's tooltip).

### Web: the reveal (pull card, `web/pull.tsx:62-74, 205-240`)
- Promised lean chips (✓ hit / ✗ missed), rarity star row, name, Type, quality chips (icon + stars; **name and group in the tooltip only**), lore. **No Value, no effect, no "which of your units it suits".** A 4★+ reveal also gets a gold toast (`engine/roster/finds.ts:23`, `shell.tsx:521`). (`RelicCard` in `parts.tsx:226` is imported by `shell.tsx:14` but never rendered.)

### Text UI (`cli/screens/relics.ts`, `cli/screens/roster.ts:155-159`)
- Menu, no unit picked: each unit "Name (merc, wants T): <relic> ★★ Type (subtype): <effect> · power n · Wrong Type: half effect · works from week N"; stock lines "Name ★★★ (Type (subtype), Value ★★, Element: Frost ★, Skill: Animal Handling ★)" (**no effect, no power**); the Reliquary craft lines; Unknowns with leans and carry.
- Unit picked: "Relics for X (merc, wants T; another Type works at 50%)", "Holds: ...", then every relic best first with its effect line and power.
- Unit card: "Relic (wants T; another Type works at half...): <heldRelicLine>".

### What "power" is (`engine/roster/relics.ts:154-157`)
power = (the stars of the Skill qualities that land on a skill or class the unit holds + every Attribute quality's stars + **the relic's rarity star**) × Value bonus × Type fit, to one decimal. It adds stars of different worth: a rarity star is Morale (+0.98 Morale) and Prestige (+1); an Attribute star is +0.5 of an attribute; a Skill star is a work share that depends on the unit's level, on the building's Effectiveness, and on whether the unit works that skill at all. In the test save the picked merc's best tile is ⚡7 from rarity 4★ plus INT 1★, while its Skill quality is "(not held)". Power is also the auto-player's ranking key (`cli/policy.ts:92, 2020-2050`, swap when +3).

### What no screen shows
- What a Skill quality does to **work** (WP or %, or the building's output); only "+0.2 Smithing" (levels).
- What an Attribute quality does to the unit's skills (STR +0.9 → Smithing and Melee ×1.045); only "+0.9 STR".
- **Prestige** (+star per relic) and the Museum / Armory / Colosseum bonus: on no relic screen (only the Prestige breakdown lists "relics").
- That **Element and Style do nothing** on a unit (they show as chips like the rest; only lit/unlit once a unit is picked).
- That the Type fit does **not** halve Prestige, and that the Value bonus is in the numbers (only in the Value chip's tooltip: "its effect +20% a Value star").
- With no unit picked (web): any effect. On the reveal: any effect, Value, or best unit.
- The odds behind the item (that the Skill quality is ~1.33★ whatever the rarity).

## 4. How much of the balance rests on relics

- **R17 / R72** (`docs/design/balance.md:196-209, 644-648`): the merc's one relic carries 5 / 20 / 45% Effectiveness at Lv 11 / 16 / 21, of the 50 / 120 / 250% target (10% / 17% / 18% of it). R93 (`:784`) also puts the same 5 / 20 / 45% into every merc's combat Effectiveness. Paper: `RELIC_ANCHORS` 1★ Lv 11, 3★ Lv 16, 5★ Lv 21, met at `RELIC_VALUE_STAR` 4 (×1.8) (`tools/balance/tunables.mjs:207-208`); the star table is the quadratic through them (`tools/balance/derive.mjs:1252-1262`), which gives `relicModByStar`.
- **The paper reads the anchor at the relic's rarity star; the engine applies the share at the Skill quality's own star.** `derive.mjs:1252` indexes `relicByStar` by the anchor star, and the supply count (`derive.mjs:1351-1361`) counts relics "at the anchor's star or above" by rarity. In the engine the Skill quality's star is the free curve (mean 1.33★, mean share 4.0%; ×1.2..1.8 by Value: 4.9..7.3%), and it lands on the merc's job only when its skill matches (1/19 with no lean) and is ×0.5 off the wanted Type (5/6 of relics with no Type lean). Measured: the share from a random relic on its merc's working skill is on the order of 0.2%, and about 4-7% from the best-targeted Reliquary relic (Skill lean 80%, right Type via the Type notice, but Value 0 with no material), against the paper's 20% at Lv 16 and 45% at Lv 21. This is my reading of `derive.mjs`; the paper's own R72 check (`tools/balance/rules.mjs:241`) checks the anchors, not the quality-star distribution.
- **Supply on paper** (`balance.md:586-590, 976-978`): loot deals about 35 relic tickets a game. By tier: T2 12.2 (loot 9.2 + ladder 3) against the mercs' 18; T3 22.7 against 27; T4 39.6 against 34. The Reliquary's tickets sit outside the count (D-1103 point 710): 75.7 / 6.4 / 0.1 at the anchor's star or above in T2 / T3 / T4.
- **Systems that read relics:** work (every `effLevel`: Jobs, the Artisan, quest skill checks `engine/quest/run.ts:39`), fights (`engine/fight/index.ts:51`), attributes (CON HP, CHA quest gold `quest/run.ts:28`, INT), Morale and Terror (`base/week.ts:646-674`, `week/views.ts:153`), Prestige (`base/week.ts:229`), Museum / Armory / Colosseum bonuses (`base/week.ts:188-201`), the Market sale (`roster/relics.ts:133`), a faction's Style relic request (`contracts/index.ts:158-166`), the Reliquary material (`roster/artisan.ts`), the auto-player (`cli/policy.ts:2020-2050`). No quest reads a relic directly; the War Room never targets one (`quest/board.ts:57-58`).

## 5. Screenshots (web Relic menu, 1366×768, AI off, /ai/ aborted)

Save: copy of `v5/test/gui/relics-save.ts` (seed 11, week 20, Reliquary tier 2, 9 stock relics, a crafted relic and a crafted Unknown; Lv 1 mercs, so skill numbers are small). Server: `vite --port 5498` (5499 was already taken by an older vite started from `~/airaider/4/v5` 32 h earlier; I left it alone), killed by port after the run. **I did not open the images**; they are for a Haiku read.

- `/home/irvan/.claude/jobs/8f3b2ebd/tmp/relaudit/relaudit-01-reliquary-card.png` (the Reliquary card, craft panel)
- `/home/irvan/.claude/jobs/8f3b2ebd/tmp/relaudit/relaudit-02-menu-none-picked.png` (viewport), `relaudit-02b-menu-none-picked-full.png` (full page)
- `/home/irvan/.claude/jobs/8f3b2ebd/tmp/relaudit/relaudit-03-menu-unit-picked.png` (viewport, third merc picked, holds none), `relaudit-03b-menu-unit-picked-full.png` (full page)
- `/home/irvan/.claude/jobs/8f3b2ebd/tmp/relaudit/relaudit-04-menu-holder-picked.png` (first merc picked, holds a wrong-Type relic)
- `/home/irvan/.claude/jobs/8f3b2ebd/tmp/relaudit/relaudit-05-menu-tile-hover.png` (first tile hovered, its tooltip)

Scripts: `relics-save.ts`, `relics-shots.mjs`, `dom-text.mjs` (DOM text, quoted in section 3), `cli-text.mts` (text UI output) in the same folder.

## Side findings (stale or dead, not fixed)
- `docs/design/relics.md` section 4: "x (1 + 3% a Value star), x1.15 at 5★" is stale; the code is +20% a Value star (`params.ts:97`), with no 5★ term.
- `engine/roster/artisan.ts:221`: the empty-material line says "maybe a quality or its Type"; the Type no longer carries (D-1182 point 724).
- `engine/roster/index.ts:551` `roomCombatTenths` has no caller (E-0387 replaced it with the fight share).
- `web/shell.tsx:14` imports `RelicCard` and never renders it.
- `engine/base/ladder.ts:88` comment "the first relic prize opens every merc's own relic slot" predates D-1179 (the Reliquary opens the menu).
- An event's relic Unknown draws its star on the recruit row's odds (`events/director.ts:158`), half a tier above a loot relic at the same tier.
