---
id: D-0278
title: Prompts for cheap models are short and simple; detail that helps Opus swamps them
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-26, on the abilities naming call: "cant you just keep it simple. for example, if i were u id just send something for cleave to be: < the name >: < a description fo effect, not the in-game one> - modded with: blazing, reaching", then "you probably gave it too much info. cheaper ai models dont take well to too much info", then "pls remember as decision: cheap ai models like simple prompts, unlike say opus who wants all the deatils. need to be clever when writing the prompt to rmb this".

What led there: Claude first sent each move's mods as their full card text ("Advancing: you step forward 1 rank; 10% more power | Double Strike: 15% chance to happen twice"). Luna named moves after the mod clauses ("Lucky Exposure", a Pet Weakens Foe named "Falling Back"). The Opus context-free verifier, reading the simplest version, still asked for more: mod meanings, which mod wins, which hire-card details to drop.

## Decision

**Prompts for the game's cheap models (Luna, Haiku) are short and simple.** Give the fewest, plainest inputs that carry the job: names over explanations, one line per item, no clause the model doesn't need to write its field. Detail that helps a strong model (Opus wants every detail) swamps a cheap one: every input it sees becomes material it uses. Being clever means choosing what to leave out, not explaining more.

## Consequences

- When a prompt reads wrong, first cut or shrink inputs, before adding a rule or an explanation (with findings: input shaping beats wording).
- The context-free verifier (an Opus reader) stays the first gate for confusion, misreads and blind fields. Its asks for more detail are not defects by default: weigh each against simplicity; a cheap model guessing a vague name is often the right outcome.
- First applied: the abilities call sends "Cleave (Greatsword) - modded with: Poisoning, Shocking", mod names only.
