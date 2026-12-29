---
id: E-0743
title: A name for every pair of archetypes, for the game without AI
date: 2026-12-29
status: done           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one short table, a line per archetype, name every pair of archetypes well enough for the game without AI?
verdict: "Yes: one line an archetype (a describing word, a noun) names all 26,952 ordered pairs; 32 exceptions by hand. Accepted (point 3801)."
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

With AI on, a merc's two archetypes become a phrase ("Stoic himbo"). Without AI every pair needs a ready name (FT-173). Is a table of 165 lines enough, or must names be written by hand? If more than about 5 of 200 random names read badly after the table is fixed, the table is not enough.

## Setup

**The rule (designer): the order matters, the front archetype is the dominant one.** A name is the first archetype's describing word + the second one's noun. So stoic + himbo is "Stoic himbo", and himbo + stoic is "Himbo stoic", another person.

- `table.txt`: a line per archetype: name, who can have it, describing word, noun. "x / y" is for a man / for a woman. **This is the file to edit.**
- `exceptions.txt`: ordered pairs whose name is replaced: well-known phrases, and words said twice.
- `names.py`: composes and checks everything and writes `names.json` (key "first+second", in that order; value a string, or {man, woman} when they differ). Also `sample SEED N`, `words SEED` (each describing word with six nouns) and `echoes` (names that say a word twice).
- The archetypes and their genders are read from `docs/design/archetypes.md`; the script fails when the table does not match them.

Which pairs: all of the same possible gender. v5's deal can never put together about 300 of its 11,476 unordered pairs (clashing traits), but the player can give a unit any two archetypes by hand (`roster/body.ts`), so none is left out. Thralls' dispositions are out of scope.

## Result

- 165 archetypes, 6 for men only and 9 for women only: **26,952 ordered pairs**, all named for each possible gender (49,302 cases), 29,173 different names, none twice, none the same both ways round. 32 exceptions.
- Longest: "Superstitious would-be goddess" (30 characters). 18 names are over 28, all of them with "would-be goddess".
- Three samples of 200 names (seeds 1, 2, 3) and each word beside six others were read by Claude; after each one the table was fixed. In the last sample about 4 were weak ("Superstitious empty shell", "Graceful one-track mind"). Nobody but Claude has read them.

Choices in the table, Claude's, for the designer to rule on:

- Fandom words are plain ones, as in v5 (D-1103 point 1142): tsundere is "Prickly" and "secret softie", kuudere "Poker-faced" and "silent type". Himbo and bimbo stay.
- A noun is the archetype's own name where that is a common word. Changed because the own word is rare or reads badly: squire (loyal retainer), yes-man (blind loyalist), guilty soul (penitent), drill sergeant (disciplinarian), big spender (spendthrift), fanboy / fangirl (hero worshipper), ex-villain (reformed villain).
- No word that sounds like a child, because lecherous and seductive stand in front of every noun: heir / heiress and not rich kid, heckler and not brat.
- Least sure: empty shell, one-track mind, guilty soul, squire, edgelord, critic (hinedere); in front: Reluctant, Romantic (casanova), Naughty (secret pervert), Heroic (chuunibyou hero), Evil (affably evil), Death-seeking.

## Verdict

Accepted by the designer (point 3801): "just accept them". `names.json` is what the game takes.
