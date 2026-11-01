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

## Consequences

- "Rumor" is dropped. Design docs and code say "ticket"; player-facing text says what the unknown is.
- Gear is designed in this record next.

## Options considered

Optional. The alternatives, and why they lost.
