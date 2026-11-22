# E-0387 build spec: the quest-play mechanics into the game (D-1103 points 132-162)

The designer's brief for tonight (D-1103 points 160, 162): build the **non-presentational** mechanics into the game so the
designer can judge them in a playthrough. Plain screens in both UIs (web and CLI text UI, text-UI parity); no new art, no
animation, no AI-prompt rework beyond keeping the card call working. Every number comes from the formulas below or from a
named tunable in `P` (params.ts); a number with no formula is flagged in the code comment as "Claude's, flagged", never
silently chosen.

Read first: `docs/design/balance.md` section 3.12 (R88-R100), the artifacts' sources `docs/design/quest-play.artifact.html`,
`docs/design/foe-archetypes.artifact.html` (its `<script>` holds the ability table `AB`, the sixteen archetypes `CLS` and the
22 enemy types `TYPES`), `docs/design/enemy-mods.artifact.html`; the paper here: `paper.py`, `edge.py` (the reference
implementation of the generator, exact on paper), `types.json` (the types and leanings).

Build 1 is sections 1-6; Build 2 section 7; Build 3 sections 8-9.

## 1. The merc in a fight (R91, R94)

- Base WP at a level = `workW(level)` (R2's base: 1 + 0.5 × (L − 1)).
- **Max HP in a fight = 50 × base WP at the merc's working level**, × its CON factor as built (`P.fight.attrHp`). This
  replaces the level table's `mercHp` for the fight and for `maxHp` (HP healing between weeks stays share-based).
- **Damage a second = 5 × base WP at its ability level** (`abilityLevel`), × Tall/Short as built, × the room relic's
  Effectiveness if the merc has one in the fight today (else none). The ability mods, battle items and quest-mod
  counters are realised by the sim's own rules (each ~+10%), so they are NOT multiplied in again.
- The moves keep their rules. **Audit fix:** every class's plain move deals R94's damage a second (D-0306: every ability worth 100; the class rows' %/s are written off, point 52); a move keeps only its parity inside its class: its damage a second = R94's × (move %/s ÷ its class row's %/s); a move hitting every foe (Magic's `all`) deals that ÷ 2 to each (D-0306's × 2 for every foe). Hit = that × its cooldown. Spirit's help stays on top (Claude's reading, flagged).
- **No dodging** (D-1103 point 108): merc dodge is 0 (the Short trait's dodge and the Evasive mod do nothing in the fight;
  leave their text but mark them inert, or drop the dodge part only). Foes never dodge.
- Whole numbers (R94): HP and hits are rounded to integers when the line is built.

## 2. Enemy types (points 144-152)

- Replace the families with the 22 types in `types.json` (name, resist, weak, people, look, lean by archetype). The card's
  `weak` / `resist` come from its type; Unknown keeps D-0310's dealt pair (any ordered pair of Physical, Fire, Frost,
  Lightning (Storm), Chaos (Dark), never Spirit); Bandits have none. Engine damage-type names: Storm = `Lightning`, Dark =
  `Chaos` (see `typeLabel`).
- The card names its type where it named its family. Foe art: map each type to the nearest existing family's art
  (undead: Skeletons, Ghosts, Vampires; beast: Beasts, Insects, Dragons, Slimes, Plants, Ogres; construct: Constructs,
  Gargoyles; eldritch: Eldritch, Spirits, Demons; humanoid: the rest). No new images.

## 3. The archetypes and abilities (Foe Archetypes sections 1-5b)

- Data: the sixteen archetypes (class, ranks `rk` S/w/-, HP share `hp`, ability pool) and the 29 abilities (`AB`) as engine
  data (`v5/src/engine/data/foes.ts` or json). Damage share = 1 − HP share.
- **The normal cooldown is 2 s** (Foe Archetypes section 4's reference c). Heavy Attack and the Slow variants 4 s with twice
  the hit; Quick Attack 1 s with half the hit.
- A foe's damage a second (from the generator, below) is its ability's 100. Each ability's parts (the `p` rows of `AB`)
  give the split: e.g. Cleave hits the front merc for 80% and the next for 40%; Area Attack hits every merc for 50%;
  Guard: hit 82% and Block 20 (20% of its HPS × its cooldown off its own next hit taken; a foe's HPS: 100 HPS = the
  squad's mean merc damage a second); Heal 20: heals the most hurt foe 20% of its HPS on each hit; Ward: the front foe
  gets the Block; Rally: the other foes' bars forward 10% of its cooldown; Spikes: once a cooldown, struck, deals 35% of its
  hit back to the striker; Knock back (Stun): the front merc's bar back 10% of the user's cooldown (Area: every merc);
  Weaken: the target deals 15% less for a cooldown; Mark: the target takes 10% more for a cooldown; Inspire / Empower:
  Strength 15% on every other / one other foe for a cooldown; DoT: 60% now and 40% over the next 3 s (Pure DoT 20 / 80;
  Area DoT on every merc); Berserk: × (1 + 0.9 × its own HP lost share); Execute: × (1 + 0.9 × the target's HP lost
  share); Brace: 10% less from its own next hit. Implement each with these primitives; foes target the front merc unless
  the ability says otherwise (point 91: no targeting past the front). The worth numbers are already priced on the page; use
  the `pct` given for each part.
- **Ability mods on foes** (5b): implement Potent (+10% hit), Keen (+10% crit), Quick (cooldown × 0.917), Heavy (cooldown ×
  1.5, hit × 1.68), Guarded (Block 11 on own next hit), Leeching (heals itself 10.5% of its HPS each hit), Poisonous (DoT 11
  over 3 s each hit). Any other pool mod left text-only weighs × 1.0 in the generator, not × 1.1 (R100 step 2: a mod weighs what it does; audit fix). Count by version (point 141): a normal foe
  on the 1★ odds, an elite the 2★, a boss the 3★ of combat.md's ability-mod count table (paper.py `ODDS`).
- **Starred mods** (R98, Enemy Mods section 2): f(★) = 1.2 + 1.8 × ((★ − 1) ÷ 4)². Tough: HP × f. Resistant: takes 1 ÷ f of
  every hit (its HP shown is HP ÷ f, so its effective HP is the generator's). Strong: hit × f. Fast: cooldown ÷ f.
  Poisonous: its hits add a DoT of 1.1 × (f − 1) of the hit over 3 s. Who carries them: an elite one, a boss Tough and the
  rest of the quest's count; easy's elite Tough. Count and star by difficulty: easy 1 at 1★, medium 1 at 1-1½★, hard 2 at
  2½-3½★, nightmare 2 at 3½-4½★ (stars in half steps, rolled per mod). A foe never carries the same starred mod twice.

## 4. The quest's line (R88, R100; points 136-143)

- Fights: easy 1 (an elite-led fight of 12 s, no boss), medium 2, hard 2 or 3 at random (shown on the card), nightmare 3;
  the last fight of medium+ is the boss fight (20 s); the others normal (10 s). Squad N = R9's (as built).
- Foes a fight: random 2-4, every difficulty. Elites: none on easy (its lead is the elite), medium an elite in 50% of quests
  (in its first normal fight), hard and nightmare one in each normal fight (Claude's, point 143). The boss leads the last
  fight. Hard and nightmare may hold several bosses (point 25) — not tonight: one boss.
- Fill (Foe Archetypes 1-2): the lead first in its strongest rank (a random archetype with an S rank inside the count,
  weighted by its type lean); then each empty rank front to back by rank want (S 3, w 1, - 0) × the type's lean.

## 5. The generator (R100 with the derived length, E-0387; paper.py `derive` is the reference)

For each fight of the quest, with the balanced merc of its difficulty and level (R93-R94):

- Balanced merc: X = 50 × base WP(L) (HP), Y = 5 × base WP(L) × (1 + E(d, L)) (damage a second), E from R93: (1 + relic)
  × (1 + 0.1 × the mods' mean count) × the pack (easy 1, medium 1.1, hard 1.28, nightmare 1.612) − 1, relic 0 / 0 / 2.5 /
  10 / 22.5% and mods 0.5 / 0.95 / 1.95 / 3.41 / 4.1 at Lv 1 / 6 / 11 / 16 / 21, linear between (the jump levels, then
  smoothed, principle 12). Put E's table in P (a derived table, cite R93).
- Fight budget B = N × Y × T (T 10 s normal, 12 s easy, 20 s boss), × easy's leeway uniform 0.8-1.0 (R95), × the quest's
  ±5% roll (R96, the same roll the reward uses if one exists; else its own).
- Weights: w = version × (HP share × HP mods + damage share × damage mods) × uniform(0.9, 1.1); version 1 / 1.5 / 2
  (normal / elite / boss: `P.foes.versionBonus` 0.5 a rarity step); HP mods: Tough f, Resistant f; damage mods: 1.1 an
  ability mod, Strong / Fast / Poisonous f.
- Spread: share S_i = B × w_i ÷ Σw; its HP points = S_i × hp-part ÷ (hp-part + dmg-part), damage points the rest
  (hp-part = HP share × HP mods, dmg-part = damage share × damage mods).
- **HP:** foe i's HP = (B ÷ λ) × its HP points ÷ the line's HP points. (Resistant: shown HP = that ÷ f.)
- **Damage:** order the line front to back; C_i = the HP of foe i and every foe in front of it; foe i's damage a second =
  u × its damage points, with u = target ÷ Σ (damage points_i × C_i), target = d_ref × B × (Z + 1) ÷ (2λ) and d_ref = k × X
  × λ ÷ T.
  - A normal fight: k = 2 × s × N ÷ (Z + 1), λ = 1 (it deals the share s of the squad's max HP, `P.foes.fightShare`,
    tunable, 0.15; nobody falls).
  - The last fight (easy's only fight too): k, λ = the plain line's edge at the squad's state, from the closed form (audit): k = 2 × Σ_j (n − j + 1) × h_j ÷ (N × (Z + 1)), h_j the HP shares front to back at the fight's start (`edge.py` `state`), n alive; λ = one event walk of the plain line at that k ÷ T; `fight/edge.ts`, a pure function memoized by its arguments (the derived table, like R97's k;
    it is computed on the plain line only, never on the dealt line). Then × `P.foes.edgeMargin` (tunable, default 1) on
    the last fight's damage only (R95: "a later simulation may add a slight multiplier").
  - Counter mods (quest mods) are outside the budget: nothing above sees them.
- Foe hit = damage a second × its cooldown, rounded to a whole number (≥ 1); HP rounded (≥ 1).
- Names: foe name = its type's singular + archetype (e.g. "Skeleton Guardian"), "Elite …" / the boss's card name; the card
  call's names, when present, replace them in order (one AI call names the whole set, point 136; keep the existing card
  call working, add no new call).

## 6. Odds, estimate, auto-player

- The shown odds stay the real fights played out (playOut). `quickQuest` / `estimateFight` (the auto-player's quick
  search) must keep working on the new foes; keep them simple (treat the line's HP and damage a second as the plain line).
- The auto-player must still run (`games.ts` / goldens): regenerate the WP golden and any fixtures the change moves;
  tests that encode old numbers are restated, never weakened to pass.

## 7. The checks (Build 2; Quest Play "Skill checks", points 153-158)

- Checks a quest: easy 1, medium 1-2, hard 2-3, nightmare 2-3, rolled when the card is dealt and shown on it. They sit
  between the fights, before the boss fight (easy: before its one fight). The first is the reward check, the rest deterrents.
- **The reward check's prize:** the quest's most valuable loot piece (a drop of the reward's pull: lootbox, recruit /
  captive / Material Unknown, item, goods; every kind has a node), taken out of the reward and put on the check; if the
  reward has no piece, 30% of the reward budget in gold (the rest of the reward shrinks by that much). Pass: the squad
  gets it. Fail: it is lost. Nothing else changes on a pass or a fail (the old +10% / −5% gold rule goes).
- **Its node and skill:** the node from the prize's kind (the Quest Play tables; goods: "Stores", options its home
  skill from the ledger, its gatherer's or maker's, and Athletics); several nodes for a kind: one at random. The skill
  among the node's options by the existing lean (`checkDeal`: a skill the board's squad passes at least half the time,
  else one someone on the roster holds; else any option).
- **Deterrents:** a hazard node (the Quest Play hazard table), its skill by the same lean. Fail: each merc of the squad
  loses 15% of its max HP (`P.quest.hazardHp`, = `P.foes.fightShare`, "Claude's, a normal fight's damage share"), and on
  hard and nightmare the quest ends at the built `checkFailChance`.
- **Fights drop gold only:** an intermediate fight's drops are gold; the rest of the reward (the prize excepted) shows at a
  treasure node after the boss fight (a node kind `treasure`, no roll; it banks the reward). The paid total is unchanged.
- The Map: its carrier checks at effective level × 1.1 (+10% Effectiveness, the T1 / T2 rule, Build 3 sets the number).
- The card and the run screen show the node name, the skill, the prize (or "hazard: lose 15% HP / may end the quest"),
  the odds. The AI's line is optional (keep the card call; a missing line shows the node's name).

## 8. The quest mods and battle items (Build 3; Enemy Mods sections 3-6, R99)

- Quest mods are the counter mods only: easy and medium none; hard one T3 on every foe; nightmare one T3 (every foe) and
  one T4 (every foe: Enemy Mods section 5, R99; audit fix). Remove Swarm, Single target, Evasive, Volatile, Venomous and the starred quest-mod
  stars (counter mods have no stars). The T3 list: Regenerating (each foe heals 100% of the squad's mean merc damage a
  second, every second, by itself), Vampiric (the damage the foes deal heals the most hurt foe (1 + E) ÷ 3 of it, E the
  balanced squad's combat Effectiveness at the card), Thorns (a Melee or Ranged hit hurts its attacker ¾ of that foe's
  hit), Mirrored (the same for Magic and Spirit), Ethereal (the foes take half from Melee and Ranged), Ambush (the squad
  at half speed for the first 10 s of each fight, 20 s in the boss fight), Fire-, Frost-, Storm-touched (the foes' damage is
  that element, × 1.5), Iron-skinned (Physical), Hex-skinned (Spirit), Radiant-skinned (Dark) (each foe takes ⅔ of all
  damage until a bomb of that element hits it; then it takes × 2 from that element's bombs). T4: Herculean (× 2 damage),
  Frenzied (× 2 speed), Ironclad (takes ½), Undying (rises once at full HP).
- Counters (squad-wide, all quest, carrier down or not, only on a quest with the mod): a T3 item disables its mod and the
  squad deals +20% to the foes with it — Melee coatings Venom (Vampiric), Corrosive (Thorns), Soulbane (Ethereal); Spirit
  charms Withering rite (Regenerating), Null ward (Mirrored), Vigil charm (Ambush); Magic ward scrolls Fire / Frost /
  Storm (the squad takes 5/9 of that element; no +20%); Ranged bombs Shrapnel (Physical), Spirit, Dark (its first throw
  opens each fight and breaks every foe's skin; then a throw every 2 s hits every foe for 5% of the squad's damage a
  second, × 2 on a broken skin of its element). A T4 item mitigates its mod to × 1.3 (Undying: rises at 30%) and the
  squad deals +69% to the foes with it. Remove the old poisons, blessings' own buffs, Purifying incense, Paralytic,
  Numbing, Explosion, Arcana, the Fire / Frost / Lightning Bombs.
- T1 / T2 at +10% on their carrier (E-0387, derived): Whetstone +10% damage, Padded jack +10% max HP, Bandages +10% of max
  HP over the quest, 10% ÷ (fights − 1) more at each between-fight heal, Healing draught once a quest below 50% HP heals 10% of max HP, Smelling salts once a quest at
  0 HP stands up at 10% HP with no injury, Map +10% effective level on its carrier's checks.
- The Arsenal's unlocks and the goods each item uses: keep the groups (coatings on poison goods, charms on charms, ward
  scrolls on magic scrolls, bombs on bombs); the ledger and production chains change only as the item list does.
- Danger checks (R99) on the reference are Claude's derivations already on the page; implement the numbers as given.

## 9. Build 3's extras (from Build 1's confirming run and R88)

- **`P.fight.formSpread` 0** (derived, R88 / R95: "a winnable quest is won for sure", "no in-fight luck budgeted", the
  designer's point 82: "80% of that quests have 100% chance, the other 20% has 0% chance"). The form factor (foe hits × e^U,
  U ±0.52) was E-0043 r8b's way to spread the odds, which the ruling now forbids; Build 1's run lost a third of easy quests
  to it at the edge. Crits stay. Tests that set it explicitly keep doing so.
- **Drop the level offsets** (R88, the designer, point 51: "drop level offset"): every card at the squad's level.
- **Easy cards ask for no boss name** (easy has no boss, point 136).

## Tunables (new, in P, each with a comment citing its rule)

`P.foes.versionBonus` 0.5, `P.foes.roll` [0.9, 1.1], `P.foes.count` [2, 4], `P.foes.fightShare` 0.15, `P.foes.edgeMargin` 1,
`P.foes.length` { normal 10, easy 12, boss 20 }, `P.foes.cooldown` 2 (Claude's, open: Foe Archetypes waits for the combat rework), `P.foes.mediumElite` 0.5.

## Machine and repo rules

Work in `/home/irvan/airaider-fix` only (branch fix/inline) unless told your own worktree. Never touch ports 5174/3211,
5175/3212, 5180/3213; never `pkill -f`; never write `v5/saves`; never edit `v5/.tmp/` or `experiments/E-0359-*/prompts/`;
heavy steps (`npm test`, golden regen, any bench) under `flock /tmp/airaider-heavy.lock`; no OpenAI calls, no image calls,
AI off in every test. Do NOT edit `docs/design/balance.md` or the artifacts (the coordinator does). Typecheck
(`cd v5 && npx tsc --noEmit`) and the suite must pass before you report; commit on fix/inline with
`timeout 110 git commit -q -m "..." -- <paths>` and the trailers
`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and
`Claude-Session: https://claude.ai/code/session_01H3kcrRPjW5cJmuztPwhLfB`; run `node tools/rec.mjs index` then `check`
before committing; never `git stash`. Do not merge to main; the coordinator merges.
