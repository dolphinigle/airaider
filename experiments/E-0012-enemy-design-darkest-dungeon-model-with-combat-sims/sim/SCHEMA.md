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

## Round 2 (2026-10-23): the new baseline (`round2-brief.md` "Adopt" items 1-10) + options for R1-R5
Where this section and the text above differ, this section wins. Defaults are the baseline; options are off unless named. Raw baseline runs: `raw/r2-*.txt`.

**Baseline rules (defaults)**
1. **M′ foe-HP basis** (`enemies.mjs levelTable`): M(L) = max over equipped attacks of coins × heads chance (LUK) × STR increase × power × hits; `power` already carries the pre-rolled mods (`withMods`), so mods are not multiplied again (x123's `Mprime` did: ≈ 3-5% high). `M0(L)` keeps the round-1 coins-only basis. **K.hp 2.5 → 2.6**, which reproduces x123's calibrated foe HP (2.5 × its M′) within ±2% at Lv 1-10. `lab table` prints M′ and M0.
2. **C4 caps on the final number** (engine `capOf`, `damageOf`, `rnd`): every foe → merc hit is capped at `P.capHit` 0.4 (untelegraphed) or `P.capShown` 0.5 (the foe's shown intent) of the **target's own max HP**, after STR/more/less, mods and auras, Mark/`moreVs`/Exposed/Staggered, defense and crit; rounding never exceeds it. Riposte and hook hits (`api.hit` from a foe: Volatile, mechanic hits) obey the untelegraphed cap; DoT ticks are not hits. **Telegraphed hits never crit.** The old base clamp in `foeAbility` (`K.maxHit` × average merc HP) is gone. A foe action is *telegraphed* when it comes from `u.intent`/`u.intent2` (`foeChoose` returns `shown: true`; event `use.shown`; log "(shown)").
3. **Foe area and status pricing** (`foeAbility`, `areaFactor`): an area attack deals at most **`K.areaTotal` = 1.4 standard hits in total** over the targets it can reach: per-target power = min(power, 1.4 / reach), reach = ranks it covers (all, max 4) · 2 (pair) · 1 + 2×splash (arc) · 1 + splash (bounce) · Σchain (chain). A status's scalar (DoT pot) = `K.dot` × hit unit × the **per-target power after that split** (power 1 for a no-damage carrier). E.g. Fireball (0.5 to ranks 1-3) → 0.47 per target + Burn 0.16 F; Blight Cloud stays 0.25. Mechanic ults (`big: true`) are outside the area rule.
4. **Stars** `K.stars` 1★ 1/1 · 2★ HP 1.1 dmg 1.15 · 3★ 1.15/1.15 +1 mod · 4★ 1.25/1.15 +2 · 5★ 1.3/1.15 +3. **Threat is multiplicative**: `def.threat` = role t × star HP × star dmg × Π mod prices; `threatOf(role, star)` uses `K.modPrice` 1.18 per mod before mods are dealt. **Reward = threat** (× Treasure's 2); `K.stars[].reward` is gone.
5. **Mods**: prices = x4/x4-verify measured HP-lost threat (Hasted 1.27, Brutal 1.29, Armored 1.14, Warded 1.16, Regenerating 1.15, Vampiric 1.13, Volatile 1.4, Commander 1.26, Mender 1.17, Bulwark 1.25, Riposting 1.32, Steadfast 1.0, Dreadful 1.0, Enraged 1.2, Charging 1.18, Relentless 1.9, Treasure 1.0). **Cut** (`cut: true`, never dealt, still buildable by name): Executioner, Splitting. **Relentless boss-only** (`bossOnly`). Riposting 25% hit; Volatile ½ hit. **Mod effects scale on the 1★ body** (`make(ctx)`: `ctx.hit` = F × role dmg weight, `ctx.H` = H × role HP weight, `ctx.starDmg`): Regenerating 10% of 1★ HP, Vampiric heals ½ the damage ÷ star dmg, Mender 15% of the ally's 1★ HP, Charging/Riposting/Volatile on the 1★ hit. ≤ 1 dmg mod (tag rule). Dealing is **blind** (never reads the squad). Charging's blow is `big`, shows `u.countdown`, and is interrupted by a landed stun.
6. **Boss frame**: `K.lastStand` 0 and `K.bossStunConvert` 0 (both still options). A 2-action intents foe plans **both** actions at round start: `u.intent` (next) and `u.intent2` (second); using the first moves the second up; the board shows both ("intends X → A, then intends Y") and `[Doom in n]` from **`u.countdown = { in, ab }`** (countdown: Doom; crew: Big Shot by load/crew; Charging mod). **A landed stun** costs the stunned action's intent and **interrupts** the remaining shown big move (`isBigIntent`: `ab.big`, or ≥ 30% single / ≥ 20% area of the average living merc's max HP); also for 1-action foes (a stunned Charging foe loses its blow). Countdown period fixed: Doom every `K.doomEvery` rounds (was every +1). **One escort budget**: every mechanic uses `K.escort` 1.5; core walls and crew are paid from it (`payFrom` scales their HP so their threat sums to it; summoner and mirror lose the 1-escort exception). Boss HP and escort scale with the squad-size budget (`budgetFor(o.mercs)/K.budget`). Boss defs carry `level`.
7. **Removal ≠ punishment**: a `held` merc is skipped by every target set (foe and ally, single and area) and takes no damage (`hit()` returns 0); the hostage's crush is removed (hold length unchanged: R3). `held` resets each fight.
8. **Pack builder** (`buildPack(L, budget, r, opts)`): budget defaults to **`budgetFor(opts.mercs ?? 4)` = `K.budget` × (mercs/4)^1.5**; every pick, the first included, fits budget + slack (slack = 0.09 × budget, = 0.35 at 4); a Marker and a Payoff come only as a pair (either brings the other); ≥ 2 roles only when budget ≥ 2; Fodder alone only when nothing else fits; if nothing fits, the family's cheapest non-pair role alone. Rule packs with mixed stars can exceed the budget a little (dealt mod prices vary around `K.modPrice`: p95 4.55 at budget 4). `buildQuest` passes `opts.mercs`.
9. **`foeLandRule: 'mercSaves'`** honours the stun-proof window (a StunResist merc is not stunned with chance `P.stunResist`), like 'fixed'.
10. **Heuristic reads mechanic state** (`policy.mjs` `context`, `answers`; `P.readMech` true, false = round-1 reading): every shown intent (single and area, a boss's second action) adds its expected damage (capped, no crit) to the target mercs' incoming, **replacing** the flat guess for that foe (no double count); countdowns due next round add 0.7×. `answers`: +6 × share covered for a heal/shield that keeps a merc above a shown hit that would drop it; Guarded vs single shown hits; Braced; Taunting to pull a single shown hit; killing or stunning (interrupt) the user of a shown big move: + its total damage (lethal ×2) × land chance. With nothing shown the heuristic is unchanged (regular 1★ fights are identical, paired). Measured at Lv 5, n=600 paired, on vs off: countdown +3, hostage +1, super −1, phase −2, crew −3 (±~3): the read helps where pre-saving is the answer, and costs tempo where the answer is killing the crew, which the countdown read does not credit.

**Options (off by default)**
- **Landing** `P.landRule`: `'chance'` (default, `statusBaseChance` − resist) · **`'flip'`** (= `'skillFlip'`, D-0069: skill-level coins, heads ≥ `P.landHeads` 1 or 2, then resist rolls if `resistAfterFlip`) · **`'coscale'`** (DD: `coBase` 0.85 + `coPerSkill` 0.05 × skill level − (resist + `coResistPerLvl` 0.05 × (foe level − 1) + `coResistPerStar` 0.05 × (star − 1)); on-level 1★ ≈ 67-70% at Lv 1-10 measured over designed squads' debuffs; +5 per level the merc outranks the foe, −5 per foe star) · `'attackHeads'`. `E.landChance(f, src, t, k, ab)` is the expected chance (policies use it); `E.tail` exported.
- **Support** `P.support` (a support card = `E.isSupport`: neither damages nor heals, targets ally/self; 96 merc cards). Every policy plays the same rule.
  - `'quick'`: one support card per round for the whole squad, before a merc's main action (`legalActions` adds `{ ..., quick: true }` while `f.quickRound !== f.round`; `act` plays it and hands the same merc its main action, no turn end between, so self-buffs stay fresh). `'quickTank'`: quick only for `E.isTankCard` (Taunting, Guarded, or a shield).
  - `'rider'`: at `mercUnit`, each equipped support card becomes an attack (`E.toRider`): same name, skill (coins), `from`, cd, uses and costs; power = `P.riderPower` 0.7 × its skill's basic attack power (the merc's own first 0-cd attack in that skill, else 1.0); target = that attack's reach as a single target (else foe ranks 1-2 from ranks 1-2, any rank from 3-4); the support part rides in `ab.allies` (its original target, statuses, self, shield, stressHeal, specials) and is applied after the hit with the same flip. Target sets = foe set × ally set (`ts.ally`, `E.actionSets`). `'hybrid'`: the same structure at a flat `P.hybridPower` 0.5. Loadouts are equipped before conversion, so every rule plays the same cards.
  - Heuristic: takes the best quick action whose score (+0.5 back for a cooldown) is positive, else its main action; rider scores add the support part's score. Naive: the first quick card (equip order, first target) whenever the squad's quick is free; with riders, its first ready rider card on the front-most foe, else its first 0-cd attack. Rollout: quick choices are the heuristic's; rollouts pick the main action.
- **Heal metering** `P.healMeter`: `'none'` (default, cards as written) · `'cooldown'` (every ally heal without cd or uses gets cd 1) · `'size'` (ally heals lose their cd, heal × `P.healSize` 0.6). Applied at `mercUnit` (`E.cardRules`).
- **Quest chain** `P.chain` = N (lab `chain=N`): the same units run N quests (`metrics.runChainM`); between quests `E.betweenQuests`: downed rise at `riseHp`, `chainHeal` 0.5 of the missing HP returns, stress −`chainStress` 10, per-quest uses refill, Resolved/Breakdown clears when stress < 100 (re-rolls at the next 100; the 100-stress model above is the threshold effect). Lab: quest% counts every attempted quest; the `chain` line gives whole chains won and per link reached / won / stress at end.
- **Squad size** lab `mercs=k`: the designed squad's first k mercs, pack budget `budgetFor(k)`, boss HP and escort scaled the same.
- lab header now prints land rule, support, heals, chain, rest; T7 line adds `held` (% of fights with a held turn).

**Engine/API changes in brief**: `mercUnit` applies `cardRules`; `foeUnit` carries `level`, `star`, foe threat counts area by reach; `targetSets` skips held units; `damageOf(f, u, ab, t, base, crit, shown, noCap)`; `expectedDamage(..., shown)` folds crit then caps; `useAbility(..., o)` (`shown`, `quick`, `sub` + `fr` for riders); events `use` gain `quick`, `shown`; `foeChoose` returns `shown`; `isBigIntent`, `capOf`, `landChance`, `isSupport`, `isTankCard`, `quickOK`, `toRider`, `cardRules`, `actionSets`, `betweenQuests` exported. `enemies.mjs` exports `M0`, `areaFactor`, `budgetFor`.

**Baseline at the defaults** (heuristic, designed squad, 3 rule packs at 1★ + random boss, n=600, seeds 1-600; `raw/r2-baseline-L*.txt`): quest 69 / 76 / 86 % (±4) at Lv 1 / 5 / 10; boss when reached 70 / 77 / 86; regular win 99.4 / 99.7 / 99.9; regular HP lost 18 / 18 / 16 %; rounds regular 3.5 / boss 7.0-7.4; spike 0.7-0.8 %, lock 0, slog 0.8-1.6 % of all fights (boss fights alone 3-6 %), round-1 down 0, held 2.3 %. T4 heuristic − naive +17 / +49 / +61; T5 designed − random +28 / +26 / +24.

## Round 3 (2026-10-23): the decided rules as defaults + DD-aligned math and encounter-builder options
Where this section and the text above differ, this section wins. The designer delegated rulings R1-R12 to Claude ("for all the decisions pls just decide yourself"); the decided rules below are the defaults, options are off unless named. New files: **`skin.mjs`** (Q4 menu hooks), **`skillsets.mjs`** (WEAPON/MAGIC sets, so the engine needn't import abilities.mjs). Raw runs: `raw/r3b-*.txt`.

**Decided rules (defaults)**
1. **R6 cap order** (`P.capOrder` `'r3'`; `'final'` = round 2). Foe → merc damage = offensive multipliers (crit, STR, deal more/less, conditional specials, mods and auras, the star already in `dmg`, `takenMore` statuses Exposed/Mark/Staggered/Shocked) → **cap** vs the target's own max HP (0.4 untelegraphed / 0.5 telegraphed, telegraphed never crits) → the target's **defense** (defense % − Sundered, Braced via `S.takenLess`, `takenMore` hooks such as Bulwark) → shields absorb in `hit()`. Engine: `offenseOf`, `defenseOf`, `damageOf`, `expectedDamage`; statuses: `takenMore`, `takenLess` (`takenMult` = both). Check: a 30-dmg shown hit on a 36-HP merc deals 18 plain, 13.5 Braced, 9.4 Braced + 30% armor ('final': 18 / 18 / 15.7).
2. **R4 heals** `P.healMeter` `'size'`, `P.healSize` 0.8: every ally heal ×0.8 and no cooldown; Dark's stress price stays.
3. **R3 support rides on the merc's OWN attack** (`P.support` `'rider'`; `'riderSkill'` = round 2's skill-basic rider). Each equipped pure support card (`isSupport`: no damage, no heal, targets ally/self) becomes the merc's best 0-cd weapon-or-magic attack (`engine.ownAttack`: any it knows; best = coins × power × hits × area weight among those usable from a rank the card is used from, else the best overall) at `P.riderPower` 0.7 × its power: its reach, area, hits, type and **skill** (so its coins); `from` = card ∩ attack ranks; the card's cd, uses, costs and name stay; the support part rides in `ab.allies` with the same flip. A merc with no weapon/magic attack keeps the pure card (0 of 300 Lv 5 mercs: every recruit has one). Naive plays the same rule.
4. **Readability card rules** (x8/r2) are the card set: `abilities.mjs` `setCards('readable')` at load rebuilds `ABILITIES` from fresh conversions with `CARD_RULES` reachSoft (0-cd any-rank single from the back ≤ 100%, 0-cd area ≤ 140% total), front (0-cd from rank 1 reaching only foe 1-2: +20%), taunt (Taunting + Braced 30%), exposed (Mark = a tag with pot 0 + Exposed at Mark's old size); `P.dotShare` 0.25. Human foes draw on these cards (as in round 2). **`ABILITIES_RAW`** keeps the E-0007 numbers; `levelTable()` reads them (`mercAt(..., { raw: true })`), so the foe basis stays R1's calibrated one. `setCards('raw')` restores the old cards; `exp/x8-overrides.mjs` must not be applied on top of the readable set (its exposed rule is not idempotent).
5. **R12 role speeds** (Lv 1, + `K.speedPerLv` 0.29 a level): Skirmisher 6 with HP 0.6 (t 0.85 → 0.73, × its HP change), Striker/Caster/Horror/Healer 4, Marker 5, Bruiser 4, Guard 3, Brute 2, Fodder 5 (Payoff, Summoner 4). Speed changes are not re-priced in `t` (estimate).
6. **R7 boss**: `K.bossHp` 1.15 → **1.5** packs, **`K.bossDmg` 0.75** on every boss action (kit, extras, ults, its riposte; `regular` mech's abilities too; not escorts). Calibration (`raw/r3b-cal-*.txt`, seeds 1-600, paired): the bossHp 1.15 / bossDmg 1 boss under the round-3 rules wins 74 / 76 / 81% when reached at Lv 1/5/10 (mean 77); bossHp 1.5 with bossDmg 0.7 / 0.8 / 0.9 → 73/80/87, 66/73/80, 62/65/74; 0.75 interpolates to the same mean. Boss fights lengthen from 5.5-6.1 to 6.6-7.0 rounds; boss-fight slogs 2.2-2.8% of boss fights (all fights 0.6-0.8%).
7. **R5 boss frame** as round 2 (size 2, both actions shown, a landed stun interrupts the shown big move, no last stand, one escort budget). **R9**: `P.payoffShown` true: a payoff (`isPayoff`: `moreVs` Mark or `pick: 'marked'`) aimed at a Marked merc is planned at round start as the foe's intent (shown: capShown, no crit, the heuristic reads it); an unshown payoff never picks a Marked merc (it hits someone else or picks another move).
8. **Mods** (x4/r4): ≤ 1 dmg mod (tag rule, as before); **Regenerating heals 10% of H(L)** (the level unit, `ctx.Hl`), never of the role's pool; **big bodies** (`dealMods(..., { big })`: HP weight ≥ 2, the `regular` boss) get ≤ 1 sustain-or-defense mod (tags heal/def) and never Vampiric or Riposting.
9. **Dealer fixes** (`K.dealer` `'r3'`, r5; dealt kits and bestiary designs; fixed kits unchanged): deal to the **slot** (`o.slot` = the ranks the foe stands in; every card usable there; Flail stays the fallback), **2-3 cards**, **one main attack** (0-cd, single target if any, never a stunner; a payoff role's payoff) **sized to the role** (`sizeMain`: power × hits = 1, one role hit; area mains keep the area rule), the role's setup / heal / (Guard) guard-or-taunt card comes with it, no heals on Bruisers, no self-heal on a Guard without a taunt (an ally heal that can target itself counts), **no stars or mods on Fodder** (`buildFoe` forces 1★, `threatOf('Fodder', s)` = 1★).
10. **E-0011 recruit bug fixed** (`mercs.fixRecruit`): a weapon/magic skill whose first pre-rolled ability is not a 0-cd damaging card (E-0011 tested the power column for any '%': Holy Shield Ally, Dark Heal, Cauterize Wounds, Shield Self …: 10.4% of weapon/magic skill rolls, Lv 3 offers included) gets the first later 0-cd attack of its five swapped into slot 1, else a 0-cd attack of the skill (low stars likelier, separate rng). `info.recruitFix` counts the fixes. M′ moves < 1% (4.92 → 4.96 at Lv 1, 9.03 → 9.09 at Lv 5, 14.99 → 15.00 at Lv 10).
11. **Pack builder fixes** (Claude's, for every roster): a Marker/Payoff pair is one pick (each half weighs ½, either brings the other); a unit is added only if the line stays placeable in some order (`placement`: mean-rank order, else any permutation); a 'free' pack spends ≥ `minFill` 0.8 of its budget or re-rolls (the fullest of 60 tries wins; round 2 had 6.7% of packs under 0.8). Corpses never count for the win, are never ally targets, and auto-picks skip them.

**DD-aligned math option** (`enemies.DD_MATH`, lab `math=dd`; research/dd-encounters-and-math.md A.4-A.5; off by default, **uncalibrated**): `K.hpSlope` 0.025 (H(L) = K.hp × M′(L) × (1 + hpSlope (L − 1)): the level slope on foe HP) with `K.dmgPerLv` 0 (foe hit a flat 0.25 of merc HP); `K.hpClass` per-role HP weights by DD size class (Fodder 0.5, Skirmisher 0.6, back-liners 0.7, Summoner 0.8, Payoff 1.2, Bruiser 1.7, Guard 1.9, Brute 3.5 ≈ 1.2-1.6 / 4-4.4 / 8 merc attacks; `roleT` scales each role's threat with its HP weight); `K.bossHp` 2; `P.healCap` 0.2 (a merc's ally heal heals ≤ 20% of the target's max HP, area heals ≤ 10%). Any part can be set alone (`k.hpSlope=`, `k.hpClass` via code, `healCap=`). Orientation run (`raw/r3b-dd-L*.txt`, n=300, seeds 601-900): quest 51 / 55 / 53% at Lv 1/5/10 (flat), regular fights 3.7 → 4.6 rounds, boss 8.2-10.3 rounds with 8-21% boss slogs: it needs its own K.hp / K.dmg / bossDmg calibration before any comparison.

**Encounter-builder options** (`buildQuest` / `buildPack` opts; lab flags; principles from research B.4-B.5)
- **Entries.** The builder buys *entries*: a role of the family (`roster: 'generated'`, default) or a fixed bestiary design (`roster: 'bestiary'`). An entry's price is its role's threat (`threatOf`); stars and mods vary per encounter.
- **`bodies`**: `'free'` (default, round 2: buy until the budget is spent) or **N** = exactly N units (a size-2 unit is one body, two ranks). How the budget is filled without rescaling stats: picks lean toward budget/N per body (weight 1 / (0.25 + |t − budget/N|): heavy roles and size-2 units first), then stars close the gap one step at a time (lowest star first, never Fodder) while the total stays ≤ budget + slack; the best of 300 tries in [0.9 × budget, budget + slack] wins. Per fight: `bodies: [3, 3, 'free']`. At budget 4: bodies 3 → 101% of budget, mostly 2-3★ units with mods; bodies 2 → 102%, often a Brute or 4-5★.
- **`pacing`**: `[m1, m2, m3]` budget multipliers per regular fight (e.g. `[0.75, 0.75, 1]` = two hallway fights + a room, DD's ~2/3 hall fights at 3 ranks).
- **`families`** 1 | 2: 2 = the native family + one guest from `GUESTS` (Bandits: Cult/Beasts, Cult: Undead/Bandits, Undead: Cult/Constructs, Beasts: Bandits/Undead, Constructs: Undead/Cult), ≤ 1 guest unit per pack, never half of a Marker/Payoff pair; the guest keeps its own family's defense and twist; the boss stays native.
- **`roster: 'bestiary'`** (`bestiary(family, { rosterN = min(6, roles), rosterSeed = 1 })`): DD's fixed monster list. Per family N designs built ONCE (cached, independent of quest seeds): role + home slot + a slot-legal kit dealt by the r3 dealer (preferring cards usable across the role's ranks) + a fixed name (`Bandit Brawler`, `Bone Warden` …). A design's ranks = its role's ranks where every card works; the roster covers rank 1 and rank 4 (a design is swapped in if not). Encounters are drawn from the designs by budget, like roles. Lab `roster` prints them.
- **`mash: true`** (`mashTable(family, { mashK = 12, mashSeed = 1 })`): DD's hand-authored encounter table, built ONCE per family from its bestiary and then fixed: half **hall** groups (3 bodies at 0.75 × the 4-merc budget), half **room** groups (budget fill at 1.0), each with a weight 1-3 and fixed stars and mods (1★ unless `stars`). A fight draws by weight from the hall pool when its pacing multiplier is < 0.9, else the room pool (`drawMash`). Lab `mash` prints the tables.
- **`memory: k`**: never the same pack signature (family + entries + stars) or mash group as either of the last k fights.
- **`corpses`** (`P.corpses`, `P.corpseRounds` 2): a killed foe leaves a corpse (1 HP, its size, never acts, no hooks) that holds its ranks until hit or 2 rounds pass; corpses never count for the win, foes can't target them with ally cards, auto-picks skip them, killing one is no kill (no onKill effects, no heuristic kill bonus). Area attacks hit them, as in DD.
- **Builder line**: every pack carries `pack.line` (family + guest · source/kind · budget (× pacing) · bodies / ranks · threat (% of budget) · units with stars, mods, guests · stunners · mash group); `lab fight` prints it as `builder:`; `lab quest` adds a `packs` line (mean bodies, ranks, threat, fill).

**Skin-lab hooks** (`skin.mjs`, lab `skin lvl= seed= [json]`): `kitShape(def)` → the foe's kit shape: slot `main` (the dealer's main attack) + up to 2 `secondary`, each with a **menu of 3 slot-legal options of equal engine price**: `damage` slots vary the damage type and flavor rider (`FLAVORS`: Physical, Physical+Bleed, Fire+Burn, Frost+Chilled, Lightning+Shocked, Chaos+Poison, Chaos+Weakened; option 0 = as dealt) with the power solved so the price matches; `debuff` slots (no damage, a flavor status) swap the status with the landing chance solved to equal price (only swaps that fit 30-90%); `function` slots (heal, guard, buff, setup, summon) keep the mechanic and offer 3 flavor tags only. Function parts (Stun, Mark, stress, specials, cd, targeting) are identical across options. Price model (`abPrice`, estimates): per-target power after the area rule × hits × reach + riders × K.chance (DoT K.dot × 3 × 0.8 × power; Weakened/Exposed 0.3, Shocked/Blinded 0.25, Chilled 0.2, Slowed 0.15 per target). `packMenus(pack)`; **`reprice(def, picks)`** rebuilds the foe from the picks (one per slot), re-sizes any damaging pick to its slot price (so off-menu flavors come out at the engine's number) and returns the def, threat (unchanged: the role frame prices the foe) and a per-slot price check. `def.kitSrc` (merc-format kit) and `def.slot` feed it.

**Lab**: new flags `capOrder`, `payoffShown`, `corpses`, `healCap` (any P key), `bodies`, `pacing`, `families`, `roster`, `rosterN`, `rosterSeed`, `mash`, `mashK`, `mashSeed`, `memory`, `math=dd`, `cards=raw|readable`; new commands `skin`, `roster`, `mash`; the header prints a `round 3:` line.

**Baseline at the defaults** (heuristic, designed squad, 3 rule packs at 1★ + random boss, n=600, fresh seeds 601-1200; `raw/r3b-base-L*.txt`, `raw/r3b-base-off-L*.txt`; ± 95%):
| | Lv 1 | Lv 5 | Lv 10 | target |
|---|---|---|---|---|
| quest | 69 ±4 | 79 ±3 | 79 ±3 | 60-80 |
| boss when reached | 72 | 81 | 80 | 70-85 |
| regular win | 98.7 | 99.0 | 99.5 | 93-99 (R10: accept ~99) |
| regular HP lost | 21% | 21% | 20% | 15-35 |
| rounds regular / boss | 3.5 / 6.6 | 3.6 / 6.7 | 3.7 / 7.0 | 3-5 / 6-10 |
| spike / lock / slog / r1 down (all fights) | 0.9 / 0 / 0.8 / 0 | 1.5 / 0 / 0.6 / 0 | 1.4 / 0 / 0.7 / 0 | < 5 / < 1 / < 2 / ~0 |
| T4 heuristic − naive | +21 ±5 | +53 ±5 | +59 ±5 | ≥ 30 |
| T5 designed − random | +31 ±5 | +24 ±5 | +17 ±5 | ≥ 15 |
| T6 2 under / 2 over | – / 99 | 23 / 97 | 47 / 90 | ≤ ½ on-level / ≥ 90 |
Packs: 3.7 bodies, 4.0 ranks, 95-96% of budget. Fails plainly: T4 at Lv 1 (+21), T6 2-under at Lv 10 (47% > 39.5%); quest at Lv 5/10 sits at the top edge (79%); the round-2 baseline was 69 / 76 / 86 (K.dmg unchanged since: no re-calibration of K.hp / K.dmg was done for the round-3 rules).
