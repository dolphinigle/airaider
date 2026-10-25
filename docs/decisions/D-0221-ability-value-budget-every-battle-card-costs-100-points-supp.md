---
id: D-0221
title: Ability value budget: every battle card costs 100 points; support cards lose the attack rider
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0222          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, playing v4 (2026-10-25): "there is sever balance issues with the skills. i think you need to math most of them or create a balancing guide for the skills. i.e., the baseline is a 0cd attack from 1-2 hitting 1-2 is 100% damage. An attack that gives 2 strength is equivalent to what (its equivalent to 100% damage but since it "takes time" it gets stronger, so giving 3 strength is good). An attack that only hits slot 1 from 1-2 can be 110% since it has a drawback. each turn fo cooldown can add 10%. Mos fot eh problematic attacks are those that has the "also attack at 70%" those maths are way off, probably just remove the also attack part. but yea balance it" · "rmb this is prototype so no need to be too detailed on things. the goal is to get the concepts/designs right though so for balancing definitely plan that / propose things you are unsure to me" · "probably need mathing infra, for example one strength up token is how many % etc" · "also simple skills are best, overloaded skills means player has to read a lot and thats abd" · "i agree with remove rider" · "being "weak" from the skill (eg attack skills of the holy magic category) als adds a malus to the budget" · "make sure the "malus" also works for, for example, polearm main theme is advanicng, so any attack that moves user backwards has a big malus" · second round (2026-10-25): "in general melee > ranged. so add a small bonus, e.g., rank 1 is +10, rank 2 is 0, rank 3 is -5, rank 4 is -10 … similarly hitting backline is harder … i think it should be min(...) … attack from support should be -30. against skill theme should be -40. FOR skill theme is +40 (ie polearm advancing and putting you in a wrong position). round of cooldown is +10 … once a quest is +100. twice is +80. bad token on self should depend on the token, like 70% of the token value … per stress is 3. 1% max hp is 2. hitting mULTIPLE enemies should get a +% depending on how many it hits, the more the higher the addition … delayed damage (status etc) should has a multiplier … pls propose. token same: first token is more expensive, after that becomes slightly less … stun doesnt have after, it doesnt stack. push/pull foe should be 30. cleanse every status is like 60. cleanse one is 30. point of stress relieved is like 10 per point. kill a foe under x% should depend on X." · third round: "4 should be 180%. three is 150%. the rest is up to u and pls note there in the budget doc that if we get a new mech not in budget yet, should add there."

The 267 abilities were sized one by one (D-0204 port). Examples of what is off: Lightning Bolt 160% at cooldown 1, from the back, into any rank; Back-Rank Shot 130% at 0 cooldown; every pure support card also makes a 70% attack (D-0121 → D-0173), so Embolden Ally is worth about 170% a turn.

## Decision ((d) marks the designer's rulings; the rest the designer left to Claude)

**Every battle card is worth 100 points, plus what its drawbacks pay.** A point is 1% of a standard hit (D-0115). The full price list is the engine table `VALUE` in `v4/src/engine/balance/value.ts`; the page "Ability Budget" (claude.ai artifact; a copy at `v4/test/balance/out/ability-budget.html`) lays it out with the skill themes, worked examples and a scorecard of every base card.

- **New mechanics are priced first (d):** a mechanic the budget doesn't price yet gets its price in the table and on the page before any card uses it.
- **Baseline (d):** a 0-cooldown card used from ranks 1–2, hitting one foe in ranks 1–2 = 100.
- **Simple cards (d):** one idea a card: a hit plus at most one effect, or one support effect. Over budget loses parts before numbers; under budget grows its number (3 Strength), not its list.
- **Position (d):** melee beats ranged. Used from (attacks) and hits (every foe-aimed card): rank 1 +10, rank 2 0, rank 3 −5, rank 4 −10, the lowest of the card's ranks. Position replaces rank width (both price the same thing).
- **Theme (d):** an attack from a support skill −30 (mixed skills −10; a damage skill's card that doesn't attack −15); a card against its skill's theme −40; a card doing its theme at a cost +40 (Polearm: stepping back is against it, stepping forward is its theme at a cost). Each skill's role and rules are a table in the engine; only Polearm's are the designer's so far.
- **Costs (d):** cooldown +10 a round; once a fight +50; twice a quest +80; once a quest +100; a bad token on yourself 70% of its price; stress +3 a point; HP +2 a % of max HP.
- **Area (d):** more targets, a bigger total: 2 targets share 120%, 3 share 150%, 4 share 180%.
- **Delay (d):** what pays off later counts ×⅔, so delayed damage may be 150% of a direct hit.
- **Tokens (d):** the first copy costs the most (Strength 60), then 85% and 70% of it; 3 Strength on a pure 0-cooldown buff = 102. Stun (d): 60 flat, no delay, no copies.
- **Effects (d):** push or pull 30; cleanse everything 60, one kind 30; each point of ally stress relieved 10; execute under X% by X (2 a 1%).
- **Support cards lose the attack rider (d)** (supersedes the rider in D-0121 → D-0173; D-0215 already removed it from Move Ally).
- **Out of scope:** ability mods stay on top, as the upgrades a star buys. Foes keep their threat budget (enemies.md).

Working (Claude): `npx tsx test/balance/abilities.ts` scores every base card (`v4/test/balance/out/abilities.md`). On the second-round table: 66 of 267 within ±15%. The retune moves numbers (power, copies, cooldown) and trims parts, never the card's idea. Left to Claude (designer: "the rest is up to u"): position instead of width, token copies 100/85/70% with Strength's first at 60, delay ⅔, Guarded and Stealth 50 a turn, Haste and Slow 15, execute 2 a 1%, mixed skills −10, a damage skill's support card −15, the skill themes beyond Polearm (Beast Blood stepping back, Shooting used only from the front, Unarmed used from the back are against their themes).

## Consequences

- design/ability-budget.md is the living page; design/mercs.md's rider line points to it. The engine stops adding riders. The abilities are retuned to the budget and the balance sims re-run.
