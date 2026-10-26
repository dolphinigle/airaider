# v4 build notes

Claude's running notes for the v4 build. Design truth is docs/design/; the build contract is ARCHITECTURE.md.

## Status

**How to play (for the designer)**, in `v4/`:
1. `npm install` (once), then `npm run gui`, and open http://localhost:5174. Ctrl-C stops it.
2. On the start screen, click **New campaign** (pick a seed, or keep 42). The campaign is the game: a Darkest Dungeon-style town (the buildings, a to-do line, "!" marks what needs you), the weekly Notice Board, pick a squad (3 mercs, 4 from Prestige III) and its order, then the road: fights, skill checks, a reckoning at the end, and back to town for the week's actions (rest, Infirmary, Tavern, Training Hall level ups, recruiting, Forge, Merchant). "Leave town" ends the week. **Skirmish** is a single fight for trying out the combat.
3. **AI text** (quest cards, road lines, foe names, recruits, kits) comes from `gpt-6-luna` through a local proxy that `npm run gui` starts. It reads `OPENAI_API_KEY` from `../.env` or `~/.airaider/openai.env`. It costs about a tenth of a cent per week. Text still waiting on the AI pulses, then switches when the answer lands. **To pick the writer**, use the ✍ AI text choice: **Off / Luna / Sonnet / Haiku** (four buttons on the start screen, a small ✍ menu in the campaign's top bar). The choice is remembered. **Sonnet** (D-0211) writes the same text on your Claude subscription through the local `claude` CLI, which must be installed and logged in (the proxy looks in `~/.local/bin/claude`, then PATH). It is slower: about 8–12 s a call, 2 at a time, so a new week's text takes about half a minute to land. **Haiku** (D-0275) runs the same way on the same subscription and is the cheapest (about a tenth of Sonnet's list price), 3 at a time. Text mode: add `--ai --provider sonnet` (or `haiku`) to any CLI command. With no key or no network, the game plays on its built-in fallback text, which is plainer and repeats more. Seeds play slightly differently with AI on, because the AI picks recruit skills and foe flavor.
4. **Saves** are kept automatically in the browser's localStorage after every step, one campaign and one skirmish. Use Export / Import save on the start screen to keep a run or move it. The text version (`npm run -s cli -- play`, below) saves to `saves/cli.json`.
5. **Known rough edges:** stress still piles up over long runs: the auto-player has mercs at 90–100 stress by about week 17 and starts taking weeks off. Every sprite is a placeholder, and AI images are not made yet. During fight playback the status chips are approximate, and they settle when the turn ends. A fight can end on the 30-round cap, which counts as a loss. The AI sometimes writes clichés or repeats a name or title, uses an odd emoji, or names a foe from the pack before a rebuild. The auto-equip can drop cards like Smite. The first load is one big 565 kB bundle.

- **Sonnet provider (D-0211), 2026-10-25:** a second AI text provider, switchable (GUI off / Luna / Sonnet; CLI `--provider sonnet`); `src/ai/claude.ts` runs `claude -p` on the subscription, 2 at a time; the proxy serves both; the call log records provider, model, cost `subscription` with `listUsd`. Typecheck clean, 163/163 tests (offline; test/ai-sonnet.test.ts). Smoke: a new campaign with `--ai --provider sonnet` (seed 42, 6 calls, all ok, ~35 s, list $0.09) and one quest call through the proxy (ok, 12 s). Owed: the side-by-side read of Luna and Sonnet text for the designer (D-0211).
- **Sonnet vs Luna read (D-0211), 2026-10-25:** seed 31 × 3 weeks + 6 recruits (seed 1) per provider, 28 calls each; test/sonnet-vs-luna.md. Luna: closer to the callout voice, ~5 s median, 28/28 ok. Sonnet: more specific situations, longer prose-like run lines, ~12 s median, 26 ok / 2 partial. Fixed a run-prompt bug Sonnet hit ({m} allowed only in pass/fail now said so). The designer picks the default.
- **Pre-play final check, 2026-10-25:** typecheck clean, 159/159 tests, build OK (the >500 kB chunk warning only). `auto --weeks 20` with no AI on seeds 5, 19 and 77: all 60 weeks ended, no crash, no stuck week, no deaths. Seed 5 went 16 W / 3 R / 1 week off. Seed 19 went 14 W / 5 R / 1 off. Seed 77 went 14 W / 3 R / 3 off: by weeks 17–20, 4 of its 5 mercs sat at 58–100 stress, so the policy rested.

- **Step 0 (foundation) done, 2026-10-24:** npm package, seeded RNG, params.ts, the full type vocabulary (types.ts: GameState, Unit, Ability, HitMod, Effect, Command, Choice, GameEvent), engine skeleton (index.ts: newGame / step / choices with a skirmish STUB: placeholder units, swap / pass / retreat only, foes just watch), CLI (new / show / do / auto / play, save at saves/cli.json), minimal React shell, vitest smoke tests.
- **Data port done, 2026-10-24** (src/engine/data/, test/data.test.ts): all 267 merc abilities (abilities.ts, from baseline.ts = E-0007 verbatim), ability mods (abilityMods.ts), foes (foes.ts: roles, families, foe skills, D-0206 mods, kit dealer, bestiary, pack builder, boss frame), merc generator (mercgen.ts, traits.ts), injuries (injuries.ts), and one run-time passive resolver for the engine (hooks.ts `unitHooks(unit)`). No types.ts additions were needed.
- **Fight engine done, 2026-10-24:** src/engine/fight/ (core, statuses, damage, targeting, resolve, turns, choices, setup, hooks, sample). Tests: test/fight.test.ts.
- **Step 1 playable skirmish, 2026-10-24:** the fight runs on the real data (all 267 merc abilities and all 96 foe roster abilities resolve; foe mods, auras, start tokens, Riposting, shields, the boss's two shown actions and the crew rule all live). `newGame({ seed, level 1-10, size 3|4, family, kind hallway|room|boss })`; after a fight: the next fight of any kind with the same squad (HP, stress, injuries, Death's Door, deaths carry) or a new squad. CLI: full screen (lines, statuses with names, intents, gun load, the acting merc's kit with mods and why a card is out), one line per event, `new` flags, `info`, `auto` policy (src/cli/policy.ts). Tests: test/smoke.test.ts (150 auto fights, carry, per-ability harness test/harness.ts). Played 3 fights by hand through the CLI (hallway win, boss retreat, carried into a hallway).
- **GUI fight screen, 2026-10-24** (src/web/): DD-style stage (CSS corridor, torches, vignette), sprites from the manifest with family tints and emoji fallback, HP/shield/stress/status chips, Death's Door / injury / corpse looks, turn-order strip, bottom panel (acting merc, 4 ability buttons, Swap / Pass / Retreat, target card with the engine preview), event playback (lunge, flash and shake, floating numbers, coin row, status pops, slides, fades) at 1× / 2× / instant with skip, collapsible log, start and after-fight screens, localStorage save with export/import. Played whole fights by clicking in playwright.
- **Playtest fixes, 2026-10-24:** 10 fights by hand, 8 bugs fixed with regression tests (test/playtest.test.ts, notes test/playtest-step1.md).
- **Step 0-1 final check, 2026-10-24:** typecheck clean, 80/80 tests, build OK; 30 CLI auto fights (levels 1-10, hallway/room/boss, all 5 families, 3 and 4 mercs) all ended cleanly, no errors, longest 13 rounds (23 W / 7 L, every loss a boss); fresh GUI screenshot test/screens/final-check.png, no page errors.

- **Step 2 quest loop, 2026-10-25:** campaign mode (`newGame({ seed, mode: 'campaign' })`): starters, the weekly board with reserve and expiry, deed quests, value budgets with tickets pinned to nodes, the squad pick and formation, the quest runner (fights, checks, ??? reveal, carry-over, retreat between nodes and in fights, wipe), merc and skill XP, free level ups with the Lv 3 / Lv 5 skill picks, rest for non-goers, the free ticket after the first quest, a shop-phase placeholder. Fallback text in src/engine/text/. CLI screens for every campaign phase. Step-1 playtest fixes A1–A5. Tests: test/campaign.test.ts. Played 3 weeks by hand (seed 42: 3 wins, Lv 3 picks).

- **Step 3 base and economy, 2026-10-25:** every building as a list with levels for gold (≤ the Prestige tier): Notice Board, Barracks (beds), Recruiting Hall, Infirmary, Tavern, Merchant, Forge, Mine, Training Hall (src/engine/base/). Week actions (rest, Infirmary, Tavern with slots), level ups paid at the Training Hall, the player's equip, recruit and material tickets (pull → wait → hire / buy), kits (forge with rolled mods, locker of 4, hone, mods through hooks: data/kitmods.ts), the Merchant's weekly stock, the Mine, currencies (hone, star-up), Company Prestige tiers with deeds and Legendary gold-only tiers. CLI: the base, each building, merc screens, Prestige. Tests: test/base.test.ts. Played 8 weeks by hand (seed 7: Prestige III by week 7, a Medium deed quest won in week 8).

- **Steps 2–3 audit fixes, 2026-10-25:** 4 audit findings and the playtest's clear open bugs fixed with tests (test/audit-step3.test.ts); played 3 weeks on seed 21 through the CLI (a week-1 wipe, the short-handed recovery, a win).

- **Steps 2–3 final check, 2026-10-25:** typecheck clean, 147/147 tests, build OK. CLI: `auto --weeks 15` on seeds 3, 7, 11, 21, 42: no errors, no stuck week (58 quests: 24 W / 31 R / 3 wipes; the wipes recovered through the Merchant's free plain ticket). GUI: one full week by clicking in playwright (seed 7: town, board, embark, fight, Survival check, fight, Quest Complete, a level up, a Merchant buy, a recruit pull and hire, leave town, week 2), screenshots test/screens/final-*.png, no page errors. Fixed: stale HP in town after a quest, engine keys in ability text (`targetShielded`), the auto policy for whole weeks (test/campaign-auto.test.ts).

- **Steps 2–3 playtest, 2026-10-25:** 13 weeks by hand on seed 11 + 4 on seed 23 through the CLI (17 quests: 14 W / 3 R, 1 death). 6 bugs fixed with tests (test/playtest-step3.test.ts); notes, economy findings and designer questions in test/playtest-step2-3.md.

- **Step 4 AI text, 2026-10-25:** the engine records AI text requests (quest cards, run lines with foe names and flavor picks, recruits with the skill switch, materials, kits) and checks the orchestrator's `aiText` answers field by field (engine/text/ai.ts); the orchestrator in src/ai/ (one prompt file per call, gpt-6-luna, strict JSON schema, Node and proxy transports, call log), the proxy server/main.ts (3211), `npm run gui` starts both; CLI `--ai`, `ailog`, `recruits`; GUI hook in App.tsx (toggle). Tests: test/ai.test.ts. Played 3 + 2 weeks with AI (seeds 47, 58), a forge, the GUI end to end through the proxy; recruit switch comparison in test/recruit-switch.md. Spend for the whole step about $0.03.

- **Step 4 prompt fixes and GUI AI text, 2026-10-25:** every prompt reworked after a context-free verifier and a prose read of five AI campaigns (test/prose-step4.md, `cli prompts` re-renders them to test/prompts/); the GUI shows AI text on every surface (quest cards, road, checks, results, recruits, mercs, materials, kits, foe names) with a pending pulse, the ✍ toggle, and a pull reveal that waits for its recruit (src/web/text-ai.tsx).

- **Step 4 final check, 2026-10-25:** typecheck clean, 156/156 tests (offline, no AI calls), build OK (one >500 kB chunk warning). CLI `auto --weeks 4 --ai` on seed 64: no crash, 25 calls all ok ($0.0057; 3 W / 1 R). Offline run (an invalid `OPENAI_API_KEY`; note `env -u` alone does not hide the key, `loadKey` also reads ../.env): 25 calls, every one a clean fallback, $0, the same weeks (gold, stress, outcomes) on fallback text. Whole step per saves/ai-calls.jsonl: 347 calls (318 ok, 4 partial, 25 fallback), 142k in / 126k out tokens, **$0.077** (includes the parallel agents' and the GUI's calls).

**How to run** (in v4/):
- Text UI: `npm run -s cli -- new --seed 7 --level 3 --kind boss --family Undead --size 4`, then `npm run -s cli -- show | do <id or number...> | auto [n] | info`, or `npm run -s cli -- play` (interactive). Save: saves/cli.json (`--save path` for another).
- AI text: add `--ai` to any CLI command (`--provider luna|sonnet|haiku`, luna by default; `--recruit-skills ai|engine`); `ailog [--full] [--provider haiku]` reads the call log; `prompts [--seed 7]` re-renders one prompt of each kind. GUI: `npm run gui` starts the proxy too; the 🧾 button beside the ✍ AI choice (top bar, start screen) opens the AI log: every call from `saves/ai-calls.jsonl` (GUI, CLI and labs; or only this page's), calls in flight, totals, each prompt and raw answer (designer 2026-10-26, as v3's AI ledger; the proxy serves `GET /ai/log?n=`).
- Campaign: `npm run -s cli -- new --mode campaign --seed 7`, then the same `show` / `do` / `play`; `auto --weeks 15` lets the policy play whole weeks (a summary line per week; `--quiet false` for every event). GUI: New campaign on the start screen.
- GUI: `npm run gui` → http://localhost:5174 (stop it by port). `npm run build` → dist/.
- Checks: `npm run typecheck`, `npm test`.

**Known gaps** (rulings wanted: test/playtest-step1.md "Bugs and questions left"):
- Corpses can switch the boss crew rule off (fresh crew need a free rank); pushes move corpses; the engine picks a merc's "step either" direction; no formation setup before a fight; Regen on Death's Door re-downs every turn (+15 stress to all, an injury).
- Bosses get no mods (no star), so Relentless / Echoing never appear.
- Hallways and rooms are short and safe with 4 mercs; foes often act first; stress barely matters (no stress-dealing foe met).
- Retreat on a merc's own turn comes after its poison tick; monster boss casters hit Physical; Shield Ally's line doesn't name the ally.
- GUI: statuses during playback are approximate (snap right at the end); the panel shows the acting merc's final rank during playback.
- Skipped ability mods (abilityMods.ts `SKIPPED_MODS`); `usesQuest` counted per fight until the quest layer exists.
- **Step 2 gaps** (closed by step 3): recruiting, Prestige purchase, the Infirmary and Tavern, the player's equip.
- **Step 3 gaps:** kit mods left out of the pool (no rule to hang them on yet): Masterwork's once-a-fight re-flip, Healing's "on allies with a negative status", Protective's overheal-to-shield, Flexible's 8% act twice, Translucent's Dodge below 25% HP, Warded's stack potency, bad-token land chance and Debuff-cap mods; Inflexible's "armored" half (shielded foes only). Currencies left out: Kit Mod Reroll, Ability Reroll, Skill Swap, Seed Reroll (very rare endgame items, D-0152). A currency does not count against the quest's value budget yet. The GUI has the base only as far as the other agent's screens go.
- **Step 3 finding (for the designer): stress outruns recovery.** A rough sensible-player bot (tests' policy, retreats at danger) spirals by week 12 in 4 of 6 seeds: mercs hit 100 stress, refuse quests, weeks get skipped, no gold for the Tavern. Stress sources over 4 × 12 weeks: being downed and allies downed (10 + 15 each) ≈ 35%, foe stress hits ≈ 28%, retreats ≈ 25%, crits ≈ 6%. Rest −8 a week can't keep up, and the Tavern costs about a week's early income per merc. By hand (seed 7) the company stayed afloat 8 weeks but ended with 2 of 5 mercs at 100. E-0013 C2 assumed about 1 breakdown per 10 weeks; the engine gives far more. Candidates: downed stress, rest size, the Tavern price, the early roster. A balance-pass item, not tuned here.
- **Final-check gaps (steps 2–3):** the auto policy (a rough player) still spirals on stress in most seeds by week 8–12 (mercs at 92–100, many retreats; the stress finding above). Every check pass with Thievery reads "picks the lock in a few breaths": one fallback line per skill outcome until step 4's AI text. Starters can roll three magic-first mercs (seed 42): the sprite lookup now prefers a weapon skill, and mages wear their element's tint (step 4 GUI polish). A GUI fight played by "first lit foe" clicks can hit the 30-round cap against a healer (falls back as a retreat, no XP). Closed in step 4's GUI polish: `forgePreview`, `Campaign.endedFight`, the GUI using `skillLabel`. Still open: the auto-equip rule drops cards like Smite (design question); test/playtest-step2-3.md Q1–Q6.
- **Step 4 gaps:** the +1★ rebuild rolls a different pack, so a fight line written at departure can name a foe no longer there (an engine pack-builder question); trait clichés (Greedy "counts every coin"), a few sticky orders and titles ("Break in and bring them home!", "<word> Below"), foe names echoing role words ("Bandit Mender"), skill skins repeating across mercs ("Rimecraft" twice in one roster, seed 64); the model sometimes adds its own emoji to check lines and picks odd scene emoji (🌫 renders as a block, 🪦 on a rescue); with AI on, the recruit-skill switch (`ai`, the default) and the foe flavor picks change play, so a seed plays out slightly differently than offline (the rng stream itself is untouched); the recruit-switch comparison is a first read (test/recruit-switch.md), the designer's call is owed; images (D-0209) not generated; the bundle is one 545 kB chunk.
- **Designer rulings D-0215 / D-0216, 2026-10-25:** Move Ally is a no-rider support card (`Ability.noRider`: both rider conversions skip it; steps either way, the player picks, + 2 Strength; details note "no attack"); the Mine is the material pull screen (engine `mineChoices`: pull / buy / let go + upgrade; the Forge keeps forge and hone; CLI Mine shows tickets, the waiting materials and the next dig; GUI Mine in the Recruiting Hall's layout, the Mine's sign and "!" and a to-do line for tickets to pull; the auto-player visits the Mine before the Forge). Tests: test/fixes.test.ts (Move Ally), test/base.test.ts (the Mine).
- **Playtest of D-0215/D-0216 (2026-10-25, CLI seed 23 + GUI, test/screens/mine-*.png, moveally-*.png):** fixed: a merc card that flips nothing (Move Ally) no longer shows coins in its choice preview (choices.ts uses resolve's `needsFlip`, like details); the fight's target picker draws over neighbouring units (`.unit.picking`) and never splits a bracket in its shared head ("Move Ally" / "(step fwd) → X"); the details note drops its decision id.
- **Ability mods shown (D-0219), 2026-10-25:** every mod by name with what it changes on that card, in words with numbers (`modDetails`; mod texts rewritten from engine shorthand, e.g. Ice (was Frosty) "deals Frost instead of Physical; 10% more damage", Quick "cooldown 2 → 1"); GUI: ✦n badge on fight buttons, names on equipped sheet slots, ✦n on known / recruit entries, mod lines in the fight tooltip, the details panel (Mods row), level-up reveals and skill-pick cards, mod lines in every sheet hover title; CLI: mod lines on the merc screen, `info` and details (`Mod:`), braces stay on choice lines. Unrevealed abilities stay ??? so their mods stay hidden. Family names display as "Debuffing (Weak)". Also: effect targets in short descriptions read in words ("other allies", not `otherAllies`). Tests: test/mods.test.ts. Screens: test/screens/mods-*.png.
- **Next:** Step 5 (see docs/NOW.md).

## Working calls

- D-0218 display: a coin breakdown reads "CHA 11 + Holy 2 = 13 coins", two attributes "avg(DEX 12, STR 9) = 11 + Dual Wield 2 = 13 coins, kit cap 14"; over the cap "… = 17, kit cap 14: 14 coins". A battle skill the merc has not learned (a Lv 3 pick's first card) now flips its own attributes at Lv 0 in previews (was STR); Generic stays STR.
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
- Ability mod sizes: element, self-move, target-move +10% more; status mods ⌈10%⌉×3 (F29); debuff mods (one per debuff: Weakening, Exposing, Cursing, Slowing, Festering, Marking, Sundering; Knockback, Stunning) −50% power; ally-buff and Purifying −50% heal on heal cards; Regenerating −30% heal + a Regen instance; Shielding a shield of 10% of the card's power; Vampiric heals 10% of damage; Sharing 30%; Executing / Triage / Desperate up to +30%; Exploiting +15%; Shieldbreaker +20% vs a shielded foe (its "armored" half dropped); Reckless +15%; Lumbering / Harrowing / Blood magic / Transfusion +20%; Patient +30% and +1 cd; Repeating 15%; Lingering, Lasting, Self-buffing +2 cd. Mod names per D-0279 (old names resolve through `MOD_RENAMED`).
- Ability mod pick without AI: an offer of 10 fitting commons + each fitting rare on a 25% flip, then random within family limits. Counts: E-0004 halfstar odds by skill star.
- Skipped ability mods (no rule to hang them on yet): Opening Blow, Fresh, Haunted, Serene, Comforting, Remedial, Wild, Unsteady, Unique, Splitting (both). See abilityMods.ts `SKIPPED_MODS`.
- Family Defense, one 25% step each way: Bandits Physical +/Lightning −, Cult Chaos +/Physical −, Undead Chaos +/Fire − (F32: its old Poison resist; one step, not an immunity), Beasts Frost +/Fire −, Constructs Physical +/Lightning −. Undead keep Stun +25%, Beasts +1 speed and 25% more vs a Bleeding merc, Constructs −1 speed, Cult hits add 2 stress.
- Foe level math: foe HP from E-0012's measured merc best hit M(L) (Lv 1-12, foes.ts `LEVEL_TABLE`); foe hit = 0.22 × the merc HP of the level at its expected CON, (30 + 3 × (L − 1)) × (1 + 10% × 0.45 × (L − 1)) (D-0217, working P.mercExpectedConPerLevel; data/hp.ts `expectedMercHp`), also the fallback for a foe card with no flat damage and the HP of the estimate dummies.
- Merc max HP (D-0213, data/hp.ts, `baseMaxHp`): (30 + 3 × (level − 1)) × (1 + 10% per CON from 10) × (1 + traits) × (1 + kit and injury increases), rounded up once, min 1. `rebuild` recomputes it on level up, kit, injury and star-up changes; current HP moves by the max-HP difference (a gain is added, a drop never downs a standing merc).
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
- Potent and Lingering fit only damaging cards that inflict a status, and rewrite only the statuses put on the foes hit (self-drawbacks and ally buffs stay). Cooldown-priced mods (Lingering, Patient, Lasting, Self-buffing) don't fit limited-use cards (E-0007). A weapon / magic skill's first ability never takes a cooldown-adding mod (D-0104).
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

### Step 2: the quest loop (2026-10-25)

Step-1 playtest fixes:
- Boss crew: with no free rank, a fresh crew replaces the backmost corpse (dragged aside, the crew takes its slot), so corpses can't switch the boss rule off.
- Regen on Death's Door: a tick group that starts on Death's Door and ends at 0 HP is one hit on the door (one injury, D-0196): no new downing, no downed stress to anyone.
- A merc's "step either" card (self step or ally step): one choice per direction the mover can go (`Command.dir`); foes still pick their best.
- A merc whose Regen or ailments would tick pauses at its turn start (`FightState.pendingStart`): `begin` (stacks tick) or retreat. Mercs at 100 stress don't pause (no retreat on out-of-control turns). The GUI shows a "Begin turn" button.
- A support card's use line names its ally ("→ foe + ally").
- `usesQuest` counts on `Unit.questUses`, reset at departure; skirmish never resets it within a squad (a squad's run = one quest).

Campaign:
- Squads of 3 until Prestige II; from Prestige II every quest takes 4 (D-0236), and the board deals one Short, one Medium, one Long (D-0245).
- Quest stars by tier, Long's gate (Lv ≥ 4 or ≥ 3★) and its odds, ticket drop rates, recruit share, ticket floor and the 75% cap: E-0013 C2 numbers (P.camp).
- A quest star scales its packs' budget ×1.1 per star above 1★ (1★ = the base budget); pack foe stars stay 'mix' by level. A check fail's "+1★" rebuilds the next fight's pack one quest-star higher (packs are built at departure, unseen).
- Gold split: floor(gold / nodes) a node, the remainder on the last. A node's gold is found when the node is done (fight won, check passed or failed); a check's gold pass pays the share again. Gold paid × (1 + squad increased quest gold: CHA 1%/point from 10 summed, Greedy +10%, Temperate −10%).
- Tickets: a boss ticket on the boss node, any other on a random non-boss node. Material trait count 1 + floor(rand × (1 + star/2)), cap 4. A wipe loses the tickets found.
- Check outcomes: equal odds per side; a reveal pass only when a later ??? exists; buff tokens Strength, Block, Dodge, Blessed, Keen, Haste (1 copy each goer); debuff tokens Weak, Vulnerable, Cursed, Slow (1 copy each foe). A failed check adds +5 stress to the picked merc unless its outcome is the +15 stress. The hurt fail can put the merc on Death's Door (injury, downed stress) like any HP loss.
- Check skills come from the place (a list of places, each with 5-6 fitting check and checkable battle skills). Check skills start at Lv 1, gain skill XP like battle skills, cap at merc level. Ties for the best chance go to the front-most goer.
- A fight lost to the round cap (squad standing) ends the quest as a retreat.
- Retreat's +20 stress is a plain add capped at 100 (no Fever, no HP overflow), as in skirmish.
- The Long quest end stress (+10) comes on a win only.
- Merc XP only on a win, to living goers. Skill XP: every skill +70 on a win, battle skills +10 per won fight, the checked skill +10 (all outcomes, D-0160); × skill star (0.625 + ★/8) × increased XP (INT 3%/point, Chaste/Lustful) × the below-level penalty × 2 catch-up when the skill is below the level the merc's XP has earned (so the first quest's level up lifts both battle skills to Lv 2, D-0175). Thresholds E-0010 (100, 200, 200, 300 …).
- Level up: free and pressed by the player in the week or shop phase (step 3 puts it in the Training Hall); at Lv 3 / Lv 5 the choice is the skill (1 of 3, pre-rolled at recruitment with stars and abilities: `generateMerc({ offers: true })`); the new skill starts at Lv 1. The equip is re-done by the auto rule after each level up. Kit level follows merc level until the Forge.
- Starters: one random slot is the 4★; the 1★–2★ slots re-roll until two starters can act from rank 1 or 2.
- Rest: −8 stress for every living merc that didn't go (Quiet +25%, Gregarious −25%), applied when the quest ends (or at once when the week has no quest).
- Deed quests: tiers II–III count any win, so no quest is singled out; from IV a deed quest replaces a random board slot when none was offered in the last 2 weeks; it takes the slot's level or the deed's (Lv 5 boss for V). Deed IV accepts Medium or Long; VII–X want ≥ 2★.
- The squad between nodes: free reorder (adjacent swaps); after a fight the formation is as the fight left it.


### Step 3: the base and economy (2026-10-25)

- Every building starts at Lv 1 (E-0013 C2 assumption 8), so the first upgrades open at Prestige II. Max levels from the C2 table: Barracks 5, Infirmary 4, Tavern 4, Merchant 4, Forge 5, Mine 4; Notice Board, Recruiting Hall and Training Hall have one level.
- Prices round to whole gold, at least 1. Company level = the top living merc's level (v4-scope Terms).
- The Forge's highest kit level: 3 at Lv 1, +2 per level (C2 table). A material above it makes a kit at the cap; a hone never lifts a kit past it.
- Mine: 0.5 tickets a week at Lv 1 (+0.25 per level), the ticket's star 1★ (+½★ per level), at the roster's median level; it digs at each week's turn.
- Merchant: the plain 1★ recruit ticket is always item 1; the others are recruit or material tickets at 50 / 50, stars uniform in half steps up to the cap (2★ recruit / 1.5★ material, +½★ at Tier V and VIII, C2); a hone replaces one item 8% of weeks, priced at 2 × 0.5 P(median level). Stock tickets are generic (recruit facts roll at the pull).
- Week actions: booked in the week phase (or the squad screen) for mercs not in the squad; Infirmary and Tavern are paid when booked and refunded when changed back; a booked merc can't join the squad; the effects land when the week's quest ends (or at once on a skipped week). The Infirmary treats the injury the player picks. Mercs who went on the quest get no week action.
- Level ups happen only in the shop phase (Training Hall, or the merc screen). The Lv 3 / Lv 5 skill pick is made once: a star-up's level reset never offers it again.
- The equip: the auto rule until the player toggles an ability (merc screen, any time between quests); then the player's picks stay, and abilities newly revealed by a level up fill empty slots only. Fewer than four equipped is allowed.
- Pulls: a recruit's star = the ticket's floor + ½★ steps (60 / 25 / 10 / 5%, C2); a material's star bonus and trait count (1–3 at 45 / 40 / 15%, D-0144, replacing step 2's star-leaning count) are rolled when the ticket is made (D-0160). A recruit ticket's race, gender, background and weapon skill are forced on mercgen at the pull. Material traits are engine-picked (a deal of count + 2, the first count kept) until step 4's AI pick.
- Hire price follows the median roster level at hire time, so hiring before level ups is cheaper (owed balance item, v4-scope).
- **A wipe never locks the player out** (base.md): with fewer living mercs than a squad, no recruit ticket or pending recruit, and less gold than the plain ticket plus its hire, the Merchant's plain ticket is free; a pending recruit's hire is free while short-handed and unable to pay. Found in play: a week-2 wipe left 2 mercs and 26 gold against a 40-gold ticket and a 31-gold hire.
- Kits: a starting kit is Lv 1–2, 1★, no mods, named from a short list. A forged kit is worn at once; the old one goes to the locker; past 4 kits the lowest-level spare is scrapped. Swapping is free between quests. A worn kit destroyed by a hone is replaced by the best spare, else the merc has no kit (the cap at kit level 0: 13 coins).
- Kit mods are hooks merged like traits (data/kitmods.ts). "Fits the merc" reads every ability the merc has or will reveal (all five per battle skill, D-0104): type mods need a hit of that type, heal / shield mods a heal / shield card, cooldown mods a cooldown attack, multi-target mods an area attack, damage mods any attack. "+2 to one skill" picks a random skill the merc has, at forge time; it adds coins to battle flips and checks. "+2 max coins" raises the kit cap. Hardened's 5% less applies to direct hits only. +1 CON counts for max HP.
- Hone: costs 1.5 P(kit level) gold (E-0014 B sheet) plus the hone; success by kit star, half stars the mean of their neighbours.
- Currencies: a hone drops on a won quest at 0.11 × clamp((tier − 1)/4, 0.25, 1) (D-0155); a star-up drops on 2% of won ≥ 2★ quests, its tier the quest's star (2–4), a 5★ quest's 4½★ one time in 10. A star-up: merc star +1 (≤ its tier), every skill star rises by as much (≤ 5★), the level resets to 1 with XP, skill XP, stats back to the recruit's Lv 1 stats and every skill at Lv 1 (D-0156).
- Prestige: buyable in the shop phase (base.md order); the Prestige screen shows the next tier's price, deed and unlocks, and the tier after. Squads of 4 start with the next week's board.
- Screens: `Campaign.open` holds the open screen (a building, `merc:<id>` or `Prestige`); the shop phase's top level lists buildings, Prestige, merc screens and End week; the week phase opens merc screens only. Choice ids: buildings `board barracks hall inf tav shop forge mine train`, `prestige`, `m<n>`, `back`; inside: `up`, `p<k>` pull (Recruiting Hall: recruits; Mine: materials, D-0216), `h<id>` hire / buy, `x<id>` let go, `buy<k>`, `f<material>-<n>` forge, `hn<n>` hone, `lv<n>` level up, `e<k>` equip toggle, `w<k>` wear, `su<tier>` star-up; week actions `i<n>` Infirmary, `t<n>` Tavern, `rest<n>`.

### Playtest fixes, steps 2–3 (2026-10-25, test/playtest-step2-3.md)

- Reserving over the reserve puts the old reserved quest back on the board, unreserved: still takeable this week, expires at week end (D-0122).
- The Lv 3 / Lv 5 skill pick shows each offer's star and its first card at the pick (label + merc screen; D-0104 "hidden until then"). Engine: `pickOffer`.
- Beneath me's per-node stress is the flat 25 / 50; its own increased stress raises other stress, not that amount (D-0105). Departure names the mercs who feel it; the quest preview warns before the pick.
- A support rider that cleanses at an HP price (hurt + cleanse, Cauterize Wounds) is offered alone only on allies with an ailment; any rider with `hurt` says "hurts the ally (N% type)" in its preview.
- CLI: materials show their forge price; a waiting recruit or material says why it can't be hired or bought.

### Audit fixes, steps 2–3 (2026-10-25, tests test/audit-step3.test.ts)

- A node whose Beneath-me stress kills the last goer ends the quest as a wipe on arrival (quests.md Wipe), at a check or a fight.
- `Quest.deed` = serves the next tier's unmet deed now (`isDeed`); the board and the reserve are re-tagged at each new board, Prestige purchase and quest end, so a stale reserve no longer blocks the forced deed quest (D-0134).
- More / less hooks multiply source by source in `unitHooks` (D-0082): `restMore`, `tavernMore`, `stressTakenMore`, `moreDamage`, `moreBelowHalf`, and `lessDamageTaken` as × (1 − v).
- The kit coin cap shown anywhere comes from the engine (`kitCoinCap`, Masterwork's +2 included).
- Check fail lines: per skill the attempt fails ("{m} can't crack the lock."), then the outcome's cost is appended ("{m} gets hurt." / "It shakes {m}." / "The foes ahead hear it."), so a line never contradicts its outcome.
- Board numbers are slots (`Quest.slot`, 1–3) kept when a quest leaves; the reserve's old quest returns in the freed slot. A quest that expires this week offers no reserve (D-0122: reserving gains it nothing).
- A new board deals no place and no title adjective twice (also avoiding the reserve's and last week's), until step 4's AI text.
- A support card keeps its own skill in `rider.skill`; labels read `Taunt (Defender, flips Unarmed)` (`skillLabel`).
- A level up that changes the four says so: `Equipped: +X, −Y` (the auto rule itself is unchanged).
- CLI roster lists only the living, then `✝ Fallen: …`; roster numbers (#n) are unchanged.
- For the GUI: a `check` event (`unit`, `merc` = id, `skill`, `coins`, `heads`, `need`, `pct` 0–1, `pass`) beside the flip's info line (the CLI prints the info line only); `QuestResult.squad`; the free first-quest ticket is in `QuestResult.tickets`.
- Left as is: foe speeds print with one decimal (4.6) because that is the real value the order compares (mercs win ties on heads); rounding would show an order that isn't the one used.

### GUI: the base and shop screens (2026-10-25)

- Every building opens a full DD-style interior (src/web/Shop.tsx, shop.css): sign with level pips, the next level's effect and price (or why not), the purse, Back to the square. Choices a screen doesn't draw still show as plain buttons.
- The Barracks holds the merc sheet: the engine's merc screen (`merc:<id>`) renders inside it; switching mercs sends `open null` + `open merc:<id>`; the fallen get a read-only sheet (no engine screen). Upgrading from a merc sheet sends `open null`, `open Barracks`, `upgrade`.
- Equip swap: click an equipped slot, then a known ability: `equip` (off) + `equip` (on) in one batch.
- Unrevealed abilities show as "??? · skill Lv N" (when, not what, D-0104); the Lv 3 / Lv 5 pick cards show the star and the Lv 1 card (`pickOffer`).
- Reveal moments diff the state before and after one command (never parse text): level up (the three stat coins land, skill ups, new abilities), recruit / material pull (stars one by one, the bonus over the ticket's floor, then Hire / Pass / decide later), forge (mods pop in), hone (holds or shatters, damaged pose), Prestige (banner), a new week (dawn, the turn's info lines). A remount never replays one.
- Leaving town asks first and lists what's left (level ups ready, unpulled tickets, who leaves for good at week end, materials).
- Forge preview: kit level (≤ the Forge cap), star, price, the D-0141 mod count odds from P.base.modCount, and the fitting mods the traits favour (gear.ts's fit filter, no weights shown). Gap: a `forgePreview(camp, material, merc)` engine helper would keep that filter in one place.
- Sprites: every merc picture uses the three poses (D-0210): idle by default, attacking on hover / a level up / a reveal, damaged when fallen, on Death's Door, injured (Infirmary, bunks) or after a shattered hone.

### Final check, steps 2–3 (2026-10-25)

- Wounds close at the week's turn: living mercs go back to full HP (Death's Door off) in `nextWeek`, so the town roster shows true HP; quests started at full HP already (D-0163), so play is unchanged.
- `auto --weeks N` (CLI) plays whole campaign weeks with `campaignPick` (src/cli/policy.ts): fights still read only `choices()`; campaign screens also read the state the screen shows (roster, board). Quest pick: the richest quest whose level and star sit within about one step of the top free mercs (deeds ×1.5); non-goers: Tavern at 80+ stress, else Infirmary, else Tavern at 50+; retreat between nodes when a goer is on Death's Door or under 20% HP or the squad averages under 40%, and in a fight at two on Death's Door or one with 2 injuries; base: level ups, Prestige, pull, hire to the beds, the plain recruit ticket when below 5 mercs (free when short-handed), a material when rich, forge an upgrade, one building upgrade a week with 120 gold to spare. `--quiet false` prints every fight event.
- Ability text names every hit mod and condition in words ("+20% vs shielded target", "if target under 50% HP"), never an engine key (`condText`, CLI and GUI tooltips).

### Step 4: GUI polish (2026-10-25)

- Fight sprites use the three poses (D-0210): the attacking pose for the lunge (85% of its length), the damaged pose for the hit's shake (damage that lands or is absorbed, and DoT ticks), base pose after; Instant / Skip snaps everyone back. The three images stay loaded (visibility toggles) so a swap never flickers.
- Pose scaling: the base pose is fitted into the unit's box as before; every pose's height = that fitted height × px.pose.h / px.idle.h (manifest `px`), width natural, feet on the floor line (CSS container units on `.body`). The damaged pose is centred like the base pose; the attacking pose keeps its back edge where the base pose's back edge stands, so the lunge reaches forward.
- `poseUrl` / `Pose` live in look.ts (camp-look.ts re-exports them); `poseScale` reads `px`.
- Merc sprite style (display only): the merc's weapon skill if it has one, else its first attack's skill when that is a weapon skill, else the mage. A mage sprite wears its first element's tint (Fire, Frost, Lightning, Holy, Dark), so a squad of mages tells apart; campaign figures take the tint through a `--tint` CSS variable composed with each rule's own filter.
- `forgePreview(state, materialId, mercId)` (engine/base/gear.ts): level (≤ the Forge cap), star, price, capped flag, D-0141 mod odds, the fitting pool (`kitModPool`, shared with `rollKitMods`) and the trait-favoured mods. Takes `Pick<GameState, 'campaign'>` so camp-only screens can call it.
- `Campaign.endedFight`: `afterQuestFight` keeps the ended fight's last frame (overwritten by the next fight, cleared at the week's turn). The GUI shows it under the after screen instead of rebuilding it from events; a "View the field" button hides the after screen to look at the field, "Results ▸" brings it back.
- Support cards show `skillLabel` (own skill, the attack skill it flips) in the fight tooltip, the ability badge (own skill's icon), and the merc sheet.
- Injury icons in the GUI go through `injuryIcon`: Cracked Ribs shows 🤕 (🩻 is Emoji 14 and draws as a box on older emoji fonts).
- The herald (what the last command did) is a corner toast at the bottom right, never over a screen's content.
- Town signs hang in their own layer above every roof (the Recruiting Hall's roof hid the Mine's and the Training Hall's signs); hover is shared by building and sign.
- On the squad pick the moon moves to the corner and dims (it sat behind the "Rank 1" heading).
- Screens: test/screens/polish-1440-*.png and polish-1280-*.png (the whole flow; mid-attack frames show the attack and hurt poses), polish-*-fx-*.png (Forge preview, injured merc sheet). Tests: test/gui-helpers.test.ts.

### Step 4: AI text in the GUI (2026-10-25)

- The engine already swaps AI text into the state; the GUI only marks what still waits. App.tsx provides the ids of the waiting requests (`AiWaiting` context, src/web/text-ai.tsx; empty with AI off); `<AiText id>` breathes (opacity pulse) while its request waits, a ✍ follows the main name of the card, and the text glows in once when the AI's lands. Marked: quest cards (emoji, title, hook), the road's start line and a ✍ … on "The road so far" while the run call waits, recruit sheets and merc sheets (name, description), roster names (starters), material names and traits, kit names and flavor lines, the forge reveal's kit name (now read live from the roster).
- Newly shown: the recruit's description on the merc sheet, the AI's skill names beside the core skill ("Knight spear Polearm", D-0021) on recruit and merc sheets, the kit's flavor line on kit cards; the stored image line is the figure's tooltip only (it is for image generation, D-0209).
- A recruit or material pull reveal holds after the stars (✍ …) until its AI text lands, at most 9 s (`PULL_HOLD_MS`): with the `ai` skill switch the AI's picks rebuild the recruit, and the reveal must never show one recruit turning into another. Click still skips.
- The result screen finds its end line by the engine's icon (🏁 / 🏳 / ☠), since AI end lines carry no fixed words.
- The AI switch: on the start screen (on / off / offline with why) and a compact ✍ in the campaign top bar (scribbles while calls wait, click to switch); the fixed corner button is gone. A building's overlay covers the top bar, as for every top-bar control.
- The module is `text-ai.tsx`, not `ai-*.tsx`: Vite's `/ai` proxy prefix matches any path starting `/ai`, so a module `/ai-ui.tsx` was sent to the AI proxy (404, blank page). If another web file ever starts with `ai`, make the proxy key `'^/ai/'`.
- Played in playwright with AI on (seeds 42 and 7, one week each: board, road, a fight, an Animal Companion check, the result, a Merchant recruit ticket pulled), plus AI off then on mid-week (no calls while off; the queue answered on switching on). No page errors. About $0.02 for ~100 calls. Screens: test/screens/ai-*.png (`-waiting` = the fallback with the loading marks).

### Step 4: AI text (2026-10-25)

- Requests live in `Campaign.ai` (campaign only; skirmish has no AI text). One request per artifact, keyed `quest:<id>`, `run:<quest id>`, `recruit:<merc id>`, `material:<id>`, `kit:<kit id>`; pruned after every command when the artifact is gone, so a game played offline keeps a small queue.
- `aiText` is not a choice: `step` applies it before the legal-move check and never answers it with an error (an unknown or stale id is a quiet no-op).
- AI text never draws from the game's rng: the fight node's fallback line is still drawn when an AI line exists; a recruit's AI skill picks rebuild it with `newMerc` from the rng state saved at its pull (mercgen rolls the engine's picks anyway, then takes the AI's, so the deals and every roll before them stay the same; stats, traits, the kit and the name carry over). Same commands, same game, AI on or off (test).
- AI skill picks are taken while the recruit is pending or has done nothing yet (Lv 1, no XP, no quest); later answers only rename and describe.
- Starters get recruit requests with `fixed: true`: their skills stay the engine's (the two-can-act-from-the-front rule), the AI writes name, description, image line and skins. A starter's fallback description is "Ex-<background>. One of the first to sign on."
- Foe flavor menus (D-0120, working sizes): a slot's menu changes only its damage type and its own ailment, which cost the same (mercs have no type Defense; Bleed / Burn / Poison share one potency rule). A hit with one ailment of its own type picks Bleed / Burn / Poison (the hit type follows); a plain typed hit picks any of the five types; slots with type-bound effects (vulnerability tokens, Chilled, Shocked, Frostguard, element stacks, any-element or bloodline hits, by-rank patches) and the fallback Flail get no menu. The current flavor is listed first. The AI usually keeps it.
- Foes are named per design, once per quest (every unit of a design shares the name and the picks; the fight's A / B letters still apply). Only packs not yet met change (the node in a fight right now is met).
- Fight node lines: the AI line plus the engine's tag `⚔ 3 Undead` (the engine prints the count); check lines take the AI situation, pass and fail (`{m}` = the merc the engine sends; a pass or fail line without `{m}` is refused); the outcome tag follows as before. End lines: the engine prints 🏁 QUEST COMPLETE. / 🏳 / ☠ before the AI's line (its own leading emoji is dropped); ticket lines keep 🎟. The start line replaces the fallback in `run.lines` (the CLI shows both, the fallback first).
- Line checks (engine): a string, 2–170 characters by field, no digit (the model never writes numbers), no markup; names letters, spaces, hyphens and apostrophes only and unique on the board / roster; a scene line with no leading emoji gets the engine's icon; "🐾! Beasts" is cleaned to "🐾 Beasts". A recruit description that lists 2+ of its own traits is refused (an input echoed back).
- Variety from dealt inputs: the quest atoms list grew from 16 to 99 single words (this shifted every seed's rolls; the base test's policy had an Infirmary ⇄ Tavern ping-pong the old seeds never hit, fixed in the test); a recruit gets a dealt keepsake word (image line) and a dealt name initial (gpt-6-luna gave every dragonkin a V-name and the same brass button), both derived from the pull's rng state without drawing.
- Prompts: superseded by "Step 4: prompt fixes" below.
- Transport: Chat Completions with `reasoning_effort: 'low'` and `response_format: json_schema` strict (gpt-6-luna accepts both, and minItems / maxItems); the schema's enums hold the model to the menus and deals; the engine checks the rest (distinct picks, D-0114 legality).
- Calls run 4 at a time (P.ai.parallel); `settle` applies the answers in request order. Mean call about 5 s; a run call about 800 in / 450 out tokens ($0.0003).
- The recruit switch default is `ai` (P.ai.recruitSkills); `--recruit-skills engine` (CLI) or `createGuiAi(apply, { recruitSkills })` (GUI) flips it. Comparison: test/recruit-switch.md.
- Left for later: ability names (D-0120 also gives the AI the names of foe abilities and of merc abilities, D-0025); the exact skill name coloring check lines (they are written at departure, before the engine picks the merc); the image line for kits and materials; the GUI showing the image lines, the skins and the kit flavor line (the CLI shows them).

### Step 4: prompt fixes after the context-free verifier and a prose read (2026-10-25, test/prose-step4.md)

- System prompt is one shared line (world, plain words, no numbers in digits or words); the voice moves to where it applies: the quest card and run calls open with the arcade-callout voice plus the three designer-approved sample lines from quests.md ("Lines from another quest, for the voice only"); recruit description, kit and material carry their own short voice. Read across 5 campaigns: no sample line was copied.
- Every field line says where the game shows it (card headline, card text, card icon, image-model prompt, fight screen, hire card, merc sheet, shelf label), so the model can pitch it. The image lines are plain prompts for an image model with a word cap.
- Schema order follows dependency (the model writes keys in order): run foes first (picks, then name) so the fight lines can use the new names; recruit skills, skins, then name, description, image. Recruit skins: exactly one per skill (min = max items), the inner key is `skin` (the engine still reads `name` from older answers).
- Run call: foes shown as family + what the role does in plain words, never the design key (the model kept or copied the key nouns); fights list which foes are in them (`AiFoe.at`, `AiFoe.family` for guests and summons); checks say what the pass and fail outcome does (`AiRunNode.pass/fail`, words, no numbers), so the line can't contradict the tag. A design name the model hands back unchanged is not stored. AI foe names and picks are kept on the run (`run.text.foes`) and reapplied when a failed check's +1★ rebuilds the next pack (it used to bring back the design names). Pass / fail lines lose a leading emoji (results are plain sentences, quests.md Text).
- Dealt inputs for variety (the class: a cheap model gives one answer per input): material base stuff word (`stuff`, from the material id and its deal, no rng draw); recruit deed atom (`atom`, from the quest atom list); name opening a letter plus a vowel after a consonant (gpt-6-luna gave every southern V-name "Vusi"); eastern names open on Japanese syllables (`INITIALS_FOR`), since INITIALS had letters Japanese names never start with (P, L, V…). Ticket facts are plain words ("orc man, doctor, a single weapon"), weapon skills as words (`weaponWords`), the kit's weapon is the merc's own skin when it has one.
- Engine line checks: names must be Latin script (one skin came back as "返し strike"); found lines lose every number before they reach a prompt ("A Lv 2 material (2 traits)" leaked).
- Hunt goal (D-0132 names it, no meaning given): a hunt for one of them with a price on its head (gives the order a target; "Hunt them down!" was on two of three cards).
- `npm run -s cli -- prompts [--seed 7]` renders one prompt of each call kind to test/prompts/*.txt.
- Left: a failed check's +1★ rebuild rolls a new pack, so a fight line written at departure can name a foe that is no longer in it (the engine keeps the names of designs that stay); trait clichés (Greedy counts coins, Kind shares bread) and a few sticky orders ("Break in and bring them home!") survive at a low rate.

### Balance pass (2026-10-25, test/balance/; v4-scope owed item 2)

Measured with `npx tsx test/balance/run.ts --seeds 12 --weeks 20` (campaign) and `test/balance/quests.ts` (quest bench); outputs in test/balance/out/ (before.txt, after.txt, Q-before.txt, Q-after.txt, orig-policy.txt).
- `packBudget` 4 → 3.5: Medium quests won 48% on the bench (rooms after 2–3 hallways retreat-or-die); 55% after, 69% in the campaign. Below 3.5 Brutes, Summoners and Marker/Payoff vanish from packs (3.0 gives Medium 71% with no Brutes), so 3.5 is the floor for the role mix.
- `bossEscort` 1.5 → 0.75 (was FOE_K.escort): a fresh boss fight was won 40–57% and cost 61–70% of squad HP; Long won 1% → 10% on the bench.
- `stressAllyDowned` 15 → 8: the top stress source (13 a week for the roster).
- `stressDowned` 10 → 6, `stressCritTaken` 5 → 3: the same chain; week-15 stress mean 73 → 59.
- D-0213 HP scaling re-run (report.md "HP scaling (D-0213)", out/hp-d0213.txt, Q-hp-d0213*.txt): no working number changed. Campaign win, deaths and fight length held. Hits-to-down climbs from 4.6 at Lv 1 to 6.5 at Lv 10, because the foe hit follows the CON-10 merc HP while generated mercs gain CON with level, so the bench's Medium win rate rises to 74-78% at Lv 5-10. The fix is the designer's (P7). The tools split fights by the squad's level band, and quests.ts takes `--levels`.
- D-0217 foe hit re-run (report.md "Foe hit at expected CON (D-0217)", out/fh-d0217*, Q-fh-*; new test/balance/htd.ts prints hits-to-down): no working number changed. Hits-to-down holds at 4.5-4.8 from Lv 1 to 10, and the measured CON slope is 0.46, so 0.45 stays. Bench Medium is flat at 62-64% from Lv 1 to 8, then slides to 49% at Lv 10 (foe HP outgrows merc damage there, P8). Campaign win, deaths and fight length held.
- `mercSpeedCoins` 0 (new knob, unchanged): mercs.md's speed scale; foes act before every merc in only 17–22% of round 1s.
- Boss crew numbers moved from foes.ts FOE_K to params (`bossUlt` 1.65, `crewLoad` 4, `crewPerRound` 1, `crewRecall` 3, `crewMax` 2), unchanged.
- The auto-player (src/cli/policy.ts) is the decent-player stand-in, superseding "Final check, steps 2–3": fights value damage up to life left (corpses little), kills, the boss crew, heals by need, stuns on a loaded boss; retreat in a fight only at 3 injuries on Death's Door, between nodes at 2 injuries on it or under 15% HP (30% before a room or boss); the wounded step back; squads of the most rested, least injured mercs (90+ stress, 2+ injuries and Beneath me stay home); risk-checked quest pick (Long +1.2); Infirmary and Tavern booked on skip weeks too; Prestige only with a bench of 2; hire toward 8; gold kept for next week's Tavern.

### Sonnet provider (D-0211, 2026-10-25)

- `src/ai/providers.ts`: `luna` (default, `gpt-6-luna`) | `sonnet` (model alias `sonnet`, effort medium); `SONNET_PARALLEL` 2. The engine is untouched: the provider lives in the orchestrator's options and the call log.
- The transport signature gained the provider (`(prompt, model, provider)`), so the one proxy transport serves both; `nodeTransport(provider)` returns the Node transport or why there is none.
- Isolation of the CLI call (measured): spawned from the repo, `claude -p` loaded this repo's CLAUDE.md, the auto-memory index and the MCP servers' notes into the game prompt (~8k input tokens, the model listed them back). Spawned in the OS temp dir with `--setting-sources "" --strict-mcp-config --disable-slash-commands`, ~1k tokens are left: the CLI's own environment block (cwd, date, model) and the account's email reminder, which no flag drops without `--bare` (and `--bare` refuses the subscription login). `ANTHROPIC_API_KEY` is removed from the child's environment so a key in the shell never bills the API.
- Tokens in = input + cache creation + cache read (the CLI wraps the prompt in its own structured-output tool, so even a tiny prompt is ~1k in). The answer's exact model id (`modelUsage`) replaces the alias in the log (`claude-sonnet-5-5` today).
- `ms` in the log includes the queue wait: with 6 calls and 2 slots, the third pair logs ~20–25 s. A lone call: quest ~8 s, recruit ~12 s (more output: medium effort thinks).
- GUI: the start screen's switch is three buttons (Off / Luna / Sonnet; one the proxy cannot serve is greyed, its tooltip says why); the top bar's ✍ is a small menu with the same three. The old `on` preference reads as Luna. With nothing remembered: Luna when the proxy holds a key, else Sonnet when it found the CLI.
- A Sonnet call that fails (not logged in, timeout, exit code, an error result) is a normal fallback; the CLI's error text lands in the log's `error`.

### Haiku provider (D-0275, 2026-10-26)

- `haiku` in `PROVIDERS` (model alias `haiku`, `claude-haiku-5-5` today): the same `claude -p` transport, `claudeArgs(p, 'haiku')` = `--model haiku` with no `--effort` (the CLI accepts the flag for Haiku, but we leave the model at its default). `effort` is optional in `PROVIDERS`.
- Queues: each claude provider has its own limit (`PROVIDERS[p].parallel`: Sonnet 2, Haiku 3) inside one machine-wide cap, `CLAUDE_PARALLEL` 4 (`SONNET_PARALLEL` is gone). Cost `subscription` for both claude providers; log label `haiku`.
- Proxy `/ai/ping` reports `haiku` whenever it found the CLI; GUI ✍ is Off / Luna / Sonnet / Haiku; with nothing remembered the order is Luna, Sonnet, Haiku.
- Smoke: `new --mode campaign --seed 7 --ai --provider haiku`: 9 calls (3 recruits, 3 quests, 3 abilities), 9 ok, ~70 s wall, list $0.014 (Sonnet's smoke: ~$0.015 a call). A lone quest call ~8–10 s; 3 parallel recruits ~24–26 s (~3k tokens out each).

### Check lines and the Marathon (2026-10-25, E-0022, D-0249)

- Run call check lines: "what is in the way, then Someone has to and the job" with one shape sample from a skill the quest doesn't check; the atoms go into the start or a fight line. Riddle-like lines are gone (E-0022).
- The Long is the Marathon; a `rest` node (⛺ healing point) after half its fights heals every goer to full HP, engine line only for now (D-0249).
