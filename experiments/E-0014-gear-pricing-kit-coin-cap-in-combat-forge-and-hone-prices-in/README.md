---
id: E-0014
title: Gear pricing: kit coin cap in combat, forge and hone prices in the economy
date: 2026-10-24
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: What kit coin cap keeps on-level gear from biting, what is gear worth in win rate, and what forge and hone prices put gear at 20-30% of spend without breaking the D-0133 / D-0134 economy?
verdict: "Cap floor(13 + 1.5 x kit level) costs under 1pp on-level; lag d=1/2/4 costs ~1/3-5/15-26pp, each mod +2pp (3 star) / +4pp (5 star). Forge 0.3 P(L) x 1.3^(star-1) lands gear at ~20% of spend with D-0133/D-0134 intact; price barely moves the share; the destroy-on-fail hone at a high gold price is never worth using; 4-5 star materials too rare for a jackpot before week 80."
decisions: [D-0155]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Owed after equipment design (NOW step 5): D-0135 says kit level caps battle-ability coins, "tuned so on-level gear rarely bites", and leaves prices to Claude, aiming at gear ≈ 20–30% of spend (D-0133's known gap: the merchant and mine aren't real sinks; a material-hungry forge should fix that).

- **A. Combat (E-0012 sim):** the cap formula cap(kit level); win rate vs kit lag (kit level below merc level) and vs mod count. Output: gear win points for the economy model.
- **B. Economy (E-0013 C2 sim):** replace the stand-in forge with kits (material + gold, level from the material, star → mods, locker of 4, hone), search forge and hone prices.

What would change our minds: if on-level gear bites often, the cap formula changes; if no price lands 20–30% without pushing the bank, spirals or Tier X reach far from D-0133 / D-0134, the price model (not just its numbers) changes.

## Setup

- **A (combat):** the E-0012 sim copied to `exp/sim/` with gear hooks (`exp/gear.mjs`, `exp/patch-engine.py`); `exp/a-combat.mjs` (cap statics, lag × mods grid, per-mod screen). L4 boss quests, 4 mercs, 3★ and 5★, Lv 3/6/9, heuristic player, 2,000 paired quests per cell (seeds 100001+), verify on seeds 500001+, mod screen n=1500. Write-up: `exp/a-combat.md`. With no cap it reproduces E-0013 A.
- **B (economy):** the E-0013 C2 sim copied to `exp/b-economy.mjs` with kits (level, star, mods, locker of 4), materials from tickets / Mine / Merchant, forge, hone as an uncommon drop plus gold per use, Part A's win points; `exp/b-search.mjs` price grid (250–300 runs per cell, machine loaded), chosen sheet at 1000 runs (seeds 1–1000), verify seeds 100001–101000, a 120-week endgame run at 500. Write-up: `exp/b-economy.md`.

## Result

**A: combat value of gear**
- **Cap = floor(13 + 1.5K):** 14 … 31 for K = 1 … 12. On-level it caps 1–12% of flips by 1–2 coins and costs −0.3 to −1.1pp (noise). Lv 9 caps 12%; floor(13 + 1.6K) is the drop-in if 10% must be strict.
- **Kit lag** (whole squad, both seed sets): 3★ d=1/2/3/4 ≈ −1 / −3 / −7 / −16pp; 5★ about 1.6×. One lagging merc ≈ ¼ of that. A 4-level lag is painful, not hopeless (70–75% at 3★).
- **Mods:** about +2pp each at 3★, +4pp at 5★; 4 mods each leave 5★ at 81–87% (not trivial), 3★ at 94–97%.
- **Win-point model** for C2: `−0.9·lag² + 2·mods` (×1+0.3(★−3) on lag, ×1+0.5(★−3) on mods).
- **Per-mod screen (Lv 6 3★, each mod alone):** fight-start mods lead (+1 dodge charge +6.6, 10% max-HP shield +5.9, random buff +5.3). Near-dead in a single fight: the under-20% re-flip (triggers ~0.1% of flips at 15–25 coins; ~35% would make it real), +2 max coins on an on-level kit, +1 coin on debuff flips and status potency (foe resist gates landing), heal mods (eaten by the 15% cap), stress-taken (its value is across weeks).

**B: prices in the economy** (sensible player; D-0133 baseline in brackets)
- **Sheet:** forge F = 0.3 × P(kit Lv) × 1.3^(★−1) (Lv 5: 60 / 101 / 171 for 1/3/5★; Lv 9: 90 / 152 / 257); material buy 1 × value at the pulled star; hone drop 0.11 × clamp((tier−1)/4, 0.25, 1) per won quest (~6.5 per 80 weeks), use cost 1.5 × P(kit Lv).
- **Metrics:** gear 20% of spend (24/23/16% by phase) [forge 14%]; Tier III/V/X median week 5/20/74 [8/23/75]; Tier X reach 72% [74%]; bank 1.7–2.1 weeks of income weeks 10–60, 2.4 at week 80 [3.5]; 4-merc Long wipe fix 2.56 weeks [2.51]; spirals 1.0/4.6/0.1% sensible/greedy/cautious [0.5/4.2/0.4]. Verify on fresh seeds within noise.
- **Two model changes** (Claude's): from Tier VIII to X a deed-ready Prestige tier is bought before the forge (real kits never run out, so forge-first sank Tier X reach to ~50%); combat calibration engineGap = 8 (Part A's gear is weaker than C2's stand-in; at 5.5 Tier X reach is 30–48% at any forge price; reach is very sensitive: 5.5/8/11 → 42/57/80%).
- **Gear share barely moves with price** (18–23% across f 0.15–0.5, star factor 1–1.69): the player forges less as kits get dearer; higher prices take gold from Prestige. 25–30% needs more reasons to forge, not a higher price.
- **The phase shift (D-0151) appears only after week 80:** weeks 81–120, mod-chasing forges outnumber lag forges (6.9 vs 3.0) and gear is 35% of spend beside the Legendary tiers (20%).
- **4–5★ materials are too rare for a jackpot:** ~1.5 per 80 weeks, then 1 per ~14 weeks; a kit with 3+ fitting mods 0.11 times per campaign; rare tickets often drop below the top mercs' level.
- **The hone is almost never used** at a high price with destroy-on-fail: 1.5 uses per run if free, 0.4 at 0.5 P, 0.1 at 1 P, 0.03 at 1.5 P. Kits worth saving are high-star, with 30/15/10% success.
- **Mine and Merchant now used but never upgraded:** the Mine supplies 46% of materials, the Merchant 0.5 a run; neither building levels up (D-0133's gap stays open).
- Caveats: heuristic player only (a skilled player gets less from gear); boss quests only; mod fit modelled as a flat 50%; ~10% of mods have no combat effect in the sim, ~8% approximated (dodge likely generous).

## Verdict

The coin cap and forge prices are settled (D-0155): gear lands at ~20% of spend with the economy intact. Three things are design questions, not price questions: the hone's failure rule makes it a trap at any meaningful price; 4–5★ materials need more endgame supply or level matching for D-0151's jackpot; and some mods are dead in combat and need a nudge.

## Next

- The designer rules the hone failure rule, then rerun B's hone grid.
- Endgame material supply (drop at the top merc's level, more 4–5★ sources), and a Mine/Merchant upgrade reason.
- Nudge dead mods (the re-flip threshold to ~35%, +2 max coins, status potency) in the balance pass.
- Re-check Tier X reach once the prototype's real combat replaces the calibrated outcome model.
