# Playtest: Step 1 skirmish (text UI)

2026-10-24 · Claude, played by hand through `npm run -s cli -- new/show/info/do`, one command per decision, reading every screen and event line. Saves: `saves/pt1.json` to `saves/pt5.json`.

## Fights played (10)

| # | run | level · size · family | kind | result | rounds | notes |
|---|---|---|---|---|---|---|
| 1 | A (pt1) | L1 · 4 · Bandits + Beasts | hallway | win | 2 | marker/payoff pair killed first |
| 2 | A | L1 · same squad | room | win | 3 | Bone Caller's Call Fodder did nothing (**bug 1**) |
| 3 | A | L1 · same squad | boss (Beasts) | retreat | 3 | no healer; Aiko to 3/3 injuries; Big Shot round 3 even though both crew died round 2 (**bug 2**) |
| 4 | B (pt2) | L3 · 3 · Bandits + Beasts | hallway | win | 3 | "Victory!" printed in the middle of an area hit (**bug 3**) |
| 5 | B | L3 · same squad | hallway | win | 3 | Mira to Death's Door, Jabari 1 HP |
| 6 | B | L3 · same squad | room | retreat | 1 | 3 foe actions before any merc: two mercs on Death's Door before the first input |
| 7 | C (pt3) | L7 · 4 · Cult + Bandits | room | win | 2 | 122% threat pack still folds in 2 rounds |
| 8 | C | L7 · same squad | hallway | win | 5 | Armor Break into Throw (0-35); Korrath to Death's Door 2/3 |
| 9 | C | L7 · same squad | boss (Cult) | retreat | 2 | Korrath at 3/3 injuries, retreat to save him |
| 10 | D (pt4) | L3 · 4 · Undead | boss | **win** | 8 | best fight of the session; Throk died at boss 10/108 HP |

Coverage: levels 1, 3, 7; hallway, room, boss; three 3-fight attrition runs (A, B, C); 3- and 4-merc squads; Bandits, Beasts, Cult, Undead (+ Constructs guest). A short auto run (pt5, Undead room with a Bone Caller) checked summoning after the fix.

## Bugs found and fixed (each has a regression test in `test/playtest.test.ts`)

1. **Summoners never summoned.** `Bone Caller uses Call Fodder. Bone Caller calls for help, but none comes.` No summon template was ever passed into skirmish fights, so the Caller lost a turn every time it rolled Call Fodder. Fix: packs carry a Fodder template from the summoner's own family (`Pack.templates`), and a summon card is unusable when there is no template or no free rank (the foe AI no longer wastes the turn).
2. **A fresh boss crew loaded the gun on the round it arrived.** Both crew died in round 2 (gun 3/4), then round 3: `Feral Crew C rushes in to crew the gun!` → `gun is LOADED: Big Shot this round!`. Killing the crew bought nothing. E-0012's order is load first, then call fresh crew; restored. Now: `Bone Crew C rushes in to crew the gun!` → `gun: load 2/4, fires in 2 round(s)`.
3. **The fight ended in the middle of an action.** An area hit that killed the last foe printed `★ Victory!` and then kept resolving on the corpse behind it; a killing Shield Strike gave no shield. Now the whole action resolves, then the fight ends.
4. **Fight-start shields were silent.** Mira (Zealous) took `7 Physical (3 on shield)` with no line ever saying she had a shield. Now: `Mira starts with 3 shield.`
5. **A Slow landed mid-round was wasted.** `Bandit Warden gains 2 ⏪ slow`, and at its turn that same round `⏪ slow spent`, having changed nothing. A Haste/Slow copy is now spent only after it has set a turn order. The order line marks it: `Warden ⏪4.7`.
6. **Previews:** heal previews ignored missing HP (`Heal Ally → Howl heal 0-7` at 35/36), now `0-1`; shield amounts were missing, now `shield 0-6`; a Gamble card showed `18🪙@52%` and then flipped `○○○○○○○○○○○○○○○○○○ 0/18`, and it now adds `Gamble: all heads or all tails`.
7. **Choice noise:** Cleanse Ally offered 8 picks (target × ally) with nothing to cleanse. It now lists only allies who have a bad status, or one pick when no ally has any.
8. **Text:** `gains 2 ⚔⬇ physicalVuln` now reads `Physical Vulnerability`. `Mog resists ⊕ marked (65%)` now reads `(it had 65% to land)`. `holds its ground (50%)` now reads `stands firm (the move had 50% to land)`. Intents now name their riders: `Spit Venom → Lirien (7.2 Phys + Poison)`. An area intent used to read `Big Shot → all from Mog` and now reads `→ every merc`. A kit card with no target in reach now shows `✗ … [no target in reach]` instead of `•`.

## Bugs and questions left (not fixed)

- **Corpse block beats the boss rule** (design question). Corpses hold ranks, and fresh crew need a free rank. If you kill both crew in round 1 and never clear the corpses, the line stays full and the Big Shot never fires: in fight 10 the gun sat at `2/4 (no crew loading)` for rounds 2 to 5. It came back only because I cleared a corpse to cleanse with a rider. DD-faithful, but it makes the one boss rule easy to turn off.
- **A push moves a corpse.** A killing Knockback Strike prints `Bone Wailer's corpse holds rank 2. Bone Wailer is pushed back to rank 3.`, and Far Knockback Throw offers `push 100%` against a corpse. The design is silent on this, and it is useful to the player (it pulls back-rankers forward).
- **The engine picks the direction of a merc's "step either".** Sable's Deep Throw and Step swapped her back and forth, three times dragging Lirien (the healer) into rank 2. It should be the player's choice, or at least previewed.
- **No formation step before a fight.** The squad builder put Rin (Taunt r1-2, Shield Bash r1) at rank 3 and Thalia (Far Knockback Throw r1 only) at rank 4. Fixing that costs turns (D-0205 swap is a turn). Between fights a battered merc can't be moved off rank 1 either: Korrath entered the boss on Death's Door at rank 1.
- **Regen on Death's Door is a stress fountain.** Lirien on Death's Door with Regen + Poison went `Regen 2 → leaves Death's Door → poison 3 → is at DEATH'S DOOR!`. Each turn that counts as a fresh "downed": +10 for her, +15 for every ally, and 1 injury. It follows the letter of "downed = entering Death's Door", but it reads badly.
- **Retreating on a merc's own turn comes after that merc's DoT tick.** Her ailments tick before her choices show, so retreating on her turn can't save her from them. You have to retreat on the turn before.
- **Monster boss casters hit Physical.** `Gaze of Doubt 7.2 Phys`, `Spit Venom 7.2 Phys`. Mercs have no Defense anyway, but the family flavor is lost.
- **Small text issues:** `Mira uses Shield Ally → Feral Rabble.` doesn't name the shielded ally. `Mog: 💨 dodge spent.` followed by damage doesn't say the dodge failed. Support cards show the rider's skill (`Hide (Lightning)`).
- **Rider × target lists are still long:** Bless Ally 16 picks, Order Fall Back 4-8.

## Feel notes

**Bosses are the game right now.** Fight 10 (L3 Undead, fresh squad) was the best fight: 8 rounds, with real decisions every turn. Shown intents made healing and bracing meaningful (`⚑ intends Spit Venom → Lirien` → Lirien plays Regenerate and Brace, and Block halves both hits). Cleanse-plus-rider on poison was worth a turn. Killing crew bought rounds, and clearing a corpse traded melee reach for gun time. The win cost Throk's life at boss 10/108 HP, a real "retreat or sacrifice?" moment.

**Bosses are brutal for a squad without a healer, and both shown actions often stack on one merc.** `Spit Venom (shown) → Aiko` twice in a row: 24 → 9 → 2 HP plus 3×3 poison ×2, so Aiko was on Death's Door before her turn came. The same thing happened to Lirien twice and to Sable once. It is readable (you see it coming), but at L1 there is nothing to do about it. The fight-3 squad of 4 dealt about 15 a round against 77 HP while taking about 13 a round plus a 44-total Big Shot at round 3.

**Hallways and rooms are too short and too safe at 4 mercs.** L1 hallway 2 rounds, L1 room 3, L7 room 2 rounds against a 122%-threat pack. A crit Spark one-shots a 26 HP Mender:
```
Lirien flips ●●●●●●●●●●●●●●●●●●●●● 21/21 CRIT!
Cultist Mender takes 22 Lightning (CRIT) → 0/26 HP.
```
They matter only as attrition. Attrition does bite (runs A, B and C all broke on fight 3), but the damage comes mostly from the opening volley, not from decisions.

**Foes often act before any merc.** At L3, foe flat speeds of 6.6 beat most merc DEX flips (2-6). Fight 6 opened like this:
```
Bandit Cutter A uses Leap and Throw → Mira … Mira suffers Ringing Ears (3/3 injuries).
Feral Rabble uses Skitter Strike → Jabari … Jabari is at DEATH'S DOOR!
Bandit Cutter B uses Deep Throw and Step → Jabari … (2/3 injuries).
▸ 🔱 Jabari's turn.
```
The only sensible input was retreat. Getting no agency in round 1 feels bad.

**Statuses decide fights, and that's the good part.** Order Armor Break into Throw took the max hit from 0-23 to 0-35. Weakening Blow halved the Brawler's Cleave (`🥀 weak spent … takes 3`). A cheap Close Shot stripped the Warden's Block before Lirien's big Spark. Shock tags add a steady +1 to +4. Curse visibly cuts the heads chance (`14🪙@35%`). Lucky Flips' Bless cancelled a Curse 1 for 1. Poison is the boss's real damage. Taunt and Block on the Warden made it a wall worth pushing back (`Far Knockback Throw → Warden pushed back to rank 3`, so it can only Flail).

**Heals are small.** The 15% cap gives 4-7 HP against a boss hit of 8 plus 3×3 poison. Healing mostly delays Death's Door by one hit. Cleanse is better value against a poison boss.

**Coins are swingy, and that's fine, but streaks sting.** At L1, Fenn flipped 3/9, 2/9, 2/9 at 50%. The unlabelled Gamble heal flipped 0/18 (now labelled). Crits (all heads) are a joy.

**Stress barely mattered.** The session's peak was 45, from Death's Door events, Cult's +2 per hit and retreats (+20). I met no Horror. Stress never changed a decision.

**Death's Door reads well.** `💀DEATH'S DOOR 🩹2/3 (Bad Back, Sprained Wrist)` makes the retreat call obvious. Injuries show up in later turns: after Ringing Ears, Aiko's Frost Strike dropped from 8 to 6 coins.

**Corpses are an interesting tool:** clear one to bring a back-rank boss into melee, or keep it to block reinforcements. See "Corpse block" above: right now keeping corpses is too strong.
