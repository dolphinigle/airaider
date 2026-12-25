---
id: E-0663
title: "A merc's full page for v6: first concept pictures"
date: 2026-12-25
status: running
type: lab
question: What does a merc's own page look like in v6, with everything v5's page carries and the company's fifty people one click away?
verdict:
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2404): "merc full page is good idea. go on and creat the initial concept arts, but do check v5 first for what infos are needed ther."

## Setup

**What v5's page carries** (`screens/Merc.tsx`, `MercArt.tsx`, `Relations.tsx`, `Chronicle.tsx`):
- *The core, on one screen without a scroll (point 943):* name, epithet, stars, level, Power; race, gender, orientation, background, traits, style, body type, height; XP and Morale toward the next level and the one after; HP, wage, hunger; five attributes; every skill as level + bonus, stars, XP, the raise button (point 1034); the attack with its hit, damage a second and mods; injuries and their fee; the relic; the Morale list, a row a source, from its goods' pictures (points 1264, 1393); the room goods they like.
- *The rest:* relations, coloured by kind and strength (points 941, 1300, 1331); memories, newest first, behind a button (point 941); bio, archetype, voice lines; the written look and the redraw buttons; Talk, Train, Dismiss; the strip of everybody, with arrow keys.
- *A captive's:* price and Obedience in place of Power, level and Morale; a thrall's: Terror for Morale.

**The example:** Ilyra, elf archer, Lv 11, grown from the accepted recruit. HP, wage, attack and XP come from v5's engine; the Morale rows (they add up to 50), relations, memories and story are Claude's examples in v5's wording. `mock/facts.py` builds the fact sheets from the game's icons and faces; `compose.py` writes the prompts and `jobs.txt`; `api.py` draws (GPT Image 2.6 Sunburst High).

## Result

**Round 1,** six pictures, first try, $0.52. Page: https://claude.ai/artifact/V3JDYk6TTZHFVVDe7s8ad8 (slug `e311fade-c488-41fb-85a6-371bafdbd10b`, version `1798192414-7b40`, `page.py`).
- The page: `m1-a` framed portrait and facts in two columns; `m1-b` she stands in her own room (E-0642's elf woman's room), panels at the sides, relic and friends' portraits as things in it; `m1-c` one full painting, facts straight on it; `m1-d` everything a card on a table.
- Its second side: `m1-e` her circle of people, nearer means dearer, memories at the right; `m1-f` her diary.
- *Claude's:* two sides instead of one long page; Power, height, body type and the injury fee left off the pictures; redraw behind a brush button.

Haiku: every fact right on A to D (8 of 10 each); E 7 (Silvan's plate may read "Rrival"), F 7 (the crypt line touches its sketch). To mend on the picked one: the injury's mark is a plus sign, a bandage is better; D's portrait is small; the strip's numbers are small in C.

## Next

The designer picks. Then the thrall's and the captive's page, and the look side (redraws).
