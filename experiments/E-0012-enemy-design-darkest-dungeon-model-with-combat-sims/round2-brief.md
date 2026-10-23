# E-0012 round 2 brief (2026-10-23)

Round 1 (`exp/*.md` + `exp/*-verify.md`) tested design-v1. This brief lists what round 2 builds into the sim as the new baseline (each a class rule, from a verified finding), what it re-tests, and what stays for the designer.

## Adopt into the sim baseline (verified)
1. **Foe HP basis M′(L)**: the expected hit of the best equipped attack incl. power × hits × mods (x123). Lands in `levelTable()`.
2. **Caps act on the final number against the target's own max HP**, after crit, mods, Mark/`moreVs`, Exposed (x4-verify, x67-verify): untelegraphed ≤ 40%, telegraphed ≤ 50%; telegraphed hits never crit.
3. **A foe status is priced from the ability carrying it** (power × area), like the merc DoT rule; foe area attacks priced by total (x67-verify §A).
4. **Star table** 1★ 1/1 · 2★ HP 1.1 dmg 1.15 · 3★ 1.15/1.15 +1 mod · 4★ 1.25/1.15 +2 · 5★ 1.3/1.15 +3; threat multiplicative (HP × dmg × Π mod price); reward follows measured threat (x4).
5. **Mods**: cut Executioner, Splitting; Relentless boss-only; Riposting 25%; Volatile ½ hit; mod effects scale on the 1★ body / level unit, never the star; ≤ 1 dmg mod; deal blind (never squad-aware) (x4, x4-verify).
6. **Boss frame**: size 2, 2 actions at regular hit size, HP ≈ 1.5 packs, no last stand, no stun→Slowed; a landed stun interrupts the shown big move; BOTH actions and any countdown number are shown; equal escort budget across mechanics (x5, x5-verify).
7. **Removal ≠ punishment**: a held/removed merc is untargetable by everything, area included (x5-verify).
8. **Pack builder**: first pick respects the budget; a Payoff never comes without its setup; budget by squad size ≈ 4 × (mercs/4)^1.5 (x67-verify).
9. **Engine**: `mercSaves` path honours the stun-proof window (x123).
10. **Heuristic reads mechanic state**: area intents, countdown numbers, the boss's second action (x5-verify: every "no answer" result was partly policy blindness).

## Re-test (round 2 experiments)
- **R1 calibration** on the new baseline: K.hp, K.dmg, bossHp; with and without the between-fight breather (`restHeal`, unruled); landing rule variants that fit D-0069 (flip ≥ 1; base + skill-level bonus − resist, DD-style co-scaling) vs flat 90 − resist; targets reported for heuristic AND rollout; Lv 1–10; T6 in power units too.
- **R2 support that fits D-0041** ("everyone acts once per round", "not buff A then A attack"): support as riders on attacks (DD style), support cards that also deal reduced damage, quick action for tank tools only, vs the round-1 quick rule; fair baselines (naive gets the same rule); T4, T5, T7, quest. Heal metering by cooldown vs by size (DD) vs stress with carried stress across a quest chain. Value measured vs the best alternative card (swap), not vs an empty slot.
- **R3 bosses v2**: mechanics redesigned per x5 (countdown shown + interruptible + rank-targeted, core walls never regrow or killing one exposes the core, crew in back ranks, hostage untargetable and ≤ 1 round, mirror scaled, phase tuned), escorts in ranks 2–3 or fleeing on boss death; Lv 3/5/8/10; which non-damage tool each mechanic rewards; does the stronger heuristic find answers.
- **R4 foe rules**: narrow-reach heavy hitters × count (spike source); setup+payoff pairs redesigned (same-round, Mark on a hit, clamp after multipliers; answer = guard/cleanse/kill payoff); sustain mods on big bodies in level units; fast band × player intent; size-2 pricing; star schedule by level on the new math.
- **R5 skin lab** (designer's point 4): engine-dealt kit + AI skin vs AI composes from the parts list; Sonnet as writer proxy, Opus judge; readability as one creature, mechanic/text match, price spread of AI-composed foes.

## For the designer (not decided by sims)
- Landing: flat % shown on the card vs a coin flip (D-0069).
- A breather between fights (restHeal) or not.
- Support: riders vs quick action vs neither.
- Boss = frame + one rule (stars and mods are the elite layer).
