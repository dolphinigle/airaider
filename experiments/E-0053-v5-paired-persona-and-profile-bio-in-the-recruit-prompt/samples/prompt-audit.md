# Zero-context field audit

A separate reader saw only the full rendered JSON prompts, before live output assessment: starter, met recruit, captive, fixed captive, plus the two-battle-skill deal variant. It explained every input (species, gender, status, former occupation, traits, known skills, choice menus, name prefix) and every output (work/battle selections, per-style skins, room/cell style, narrower background, name, Persona, Bio).

Persona clearly means a recognizable archetype with an individual twist fitting traits. Bio clearly means worldly role/standing/reputation. Each field has the stated 140-character ceiling; all fields are required and extra fields prohibited by the schema. Copying menu labels such as Two-handed does not conflict with the prose-only number rule.

No blocking ambiguity. Existing observations: “already know” versus “also know” does not convey a relative skill importance; both mean known skills. JSON schema alone permits duplicate selections/skins and does not enforce prose lengths; engine field checks remain responsible for those constraints. The battlefield deal variant clearly asks for two fitting styles and one skin for each selected style.

The final revision removes the unrelated Quarryman/Laborer example: `background` asks for a specific kind of the supplied former trade. The reader confirmed this wording and the remaining field meanings are clear in all five revised prompts.
