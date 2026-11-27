---
id: D-1132
title: "The Embassy has toggles (Guest Linens / Travelling Cloaks / Jewelled Gifts), so its favour steps are back on the full row (9 / 18.7 / 38.5 WP, decay 18.8 / 39.2 / 80.7); the Morale thresholds carry one everyday moodlet's leeway (at most 2)"
status: accepted
date: 2026-11-27
decided-by: designer      # the toggles, their goods and the leeway's allowance are the designer's (D-1103 points 500, 503, 504, 506); the numbers are derivations on the paper (balance.md principles 1-3); the names and the leeway's reading are Claude's
supersedes: []
amends: [D-1128]          # its section 4's toggle-less Embassy reading and the two factions keys
superseded-by:
evidence: []
sources: []
---

## Context

D-1128 found that the Embassy, built without toggles (D-1122), runs at the row's Effectiveness less the toggles' share, so one worker made 83 / 68 / 61% of the row's Merc WP, and re-derived the favour steps smaller. The designer, verbatim (D-1103 point 500): "(1) embassy should have toggles. wtf pls fix it. pls propose the toggles. then fix the balance"; on the goods (point 503): "your proposal is fine." / "bbut parchment fits better yea" / "so flowers, parchment, dye" / "or linen, parchment, dye" / "actually linen, parchment, gems"; then (point 506) "for your question above, ok change the T3 goods to like clothes or something"; and the coordinator's relay: "pls fix the 'balancing' you did because of the embassy toggles lack". On section 6 point 10 (the moodlets' "at least 1" floor holding a T1 merc a level), point 504: "5) its fine. if neede you can give 1-2 morale leeways to the leveling requirements." Pen and paper only (balance.md principle 4); own keys only (the parked `apply` drift stays).

## Decision

### 1. The Embassy's toggles (points 500, 503, 506)

One toggle a tier like every production building (R18: net +25 / 35 / 45%, shown twice, a −/+ spending level behind the Fine / Lavish supplies upgrades, drawing goods worth its net × the building's base WP):

| Tier | Toggle (Claude's name) | Good |
|---|---|---|
| T2 | Guest Linens | linen (T1, "T1 as T2 is fine") |
| T3 | Travelling Cloaks | cloak (T3; point 506 replaced parchment, so R19 holds unchanged) |
| T4 | Jewelled Gifts | gems (T4) |

Built as data: the Embassy card in `docs/production-chains.html`, ported to `v5/src/engine/data/ledger.json` (`npm run port-data`; the port's unrelated `foes.json` drift was not taken). The engine's tree, Effectiveness, toggle draw, both UIs' toggle lines and the auto-player's toggle habits are the generic ones every production building uses, so nothing else changed; the text UI shows "Toggle Guest Linens ON · step 2 [#..] +50% effectiveness, costs linen worth 25% of its work before effectiveness" with its `tog1` switch. R19's check is unchanged (an earlier draft of this pass loosened it for parchment; point 506 made that moot and it was reverted).

### 2. The favour steps back on the full row (point 500)

With toggles the Embassy's worker runs the row's Effectiveness, toggles in: the row's Merc WP (R1, R16-R18). The ladder re-derived on today's table, by R106's formula unchanged (a step's decay = the value lane's WP + 0.1 of a worker at its free step's row, over favour's 0.5 WP; the 10 step's 1 a week the designer's):

| Step | Its row | Value lane WP | Free lane upkeep | Decay (favour a week) | Workers at its row |
|---|---|---|---|---|---|
| 10 | | | | 1 (the designer's) | |
| 20 | Lv 6 | | 0.39 | 0.8 | 0.04 |
| 40 | Lv 11 | 9 | 0.39 | 18.8 | 1.04 |
| 80 | Lv 11 | 9 | 0.9 | 19.8 | 1.10 |
| 160 | Lv 16 | 18.7 | 0.9 | 39.2 | 1.05 |
| 320 | Lv 16 | 18.7 | 1.87 | 41.1 | 1.10 |
| 640 | Lv 21 | 38.5 | 1.87 | 80.7 | 1.05 |
| 1000 | Lv 21 | 38.5 | 3.85 | 84.7 | 1.10 |

A value reward (8 weeks of its step's WP) is 72 / 149.6 / 308 WP, 720 / 1,496 / 3,080 gold (the pulls). These are exactly the page's numbers before D-1128 (point 379's reading on the full row); today's table gives them back unchanged. Quest favour (R107) is untouched; one faction's deals (1.0 / 2.8 / 9.8 WP a week) still cover the free lane's 0.1 worker, now 0.9 / 1.87 / 3.85.

Undone from D-1128: R106's rule text, status and check (it now also asserts the Embassy has one toggle a tier, T2-T4); the "factions" generated block; section 6 point 11 (closed); the factions page's math table, its "Its size", "How often" and value-lane gold lines, `STEP_INFO`, the lane note (4.3% / 1.9% at 40) and the `LANE` odds table (re-run with `tools/faction-lane-odds.ts` on the restored rows: identical to the pre-D-1128 table); the `params.ts` comments; `v5/test/factions.test.ts`'s D-1128 expectations (restored to the pre-D-1128 file, which passes as it was). Nothing else in D-1128's diff read the toggle-less Embassy (the T1 winter, the biome, T5 and the moodlet findings stand). D-1128's own record is amended through this one's `amends`, not edited (decisions are immutable once accepted).

### 3. The Morale leeway (point 504)

The floor stays. On paper, the walkthrough's merc clears its next level by `gets − next`:

| Level-up to | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Margin before | 0.90 | 0.69 | 0.48 | 0.27 | 1.96 | 0.75 | 9.38 | 3.93 | 3.40 | 1.73 | 0.29 | 0.65 | 1.44 | 1.50 | 0.99 | 0.94 | 0.86 | 0.32 | 0.31 | 0.42 |
| One rival (Morale, at the level below) | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 3 | 3 | 3 |
| Margin after | 1.90 | 1.69 | 1.48 | 1.27 | 2.96 | 1.75 | 10.4 | 4.93 | 4.40 | 2.73 | 1.29 | 1.65 | 2.44 | 2.50 | 2.99 | 2.94 | 2.86 | 2.32 | 2.31 | 2.42 |

One everyday moodlet against the merc (Beside a rival, −2 points: the engine's pointsMorale, 1% a point of the level's Morale, rounded, at least 1) held 14 of the 20 level-ups (all but Lv 6, 8, 9, 10, 11, 14). So it is needed. The leeway is a term in the derivation, not a patch: R34's threshold is now the greatest convex minorant of (10 × what the merc on the row below gets − the leeway), floored, the leeway being one everyday moodlet's Morale at the row below, at most `LEEWAY_MAX` 2 (a new tunable, the designer's "1-2"), read on the hull without it so nothing loops. It comes out 1 Morale on the level-ups to Lv 2-14 and 2 from Lv 15. After it no level-up to Lv 18 is held by one rival; at Lv 19-21 a rival is 3 Morale (2% of 134-170, past the designer's 2) and still holds by 0.6-0.7. Two everyday moodlets still bite at the margins under 2 (Lv 2-5, 7, 12, 13), as do the big ones (a heartbreak, Raided). R34 gained a check: on the written table the walkthrough's merc with one everyday moodlet (up to 2 of it) reaches every level. Section 6 point 10 closed; R109's status rewritten.

Lv 2 now asks 0 Morale: before the Mess Hall a merc reads −1.9 (Clothing unmet, R103), so the Mess Hall stays Lv 2's gate. A trait at Lv 1 (5% of Lv 2's threshold) is now 0 instead of ±0.05-0.1.

### Keys written (a filtered apply: these four only)

- `factions.decay` [1, 0.8, 15.8, 16.5, 27, 28.1, 49.9, 52] → [1, 0.8, 18.8, 19.8, 39.2, 41.1, 80.7, 84.7]
- `factions.value` wp 7.5 / 12.75 / 23.65 → 9 / 18.7 / 38.5 (steps 40 / 160 / 640 at Lv 11 / 16 / 21, medium / hard / nightmare)
- `morale.forLevel` [0, 0, 1, 5, 9, 13, 17, 22, 30, 38, 46, 55, 64, 73, 84, 95, 107, 119, 136, 154, 172, 191] → [0, 0, 0, 4, 8, 12, 16, 21, 29, 37, 45, 54, 63, 72, 83, 94, 105, 117, 134, 152, 170, 189]
- `morale.roomRelicPerPoint` 1.59 → 1.56 (5% of Lv 16's Morale, 107 → 105: the threshold's own consequence, the only other key the leeway moves)

New tunable: `LEEWAY_MAX` 2 (the designer's, listed in "Who sets each tunable"). `--check` after the pass: R63 and `apply` only, both the parked drift; `apply` fell from 22 keys to 20 (the Embassy's three toggles and two supplies upgrades now count in the tree's purchases, which puts `prestige.purchase` and `base.goldBranch.prestige` back on params' 23; the parked price keys move by 0.1 WP or less and stay parked).

### Code

`docs/production-chains.html` (the Embassy card), `v5/src/engine/data/ledger.json` (ported), `v5/src/engine/params.ts` (the four keys and their comments), `tools/balance/derive.mjs` (the Embassy on `P(L)`; the leeway in the thresholds), `rules.mjs` (R106 on the full row and the Embassy's toggles), `writes.mjs` (the cites), `tables.mjs` (the factions block's first table), `tunables.mjs` (`LEEWAY_MAX`); `docs/design/balance.md` (R34, R106, R107's status, R109, section 6 points 10-11, the tunables list, and only the factions, morale, toggles and tunables generated blocks, each re-rendered alone; the other blocks wait on the parked apply as before); `docs/design/factions.artifact.html` (the repo copy; the published page waits on a republish). The auto-player needed no change: its toggle buy, switch and step habits are generic over every production building (`cli/policy.ts` toggleAct, the toggle node score), and the Embassy is staffed.

## Sample for the designer

The text UI's Embassy card (seed 7, an Envoy on Elven Woods, tier 2 with Guest Linens bought and 20 linen in stock):

```
Embassy (Quest and other) ●○○○ · work 1.5: base 0.93 × effectiveness 1.60 this week (0 last week)
  this week 📦 3 · last week 📦 0 · +0.93 Sela Thorne (Envoy work) · +10% Tier steps (tier 2) · +50% Switched-on goods (goods consumed for more output) · 1 of 1 working
  Workers: (mercs only) 1/1 [Sela Thorne 🤝1 · 1 WP · works at 1.1 with CHA 11.1, INT 11.5] · Envoy needs Negotiation
  Tiles (Manual; Auto is a Research unlock): work 0.9 of 2 tiles (the workers have 0.9)
     1 Elven Woods favour █████████░ 93% +3 [Sela Thorne]
     2 (empty)                       (empty)
  Production this week:
    Elven Woods favour: 1 tile (+3.2 a full tile) · +3 this week · stock 0 (no target)
  Toggle Guest Linens ON · step 2 [#..] +50% effectiveness, costs linen worth 25% of its work before effectiveness (0.1 linen a week now) [tog1 switch]
    To raise a step: buy Fine supplies on Research (tier 3).

 1. [tog1] Switch Guest Linens off (+50% effectiveness, costs linen worth 25% of its work before effectiveness)
--- after the week: favour made 2.98, linen drawn 0.11
```

The new golden test (`v5/test/factions.test.ts`, "has a toggle a tier"): the tree's toggles are Guest Linens (2, linen), Travelling Cloaks (3, cloak), Jewelled Gifts (4, gems) with Fine / Lavish supplies, and on a real week the extra favour is worth exactly 2× the linen drawn (R18).

## For the designer

- **The Embassy has toggles:** Guest Linens (linen) at T2, Travelling Cloaks (cloak) at T3, Jewelled Gifts (gems) at T4, working like any workshop's.
- **The faction steps are back to the full numbers:** one Envoy at Lv 11 / 16 / 21 holds 40 / 160 / 640 (decay 18.8 / 39.2 / 80.7 a week), and a value gift is worth 720 / 1,496 / 3,080 gold again (D-1128 had cut them to 600 / 1,020 / 1,892).
- **The moodlet floor stays, with a leeway:** every level now asks 1 Morale less (2 from Lv 15), one everyday moodlet's worth, so one rival along no longer holds a level up to Lv 18 (it held 14 of the 20 level-ups before). At Lv 19-21 a rival is 3 Morale, more than the 2 you allowed, and still costs a level-up there. Lv 2 now asks 0; the Mess Hall still gates it.

## Consequences

- `v5/test/factions.test.ts`: restored to its pre-D-1128 expectations (the decay after a week 21.2 / 60.2 / 120.8 / 278.9 / 559.3 / 915.3, 26.2 from 45, decayAt(1000) 84.7, the 40 lane's gifts 678 gold then Ranged XP 2★ + 178 gold, the pull 72 ± 10%, the saved reward at 9 / 18.7 a week), because the steps are back on the full row; one new test for the Embassy's toggles.
- The WP golden regenerated. Checked alone, the Embassy's toggles and steps move no snapshot (no seed runs an Embassy toggle in 60 weeks); the leeway's thresholds move every seed: seeds 1, 3, 4 and 6 first at week 1 done (a Lv 1 trait's Morale now 0), seed 2 week 13 done (a merc reaching its level sooner at the lower threshold), seed 5 week 3 done; checked and regenerated again after merging D-1131; its header names it; no seed stuck.
- `v5/test/relations.test.ts`: the moodlet table by level reads the new thresholds (Lv 7 / 10 / 14 / 18 / 21: 21 / 45 / 83 / 134 / 189, so 15 points at Lv 14 is 12, 10 points at Lv 18 is 13, 5 / 15 at Lv 21 are 9 / 28); the seed-2 30-week fixture's ties move because its mercs level sooner (Sigrid Vik's friendship at weeks 18 and 25, the hatchet at 25, week 30's notice Pell Fallow and Quin Crane's rivalry).
- R115 and R116 re-read on the new thresholds, with the events block re-rendered after merging D-1131: Raided now holds a merc's next level 0 / 0 / 6 / 7 of its 8 weeks at Lv 4 / 9 / 14 / 19 (was 8 / 1 / 7 / 8), a level's step 50 / 22 / 13 / 12 points; a ±3 mood swing at Lv 14 is 2 Morale (was 3).
