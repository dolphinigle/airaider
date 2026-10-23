# E-0012 sim schema

The combat sim is a **design tool**: plain data in, readable fights out. Mercs and foes share one ability schema; only the number fields differ (mercs flip coins and use **power**, foes are fixed and use **dmg**). Every tunable number is in `params.mjs` (`P`); status numbers are in `P.st`.

Files: `params.mjs` (numbers) · `statuses.mjs` (status table + helpers) · `engine.mjs` (fight, quest, clone) · `policy.mjs` (naive / heuristic / rollout) · `abilities.mjs` (all 267 E-0007 baseline abilities converted, + generic Smash/Kick) · `mercs.mjs` (real mercs at any level, squads) · `foes-placeholder.mjs` (PLACEHOLDER foes and groups) · `mercs-test.mjs` (hand-made test mercs) · `run.mjs` (CLI) · **`enemies.mjs`** (enemy system v1: level math, roles, kits, families, stars, mods, bosses, packs, quests) · **`metrics.mjs`** (per fight / per quest metrics and the bullshit detectors, from the event stream) · **`lab.mjs`** (experiment CLI: `quest`, `sweep`, `fight`, `pack`, `table`).

## Units

**Merc def**
```js
{ name, lvl, attrs: { STR, DEX, INT, CHA, CON, LUK },   // 10 = no passive effect
  skills: { 'Two-handed': { lvl: 3, attrs: ['STR'] } },  // two attrs: coins = ceil(avg) + lvl
  abilities: [ability, ...],                             // all known; 4 are equipped (equip rule below)
  equip: ['Heavy Strike', ...],                          // optional explicit equip
  traits: { def: { Fire: 0.1 } } }                       // optional % defense per type (traits/gear only, D-0070)
```
Derived: `maxHp = P.mercHpBase + P.mercHpPerCon × (CON − 10)`; speed each round = heads of DEX coins + status shifts; heads chance per coin = `P.headsBase + P.lukPerPoint × (LUK − 10)` (0.5% a point, D-0081) ± Blessed/Blinded; damage gets `P.strIncPerPoint × (STR − 10)` increased (D-0081).
An ability with `skill: 'Generic'` flips STR alone (skill level 0).

**Equip rule** (`equip()` in engine, a player's loadout): explicit `equip` list if given; else the first 0-cd damaging ability, whose `from` ranks are the merc's **home ranks**; then an ally heal usable from home (a self-only heal doesn't count); then abilities usable from home: attacks first until two attacks are equipped (the second by punch: power × hits × area, small bonus for a status or special), then by highest star; then the rest by star, then list order; 4 total, never two copies. (Changed with the full ability conversion: the first rule took self-heals as 'the heal' and equipped high-star abilities the merc couldn't use from its rank.)

**Foe def** (numbers already level-scaled in the data; foes never flip)
```js
{ name, size: 1|2, hp, speed,              // fixed speed (a merc's DEX 10 averages 5 heads)
  crit: 0.05, def: { Physical: 0.2, Fire: -0.25 },   // % cut per damage type; negative = weakness
  resist: 0.25, resists: { Stun: 0.5 },     // status resist (default, per-status override)
  actions: 1,                              // actions per round (bosses 2)
  intents: false,                          // picks its action at round start; shown to policies (unit.intent)
  tags: ['beast'], mods: [mod, ...],        // mods: { name, stats(unit), hooks }
  hooks: { onRoundStart(ctx), ... },        // see Hooks
  moreCap: 1.6,                            // cap on the product of dealMore × allies' auraMore (enemies.mjs sets K.moreCap)
  abilities: [ability, ...] }
```

## Ability (shared)
```js
{ name, skill, star,
  from: [1, 2],                     // ranks it is used from (any occupied rank counts for size 2)
  target: { side, ranks, area, pick, adjacent, other, withBehind },  // see Targeting
  power: 1.1,                       // MERC: damage per head as a multiple of P.hit (110%)
  dmg: 5,                           // FOE: fixed damage per target
  type: 'Physical',                 // Physical | Fire | Frost | Lightning | Chaos
  hits: 1,                          // separate hits, each its own flip (Twin Strike: hits 2, power 0.5)
  splash: 0.4, chain: [0.8, 0.6, 0.4],   // arc neighbours' share / chain shares (of power or dmg)
  heal: 1.0, shield: 0.8,           // MERC: per head × P.hit (flips coins); FOE: fixed number
  stress: 10,                       // stress dealt to each merc target (foe stress attacks)
  stressHeal: 8,                    // stress removed from each ally target
  statuses: [{ k, n, pot, str, chance, to, then }],  // applied to targets (to: 'self' = the user, 'main' = the main target only)
  self: [{ k, n, pot }],            // statuses on the user after the action; always land
  cd: 0, usesQuest: 2, usesBattle: 1, stressCost: 5, hpCost: 0.2,   // costs (hpCost: share of max HP, never below 1 HP)
  special: { ... },                 // see Specials
  weight: 3, rule: 'front', when: 'allyHurt' }   // FOE AI only
```
Status spec: `k` name; `n` count (default `P.st[k].n`); `pot` potency (default `P.st[k].pot`; merc-applied DoT/Regen potency is computed, see Statuses); `str: 'light'|'strong'` multiplies potency by `P.strength`; `chance` foe->merc landing chance (default `P.foeStatusChance`); `then: [spec]` applied when this one expires (hangovers).

## Targeting (`target`)
- `side`: `'foe'` (the other side) · `'ally'` (own side, includes self unless `other`) · `'self'`.
- `ranks`: ranks the target may occupy (default all 1–4).
- `area`: `'one'` (pick one, default) · `'all'` (everyone in `ranks`) · `'pair'` (two units next to each other inside `ranks`; on allies used for swaps) · `'arc'` (one + the units next to it at `splash`) · `'chain'` (one, then the next units behind it, at `chain` shares) · `'bounce'` (one, then ONE neighbour, the one behind it if any, else the one in front, at `splash`; Ricochet Shot).
- `pick`: `'lowestHp'` (auto: the lowest HP in reach) · `'marked'` (only Marked foes, any rank) · `'lastAttacker'` (the last foe that hit you, any rank).
- `adjacent: true` (ally next to you) · `other: true` (not yourself) · `withBehind: true` (you and the ally behind you).
- Redirects (single-target picks only): **Hidden** targets are skipped unless every candidate is Hidden; then if any candidate is **Taunting**, only taunters may be picked; at resolution a hit on a **Guarded** unit goes to its guard (`P.guardAoE` also redirects area hits).

## Specials (`special`)
| key | meaning |
|---|---|
| `move: 1 / -1 / 'either'` | after the action you step forward (toward rank 1) / back / the better way |
| `moveFirst: true` | do `move` before the hit (Leap and Throw: `move: 'any'` picks the best rank 1–3) |
| `push: n` / `pull: n` | the main target moves back / forward n ranks |
| `allyMove: 1 / -1 / 'either'`, `onForward: [spec]`, `onBack: [spec]` | the target ally steps; statuses by direction (Warfare) |
| `swap: true` | a `pair` of allies swap places |
| `moreVs: { k, more }` (or array) | more damage vs a target with status k (`k: 'any'` = any status, `k: 'debuff'`) |
| `morePerDebuff: 0.4`, `consume: true` | more damage per debuff on the target; then its debuffs end |
| `execute: 1.5` | up to 150% more, by the target's HP lost (smooth) |
| `executeBelow: 0.2` | kills a foe under 20% HP outright (after the hit) |
| `desperate: 1.2` | up to 120% more power (damage or heal), by the user's HP lost |
| `triage: 1.0` | up to 100% more healing, by the target's HP lost |
| `payback: 1.5` | up to 150% more, by damage taken since your last turn (share of max HP) |
| `hidden: { power, reachAny }` | while you are Hidden: this power instead; reaches any rank |
| `onKill: { heal, self: [spec], carry: true, stayHidden: true }` | on a kill: heal (power share), self statuses, carry the hit to the next foe in reach |
| `burst: 'Bleed'/'Poison'/'Burn'/'Regen'` | the target takes (or heals) all remaining ticks now; the status ends |
| `cleanse: 'all' / 'one' / [k...]` | removes negative statuses from the target |
| `cooldowns: -2` / `allyCooldowns: -1` | your other cooldowns / the target's cooldowns drop |
| `extraTurn: true` | the target ally takes another turn right after yours |
| `byRank: { 1: {...}, 2: {...} }` | fields overridden by the rank you use it from |
| `shieldSelf: 0.4` / `healSelf: 0.3` | the attack also shields / heals you (merc: same heads × share × P.hit; foe: fixed) |
| `selfStressHeal: 5` | you lose stress |
| `summon: { def, n }` | adds foes at the back if there is room (bosses) |
| `crit: 0.25` | added crit chance |
| `onStatus: { k, statuses: [spec], end }` | only if the main target has status k: apply these statuses; `end` removes k (Grapple Slam) |
| `hurtAlly: 0.2` | the ability also deals heads × share × P.hit of its `type` to each ally target (Cauterize Wounds) |
| `cashIn: { k, count, heal, shield, shieldSelf }` | removes status k from each target (`k: 'debuff'` = every negative status); per instance (`count: 'n'`: per remaining count) heals / shields the target, or shields you (summed). Chill Into Shield, Cash In Blessings, Shrug Off and Heal |
| `perSelf: { k, more, end }` | `more` more damage per count of status k on YOU; `end` removes it after (Unleash Ripostes) |
| `spread: 'Shocked'` | the main target's status k (as it was before this hit spent it) is copied onto its neighbours, no landing roll (Spread Shock) |
| `guardShield: 0.2` | with Guarded: each hit you take for the ward gives you heads × share × P.hit shield (Hardening Guard) |
| `endSelf: ['Raging']` | these statuses on you end (Catch Breath) |
| `stressOthers: true` | `stressHeal` skips the user (Leadership calms only others) |
| `anyElement: true` | type = the element (Fire/Frost/Lightning/Chaos) the main target defends worst against; its status replaces `statuses` (Any-Element Breath) |
Status spec extra: `potLost: [lo, hi]` = potency from lo at full HP to hi at 0 HP (Wounded Fury).
Unknown special keys are reported once per run (`engine.warnings`).

## Statuses (numbers in `P.st`)
Counts: **rounds** tick down at the END of the holder's turn, once a round (after its last turn of the round), so 'N rounds' = the holder's next N turns; a status gained during the holder's own turn (a self-buff) skips that turn's tick, so 'Raging 1 round' still covers its next action. DoTs and Regen deal their tick and count down at the holder's turn start, once a round. Cooldowns tick after the unit's last turn of the round (a 2-action foe counts rounds like everyone). **hits / attacks / flips / actions / charges / turns** are spent on use (only statuses held before the action are spent by it: Emboldening Kill keeps its Emboldened). DoTs stack as separate instances; others refresh (max count, max potency).
| status | effect (default numbers from `P.st`) | count (default) |
|---|---|---|
| Bleed / Poison / Burn | Physical / Chaos / Fire damage at the holder's turn start; skip defense (`P.dotIgnoresDefense`) and shields (`P.dotHitsShield`); merc potency = `P.dotShare` 15% × expected heads × P.hit × strength (min 1); foe potency fixed in data | rounds (3) |
| Shocked | the next hit(s) on it deal 30% more | hits (1) |
| Chilled | speed −2 and deals 10% less (`less`; Claude's pick) | rounds (2) |
| Stun | loses its next turn (cooldowns still tick); then StunResist: +50% resist (merc: −50 points of land chance) for 2 rounds | turns (1) |
| Mark | takes 30% more; target of `pick: 'marked'` and foe rule `marked` | rounds (2) |
| Sundered | Physical defense −25 points | rounds (2) |
| Exposed | takes 20% more | rounds (2) |
| Staggered | acts last (speed −100), takes 20% more | rounds (1) |
| Weakened | deals 25% less | rounds (2) |
| Slowed / Haste | speed −3 / +3 | rounds (2) |
| Blinded / Blessed | merc: heads chance −15 / +15 points per flip (one action = one flip); foe (no flips): its attacks deal `P.foeBlind` 25% less / more | flips (2 / 1) · attacks for foes |
| Emboldened | deals 25% more | attacks (1) |
| Raging | deals 40% more | rounds (2) |
| Keen | +25% crit chance (pot 1 = certain crit) | attacks (1) |
| Empowered | the next action has 60% more power (damage, heal, shield) | actions (1) |
| Riposte | when hit, strikes back: merc flips the applying ability's coins × 60% power; foe deals `pot` fixed | charges (1) |
| Regen | heals at turn start; merc potency = `P.regenShare` 15% × expected heads × P.hit | rounds (3) |
| Braced | takes 25% less | rounds (2) |
| Taunting | single-target picks must take a taunter | rounds (2) |
| Guarded / Guarding | hits on the ward go to its guard (single-target unless `P.guardAoE`); one guard, one ward; ends if either drops | rounds (2) |
| Grappled | can't move or be moved; ends if its holder (`src`) drops | rounds (2) |
| Hidden | foes skip it for single-target picks unless all are Hidden; ends on dealing damage unless `pot` > 0 (attacks it survives) | rounds (3) |
| Leech | heals 15% of damage dealt | rounds (3) |
| Steeled | gains no stress | rounds (3) |
| Shield (`unit.shield`, not a status) | absorbs damage before HP, capped at max HP; lasts the fight | — |
| Frostguard | a foe that damages it is Chilled (landing roll as the holder's debuff, its skill coins) | rounds (3) |
| Vengeful | each hit it takes adds an Emboldened attack (max 3) | rounds (1) |
| Lingering | its next action's statuses get +1 count | actions (1) |
| Echo | its next ability fires twice; the repeat pays no costs and keeps its targets if all still stand (else the first legal set) | actions (1) |
| Resolved / Breakdown | at 100 stress: Resolved deals 20% more; Breakdown acts at random on 30% of turns; set once per quest, re-applied each fight | fight |
`then: [spec]` on any spec applies those statuses when it runs out (hangovers). Strength: `str: 'light'` ×0.6, `'strong'` ×1.6 potency.

**Landing.** Statuses on yourself and allies always land. Merc -> foe debuffs: `P.landRule` — `'skillFlip'` (flip skill-level coins, land on heads >= `P.landHeads`, then a resist roll if `P.resistAfterFlip`; **at skill level 1 nothing can land** with landHeads 2), `'attackHeads'` (land if the attack's heads share >= the foe's resist; a crit always lands), `'chance'` (`P.statusBaseChance − resist`). Foe -> merc: `P.foeLandRule` — `'fixed'` (`chance` − StunResist) or `'mercSaves'` (the merc flips CON coins and saves on heads >= `P.saveFrac` × coins).

## Damage pipeline
`heads × power × P.hit × (1 + Σincreased) × Π(more) × (1 − defense[type]) × Π(taken)` then **shield**, then **HP**; rounded, at least `P.minHit` when above 0.
- Foes: `dmg` replaces `heads × power × P.hit`; crit (`crit`, default `P.foeCrit`) × `P.foeCritMult`.
- Mercs: crit (`P.mercCrit` + Keen + `special.crit`) turns every coin heads. One flip per hit, shared by every target of that hit.
- increased: STR. more: Emboldened, Raging, Empowered, Resolved, conditional specials; less: Weakened, Chilled, foe Blinded. defense: def[type] − Sundered (Physical). taken: Exposed, Mark, Staggered, Shocked; less: Braced.
- Heals and shields flip too: heads × heal (or shield) × P.hit; foes heal / shield a fixed number.

## 0 HP, stress, end
- `P.deathsDoor`: a merc at 0 HP stays in at 0 (Death's Door, +`P.ddStress`); every later HP-damaging hit or tick downs it unless a `P.ddSurvive` roll saves it. Off: downed at once. Healing lifts it. Downed mercs leave the line; foes at 0 die. Units behind shift forward (no corpses).
- Stress: foe `stress`, a crit taken (`P.stressCritTaken`), an ally downed (`P.stressAllyDowned` to each other merc), entering Death's Door. At 100: `P.resolveChance` Resolved, else Breakdown (allies +`P.breakdownAllyStress`).
- The fight ends when a side is empty, or at `P.roundCap` (result `'cap'`, counts as a loss).

## Hooks
`unit.hooks` = the def's `hooks` plus each mod's `hooks` (a hook value may be one function or a list). Each is `fn(ctx)` with `ctx = { f, u, other, amount, ab, api }`; `api` = `{ hit, heal, shield, addStatus, addStress, summon, log, rand, alive, allies, foes, rankOf }` (engine exports).
| hook | fires | `other` / `amount` |
|---|---|---|
| `onRoundStart` | every round start, before speed | — |
| `onTurnStart` | holder's turn start, after DoTs, before acting | — |
| `onHit` | holder dealt damage with an ability | target / damage dealt |
| `onHitTaken` | holder took damage from an ability (alive or not) | attacker / damage |
| `onDeath` | a foe holder reaches 0 HP (dies) | killer |
| `onKill` | holder killed a foe or downed a merc | victim |
| `onDowned` | a merc holder is downed | attacker |
| `dealMore` | (returns a multiplier) the holder deals damage | target; product with allies' `auraMore`, capped at `def.moreCap` (E8 shared cap) |
| `auraMore` | (returns a multiplier) a living ALLY of the holder deals damage | the attacking ally (`ctx.u` = the aura carrier) |
| `takenMore` | (returns a multiplier) the holder takes damage, after defense and `takenMult` | attacker / damage so far (Bulwark, a boss's last stand) |
`api` also has `flee(f, u)` (a foe leaves alive: no kill, no death hooks; Treasure) and `emit`. A hook may set **`u.held = true`** on a merc: it loses its turns until a hook clears it (hostage boss; logged `HELD`, event `lost` why `held`). Hook state lives in primitive fields on the unit (rollout clones copy units shallowly); a hook that changes a unit's abilities reassigns `u.abilities`, never pushes.

## Events (engine addition for metrics.mjs)
`newFight({ events: true })` → `f.ev` = a list of `{ t, r: round, ... }`; clones (rollouts) have `ev: null`, so only the real fight records. Types: `round` · `turn { id }` (a unit gets to act) · `lost { id, why: 'stun'|'held' }` · `endTurn { id, hp, maxHp }` (also after a lost turn) · `use { id, side, ab, skill, free }` · `dmg { src, id, n, dot }` · `dd { id }` (enters Death's Door) · `down { id, by }` · `death { id, by }` · `flee { id }` · `stress { id, n }` (actual change). `betweenFights(units, params)` is the quest runner's between-fight step (rise, Death's Door clears, rest heal, `held` cleared), shared by `runQuest` and `metrics.runQuestM`.
Small engine fixes with the enemy system: a unit knocked out mid-action no longer steps (`selfMove`/`shift` corrupted the line when a riposte killed a foe whose ability moves it); round-start hook lines print under the round header; speeds print rounded.

## Foe AI
Each turn: an intent (if `intents`) is used when still legal (its target re-picked if gone or redirected); else a weighted pick among usable abilities that have targets and pass `when` (`'allyHurt'` an ally under `P.foeHealAt`, `'selfHurt'` under 50%, `'noMarked'`, `'markedExists'`, or a function `(f, u) => bool`), then the target by `rule`: `random` (default `P.foeRule`) · `front` · `back` · `lowestHp` · `lowestPct` · `highestThreat` (merc's best coins × power) · `marked` · `healer` · `stressed`. No usable ability: step toward the ranks its abilities want, else wait. A foe with `actions: 2` acts again at speed − `P.secondActionGap`.

## Policies (`policy.mjs`)
`naive` first usable 0-cd attack (equip order) on the front-most target; else step toward its ranks. `heuristic` scores every legal action (expected damage × target threat, kill bonus, focus on hurt foes; heals ×2.2 under `P.healAt`, ×4 at Death's Door; shields vs expected incoming; status values by land chance; scarce uses −4; self-moves by the ability fit gained minus the fit the swapped ally loses). `rollout` keeps the top `P.rolloutTopN` heuristic actions, plays each `P.rolloutK` times to the end with the heuristic (same seeds per action: paired), and leaves the heuristic's top pick only when the paired mean gain / its standard error beats `P.rolloutZ` (2); value = win 2 + team HP share − 0.1 per downed, loss 0.3 × foe HP taken.

## Fight state (for policies)
`f.units[id]` (alive: `!u.out`), `f.lines.m / f.lines.f` (front first), `f.round`, `f.queue` (ids still to act this round), `u.intent = { ab, main }` (foes with intents). `legalActions(f, u)` lists `{ kind: 'ab', ab, ts }` (`ts = { main, ids, shares }`) / `{ kind: 'move', dir }` / `{ kind: 'pass' }`. `clone(f)` is deterministic (rng state copied).

## Merc abilities (`abilities.mjs`)
Every E-0007 `baseline.mjs` ability (imported read-only), keyed `ABILITIES[skill][name]`; `ability(skill, name)`; `GENERIC.Smash` (from 1–2 → foe 1–2, 100%) and `GENERIC.Kick` (from 1–3 → foe 1, 90%), STR alone at skill level 0 (D-0050).
- **Parsed** from the baseline strings: star; `from`; target (`foe 1–2`, `foe 1 and 2` = all, `any foe`, `ally next to you`, …); power / heal / shield (`60% each`, `80% / 40% each` = arc splash 0.5, `80% / 60% / 40%` = chain); costs (`cd N`, `N uses per quest/battle`, Dark's `minimal/low/mid/high stress` = `P.darkStress` 1/3/6/10, `you take 20% of your HP` = hpCost 0.2 of max HP); plain status effects (`strong Poison`, `Taunting 2 rounds`, `Weakened, Exposed and Slowed`). A buff named on an attack goes on the user (`to: 'self'`: Taunting Strike, Strike and Riposte).
- **Hand-written** (`FX` table) for everything else; `q: 'a'` marks an approximation with a note. `node abilities.mjs check` lists converted / approximated / unsupported and smoke-fires every ability.
- **Damage type** by skill: Fire, Frost, Lightning their element; Dark Chaos; Holy Physical; everything else Physical (Fire Bomb and Fire Breath Fire). **Ancient Blood** breathes its bloodline element: `withElement(ab, el)` sets type + status (Fire Burn · Frost Chilled · Lightning Shocked · Chaos Weakened).
- Small numbers: "a little stress" = `P.stressLittle` 5; Holy Shield Strike's unsized shield = 40%.
- **Mods (CRUDE)**: a merc ability carries its pre-rolled mod count (E-0011); `withMods(ab, n)` makes each mod `P.modMore` = 10% **more** power, heal and shield (1.1ⁿ). A stand-in until mods are designed; it ignores what the mod is.

## Real mercs (`mercs.mjs`)
`mercAt(seed, level, progress)` → a merc def. Recruit from E-0011 `makeRecruit(seed, progress)` (stats with the race shift, talents, star, 2 battle skills each with 5 pre-rolled abilities at skill levels 1/3/5/7/9 and mod counts, the Lv 3 offer).
- **Level ups**: E-0008's `levelUp` (not exported, reimplemented line for line): each level 2…L gives 3 coins, at most 1 per stat, talent-led (D-0018). Rolled from a per-merc seed, so a merc's first k level ups are the same at every level.
- **Lv 3 skill**: one of the 3 offered, picked at random (seeded); joins at merc Lv 3.
- **Skill level** (E-0010 `run()`, used as is): quests done at merc level L = E-0008 curve sum (1, 2, 2, 3, 3, 4, 5, 10, 20 …): Lv 1 0, Lv 2 1, Lv 3 3, Lv 5 8, Lv 10 50. Starting skills accrue from quest 0, the Lv 3 skill from quest 3. Result: a skill sits at the merc's level or 1 below (1★ skills lag 1); the Lv 3 skill catches up by about merc Lv 5. Abilities unlock at skill levels 1/3/5/7/9 (`at`).
- **Generic**: if no unlocked ability is a 0-cd damaging one, `Smash` is added first (D-0050).
- HP and speed come from the engine (`P.mercHpBase` + `P.mercHpPerCon` × (CON − 10); DEX speed coins). Equip by the engine's equip rule.

## Squads (`squad(seed, level, mode)`)
- **random**: recruits seed×100+1…4, ordered by the average `from` rank of their equipped abilities (lowest at rank 1). No cleverness.
- **designed**: the best 4 of a pool of 12 recruits (seed×100+1…12, a superset of random's) at their best ranks: every 4-merc set × every rank order (495 × 24) scored by `teamScore`, a reasonable player's read of the cards:
  - each merc: 3 × the share of its equipped abilities usable from its rank + 0.25 × its best expected attack from there (coins × ½ × power × hits × area) + 0.5 per ally-support ability (max 2); −4 if it can neither attack, heal nor support from there;
  - rank 1: +1.5 per tank tool (Taunting, Guarded, Braced, Riposte, self shield; max 2) + (max HP − 30) / 6, +0.5 if it can attack from rank 1, else −2; rank 2: +0.5 for a tank tool, + (max HP − 30) / 12;
  - +3 if anyone can heal an ally from its rank (+0.5 for a second healer).

## Enemy system v1 (`enemies.mjs`, design-v1.md)
- **Level math, measured:** `levelTable()` runs `mercAt` over 300 seeds per level 1–12: M(L) = expected 100%-power hit with the merc's best equipped attack's coins (heads chance by LUK, STR increase); mercHP(L) = mean max HP. `H(L) = K.hp × M(L)` (foe standard HP), `F(L) = K.dmg × mercHP(L)` (foe standard hit), foe speed = role speed + `K.speedPerLv` × (L − 1). All constants in `K` (`setK`, lab `k.<name>=`).
- **Foe** = `buildFoe(L, role, { family, star, mods, kits, r, noStun, rank })`: HP = H × role HP weight × star HP; hit unit = F × role dmg weight × star dmg; heal/shield unit = `K.heal` × H; abilities = the role's kit converted by `foeAbility` (merc `power` → fixed `dmg` = power × hit unit, clamped to `K.maxHit` × mercHP; heal/shield fixed; DoT `pot` = `K.dot` × hit unit; status `chance` = `K.chance`, Stun `K.stunChance`; `stressK` = × `K.stress`; AI weight/rule/when by what the ability does) + **Flail**, an any-rank weak fallback used only when no other attack works, that steps toward its ranks.
- **Kits:** `'fixed'` (`ROLES[role].fixed[kind]`) or `'dealt'` (2–4 from `ROLES[role].pools[kind]`: one main attack covering the role's ranks, the role's setup/payoff/heal, then random, low stars likelier). Human roles draw on merc skills (`abilities.mjs`), monster roles on `FOE_SKILLS` (Horror, Swarm, Venom, Undeath, Brute, Summoning, Hunt) in the same format.
- **Families** (`FAMILIES`): kind (human/monster), allowed roles, `def`, `resists`, one twist (hooks or a stat).
- **Stars** (`K.stars`): HP, damage, mod count, reward. **Mods** (`MODS`, 19): tags, price (threat multiplier), `make(ctx)` → stats + hooks. `dealMods` obeys E8 (≤ 1 per tag among dmg/heal/aura/tempo, tempo + dmg only from 4★, Relentless 5★/boss only, auras only on a carrier in ranks 1–3); a final `caps` mod clamps defense ≤ 60% and resists ≤ 80% (never immune).
- **Packs:** `buildPack(L, budget, r, { family, packs: 'rules'|'random', stars, kits })`: roles bought from a threat budget (`threat` = role t × √(star HP × star dmg) × mod prices). Rules: ≥ 2 roles, ≤ 1 healer, ≤ 1 Horror, ≤ 1 stunner (later foes built without Stun), a Marker comes with a Payoff (bought together), Fodder never alone, every foe placed inside its ranks. 'random': any role, no rules (placement by mean rank only). A star the budget can't buy steps down.
- **Bosses:** `buildBoss(L, mech, o)` → `{ foes, boss }`: super frame (size 2, 2 actions, HP = `K.bossHp` × 4 × H, Stun resist + a landed Stun becomes Slowed half the time, last stand: can't drop below 1 HP before round `K.lastStand` ends, intents shown) + one mechanic: `countdown` (Doom on every merc every `K.doomEvery` rounds, counter logged, intent shown), `summoner` (raises Fodder; adds crumble with it), `core` (sits at 3–4 behind two Guards, a Guard guards it each round, a lost wall regrows weaker every `K.wallEvery` rounds), `phase` (66% / 33%: cleanses, Raging, gains a sweep), `crew` (crew load a Big Shot: 4 crew-rounds → shown all-merc hit; calls crew), `breaker` (pull 2 / push 2 attacks), `hostage` (Seize: the merc is HELD and crushed each round until the boss takes 20% of its HP or 3 rounds pass), `mirror` (a merc weapon skill's kit at boss scale), `super` (frame only), `regular` (a 5★ Brute with 3 mods, no frame).
- **Quest:** `buildQuest(L, nFights, { seed, family, boss, ... })` → `{ family, fights, boss, all }` (`all` = foe lists for `runQuestM`).
