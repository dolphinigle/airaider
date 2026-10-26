# Ability budget

What every battle card may be worth: 100 points plus what its drawbacks pay, priced from one table (D-0221 → D-0222 → D-0223).

A point is 1% of a standard hit (D-0115). The full price list is the engine table `VALUE` in `v4/src/engine/balance/value.ts`; `npx tsx test/balance/abilities.ts` scores every base card against it (`v4/test/balance/out/abilities.md`), and the page "Ability Budget" (a copy at `v4/test/balance/out/ability-budget.html`) lays it out with the skill themes and worked examples.

## Rules (D-0221 → D-0222 → D-0223)

- **New mechanics are priced first.** A mechanic the budget doesn't price yet (a new effect, status, hit shape or cost) gets its price in the table and on the page before any card uses it.
- **Baseline:** a 0-cooldown card used from ranks 1–2, hitting one foe in ranks 1–2, is worth 100.
- **Simple cards:** one idea a card: a hit plus at most one effect, or one support effect. A card over budget loses parts before numbers; one under budget grows its number (3 Strength), not its list. A third part only on a rarer card (3★ and up) when it matters to the skill or its lore (D-0224).
- **A base card's name says plainly what it does**; the AI's names carry the flavor (D-0243). No card is limited to the ally next to you (D-0243).
- **A card that can't carry 100 points on its own is cut** (D-0224).
- **Every battle skill has 15 base cards, 17 when its kit attacks at 0 cooldown**: two plain 0-cooldown alternatives to it (a different reach, targets, hits or power; no status), whose plain lines for the AI read differently (D-0224 → D-0279 → D-0280).
- **No free attack:** support cards spend their whole budget on support (replaces the rider of D-0121 → D-0173).
- **Melee beats ranged:** the ranks a card is used from (attacks) and the ranks it hits (any card aimed at foes) each give rank 1 +10, rank 2 0, rank 3 −5, rank 4 −10; the lowest of the card's ranks counts. A card that picks its target anywhere counts as hitting rank 4.
- **The theme sets the strength:** each skill has a role and a theme.
  - an attack from a support skill −30, from a mixed skill −10;
  - a damage skill's card that doesn't attack −15;
  - a card against its skill's theme −40 (Polearm stepping you back; Carousing relieving an ally's stress, D-0241);
  - a card doing its theme at a cost +40 (Polearm stepping you forward, out of position).
- **Costs:** cooldown +10 a round (cooldown 1: used on turn 1, usable on turn 3); once a fight +50; twice a quest +80; once a quest +100; a bad token on yourself 70% of its price; stress +3 a point; HP +2 a 1% of max HP.
- **Area:** an area card spreads a bigger total over more targets: 2 share 130%, 3 share 160%, 4 share 190%.
- **Delay:** what pays off on a later turn counts ×⅔ (delayed damage may be 150% of a direct hit).
- **Tokens:** the first copy costs the most (Strength, Weak, Block, Vulnerable, Dodge, Keen, Blessed, Cursed 60; a type Vulnerability or Grievous 45, Festering 40, D-0228 → D-0229), then 85% and 70% of it. A plus tier is 1.5×, except Keen+ (a sure crit) 1.8× (D-0226). Stun is 60 flat: no delay, no copies.
- **States, each turn:** Guarded and Stealth 35 with no delay (they work at once: 3 turns is a card), Taunt and Riposte 20, Marked and the rest 15. A state lasts 3 turns on a card, 4 at a stretch; past that a card adds a second status instead (D-0239).
- **Conditional and after-effects** (priced by Claude, D-0221's new-mechanic rule): burst a stack = half of one full application; cash in = half of 1.5 × the gain per status; spread = half of the stack on both neighbours; copies that grow with HP lost = half the extra copies; a hangover (a bad token, or a bad state, when a buff wears off) = 70% of its price, paid like a cost (a state hangover priced 2026-10-26 for D-0279's Taunting Drink).
- **Other prices:** push or pull 30; cleanse everything 60, one kind 30; each point of ally stress relieved 12 (D-0240 → D-0241); execute under X%: 2 a 1% of X; heals and shields their % (capped as in [mercs.md](mercs.md)); stacks their total over every tick.
- **Ability mods** are the upgrades a star buys, worth about +10 points each: a mod that adds an effect pays its price minus 10 as less damage or healing (a token 30%, Stun 50%); Haste, Slow, Marked and a foe knock-back cost nothing; a move mod gives 10% more; a double-edged mod gives its self-cost plus 10 as more, Reckless 30% (D-0232 → D-0233). A land chance shows only under 100%.
- **Out of the budget:** foes (their threat budget, [enemies.md](enemies.md)).
- **No card works only against a foe class** (undead, beasts, a family): cards answer foes through damage types and elemental weaknesses, as in Path of Exile (D-0231).
- **Rarity never changes the budget.** A card that gives a plus token is 3★ or higher (D-0227).
- **On budget** is within ±15%.
