# v4 build notes

Claude's running notes for the v4 build. Design truth is docs/design/; the build contract is ARCHITECTURE.md.

## Status

- **Step 0 (foundation) done, 2026-10-24:** npm package, seeded RNG, params.ts, the full type vocabulary (types.ts: GameState, Unit, Ability, HitMod, Effect, Command, Choice, GameEvent), engine skeleton (index.ts: newGame / step / choices with a skirmish STUB: placeholder units, swap / pass / retreat only, foes just watch), CLI (new / show / do / auto / play, save at saves/cli.json), minimal React shell, vitest smoke tests.
- **Data port done, 2026-10-24** (src/engine/data/, test/data.test.ts): all 267 merc abilities (abilities.ts, from baseline.ts = E-0007 verbatim), ability mods (abilityMods.ts), foes (foes.ts: roles, families, foe skills, D-0206 mods, kit dealer, bestiary, pack builder, boss frame), merc generator (mercgen.ts, traits.ts), injuries (injuries.ts), and one run-time passive resolver for the engine (hooks.ts `unitHooks(unit)`). No types.ts additions were needed.
- **Fight engine done, 2026-10-24:** src/engine/fight/ (core, statuses, damage, targeting, resolve, turns, choices, setup, hooks, sample). Tests: test/fight.test.ts.
- **Step 1 playable skirmish, 2026-10-24:** the fight runs on the real data (all 267 merc abilities and all 96 foe roster abilities resolve; foe mods, auras, start tokens, Riposting, shields, the boss's two shown actions and the crew rule all live). `newGame({ seed, level 1-10, size 3|4, family, kind hallway|room|boss })`; after a fight: the next fight of any kind with the same squad (HP, stress, injuries, Death's Door, deaths carry) or a new squad. CLI: full screen (lines, statuses with names, intents, gun load, the acting merc's kit with mods and why a card is out), one line per event, `new` flags, `info`, `auto` policy (src/cli/policy.ts). Tests: test/smoke.test.ts (150 auto fights, carry, per-ability harness test/harness.ts). Played 3 fights by hand through the CLI (hallway win, boss retreat, carried into a hallway).
- **GUI fight screen, 2026-10-24** (src/web/): DD-style stage (CSS corridor, torches, vignette), sprites from the manifest with family tints and emoji fallback, HP/shield/stress/status chips, Death's Door / injury / corpse looks, turn-order strip, bottom panel (acting merc, 4 ability buttons, Swap / Pass / Retreat, target card with the engine preview), event playback (lunge, flash and shake, floating numbers, coin row, status pops, slides, fades) at 1× / 2× / instant with skip, collapsible log, start and after-fight screens, localStorage save with export/import. Played whole fights by clicking in playwright.
- **Playtest fixes, 2026-10-24:** 10 fights by hand, 8 bugs fixed with regression tests (test/playtest.test.ts, notes test/playtest-step1.md).
- **Step 0-1 final check, 2026-10-24:** typecheck clean, 80/80 tests, build OK; 30 CLI auto fights (levels 1-10, hallway/room/boss, all 5 families, 3 and 4 mercs) all ended cleanly, no errors, longest 13 rounds (23 W / 7 L, every loss a boss); fresh GUI screenshot test/screens/final-check.png, no page errors.

**How to run** (in v4/):
- Text UI: `npm run -s cli -- new --seed 7 --level 3 --kind boss --family Undead --size 4`, then `npm run -s cli -- show | do <id or number...> | auto [n] | info`, or `npm run -s cli -- play` (interactive). Save: saves/cli.json (`--save path` for another).
- GUI: `npm run gui` → http://localhost:5174 (stop it by port). `npm run build` → dist/.
- Checks: `npm run typecheck`, `npm test`.

**Known gaps** (rulings wanted: test/playtest-step1.md "Bugs and questions left"):
- Corpses can switch the boss crew rule off (fresh crew need a free rank); pushes move corpses; the engine picks a merc's "step either" direction; no formation setup before a fight; Regen on Death's Door re-downs every turn (+15 stress to all, an injury).
- Bosses get no mods (no star), so Relentless / Echoing never appear.
- Hallways and rooms are short and safe with 4 mercs; foes often act first; stress barely matters (no stress-dealing foe met).
- Retreat on a merc's own turn comes after its poison tick; monster boss casters hit Physical; Shield Ally's line doesn't name the ally.
- GUI: statuses during playback are approximate (snap right at the end); the panel shows the acting merc's final rank during playback.
- Skipped ability mods (abilityMods.ts `SKIPPED_MODS`); `usesQuest` counted per fight until the quest layer exists.
- **Next:** Step 2 (see docs/NOW.md).

## Working calls

- Fight round cap 30 rounds, then a loss (E-0012 had 20; v4 bosses run longer with no HP back between fights). params `roundCap`.
- A unit holds one token entry per (kind, tier): `{ kind, plus, copies, idle }`; base and plus tiers each cap at 3.
- Plus-tier sizes follow statuses.md's table; where it gives none: Fire/Physical/... Vulnerability+ and Festering+ −100%, Grievous+ −75%, Empowered+ +75%, Keen+ = certain crit.
- Default copies/turns where neither a card nor D-0204 F2 gives one: Dodge 1, Ward 1, type Vulnerabilities 2, Festering 2, Grievous 2, Deathward 1, Empowered / Lingering / Echo 1; Leech, Steeled, Frostguard 3 turns, Vengeful 1 (E-0017 F17–F20).
- A stack's potency is stored already cut by the holder's Defense (+ DoT resistance for ailments) at landing, rounded up (D-0178 "then resistance cuts the potency").
- Debuff and Stun resistance cap 75% before the post-stun bonus (E-0017 migration constants row).
- At 100 stress, each stress point of a further stress hit costs 1% of max HP (D-0150's "+15 stress → 15% of max HP"). On Death's Door it does nothing: no HP is left and only hits injure (D-0165 → D-0173).
- Ability schema splits the hit's number changes (`HitMod`: payoffs, executes, per-status bonuses, Stealth power) from what happens to units (`Effect`: statuses, heals, shields, moves, cleanse, burst, cash-in, on-kill, cooldowns, extra turns, stress, summons). Support riders are `Ability.rider` (D-0121 → D-0173).
- Foe mods are names on the unit (`'Brutal+'` = plus tier); the fight engine resolves them from a mod table, not from ability data.
- Physical Vulnerability emoji ⚔⬇ (statuses.md gives 🩸⬇ to Festering).
- vitest runs with minWorkers 1 (vitest 2 otherwise defaults min workers above `--maxWorkers=2` on this 4-core box).

### Data port (2026-10-24)

What the engine reads: `ABILITIES` / `ability(id)` (merc cards, card rules already applied), `generateMerc` / `generateSquad` (ready Units: mods, bloodline, riders, equip done), `buildPack(rng, { level, kind: 'hallway'|'room'|'boss', family?, avoid? })` → `{ units, slots, sig, text }`, `unitHooks(unit)` for every run-time passive (foe mods + family, merc traits, injuries; fight-start hooks are applied by the engine at fight start; build-time effects are already in the Unit's numbers).

- Ability numbers are E-0007's as written; E-0012's round-3 reach-budget and front-premium card tuning is not applied (in neither design/ nor migration.md). The taunt card rule is (Taunt N turns + N Block, migration.md constants).
- The ally-heal rule (×0.8, no cooldown, D-0121 → D-0173) is baked into `ABILITIES`; the engine must not apply `P.allyHealMult` again. Foe kits draw on `BASE_ABILITIES` (cards as written, E-0012 applied the rule to mercs only).
- D-0204 F11 Marked payoffs: Dark's Shadow Bolt and Animal Companion's Pet Attack, Mid Range deal 50% more to a Marked foe; Warfare's Order Armor Break gives Physical Vulnerability+ instead of the base tier to a Marked foe.
- Wounded Fury gives Strength+ (F8's Raging → Strength+, extended to the fourth Raging card).
- Frostguard's `potency` on a merc card is the Chilled share (0.25, flipped at cast). On foe cards, riposte / frostguard `potency` and stack / heal / shield `flat` are flat numbers.
- Flavor-only effect text (Smite, Close Shot, Pet Attack Short Range) is dropped; no `text` effects.
- Regen stacks use `of: 'heal100'`; Poison All Foes `of: 'flip100'` (migration rule 2).
- Ability mod sizes: element, self-move, target-move +10% more; status mods ⌈10%⌉×3 (F29); debuff mods (Debuffing split into one mod per debuff, Heavy, Stunning) −50% power; ally-buff and Purifying −50% heal on heal cards; Regenerating −30% heal + a Regen instance; Guarding a shield of 10% of the card's power; Vampiric heals 10% of damage; Empathic 30%; Executing / Triage / Desperate up to +30%; Opportunist +15%; Crushing +20% vs a shielded foe (its "armored" half dropped); Reckless +15%; Ponderous / Fraught / Blood Price / Transfusion +20%; Measured +30% and +1 cd; Double Strike 15%; Lingering, Lasting, Self-blessing +2 cd.
- Ability mod pick without AI: an offer of 10 fitting commons + each fitting rare on a 25% flip, then random within family limits. Counts: E-0004 halfstar odds by skill star.
- Skipped ability mods (no rule to hang them on yet): Opening Blow, Fresh, Haunted, Serene, Comforting, Remedial, Wild, Unsteady, Unique, Splitting (both). See abilityMods.ts `SKIPPED_MODS`.
- Family Defense, one 25% step each way: Bandits Physical +/Lightning −, Cult Chaos +/Physical −, Undead Chaos +/Fire − (F32: its old Poison resist; one step, not an immunity), Beasts Frost +/Fire −, Constructs Physical +/Lightning −. Undead keep Stun +25%, Beasts +1 speed and 25% more vs a Bleeding merc, Constructs −1 speed, Cult hits add 2 stress.
- Foe level math uses E-0012's measured table (merc best hit M(L), merc HP, Lv 1-12) hard-coded in foes.ts `LEVEL_TABLE`.
- D-0206 mod prices: E-0012's where the mod existed (Brutal 1.29, Enraged 1.2, Armored 1.14, Spellproof 1.16, Riposting 1.32, Hasted 1.27, Commander 1.26, Dreadful 1.0, Stubborn = Steadfast 1.0, Relentless 1.9); guesses for the rest (Deadly 1.12, Hexing 1.1, Piercing 1.08, Knocking 1.06, Murky 1.1, Hulking 1.25, Unshakable 1.05, Immovable 1.02, Shielded 1.15, Elusive / Bracing 1.05, Sealed 1.03, Primed 1.06, Ominous 1.12, Echoing 1.2) and every + tier (about base + 0.8 × its bonus). Pack budgeting before mods uses P.stars[].threat.
- Mod rule details: Dreadful counts as its own kind (at most 1); Fodder is never dealt mods but may carry rule markers ('Crew'); "big body" = role HP weight ≥ 2 (Brute) or a boss.
- Bosses: always the killable-source rule (E-0012 'crew'): a size-2 boss at ranks 3-4 ('Loaded Gun') behind 2 crew Fodder ('Crew', Swarm Nibble) whose HP is paid from the one escort budget (1.5); crew load 4 per Big Shot (1.65 foe hits on every merc, shown), a fresh crew every 3 rounds below 2. Boss kit: the Striker (human) / Caster (monster) fixed kit without stuns, every damaging card resized to a regular-size action (single target: one standard hit; area: P.foeAreaTotal in total). Boss actions are regular-size hits (D-0117, D-0203 → D-0205), so P.bossDmg (0.8) is not applied.
- Packs: the shape comes first, then the budget is matched (enemies.md): hallways exactly 3 bodies (aim 90%-109% of 0.85 budget), rooms 4 filled ranks (aim ≥ 80%); a pick may overshoot when the shape needs it, so 3-merc packs run about 1.12× (hallway) / 1.2× (room) their budget on average (the cheapest legal lines); stars keep budget for the bodies still to come; each pack may borrow ≤ 1 unit from one of its family's E-0012 guest families (picked per pack); one-per-pack caps on healer, stress dealer (Horror), stunner, Guard, Marker, Payoff, Summoner; Marker and Payoff come as a pair.
- D-0207 Grievous on foes: Undeath's Death Knell gives 1 Grievous.
- Foe cards drop Dark's stress price; uses per quest become uses per fight at half (rounded up, E-0012); foe kits skip cards that need a merc flip (cash-ins, bloodline / any-element breath).
- Foe constants not in params.ts live in foes.ts `FOE_K` (escort, Big Shot, crew numbers, pack slack, min fill, roster size): move them to params.ts when they get tuned.
- Merc traits are stored as names in `Unit.mods` (Unit has no trait slot); `unitHooks` picks the table by side. Tough / Frail (max HP) and Stubborn / Fickle (Debuff resistance) are applied at generation, the rest through hooks.
- Skill levels: starting battle skills = merc level (D-0175: both reach Lv 2 at the first level up); the Lv 3 skill starts at 1 and gains 2 a level until it meets merc level; cap 10. The Lv 3 skill is the offer's first (AI stand-in).
- Trait odds shift with merc star: weight × 1.15^((merc★ − 1)(trait★ − 1)), each star's weight split evenly over its traits (mercs.md odds are per star); body ends lean by top stat (STR → Strong, CON → Tough, DEX → Skinny).
- Deep Gash starts each fight with a Bleed of ⌈5% max HP⌉ × 3.
- Support riders are set by mercgen per merc: the rider's `skill` becomes its attack's skill (its coins); `from` stays the support card's, the attack joins from `rider.atkFrom`; where it can't (wrong rank or no foe in reach) the card is played as its support part alone (supersedes "usable where both work", which contradicted D-0121's purpose). The attack's effects and hit mods are not carried (E-0012 R3).
- Merc weapon style: from the first equipped attack's skill (magic → mage), else the merc's weapon skill, else unarmed.

### Fight engine (2026-10-24)

- Run-time passives come from one resolver, `H(u)` (fight/hooks.ts), set to the data port's `unitHooks` in index.ts; build-time mod effects (Hulking, Armored, Spellproof, Stubborn, Immovable, Hasted, Deadly, Relentless) are baked by the pack builder and never re-applied (supersedes "resolves them from a mod table" above).
- A stack's "actual hit" (E-0017 rule 2) = the hit after the attacker's multipliers, before the cap and the target's Defense; then Defense (+ DoT) cuts it once. Multi-hit: the sum of its hits on that target; a dodged or missed target gets none.
- States tick at the end of each holder turn; one gained during the holder's own turn skips that tick, so "N turns" covers its next N turns.
- Token expiry counts at the holder's turn start: a token untouched for 3 turns goes at the start of the 4th. ⏱ tokens lose one copy at each turn start, after stacks tick; Deathward never expires.
- Action tokens (Strength, Weak, Keen, Blessed/Cursed, Empowered, Lingering, Echo) are read and spent at the action's start, so a token gained during it stays.
- Block, Vulnerable and Dodge are spent at the first hit on that target in the action. Dodge is spent whether or not it dodges. A dodge voids the whole action on that target, hits and effects.
- A Cursed foe's miss is rolled once per attack and covers every target. Blessed on a foe does nothing (foes don't flip) and is not spent.
- Shocked adds only to a hit still above 0 after Chilled; a riposte is a direct hit and cashes Shocked; `hurt` effects don't.
- Guarded redirects single-target attacks only; area attacks hit everyone.
- Riposte answers each attacking action that connects, even for 0 damage, but not while Stunned. A merc flips the giving card's coins × its share. A foe card's Riposte potency is a flat number; Riposting is a share of the main hit, once a round. A riposte spends no tokens.
- DoT ticks and bursts hit shields first (a shield is HP above HP). Stress-overflow HP loss skips shields and is not a direct hit.
- A hit fully absorbed by a shield on Death's Door is no injury. Cracked Ribs cuts max HP the moment it is gained.
- Corpses have Defense 0 and take no statuses. Mercs may single-target them (auto-picks skip them). Clearing a corpse is no kill.
- Out-of-control turns (100 stress) run automatically, so that merc's turn offers no retreat: 25% freeze, else its highest-power usable 0-cd equipped attack on a random target.
- Cooldowns tick once a round after the unit's last turn; cd N = out for N rounds (E-0012). `usesQuest` is counted per fight until the quest layer tracks it.
- executeBelow never executes a boss. Speed coins use LUK and Ominous only; no tokens spent.
- Merc heal and shield caps (15%, area half) apply to every merc heal or shield, self included; ally ×0.8 is baked into the cards (data port).
- A merc's own `step` moves even while Grappled (willing), but never past a pinned neighbour (Grappled, or 100% Move resistance); a pinned ally can't be swapped (D-0205).
- Boss crew rule (D-0117): load is added at round start per living crew; a loaded gun replaces the boss's first shown action with the big move and resets the load (a stun cancels the shot, load still spent); a fresh crew joins at the front every 3 rounds.
- Foe AI = E-0012 foeChoose: weighted pick (weight 0 never picked), fallbacks only when nothing else; the boss rule's ability is left to the rule.
- Retreat's +20 stress is left to the quest layer; the fight just ends with 'retreat'.

### Step 1 integration (2026-10-24)

- Skirmish packs are budgeted for the starting squad size even after deaths (attrition is the point); the last two pack signatures are avoided.
- Retreat in skirmish adds P.stressRetreat to every living merc, capped at 100 with no HP loss (retreat brings no new injuries, quests.md).
- A skirmish loss by the round cap leaves the squad standing; it may fight on.
- Same-named foes get letters (Bone Brawler A, B), summons and fresh crew included.
- Shown intents follow Taunt / Stealth the moment they land (the intent is retargeted and the change is announced), so what is shown is what will happen.
- Intents are announced after the boss rule has loaded the gun, so the log matches the screen.
- A single-target preview against a Guarded foe shows the damage on the guard and names it.
- A non-damaging card never offers a corpse as its target (a corpse is only worth a hit).
- Re-guarding the same ward with the same guard refreshes it quietly.
- Stack wear-off is an event (`status` expired), after the tick's damage.

### Audit fixes (2026-10-24)

- A stun that cancels a boss's shown big move is the move its stunned turn loses; its other shown action still happens (D-0117).
- Cooldowns tick once a round per unit (`cdRound`); a cooldown paid on an extra turn after that tick is stored without the +1, so cd N is still N rounds out.
- Push / pull land on the unit the hit actually struck (the guard when it took it); a dodge by the guard voids them. The land % preview names the guard too.
- Stealth survives the action that gave it (the Stealth card's own rider hit); any later damage ends it as before (D-0204 F15).
- Any-element hits: one choice per element (Command `element`); out-of-control turns pick the target's weakest Defense.
- Potent and Lingering fit only damaging cards that inflict a status, and rewrite only the statuses put on the foes hit (self-drawbacks and ally buffs stay). Cooldown-priced mods (Lingering, Measured, Lasting, Self-blessing) don't fit limited-use cards (E-0007). A weapon / magic skill's first ability never takes a cooldown-adding mod (D-0104).
- Temperate / Greedy are a separate more/less stress hook (`stressTakenMore`), multiplied on top of Fever's increased (D-0082).
- Foes carry `baseHp` / `baseHit` (the 1★ body at its level); Shielded and Riposting read them.
- Merc names are unique within a squad (a taken name is re-drawn from the same pool).
- Open, for the designer: Relentless and Echoing (bosses only) can't appear, since bosses have no star and so are dealt no mods, and the boss frame already acts twice. Needs a ruling on how a boss gets mods.

### GUI (2026-10-24)

- Playback patches a display copy of the battlefield from event fields only (HP, shield, stress, statuses, ranks, deaths) and snaps to the real state when the events run out or on skip; a fresh fight winds HP and shields back over its opening events so foe openers play out.
- The fallen fade where they stood; the line closes up at the next turn (the engine closed it already).
- Each merc turn arms its first usable ability (DD style); hover an ability to light targets and see the preview, click a lit unit to act; a unit with several choices (rider ally, element) opens a picker.
- Ability button icon is read from the card's data (heal, cleanse, status, area hit, buff…), the skill as a corner badge: display only.
- Retreat takes a second click to confirm.
- Save = GameState JSON in localStorage `airaider.v4.save` after every step; prefs (speed, log, start options) in `airaider.v4.prefs`.

### Playtest fixes (2026-10-24, test/playtest-step1.md)

- Summoners call their own family's 1★ Fodder (the bestiary's, else a Rabble with the swarm card) at the pack's level; the pack carries the template (`Pack.templates`). A summon card is unusable with no template or no free rank, so the foe AI never wastes a turn on it.
- Boss crew: load is added before a fresh crew joins (E-0012's order), so the new crew loads from the next round.
- The fight ends after the whole action resolves (an area hit that kills the last foe still lands on the rest; self effects still happen; then Victory).
- Fight-start shields (Zealous, Shielded) are announced as events.
- A Haste / Slow copy is spent at a turn start only once it has set a turn order (one gained mid-round waits for the next round's order).
- Cleanse-only support riders offer only allies with a bad status (one pick when none has any): no dead choices.
- Previews: shield range (`ChoicePreview.shield`), heal capped at missing HP, a Gamble card notes "all heads or all tails". Event text names vulnerabilities in full; resist lines say the land chance ("it had 65% to land").
