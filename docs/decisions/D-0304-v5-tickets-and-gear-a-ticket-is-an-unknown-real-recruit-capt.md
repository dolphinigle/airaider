---
id: D-0304
title: v5 tickets and gear: a ticket is an unknown real recruit, captive, relic or material; pulling reveals it
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/base.md (tickets and the pull ladder), archive/v4/design/equipment.md (kits)]
---

## Context

NOW item 8 (designer, 2026-11-01): design and name the ticket, and design gear. Already ruled in D-0300: one ticket system for recruits, captives, relics and materials; a ticket carries text, the AI's entry point; recruit tickets come from the Inn and quests, the other three from quests and the Market; a material ticket is forged at the Smithy straight into gear, with no worker and no goods; forged gear is equipped or sold (D-0301). D-0289: v4's ticket system with multi-pulls.

Claude's first draft named it Rumor (a kind, a star with v4's pull ladder, a level and a text line).

## Decision

**A ticket is a real thing you haven't met yet** (designer, 2026-11-01: "ok so concept first. the concept is recruit tickets are actual recruits, just you havent \"met\" them so you still dont know who they are. the \"pull\" is like introducing themself or something. same as for captive. relic and material is \"similar\" in that theyre like \"unidentified\"."):
- **A recruit or captive ticket is an actual person** you haven't met. The pull is them introducing themselves.
- **A relic or material ticket is an unidentified item.** The pull identifies it.
- The text on a ticket describes that real thing; the reveal never contradicts it.

**Strangers and Unidentified, the star as a first impression, selling** (designer, 2026-11-01, on Claude's draft: "sounds good.", then on point 3: "wait (3) is not good."). Claude's draft, ruled:
- **No token name; the inventory shows the thing itself, still unknown.** People are **Strangers** ("Stranger ★★ (recruit): a scarred deserter from the salt marsh"), and you **Meet** them. Items are **Unidentified** ("Unidentified relic ★: a rusted box from the drowned chapel"), and you **Identify** them. The tab is **Unknowns**.
- **The star is a first impression:** the ticket's star is the floor; v4's pull ladder stays ("they turned out better than they looked"). A reveal can surprise upward, never downward.
- **Selling:** an Unknown sells for its floor value; or reveal it first and sell what it turns out to be.

**Revealing is instant** (designer, 2026-11-01: "revealing should be instant -- well instant as in waiting for AI to complete. but doesnt take an in game turn."). Meeting or identifying takes no in-game time; the only wait is the AI generating it. Several can run at once while the player does other things (D-0289's multi-pull). A material is identified by forging it at the Smithy, also instantly.

**Everything is a ticket** (designer, 2026-11-01: "concept wise though they should be \"tickets\"", then on Claude's question whether that means the system under the hood, gear, or the player-facing name: "all three, they \"share\" the same concept yea?"):
- **Recruits, captives, relics, materials and gear are all tickets,** one concept. Gear is a ticket too: a thing made but not yet seen.
- **"Ticket" is the system and design name; in the game they are unknowns** (designer, 2026-11-01: "thats why i think conceptually they should be called ticket in the \"system\"/\"dseign\" but as a concept theyre unknown recruits/etc"). The player sees an unknown recruit, captive, relic, material or gear ("Stranger ★★: a scarred deserter from the salt marsh"), never the word "ticket". Stranger and Unidentified are the ticket's concept in the game's fiction (designer: \"the stranger / undientifeid are basicallyt he concept for the game\"): a ticket is a stranger you haven't met or a thing not yet identified. Meet and Identify stay as the reveal verbs (Claude's reading).

**Forging is the reveal; every reveal is one concept** (designer, 2026-11-01, on Claude's (a) forge into a gear ticket then identify, or (b) forging is the reveal: "(b) -- basically all the \"reveals\" are the same concept, including asking ai to pick stuffs."):
- **Forging a material ticket at the Smithy reveals it as finished gear,** in one step.
- **Every reveal is the same operation:** meeting a recruit or captive, identifying a relic, forging gear. Each one rolls the hidden thing from the ticket's star and asks the AI to pick and name from the ticket's text, then shows the result. Instant in game time.

**Gear follows v4's kits** (designer, 2026-11-01, on Claude's gear draft: "for gear see v4, similar to that is good"; archive/v4/design/equipment.md). Kept from v4: one kit per merc, no slots; a locker of 4 (1 worn, 3 spare), swapped freely between quests; the chase (early, item level; endgame, a good set of mods); no crafting bench, so a maxed kit comes only from luck.

**Mods are skill bonuses** (designer, 2026-11-01: "i think mods should be simpler in ours. maybe just things like +1 Doctor, etc"). v4's mod pool and material traits are not carried over.

**One reveal picker for every ticket** (designer, 2026-11-01, on Claude's draft: "wait isnt traits also?", then "and its also with random seeding etc right to ensure its a littel varied or something?"). Claude's draft, taken as the direction; it restates D-0298's and D-0299's pickers as one:
- **The engine rolls the numbers:** how many graded picks, each pick's stars (tilted by the ticket's star, capped by its level), the always-there parts, and **one wild pick, completely random**, outside the AI.
- **The engine deals** about 2 × the remaining count from the kind's pool, plain random, filtered by its rules. **Traits are dealt too:** binary, no stars, a hidden rarity weight.
- **One AI call** reads the ticket's text and the seeds, picks from the deals, and names it. Without the AI, the engine's deal stands.
- **Variety comes from the dealt inputs:** the random deal, the wild pick, seed nouns from per-kind lists, the ticket's text, and the rare traits (findings: variety only from dealt inputs; left free, the AI collapses).

| | Traits (binary) | Graded picks | Always there |
|---|---|---|---|
| Merc / captive | race, gender, background, body, personality | skills | common skills (1★) |
| Relic | Type, subtype | qualities (Skill, Element, Style) | Craftsmanship |
| Gear | none | skill mods | none |

**Gear on the picker** (designer, 2026-11-01: "gear pool should be ALL skills. gear doesnt need subtype i think its just the \"whole outfit\" eg \"worn mercenary outfit\" or something. definitely have gear item level works same as relic"):
- **The mod pool is all skills,** battle and non-battle.
- **No subtype: a kit is the whole outfit** ("Worn Mercenary Outfit").
- **Item level works as a relic's:** it only caps the mods' stars (D-0299's cap table). The material ticket's level becomes the kit's.
- Mods: the count is below (v4's odds); the kit's star tilts their stars. Seeds: the skills' seed lists and the ticket's text.
- **Forging takes the material ticket alone** (D-0300), at the Smithy, with no worker; it is the reveal. A new kit is worn or sold (D-0301). **Captives wear kits too** (D-0300).

**Identify the material first, then forge; forging is a gamble** (designer, 2026-11-01, on Claude's open gear drafts: "ok i think the material ticket is the way then. material ticket when identified becomes a material with the bonuses, but still a material not yet forged. then, player see the material, either decide to sell it, or pay gold to FORGE it into an equipment to a merc. the forging process should incur additional randomness (maybe more mods randomly), so in path of exile term its like vaal orbing it."). This replaces "forging is the reveal" above, and D-0300's "from the ticket alone (no goods)" gains a gold cost:
- **Identifying a material ticket reveals a material** with its bonuses (the picker above: level, Craftsmanship, skill mods), still unforged.
- **The player sees it, then sells it or pays gold to forge it** into equipment for one merc.
- **Forging adds randomness,** like Path of Exile's Vaal Orb (for example, extra random mods). Its outcomes are open.
- Claude's reading: the step v4 had is back, but now with a decision between the two rolls (sell or forge), which v4's "double RNG" lacked.

**The forge roll** (designer, 2026-11-01, on Claude's draft (as is, +1 wild mod, one mod up, one mod down; bound to the merc; no sale once forged): "yea sounds good. star cap is at 5 star still though. also it should be plus HALF a star i think."):
- **Forging rolls one outcome:** forged as is (most); +1 random mod (the wild pick, from all skills); one mod +½★, even past the level cap (rare); one mod −½★ (rare). It never destroys the piece. Chances are the balancer's.
- **5★ stays the hard cap;** only the level cap can be passed.
- **Forged equipment is bound to its merc and never sells;** the material sells before forging. This narrows D-0300/D-0301's "gear sells" to the unforged material.

**A mod adds a fraction of a skill level** (designer, 2026-11-01, on Claude's (a) a mod's stars are whole skill levels or (b) it raises the skill's star: "1 (a) thats too OP though isnt it? (b) even more OP? i think the strat is they add a DECIMAL amt of doctor skill. so e.g. +0.8 doctor. so we can cap it, at five star it adds 3 DOCTOR or something."):
- **A mod adds a decimal amount of skill level** ("+0.8 Doctor"), growing with its stars, **topping out around +3 at 5★.** The curve is the balancer's.
- The skill's star (cap and XP) is untouched.

**Gear has no Craftsmanship** (designer, 2026-11-01: "craftsmanship is irrelevant for gaer", then "gear is purely for its passive effects"). Gear has nothing always there; it exists only for its passive effects, its mods. **Gear quality is its material's star** (designer, 2026-11-01, on Claude's lean of the sum of mod stars: "quality should just be the STAR of its material i think"): ~~the Armory and Colosseum average the star of the material each piece was forged from~~. **Replaced at once: quality is the highest mod star on the piece** (designer: "wait no just make it the MAX star on the gear"). The Armory and Colosseum average each piece's top mod star (D-0300); forging's ±½★ can move it.

**Mod count and currencies** (designer, 2026-11-01, on Claude's 1–3 mods with the star tilting their stars, and dropping Hone and Kit Mod Reroll for v5: "for 2: just use v4 or let balancer decide. im ok with either. 4: sure"):
- **Mod count starts from v4's star odds** (1★ 60/40 for 0/1 mods … 5★ 30/60/10 for 2/3/4); the balancer may change it. Claude's note for the balancer: gear is only its mods now, so a 0-mod piece does nothing; v4's 0-mod odds likely need to go.
- **No Hone or Kit Mod Reroll in v5.** Forging is the gamble; Path of Exile-style currencies come after v5.

**Recruiting (NOW item 4) is covered and removed** (designer, 2026-11-01: "sure lets do 4 first."; Claude verified it): ticket sources (the Inn every week from tier 1, and quests, for recruits; quests and the Market for the rest, D-0300); rarity increasers as in v4, setting floor and odds with a random climb (D-0289), raised by the Inn's effectiveness (D-0300); the Training Ground and Training Pit (D-0300); the ticket itself (this record). This answers E-0027's and E-0028's call for an early rarity increaser and a steady ticket source. The odds tables are the balancer's.

## Consequences

- "Rumor" is dropped. Design docs and code say "ticket"; player-facing text says what the unknown is.
- **Skill levels become fractional** (designer, 2026-11-01: \"pls ensure the docs write that now skills can be fraction, esp. the balancer and implementor later.\"): effective skill level = trained level (whole, from XP) + gear mods (decimal). Every formula reading a skill level takes the decimal unrounded; the merc-level and star cap apply to the trained part only. Recorded in D-0298 too.
- Forging costs gold (new for D-0300's Smithy); unforged materials sell, forged equipment does not (narrows D-0301).

## Options considered

Optional. The alternatives, and why they lost.
