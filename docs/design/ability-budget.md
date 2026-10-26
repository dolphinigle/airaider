# Ability budget

What every battle card may be worth: 100 points plus what its drawbacks pay, priced from one table (D-0221 → D-0222 → D-0223 → D-0281).

A point is 1% of a standard hit (D-0115). The full price list is the engine table `VALUE` in `v4/src/engine/balance/value.ts`; `npx tsx test/balance/abilities.ts` scores every base card against it (`v4/test/balance/out/abilities.md`), and the page "Ability Budget" (a copy at `v4/test/balance/out/ability-budget.html`) lays it out with the skill themes and worked examples.

## Rules (D-0221 → D-0222 → D-0223)

- **New mechanics are priced first.** A mechanic the budget doesn't price yet (a new effect, status, hit shape or cost) gets its price in the table and on the page before any card uses it.
- **Baseline:** a 0-cooldown card used from ranks 1–2, hitting one foe in ranks 1–2, is worth 100.
- **Simple cards:** one idea a card: a hit plus at most one effect, or one support effect (a conditional effect, "against a Marked foe: Stun", is one part). A card over budget loses parts before numbers; one under budget grows its number (3 Strength), not its list. A third part only on a rarer card (3★ and up) when it matters to the skill or its lore (D-0224).
- **A base card's name says plainly what it does**; the AI's names carry the flavor (D-0243). No card is limited to the ally next to you (D-0243).
- **A card that can't carry 100 points on its own is cut** (D-0224).
- **A skill has the base cards its kit needs** (D-0281 loosens the 15/17 counts; at least the 12 a deal needs, 15–22 today); a weapon or magic skill keeps a 0-cooldown attack from each of its home ranks (its first card's); a kit that attacks at 0 cooldown keeps two plain 0-cooldown alternatives to it (a different reach, targets, hits or power; no status), whose plain lines for the AI read differently (D-0224 → D-0279 → D-0280 → D-0281).
- **No free attack:** support cards spend their whole budget on support (replaces the rider of D-0121 → D-0173).
- **Melee beats ranged:** the ranks a card is used from (attacks) and the ranks it hits (any card aimed at foes) each give rank 1 +10, rank 2 0, rank 3 −5, rank 4 −10; the lowest of the card's ranks counts. A card that picks its target anywhere counts as hitting rank 4.
- **The theme sets the strength:** each skill has a role and a theme.
  - an attack from a support skill −30, from a mixed skill −10;
  - a damage skill's card that doesn't attack −15;
  - a card against its skill's theme −40 (Polearm stepping you back; Carousing relieving an ally's stress, D-0241; Doctor reaching all allies, its focus is one target, D-0281);
  - a card doing its theme at a cost +40 (Polearm stepping you forward, out of position).
- **Costs:** cooldown +10 a round (cooldown 1: used on turn 1, usable on turn 3); once a fight +50; twice a quest +80; once a quest +100 (a once-a-quest heal heals about 200%); a bad token on yourself 70% of its price; stress +3 a point; HP +2 a 1% of max HP; usable only from Stealth +90 (Stealth costs a turn; it replaces "stronger while in Stealth"); usable only while hurt (not at full HP) +10 (D-0281).
- **Targeting:** a random foe in the card's ranks pays back 20 × (ranks − 1) ÷ 3 (4 ranks 20, 3 ranks 13, 2 ranks 7); an auto-pick of the weakest foe pays back the same (D-0281 → D-0282). A one-ally card that reaches only some ally ranks pays back 10 for each rank it can't reach, as the foe-side position rule, unless it moves the ally (the limit only rules out allies that can't make the move) (priced by Claude for Doctor's "stronger heal, more restrictive targeting", D-0282).
- **Executioner's reach:** its attacks used from rank 3 get back +10, what the position rule takes for its 1–3 reach (D-0281: "its ok to give it extra budget"; D-0282).
- **Area:** an area card spreads a bigger total over more targets: 2 share 130%, 3 share 160%, 4 share 190%; an effect on all allies counts as an area of 4.
- **Delay:** what pays off on a later turn counts ×⅔ (delayed damage may be 150% of a direct hit).
- **Tokens:** the first copy costs the most (Strength, Weak, Block, Vulnerable, Dodge, Keen, Blessed, Cursed 60; a type Vulnerability or Grievous 45, Festering 40, D-0228 → D-0229), then 85% and 70% of it. A plus tier is 1.5×, except Keen+ (a sure crit) 1.8× (D-0226). Stun is 60 flat: no delay, no copies; Stun on several foes is 100 a foe with no area share (D-0281: "VERY rare", two foes about 200; only once-a-quest cards carry it).
- **States, each turn:** Guarded, Stealth and Marked 35 with no delay (they work at once: 3 turns is a card, D-0281 for Marked), Riposte 20, Taunt 10 (Taunt comes with 1 Block whatever its turns, so Taunt 3 rounds is 60 and a card affords it with a small hit or a 40% self shield, D-0281 → D-0282), Dread (stress each turn; a foe loses that many % of a standard foe's HP at most, D-0282) and the rest 15. A state lasts 3 turns on a card, 4 at a stretch; past that a card adds a second status instead (D-0239). Taunt lasts 3 rounds, 2 on weaker cards (D-0281).
- **More damage against X** (a status, Marked, low HP, any condition) is always +80%, priced a quarter of the extra: 20 points on a 100% hit, as in Darkest Dungeon (D-0281).
- **Conditional and after-effects** (priced by Claude, D-0221's new-mechanic rule): burst a stack = half of one full application; cash in = half of 1.5 × the gain per status; spread = half of the stack on both neighbours; copies that grow with HP lost = half the extra copies; a hangover (a bad token, or a bad state, when a buff wears off) = 70% of its price, paid like a cost (a state hangover priced 2026-10-26 for D-0279's Taunting Drink).
- **Moves:** push or pull 30, an ally's step or swap 30; 2 ranks ×1.33, 3 ranks ×1.67, never double (D-0281). Your own step is free, except when a skill's theme prices it (also ×1.33 for 2 ranks) or when a fixed step leaves the card's own ranks from every rank it is used from (out of position, by the ranks it really moves: 1 rank 20, 2 ranks 27, the far end of the line 60; a 1-rank step that lands in the skill's home ranks pays nothing; priced by Claude, D-0282).
- **Other prices:** an ally acting again (or you) 150 (D-0281); cleanse everything 60, one kind 30; each point of ally stress relieved 12 (D-0240 → D-0241); execute under X%: 2 a 1% of X; clearing the corpses a hit touches 20, its payoff ("if it clears one") at half (priced by Claude, D-0282, Holy); heals and shields their % (capped as in [mercs.md](mercs.md)); stacks their total over every tick.
- **Not on cards:** "gains no stress" and cutting cooldowns (D-0281).
- **Ability mods** are the upgrades a star buys, worth about +10 points each: a mod that adds an effect pays its price minus 10 as less damage or healing (a token 30%, Stun 50%, Dread 2 turns 10%); Haste, Slow, Marked and a foe knock-back cost nothing; a move mod gives 10% more; a double-edged mod gives its self-cost plus 10 as more, Reckless 30% (D-0232 → D-0233). The Hunter mods (Bleed, Poison, Burn, Chill, Shock Hunter, one at a time) and Shieldbreaker (a shielded foe) give +80% for 10% less damage (D-0281). A land chance shows only under 100%.
- **Out of the budget:** foes (their threat budget, [enemies.md](enemies.md)).
- **No card works only against a foe class** (undead, beasts, a family): cards answer foes through damage types and elemental weaknesses, as in Path of Exile (D-0231).
- **Rarity never changes the budget.** A card that gives a plus token is 3★ or higher (D-0227).
- **On budget** is within ±15%.
