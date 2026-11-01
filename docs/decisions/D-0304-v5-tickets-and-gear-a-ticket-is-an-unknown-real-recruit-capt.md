---
id: D-0304
title: v5 tickets and gear: a ticket is an unknown real recruit, captive, relic or material; pulling reveals it
status: proposed          # proposed | accepted | rejected | superseded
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

**Gear follows v4's kits** (designer, 2026-11-01, on Claude's gear draft: "for gear see v4, similar to that is good"; archive/v4/design/equipment.md). Brought into v5:
- **A kit is one merc's whole set:** one item, bound to that merc, no slots. It has a material, a level, a star and 0–4 mods. A locker holds 4 per merc (1 worn, 3 spare); swapping between quests is free.
- **The material has 1–3 traits** (concepts). The engine rolls the mods, weighted by the traits, among mods that fit the merc, never the same mod twice. The AI only names and flavors the kit.
- **Star → mod count** on v4's odds (1★ 60/40 for 0/1 mods … 5★ 30/60/10 for 2/3/4). **Material level → kit level.**
- **The chase is v4's:** early on, chase material level and reforge to keep up; at endgame, chase rare materials and a good series of mods. No crafting bench: a maxed kit comes only from luck.

What changes for v5 (from rulings already made, plus Claude's draft where marked):
- **Forging takes the material ticket alone** (D-0300), at the Smithy, with no worker; it is the reveal (above). A new kit is worn or sold (D-0301).
- **Captives wear kits too** (the Colosseum's bonus, D-0300).
- Claude's draft: **mods widen to work** (D-0289: "+10% Farming output"); a captive's kit rolls only work mods.
- Claude's draft: **kit level** replaces v4's coin cap (v5 has no coins) with the D-0297 role: an on-level kit gives its full share of the extras, a kit behind the merc's level gives less. Sizes are the balancer's.
- Claude's draft: **the mod pool is rebuilt** on v5 combat (D-0294's themes, D-0296's damage types Physical, Fire, Frost, Lightning, Chaos; tokens and dodge, no coins or stress), plus the work mods. v4's trait concepts stay (Heavy, Sharp, Fiery, Masterwork, Hardened, …).
- Claude's draft: **Hone and Kit Mod Reroll stay** as v4's rare quest drops (the first Path of Exile-style currencies, D-0289).

## Consequences

- "Rumor" is dropped. Design docs and code say "ticket"; player-facing text says what the unknown is.
- Gear is designed in this record next.

## Options considered

Optional. The alternatives, and why they lost.
