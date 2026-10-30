# Equipment

> 🗄 **ARCHIVED (v4, frozen 2026-10-30, D-0290).** The v4 prototype's spec, not v5 design. Reuse an idea through a v5 decision with `sources:`.

Kits: one bound equipment set per merc, forged from materials, with a level that caps coins and engine-rolled mods.

## Kits (D-0135 → D-0197, D-0138 → D-0197)

- A **kit** is a merc's whole set: one item, bound to them, no slots, never moved between mercs. It has a **level**, a **star** and **0–4 mods**.
- **Kit level caps the coins of battle abilities** (damage, heal, shield, and so a stack's potency, D-0178) at **floor(13 + 1.5 × kit level)** (D-0155); checks are uncapped. On-level it costs under 1 point of win; a kit 2 levels behind costs 3–5, 4 behind 15–26 (E-0014).
- **Starting kit:** level 1–2, 1★, no mods.
- **Locker:** 4 per merc, 1 worn and 3 spare. Swapping between quests is free; forging past 4 scraps one for nothing.

## The chase (D-0151)

- **Early and mid game:** chase material **level**; mercs outgrow kits and reforge to keep up.
- **Endgame** (mercs at about Lv 10; after about week 80 in v4): material level stops mattering; 3★ and 4★ material tickets get more common, 5★ stay incredibly rare (D-0156); chase **rare materials** and forge for **a good series of mods** (more mods, mods that fit the build). An open-ended gamble beside the Legendary Prestige tiers.
- **No crafting bench (D-0154):** gold and common currencies reach a usable kit; a maxed kit comes only from luck. Nothing picks or adds a mod; rerolls are broad, carry a spill, and drop at endgame.

## Forge and hone (D-0135 → D-0197, D-0137, D-0138 → D-0197)

- **Forge:** material + gold → a new kit for one merc. Material level → kit level; stars → kit star and mod count, rolled (D-0141): 1★ 60/40 for 0/1 mods; 2★ 90/10 for 1/2; 3★ 50/45/5 for 1/2/3; 4★ 60/40 for 2/3; 5★ 30/60/10 for 2/3/4; half stars between.
- **The engine rolls the mods** at random from the pool, weighted by the material's traits, among mods that fit the merc; no mod twice. **The AI only names and flavors the kit.**
- **Hone:** an **uncommon quest drop** (a currency, D-0152; the Merchant rarely stocks one, D-0156), a niche tool **to keep a kit you love** at level, that raises a kit's **level** by 1, keeping its star and mods. Success is set by the kit's star: 1★ 70%, 2★ 50%, 3★ 30%, 4★ 15%, 5★ 10% (D-0137). A fail destroys the kit; no pity. **Each use also costs a lot of gold** (E-0014 B).
- **Kit Mod Reroll** (very rare currency, D-0152): rerolls a kit's mods, same count, steered by the material's traits; a spill chance also rerolls another kit in the locker. No currency adds a mod.
- **Prices (D-0155):** forge = 0.3 × P(kit level) × 1.3^(star−1) gold plus the material (Lv 5: 60 / 101 / 171 for 1★ / 3★ / 5★). Gear ≈ 20% of spend. Hone: drop chance 0.11 × clamp((tier−1)/4, 0.25, 1) per won quest; its gold cost waits on the failure-rule ruling.

## The mod pool (D-0138 → D-0197, D-0139 → D-0197, D-0143, D-0144)

Positive only (negatives live on merc traits, which share this effect pool). No damage-type resistances, no foe-family or place mods. Sizes are working.

**A material has 1–3 traits (concepts):** the engine rolls the count (1: 45%, 2: 40%, 3: 15%, independent of star; more traits is broader, not better), deals count + 2, and the AI picks that many to fit the ticket line and names the material, the merc way (D-0143, D-0144). Traits raise odds, never guarantee (D-0139 → D-0197): every mod that fits the merc has weight 1; each trait adds +10 split among its fitting mods; one weighted draw per mod, no mod twice. A kit shows its material's traits; mods have no names of their own.

| Trait (concept) | Mods |
|---|---|
| **Heavy** (STR) | +1 STR · 10% increased damage |
| **Lightweight** (DEX) | +1 DEX · +1 speed coin |
| **Arcane** (INT) | +1 INT · 10% increased XP |
| **Ornate** (CHA) | +1 CHA · 10% increased quest gold |
| **Sturdy** (CON) | +1 CON · 10% increased max HP |
| **Lucky** (LUK) | +1 LUK · +1% heads chance |
| **Sharp / Fiery / Shocking / Frozen / Tainted** (Physical / Fire / Lightning / Frost / Chaos) | 15% increased damage of that type (one concept each) |
| **Inflexible** (Damage) | 5% increased damage, healing and shields · 15% increased damage with 0-cooldown abilities · with cooldown abilities · with abilities that hit more than one foe · against debuffed foes · against bosses · against shielded or armored foes · 20% increased damage at full HP · up to 30% increased damage, the more HP you have lost · 25% increased damage in round 1 |
| **Masterwork** (Coin) | 5% crit chance · +5% crit chance below 50% HP · once per fight, re-flip an attack that came up badly (under 20% heads) · +2 to one skill the merc has · +2 max coins (raises the kit's cap) |
| **Healing** (Healing) | 15% increased healing · 10% increased healing and shields · 15% increased healing on allies with a negative status · 15% increased healing and shields received |
| **Protective** (Shield) | 15% increased shields · a 10% max HP shield at fight start · 30% of healing past full HP becomes a shield |
| **Serene** (Stress) | 15% less stress taken |
| **Fluffy** (Non-combat) | 20% more stress removed at the Tavern and when resting |
| **Flexible** (Tempo) | +3 speed coins in round 1 · +1 speed coin below 50% HP · 8% chance to act twice · 10% chance an ability skips its cooldown · one random good token at fight start (D-0197) |
| **Translucent** (Dodge) | +1 Dodge at fight start · +1 Dodge the first time HP falls below 25% (once per fight) (D-0184 → D-0187) |
| **Hardened** (Defense) | 5% less damage taken |
| **Warded** (Debuff) | +10% Debuff resistance · +20% DoT resistance · +20% Stun resistance · 15% increased stack potency · +10% land chance on your bad tokens · Debuff resistance capped at 75% (D-0197) |
