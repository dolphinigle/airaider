---
id: D-0305
title: v5 quests: a value budget paid as gold, Unknowns and goods; War Room targeting; three difficulties
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013, E-0026, E-0027]
sources: [archive/v4/design/quests.md]
---

## Context

NOW item 3. The designer's brief (2026-11-01): "now with the production system etc, quest is the \"oomph\" of the game. it has unique reward, in particular GOLD and tickets, but also drop goods. for example, say you want to unlock Flax farming. then the material needed is also Flax (since u need the \"seed\"). you either need to buy the flax from merchant, or obtain it from quests. so need a way to \"target\" specific goods reward as well."

Already ruled: the quest shape (a line of fights and checks, branches, a retreat share) and reward ticking with "RNG stays RNG" (D-0289); gold from quests and selling only (D-0291, D-0301); the War Room's reward targeting and effectiveness raising quest quality, the Market selling tickets (D-0300); Unknowns (D-0304). Lessons: rewards as a value split work (E-0013); "the first stone is a luck gate until reward ticking exists" (E-0026); quest gold with nothing to buy fails (E-0026, E-0027).

## Decision

Claude's high-level proposal, ruled point by point (designer, 2026-11-01):

1. **Every reward has a value; a quest has a value budget** (from v4: set by level, star and length; the engine rolls the drops, then pays the rest as gold; drops show on the card). Designer: "quest budget definitely good thing. balancer should do the numbers." **Goods are discounted in the budget** (designer, 2026-11-01: "goods avlue in the budget calcuation hsould be \"discounted\", i.e., you get MORE goods via quests compared to the \"equivalent\" of farming it with the buildings. this is the \"oomph\" design of quests. this is since goods are farmable. gold arent though so gold from quests should not be \"discounted\"."): a quest pays more goods than the same value would buy in home work; gold is paid at full value. The discount is the balancer's. **Unknowns are priced from v4 as a start; the balancer decides** (designer, 2026-11-01: "unknown pricing see v4 but its also balancer. no need to blindlfy follow v4"; v4: R(1★) on one steep curve, ×1.686 a half star, archive/v4/design/base.md).
2. **Three reward kinds: gold, Unknowns (strangers, unidentified relics, materials, captives) and goods** (a bulk amount of one good). Designer: "sounds good."
3. **A good's production unlock costs some of that good** (the Farm's Flax yield upgrade costs flax). Designer: "yes", then "seed goods doesnt exist. flax just need flax. we dont want too many goods." There is no separate seed good: the good itself is the seed. Claude's lean, put with the question and not objected to: this applies to raw gatherables (flax, hops, grapes and the like), not workshop goods, which already need their inputs; a building's first good needs none. **This reverses D-0301's "no quest jumpstart for production".** The good comes from a quest drop (free, by luck) or the Market (gold).
4. **War Room targeting (extends D-0289, D-0300):** reward kinds are ticked, and for goods the player names a wanted good. Designer: "the targeting only takes effect on the quests rolled the next week. it should NOT guarantee, only give it a fixed (eg 50%) chance to appear, or guarnatee it only on the first quest, the other two remain random?" Then (designer, 2026-11-01, on Claude's lean of a fixed chance on a random difficulty): "for targeting, how about guaratneeing ONE has that drop? also need to ensure it fits into the budget." **Next week's board guarantees one quest with the wanted drop, inside that quest's budget.** Claude's reading: the targeted drop is rolled first and takes its value out of the budget (shrinking to fit it), and the rest is paid as usual; the quest it lands on is one of the three difficulties at random, so the good may sit on the hard one; ticked reward kinds only tilt the other drops.
5. **The Market sells goods** (the "goods stall" moves from after v5 into v5), at a markup; quests drop them free. Designer: "yes."
6. **War Room effectiveness raises board quality** (level, star, richer budgets; no separate harder-quest unlock, KISS, D-0300). Designer: "yes."
7. **The board is easy, medium and hard** (designer, 2026-11-01: "the quest difficulties should be picked by AI so that the three is essentially \"easy\" \"medium\" \"hard\". it should never feels like a pushover. player skipping quest should be a ligitimate decision esp. if the quests feels too scary."). Claude's reading: difficulty is set against the roster's Power (v4 used the top, median and bottom merc levels); the core stays playable without the game AI (D-0289), so the engine sets it when the AI is absent. Skipping a quest leaves the whole roster on home jobs.
**Inside a quest** (Claude's high-level draft: the line's length grows with difficulty; fights are Power checks with the foes' battle mods on the card; checks name one skill and the engine sends the best merc; branches trade risk for extra budget; win, retreat and wipe; the card shows difficulty, battle mods, check skills, drops and length, with one or two "???" nodes). Rulings so far (designer, 2026-11-01):
- **Checks have immediate impact:** "v4 system of skill checks are terrible btw, it usually just give effect like \"all enemies start with weak next\". instead i think theskill checks should either just fail the quest, reduce reward, gain reward, but generally give immediate impact." A check's outcome is one of: the quest fails, the reward shrinks, the reward grows. No buffs or debuffs carried to the next fight. Claude's note: a check that can fail the whole quest must be answerable, so the card shows each check's skill (E-0027: checks failing quests at random felt bad).
- **Injuries, and too many kill, as in v4:** "v5 has injury system for sure. and should be same like in v4, too much injury =dead" (v4: injuries are one-effect traits kept until the Infirmary treats them; at most 3, and the next one kills; archive/v4/design/quests.md). **A merc at 0 HP is out of the fight and takes 1 injury** (designer, 2026-11-01: "we dont want to have death door system here. so yea reach 0 hp = out of the fight and get 1 injury. they are \"revived\" with 1 hp in the next fight. so if u are stubborn and did not retreat after 3 injrueis thats on you."). No Death's Door. The merc comes back with 1 HP in the next fight; HP carries between fights; the 4th injury kills (Claude's reading of v4's cap of 3). A wipe ends the quest.
- **Length is Claude's and the balancer's** (designer: "up to u and balancer. now that quests are \"autobattles\" etc i think this is more flexible to design."). Claude's call: the line grows with difficulty (easy short, hard long); the counts are the balancer's.
- **No branches in the first v5** (designer: "remove branches for initial v5. we can add to v5 after if the system needs it after testing."). This narrows D-0289's branches; added back only if testing asks for them.
- **No "???" nodes for now** (designer: "no need the ??? for now."). The card shows the difficulty, the foes' battle mods, each check's skill, the drops and the length.
- **A quest resolves on its own, one event after another** (designer, 2026-11-01: "unlike v4 we really dont want player to needing clicking anything on watching ques.t it should just resolve one by eon"). Nothing in a quest waits for a click. Claude's reading, to confirm: Retreat stays an optional button the player may press at any time (D-0289; "if u are stubborn and did not retreat after 3 injrueis thats on you"), never a prompt.

**Retreat, drops and healing** (designer, 2026-11-01, on Claude's open points):
- **Retreat is an optional button, pressable at any time** ("best is yes").
- **Drops sit on nodes along the line, so a retreat keeps what was found** ("ideally yes").
- **HP heals fully at the base; injuries stay until treated, as in v4** ("hp heal fully at base. injury stays, like in v4. needs to heal it through infirmary Patient job (i think we forgot to add this. add it to the infirmary building. the chance of healing depends on the doctor skill, or rather, the healing work points required. higher level requires higher work points. im thinking its best to have a separte building for this, eg surgery or something)", then "actually nvm no separate, just keep it same as infirmary for now its too niche use case", "just add patient job to it."). **The Infirmary gets a Patient Job:** an injured merc in it is treated; each injury needs work points, more for a higher-level merc, filled by the Doctor's output (D-0302's work points). No separate Surgery building. Claude's draft: Patient max 2, like the Training Ground's Trainees; one injury healed at a time, the worst first; the work-point curve is the balancer's.

## Consequences

- D-0301's "no quest jumpstart for production" is reversed for raw gatherables' yield upgrades.
- The Market sells Unknowns and goods; the ledger's Market card changes with it.
- The balancer's list gains: the value budget, the targeting chance, the Market's goods markup, the seed amount per yield upgrade.
- D-0289's branches wait until after testing.
