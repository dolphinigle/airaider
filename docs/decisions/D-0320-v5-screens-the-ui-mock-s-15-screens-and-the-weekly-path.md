---
id: D-0320
title: v5 screens: the UI mock's 15 screens and the weekly path
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0037]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The gap check done (D-0309), the designer picked a UI mock before Balance (2026-11-01): "its a ui mock to give idea, not the real ui ... the goal is to know what \"screens\" are there". Claude drafted it as a clickable page with fake data and art from E-0036 and E-0037 (claude.ai/artifact/Go5S8KKqys9GzEgaSt8gAv, source `docs/ui-mock.html`); four rounds of the designer's feedback shaped it. The designer closed it (2026-11-02): "ok all good enough for now."

## Decision

**The weekly path:** Quest board → Base grid (End week) → Quest run → Reward → Base report → Quest board. **Opened from the base:** Job board, Building card, Dormitory, Captive Quarters, Roster, Merc card, Unknowns, Needs, Stock, Market, Research. Fifteen screens; each also plays as text (CLAUDE.md, text-UI parity).

The designer's rulings, by screen:
- **Jobs are standing jobs:** "the jobs should be the merc jobs, going on quest shouldnt override it. just that the merc is gone for the week. this is to prevent annoyance of having to re-assign them their jobs after they reutnr." A merc on the quest is away for the week; their slot idles.
- **Job board apart from the base grid:** "base grid and job assignment should be separate ish? because having to drag mercs to rooms are kinda annoying? ... then there should be a job assignment board or ui." The base grid shows workers' faces at their buildings ("for fun"); dragging there is optional. The Job board: one card per building job, slots with menus sorted by the job's skill level; "the stars probably not needed in job board, they are needed in merc card."
- **Quest run:** "the hero sprites are always on the left. then for combat enemies on the right, do combat. for skill checks something on the right (eg trap, treasuer chest, etc)." Wins and passed checks end in the celebrate pose. The walk sprite plays while travelling ("yes walk sprite now"). "defo needs styling for the proto but for mock good enough."
- **Sprites (D-0319):** splash plus idle, walk, attack, hurt, celebrate and working; the working pose shows the merc at their best non-battle skill and appears on the merc card and in the base report.
- **Faces:** square, cropped from the splash like Live A Hero's unit icons ("for crops look at live a hero crop, those are good"); captives stay initials (text tickets, D-0311).
- **Reward:** the squad's splash art on its own background, each merc's result underneath ("probably best to use splash arts though and a diff background, then the detials underneath").
- **Base report:** opens with two or three mercs' speech bubbles ("maybe better as dialogue, e.g., at the top [bram square] <(another useful week)"); the engine picks the speakers and deals what each reacts to, one cheap AI call writes the words, and without the AI the bubbles are skipped. Then what each worker made, then consumption and its effect.
- **Merc card:** "do the character cards properly, read the docs ... eg skills have stars ... icons too": D-0298's card (star, level, XP with Level up gated by Morale, five attributes, battle skills with star, level, cap, ability and mods, work skills with star, level, cap and attribute, traits by kind), with v4's emoji icons.
- **Building card:** the four tier images, the job slots, the production checklist, the relic slot, and the upgrade tree in tier columns, the same mini tree Research opens (D-0307; "upgrade tree betetr").
- **Market:** "need market mocked." The stall sells recruit, captive, relic and material Unknowns and goods at a markup; buying needs a Trader, whose work raises the wares' quality, never lowers the price (D-0300); selling relics, captives and gear always works.

Claude's details (the designer: "all good enough for now"; unmentioned items keep Claude's drafts):
- No separate Relics or Training screen in v5: relics live in Stock and in slots; training buildings use the Building card.
- Build is the "+ Build" tile on the base grid, listing what Research has unlocked.
- One Unknowns screen for every reveal (meet, identify, forge), several at once (D-0304).
- The Market stall restocks weekly with about seven wares.
- **Attributes in jobs** (the designer asked whether this was settled; D-0298 rules only that each work skill's attribute boosts it, about 3–5%): +1% worker output per point from 10, one worker mod added with the others (D-0302's additive worker mods).

## Consequences

- The design pages (`docs/design/`) and the build plan take this screen list as their UI scope.
- The mock is the reference for layout ideas only; the prototype restyles it.
- Next: Balance.
