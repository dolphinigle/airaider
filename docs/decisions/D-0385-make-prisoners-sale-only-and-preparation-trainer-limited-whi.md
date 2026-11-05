---
id: D-0385
title: Make prisoners sale-only and preparation trainer-limited while preserving innate randomness
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0383]
superseded-by: D-0387
evidence: []
sources: []
---

## Context

Designer, verbatim:

> Prisoner loan sounds off though, i dont think we should have it. Prisoners are for sale, thralls are for work. unified training is correct -- the amount traind should depend on the trainer. New trainer slot unlocks new "student" slot that gets trained. Each trainer trains 1-2 captives (dependng on upgrades). im starting to think unit LEVEL is moot and should be eliminated. Instead, like in rimworld, only thing we have is SKILLS. skill level cap is (soft-capped) by its star rating (ie the exp require becomes stupid crazy after the soft cap), and hard capped by its morale/terror (does not apply to prisoners, only to thralls. so prisoners can get high levels for sale. still dunno if we want prisoners to also affected by terror). key concept of training is to NEVER make RNG obsolete, ie it should not add any of the personality / body traits. It can add the SPECIAL trainable traits. Eg "muscular" is trainable but strong isnt maybe?. agree with requests. prisoner orders should be exclusively prisoner yea because unlike contracts, prisoner orders usually require weeks of planning to fulfill. agree with acuisition but it should be unlockalbes on war room. Also have to add some MALUS for setting it (maybe reduced reward budget?) (i think that means TICKETs should allow to have "leaning" eg leaning toward trait: xxx, etc). agree with you: preparation for captive takes the standard "WORKPOINT" system. pls refine with these.

## Decision

Adopt **Prisoners** (held, for sale/preparation) and **Thralls** (workforce) as the role names. Remove prisoner loans and prisoner competitions. Ordinary Contracts can hire mercenaries/thralls and have competition variants. **Prisoner Orders exclusively transfer prepared prisoners permanently**, generally with longer preparation goals. Held training/induction is allowed; routine base work/temporary client income is not a prisoner activity. Separate holding versus individual worker cells and acquire → prepare → sell-or-induct direction retained.

Unified Training accepted. Trainer quality determines amount trained through standard **work points**. Trainer-slot expansion brings associated student capacity; each staffed trainer handles **one student initially, up to two with upgrades**. No free student capacity independently of trainers. Exact XP/WP, course work requirements, fees and upgrade prices remain tunable.

Move the refinement toward **skills-only progression without unit level/character XP**: skill stars impose steep talent soft caps, Morale/Terror impose supported skill ceilings. Merc Morale and thrall Terror remain meaningful. **Prisoner Terror gating is explicitly unresolved**; recommend an exemption in D-0386 for review, not a finalized universal rule. Existing unit-level dependencies (HP, wages, squad gates, healing, quest scaling) require explicit replacements in the plan; no stealth highest-skill unit-level proxy. Quest/item levels are different data and not automatically removed.

Training must **never make innate RNG obsolete**. It does not grant ordinary innate personality/body traits, replace the rolled skill set or reroll skill talent. Special trainable qualities are a separate category. Muscular (trainable) versus Strong (innate) is the proposed example distinction; exact training catalogue/stat effects await review. Training improvements cannot satisfy an order asking for a different innate trait.

Reward acquisition preferences are **War Room unlocks** and carry a meaningful malus. Focused tickets may carry persistent **leanings** toward traits/skills. Specificity/penalty, bias versus guarantee, and eligible filters are proposed in D-0386; do not silently retain D-0384's guaranteed person profile. Normal recruit randomness remains.

Retain accepted request grouping, preparation flow and normal commission forging/client stock. AI invents purpose/presentation; mechanics engine-owned, required actual results in existing weekly-report batch. Factions after v5; hosting, relic loans, sponsored expeditions/paid burdens and now prisoner loans/competitions rejected.

## Consequences

D-0386 replaces D-0384 as the current refinement. Names/role/teacher/WP/RNG principles are accepted; numeric curves, prisoner Terror and replacements for unit-level dependencies remain a proposal before implementation. No game code, prompt/model calls, simulation, tests or save mutation this turn. Existing shipped state still has unit levels and one captive-worker pool; mark living spec as pending rather than pretend the refactor has shipped.
