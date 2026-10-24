# C2 spec: the whole gold system (quests, tickets, merchant, base, prestige)

Claude's design for E-0013 C2, built on D-0122, D-0125, D-0126, D-0129, D-0130. The sim (c2-economy) prices every `?`; the structure is fixed unless the sim breaks it. P(L) = the value of an on-level 3★ Medium quest at level L (the unit; grows with level). Darkest Dungeon ratios: `research/dd-economy.md`.

## Quests

- **Star rarity** (D-0126, "a lot rarer"; designer: "3% at prestige 1 is way too often. probably 3 star and above are locked at 0% at initial tiers"):
  - **Prestige unlocks each star:** Tier I up to 2★; Tier III 3★; Tier V 4★; Tier VII 5★ (D-0130).
  - The newest star starts rare and grows over the next tiers. Working odds by tier (1★ / 2★ / 3★ / 4★ / 5★, %):
    - I–II: 70 / 30 / 0 / 0 / 0;
    - III–IV: 50 / 35 / 15 / 0 / 0;
    - V–VI: 35 / 35 / 22 / 8 / 0;
    - VII–VIII: 25 / 32 / 25 / 13 / 5;
    - IX+: 20 / 30 / 27 / 15 / 8.
- **Length** (D-0126: squad size + level + stars):
  - three lengths, Darkest Dungeon style:
    - **Short:** FIGHT–CHECK–FIGHT;
    - **Medium:** FIGHT–CHECK–FIGHT–???–ROOM;
    - **Long:** FIGHT–CHECK–FIGHT–???–FIGHT–ROOM–BOSS;
  - squad size sets the menu: 1–2 mercs Short; 3 mercs Short or Medium; 4 mercs Medium or Long;
  - level and stars pick within it: Long needs Lv ≥ 4 or ★ ≥ 3; the longer option's chance rises with level and stars;
  - the star ladder (A): budget × base(shape) × 1.1^(★−3); one-merc quests set their foe's star directly.
- **Value budget** V = P(L) × star [0.6, 0.8, 1, 1.25, 1.5] × length [Short 0.55, Medium 1, Long 1.6] (`?` length factors from the sim).
- **Reward = value split.** The engine rolls the tickets that drop (chance by stars and length; the boss always drops one), subtracts each ticket's value, and pays the rest in gold, so every quest pays its V.
- **Win:** all of V. **Retreat:** the gold found so far (≈ share of nodes cleared), no tickets unless already found, +stress, no injury (D-0125). **Wipe:** 20% of the gold found so far (D-0126), injuries on every goer.

## Item values (the designer's "value" rule)

- **Every item has a value** on one curve; quest rewards add values up. **The merchant sells at a premium** (designer: "merchant should sell stuffs at a premium"): price = value × k, with `k ?` (≈ 1.5–2.5).
- **Recruit ticket** "at least s★" (half steps, 1★–5★): value R(s) = r0 × g^(2(s−1)), with `r0, g ?` (g ≈ 1.3 per half star).
- **Material ticket** "at least s★", level L: value M(s, L) = m0 × P(L) × g^(2(s−1)).
- **After the pull:** hire cost H(star) = h × P(median roster level) × g^(2(star−1)); material buy cost B(s, L) = b × M(s, L).
- **Forge cost:** F(gear level, star) = f × P(gear level) × g^(2(star−1)). Equipment design fills in the gear rules.

## Merchant (weekly restock)

- **Stock:** 4 items at level 1, +2 per level (`?`). Recruit tickets ≤ 2★ and material tickets ≤ 1.5★, with the Prestige tier raising the cap by ½★ every two tiers. The upgrade items for gear come later.
- **Price = value × the premium k.** Buying is optional, so it's a sink, and quests stay the cheap source.

## Buildings (D-0129): slots and levels

| building | level 1 | per level | max level (≤ Prestige tier) |
|---|---|---|---|
| Barracks | 6 beds | +2 | 5 |
| Infirmary | 2 beds/week; treat = t × P(merc L) | +1 bed | 4 |
| Tavern | 2 seats/week; −50 stress = s × P(merc L) | +1 seat | 4 |
| Merchant | 4 items | +2 | 4 |
| Forge | gear ≤ Lv 3 | +2 gear levels | 5 |
| Mine | 1 material ticket ≤ 1★ every 2 weeks | faster, +½★ | 4 |
| Training Hall | level up = u × P(new level) | none | none |
| Notice Board, Recruiting Hall | none | none | none |

Building level k costs c × P(company level) × 1.8^(k−1), with `c ?`.

## Company Prestige (D-0130)

| tier | title | deed (`?` tune) | unlocks |
|---|---|---|---|
| I | Sellswords | start | 1–2 merc quests, buildings Lv 1, quests ≤ 2★ |
| II | Free Blades | finish 3 quests | 3-merc quests |
| III | Free Company | win a 3-merc Medium quest | 4-merc quests, buildings Lv 2, 3★ quests |
| IV | Iron Company | beat a boss | odds step |
| V | Banner Company | beat a boss at Lv 5 | buildings Lv 3, merchant +½★, 4★ quests |
| VI | Storm Company | win a 4★ quest | odds step |
| VII | Crown Company | beat a boss at Lv 7 | buildings Lv 4, 5★ quests |
| VIII | Black Company | win a 5★ quest | odds step, merchant +½★ |
| IX | Grand Company | beat a boss at Lv 9 | buildings Lv 5 |
| X | Legendary Company | win a 5★ Long quest at Lv 10 | title |

- **Tier k costs** p0 × P(top merc level) × 1.6^(k−2) (`p0 ?`, ≈ 5 at Tier II).
- **Prestige gates squad size** (D-0052's growth: small quests early, bosses later). Board quests never exceed the company's squad cap.

## Darkest Dungeon calibration (research/dd-economy.md; M = a Veteran Medium reward ≈ our P)

- **Stress relief ≈ 0.25 P per merc** (DD 0.2–0.33 M, flat across levels); a party of 4 costs about one quest's pay. So **calm s ≈ 0.25**, up from C's 0.10.
- **An injury ≈ 0.15 P** (DD quirk 0.31 M, disease 0.16 M). So **treat t ≈ 0.15**.
- **Recruits are cheap,** and there is a safety net so a wipe never locks the player out:
  - hire fee 0.1–0.25 P, rising with the recruit's star;
  - the merchant always stocks a plain recruit ticket at a low price.
- **Forge ladder 1 : 2.3 : 4 : 8** across gear tiers.
- **Merchant:**
  - 3–6 items a week;
  - rarity prices 1 : 1.5 : 2 : 3 : 5;
  - sell-back 15% of value.
- **Quest drops show on the card before the pick,** with their tier set by level × length × stars (DD's trinket rule, the main reason to pick a quest).
- **Retreat: +20 stress per goer** (DD).
- **No ceiling on Prestige:** past Tier X, Legendary II, III… keep costing ×1.6. This avoids DD's late gold glut.
- **DD mid-game spend:** recovery 45–55%, provisions 25–30%, upgrades 20–30%. We have no provisions, so their share goes to recruiting, the forge and Prestige.

## What the sim must show (Claude's targets)

- **Losing is painful** (designer): a 4-merc Long wipe costs ≥ 1.5 weeks of income to fix, plus the lost pay. Spirals stay < 3% for a sensible player and < 10% for a greedy one.
- **The sinks are real:** no idle bank. The bank stays under about 3 weeks of income on average once the roster is full; Prestige plus building levels soak the late gold.
- **Prestige pacing:** Tier III around week 8–12, Tier V around 20–25, Tier X around week 60–80 for a sensible player. Each tier is a few weeks of saving, not one quest.
- **Recruiting:** hiring is the main early sink. Roster growth trails the bed cap a little.
- **Darkest Dungeon shares (research):** recovery about 30–50% of income in the mid game, upgrades and Prestige the rest.
- **5★ is a gamble:** EV per week is not always highest; the 5★ pick depends on roster health.
- **The reserve bites:** standout quests (boss or 5★, rare by the star odds) are worth holding while the squad heals. Report how often the reserve is used and how often it expires unused.
