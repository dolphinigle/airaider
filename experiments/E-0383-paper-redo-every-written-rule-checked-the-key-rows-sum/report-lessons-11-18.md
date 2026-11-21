# Lessons from 2026-11-18 (agent report, E-0383)

53 lessons: 38 written (mostly verbatim in balance.md section 3 step 3 or balance-numbers.md), 4 buried, 5 misworded, 1 missing, 5 superseded. The problems are older rules that still contradict the new method, two corrections that never reached section 0, and method changes Claude made that no designer ruling covers.

B = docs/design/balance.md, N = docs/design/balance-numbers.md, A = AGENTS.md.

## Written, but the generated table breaks them today

- **Production is every merc's WP, whatever the merc does** (10:20: "doesnt matter what the merc does"; B:203). Company WP should be manpower × merc WP; Lv 1 shows 3 against 4, because the squad is left out (the E-0380 miss).
- **The progress share** (15:52: "progress WP should get increasingly higher … percentage should not drop"; B:256). The table shows Lv 2 at 293%, Lv 11 at 35%, and Lv 20 equal to Lv 21. No check.

## Buried, misworded, missing, most important first

1. **MATH AND DERIVE is softened** (15:32: "MATH AND DERIVE, not playtest and get a feel"). It is at B:19 and :179, but other lines undo it: B:4 (everything a guideline unless section 1 lists it), principle 0 at B:125 ("guiderails … never rules"), principle 12 at B:137 ("numbers settle only after tests"), and B:364 and A:66 ("Play decides balance").
   - Rule: every number is derived from the key table; a playtest only checks the formulas.
2. **The benching rules contradict the ruling** (14:44, 19:46: "NO BENCHMARKING …", "simulations is fine, bench is not"). B:360 and B:362 still prescribe benches; A:66 is fixed 2026-11-22.
3. **Tier steps** (16:41; D-1079: "didnt i tell u the 10% boost should be from upgrading???"). B:44, :306, :474 and N:211, :402 say "+10% each, T1 to T4, the T1 upgrade bought by Lv 6".
   - Rule: a tier step is bought in the tier before its own; steps give 10/20/30% at Lv 6/11/16.
   - Check: STEPS equals the steps bought by each peak.
4. **Target completeness** (11:09, 14:07). B:235-239 and N:37 still describe it, but derive.mjs reads no completeness any more: MORALE_PEAK was retired in D-1055, a decision Claude made alone. Restore it, or get a ruling.
5. **The Prestige price at the peaks** (17:2x: "use the level 6, 11, 16, and 21 prestiges"; N:213). Pass 1 replaced it with "what the tier's tightest level can hold" (N:273, :309), with no designer ruling.
6. **The middle-level anchor** (16:23: "derive it at the middle … pick level 3"; buried at B:291).
   - Rule: a per-tier number (price, item value, T1 item) is read at the tier's middle level, Lv 3 / 9 / 14 / 19.
   - Check: each per-tier value equals its formula at TIER_MID.
7. **The Lv 1-2 opening** (16:2x: "level 1/2 part should be smoothed out by starting stock/gold"; buried at B:291, next to B:30, which calls a stock "bridge" a defect).
   - Rule: Lv 1-2 rows may run short, and the derived starting stock and gold pay the shortfall, never a token or a top-up.
   - Check: the opening equals the summed Lv 1-2 shortfall.
8. **The handover entry point** (15:34: "for this handover and any future 'blanace the game' calls"): any "balance the game" starts at balance.md section 0. Say so in AGENTS.md.
9. **Own-tier toggles** (17:34, 19:23: "T2 on T3 is a mistake in general", "T1 as T2 is fine"; D-1043 only).
   - Check: scan every toggle's good tier.
10. **Values from the goods ledger, never the engine's current ones** (12:05: "dont look at how engine values goods now … look at the artifact"). MISSING.

## Stale lines

- B:51 (markup 2/3/4/5; now 1.5/2/3/4, D-1085).
- B:260 (decay ignored; D-1087 point 3).
- N:256 (increment 1.0; D-1051: 0.5).
- B:588-589 (quest stars, retired).
- B:41 and :293 say "never set" the Lv 1-3 weeks; D-1079 sets them.
