---
id: E-0410
title: Closing zero-context audit of every balance rule after the events pass
date: 2026-11-27
status: done
type: judge
question: Does every written balance rule (R1-R117, with tonight's R103-R117) hold on the paper and in the engine it models, read by auditors with no context?
verdict: No: 12 misses (6 a range). The worst is a stale read that put every quest at one fight, so T2-T4's pay and prices were low; plus the danger and raid threats on 2-3 fights, easy's leeway, Refugees' gate, T1's raid purse. Each is fixed in the formula and re-derived (D-1129), or is section 6 points 19-20.
decisions: [D-1129]
commit:
---

## Question

balance.md section 1, step 5: a pass closes with a fresh zero-context audit of the whole rule list (E-0383's briefs are the model). Tonight's two passes (D-1128, D-1129) added R103-R117. Each miss is fixed in the formula and re-derived. A miss no rule settles goes to section 6.

## Setup

Two fresh Opus agents worked from `brief-audit.md` alone (in this folder; adapted from E-0383's brief-audit1.md). They were read-only in the D-1129 worktree, with no benching and no `--doc` or apply.
- **Auditor A:** sections 2 and 3.1-3.7 (R1-R66, R103-R105, R109), plus the key-table, opening, winter and quests blocks against today's `derive()`.
- **Auditor B:** sections 3.8-3.14 (R67-R117), the factions and events blocks, section 6, and the events engine code. It re-derived D-1129 by hand.

Their reports came back as text. They are condensed below with what was done about each.

## Result

### Auditor A (82 rules checked, 6 misses)

1. **A quest's fights were read from a dead key, so a loss kept nothing** (R42, R45; it feeds R46-R50, R55 and the prices).
   - `derive.mjs` read `P.quest.length`, gone since E-0387 moved the fights to `P.foes.fights`. Every quest had 1 fight, a keep of 0, and pay at the bare odds.
   - The check copied the same read (`rules.mjs`), so `--check` stayed clean: the E-0380 pattern.
   - **Fixed** in both files: keep = the mean of (f − 1) ÷ (2f) over the engine's fights.
   - Re-derived: the expected surplus at Lv 9 / 14 / 19 went 17.0 / 41.9 / 126.6 → 19.0 / 49.8 / 159.8 WP. The prices at T2-T4 went 16.8 / 51.9 / 183.9 → 18.1 / 71.8 / 353.1. A T4 level went 217.5 → 101.1 weeks.
2. **R64's drops did not match the engine.** Every drop sits in the chest after the last fight, so a loss keeps none. **Fixed**: the drops' keep is the odds, and the R64 text and check are restated. The prize is section 6 point 7.
3. **The War Room's toggles.**
   - The engine's budget reads them at their shown size (twice the net), and their goods are charged on the squad.
   - The paper reads the row's net, and its Morale goods leave those goods out: +81.8 WP of budget at nightmare Lv 19, and 32.7 WP a week uncharged.
   - Which side should change is a design call: **section 6 point 20**.
4. **The generated blocks and the Status numbers are stale** (the key table, opening and quests blocks; R42-R66's Status lines; R24's Check line). The blocks are the parked `--doc`, left as D-1128 left them. **Fixed**: R24's Check line.
5. **No indicator checks R48's share across tiers.** With miss 1 fixed the share is 41 / 27 / 23% at the tiers' starts and 19% at Lv 21. A band would be an invented number, so this is noted, not checked.
6. **R61:** nightmare at Lv 17 deals a box on 10.24% of cards, inside the fit's band. This is part of the parked loot fit. Noted.

Auditor A found these clean: section 2; R1-R41, R43-R44, R50-R60, R62-R63, R65-R66; and R103-R105, R109 re-derived by hand (X1 0.379, the hull, the calendar, the biome lows, the T1 margins, the moodlet rounding).

### Auditor B (51 rules checked, 6 misses)

1. **R117: a danger's "same share" holds only on one fight**, and R114's ρ has the same flaw.
   - The normal fights' extra wear reaches the boss's state (R101's S ÷ S′).
   - **Fixed in the paper** (the edge state, `fight/edge.ts`, ported):
     - Blood Moon is × 1.57 on 2 fights, and a merc falls before the boss on 3.
     - A regional danger is × 1.34 / 1.49.
     - Dread Fog is × 2 on 2 fights, and a merc falls on 3.
     - Over the raid card's fights the threat is 1.45 / 1.32 / 1.24-1.33 / 1.18-1.25, so the table's squad wins no raid, T4 included (it was 70% there).
   - The engine's reward on 2-3 fights is **section 6 point 19**.
   - The auditor's own 1.51 / 1.69 skipped the heal cap and the fall; the paper follows edge.ts.
2. **Easy's leeway is linear in the engine and squared on paper.** **Fixed**: u* = 1 ÷ (1.5 × edgeMargin) = 0.78, so a down falls on every easy quest and the T1 calm as built covers every week. R95's text is restated.
3. **R110's gate was applied to only three types.** **Fixed**: Refugees (2★, new in D-1126) from week 10 (`events.minWeek.good.refugees`). The free tickets' plain row keeps D-0406's free recruit's no gate, as Dread Fog keeps its own.
4. **T1's raid purse counted the week's quest gold twice.** **Fixed**: the ledger's end-of-week purse less its side incomes is 3.3 WP, against 13 before.
5. **The fight rules' texts were stale against D-1103 point 321.** **Fixed** in R88, R93, R94 and R99's text.
6. **A Material ticket's value** (u + its outside value) is the engine's own `ticketValue`, which the paper mirrors. Not a miss.

Auditor B re-derived these clean: R110's numbers; R112 (w 6.262, 1 in 24.0); R111's closed form and effect rows; R113; R114's ρ; R115's Raided rows; R116; R106-R108; R67-R87.

### Unsettled, for the designer or noted

- **Bad production events can be dodged on their forecast.** The paper's cost for them is an upper bound.
- **The danger weeks' fallback cards are uneven.** The fallback easy card is still a loss at the danger's threat.
- **`pool()` ignores the fits.** T1's free room depends on the manpower limit, which is section 6 point 3.
- **Homesick is left out of the solo moments' fit sets.** It is a rare fit (the only one of a race).
- **A condition stamps a card for the card's whole life.** For example, a 4-week raid card dealt under Blood Moon keeps it.
- **Section 6 point 7 may be settled by R101's "the shown odds read every check as passed".**
- **A loss equally likely at each fight** is Claude's assumption.
- **Things in kind dominate T4's progress** (Auditor A).

After the fixes, `--check` shows only `apply`: 22 keys of the parked drift. The R63 lines are gone.

## Verdict

The audit caught a stale formula line that had put every quest at one fight. That had hidden T2-T4's pay (−10 to −20%) and halved T4's prices. It also caught four derivation slips in tonight's events pass. All are fixed in the formula and re-derived. Two design choices go to section 6 (points 19-20). The written keys move only by the Refugees gate (the rest of the quest numbers are the parked drift).

## Next

The designer's quest-difficulty playthrough takes the parked apply (now with the right fights), then a `--doc` regenerates the stale blocks.
