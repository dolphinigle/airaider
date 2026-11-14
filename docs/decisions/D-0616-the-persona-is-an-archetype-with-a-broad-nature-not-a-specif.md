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
- **The archetype comes from one list** (about forty-five, drawn from the character-art table's families the designer called good: tsundere, kuudere, dandere, yandere, genki, airhead, hot-blooded hero, stoic warrior, gentle giant, sweetheart, onee-san, daddy, ojou-sama, aloof prince, bad boy, delinquent, jaded cynic, smug tease, femme fatale, showman, loyal retainer, wild barbarian, tomboy, smiling schemer, heartless sellsword, himbo, gruff grump, lecher, chuunibyou, tough survivor, earnest hard worker, strict disciplinarian, sadist, narcissist, sly rogue, trickster, klutz, lazy slacker, holy saint, zealot and the rest), each marked with the personality traits it fits and the ones it cannot go with, and a gender where the word has one.
- **The engine deals, the AI picks** (variety comes from dealt inputs): the engine offers the call four archetypes that fit the unit's rolled personality traits (by hash, no random draw), the AI picks the one that fits best and writes the few words after it. The pick is stored on the merc as its archetype (for the lines now and the generated picture later); the phrase is its Persona.
- **Where it goes:** the card shows the Persona phrase as now; the greeting, the card line, the quest lines and the end-of-week lines read it as before. The dealt Persona openers of D-0548 go.
- **With the AI off:** the Persona is the best-fitting archetype's name alone, by the same deal.
- A merc met before this keeps its old Persona.

## Consequences

- The rolled personality traits stay as they are (they move attributes and Morale); the archetype is chosen to fit them, so the chips and the Persona agree.
- One prompt line changes and one field is added: the rendered prompt gets a zero-context read and a sample round goes to the designer. No rule change and no random draw: the golden stays unchanged.
