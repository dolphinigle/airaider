# Zero-context prompt reader

A separate reader saw only the rendered prompt JSON, before output evaluation. It read all 18 A/B/C prompts and explained every field: species/gender/former trade, traits, found context or Persona, known skills, exact fighting-style labels and their glosses, room styles, initial and pronouns. Outputs: skins (one weapon/beast/magic-school name per fighting style), room, narrower background, given name and backstory. All output fields were understandable without surrounding context.

Flags:
- The old system rule bans number words globally, while the Rapi fixture must copy the literal menu label `Two-handed`. The final proposed system wording distinguishes exact choice labels from number-free prose.
- “Already know” versus “also know” does not say whether the first skill is more important. Both mean known skills; the first is the engine's wild skill, not a higher-priority personality cue.
- The schema permits duplicate skin entries even though prose requests one per style. This is existing transport/schema behavior outside the bio direction; engine field checks still validate picks.
- A's optional object has no defined connection to the character; it serves as optional inspiration, contributing to anecdote-led writing.

The follow-up reader saw all six D prompts only, without any model outputs. It explained all inputs and the five output fields, found the present-tense bio instruction understandable, and confirmed that exact menu labels no longer conflict with the prose-only number rule. No blocking ambiguity remained. The known-skill wording and duplicate-skin schema observation remain existing, unrelated issues.
