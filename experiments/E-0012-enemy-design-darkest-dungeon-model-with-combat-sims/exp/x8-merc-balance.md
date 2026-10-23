# E-0012 X8: merc-side balance (2026-10-23)

Part of E-0012 (design-v1.md §E X8). The sims are design tools, not the game; every result is stated as a principle, and the numbers are this sim's. The fixes are applied at runtime from `exp/x8-overrides.mjs`; `abilities.mjs` and `statuses.mjs` are untouched.

## Setup
`exp/x8-merc-balance.mjs` imports the sim and owns no rules. Quests are the same as in `lab.mjs` (3 fights + a random boss, fixed kits, rule-built packs, 1★, seed `s*1009+L*13`). Foe HP uses the measured real hit M′(L), which is x123's `hpM` fix. Unless stated otherwise: designed squads, heuristic player, Lv 1 / 5 / 10, paired arms (same squad, quest and fight seeds). ± is a 95% interval. A paired quest Δ at n=300 is about ±5 points; HP1 is the squad HP lost in fight 1, about ±1.
- **Card value** = the paired quest Δ between a kit holding the card and the same kit with that slot **empty**. `rem`: an equipped card is removed. `frc`: an unequipped card that fits the merc's rank goes into slot 4, compared with slot 4 empty. A card that is never used gives an exact 0 (same RNG stream).
- **Policies.** `heuristic` (sim). `h2`: the heuristic, plus it counts every use of a multi-use buff (policy.mjs counts Emboldened, Empowered and Keen once). `rcards`: a rollout that considers every equipped card each turn, which is the policy-blindness check. `quick` / `quickS`: rule emulation, explained in fix 1.

```
node exp/x8-merc-balance.mjs cards lvls=1,5,10 n=300 reps=2 fp=0.4 [ov=all] ; node exp/x8-merc-balance.mjs sum [tag=cards-ov]
node exp/x8-merc-balance.mjs blind lvl=5 n=80 keys='Skill|Name,…' pols=heuristic,h2,rcards [ov=all]
node exp/x8-merc-balance.mjs strip lvls=1,5,10 n=300          # every merc card loses one status (or the number changes)
node exp/x8-merc-balance.mjs skills lvls=1,5,10 n=1500 [ov=…]  # random squads: quest win ~ skill counts (OLS, vs the average skill)
node exp/x8-merc-balance.mjs ablate lvls=1,5,10 n=300 pol=h2|quickS [sq=random] [sets='name=ov+ov;…']
node exp/x8-merc-balance.mjs after lvls=1,5,10 n=300 rn=40     # before/after battery, T4, T5, use mix
node exp/x8-overrides.mjs all                                  # lists every edit the fixes make
```
Raw outputs: `raw/x8-*.txt|json` (gitignored).

## Result 1: about a quarter of the kit is dead, and it is the support half
By card kind (designed squads, heuristic, 600 quests per level):

| kind | share of slots Lv5 / 10 | use per turn when equipped Lv 1 / 5 / 10 | value per card (rem Δquest) Lv 1 / 5 / 10 | dead (<8% use) Lv5 |
|---|---|---|---|---|
| attack, 0 cd | 2.3 per merc | 63 / 34 / 32% | +18 / +5 / +2 | 9 of 79 |
| **heal** | 0.35 / 0.5 per merc | 32 / 20 / 17% | **+11 / +10 / +8** | 3 of 11 |
| **ally buff** | 0.6 / 0.45 | 11 / 5 / 5% | +0.6 / +2 / +0.5 | **22 of 29** |
| **self card** | 0.4 / 0.25 | 10 / 6 / 6% | −1 / +1 / −2 | **18 of 23** |
| debuff-only | 0.1 | 18 / 9 / 7% | ≈ 0 | 3 of 7 |

- **Dead cards, used on 0–3% of turns:** Encore, Bless Ally, Bless All Allies, Haste All Allies, Embolden Self and Ally, Cash In Blessings, Calm Ally, Calming Song, Chill Into Shield, Chilling Ice Shield, Ice Shield, Sharpen Ally, Cauterize Wounds, Order Flank, All-Out Bender. Also dead: Shield Ally (1–4%), the Riposte/Brace stances (4–6%), Knockback Shield Bash (6–7%) and the all-ally heals (5–9%).
- **Not policy blindness.** The rollout that considers every card used dead cards only 0–8 points more often, and their value stayed within noise (`blind`, Lv5). The only clear blind spot is **Dark Heal**: rollout uses it 62% vs the heuristic's 38%, and its fight-1 HP value rises from 1.5 to 10.6 points.
- **Tempo is the cause, not the size.** The support fix below raised every pure damage buff to 1.5 attacks of payoff. With the count-aware policy (`h2`), mercs then used those buffs on 31–65% of turns and **lost HP and quests** (Embolden Ally −31 ±23, Emboldening Song −22, Empower Next Action −5 HP1). The rollout declined to use them (11–14%). In a 3.5-round attrition fight, damage now kills a foe a round sooner and removes its later actions, while a buff pays back after the fight is half over. **A support turn loses on tempo whatever its size.**

## Result 2: the dominant cards are reach plus heals
- **Strict-better siblings.** Chilling Lance (120% to any rank, plus Chilled, 0 cd) against Ice Shard (100% to ranks 1–3). Arcing Bolt (160% total across 3 foes) and Chain Lightning (180%) against Shocking Spark (100%). These are the most-used cards by share of all merc actions at Lv10: Lance 8.2%, Arcing 7.4%. Lance's rem value is +27 / +13 / +6 and it is used on 72% of turns when equipped.
- **Heals are the strongest card class.** Δ is +8 to +12 per card, against ≤ +5 for a mid- or late-level attack. This follows from C3: attrition across a quest is the challenge, and HP is the resource. Dark Heal (120%, 0 cd, 6 stress) is the top card at every level, +18 / +23 / +20, about twice Holy Heal Ally (100%, cd 1).
- **Per-skill power spread** (random squads, n=1500 per level, quest points per merc holding the skill vs the average skill, ±3–5): **Dark +5 / +10 / +13**, Lightning +9 / +8 / +4, Holy +5 / +3 / +7. At the bottom: **Unarmed −3 / −7 / −4, Shooting −5 / −4 / −5, Polearm +3 / −3 / −6, Weapon and Shield, Single Weapon at Lv5–10**. Top three minus bottom three: **17.5 / 13.0 / 13.3 points per merc**. The magic lines combine back-rank safety, reach to any rank and the heals.

## Result 3: status numbers barely matter today
Every merc card loses one status, with foes untouched (n=300 paired):

| removed from all merc cards | Δ quest Lv 1 / 5 / 10 |
|---|---|
| Mark · Exposed · Weakened · Stun · Taunting · Guarded · Blessed · Haste · Regen · Braced | all within ±2.3 (noise ±5) |
| Shocked | **−3 / −2 / −3** (the only 'takes more' with a steady sign) |
| all four 'takes more' (Mark, Exposed, Shocked, Sundered) | −2 / −4 / −1 |
| Riposte | −2 / −2 / −1; at 100% (from 60%) +1 / +1 / 0 |
| merc DoT (15%) | −1 / −1 / +1; at 25% +0 / +1 / +3; at 35% +2 / +1 / +4 |
| self-shield on hits (Shield Strike, Strike and Shield) | **−5** / 0 / +1 |

- **Overlap is a readability problem, not a power one.** A merc attack hits a target carrying two or more 'takes more' statuses in 0.0–0.1% of cases. The mean damage-taken multiplier on merc attack targets is ×1.02–1.03.
- **Taunt** (rem): Taunt and Shield is used on 15% of turns, Defender Taunt on 4%. Neither has value beyond noise, which matches the findings ledger ("taunt was never worth a turn").
- The statuses don't lose because their numbers are small. They lose because fights last 3.5 rounds, a status lasts 2 rounds on one foe of four, it lands 70% of the time, and a turn spent on it costs a hit (Result 1).

## Fixes (classes, one rule each; `x8-overrides.mjs`)
| # | rule | what it touches | measured |
|---|---|---|---|
| **1** | **Quick support. A card that neither damages nor heals is a quick action: one per round for the squad, before a merc's main action.** Rule emulation in `quickS`. It needs one engine rule, so it is not in the overrides file. | every buff, shield, cleanse, stance, taunt and guard card | Support use goes from 5–7% to 20–25% of turns. Dead support cards at Lv5: 22/29 and 18/23 before, ~0/4 after (n=150). Ally-buff value at Lv10 goes from +0.5 to +4.9, self cards from −2.2 to +6.5. Quests +6 / +10 / +10 at fixed foes (the once-per-merc variant gives +8 / +16 / +10 and is too strong). |
| 1b | `support`: pure buffs pay ≥ 1.5 attacks (count raised to 3 first, then potency); defensive buffs last 3 (DD's 3 rounds). | 42 cards | Alone: 0 ±1 with either policy (tempo, Result 1). Kept for DD feel and so that quick buffs matter. |
| **2** | **Card budget. A 0-cd card hitting ANY rank from the back deals ≤ 100% to one foe and ≤ 140% in total over all its targets; a 0-cd card used from rank 1 that reaches only foe ranks 1–2 deals 20% more** (`reachSoft` + `front`). | 4 nerfs (Chilling Lance 1.2→1.0, Arcing Bolt 0.8→0.7, Chain Lightning 0.8→0.62, Ricochet 0.9→0.84), 54 front cards +20% | Near power-neutral: −3 / −2 / +1. (Under the harder version, Lance's share of actions at Lv10 dropped from 8.2% to 2.0% and Arcing Bolt's from 7.4% to 2.6%.) Skill spread (top 3 − bottom 3) 17.5 / 13.0 / 13.3 → 15.9 / 10.5 / 13.9. The harder version (`reach`: any-rank ≤ 90%, area ≤ 130%, no front premium) cost −10 / −10 / −6 and left the spread unchanged, so it was rejected. |
| **3** | **Sustain is metered: every ally heal has a cooldown or limited uses** (`heal`). A stress price alone does not meter a heal, because stress is paid between quests. | Dark Heal cd 0→1 | −3 / −4 / −2. Dark Heal stays the top card (+20), which is the heal class, not an outlier. |
| 4 | **Tank tools have teeth: Taunting always comes with Braced 30% for as long** (`taunt`). | 5 cards | 0 / +1 / +1 (noise). Taunt and Shield's use goes from 15% to 32%. |
| 5 | **One 'takes more' status: Exposed, strongest wins, never stacks. Mark is a tag that payoffs and foe targeting read, with no effect alone** (DD's Mark) (`exposed`). | 5 Mark cards | Power-neutral: −1 / +2 / +1. Keep Shocked as Lightning's one-hit spike (a different trigger, and the only status with measurable value). Keep Sundered as the armor matchup tool (C6). |
| 6 | **Delayed damage pays interest: merc DoT ticks 25% of the hit (3 ticks = 75%)** (`dot`). | `P.dotShare` 0.15→0.25 (merc only) | 0 / +1 / +3. |

**Final set** = quickS + support + reachSoft + front + heal + taunt + exposed + dot, at today's foe numbers:

| | Lv 1 | Lv 5 | Lv 10 |
|---|---|---|---|
| quest, designed squad (before: heuristic / h2) | 69 → **75** | 72 → **83** | 78 → **86** |
| T4 smart − naive (before) | 21 → 26 | 46 → 55 | 56 → 64 |
| T5 designed − random (before) | 27 → 25 | 22 → 20 | 17 → 16 |
| fight-1 HP lost (before) | 20 → 19% | 20 → 17% | 19 → 16% |

The overrides alone (no quick rule, h2) move quests by −4 / −5 / +2. The ~+10 rise comes from the quick rule turning a quarter of the kit live, so **re-run X1 (K.hp / K.dmg) after adopting the quick rule** to bring quests back to 60–80%.

## Verdict
1. **Combat principle (new, C12): tempo beats value in short attrition fights. A turn that deals no damage and no healing must not cost the merc's attack.** Support therefore rides on action. The tested way is a quick action, one per round for the squad. The untested alternative is DD's own way: buffs as riders on attacks, which needs an `allies:` status target on attacks. Bigger or longer buffs do not fix it; that was measured.
2. **Card budget is one formula, not per-card patches.** Reach, area and riders are paid from one hit. Back-rank any-rank cards are priced below front-line cards, because the front takes the hits (DD: melee hits hardest). "Strict-better sibling" is the smell to look for, which is how Lance and Ice Shard were caught.
3. **Heals are the strongest class, and that is right under C3.** Meter them by cooldown or uses, never by stress alone. Every skill line without sustain or protection needs more damage to match, and today's weapon lines don't have it.
4. **One effect, one status name.** Exposed is the 'takes more' status, Mark is a tag, Shocked is the next-hit spike, Sundered is the armor answer. Stacking is not a power risk (0.1% of attacks).
5. **Statuses don't decide fights today** (each class within ±3 quest points). With quick support and 3-round buffs they get a turn to matter; re-measure after recalibration.

## Open
- Skill spread is still about ±5 points per merc (Dark and Holy high, Shooting, Polearm and Unarmed low). The card fixes cut it only 0–20%. Next, look at the low weapon lines' coins and attributes, their ranks, and their lack of sustain, skill by skill.
- Debuff-only cards (Curse of Weakness, Triple Curse, Weaken All Foes: 4–9% use, value 0) target foes, so the quick rule above does not cover them. Test "debuff-only cards are quick too".
- Quick-action AI: `quickS` picks the best quick card by h2's score whenever its score is positive, and the player-facing rule (one per squad per round) needs a designer ruling.
- `h2` shows policy.mjs undercounts multi-use buffs (Emboldened, Empowered and Keen count once). The heuristic should count uses if buffs get longer.
