# Lessons from 2026-11-19 and 11-20 (agent report, E-0383)

56 lessons: 26 written, 11 buried, 7 misworded, 1 missing, 11 superseded. The method is well written. What's wrong is the stale text next to it: the pass-1 patches are still described as live methods in balance-numbers.md, the bench rules contradict no-benching, and "never invent" exists only in D-1069.

B = docs/design/balance.md, N = docs/design/balance-numbers.md, A = AGENTS.md.

## Proposed rulebook lines, most important first

1. **Pen and paper only** ("AUTO PLAYER IS NOT HOW YOU BALANCE THE GAME. you balance the game by pen and paper."). Fix the bench rules in A:66 (done 2026-11-22) and B:360-374.
2. **Never invent** ("DO NOT INVENT, DERIVE!", "[+] is UNIVERSAL", "HOW MANY TIMES"; D-1069 only). A parallel system reuses the existing formula unchanged; a number with no formula is the designer's target, flagged. N:301 still calls the thrall item size "a choice, D-1062".
   - Check: every `--trace` cite names a key-table row or a designer tunable.
3. **No number outside the table** ("RATION: 0.025 ... WHY IS BALANCER NOT DERIVING"). N:270, 275, 277, 279, 284, 303, 305, 311 still describe the ration token, the markup column, MORALE_EFFICIENCY, SQUAD_FIGHTER_LEVEL, the winter top-up and the Lv 1 bridge as current methods. Mark them history.
4. **Decay is a share of every row** ("PERCENTAGE ... 49% morale 49% prestige 2% decay"; "AVERAGE decay ... warehouse"; D-1087:20). B:233, B:260, N:83 and N:244 still say decay is ignored, and the key table has no decay column.
   - Check: Morale + Prestige + decay + surplus = 100% at every row.
5. **The squad column is all the gold-gaining work** (quests and captive lessons, up to 3 units: "assume player spend 3 units on gold gaining activies", D-1094 point 36a), and its WP is in the row sum. This is the E-0380 miss.
6. **A derivation is labelled derived** ("D-1045 is not 'my ruling' its DERIVATION"). MISSING.
7. **Early overstretch** ("more than 100% ... compensated by starting goods"; 11-19: "oversterch only on lv 1 is fine"). The designer widened it on 2026-11-22: "we are OK with early games (level 1-2) being "negative", i.e., the suprlus is negative, since its covered by starting goods". Today Lv 2's surplus is −32%.
8. **Every recruit and captive starts at Lv 1** ("ALL MERCS AND CAPTIVES START AT LEVEL 1????"; D-1087 point 4, D-1096 point 48).
9. **Items anchor on the tier's middle row** ("you can do the level 3 anchor"): X1 = the Lv 3 row's Morale ÷ the needs drawn there, × P(mid_t)/P(mid_1). N:48 and N:301 still say sizes are "pinned at its peak".
10. **Thrall peg** ("merc needs have entertainer slots right?"): T = ¾ × (goods + staff service + wage), and a thrall gets the same service share as a merc. N:224 contradicts itself ("a thrall has no service"), and N:302 still says "its master's service".
11. **Relic anchors are the designer's** ("5% is like 1 star relic ... TWO three star relics"): 1★ at Lv 11, two 3★ at Lv 16, two at Lv 21. N:219's "3/4/5★" contradicts them.
12. **The Inn is an outlier** ("INN IS OUTLIER ... balnce inn separately"; D-1090): nothing is pegged to the Inn.
13. **No row falls behind the one before it** ("actually it DECREASES from 6 -> 7???"; D-1058:17): the progress a week, the quest surplus and Morale a merc only rise. There is no check today.
14. **Deriving one system leaves the others alone** ("that TUNABLE is independent"; D-1094 point 30).
15. **Blocking prices are formalities** ("formality price ... RESTRICTS playstyle"; D-1066).
16. **Stale numbers:** the markup is 1.5/2/3/4 (B:51, B:705 and N:80 were stale; N:80 fixed 2026-11-22). Fittings comes out of B:474. N:85 cites D-1046 where D-1079 applies.
17. **Minor:**
    - Re-derive every column after a tunable moves; a leftover surplus is a defect (D-1052).
    - Every building with Effectiveness has a relic slot (D-1069).
    - The paper models the standard path, and the paths a player can skip (going without linen) stay viable (D-1045).

## The 11-20 corrections

- **Already written before the pass broke it:** using the auto-player is benching (B:25, contradicted by the other bench rules); Fittings was an invention (the tier steps were at N:200, but "never invent" was not written); battle items are not drops (B:204).
- **Buried, so they were missed:** every unit starts at Lv 1 (D-1087 had it for recruits only); the Inn as outlier.
