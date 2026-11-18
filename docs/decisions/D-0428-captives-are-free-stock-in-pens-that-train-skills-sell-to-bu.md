---
id: D-0428
title: Captives are free stock in pens that train skills, sell to buyers and upgrade to thrall workers; no captive forging, no new traits; semi-optional content
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0404]      # on acceptance: D-0404 (the shelved split) and D-0389's Docile, Prisoner Orders and induction parts; amends D-0427 rule 12 and D-0405 (the board)
amends: [D-0427]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0028, E-0042, E-0103]
sources: []
---

## Context

D-0427 settled the relic and Material forge and left the captive side open ("captives share the core; training is the last step that gives a temperament shape. Not yet designed"). The designer then asked for the thrall/captive split to be designed "roughly the same" as the forge, with the thrall as the existing captive system. Over one brainstorm (2026-11-07) the forge mirror, two quality bars (Obedience and Clarity) and a set of temperament traits were each proposed and each dropped by the designer; what is left is deliberately the simple, RimWorld-like system below. The six core issues of today's captives (D-0404 Context) are the checklist: a captive is a merc that cannot quest (nothing to decide after keep-or-sell), captives fill labor slots and idle mercs (E-0028), nothing to invest in, no buyer wants a particular captive, Terror is invisible upkeep for a captive that never works (E-0042), and D-0389 brings too many concepts at once.

## Decision

Status: ACCEPTED 2026-11-07 (see the acceptance quote below). Claude's readings are marked; every number is a placeholder for the balancer (D-0321).

### Designer rulings, verbatim (in order)

> i disagree with captive rare find. i think captive and merc work similarly: finding one is relatively common, finding a GOOD one is rare. Thralls can get upgraded to captive

> sorry what i meant is captive -> thrall. the concept: captive holding is plenty, thrall holding is few

> since thrall is the working captive

> i think having unified system with crafting is NOT the way to to go with captives after seeing this due to very different quality system

> hmm it doesnt sound very fun. i think having qualities is not the way to go for thralls. maybe traits instead?

> hmm after this design the captive system feels kinda hollow. I think lets keep it simple ala rimworld then. Still have thrall/captives distinction. Like in rimworld captives can get sold, and sometimes you have requests for specific types of captives. But lets remove captive forigng. instead just keep captive skill training AND captive upgrade to thrall.

> remove temperament trait.

> yes add captive buyers. yes upgrade cost up to u. pens free with cap yes but definitely needs to be built first before you can start getting captive tickets. and same with crafting it should be "semi-optional" content, i.e., you can ignore it if youre ok with progressing slower.

**Acceptance (2026-11-07), verbatim, after the status summary that listed the Gladiator slot becoming thrall-only:** "yes thall only everything. record and save everything, then ready for /compact. after this i think all remain is back toultracdoe to code and balance?" Claude's reading of "thall only everything": every slot, Job, building and screen that worked captives (the Colosseum's Gladiator, the Training Pit's Trainee, Torture Chamber, cell relic) takes thralls only; "captive" in the design means only the stock in the pens.

### The design (Claude's reading of the rulings)

1. **Two states, one person.** A **captive** is stock held in **pens**; a **thrall** is the worker in a **cell**. Captive to thrall is the only direction (one-way, no demotion). "Thrall" is the shipped captive system renamed: cell, Terror in place of Morale, Jobs, the level click, sale (D-0299, D-0300, D-0308). The word "captive" now means only the one in the pens.
2. **A captive is found like a merc:** captive tickets (Strangers) from quests and the Market, the same generator (stars, skills, attributes, traits, race, gender); most are weak and a good one is rare. **No new trait group and no quality:** no temperament traits, no Obedience or Clarity, no Shape (all tried and dropped this session).
3. **Pens are free stock with a cap.** A captive in a pen does not work, has no Terror, wage, needs or level, and costs nothing. The pen cap grows with the base tier (sketch: 4 pens when built, +4 a tier, as D-0404 item 2). **Claude's reading: the pens belong to the Captives' Yard** (no new building; its Keep dread still feeds thralls' Terror). **Captive tickets only appear once the pens are built** (see item 9).
4. **Skill training (kept).** At the Training Pit a trainer's work points become skill XP in one chosen skill for a captive in training. A captive earns **skill XP only, never character level or XP**, and is not bound by a Terror ceiling (D-0389 sections 3, 4 and 5). Training never changes traits, stars or the rolled skill set (D-0389 section 4). Claude's reading: the Pit's trainer keeps its Intimidation skill and its seat count (D-0299); the Trainee Job's character-XP grant stays for thralls.
5. **Selling (kept).** A captive sells for gold at any time (D-0301). Claude's reading: its price follows its best BASE skill, R x (1 + 0.15 x (best BASE skill - 1)) (D-0404 item 4), so training raises the price a little; a thrall sells by its level as shipped.
6. **Captive buyers (new Contracts Office offer kind, designer: "yes add captive buyers").** The board gains a fourth kind: a buyer asks for a specific captive: a BASE skill at a level, optionally a gender, a race or one of its traits (the D-0389 section 6 shape). The captive leaves for good for a fixed price above the Market floor, the same pricing frame as the relic buyer (D-0405, D-0418). Offers are always fillable by a captive the player can train toward (never a trait the engine could not have dealt). This reverses D-0405's cut of "prisoner orders" and replaces them with this one kind; thrall loans, competitions and prisoner loans stay cut.
7. **Upgrade to thrall (designer: "upgrade cost up to u").** Claude's decision: a free cell in Captive Quarters plus a **gold fee**; instant, one-way. The new thrall keeps its identity, stars, skills (BASE levels), traits and trained skill XP, starts at Lv 1 with 0 XP (D-0389 default, D-0404 item 6), and works under Terror from then on (D-0299). The fee's size is the balancer's (BT-011).
8. **Cells are the few.** Thralls fill only what Captive Quarters' cells hold (D-0300: 2 cells to start, up to 4 / 8 / 12 / 16 by tier); pens are plenty. Captives never work, so they cannot idle mercs or fill labor slots (E-0028); Confirmed by the designer ("thrall only everything"): the Colosseum's Gladiator Job and every other captive-only slot is thrall-only.
9. **Semi-optional content (designer, verbatim above).** Captives need their pens built first, and the forge (D-0427) likewise needs its unlock first (D-0426: found only once the feature is unlocked). Both are **optional**: a player who ignores captives and the forge still reaches the Prestige milestones, only slower. The balancer must hold that line (BT-011): an auto-player that ignores both must still reach each Prestige rung, later than one that uses them.
10. **Captive tickets are gated, not rare:** they are common once the pens exist (D-0426's "rare and gated" now means gated for captives; a **good** captive is the rare part). Materials stay rare and gated (D-0427).
11. **Migration.** Existing captives in cells become thralls and keep everything (D-0389 section 2). Saves with no pens simply have none until the player builds them. Renaming "captive" to "thrall" in code, UI text and saves is a mechanical step; the engine's captive-only Job flag then means thrall-only.

### What stays out (all tried and dropped this session)

The forge mirror for captives (Shape pick, Value on a bell curve, unaimed traits), Obedience and Clarity quality bars, the four default temperament traits (Docile, Defiant, Hollow, Terrified) and the rare Brainwashed and Masochistic traits, Docile as earned training, captive currencies, and any change to how thralls work.

## Consequences

- If accepted: D-0404 is superseded (its Holding, one-Pit-seat and skill-price ideas return here without Break-in or Docile); D-0389's Docile, Prisoner Orders, thrall loans and competitions stay unbuilt and unused, its section 3 to 5 skill rules stay; D-0427 rule 12 is amended to say captives do not share the forge; D-0405's board gains the captive buyer.
- Pages touched in the same change when accepted: mercs.md (Captives), base.md (Captives group, pens, gladiator slot), training.md (the shelved section becomes the captive skill-lesson rule), requests.md (the fourth offer), quests.md (captive tickets gated by the pens, price), forge.md (rule 12), loop.md, balancer-todo.md (BT-011), NOW.md.
- Build, after the forge (D-0427) and D-0426: pens and the cap, the captive/thrall state and the rename with a backed-up save migration, Pit skill lessons for captives, the skill-based price, the captive buyer, the upgrade action with its fee.
- A text-UI path for every step: a Pens screen, "train" and "upgrade" actions, the captive buyer on the board (text-UI parity).
- Honest weakness (the designer: "feels kinda hollow"): nothing here is a gamble. The excitement is the find (a high-star ticket), the choice of which skill to train toward a buyer, and which captive earns a scarce cell. The benches should show whether anyone trains captives or just sells them (BT-011).

## Options considered

- **Forge mirror for captives** (Shape pick, Value, bell curve): dropped by the designer: "unified system with crafting is NOT the way to go with captives ... due to very different quality system". Recorded as a finding.
- **Two quality bars, Obedience and Clarity,** capping hands and thinking skills (Claude's proposal): dropped; "having qualities is not the way to go for thralls".
- **Temperament traits** (Docile, Defiant, Hollow, Terrified; rare Brainwashed and Masochistic) with effects that never touch Terror: tried and then removed by the designer ("remove temperament trait").
- **D-0404's split with Break-in and Docile as training:** replaced by this simpler slice.

## Not decided (open holes)

- Whether the pens live in the Captives' Yard or a new Holding building (Claude's reading: the Yard); the pen cap and tier steps.
- The upgrade fee, the captive buyer's price premium and how often it appears, the skill price slope (BT-011).
- Whether the Pit trains several captives at once (seat count) and its work-point rate.
- The text and ids of the new screens; how a pen-less base reads on the quest and Market screens.
