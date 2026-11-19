---
id: E-0378
title: The thrall rework (D-1063, D-1064) built and balanced on paper
date: 2026-11-19
status: done
type: sim
question: Does the thrall rework derive from the key table on paper, every number traced to a row, with the 1 master to 4 thralls peg holding through Control and Defiance?
verdict: Yes. Every thrall number traces to a key-table row (two audits); the peg holds with the Torture Chamber's toggles on (1.338 to 1.367 of the mercs a manpower point); a thrall needs every option of its tier to climb, and the thrall company pays mainly at T4 at today's captive rate
decisions: [D-1063, D-1064]
commit:
---

## Question

The designer, verbatim (2026-11-19): "ok save and record, then ready for /compact. after that you can go ahead and implement, balance etc", "with this thralls should be balanced i think", "ready for impl and balance pls dont forge t the lessons", and after the compact: "PLEASE BALANCE PROPERLY WITH THE LESSONS WE HAD, ie pen on paper and everything is MATHED out not guess worked. as usual do balancing should be done with mostly mathing. PLS PLS PLS DONT MAKE THE SAME MISTAKE AS LAST NIGHT."

On the Torture Chamber, mid-build: "same with most buildings the torture chamber should have repeatable upgrades too yea?" (Claude: yes, the unlimited Thrall master places as a repeatable slot node, +1 a click, goods and gold, no Prestige, as every unlimited Job; and gold levels at T4 as every building.)

The method is balance.md section 0: derive every number from a key-table row by a one-line formula, no benching (no text-UI or auto-player runs) until the paper is confident, a failure reproduced on paper, a trace list audited by a fresh agent, at most one confirming run at the end.

## Setup

- Branch `code/thrall-rework`, worktree `/home/irvan/airaider-thrall`, from main a443a4d20.
- Build: an Opus builder from D-1063, D-1064 and the Production Chains source (`docs/production-chains.html`, v178).
- Paper balance: `tools/balance/derive.mjs` (the thrall section), `tables.mjs`, `writes.mjs`; `node tools/balance-table.mjs --check`; `node tools/balance-apply.mjs`.

## Result

**Build** (Opus builder, commits b44a73f6a, 61c7a096a, cd395d16f, f70bd1199, a5a6ba2b1): D-1063 and D-1064 as written. The Prison, Torture Chamber (unlimited Thrall master slot, toggles, Control), Thrall Mess, Discipline Yard and Captive Yard; three thrall needs (2/4/4/4); no master's service; the cell relic mirrors the room relic; research Prison → Torture Chamber → Captive Yard; both UIs; the auto-player staffs masters to Control. The builder's own choices are in D-1065. Tests: 965 passed, 71 skipped (the pass's old skips), 0 failing.

**Paper** (tools/balance; no bench, no auto-player or text-UI run; the WP golden regenerated as a fixture only):
- T = ¾ (a merc's Morale goods + staff service + wage): 1.76 / 5.10 / 9.85 / 16.45 WP at the tier peaks (D-1064's figures).
- Dread item sizes: one whole draw at the spending level, Y_t = T(peak_t) / options (6/18/30/42), never under the tier below's: 0.294 / 0.294 / 0.328 / 0.392.
- Terror to reach, from goods alone: 17 at Lv 7, 50 at Lv 12, 88 at Lv 16, 157 at Lv 21.
- Defiance = the row's Merc WP; Control = 4 × the masters' WP at the Chamber's Effectiveness. With the toggles on, a master handles 4 to 5.54 thralls of its level, and the group nets 1.333 to 1.367 of the mercs per point of manpower. With them off, 3.83 to 2.46 thralls, netting under the mercs from Lv 9.
- Cell relic 1.47 a point; Blessed in a cell +1.47 Terror; the room relic 1.78 (was 1.87, it read the pre-hull Morale table).
- The thrall walkthrough (balance-numbers.md "thralls") assumes the Prison is built when T2 opens:
  - Captives arrive about one every 25 to 30 weeks.
  - A thrall needs every option of its tier to climb past the tier's peak.
  - Against mercs on the same manpower the company nets +2.6 / −7.8 / +44.6 WP a week at the T2 / T3 / T4 peaks with whole masters (+2.6 / +15.2 / +93.7 at the exact masters).
- A counting defect, older than this pass and fixed for every building: 22 nodes of T2 and T3 buildings were counted (and priced by the engine) at a tier before their building stands. T1 had 72 purchases, now 58. Lv 7 comes at week 24.8 (main 30.4), start gold 110 → 100, Lv 21 at week 665 (main 632).

**Audits:** a fresh Opus agent recomputed every thrall key by hand from the rows (all match) and found 4 defects, all fixed in the formula in 70cab418f:
- the peg check modelled a Torture Chamber state the engine never reaches;
- a thrall's ration drew the merc size;
- the engine priced nodes below their building's tier;
- the room relic read the pre-hull table.

It also found two incomplete cites. A second, narrow audit confirmed the fixes and found only prose and stale comments, plus the peg check reading the toggles from the paper instead of the written params. Fixed in the next commit; `--check` clean, 965 tests pass.

## Verdict

The thrall rework is built and derived on paper by balance.md section 0's method, with no run. Ready for the designer's NEW GAME playtest. Open with the designer (consequences, not numbers to pick):
1. **Item size model:** D-1064's per-option measure makes thrall items small (a thrall item is 65 / 20 / 10 / 6% of a real merc item at T1 to T4) and every option mandatory at a tier's peak. D-1063's "each good draws about what a merc's good draws (eg wood)" on the merc item's real draw would instead mean merc-sized items and about 3 to 4 items needed, like a merc.
2. **Captive rate:** captives come at the recruits' weight (D-1057, Claude's choice), about one every 25 to 30 weeks, so the thrall company nets little before T4. How many thralls a company should hold at each tier's peak is a target the designer may set.
3. **The optional thrall company in the shared time table:** its nodes count in every company's weeks a level (as the dread items did before).

## Next
