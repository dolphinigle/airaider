# Combat readability: Fable proposal (2026-11-11)

> A proposal for the designer, not a decision: the designer asked "Combat is still terrible. can you check loop hero -- thats the target. so for example, right now its completely unreadable, animations etc are too short etc. pls propose a fix". Evidence (frames and the animation inventory) was captured in the Claude scratchpad and is summarised in section 0. Nothing here is built.


Read-only work: no repo file edited, no bench run. Based on the capture in `combat-capture/` (inventory, six frames, both event replays), `Run.tsx`, `sim.ts`, `types/fight.ts`, `combat.md`, `ui-language.md` and BT-004.

## 0. What the capture says, in one paragraph

The engine's fights are not the problem; the playback is. Counting the replays: the 1-v-2 fight is **24 ability uses + 18 foe hits** (every foe hit 1 to 2 HP); the 3-v-3 fight is **76 ability uses + 43 foe hits** (all 2 HP) + 53 seconds of regen ticks. The screen shows those as 62 and 309 separate events in 4.0 s and 7.5 s, with 0 ms between events of one tick, a 14 px nudge as the only attack animation, and every number at the same point. Loop Hero at 1x shows about 2 to 3 actions a second (see below); we show 16 to 41.

## 1. Research

### Games list
1. Loop Hero (the target)
2. Backpack Battles
3. Teamfight Tactics / Dota Underlords / Auto Chess
4. Super Auto Pets
5. Darkest Dungeon
6. Slay the Spire
7. Battle Brothers
8. Hades and Vampire Survivors (number clutter)
9. AFK Arena / Idle Heroes
10. The Bazaar

### Loop Hero

Sourced:
- **Fights are automatic, the hero picks one enemy and fights it until one dies**, then picks the next; enemies do the same ([mechanics manual](https://steamah.com/loop-hero-wiki-guide-manual-mechanics-and-sheets/), [Wikipedia](https://en.wikipedia.org/wiki/Loop_Hero)).
- **Slow base rhythm: 0.6667 attacks a second ("90 frames"), timed by players at 1.50 s between attacks**, 1.25 s with beacons ([manual](https://steamah.com/loop-hero-wiki-guide-manual-mechanics-and-sheets/), [combat guide](https://steamah.com/loop-hero-general-tips-and-combat-guide/)). So a hero against three enemies is roughly 2 to 3 actions a second on screen (my arithmetic).
- **A per-unit bar tells you about the next action:** stamina is a grey bar in combat (100, +15 a second, 25 an attack), and running dry visibly slows the hero ([manual](https://steamah.com/loop-hero-wiki-guide-manual-mechanics-and-sheets/), [combat guide](https://steamah.com/loop-hero-general-tips-and-combat-guide/)).
- **Battle speed is capped lower than map speed:** the 1.1 speed button gives "up to 4x expedition speed and 2.5x battle speed" ([Devolver press release](https://www.cosmocover.com/newsroom/loop-hero-serves-up-new-tiles-enemies-in-first-update), [PC Gamer](https://www.pcgamer.com/au/loop-heros-11-update-adds-mid-game-saves-and-a-fast-forward-button)). The launch game had only 1x and 2x. The lesson for us: walking may be fast, fighting may not.
- **Small enemy hits are small on purpose:** each Defense point removes a point of damage, a slime on a Defense-9 hero does 1 to 2 ([manual](https://steamah.com/loop-hero-wiki-guide-manual-mechanics-and-sheets/)). They read as chip because each is one clear swing at a slow rate, not thirty.
- **Screen layout:** hero HP bar upper-left, gear grid upper-right, dropped items below it ([beginner guide](https://pixeltwelve.com/guides/loop-hero-beginner-guide-cards-gear-retreat-camp)).
- **Pause:** right-click toggles planning mode; guides report battles pausing while you hover a unit or item, and optional auto-pause after battles and at loop end (search snippets of [gamepur](https://www.gamepur.com/guides/loop-hero-beginners-guide-hints-and-tips) and [gamertweak](https://gamertweak.com/loop-hero-tips-tricks); both pages refused the fetch, so this line is unverified at the page level).

From my memory of the game, not confirmed by a page I could open: the fight opens as a framed window over the map; the hero stands left, a handful of enemies (I recall a cap of about five) stand right in fixed, non-overlapping slots; each unit has its own HP bar and a small attack bar that fills until it swings; an attack is a lunge and a flash on the target; numbers are small and sit by the target; there is no victory screen, the window closes and the loot drops into the item grid. Typical early fights run roughly 5 to 15 s at 1x, bosses a minute or more (a 6-swing kill is 9 s at 1.5 s a swing).

What the player is meant to read: who is alive, whose bar is falling, and whether the hero's rhythm is beating the enemies'. Never individual numbers.

### The others (from my knowledge of the games unless a link is given)

- **Backpack Battles:** two fighters, and the item that fires flashes in its backpack, so every hit has a visible source. Fatigue starts at 17 s so fights end near 20 to 30 s ([wiki](https://backpackbattles.wiki.gg/wiki/Fatigue_(demo))); a battle speed bar and a battle log with per-item entries ([devlog](https://playwithfurcifer.itch.io/backpack-battles/devlog/551677/patch-031)).
- **TFT / Underlords / Auto Chess:** hits overlap and nobody reads them; the readable layer is an HP bar plus a mana bar on every unit, and the ult cast as the one named beat. A damage panel per unit tells you afterwards who did the work.
- **Super Auto Pets:** only the two front pets clash, one clash per beat; a triggered ability flies as an icon from its source to its target. Play/pause, step and fast-forward buttons.
- **Darkest Dungeon:** one action at a time; the camera closes on attacker and target, the rest dims, the skill's name shows at the top. Floating words are typed by colour (CRIT, DODGE, Bleed, Blight) and damage-over-time ticks get their own beat.
- **Slay the Spire:** the enemy's intent and its number show before it acts; one number per hit, multi-hits written "6x3". Block is a number on the HP bar, never a separate pop.
- **Battle Brothers:** one unit acts, the camera follows, and a log line names the skill, the roll and the damage. The enemy-turn speed is an option.
- **Hades / Vampire Survivors:** damage numbers are a toggle in both (off by default in Hades). The designers treat small numbers as noise; the hit flash and the HP bar carry it.
- **AFK Arena / Idle Heroes:** ultimates get a name callout; 1x/2x and skip; a post-battle panel with damage dealt, taken and healed per hero.
- **The Bazaar:** every item carries a cooldown bar and jumps when it fires, so tempo differences between items are visible without reading.

Shared pattern: (1) few actions per second or one at a time, (2) every action has a visible source and target, (3) bars carry the state, numbers only the highlights, (4) a named beat for the important moves, (5) a recap at the end.

## 2. Proposal

The screen plays **beats**: one ability use (all its hits, tokens and kills together) or one foe attack that matters.

| # | Change | What the player sees | Numbers | Engine | Size |
|---|---|---|---|---|---|
| 1 | **Beat queue, slower default** | One attack after another. An area attack is one sweep; Random Hits is N quick jabs. | Merc beat 420 ms at 1x (wind-up 100, lunge 120, hold 60, return 140); jabs 90 ms apart inside it. The next beat starts at least 320 ms after the last one started, and never before its own attacker is home. A foe hit of 3% max HP or more is a 260 ms beat (boss 400); smaller ones are not beats (see 4). Kill: +300 ms hold. Fight opens with a 400 ms hold. Tabs stay 1x / 2x / 4x and scale every timer; the new 4x is about today's 1x. | UI | M |
| 2 | **Pause, step, skip fight** | Pause (Space) freezes the stage, tips still work. While paused, Step (right arrow) plays one beat. "Skip fight" jumps to this fight's result; "Skip quest" stays. | n/a | UI. Skip already resets per node; clear it at `fightEnd`. Retreat's cut second (D-0326) becomes the last shown `at` + 0.1. | S |
| 3 | **Lunge and name plate** | The attacker steps out of the pack to its target; a plate over its head shows the skill icon and ability name. Ranged skills fire one bolt per target. Foes lunge at the front merc. | Lunge 35% of the distance, max 120 px (phone 40); today 14 px. Bolt 260 ms. Plate 13 px bold on a dark pill, 800 ms. Hurt pose 300 ms; shake only at 10% max HP or more. One log line per beat. | UI (`from`, `to`, `ability`, `skill`, `type` exist) | M |
| 4 | **Numbers by importance** | A few readable numbers; chip damage and regen move the bars quietly. | One number per target per beat (multi-hits summed). Three lanes (0 / −22 / −44 px), max 3 live per unit, at head height (top 15%). Life 1100 ms ÷ speed (floor 450). By share of the target's max HP: under 3% no number, shake or sound, summed and flushed as one small number at 5% or fight end; 3 to 10% 1.0 rem; 10 to 25% 1.35 rem; over 25%, crit or kill 1.8 rem gold. Regen: one "+N" per foe every 3 fight-seconds, at the bar. Tokens: the word pops on first application only; the icon leaves when spent. | UI; engine S: `off` on the token event | M |
| 5 | **Weak / resist tags** | Under the number: "🔥 WEAK ×1.5" gold, number one size up; "❄ RESIST ×0.5" grey, one size down; "IMMUNE"; "−75%" Evasive; "🛡 −30%" Block+; "thorns". A type icon before every non-Physical number. The quest's weak and resist as chips beside the title. | Tag 11 px caps, lives with its number. | Engine S: `mult` (1.5 / 0.5 / 0) and `cut` ('evasive', 'block', 'cleave') on the hit event; additive, no rule or rng change (D-0208: animate from fields). | S + S |
| 6 | **Bars on one line, numeric** | Every HP bar under the unit's feet on one baseline, number inside, first name under it, tokens beside it. Mercs stand apart. | Bar 96 × 10 px (boss 160), 12 px number; mercs at 36 / 22 / 8%. | UI | S |
| 7 | **Result beat** | A centred card: VICTORY, the fight's time, a row per merc (face, damage dealt as a bar, HP lost, 🩹 if downed), the node's loot, the patch-up heal. A wipe: the same card in red. | 500 ms hold, then 1800 ms at 1x (min 1000), no click (D-0305); today a 900 ms banner. | UI (sum `amount` by `from`) | S to M |
| 8 | **Phone stage** | A taller stage where foes stay visible. | Height 280 → min(46vh, 380 px); mercs in the left 42%; max 2 live numbers per unit, the 3 to 10% class hidden; the plate becomes one caption line at the stage's top; bars 56 × 8 px. | UI | S |

**Do first (good enough for the prototype):** 1 (with 2's pause and skip-fight, same loop), 3 and 4: slower, one action at a time, a visible source and target, a name, a tenth of the numbers. No engine change: the UI can tell when Weak, Strength, Block+ and No heal are spent; only haste waits for `off`.

**Next, both small:** 5 and 6.

**Later:** 7, 8; cooldown bars per ability in the party bar (Loop Hero's attack bar; the UI can derive them from cooldowns and hit times; M); foe attack timers; the action-count cut (section 3).

**Weapon types:** yes, the existing differences become visible: the plate names the skill, the beat shows shape (sweep, jabs, back-line bolt) and tempo (a Dual Wield plate every 2 s against one gold Two-handed number every 12 s), the tag shows the type paying off. No functional difference is added; that review stays open.

**Text UI:** nothing to add; each hit's line already prints the ability, multiplier and cut.

## 3. Target fight length at 1x, and beats or compression

| Fight | Today | Target at 1x | Today's event counts under change 1 |
|---|---|---|---|
| 1 merc, normal | 4.0 s | 10 to 12 s | 24 uses × 420 ms + holds ≈ 11 s |
| 3 v 3, normal | 7.5 s | 18 to 22 s | 76 uses × 320 ms + holds ≈ 26 s |
| Boss | 3.8 to 7.1 s | 25 to 35 s | ≈ 11 s (1 merc), ≈ 25 s (3 v 3) |

**Keep one fight resolution and present it as beats.** Compress only in the presentation (chip hits and regen merge into the bars, change 4).

"Fewer, bigger hits" is BT-004's balance pass. Targets for it: 15 to 20 ability uses in a 1-merc normal fight, 40 to 50 in a 3-v-3 normal fight, 70 to 80 for a boss. Levers that are numbers, not rules: a tempo factor of about ×1.5 on every cooldown, foe timer and timed token (hit size is already %/s × cooldown, so damage a second holds and a third of the hits go), and the normal fights' share of foe HP against the boss's (`bossShares`). Both shift the time-based mods, so odds are rechecked with BT-003. Unverified: how a foe's hit derives from its timer; confirm before using the tempo lever.
