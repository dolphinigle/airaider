# E-0012 round 2, R2: support that fits D-0041 (2026-10-23)

Part of E-0012 (`round2-brief.md` "Re-test", R2). The sims are design tools, not the game; each result is stated as a principle and the numbers are this sim's. Script: `exp/r2-support.mjs` (imports the sim, owns no rules). Raw: `raw/r2s-*.txt|json` (gitignored); all tables re-print with `node exp/r2-support.mjs sum`.

## Questions
1. X8 found about a quarter of the kit dead (ally buffs, self cards): a turn spent on support loses on tempo in 3–4 round fights. X8's quick action revived support but was mostly +20% action economy, and x8-verify measured it cutting T4/T5 and conflicting with D-0041 ("everyone acts once per round", speed flips "instead of buff A, then A attack"). Which support rule revives support without that?
2. Which heal meter: cooldown or size (DD)? Does a stress price meter a Dark Heal-style heal once stress carries across quests?

## Setup (fixes for x8-verify's objections)
- **Arms** (`P.support`, engine): `none` · `quick` (one support card a round for the squad, before a merc's main action) · `quickTank` (quick only for Taunting/Guarded/shield cards) · `rider` (each support card becomes an attack at 0.7 × its skill's basic power; the support part rides on the same flip) · `hybrid` (the same at a flat 0.5 power).
- **Power separated from decision value.** For each arm and level, K.dmg is rescaled until the heuristic's quest matches `none`. Calib: 6 multipliers on seeds 1–300, then 2 multipliers on seeds 1–600 with a pooled slope (−65 quest points per ×1). Every result comes from fresh seeds 601–1200, n = 600 paired. The residual mismatch is −3…+3 points. Matched ×K.dmg (Lv 1/5/10): quick 1.13/1.16/1.17 · quickTank 1.07/1.12/1.10 · rider 1.19/1.14/1.08 · hybrid 1.09/1.13/1.06.
- **Fair T4.** The naive player plays the same rule. T4 is the heuristic minus the **better** of two naive habits: `naive` plays the rule's cards first, `naiveAtk` ignores them and attacks. This stops a rule from inflating T4 by handing the naive player a bad habit. Without it, rider/hybrid T4 was +5…+14 too high at Lv 1–5.
- **Card value vs the next-best card (swap), not an empty slot.** One random equipped instance per class per squad is replaced by the card the equip rule picks when that card is not offered. Δ = quest won with the card − won with the replacement, paired. 40–50% of replacements are attacks (63–84% for attack cards). At Lv 1 no merc knows a 5th card, so Lv 1 has no swap data.
- **Base.** R1 defaults (flip ≥ 1 landing, K hp 2.6 / dmg 0.25 / bossHp 1.15, restHeal 0.15). The R1 slope K.dmgPerLv 0.025 is applied by the script because `F()` does not read it yet. The foe basis `levelTable()` is frozen before the card rules run. Designed squads, heuristic, Lv 1/5/10, 3 rule packs at 1★ + random boss. ± = 95% interval. Within an arm, paired Δ is ±3–4. Between two arms' T4 or T5 the interval is about ±6.
- **Readability rules ON in every cell** (x8 overrides that verified power-neutral): one 'takes more' status (Exposed; Mark is a tag) · card budget for reach/area (`reachSoft` + `front`) · Taunting comes with Braced 30%.

```
node exp/r2-support.mjs calib ; node exp/r2-support.mjs calib2      # K match → raw/r2s-match.json
node exp/r2-support.mjs main n=600 seed0=600                         # arms × Lv
node exp/r2-support.mjs swap n=600 seed0=600                         # card value vs the next-best card
node exp/r2-support.mjs heal n=600 seed0=600 sup=none,rider          # heal meters
node exp/r2-support.mjs chain n=600 seed0=600 lvls=5,10              # 3-quest chains, carried stress
```

## Result 1: every rule revives support, and at matched difficulty none of them hurts the skill targets
| Lv 1 / 5 / 10 | raw power Δ quest (K×1) | T4 fair | T5 | dead support slots | support % of actions | rounds reg / boss | spike % |
|---|---|---|---|---|---|---|---|
| none | · | 12 / 40 / 55 | 25 / 17 / 15 | **22 / 70 / 70%** | 8.5 / 6.5 / 4.9 | 3.6–3.7 / 6.0–6.4 | 1.5 / 1.6 / 2.6 |
| quick | +10 / +12 / +10 | 19 / 44 / 55 | 28 / 20 / 20 | 6 / 7 / 10% | 23 / 23 / 17 | 3.5 / 5.8–5.9 | 1.6 / 2.0 / 3.9 |
| quickTank | +7 / +8 / +8 | 18 / 36 / 54 | 27 / 14 / 17 | 16 / 53 / 47% | 16 / 17 / 12 | 3.6 / 5.8–6.1 | 1.6 / 2.3 / 2.8 |
| **rider** | +13 / +10 / +6 | 18 / 39 / 54 | 21 / 15 / 13 | **6 / 10 / 16%** | 22 / 21 / 13 | 3.4–3.6 / 5.6–6.1 | 2.4 / 2.4 / 3.3 |
| hybrid | +9 / +7 / +4 | 18 / 39 / 57 | 24 / 17 / 15 | 7 / 21 / 18% | 18 / 16 / 12 | 3.5–3.7 / 5.8–6.2 | 1.7 / 2.4 / 3.1 |

(T4/T5 paired within an arm ±4–5. Dead = share of equipped support slots whose card is used on < 8% of the holder's turns. Lock 0, slog ≤ 0.8%, round-1 downs ≤ 0.1% in every arm.)
- **x8-verify's "quick cuts T4 and T5" does not hold at matched difficulty.** At fixed K the quick squad was simply stronger, and an easier fight shrinks every skill gap. Matched, quick's T4 is +7/+4/0 vs none and its T5 +3/+3/+5. No rule moves T4 or T5 beyond the ±6 between-arm noise at Lv 5–10. At Lv 1, every rule raises T4 by about 6, because a 2–3-card kit gains a real second choice.
- Rider's T5 runs 2–4 points under none (within noise). A random squad's misfit support card still hits as a weak attack.
- Use per turn when equipped (Lv 5, none → rider): ally buffs 6 → 16%, self 7 → 21%, tank 8 → 29%. Dead names: ally 24/34 → 6/34, self 26/32 → 8/32.
- Quick is the most live (7–10% dead), but it does so with +10–13 quick actions per quest on top of ~60 merc turns.

## Result 2: the swap metric says the 4-card kit is flat; liveness is the bar for support, not unique value
Card value vs the next-best card (Δ quest points, ±3–5, n 230–600 per cell):

| Lv 5 / Lv 10 | attack | heal | ally buff | self | tank | debuff-only |
|---|---|---|---|---|---|---|
| none | +2 / 0 | **+8 / +8** | −2 / 0 | 0 / +1 | 0 / +1 | −4 / −4 |
| quick | +3 / 0 | +10 / +7 | +1 / +2 | +1 / −4 | +4 / +1 | +1 / +2 |
| quickTank | +1 / 0 | +4 / +6 | +1 / −2 | −2 / 0 | **+5 / +7** | −3 / +1 |
| rider | +1 / 0 | +8 / +5 | 0 / 0 | −3 / −3 | −2 / +3 | −5 / −2 |
| hybrid | +4 / +2 | +8 / +8 | +2 / +1 | −3 / −1 | −1 / 0 | −6 / 0 |

- Only heals beat their replacement clearly (+5…+10). Attack cards are worth 0…+4 over the next pick, so the third attack adds little.
- A rule makes support **used**, not more valuable than its alternative. The one support class that beats its replacement is tank cards played as a free action (+5/+7). That matches the ledger ("a tank tool needs teeth: free action").
- X8's "heals +8…+12, the strongest class" partly survives the fair metric: heals +8 vs attacks 0…+4. Dark Heal alone is +22 / +19 (Result 3).
- Debuff-only cards sit at −4…−6 under none and rider: worse than the card they displace. No rule here covers them (x8 Open).

## Result 3: heal meter: size about 0.8 beats a cooldown; size 0.6 is too much
Δ vs meter none under the same support rule, n = 600 paired (support none; rider in brackets where it differs):

| Lv 1 / 5 / 10 | quest Δ | T4 fair | heal % of actions | heal card vs next-best (Lv 5 / 10) | Dark Heal vs next-best (Lv 5 / 10, n 163 / 132) |
|---|---|---|---|---|---|
| none | · | 12 / 40 / 55 | 5.5 / 8.5 / 11.2 | +8 / +9 | **+22 / +19** |
| cooldown (ally heals without cd/uses get cd 1 = Dark Heal only) | −3 / −3 / −3 | −2 / −3 / −3 | 3.9 / 7.1 / 9.9 | +5 / +7 | +12 / +17 (rider +15 / +8) |
| size 0.6 (all ally heals ×0.6, no cd) | −3 / **−7 / −9** | **−3 / −7 / −9** | 5.5 / 8.4 / 12.0 | +5 / +4 | +7 / +10 |
| **size 0.8** | −2 / −2 / +1 | −1 / −2 / +1 | 6.0 / 10.1 / 13.7 | +7 / +8 | +13 / +15 |

- The cooldown rule is a one-card patch: only Dark Heal lacks a cd or uses. It costs 3 quest points and 2–3 T4 points everywhere.
- Size 0.8 is power-neutral (±3), keeps T4 and T5, and cuts Dark Heal's lead as much as the cooldown does. Healing becomes more frequent and smaller, which is DD's model. Size 0.6 overshoots: heals stop saving runs, and good play loses 7–9 points of its edge.

## Result 4: a stress price does meter a heal once stress carries
3-quest chains (same units; between quests 50% of missing HP back, stress −10), Lv 5 / 10, squads holding a stress-priced heal (Dark Heal 6, Dark Heal All Allies 10; 249 / 301 of 600):

| holders | link-3 won % | stress/merc after link 3 | Breakdown mercs per squad after link 3 | stress-heal uses / fight, link 1 → 3 | whole chain won (Δ vs ×1, paired) |
|---|---|---|---|---|---|
| price ×1 (as written) | 70 / 77 | 77 / 77 | 1.38 / 1.41 | 1.27 → 1.33 / 1.17 → 1.29 | 42 / 52% |
| price 0 (free) | 79 / 83 | 61 / 61 | 0.70 / 0.74 | 1.34 → 1.76 / 1.19 → 1.46 | +5 ±5 / +7 ±5 |
| price ×2 | 66 / 69 | 82 / 81 | 1.72 / 1.70 | 1.13 → 1.20 / 1.08 → 1.25 | −6 ±5 / −8 ±5 |
| price ×1 + cd 1 | 70 / 74 | 76 / 77 | 1.37 / 1.43 | 0.84 → 0.97 / 0.82 → 0.99 | −7 ±5 / −7 ±5 |

- In link 1 the price is invisible: free 79 vs priced 80%. By link 3 the price has doubled Breakdowns, cut use by about a quarter, and cost 5–7 points of chain success. Doubling it costs as much again. Squads without a stress heal are identical across arms (exact 0, the control).
- **X8 fix 3's premise ("a stress price alone does not meter a heal, because stress is paid between quests") is refuted** once the chain is simulated. That premise came from a sim with no carried stress. With D-0042's carried stress, D-0072's price is a real meter. Adding a cooldown on top is a second meter that costs as much as doubling the price.
- Dark Heal is still the top single card (+19…+22 vs next-best in one quest). Its price is paid later, which is the Dark identity (D-0072: "power now, a WIL check later").

## Readability rules: on, power-neutral
On − off, support none, K×1: quest −1 / 0 / +1 (±3–4). T4 12 vs 18 at Lv 1, 40 vs 39, 55 vs 55. T5 25 vs 28, 17 vs 19, 15 vs 17. The one watch item is Lv 1 T4 −6 (±6): the front +20% helps the naive habit of hitting rank 1. Kept on: Exposed as the single 'takes more' status with Mark as a tag, the reach/area card budget, and taunt + Braced.

## Verdict (principles)
1. **C12 Tempo beats value in 3–4 round fights: a card that neither damages nor heals must not cost the merc its damage.** **Recommended rule: support rides on action (rider).** Each support card is an attack in its skill's reach at about 0.7 × the skill's basic hit, and its buff, guard or cleanse applies with the same flip. It revives support almost as well as the quick action (dead slots 6/10/16% vs 6/7/10%; none 22/70/70%). At matched difficulty it keeps T4 (18/39/54 vs none 12/40/55) and T5 within noise (21/15/13 vs 25/17/15). It adds no actions.
2. **D-0041 conflict, addressed.** Rider keeps "everyone acts once per round" by construction: one card, one action. A buff lands after the hit, so it pays off on the next attack, in whatever order the next speed flip makes. "Buff A, then A attacks" in the same turn cannot happen. Quick is exactly that pattern, plus about 20% more actions, so it is ruled out by D-0041's own words. QuickTank (a free tank action only) also breaks "once per round" and leaves 47–53% of support slots dead at Lv 5–10. Its one merit is that tank cards beat their replacement (+5/+7), which is what the findings ledger asked of taunt.
3. **Rider changes the math; recalibrate with it.** Its power gain is +13/+10/+6, falling with level. The matched foe hit is K.dmg ×1.19/1.14/1.08 on today's slope, about **K.dmg 0.30 with dmgPerLv 0.012** (from 0.25/0.025). Boss fights drop to 5.6–6.1 rounds, the bottom of T1's 6–10 band, so bossHp wants a small rise. Spikes rise to 2.4–3.3% (< 5).
4. **The 4-card kit is flat** (swap ≈ 0 for every class but heals). Support should be judged by being picked when it fits, not by beating an attack in a swap. Debuff-only cards lose to their replacement (−4…−6) under every rule. Next candidate rule: riders for debuffs too.
5. **Heal meter: meter sustain by size and by what the campaign carries, not by cooldown.** Every ally heal is smaller (×0.8) and always available, which is DD's model and power-neutral. A stress price meters across quests once stress carries: free → priced is −5…−7 chain points and 2× Breakdowns. The cooldown rule is a one-card patch that costs 2–3 T4 points; ×0.6 overshoots (−7…−9 quest and T4).

## Open / for the designer
- **Ruling: the support rule.** Rider (recommended, fits D-0041), quick (the most live, but breaks "act once" and adds about 20% actions), or none. Also: is riderPower 0.7 a "card shape" the designer likes (a weaker hit plus a buff, like DD's Crusader/Vestal hybrids)?
- **Ruling: heals.** Size about 0.8 with no cooldowns, plus Dark's stress price (recommended), vs the cooldown rule.
- Not run: rollout under rider (T4's "rollout ≥ heuristic"); rider for debuff-only cards; riderPower 0.6/0.8; size 0.8 inside chains; T6 and stars under rider; a stress-aware rollout (the heuristic reads the stress price with a fixed weight).
- `F()` still ignores K.dmgPerLv; this script applies it itself (as R1 does).
