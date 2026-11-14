---
id: D-0616
title: The Persona is an archetype with a broad nature, not a specific belief
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The recruit AI call writes, for each unit met: its name, its exact former trade, its Persona, its speech tone and two speech examples, its greeting, its bio and its skill picks. The Persona (D-0339, shaped by D-0548) is one or two sentences on "who they are inside", each starting from a dealt opener: "Sure that rank earns respect, but coin can buy what loyalty cannot.", "Thinks mercy is a weakness dressed as virtue. Proud of the fear she leaves in every room." The quest, end-of-week and greeting prompts read it. A merc has no archetype word. The designer, 2026-11-14, after the list of a merc's AI-written fields, verbatim:

> lets fix the persona thing first. written by AI: name good. background good. Persona badly written. we should use archetype whenever possible i think. Speech and speech examples good. greeting good. bio good. Picks good. Now for persona, i want something like "tsundere with a good heart" or things like that. right now persona writes something extremely specific, and that makes their dialogues one dimensional. Eg "love to cook for u" is a corollary of like "good hearted" persona or something?

## Decision

(designer) **The Persona is rewritten: an archetype wherever possible, with a broad nature, like "tsundere with a good heart". It is not something extremely specific; a specific thing ("loves to cook for you") follows from the broad Persona in the lines, it is not the Persona. The name, background, speech, speech examples, greeting, bio and picks stay as they are.**

Claude's build, the designer may overrule; the tone is the designer's to judge from a sample round:

- **Shape:** a short phrase, three to eight words: the archetype, then a few words on the unit's heart or temperament. "Tsundere with a good heart." "Gruff grump who never lets you down." "Sadist with perfect manners." "Heartless sellsword, honest about it." "Kuudere who misses nothing." "Lazy slacker, sharp when it counts." A nature, never a habit, a hobby, a belief about the world or an event from its past (the bio keeps the past).
- **The mechanism, as the designer set it the same day (verbatim): "i think you can first collect a FULL LIST of character archetypes (eg from tvtropes, etc). Then we can do a mapping from the dealt personality trait (combination?) to them, then we OFFER them to the AI as samples it can pick?" and then "ok i think try this isntead. map each personality trait to SEVERAL archetypes. we want several per trait. THey can overlap (eg tsundere on two traits). Then, deal 5-6 to the AI from the pool (evenly spread across all its traits). Instruct the AI they can mix and match the archetypes (eg tsundere + ice queen), etc."**
  - One full list of personality archetypes, collected from real sources (TV Tropes, the anime personality types, classic stock characters, the character-art table's families).
  - Every personality trait has a pool of several archetypes (about a dozen); an archetype may sit in several pools.
  - The engine deals six to the call, spread evenly over the unit's traits (three from each of two traits, two from each of three), by hash, no random draw. Claude's one guard: an archetype is left out when it clashes with another of the unit's traits.
  - The AI may take one or mix two ("tsundere ice queen") and adds the few words of nature. What it took is stored on the merc as its archetypes (for the lines now and the generated picture later); the phrase is its Persona.
- **Where it goes:** the card shows the Persona phrase as now; the greeting, the card line, the quest lines and the end-of-week lines read it as before. The dealt Persona openers of D-0548 go.
- **With the AI off:** the Persona is the best-fitting archetype's name alone, by the same deal.
- A merc met before this keeps its old Persona.

## Consequences

- The rolled personality traits stay as they are (they move attributes and Morale); the archetype is chosen to fit them, so the chips and the Persona agree.
- One prompt line changes and one field is added: the rendered prompt gets a zero-context read and a sample round goes to the designer. No rule change and no random draw: the golden stays unchanged.
